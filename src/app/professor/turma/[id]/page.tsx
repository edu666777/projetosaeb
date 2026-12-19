import { notFound } from "next/navigation";
import type { Disciplina } from "@/db/schema";
import { exigirUsuario } from "@/lib/auth";
import { uuidValido } from "@/lib/constantes-saeb";
import {
  errosFrequentes,
  pct,
  proficienciaPorAluno,
  resumirDistribuicao,
  resumoAlunos,
  totaisEscopo,
} from "@/lib/consultas";
import { detalhesPedagogicosTurma, listarTurmasDoUsuario } from "@/lib/consultas-professor";
import { exigirTurma, idsTurmasDoProfessor } from "@/lib/permissoes";
import type { FiltroAluno, LinhaAluno } from "./GestaoAlunos";
import { type AbaTurma, PainelTurma } from "./PainelTurma";

export const metadata = { title: "Turma" };

const ABAS_VALIDAS = new Set<AbaTurma>(["resumo", "habilidades", "alunos"]);
const FILTROS_VALIDOS = new Set<FiltroAluno>(["TODOS", "ATENCAO", "INATIVOS_7D", "SEM_RESPOSTA"]);

export default async function PaginaTurma({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string; aba?: string; filtro?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  if (!uuidValido(id)) notFound();

  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  const turma = await exigirTurma(u, id);

  const disciplinaInicial: Disciplina | "TODAS" =
    sp.d === "MATEMATICA" || sp.d === "LINGUA_PORTUGUESA" ? sp.d : "TODAS";
  const abaInicial: AbaTurma =
    sp.aba && ABAS_VALIDAS.has(sp.aba as AbaTurma)
      ? (sp.aba as AbaTurma)
      : sp.d
        ? "habilidades"
        : "resumo";
  const filtroAlunoInicial: FiltroAluno =
    sp.filtro && FILTROS_VALIDOS.has(sp.filtro as FiltroAluno) ? (sp.filtro as FiltroAluno) : "TODOS";

  const escopo = { turmaId: turma.id } as const;
  const idsProf = u.papel === "PROFESSOR" ? await idsTurmasDoProfessor(u.id) : undefined;

  const [alunosDb, totais, profMap, pedagogico, erros, outrasTurmas] = await Promise.all([
    resumoAlunos(turma.id),
    totaisEscopo(escopo),
    proficienciaPorAluno(escopo, turma.etapa),
    detalhesPedagogicosTurma(turma.id, turma.etapa),
    errosFrequentes(escopo, { etapa: turma.etapa, limite: 6 }),
    listarTurmasDoUsuario(u, idsProf, turma.redeId),
  ]);
  const referenciaAgoraMs = Date.now();

  const distLp = resumirDistribuicao(profMap, "LINGUA_PORTUGUESA");
  const distMt = resumirDistribuicao(profMap, "MATEMATICA");

  const linhasAlunos: LinhaAluno[] = alunosDb.map((a) => {
    const p = profMap.get(a.id);
    return {
      id: a.id,
      nome: a.nome,
      login: a.login,
      ativo: a.ativo,
      ultimoAcessoEm: a.ultimoAcessoEm ? a.ultimoAcessoEm.toISOString() : null,
      total: a.total,
      acertos: a.acertos,
      pct: pct(a.acertos, a.total),
      concluidas: pedagogico.concluidasPorAluno.get(a.id) ?? 0,
      errosPendentes: pedagogico.errosPorAluno.get(a.id) ?? 0,
      lp: p?.LINGUA_PORTUGUESA
        ? { theta: p.LINGUA_PORTUGUESA.theta, padrao: p.LINGUA_PORTUGUESA.nivel?.padrao }
        : null,
      mt: p?.MATEMATICA ? { theta: p.MATEMATICA.theta, padrao: p.MATEMATICA.nivel?.padrao } : null,
      fraquezas: pedagogico.fraquezasPorAluno.get(a.id) ?? [],
    };
  });

  return (
    <PainelTurma
      turma={{
        id: turma.id,
        nome: turma.nome,
        escolaNome: turma.escolaNome,
        etapa: turma.etapa,
        anoLetivo: turma.anoLetivo,
      }}
      voltarHref={
        u.papel === "PROFESSOR"
          ? "/professor"
          : u.papel === "ADMIN"
            ? `/rede?redeId=${turma.redeId}`
            : "/rede"
      }
      outrasTurmas={outrasTurmas}
      referenciaAgoraMs={referenciaAgoraMs}
      totais={totais}
      distLp={distLp}
      distMt={distMt}
      habilidades={pedagogico.habilidadesDetalhes}
      totalHabilidadesEtapa={pedagogico.totalHabilidadesEtapa}
      totalErrosPendentes={pedagogico.totalErrosPendentes}
      errosFrequentes={erros}
      alunos={linhasAlunos}
      abaInicial={abaInicial}
      filtroAlunoInicial={filtroAlunoInicial}
      disciplinaInicial={disciplinaInicial}
    />
  );
}
