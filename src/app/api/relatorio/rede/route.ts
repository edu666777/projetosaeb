import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { escolas, respostas, turmas, usuarios } from "@/db/schema";
import { registrarAuditoria } from "@/lib/auditoria";
import { extrairIpConfiavel, usuarioAtual } from "@/lib/auth";
import { pct } from "@/lib/consultas";
import { gerarCsv } from "@/lib/csv";
import { resolverRede } from "@/lib/rede";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = await usuarioAtual();
  if (!u) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  if (u.papel !== "GESTOR" && u.papel !== "ADMIN") return NextResponse.json({ erro: "Sem permissão." }, { status: 403 });

  const redeIdParam = new URL(req.url).searchParams.get("redeId");
  const { rede } = await resolverRede(u, redeIdParam);
  if (!rede) return NextResponse.json({ erro: "Rede não encontrada." }, { status: 404 });

  const [listaEscolas, alunosPorEscola, respPorEscola, turmasPorEscola] = await Promise.all([
    db.select().from(escolas).where(eq(escolas.redeId, rede.id)).orderBy(escolas.nome),
    db
      .select({
        escolaId: turmas.escolaId,
        alunos: sql<number>`count(${usuarios.id}) filter (where ${usuarios.ativo})::int`,
      })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .leftJoin(usuarios, and(eq(usuarios.turmaId, turmas.id), eq(usuarios.papel, "ALUNO")))
      .where(eq(escolas.redeId, rede.id))
      .groupBy(turmas.escolaId),
    db
      .select({
        escolaId: turmas.escolaId,
        total: sql<number>`count(${respostas.id})::int`,
        acertos: sql<number>`count(${respostas.id}) filter (where ${respostas.correta})::int`,
        ativos7d: sql<number>`count(distinct ${respostas.alunoId}) filter (where ${usuarios.ativo} and ${respostas.respondidaEm} > now() - interval '7 days')::int`,
      })
      .from(respostas)
      .innerJoin(usuarios, eq(usuarios.id, respostas.alunoId))
      .innerJoin(turmas, eq(turmas.id, usuarios.turmaId))
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(eq(escolas.redeId, rede.id))
      .groupBy(turmas.escolaId),
    db
      .select({
        escolaId: turmas.escolaId,
        qtd: sql<number>`count(*)::int`,
      })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(eq(escolas.redeId, rede.id))
      .groupBy(turmas.escolaId),
  ]);

  const mAlunos = new Map(alunosPorEscola.map((x) => [x.escolaId, x.alunos]));
  const mResp = new Map(respPorEscola.map((x) => [x.escolaId, x]));
  const mTurmas = new Map(turmasPorEscola.map((x) => [x.escolaId, x.qtd]));

  const cabecalho = [
    "Escola",
    "Código INEP",
    "Turmas",
    "Alunos ativos",
    "Praticaram (7 dias)",
    "Engajamento 7d (%)",
    "Questões respondidas",
    "Acertos",
    "Aproveitamento (%)",
  ];

  const linhas = listaEscolas.map((e) => {
    const alunos = mAlunos.get(e.id) ?? 0;
    const r = mResp.get(e.id);
    const ativos7d = r?.ativos7d ?? 0;
    return [
      e.nome,
      e.codigoInep ?? "",
      mTurmas.get(e.id) ?? 0,
      alunos,
      ativos7d,
      alunos ? pct(ativos7d, alunos) : 0,
      r?.total ?? 0,
      r?.acertos ?? 0,
      r?.total ? pct(r.acertos, r.total) : "",
    ];
  });

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: "EXPORTAR_CSV_REDE",
    alvoTipo: "rede",
    alvoId: rede.id,
    ip: extrairIpConfiavel(req.headers),
    metadados: { escolas: listaEscolas.length },
  });

  const slug = rede.municipio
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return new NextResponse(gerarCsv(cabecalho, linhas), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="relatorio-rede-${slug || "municipio"}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
