import "server-only";
import { and, eq, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  cadernoErros,
  type Disciplina,
  escolas,
  estudoHabilidades,
  type Etapa,
  habilidades,
  itemHabilidades,
  itens,
  respostas,
  turmas,
  usuarios,
} from "@/db/schema";
import { pct } from "./consultas";
import { selecionarFocoProximaAula } from "./pedagogico-professor";

/* ---------------- Resumo consolidado para /professor ---------------- */

export type ResumoTurmaCard = {
  qtdAlunos: number;
  totalRespostas: number;
  acertos: number;
  ativos7d: number;
  inativos7d: number;
  errosPendentes: number;
  prioridade: {
    codigo: string;
    disciplina: Disciplina;
    pctAcerto: number;
    total: number;
    alunos: number;
  } | null;
};

export async function resumoTurmasProfessor(
  turmasLista: { id: string; etapa: Etapa }[],
): Promise<Map<string, ResumoTurmaCard>> {
  const mapa = new Map<string, ResumoTurmaCard>();
  if (turmasLista.length === 0) return mapa;

  const ids = turmasLista.map((t) => t.id);

  const [statsAlunos, statsResp, statsErros, habsPorTurma] = await Promise.all([
    db
      .select({
        turmaId: usuarios.turmaId,
        alunos: sql<number>`count(*) filter (where ${usuarios.ativo})::int`,
        inativos7d: sql<number>`count(*) filter (where ${usuarios.ativo} and (${usuarios.ultimoAcessoEm} is null or ${usuarios.ultimoAcessoEm} < now() - interval '7 days'))::int`,
      })
      .from(usuarios)
      .where(and(eq(usuarios.papel, "ALUNO"), inArray(usuarios.turmaId, ids)))
      .groupBy(usuarios.turmaId),
    db
      .select({
        turmaId: usuarios.turmaId,
        total: sql<number>`count(${respostas.id})::int`,
        acertos: sql<number>`count(${respostas.id}) filter (where ${respostas.correta})::int`,
        ativos7d: sql<number>`count(distinct ${respostas.alunoId}) filter (where ${usuarios.ativo} and ${respostas.respondidaEm} > now() - interval '7 days')::int`,
      })
      .from(respostas)
      .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
      .where(inArray(usuarios.turmaId, ids))
      .groupBy(usuarios.turmaId),
    db
      .select({
        turmaId: usuarios.turmaId,
        pendentes: sql<number>`count(*)::int`,
      })
      .from(cadernoErros)
      .innerJoin(usuarios, eq(usuarios.id, cadernoErros.alunoId))
      .where(and(inArray(usuarios.turmaId, ids), eq(usuarios.ativo, true), isNull(cadernoErros.superadoEm)))
      .groupBy(usuarios.turmaId),
    db
      .select({
        turmaId: usuarios.turmaId,
        habilidadeId: habilidades.id,
        codigo: habilidades.codigo,
        descricao: habilidades.descricao,
        disciplina: habilidades.disciplina,
        eixo: habilidades.eixo,
        etapa: habilidades.etapa,
        estrategiaDidatica: habilidades.estrategiaDidatica,
        errosTipicos: habilidades.errosTipicos,
        total: sql<number>`count(*)::int`,
        acertos: sql<number>`count(*) filter (where ${respostas.correta})::int`,
        alunos: sql<number>`count(distinct ${respostas.alunoId})::int`,
      })
      .from(respostas)
      .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
      .innerJoin(habilidades, eq(habilidades.id, respostas.habilidadeId))
      .where(inArray(usuarios.turmaId, ids))
      .groupBy(usuarios.turmaId, habilidades.id),
  ]);

  const mapAlunos = new Map(statsAlunos.map((s) => [s.turmaId, s]));
  const mapResp = new Map(statsResp.map((s) => [s.turmaId, s]));
  const mapErros = new Map(statsErros.map((s) => [s.turmaId, s.pendentes]));
  const mapEtapa = new Map(turmasLista.map((t) => [t.id, t.etapa]));

  const habsAgrupadas = new Map<string, typeof habsPorTurma>();
  for (const row of habsPorTurma) {
    if (!row.turmaId) continue;
    if (mapEtapa.get(row.turmaId) !== row.etapa) continue;
    const arr = habsAgrupadas.get(row.turmaId) ?? [];
    arr.push(row);
    habsAgrupadas.set(row.turmaId, arr);
  }

  for (const t of turmasLista) {
    const a = mapAlunos.get(t.id);
    const r = mapResp.get(t.id);
    const habs = habsAgrupadas.get(t.id) ?? [];
    const [top] = selecionarFocoProximaAula(habs, 1);

    mapa.set(t.id, {
      qtdAlunos: a?.alunos ?? 0,
      inativos7d: a?.inativos7d ?? 0,
      totalRespostas: r?.total ?? 0,
      acertos: r?.acertos ?? 0,
      ativos7d: r?.ativos7d ?? 0,
      errosPendentes: mapErros.get(t.id) ?? 0,
      prioridade: top
        ? {
            codigo: top.habilidade.codigo,
            disciplina: top.habilidade.disciplina,
            pctAcerto: top.pctAcerto,
            total: top.habilidade.total,
            alunos: top.habilidade.alunos,
          }
        : null,
    });
  }

  return mapa;
}

/* ---------------- Detalhes pedagógicos de uma turma ---------------- */

export type AlunoErroResumo = {
  id: string;
  nome: string;
};

export type HabilidadeDetalhadaTurma = {
  habilidadeId: string;
  codigo: string;
  tipoMatriz: string;
  descricao: string;
  disciplina: Disciplina;
  eixo: string;
  oQueCai: string | null;
  oQueNaoCai: string | null;
  errosTipicos: string | null;
  estrategiaDidatica: string | null;
  prerequisitos: { codigo: string; tipoMatriz: string; prioridade: number }[];
  deParaBncc: { codigoBncc: string; grauCorrespondencia: string; observacao: string | null }[];
  total: number;
  acertos: number;
  alunos: number;
  alunosComErroPendente: AlunoErroResumo[];
};

export type FraquezaAluno = {
  habilidadeId: string;
  codigo: string;
  disciplina: Disciplina;
  descricao: string;
  acertos: number;
  total: number;
  pct: number;
};

export type TurmaAtalho = {
  id: string;
  nome: string;
  escolaNome: string;
  etapa: Etapa;
};

export async function detalhesPedagogicosTurma(turmaId: string, etapa: Etapa) {
  // Faz apenas 1 varredura agregada em `respostas` por (aluno, habilidade) e deriva o resumo da turma em memória
  const [totalMatrizRow, estudoRows, errosCadernoRows, respPorAlunoHab] = await Promise.all([
    db
      .select({
        total: sql<number>`count(distinct ${habilidades.id})::int`,
      })
      .from(habilidades)
      .innerJoin(itemHabilidades, eq(itemHabilidades.habilidadeId, habilidades.id))
      .innerJoin(itens, and(eq(itens.id, itemHabilidades.itemId), eq(itens.status, "APROVADO")))
      .where(
        and(
          eq(habilidades.etapa, etapa),
          or(eq(habilidades.tipoMatriz, "SAEB_2001"), eq(habilidades.ineditaBncc, true)),
        ),
      ),
    db
      .select({
        alunoId: estudoHabilidades.alunoId,
        concluidas: sql<number>`count(*)::int`,
      })
      .from(estudoHabilidades)
      .innerJoin(usuarios, eq(usuarios.id, estudoHabilidades.alunoId))
      .innerJoin(habilidades, eq(habilidades.id, estudoHabilidades.habilidadeId))
      .where(and(eq(usuarios.turmaId, turmaId), eq(habilidades.etapa, etapa), isNotNull(estudoHabilidades.concluidaEm)))
      .groupBy(estudoHabilidades.alunoId),
    db
      .select({
        alunoId: cadernoErros.alunoId,
        alunoNome: usuarios.nome,
        habilidadeId: cadernoErros.habilidadeId,
      })
      .from(cadernoErros)
      .innerJoin(usuarios, eq(usuarios.id, cadernoErros.alunoId))
      .innerJoin(habilidades, eq(habilidades.id, cadernoErros.habilidadeId))
      .where(
        and(
          eq(usuarios.turmaId, turmaId),
          eq(usuarios.ativo, true),
          eq(habilidades.etapa, etapa),
          isNull(cadernoErros.superadoEm),
        ),
      ),
    db
      .select({
        alunoId: respostas.alunoId,
        habilidadeId: respostas.habilidadeId,
        total: sql<number>`count(*)::int`,
        acertos: sql<number>`count(*) filter (where ${respostas.correta})::int`,
      })
      .from(respostas)
      .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
      .innerJoin(habilidades, eq(habilidades.id, respostas.habilidadeId))
      .where(and(eq(usuarios.turmaId, turmaId), eq(habilidades.etapa, etapa)))
      .groupBy(respostas.alunoId, respostas.habilidadeId),
  ]);

  const habIdsUnicos = [...new Set(respPorAlunoHab.map((r) => r.habilidadeId))];
  const habsMeta = habIdsUnicos.length
    ? await db
        .select({
          habilidadeId: habilidades.id,
          codigo: habilidades.codigo,
          tipoMatriz: habilidades.tipoMatriz,
          descricao: habilidades.descricao,
          disciplina: habilidades.disciplina,
          eixo: habilidades.eixo,
          oQueCai: habilidades.oQueCai,
          oQueNaoCai: habilidades.oQueNaoCai,
          errosTipicos: habilidades.errosTipicos,
          estrategiaDidatica: habilidades.estrategiaDidatica,
          prerequisitos: habilidades.prerequisitos,
          deParaBncc: habilidades.deParaBncc,
        })
        .from(habilidades)
        .where(inArray(habilidades.id, habIdsUnicos))
    : [];
  const metaPorHab = new Map(habsMeta.map((h) => [h.habilidadeId, h]));

  const errosPorAluno = new Map<string, number>();
  // Deduplica por alunoId (evita colisão entre alunos homônimos)
  const alunosComErroPorHab = new Map<string, Map<string, string>>();
  for (const r of errosCadernoRows) {
    errosPorAluno.set(r.alunoId, (errosPorAluno.get(r.alunoId) ?? 0) + 1);
    let mapaAlunos = alunosComErroPorHab.get(r.habilidadeId);
    if (!mapaAlunos) {
      mapaAlunos = new Map<string, string>();
      alunosComErroPorHab.set(r.habilidadeId, mapaAlunos);
    }
    mapaAlunos.set(r.alunoId, r.alunoNome);
  }

  const concluidasPorAluno = new Map(estudoRows.map((e) => [e.alunoId, e.concluidas]));

  const agregadoHab = new Map<string, { total: number; acertos: number; alunos: number }>();
  const fraquezasPorAluno = new Map<string, FraquezaAluno[]>();

  for (const r of respPorAlunoHab) {
    const agg = agregadoHab.get(r.habilidadeId) ?? { total: 0, acertos: 0, alunos: 0 };
    agg.total += r.total;
    agg.acertos += r.acertos;
    agg.alunos += 1;
    agregadoHab.set(r.habilidadeId, agg);

    const p = pct(r.acertos, r.total);
    if (p >= 75) continue;
    const meta = metaPorHab.get(r.habilidadeId);
    if (!meta) continue;
    const arr = fraquezasPorAluno.get(r.alunoId) ?? [];
    arr.push({
      habilidadeId: r.habilidadeId,
      codigo: meta.codigo,
      disciplina: meta.disciplina,
      descricao: meta.descricao,
      acertos: r.acertos,
      total: r.total,
      pct: p,
    });
    fraquezasPorAluno.set(r.alunoId, arr);
  }
  for (const [alunoId, arr] of fraquezasPorAluno) {
    arr.sort((a, b) => a.pct - b.pct || b.total - a.total);
    fraquezasPorAluno.set(alunoId, arr.slice(0, 5));
  }

  const habilidadesDetalhes: HabilidadeDetalhadaTurma[] = habsMeta
    .map((h) => {
      const agg = agregadoHab.get(h.habilidadeId) ?? { total: 0, acertos: 0, alunos: 0 };
      const errosMapa = alunosComErroPorHab.get(h.habilidadeId);
      const listaErros: AlunoErroResumo[] = errosMapa
        ? [...errosMapa.entries()]
            .map(([id, nome]) => ({ id, nome }))
            .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
        : [];
      return {
        ...h,
        total: agg.total,
        acertos: agg.acertos,
        alunos: agg.alunos,
        alunosComErroPendente: listaErros,
      };
    })
    .filter((h) => h.total > 0)
    .sort((a, b) => a.acertos / a.total - b.acertos / b.total);

  return {
    habilidadesDetalhes,
    totalHabilidadesEtapa: totalMatrizRow[0]?.total ?? habilidadesDetalhes.length,
    totalErrosPendentes: errosCadernoRows.length,
    concluidasPorAluno,
    errosPorAluno,
    fraquezasPorAluno,
  };
}

export async function listarTurmasDoUsuario(
  usuario: {
    id: string;
    papel: "ADMIN" | "GESTOR" | "PROFESSOR" | "ALUNO";
    redeId: string | null;
  },
  idsProfessor?: string[],
  redeIdEscopo?: string | null,
): Promise<TurmaAtalho[]> {
  if (usuario.papel === "PROFESSOR") {
    if (!idsProfessor?.length) return [];
    return db
      .select({
        id: turmas.id,
        nome: turmas.nome,
        escolaNome: escolas.nome,
        etapa: turmas.etapa,
      })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(inArray(turmas.id, idsProfessor))
      .orderBy(escolas.nome, turmas.nome);
  }

  if (usuario.papel === "GESTOR") {
    // Fail-closed: gestor sem redeId nunca lista turmas de outras redes
    if (!usuario.redeId) return [];
    return db
      .select({
        id: turmas.id,
        nome: turmas.nome,
        escolaNome: escolas.nome,
        etapa: turmas.etapa,
      })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(eq(escolas.redeId, usuario.redeId))
      .orderBy(escolas.nome, turmas.nome);
  }

  if (usuario.papel === "ADMIN") {
    const filtroRede = redeIdEscopo ?? usuario.redeId;
    return db
      .select({
        id: turmas.id,
        nome: turmas.nome,
        escolaNome: escolas.nome,
        etapa: turmas.etapa,
      })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(filtroRede ? eq(escolas.redeId, filtroRede) : undefined)
      .orderBy(escolas.nome, turmas.nome);
  }

  return [];
}
