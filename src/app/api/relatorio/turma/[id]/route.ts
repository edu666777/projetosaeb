import { NextResponse } from "next/server";
import { registrarAuditoria } from "@/lib/auditoria";
import { extrairIpConfiavel, usuarioAtual } from "@/lib/auth";
import { ROTULO_PADRAO, uuidValido } from "@/lib/constantes-saeb";
import { pct, proficienciaPorAluno, resumoAlunos } from "@/lib/consultas";
import { gerarCsv } from "@/lib/csv";
import { turmaVisivel } from "@/lib/permissoes";

export const dynamic = "force-dynamic";

const fmtDataBr = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" });

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await usuarioAtual();
  if (!u) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  if (u.papel === "ALUNO") return NextResponse.json({ erro: "Sem permissão." }, { status: 403 });

  const { id } = await ctx.params;
  if (!uuidValido(id)) return NextResponse.json({ erro: "Turma inválida." }, { status: 400 });

  const turma = await turmaVisivel(u, id);
  if (!turma) return NextResponse.json({ erro: "Turma não encontrada." }, { status: 404 });

  const [alunos, profMap] = await Promise.all([
    resumoAlunos(turma.id),
    proficienciaPorAluno({ turmaId: turma.id }, turma.etapa),
  ]);

  const cabecalho = [
    "Aluno",
    "Usuário",
    "Situação",
    "Último acesso",
    "Questões respondidas",
    "Acertos",
    "Aproveitamento (%)",
    "Português (pts est.)",
    "Português (padrão)",
    "Matemática (pts est.)",
    "Matemática (padrão)",
  ];

  const linhas = alunos.map((a) => {
    const p = profMap.get(a.id);
    const lp = p?.LINGUA_PORTUGUESA;
    const mt = p?.MATEMATICA;
    return [
      a.nome,
      a.login,
      a.ativo ? "Ativo" : "Inativo",
      a.ultimoAcessoEm ? fmtDataBr.format(a.ultimoAcessoEm) : "",
      a.total,
      a.acertos,
      a.total ? pct(a.acertos, a.total) : "",
      lp ? Math.round(lp.theta) : "",
      lp?.nivel ? ROTULO_PADRAO[lp.nivel.padrao] : "",
      mt ? Math.round(mt.theta) : "",
      mt?.nivel ? ROTULO_PADRAO[mt.nivel.padrao] : "",
    ];
  });

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: turma.redeId,
    acao: "EXPORTAR_CSV_TURMA",
    alvoTipo: "turma",
    alvoId: turma.id,
    ip: extrairIpConfiavel(req.headers),
    metadados: { alunos: alunos.length },
  });

  const slug = turma.nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return new NextResponse(gerarCsv(cabecalho, linhas), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="relatorio-${slug || "turma"}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
