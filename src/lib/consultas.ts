import "server-only";
import { and, asc, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  alternativas,
  alunoProficiencia,
  atividades,
  type Disciplina,
  escalaNiveis,
  type Etapa,
  etapasConfig,
  habilidades,
  itemHabilidades,
  itens,
  respostas,
  turmas,
  usuarios,
} from "@/db/schema";
import { calcularEngajamento, type ResumoEngajamento } from "./engajamento";
import {
  estimarProficiencia,
  MIN_RESPOSTAS_ESTIMATIVA,
  type NivelEscala,
  nivelDaNota,
  PRIORI,
} from "./proficiencia";

/* ---------------- Metadados estáticos (cache com TTL, nunca congela vazio) ---------------- */

const CACHE_TTL_MS = 10 * 60_000;

let escalaCache: { dados: Map<string, NivelEscala[]>; ate: number } | null = null;
export async function carregarEscala(): Promise<Map<string, NivelEscala[]>> {
  const agora = Date.now();
  if (escalaCache && escalaCache.ate > agora) return escalaCache.dados;

  const rows = await db.select().from(escalaNiveis).orderBy(asc(escalaNiveis.notaMinima));
  const m = new Map<string, NivelEscala[]>();
  for (const r of rows) {
    const k = `${r.etapa}|${r.disciplina}`;
    if (!m.has(k)) m.set(k, []);
    m.get(k)!.push(r);
  }
  if (rows.length > 0) escalaCache = { dados: m, ate: agora + CACHE_TTL_MS };
  return m;
}

type ConfigEtapa = typeof etapasConfig.$inferSelect;
let etapasCache: { dados: Map<Etapa, ConfigEtapa>; ate: number } | null = null;
export async function carregarEtapasConfig(): Promise<Map<Etapa, ConfigEtapa>> {
  const agora = Date.now();
  if (etapasCache && etapasCache.ate > agora) return etapasCache.dados;

  const rows = await db.select().from(etapasConfig);
  const m = new Map(rows.map((r) => [r.etapa, r]));
  if (rows.length > 0) etapasCache = { dados: m, ate: agora + CACHE_TTL_MS };
  return m;
}

/* ---------------- Escopo de agregação ---------------- */

export type Escopo = { alunoId: string } | { turmaId: string } | { escolaId: string } | { redeId: string };

/** Condição SQL sobre `usuarios` (aluno que respondeu) para o escopo. */
function condEscopo(e: Escopo): SQL {
  if ("alunoId" in e) return eq(usuarios.id, e.alunoId);
  if ("turmaId" in e) return eq(usuarios.turmaId, e.turmaId);
  if ("escolaId" in e)
    return inArray(usuarios.turmaId, db.select({ id: turmas.id }).from(turmas).where(eq(turmas.escolaId, e.escolaId)));
  return and(eq(usuarios.redeId, e.redeId), eq(usuarios.papel, "ALUNO"))!;
}

/* ---------------- Proficiência estimada (materializada incrementalmente) ---------------- */

export type Proficiencia = {
  theta: number;
  erroPadrao: number;
  n: number;
  nivel: NivelEscala | undefined;
} | null;

/**
 * Recalcula e persiste a proficiência TRI EAP de UM aluno em uma disciplina (~2ms),
 * mantendo `aluno_proficiencia` sempre pronta para leituras em O(1)/O(N_alunos) no `/rede`.
 */
export async function recalcularProficienciaAluno(
  alunoId: string,
  etapa: Etapa,
  disciplina: Disciplina,
): Promise<Proficiencia> {
  const [rows, escala] = await Promise.all([
    db
      .selectDistinctOn([respostas.itemId], {
        correta: respostas.correta,
        a: itens.aParam,
        b: itens.bSaeb,
        c: itens.cParam,
      })
      .from(respostas)
      .innerJoin(itens, eq(itens.id, respostas.itemId))
      .where(and(eq(respostas.alunoId, alunoId), eq(itens.etapa, etapa), eq(itens.disciplina, disciplina)))
      .orderBy(respostas.itemId, desc(respostas.respondidaEm)),
    carregarEscala(),
  ]);

  if (rows.length < MIN_RESPOSTAS_ESTIMATIVA) {
    await db
      .delete(alunoProficiencia)
      .where(
        and(
          eq(alunoProficiencia.alunoId, alunoId),
          eq(alunoProficiencia.etapa, etapa),
          eq(alunoProficiencia.disciplina, disciplina),
        ),
      );
    return null;
  }

  const est = estimarProficiencia(rows, PRIORI[etapa][disciplina]);
  const nivel = nivelDaNota(est.theta, escala.get(`${etapa}|${disciplina}`) ?? []);
  const agora = new Date();

  await db
    .insert(alunoProficiencia)
    .values({
      alunoId,
      etapa,
      disciplina,
      theta: est.theta,
      erroPadrao: est.erroPadrao,
      nItens: est.n,
      nivel: nivel?.nivel ?? null,
      padrao: nivel?.padrao ?? null,
      atualizadoEm: agora,
    })
    .onConflictDoUpdate({
      target: [alunoProficiencia.alunoId, alunoProficiencia.etapa, alunoProficiencia.disciplina],
      set: {
        theta: est.theta,
        erroPadrao: est.erroPadrao,
        nItens: est.n,
        nivel: nivel?.nivel ?? null,
        padrao: nivel?.padrao ?? null,
        atualizadoEm: agora,
      },
    });

  return { ...est, nivel };
}

/** Fallback ao vivo caso `aluno_proficiencia` ainda não tenha sido populada (ex.: banco legado). */
async function calcularProficienciaAoVivo(escopo: Escopo, etapa: Etapa) {
  const rows = await db
    .selectDistinctOn([respostas.alunoId, respostas.itemId], {
      alunoId: respostas.alunoId,
      correta: respostas.correta,
      disciplina: itens.disciplina,
      a: itens.aParam,
      b: itens.bSaeb,
      c: itens.cParam,
    })
    .from(respostas)
    .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
    .innerJoin(itens, eq(itens.id, respostas.itemId))
    .where(and(condEscopo(escopo), eq(itens.etapa, etapa)))
    .orderBy(respostas.alunoId, respostas.itemId, desc(respostas.respondidaEm));

  const escala = await carregarEscala();
  const agrupado = new Map<string, Record<Disciplina, typeof rows>>();
  for (const r of rows) {
    if (!agrupado.has(r.alunoId)) agrupado.set(r.alunoId, { LINGUA_PORTUGUESA: [], MATEMATICA: [] });
    agrupado.get(r.alunoId)![r.disciplina].push(r);
  }
  const out = new Map<string, Record<Disciplina, Proficiencia>>();
  const paraSalvar: (typeof alunoProficiencia.$inferInsert)[] = [];
  const agora = new Date();

  for (const [alunoId, porDisc] of agrupado) {
    const res = {} as Record<Disciplina, Proficiencia>;
    for (const d of ["LINGUA_PORTUGUESA", "MATEMATICA"] as Disciplina[]) {
      const lista = porDisc[d];
      if (lista.length < MIN_RESPOSTAS_ESTIMATIVA) {
        res[d] = null;
        continue;
      }
      const est = estimarProficiencia(lista, PRIORI[etapa][d]);
      const nivel = nivelDaNota(est.theta, escala.get(`${etapa}|${d}`) ?? []);
      res[d] = { ...est, nivel };
      paraSalvar.push({
        alunoId,
        etapa,
        disciplina: d,
        theta: est.theta,
        erroPadrao: est.erroPadrao,
        nItens: est.n,
        nivel: nivel?.nivel ?? null,
        padrao: nivel?.padrao ?? null,
        atualizadoEm: agora,
      });
    }
    out.set(alunoId, res);
  }

  if (paraSalvar.length) {
    for (let i = 0; i < paraSalvar.length; i += 500) {
      await db
        .insert(alunoProficiencia)
        .values(paraSalvar.slice(i, i + 500))
        .onConflictDoNothing();
    }
  }
  return out;
}

/**
 * Proficiência estimada por aluno e disciplina.
 * Lê diretamente da tabela materializada `aluno_proficiencia` (evita carregar milhões de respostas em RAM).
 */
export async function proficienciaPorAluno(escopo: Escopo, etapa: Etapa) {
  const [matRows, escala] = await Promise.all([
    db
      .select({
        alunoId: alunoProficiencia.alunoId,
        disciplina: alunoProficiencia.disciplina,
        theta: alunoProficiencia.theta,
        erroPadrao: alunoProficiencia.erroPadrao,
        nItens: alunoProficiencia.nItens,
      })
      .from(alunoProficiencia)
      .innerJoin(usuarios, eq(usuarios.id, alunoProficiencia.alunoId))
      .where(and(condEscopo(escopo), eq(alunoProficiencia.etapa, etapa))),
    carregarEscala(),
  ]);

  if (!matRows.length) {
    return calcularProficienciaAoVivo(escopo, etapa);
  }

  const out = new Map<string, Record<Disciplina, Proficiencia>>();
  for (const r of matRows) {
    let reg = out.get(r.alunoId);
    if (!reg) {
      reg = { LINGUA_PORTUGUESA: null, MATEMATICA: null };
      out.set(r.alunoId, reg);
    }
    reg[r.disciplina] = {
      theta: r.theta,
      erroPadrao: r.erroPadrao,
      n: r.nItens,
      nivel: nivelDaNota(r.theta, escala.get(`${etapa}|${r.disciplina}`) ?? []),
    };
  }
  return out;
}

/**
 * Distribuição consolidada de proficiência em 1 única query SQL (`GROUP BY disciplina, padrao`)
 * para o painel `/rede` — escala para 30.000+ alunos em < 15ms e < 10 KB de RAM.
 */
export async function resumoProficienciaRede(
  redeId: string,
  etapa: Etapa,
): Promise<Record<Disciplina, ResumoDistribuicao>> {
  const vazio = (): ResumoDistribuicao => ({
    avaliados: 0,
    media: null,
    padroes: { INSUFICIENTE: 0, BASICO: 0, PROFICIENTE: 0, AVANCADO: 0 },
  });

  const rows = await db
    .select({
      disciplina: alunoProficiencia.disciplina,
      padrao: alunoProficiencia.padrao,
      qtd: sql<number>`count(*)::int`,
      somaTheta: sql<number>`sum(${alunoProficiencia.theta})::double precision`,
    })
    .from(alunoProficiencia)
    .innerJoin(usuarios, eq(usuarios.id, alunoProficiencia.alunoId))
    .where(
      and(
        eq(usuarios.redeId, redeId),
        eq(usuarios.papel, "ALUNO"),
        eq(usuarios.ativo, true),
        eq(alunoProficiencia.etapa, etapa),
      ),
    )
    .groupBy(alunoProficiencia.disciplina, alunoProficiencia.padrao);

  if (!rows.length) {
    // Fallback para bancos recém-migrados antes do backfill inicial
    const mapa = await proficienciaPorAluno({ redeId }, etapa);
    return {
      LINGUA_PORTUGUESA: resumirDistribuicao(mapa, "LINGUA_PORTUGUESA"),
      MATEMATICA: resumirDistribuicao(mapa, "MATEMATICA"),
    };
  }

  const out: Record<Disciplina, ResumoDistribuicao> = {
    LINGUA_PORTUGUESA: vazio(),
    MATEMATICA: vazio(),
  };
  const somas: Record<Disciplina, number> = { LINGUA_PORTUGUESA: 0, MATEMATICA: 0 };

  for (const r of rows) {
    const dest = out[r.disciplina];
    dest.avaliados += r.qtd;
    somas[r.disciplina] += Number(r.somaTheta ?? 0);
    if (r.padrao) dest.padroes[r.padrao] += r.qtd;
  }

  for (const d of ["LINGUA_PORTUGUESA", "MATEMATICA"] as Disciplina[]) {
    out[d].media = out[d].avaliados ? Math.round(somas[d] / out[d].avaliados) : null;
  }
  return out;
}

/** Proficiência "corrente" para guiar a seleção de itens (usa a priori se houver poucas respostas). */
export async function proficienciaCorrente(alunoId: string, etapa: Etapa, disciplina: Disciplina): Promise<number> {
  const m = await proficienciaPorAluno({ alunoId }, etapa);
  return m.get(alunoId)?.[disciplina]?.theta ?? PRIORI[etapa][disciplina];
}

/* ---------------- Desempenho por habilidade ---------------- */

export type LinhaHabilidade = {
  habilidadeId: string;
  codigo: string;
  tipoMatriz: string;
  descricao: string;
  disciplina: Disciplina;
  eixo: string;
  errosTipicos: string | null;
  estrategiaDidatica: string | null;
  total: number;
  acertos: number;
  alunos: number;
};

export async function desempenhoPorHabilidade(escopo: Escopo, etapa: Etapa): Promise<LinhaHabilidade[]> {
  const rows = await db
    .select({
      habilidadeId: habilidades.id,
      codigo: habilidades.codigo,
      tipoMatriz: habilidades.tipoMatriz,
      descricao: habilidades.descricao,
      disciplina: habilidades.disciplina,
      eixo: habilidades.eixo,
      errosTipicos: habilidades.errosTipicos,
      estrategiaDidatica: habilidades.estrategiaDidatica,
      total: sql<number>`count(*)::int`,
      acertos: sql<number>`count(*) filter (where ${respostas.correta})::int`,
      alunos: sql<number>`count(distinct ${respostas.alunoId})::int`,
    })
    .from(respostas)
    .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
    .innerJoin(habilidades, eq(habilidades.id, respostas.habilidadeId))
    .where(and(condEscopo(escopo), eq(habilidades.etapa, etapa)))
    .groupBy(habilidades.id);
  return rows.sort((a, b) => a.acertos / a.total - b.acertos / b.total);
}

/* ---------------- Erros mais frequentes (categoria do distrator) ---------------- */

export async function errosFrequentes(escopo: Escopo, filtro: { etapa: Etapa; habilidadeId?: string; limite?: number }) {
  return db
    .select({
      categoria: alternativas.categoriaErro,
      total: sql<number>`count(*)::int`,
    })
    .from(respostas)
    .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
    .innerJoin(alternativas, eq(alternativas.id, respostas.alternativaId))
    .innerJoin(itens, eq(itens.id, respostas.itemId))
    .where(
      and(
        condEscopo(escopo),
        eq(respostas.correta, false),
        eq(itens.etapa, filtro.etapa),
        filtro.habilidadeId ? eq(respostas.habilidadeId, filtro.habilidadeId) : undefined,
        sql`${alternativas.categoriaErro} is not null`,
      ),
    )
    .groupBy(alternativas.categoriaErro)
    .orderBy(desc(sql`count(*)`))
    .limit(filtro.limite ?? 5);
}

/* ---------------- Resumo de atividade por aluno ---------------- */

export async function resumoAlunos(turmaId: string) {
  return db
    .select({
      id: usuarios.id,
      nome: usuarios.nome,
      login: usuarios.login,
      ativo: usuarios.ativo,
      ultimoAcessoEm: usuarios.ultimoAcessoEm,
      total: sql<number>`count(${respostas.id})::int`,
      acertos: sql<number>`count(${respostas.id}) filter (where ${respostas.correta})::int`,
      ultimaResposta: sql<Date | null>`max(${respostas.respondidaEm})`,
    })
    .from(usuarios)
    .leftJoin(respostas, eq(respostas.alunoId, usuarios.id))
    .where(and(eq(usuarios.turmaId, turmaId), eq(usuarios.papel, "ALUNO")))
    .groupBy(usuarios.id)
    .orderBy(usuarios.nome);
}

/** Totais gerais para um escopo (ativos7d conta estritamente alunos ativos). */
export async function totaisEscopo(escopo: Escopo) {
  const [r] = await db
    .select({
      respostas: sql<number>`count(*)::int`,
      acertos: sql<number>`count(*) filter (where ${respostas.correta})::int`,
      alunosAtivos7d: sql<number>`count(distinct ${respostas.alunoId}) filter (where ${usuarios.ativo} and ${respostas.respondidaEm} > now() - interval '7 days')::int`,
    })
    .from(respostas)
    .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
    .where(condEscopo(escopo));
  return r;
}

export const pct = (acertos: number, total: number) => (total ? Math.round((acertos / total) * 100) : 0);

export type ResumoDistribuicao = {
  avaliados: number;
  media: number | null;
  padroes: Record<"INSUFICIENTE" | "BASICO" | "PROFICIENTE" | "AVANCADO", number>;
};

export function resumirDistribuicao(
  mapa: Map<string, Record<Disciplina, Proficiencia>>,
  disciplina: Disciplina,
): ResumoDistribuicao {
  const padroes = { INSUFICIENTE: 0, BASICO: 0, PROFICIENTE: 0, AVANCADO: 0 };
  let soma = 0;
  let avaliados = 0;
  for (const reg of mapa.values()) {
    const p = reg[disciplina];
    if (!p) continue;
    avaliados++;
    soma += p.theta;
    if (p.nivel) padroes[p.nivel.padrao]++;
  }
  return { avaliados, media: avaliados ? Math.round(soma / avaliados) : null, padroes };
}

/* ---------------- Engajamento do aluno (agregado em SQL — zero full-scan em RAM) ---------------- */

export async function engajamentoDoAluno(alunoId: string, etapa?: Etapa): Promise<ResumoEngajamento> {
  const filtroEtapa = etapa ? eq(itens.etapa, etapa) : undefined;
  const diaExpr = sql<string>`to_char(${respostas.respondidaEm} AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD')`;

  const [porDiaRows, porDiscRows, [sim]] = await Promise.all([
    db
      .select({
        dia: diaExpr,
        total: sql<number>`count(*)::int`,
      })
      .from(respostas)
      .innerJoin(itens, eq(itens.id, respostas.itemId))
      .where(and(eq(respostas.alunoId, alunoId), filtroEtapa))
      .groupBy(diaExpr),
    db
      .select({
        disciplina: itens.disciplina,
        total: sql<number>`count(*)::int`,
        acertos: sql<number>`count(*) filter (where ${respostas.correta})::int`,
      })
      .from(respostas)
      .innerJoin(itens, eq(itens.id, respostas.itemId))
      .where(and(eq(respostas.alunoId, alunoId), filtroEtapa))
      .groupBy(itens.disciplina),
    db
      .select({
        simulados: sql<number>`count(*)::int`,
      })
      .from(atividades)
      .where(
        and(
          eq(atividades.alunoId, alunoId),
          eq(atividades.tipo, "SIMULADO"),
          eq(atividades.status, "FINALIZADA"),
          etapa ? eq(atividades.etapa, etapa) : undefined,
        ),
      ),
  ]);

  let lpTotal = 0;
  let lpAcertos = 0;
  let mtTotal = 0;
  let mtAcertos = 0;
  for (const r of porDiscRows) {
    if (r.disciplina === "LINGUA_PORTUGUESA") {
      lpTotal = r.total;
      lpAcertos = r.acertos;
    } else {
      mtTotal = r.total;
      mtAcertos = r.acertos;
    }
  }

  return calcularEngajamento({
    diasContagem: porDiaRows,
    totalQuestoes: lpTotal + mtTotal,
    totalAcertos: lpAcertos + mtAcertos,
    simuladosConcluidos: sim?.simulados ?? 0,
    lpTotal,
    lpAcertos,
    mtTotal,
    mtAcertos,
  });
}

/* ---------------- Habilidades com itens aprovados (cacheadas com TTL 10 min) ---------------- */

type HabilidadeCatalogoRow = {
  id: string;
  codigo: string;
  descricao: string;
  disciplina: Disciplina;
  eixo: string;
  ineditaBncc: boolean;
  faixaSaebMin: number | null;
  qtdItens: number;
};

const catalogoHabCache = new Map<string, { dados: HabilidadeCatalogoRow[]; ate: number }>();

export async function habilidadesComItens(etapa: Etapa, disciplina?: Disciplina): Promise<HabilidadeCatalogoRow[]> {
  const chave = `${etapa}|${disciplina ?? "TODAS"}`;
  const agora = Date.now();
  const hit = catalogoHabCache.get(chave);
  if (hit && hit.ate > agora) return hit.dados;

  const dados = await db
    .select({
      id: habilidades.id,
      codigo: habilidades.codigo,
      descricao: habilidades.descricao,
      disciplina: habilidades.disciplina,
      eixo: habilidades.eixo,
      ineditaBncc: habilidades.ineditaBncc,
      faixaSaebMin: habilidades.faixaSaebMin,
      qtdItens: sql<number>`count(distinct ${itens.id})::int`,
    })
    .from(habilidades)
    .innerJoin(itemHabilidades, eq(itemHabilidades.habilidadeId, habilidades.id))
    .innerJoin(itens, and(eq(itens.id, itemHabilidades.itemId), eq(itens.status, "APROVADO")))
    .where(
      and(
        eq(habilidades.etapa, etapa),
        disciplina ? eq(habilidades.disciplina, disciplina) : undefined,
        or(eq(habilidades.tipoMatriz, "SAEB_2001"), eq(habilidades.ineditaBncc, true)),
      ),
    )
    .groupBy(habilidades.id)
    .orderBy(asc(habilidades.eixo), asc(sql`length(${habilidades.codigo})`), asc(habilidades.codigo));

  if (dados.length > 0) catalogoHabCache.set(chave, { dados, ate: agora + CACHE_TTL_MS });
  return dados;
}
