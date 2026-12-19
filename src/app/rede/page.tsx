import { and, eq, sql } from "drizzle-orm";
import { Activity, AlertTriangle, Building2, Download, School, Settings2, Target, Users } from "lucide-react";
import Link from "next/link";
import { CartaoDistribuicao } from "@/components/DistribuicaoPadroes";
import {
  Aviso,
  BarraAcerto,
  Cartao,
  cx,
  Numero,
  ROTULO_DISCIPLINA,
  ROTULO_ETAPA,
  TEMA_DISCIPLINA,
  Titulo,
  Vazio,
} from "@/components/ui";
import { db } from "@/db";
import { escolas, type Etapa, respostas, turmas, usuarios } from "@/db/schema";
import { exigirUsuario } from "@/lib/auth";
import { agruparPor } from "@/lib/constantes-saeb";
import {
  desempenhoPorHabilidade,
  errosFrequentes,
  pct,
  resumoProficienciaRede,
  totaisEscopo,
} from "@/lib/consultas";
import { resolverRede } from "@/lib/rede";

export const metadata = { title: "Painel da rede" };

export default async function PaginaRede({
  searchParams,
}: {
  searchParams: Promise<{ etapa?: string; redeId?: string }>;
}) {
  const sp = await searchParams;
  const u = await exigirUsuario("GESTOR", "ADMIN");
  const { rede, todasRedes } = await resolverRede(u, sp.redeId);

  if (!rede) {
    return (
      <>
        <Titulo>Painel da rede</Titulo>
        <Vazio>
          Nenhuma rede municipal cadastrada ainda. Rode <code>npm run rede:criar</code> ou <code>npm run db:demo</code>.
        </Vazio>
      </>
    );
  }

  const etapa: Etapa = sp.etapa === "EF_9_ANO" ? "EF_9_ANO" : "EF_5_ANO";
  const escopo = { redeId: rede.id } as const;

  const [listaEscolas, listaTurmas, [totAlunos], totais, distRede, habs, erros, alunosPorEscola, respPorEscola] =
    await Promise.all([
      db.select().from(escolas).where(eq(escolas.redeId, rede.id)).orderBy(escolas.nome),
      db
        .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, escolaId: turmas.escolaId })
        .from(turmas)
        .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
        .where(eq(escolas.redeId, rede.id))
        .orderBy(turmas.nome),
      db
        .select({ ativos: sql<number>`count(*) filter (where ${usuarios.ativo})::int` })
        .from(usuarios)
        .where(and(eq(usuarios.redeId, rede.id), eq(usuarios.papel, "ALUNO"))),
      totaisEscopo(escopo),
      resumoProficienciaRede(rede.id, etapa),
      desempenhoPorHabilidade(escopo, etapa),
      errosFrequentes(escopo, { etapa, limite: 6 }),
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
    ]);

  const mapaAlunosEsc = new Map(alunosPorEscola.map((x) => [x.escolaId, x.alunos]));
  const mapaRespEsc = new Map(respPorEscola.map((x) => [x.escolaId, x]));
  const turmasPorEscola = agruparPor(listaTurmas, (t) => t.escolaId);

  const distLp = distRede.LINGUA_PORTUGUESA;
  const distMt = distRede.MATEMATICA;
  const criticas = habs.slice(0, 6);
  const qsRede = u.papel === "ADMIN" ? `&redeId=${rede.id}` : "";
  const gestaoHref = u.papel === "ADMIN" ? `/rede/gestao?redeId=${rede.id}` : "/rede/gestao";

  const avaliadosTotal = distLp.avaliados + distMt.avaliados;
  const adequadosTotal =
    distLp.padroes.PROFICIENTE + distLp.padroes.AVANCADO + distMt.padroes.PROFICIENTE + distMt.padroes.AVANCADO;
  const pctAdequadoGeral = avaliadosTotal ? Math.round((adequadosTotal / avaliadosTotal) * 100) : null;

  return (
    <div className="space-y-8">
      {/* Cabeçalho executivo GovTech */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-md sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200">
              <Building2 className="h-3.5 w-3.5" />
              {rede.municipio} — {rede.uf} · Monitoramento SAEB
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{rede.nome}</h1>
            <p className="max-w-2xl text-sm text-slate-300">
              Indicadores consolidados de engajamento, proficiência estimada e prioridades pedagógicas das escolas municipais.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {u.papel === "ADMIN" && todasRedes.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                {todasRedes.map((r) => (
                  <Link
                    key={r.id}
                    href={`/rede?etapa=${etapa}&redeId=${r.id}`}
                    className={cx(
                      "rounded-xl px-3 py-2 text-xs font-semibold transition",
                      r.id === rede.id ? "bg-sky-500 text-white" : "bg-white/10 text-slate-200 hover:bg-white/20",
                    )}
                  >
                    {r.municipio}
                  </Link>
                ))}
              </div>
            )}
            <a
              href={u.papel === "ADMIN" ? `/api/relatorio/rede?redeId=${rede.id}` : "/api/relatorio/rede"}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Download className="h-4 w-4" />
              Exportar CSV
            </a>
            <Link
              href={gestaoHref}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-sky-400"
            >
              <Settings2 className="h-4 w-4" />
              Escolas e equipe
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Numero
          rotulo="Escolas / Turmas"
          valor={`${listaEscolas.length} / ${listaTurmas.length}`}
          icone={<School className="h-4 w-4" />}
          destaque="bg-slate-100 text-slate-700"
        />
        <Numero
          rotulo="Alunos ativos"
          valor={totAlunos.ativos}
          dica={`${totais.alunosAtivos7d} praticaram na semana (${pct(totais.alunosAtivos7d, totAlunos.ativos)}%)`}
          icone={<Users className="h-4 w-4" />}
          destaque="bg-sky-50 text-sky-700"
        />
        <Numero
          rotulo={`Adequado · ${ROTULO_ETAPA[etapa]}`}
          valor={pctAdequadoGeral !== null ? `${pctAdequadoGeral}%` : "—"}
          dica="Proficiente + Avançado (est.)"
          icone={<Target className="h-4 w-4" />}
          destaque="bg-emerald-50 text-emerald-700"
        />
        <Numero
          rotulo="Acerto médio da rede"
          valor={totais.respostas ? `${pct(totais.acertos, totais.respostas)}%` : "—"}
          dica={`${totais.respostas} questões respondidas`}
          icone={<Activity className="h-4 w-4" />}
          destaque="bg-violet-50 text-violet-700"
        />
      </div>

      {/* Proficiência por etapa */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Proficiência estimada por etapa</h2>
            <p className="text-xs text-slate-500">Distribuição dos estudantes nos 4 padrões de desempenho da escala SAEB.</p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            {(["EF_5_ANO", "EF_9_ANO"] as Etapa[]).map((e) => (
              <Link
                key={e}
                href={`/rede?etapa=${e}${qsRede}`}
                className={cx(
                  "min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition",
                  etapa === e ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900",
                )}
              >
                {ROTULO_ETAPA[e]}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <CartaoDistribuicao disciplina="LINGUA_PORTUGUESA" resumo={distLp} subtitulo={ROTULO_ETAPA[etapa]} />
          <CartaoDistribuicao disciplina="MATEMATICA" resumo={distMt} subtitulo={ROTULO_ETAPA[etapa]} />
        </div>
      </section>

      {/* Escolas da rede */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Desempenho por escola</h2>
            <p className="text-xs text-slate-500">Clique em qualquer turma para abrir o diagnóstico detalhado por aluno e descritor.</p>
          </div>
        </div>

        {listaEscolas.length === 0 ? (
          <Vazio>
            Nenhuma escola cadastrada ainda. Acesse{" "}
            <Link href={gestaoHref} className="font-semibold text-marca-600 underline">
              Escolas e equipe
            </Link>{" "}
            para cadastrar a primeira escola.
          </Vazio>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {listaEscolas.map((esc) => {
                const ts = turmasPorEscola.get(esc.id) ?? [];
                const qtdAlunos = mapaAlunosEsc.get(esc.id) ?? 0;
                const r = mapaRespEsc.get(esc.id);
                return (
                  <Cartao key={esc.id} className="space-y-3 p-4">
                    <div>
                      <div className="font-bold text-slate-900">{esc.nome}</div>
                      {esc.codigoInep && <div className="font-mono text-xs text-slate-400">INEP: {esc.codigoInep}</div>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ts.length === 0 ? (
                        <span className="text-xs text-slate-400">Sem turmas</span>
                      ) : (
                        ts.map((t) => (
                          <Link
                            key={t.id}
                            href={`/professor/turma/${t.id}`}
                            className="rounded-lg bg-marca-50 px-2.5 py-1 text-xs font-semibold text-marca-700 hover:bg-marca-100"
                          >
                            {t.nome} ({ROTULO_ETAPA[t.etapa]})
                          </Link>
                        ))
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                      <span>
                        Ativos (7d): <strong className="text-slate-800">{r?.ativos7d ?? 0}/{qtdAlunos}</strong>
                      </span>
                      {r && r.total > 0 ? (
                        <BarraAcerto pct={pct(r.acertos, r.total)} total={r.total} />
                      ) : (
                        <span className="text-slate-400">Sem respostas</span>
                      )}
                    </div>
                  </Cartao>
                );
              })}
            </div>

            <Cartao className="hidden overflow-x-auto p-0 md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Escola</th>
                    <th className="px-4 py-3">Turmas</th>
                    <th className="px-4 py-3">Alunos</th>
                    <th className="px-4 py-3">Engajamento (7d)</th>
                    <th className="px-4 py-3">Aproveitamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {listaEscolas.map((esc) => {
                    const ts = turmasPorEscola.get(esc.id) ?? [];
                    const qtdAlunos = mapaAlunosEsc.get(esc.id) ?? 0;
                    const r = mapaRespEsc.get(esc.id);
                    const ativos7d = r?.ativos7d ?? 0;
                    return (
                      <tr key={esc.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900">{esc.nome}</div>
                          {esc.codigoInep && <div className="font-mono text-xs text-slate-400">INEP: {esc.codigoInep}</div>}
                        </td>
                        <td className="px-4 py-3.5">
                          {ts.length === 0 ? (
                            <span className="text-xs text-slate-400">Sem turmas</span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {ts.map((t) => (
                                <Link
                                  key={t.id}
                                  href={`/professor/turma/${t.id}`}
                                  className="rounded-lg bg-marca-50 px-2.5 py-0.5 text-xs font-semibold text-marca-700 transition hover:bg-marca-100"
                                >
                                  {t.nome} ({ROTULO_ETAPA[t.etapa]})
                                </Link>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-800 tabular-nums">{qtdAlunos}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                          <span className="font-semibold text-slate-800">{ativos7d}/{qtdAlunos}</span>{" "}
                          <span className="text-xs text-slate-400">({pct(ativos7d, qtdAlunos)}%)</span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          {r && r.total > 0 ? (
                            <BarraAcerto pct={pct(r.acertos, r.total)} total={r.total} />
                          ) : (
                            <span className="text-xs text-slate-400">Sem respostas</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Cartao>
          </>
        )}
      </section>

      {/* Habilidades críticas da rede */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Habilidades críticas da rede · {ROTULO_ETAPA[etapa]}</h2>
          <p className="text-xs text-slate-500">
            Descritores com menor percentual de acerto no município — pauta direta para formação continuada docente.
          </p>
        </div>

        {criticas.length === 0 ? (
          <Vazio>Sem respostas registradas para o {ROTULO_ETAPA[etapa]} ainda.</Vazio>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {criticas.map((h) => {
              const tema = TEMA_DISCIPLINA[h.disciplina];
              return (
                <Cartao key={h.habilidadeId} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={cx("rounded-lg px-2 py-0.5 font-mono text-xs font-bold", tema.selobg)}>{h.codigo}</span>
                      <span className="text-xs text-slate-400">{ROTULO_DISCIPLINA[h.disciplina]}</span>
                    </div>
                    <BarraAcerto pct={pct(h.acertos, h.total)} total={h.total} />
                  </div>
                  <p className="text-sm font-medium text-slate-800">{h.descricao}</p>
                  {h.estrategiaDidatica && (
                    <p className="rounded-xl bg-emerald-50/70 p-2.5 text-xs text-emerald-950">
                      <strong className="text-emerald-800">Foco pedagógico:</strong> {h.estrategiaDidatica}
                    </p>
                  )}
                </Cartao>
              );
            })}
          </div>
        )}
      </section>

      {erros.length > 0 && (
        <Cartao>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="text-base font-extrabold text-slate-900">Padrões de erro mais comuns · {ROTULO_ETAPA[etapa]}</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {erros.map((e) => (
              <span
                key={e.categoria ?? "outro"}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-950"
              >
                {e.categoria}
                <strong className="rounded-full bg-amber-200/80 px-1.5 text-[11px] tabular-nums">{e.total}</strong>
              </span>
            ))}
          </div>
        </Cartao>
      )}

      <Aviso>
        Os índices exibidos são estimativas pedagógicas internas para acompanhamento da aprendizagem e apoio às escolas da
        rede municipal.
      </Aviso>
    </div>
  );
}
