/**
 * Camada de dados do Caderno de Estudos, Biblioteca (com Confere ✓),
 * Caderno de Erros (Revisão Espaçada) e Mini Simulado Diário de Retenção.
 */
import "server-only";
import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lte, gt, sql } from "drizzle-orm";
import type { IlustracaoSpec } from "@/conteudo/ilustracao";
import { db } from "@/db";
import type { Db } from "@/db/client";
import {
  alternativas,
  atividadeItens,
  atividades,
  cadernoErros,
  type Disciplina,
  estudoHabilidades,
  type Etapa,
  habilidades,
  itemHabilidades,
  itens,
  type PapelPedagogico,
  respostas,
} from "@/db/schema";
import { desempenhoPorHabilidade, habilidadesComItens, pct } from "./consultas";
import { diaBrasil } from "./engajamento";
import { ErroEstudo } from "./erros-estudo";
import {
  type CandidatoEstudoDia,
  type CandidatoRetencao,
  calcularProximaRevisaoErro,
  calcularProximaRevisaoHabilidade,
  escolherEstudoDoDia,
  fimDoDiaBrasil,
  montarSemanaEstudo,
  rotuloPrazoRevisao,
  selecionarItensMiniSimulado,
} from "./revisao-espacada";
import { tituloCurtoHabilidade } from "./trilha";

type TxOuDb = Pick<Db, "select" | "insert" | "update" | "delete">;

/* ---------------- Atualização atômica ao responder ---------------- */

/**
 * Sincroniza o Caderno de Erros e a curva de retenção da habilidade de forma atômica
 * (usando INSERT ... ON CONFLICT DO UPDATE para eliminar corridas 23505).
 */
export async function registrarRespostaNaRevisaoEspacada(
  input: {
    alunoId: string;
    itemId: string;
    habilidadeId: string;
    habilidadeContextoId?: string | null;
    disciplina: Disciplina;
    alternativaId: string | null;
    correta: boolean;
    agora?: Date;
  },
  executor: TxOuDb = db,
) {
  const agora = input.agora ?? new Date();

  // 1) Caderno de Erros (upsert atômico)
  const [erroExistente] = await executor
    .select()
    .from(cadernoErros)
    .where(and(eq(cadernoErros.alunoId, input.alunoId), eq(cadernoErros.itemId, input.itemId)))
    .limit(1);

  if (!input.correta || erroExistente) {
    const prox = calcularProximaRevisaoErro(
      erroExistente
        ? {
            caixaRevisao: erroExistente.caixaRevisao,
            errosTotal: erroExistente.errosTotal,
            acertosSeguidos: erroExistente.acertosSeguidos,
            superadoEm: erroExistente.superadoEm,
          }
        : null,
      input.correta,
      agora,
    );

    const ultimaAlt = input.correta
      ? (erroExistente?.ultimaAlternativaId ?? null)
      : (input.alternativaId ?? erroExistente?.ultimaAlternativaId ?? null);

    await executor
      .insert(cadernoErros)
      .values({
        alunoId: input.alunoId,
        itemId: input.itemId,
        habilidadeId: input.habilidadeId,
        disciplina: input.disciplina,
        ultimaAlternativaId: ultimaAlt,
        caixaRevisao: prox.caixaRevisao,
        intervaloDias: prox.intervaloDias,
        proximaRevisaoEm: prox.proximaRevisaoEm,
        errosTotal: prox.errosTotal,
        acertosSeguidos: prox.acertosSeguidos,
        superadoEm: prox.superadoEm,
        ultimoErroEm: input.correta ? (erroExistente?.ultimoErroEm ?? agora) : agora,
        ultimaRevisaoEm: erroExistente ? agora : null,
      })
      .onConflictDoUpdate({
        target: [cadernoErros.alunoId, cadernoErros.itemId],
        set: {
          ultimaAlternativaId: ultimaAlt,
          caixaRevisao: prox.caixaRevisao,
          intervaloDias: prox.intervaloDias,
          proximaRevisaoEm: prox.proximaRevisaoEm,
          errosTotal: prox.errosTotal,
          acertosSeguidos: prox.acertosSeguidos,
          superadoEm: prox.superadoEm,
          ultimoErroEm: input.correta ? (erroExistente?.ultimoErroEm ?? agora) : agora,
          ultimaRevisaoEm: agora,
        },
      });
  }

  // 2) Curva de retenção da habilidade (atualiza principal e, se distinto, contexto do Estudo Guiado)
  const habsParaAtualizar = new Set<string>([input.habilidadeId]);
  if (input.habilidadeContextoId) habsParaAtualizar.add(input.habilidadeContextoId);

  const hojeYmd = diaBrasil(agora);

  for (const habId of habsParaAtualizar) {
    const [[est], [stats], [qtdBanco]] = await Promise.all([
      executor
        .select()
        .from(estudoHabilidades)
        .where(and(eq(estudoHabilidades.alunoId, input.alunoId), eq(estudoHabilidades.habilidadeId, habId)))
        .limit(1),
      executor
        .select({
          total: sql<number>`count(*)::int`,
          acertos: sql<number>`count(*) filter (where ${respostas.correta})::int`,
        })
        .from(respostas)
        .where(and(eq(respostas.alunoId, input.alunoId), eq(respostas.habilidadeId, habId))),
      executor
        .select({ total: sql<number>`count(distinct ${itens.id})::int` })
        .from(itemHabilidades)
        .innerJoin(itens, and(eq(itens.id, itemHabilidades.itemId), eq(itens.status, "APROVADO")))
        .where(eq(itemHabilidades.habilidadeId, habId)),
    ]);

    const totalResp = stats?.total ?? 0;
    const acertosResp = stats?.acertos ?? 0;
    const pctHab = totalResp > 0 ? Math.round((acertosResp / totalResp) * 100) : input.correta ? 100 : 0;
    const minRespostas = Math.min(2, Math.max(1, qtdBanco?.total ?? 1));
    const jaPraticouHoje = Boolean(est?.ultimaPraticaEm && diaBrasil(est.ultimaPraticaEm) === hojeYmd);

    const revHab = calcularProximaRevisaoHabilidade(est?.caixaRevisao ?? 1, pctHab, agora, {
      jaPraticouHoje,
      minimoRespostasAtingido: Math.max(totalResp, 1) >= minRespostas,
    });

    // Respeita se o aluno já concluiu ou se desmarcou manualmente (revalida somente com sessão atingindo critério)
    const novaConclusao = est?.concluidaEm ?? (revHab.concluirConfere ? agora : null);

    await executor
      .insert(estudoHabilidades)
      .values({
        alunoId: input.alunoId,
        habilidadeId: habId,
        teoriaLidaEm: null,
        concluidaEm: novaConclusao,
        concluidaManual: false,
        caixaRevisao: revHab.caixaRevisao,
        intervaloDias: revHab.intervaloDias,
        proximaRevisaoEm: revHab.proximaRevisaoEm,
        ultimaPraticaEm: agora,
        atualizadoEm: agora,
      })
      .onConflictDoUpdate({
        target: [estudoHabilidades.alunoId, estudoHabilidades.habilidadeId],
        set: {
          concluidaEm: novaConclusao,
          caixaRevisao: revHab.caixaRevisao,
          intervaloDias: revHab.intervaloDias,
          proximaRevisaoEm: revHab.proximaRevisaoEm,
          ultimaPraticaEm: agora,
          atualizadoEm: agora,
        },
      });
  }
}

/* ---------------- Confere (✓) e leitura de teoria (atômico + validado por etapa) ---------------- */

export async function marcarTeoriaLida(alunoId: string, etapa: Etapa, habilidadeId: string) {
  const [hab] = await db
    .select({ id: habilidades.id })
    .from(habilidades)
    .where(and(eq(habilidades.id, habilidadeId), eq(habilidades.etapa, etapa)))
    .limit(1);
  if (!hab) return;

  const agora = new Date();
  const proxDefault = new Date(agora.getTime() + 86_400_000);
  await db
    .insert(estudoHabilidades)
    .values({
      alunoId,
      habilidadeId,
      teoriaLidaEm: agora,
      concluidaEm: null,
      concluidaManual: false,
      caixaRevisao: 1,
      intervaloDias: 1,
      proximaRevisaoEm: proxDefault,
      ultimaPraticaEm: null,
      atualizadoEm: agora,
    })
    .onConflictDoUpdate({
      target: [estudoHabilidades.alunoId, estudoHabilidades.habilidadeId],
      set: {
        teoriaLidaEm: sql`COALESCE(${estudoHabilidades.teoriaLidaEm}, excluded.teoria_lida_em)`,
        proximaRevisaoEm: sql`COALESCE(${estudoHabilidades.proximaRevisaoEm}, excluded.proxima_revisao_em)`,
        atualizadoEm: agora,
      },
    });
}

export async function alternarConfereHabilidade(
  alunoId: string,
  etapa: Etapa,
  habilidadeId: string,
  concluida: boolean,
) {
  const [hab] = await db
    .select({ id: habilidades.id })
    .from(habilidades)
    .where(and(eq(habilidades.id, habilidadeId), eq(habilidades.etapa, etapa)))
    .limit(1);
  if (!hab) return;

  const agora = new Date();
  if (!concluida) {
    // Atualiza somente se já existir registro (evita criar linha vazia que simula habilidade estudada)
    await db
      .update(estudoHabilidades)
      .set({
        concluidaEm: null,
        concluidaManual: false,
        atualizadoEm: agora,
      })
      .where(and(eq(estudoHabilidades.alunoId, alunoId), eq(estudoHabilidades.habilidadeId, habilidadeId)));
    return;
  }

  const proxDefault = new Date(agora.getTime() + 3 * 86_400_000);
  await db
    .insert(estudoHabilidades)
    .values({
      alunoId,
      habilidadeId,
      teoriaLidaEm: agora,
      concluidaEm: agora,
      concluidaManual: true,
      caixaRevisao: 2,
      intervaloDias: 3,
      proximaRevisaoEm: proxDefault,
      ultimaPraticaEm: null,
      atualizadoEm: agora,
    })
    .onConflictDoUpdate({
      target: [estudoHabilidades.alunoId, estudoHabilidades.habilidadeId],
      set: {
        concluidaEm: sql`COALESCE(${estudoHabilidades.concluidaEm}, excluded.concluida_em)`,
        concluidaManual: true,
        proximaRevisaoEm: sql`COALESCE(${estudoHabilidades.proximaRevisaoEm}, excluded.proxima_revisao_em)`,
        atualizadoEm: agora,
      },
    });
}

/* ---------------- Biblioteca de Conteúdos (com Confere ✓) ---------------- */

export type ItemBiblioteca = {
  id: string;
  codigo: string;
  tituloCurto: string;
  descricao: string;
  disciplina: Disciplina;
  eixo: string;
  ineditaBncc: boolean;
  faixaSaebMin: number | null;
  qtdItens: number;
  acertos: number;
  total: number;
  pct: number | null;
  teoriaLida: boolean;
  concluida: boolean;
  proximaRevisaoEm: Date | null;
};

export async function carregarBibliotecaAluno(alunoId: string, etapa: Etapa, disciplina?: Disciplina): Promise<ItemBiblioteca[]> {
  const [catalogo, meuDesempenho, estudos] = await Promise.all([
    habilidadesComItens(etapa, disciplina),
    desempenhoPorHabilidade({ alunoId }, etapa),
    db
      .select({
        habilidadeId: estudoHabilidades.habilidadeId,
        teoriaLidaEm: estudoHabilidades.teoriaLidaEm,
        concluidaEm: estudoHabilidades.concluidaEm,
        proximaRevisaoEm: estudoHabilidades.proximaRevisaoEm,
      })
      .from(estudoHabilidades)
      .innerJoin(habilidades, eq(habilidades.id, estudoHabilidades.habilidadeId))
      .where(and(eq(estudoHabilidades.alunoId, alunoId), eq(habilidades.etapa, etapa))),
  ]);

  const mapDes = new Map(meuDesempenho.map((d) => [d.habilidadeId, d]));
  const mapEst = new Map(estudos.map((e) => [e.habilidadeId, e]));

  return catalogo.map((h) => {
    const d = mapDes.get(h.id);
    const e = mapEst.get(h.id);
    const perc = d ? pct(d.acertos, d.total) : null;
    const concluida = e ? Boolean(e.concluidaEm) : perc !== null && perc >= 70;
    return {
      id: h.id,
      codigo: h.codigo,
      tituloCurto: tituloCurtoHabilidade(h.disciplina, etapa, h.codigo, h.descricao),
      descricao: h.descricao,
      disciplina: h.disciplina,
      eixo: h.eixo,
      ineditaBncc: h.ineditaBncc,
      faixaSaebMin: h.faixaSaebMin,
      qtdItens: h.qtdItens,
      acertos: d?.acertos ?? 0,
      total: d?.total ?? 0,
      pct: perc,
      teoriaLida: Boolean(e?.teoriaLidaEm),
      concluida,
      proximaRevisaoEm: e?.proximaRevisaoEm ?? null,
    };
  });
}

/* ---------------- Caderno de Erros (contagem leve + consulta paginada) ---------------- */

export type ItemCadernoErro = {
  itemId: string;
  habilidadeId: string;
  habCodigo: string;
  habTitulo: string;
  habDescricao: string;
  disciplina: Disciplina;
  comando: string;
  suporteMarkdown: string | null;
  suporteImagemUrl: string | null;
  suporteFonte: string | null;
  ilustracaoSpec: IlustracaoSpec | null;
  resolucao: string | null;
  letraMarcada: string | null;
  textoMarcado: string | null;
  diagnosticoErro: string | null;
  letraCorreta: string;
  textoCorreto: string;
  caixaRevisao: number;
  intervaloDias: number;
  proximaRevisaoEm: Date;
  errosTotal: number;
  acertosSeguidos: number;
  superadoEm: Date | null;
  prazoTexto: string;
  vencida: boolean;
};

export type AbaCadernoErros = "hoje" | "agendados" | "superados";

/** Contagem ultraleve (3 inteiros em 1 query SQL) usada na Home e nos cards do Caderno de Erros. */
export async function contarCadernoErros(alunoId: string, etapa: Etapa) {
  const limiteHojeIso = fimDoDiaBrasil().toISOString();
  const [row] = await db
    .select({
      paraHoje: sql<number>`count(*) filter (where ${cadernoErros.superadoEm} is null and ${cadernoErros.proximaRevisaoEm} <= ${limiteHojeIso}::timestamptz)::int`,
      agendados: sql<number>`count(*) filter (where ${cadernoErros.superadoEm} is null and ${cadernoErros.proximaRevisaoEm} > ${limiteHojeIso}::timestamptz)::int`,
      superados: sql<number>`count(*) filter (where ${cadernoErros.superadoEm} is not null)::int`,
    })
    .from(cadernoErros)
    .innerJoin(itens, eq(itens.id, cadernoErros.itemId))
    .where(and(eq(cadernoErros.alunoId, alunoId), eq(itens.etapa, etapa)));

  return {
    paraHoje: row?.paraHoje ?? 0,
    agendados: row?.agendados ?? 0,
    superados: row?.superados ?? 0,
  };
}

/** Busca paginada do Caderno de Erros (renderiza apenas a aba e página ativas). */
export async function carregarCadernoErrosPaginado(
  alunoId: string,
  etapa: Etapa,
  opcoes: { aba?: AbaCadernoErros; pagina?: number; porPagina?: number } = {},
) {
  const porPagina = Math.min(50, Math.max(1, opcoes.porPagina ?? 20));
  const contagens = await contarCadernoErros(alunoId, etapa);

  const abaEfetiva: AbaCadernoErros =
    opcoes.aba ??
    (contagens.paraHoje > 0 ? "hoje" : contagens.agendados > 0 ? "agendados" : "superados");

  const totalAba =
    abaEfetiva === "hoje" ? contagens.paraHoje : abaEfetiva === "agendados" ? contagens.agendados : contagens.superados;
  const totalPaginas = Math.max(1, Math.ceil(totalAba / porPagina));
  const pagina = Math.min(totalPaginas, Math.max(1, opcoes.pagina ?? 1));
  const offset = (pagina - 1) * porPagina;

  const agora = new Date();
  const limiteHoje = fimDoDiaBrasil(agora);

  const filtroAba =
    abaEfetiva === "hoje"
      ? and(isNull(cadernoErros.superadoEm), lte(cadernoErros.proximaRevisaoEm, limiteHoje))
      : abaEfetiva === "agendados"
        ? and(isNull(cadernoErros.superadoEm), gt(cadernoErros.proximaRevisaoEm, limiteHoje))
        : isNotNull(cadernoErros.superadoEm);

  const linhas = await db
    .select({
      itemId: cadernoErros.itemId,
      habilidadeId: cadernoErros.habilidadeId,
      disciplina: cadernoErros.disciplina,
      ultimaAlternativaId: cadernoErros.ultimaAlternativaId,
      caixaRevisao: cadernoErros.caixaRevisao,
      intervaloDias: cadernoErros.intervaloDias,
      proximaRevisaoEm: cadernoErros.proximaRevisaoEm,
      errosTotal: cadernoErros.errosTotal,
      acertosSeguidos: cadernoErros.acertosSeguidos,
      superadoEm: cadernoErros.superadoEm,
      habCodigo: habilidades.codigo,
      habDescricao: habilidades.descricao,
      comando: itens.comando,
      suporteMarkdown: itens.suporteMarkdown,
      suporteImagemUrl: itens.suporteImagemUrl,
      suporteFonte: itens.suporteFonte,
      ilustracaoSpec: itens.ilustracaoSpec,
      resolucao: itens.resolucaoComentada,
    })
    .from(cadernoErros)
    .innerJoin(itens, eq(itens.id, cadernoErros.itemId))
    .innerJoin(habilidades, eq(habilidades.id, cadernoErros.habilidadeId))
    .where(and(eq(cadernoErros.alunoId, alunoId), eq(itens.etapa, etapa), filtroAba))
    .orderBy(abaEfetiva === "superados" ? desc(cadernoErros.superadoEm) : asc(cadernoErros.proximaRevisaoEm))
    .limit(porPagina)
    .offset(offset);

  if (!linhas.length) {
    return { aba: abaEfetiva, pagina, totalPaginas, contagens, itens: [] as ItemCadernoErro[] };
  }

  const itemIds = linhas.map((l) => l.itemId);
  const alts = await db.select().from(alternativas).where(inArray(alternativas.itemId, itemIds));
  const altsPorItem = new Map<string, (typeof alts)[number][]>();
  for (const a of alts) {
    const arr = altsPorItem.get(a.itemId);
    if (arr) arr.push(a);
    else altsPorItem.set(a.itemId, [a]);
  }

  const itensFormatados: ItemCadernoErro[] = linhas.map((l) => {
    const listaAlts = altsPorItem.get(l.itemId) ?? [];
    const marcada = listaAlts.find((a) => a.id === l.ultimaAlternativaId) ?? null;
    const correta = listaAlts.find((a) => a.ehGabarito) ?? null;
    const prazo = rotuloPrazoRevisao(l.proximaRevisaoEm, agora);

    return {
      itemId: l.itemId,
      habilidadeId: l.habilidadeId,
      habCodigo: l.habCodigo,
      habTitulo: tituloCurtoHabilidade(l.disciplina, etapa, l.habCodigo, l.habDescricao),
      habDescricao: l.habDescricao,
      disciplina: l.disciplina,
      comando: l.comando,
      suporteMarkdown: l.suporteMarkdown,
      suporteImagemUrl: l.suporteImagemUrl,
      suporteFonte: l.suporteFonte,
      ilustracaoSpec: l.ilustracaoSpec ?? null,
      resolucao: l.resolucao,
      letraMarcada: marcada?.letra ?? null,
      textoMarcado: marcada?.texto ?? null,
      diagnosticoErro: marcada?.diagnostico ?? null,
      letraCorreta: correta?.letra ?? "?",
      textoCorreto: correta?.texto ?? "",
      caixaRevisao: l.caixaRevisao,
      intervaloDias: l.intervaloDias,
      proximaRevisaoEm: l.proximaRevisaoEm,
      errosTotal: l.errosTotal,
      acertosSeguidos: l.acertosSeguidos,
      superadoEm: l.superadoEm,
      prazoTexto: l.superadoEm ? "Superado ✓" : prazo.texto,
      vencida: !l.superadoEm && prazo.vencida,
    };
  });

  return { aba: abaEfetiva, pagina, totalPaginas, contagens, itens: itensFormatados };
}

/* ---------------- Mini Simulado Diário & Revisão de Erros ---------------- */

export const TAMANHO_MINI_SIMULADO = 5;

/** Inicia um Mini Simulado Diário de Retenção puxando apenas conteúdos que o aluno JÁ VIU. */
export async function iniciarMiniSimuladoRetencao(alunoId: string, etapa: Etapa, disciplinaFiltro?: Disciplina | null) {
  const [estudos, desemp, respItens] = await Promise.all([
    db
      .select()
      .from(estudoHabilidades)
      .innerJoin(habilidades, eq(habilidades.id, estudoHabilidades.habilidadeId))
      .where(and(eq(estudoHabilidades.alunoId, alunoId), eq(habilidades.etapa, etapa))),
    desempenhoPorHabilidade({ alunoId }, etapa),
    db
      .select({
        itemId: respostas.itemId,
        ultima: sql<Date>`max(${respostas.respondidaEm})`,
      })
      .from(respostas)
      .where(eq(respostas.alunoId, alunoId))
      .groupBy(respostas.itemId),
  ]);

  const mapEst = new Map(estudos.map((r) => [r.estudo_habilidades.habilidadeId, r.estudo_habilidades]));
  const mapDes = new Map(desemp.map((d) => [d.habilidadeId, d]));
  const habsVistasIds = new Set<string>([...mapEst.keys(), ...mapDes.keys()]);

  if (!habsVistasIds.size) {
    throw new ErroEstudo(
      "Conclua primeiro o Estudo do Dia para liberar o Mini Simulado de Retenção.",
      "mini_simulado_bloqueado",
    );
  }

  // Busca itens aprovados ligados (principal ou secundária) às habilidades já vistas
  const poolBruto = await db
    .selectDistinctOn([itens.id], {
      itemId: itens.id,
      habilidadeId: itemHabilidades.habilidadeId,
      disciplina: itens.disciplina,
    })
    .from(itens)
    .innerJoin(itemHabilidades, eq(itemHabilidades.itemId, itens.id))
    .where(
      and(
        eq(itens.etapa, etapa),
        eq(itens.status, "APROVADO"),
        disciplinaFiltro ? eq(itens.disciplina, disciplinaFiltro) : undefined,
        inArray(itemHabilidades.habilidadeId, [...habsVistasIds]),
      ),
    )
    .orderBy(itens.id, desc(itemHabilidades.ehPrincipal));

  if (!poolBruto.length) {
    throw new ErroEstudo(
      "Estude pelo menos um conteúdo dessa disciplina para liberar o Mini Simulado.",
      "mini_simulado_disciplina",
    );
  }

  const mapRespItem = new Map(respItens.map((r) => [r.itemId, new Date(r.ultima).getTime()]));

  const candidatos: CandidatoRetencao[] = poolBruto.map((p) => {
    const e = mapEst.get(p.habilidadeId);
    const d = mapDes.get(p.habilidadeId);
    return {
      itemId: p.itemId,
      habilidadeId: p.habilidadeId,
      disciplina: p.disciplina,
      proximaRevisaoHabEm: e?.proximaRevisaoEm ? e.proximaRevisaoEm.getTime() : null,
      ultimaRespostaItemEm: mapRespItem.get(p.itemId) ?? null,
      ultimaPraticaHabEm: e?.ultimaPraticaEm ? e.ultimaPraticaEm.getTime() : null,
      pctHab: d ? pct(d.acertos, d.total) : null,
    };
  });

  const escolhidos = selecionarItensMiniSimulado(candidatos, TAMANHO_MINI_SIMULADO);
  const discPrincipal: Disciplina =
    disciplinaFiltro ??
    (escolhidos.filter((x) => x.disciplina === "LINGUA_PORTUGUESA").length >
    escolhidos.filter((x) => x.disciplina === "MATEMATICA").length
      ? "LINGUA_PORTUGUESA"
      : "MATEMATICA");

  return db.transaction(async (tx) => {
    const [a] = await tx
      .insert(atividades)
      .values({
        alunoId,
        tipo: "MINI_SIMULADO",
        etapa,
        disciplina: discPrincipal,
        totalItens: escolhidos.length,
      })
      .returning({ id: atividades.id });

    await tx
      .insert(atividadeItens)
      .values(escolhidos.map((c, idx) => ({ atividadeId: a.id, itemId: c.itemId, ordem: idx + 1 })));
    return a.id;
  });
}

/** Inicia uma sessão focada de revisão dos erros do Caderno de Erros (usando dia civil BR). */
export async function iniciarRevisaoCadernoErros(alunoId: string, etapa: Etapa, itemEspecificoId?: string | null) {
  const limiteHoje = fimDoDiaBrasil();
  let selecionados: { itemId: string; disciplina: Disciplina }[];

  if (itemEspecificoId) {
    selecionados = await db
      .select({ itemId: cadernoErros.itemId, disciplina: cadernoErros.disciplina })
      .from(cadernoErros)
      .innerJoin(itens, eq(itens.id, cadernoErros.itemId))
      .where(
        and(
          eq(cadernoErros.alunoId, alunoId),
          eq(cadernoErros.itemId, itemEspecificoId),
          eq(itens.etapa, etapa),
          eq(itens.status, "APROVADO"),
        ),
      )
      .limit(1);
  } else {
    selecionados = await db
      .select({ itemId: cadernoErros.itemId, disciplina: cadernoErros.disciplina })
      .from(cadernoErros)
      .innerJoin(itens, eq(itens.id, cadernoErros.itemId))
      .where(
        and(
          eq(cadernoErros.alunoId, alunoId),
          eq(itens.etapa, etapa),
          eq(itens.status, "APROVADO"),
          isNull(cadernoErros.superadoEm),
          lte(cadernoErros.proximaRevisaoEm, limiteHoje),
        ),
      )
      .orderBy(asc(cadernoErros.proximaRevisaoEm))
      .limit(6);

    if (!selecionados.length) {
      selecionados = await db
        .select({ itemId: cadernoErros.itemId, disciplina: cadernoErros.disciplina })
        .from(cadernoErros)
        .innerJoin(itens, eq(itens.id, cadernoErros.itemId))
        .where(
          and(
            eq(cadernoErros.alunoId, alunoId),
            eq(itens.etapa, etapa),
            eq(itens.status, "APROVADO"),
            isNull(cadernoErros.superadoEm),
          ),
        )
        .orderBy(asc(cadernoErros.proximaRevisaoEm))
        .limit(5);
    }
  }

  if (!selecionados.length) {
    throw new ErroEstudo(
      "Seu Caderno de Erros está zerado! Continue praticando e qualquer erro aparecerá aqui.",
      "caderno_zerado",
    );
  }

  const discPrincipal: Disciplina =
    selecionados.filter((x) => x.disciplina === "LINGUA_PORTUGUESA").length >
    selecionados.filter((x) => x.disciplina === "MATEMATICA").length
      ? "LINGUA_PORTUGUESA"
      : "MATEMATICA";

  return db.transaction(async (tx) => {
    const [a] = await tx
      .insert(atividades)
      .values({
        alunoId,
        tipo: "REVISAO_ERROS",
        etapa,
        disciplina: discPrincipal,
        totalItens: selecionados.length,
      })
      .returning({ id: atividades.id });

    await tx
      .insert(atividadeItens)
      .values(selecionados.map((c, idx) => ({ atividadeId: a.id, itemId: c.itemId, ordem: idx + 1 })));
    return a.id;
  });
}

/* ---------------- Estudo Guiado (Aula + Prática em 1 tela) ---------------- */

type ItemSessaoDb = {
  id: string;
  nivelDificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  tipoSuporte: string | null;
  suporteMarkdown: string | null;
  suporteImagemUrl: string | null;
  suporteFonte: string | null;
  ilustracaoSpec: IlustracaoSpec | null;
  comando: string;
  resolucao: string | null;
};

async function carregarSessaoPorPapel(
  alunoId: string,
  etapa: Etapa,
  hab: typeof habilidades.$inferSelect,
  papel: PapelPedagogico,
  limite: number,
) {
  const [abertas, poolAtual] = await Promise.all([
    db
      .select()
      .from(atividades)
      .where(
        and(
          eq(atividades.alunoId, alunoId),
          eq(atividades.tipo, "ESTUDO"),
          eq(atividades.habilidadeId, hab.id),
          eq(atividades.papelEstudo, papel),
          eq(atividades.status, "EM_ANDAMENTO"),
        ),
      )
      .orderBy(desc(atividades.iniciadaEm))
      .limit(1),
    db
      .select({
        id: itens.id,
        nivelDificuldade: itens.nivelDificuldade,
        tipoSuporte: itens.tipoSuporte,
        suporteMarkdown: itens.suporteMarkdown,
        suporteImagemUrl: itens.suporteImagemUrl,
        suporteFonte: itens.suporteFonte,
        ilustracaoSpec: itens.ilustracaoSpec,
        comando: itens.comando,
        resolucao: itens.resolucaoComentada,
        bSaeb: itens.bSaeb,
      })
      .from(itens)
      .innerJoin(itemHabilidades, eq(itemHabilidades.itemId, itens.id))
      .where(
        and(
          eq(itemHabilidades.habilidadeId, hab.id),
          eq(itens.etapa, etapa),
          eq(itens.papelPedagogico, papel),
          eq(itens.status, "APROVADO"),
        ),
      )
      .orderBy(desc(itemHabilidades.ehPrincipal), asc(itens.bSaeb))
      .limit(limite),
  ]);

  let atv = abertas[0] ?? null;
  let itensSessao: ItemSessaoDb[] = [];
  let respsExistentes: (typeof respostas.$inferSelect)[] = [];

  if (atv) {
    [itensSessao, respsExistentes] = await Promise.all([
      db
        .select({
          id: itens.id,
          nivelDificuldade: itens.nivelDificuldade,
          tipoSuporte: itens.tipoSuporte,
          suporteMarkdown: itens.suporteMarkdown,
          suporteImagemUrl: itens.suporteImagemUrl,
          suporteFonte: itens.suporteFonte,
          ilustracaoSpec: itens.ilustracaoSpec,
          comando: itens.comando,
          resolucao: itens.resolucaoComentada,
        })
        .from(atividadeItens)
        .innerJoin(itens, eq(itens.id, atividadeItens.itemId))
        .where(eq(atividadeItens.atividadeId, atv.id))
        .orderBy(asc(atividadeItens.ordem)),
      db.select().from(respostas).where(eq(respostas.atividadeId, atv.id)),
    ]);

    // Se a sessão ainda não tem respostas e o banco ganhou novas questões, atualiza os itens da sessão
    if (respsExistentes.length === 0 && poolAtual.length > itensSessao.length) {
      await db.transaction(async (tx) => {
        await tx.delete(atividadeItens).where(eq(atividadeItens.atividadeId, atv!.id));
        await tx
          .insert(atividadeItens)
          .values(poolAtual.map((it, idx) => ({ atividadeId: atv!.id, itemId: it.id, ordem: idx + 1 })));
        await tx.update(atividades).set({ totalItens: poolAtual.length }).where(eq(atividades.id, atv!.id));
      });
      itensSessao = poolAtual;
    }
  }

  if (!atv && poolAtual.length) {
    itensSessao = poolAtual;
    try {
      atv = await db.transaction(async (tx) => {
        const [criada] = await tx
          .insert(atividades)
          .values({
            alunoId,
            tipo: "ESTUDO",
            etapa,
            disciplina: hab.disciplina,
            habilidadeId: hab.id,
            papelEstudo: papel,
            totalItens: poolAtual.length,
          })
          .returning();
        await tx
          .insert(atividadeItens)
          .values(poolAtual.map((it, idx) => ({ atividadeId: criada.id, itemId: it.id, ordem: idx + 1 })));
        return criada;
      });
    } catch {
      const [existente] = await db
        .select()
        .from(atividades)
        .where(
          and(
            eq(atividades.alunoId, alunoId),
            eq(atividades.tipo, "ESTUDO"),
            eq(atividades.habilidadeId, hab.id),
            eq(atividades.papelEstudo, papel),
            eq(atividades.status, "EM_ANDAMENTO"),
          ),
        )
        .limit(1);
      atv = existente ?? null;
    }
  }

  const itemIds = itensSessao.map((i) => i.id);
  const alts = itemIds.length
    ? await db.select().from(alternativas).where(inArray(alternativas.itemId, itemIds)).orderBy(asc(alternativas.letra))
    : [];

  const respPorItem = new Map(respsExistentes.map((r) => [r.itemId, r]));

  const questoes = itensSessao.map((it, idx) => {
    const listaAlts = alts.filter((a) => a.itemId === it.id);
    const resp = respPorItem.get(it.id) ?? null;
    const gabarito = listaAlts.find((a) => a.ehGabarito);
    const marcada = resp ? listaAlts.find((a) => a.id === resp.alternativaId) : null;

    return {
      ordem: idx + 1,
      itemId: it.id,
      nivelDificuldade: it.nivelDificuldade,
      tipoSuporte: it.tipoSuporte,
      suporteMarkdown: it.suporteMarkdown,
      suporteImagemUrl: it.suporteImagemUrl,
      suporteFonte: it.suporteFonte,
      ilustracaoSpec: it.ilustracaoSpec ?? null,
      comando: it.comando,
      alternativas: listaAlts.map((a) => ({ id: a.id, letra: a.letra, texto: a.texto })),
      respostaInicial: resp
        ? {
            alternativaMarcadaId: resp.alternativaId,
            correta: resp.correta,
            alternativaCorretaId: gabarito?.id ?? "",
            alternativaCorretaTexto: gabarito?.texto ?? "",
            diagnostico: resp.correta ? null : (marcada?.diagnostico ?? null),
            resolucao: it.resolucao,
            explicacoesAlternativas: listaAlts.map((a) => ({
              id: a.id,
              letra: a.letra,
              texto: a.texto,
              ehGabarito: a.ehGabarito,
              diagnostico: a.diagnostico,
            })),
          }
        : null,
    };
  });

  return { atividadeId: atv?.id ?? null, questoes };
}

export async function carregarOuCriarAtividadeEstudo(alunoId: string, etapa: Etapa, habilidadeId: string) {
  const [hab] = await db
    .select()
    .from(habilidades)
    .where(and(eq(habilidades.id, habilidadeId), eq(habilidades.etapa, etapa)))
    .limit(1);
  if (!hab) return null;

  const [fixacao, propostos, [estudo]] = await Promise.all([
    carregarSessaoPorPapel(alunoId, etapa, hab, "FIXACAO", 5),
    carregarSessaoPorPapel(alunoId, etapa, hab, "PROPOSTO", 10),
    db
      .select()
      .from(estudoHabilidades)
      .where(and(eq(estudoHabilidades.alunoId, alunoId), eq(estudoHabilidades.habilidadeId, habilidadeId)))
      .limit(1),
  ]);

  return {
    habilidade: hab,
    estudo: estudo ?? null,
    fixacao,
    propostos,
  };
}

/* ---------------- Plano do Dia para a Home (/aluno) — otimizado ---------------- */

export async function carregarCadernoDoDia(alunoId: string, etapa: Etapa) {
  const agora = new Date();
  const hojeYmd = diaBrasil(agora);
  const limiteHoje = fimDoDiaBrasil(agora);
  const oitoDiasAtras = new Date(agora.getTime() - 8 * 86_400_000);
  const diaExpr = sql<string>`to_char(${respostas.respondidaEm} AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD')`;
  const inicioHojeBr = new Date(Date.UTC(Number(hojeYmd.slice(0, 4)), Number(hojeYmd.slice(5, 7)) - 1, Number(hojeYmd.slice(8, 10)), 3, 0, 0));

  const [biblioteca, contagensErros, ultimasAtvs, feitasHojeRows, diasSemanaRows] = await Promise.all([
    carregarBibliotecaAluno(alunoId, etapa),
    contarCadernoErros(alunoId, etapa),
    db
      .select({
        id: atividades.id,
        tipo: atividades.tipo,
        disciplina: atividades.disciplina,
        status: atividades.status,
        acertos: atividades.acertos,
        totalItens: atividades.totalItens,
        tempoLimiteMin: atividades.tempoLimiteMin,
        iniciadaEm: atividades.iniciadaEm,
        finalizadaEm: atividades.finalizadaEm,
      })
      .from(atividades)
      .where(and(eq(atividades.alunoId, alunoId), eq(atividades.etapa, etapa)))
      .orderBy(desc(atividades.iniciadaEm))
      .limit(12),
    db
      .selectDistinct({ tipo: atividades.tipo })
      .from(atividades)
      .where(
        and(
          eq(atividades.alunoId, alunoId),
          eq(atividades.etapa, etapa),
          eq(atividades.status, "FINALIZADA"),
          gte(atividades.finalizadaEm, inicioHojeBr),
        ),
      ),
    db
      .selectDistinct({ dia: diaExpr })
      .from(respostas)
      .where(and(eq(respostas.alunoId, alunoId), gte(respostas.respondidaEm, oitoDiasAtras))),
  ]);

  const diasSet = new Set(diasSemanaRows.map((r) => r.dia));
  const semana = montarSemanaEstudo(diasSet, hojeYmd);

  const ultimaEstudo = ultimasAtvs.find(
    (a) => (a.tipo === "ESTUDO" || a.tipo === "TREINO") && (a.status === "FINALIZADA" || a.acertos > 0),
  );
  const candidatosDia: CandidatoEstudoDia[] = biblioteca.map((b) => ({
    id: b.id,
    codigo: b.codigo,
    disciplina: b.disciplina,
    faixaSaebMin: b.faixaSaebMin,
    concluida: b.concluida,
    teoriaLida: b.teoriaLida,
    totalRespostas: b.total,
    pctAcerto: b.pct,
  }));

  const escolha = escolherEstudoDoDia(candidatosDia, ultimaEstudo?.disciplina ?? null);
  const estudoDoDia = escolha ? biblioteca.find((b) => b.id === escolha.id) ?? null : null;

  const conteudosVistos = biblioteca.filter((b) => b.total > 0 || b.teoriaLida || b.concluida).length;
  const conteudosVencidosRevisao = biblioteca.filter(
    (b) => b.proximaRevisaoEm && b.proximaRevisaoEm.getTime() <= limiteHoje.getTime(),
  ).length;
  const concluidosTotal = biblioteca.filter((b) => b.concluida).length;

  const tiposFeitosHoje = new Set(feitasHojeRows.map((r) => r.tipo));
  const estudoFeitoHoje = tiposFeitosHoje.has("ESTUDO") || tiposFeitosHoje.has("TREINO");
  const miniSimuladoFeitoHoje = tiposFeitosHoje.has("MINI_SIMULADO");
  const revisaoErrosFeitaHoje = tiposFeitosHoje.has("REVISAO_ERROS");

  // Ignora simulados com prazo já expirado no banner "Continuar"
  const agoraMs = agora.getTime();
  const emAndamento =
    ultimasAtvs.find((a) => {
      if (a.status !== "EM_ANDAMENTO" || a.tipo === "ESTUDO") return false;
      if (a.tempoLimiteMin && a.iniciadaEm.getTime() + a.tempoLimiteMin * 60_000 + 60_000 < agoraMs) {
        return false;
      }
      return true;
    }) ?? null;

  return {
    hojeYmd,
    semana,
    estudoDoDia,
    estudoFeitoHoje,
    miniSimuladoFeitoHoje,
    revisaoErrosFeitaHoje,
    conteudosVistos,
    conteudosVencidosRevisao,
    concluidosTotal,
    totalBiblioteca: biblioteca.length,
    errosParaHoje: contagensErros.paraHoje,
    errosAgendados: contagensErros.agendados,
    errosSuperados: contagensErros.superados,
    emAndamento,
    recentes: ultimasAtvs
      .filter((a) => a.status === "FINALIZADA" || a.tipo !== "ESTUDO" || a.acertos > 0)
      .slice(0, 5),
  };
}
