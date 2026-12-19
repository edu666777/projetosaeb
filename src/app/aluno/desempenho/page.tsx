import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Flame,
  Lock,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  Aviso,
  BarraAcerto,
  cx,
  ReguaSaeb,
  ROTULO_DISCIPLINA,
  ROTULO_ETAPA,
  SeloPadrao,
  TEMA_DISCIPLINA,
} from "@/components/ui";
import type { Disciplina } from "@/db/schema";
import { exigirAluno } from "@/lib/aluno";
import {
  desempenhoPorHabilidade,
  engajamentoDoAluno,
  errosFrequentes,
  pct,
  proficienciaPorAluno,
} from "@/lib/consultas";
import type { ConquistaId } from "@/lib/engajamento";
import { MIN_RESPOSTAS_ESTIMATIVA } from "@/lib/constantes-saeb";

export const metadata = { title: "Progresso · Rumo ao SAEB" };

const ICONE_CONQUISTA: Record<ConquistaId, React.ComponentType<{ className?: string }>> = {
  PRIMEIROS_PASSOS: Sparkles,
  META_DIARIA: Target,
  SIMULADO_COMPLETO: Trophy,
  SEQUENCIA_3D: Flame,
  MARATONISTA: Zap,
  LEITOR_ATENTO: BookOpen,
  MENTE_LOGICA: Calculator,
};

export default async function PaginaDesempenho({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const sp = await searchParams;
  const filtroDisc: Disciplina | "TODAS" =
    sp.d === "MATEMATICA" || sp.d === "LINGUA_PORTUGUESA" ? sp.d : "TODAS";
  const { usuario, etapa } = await exigirAluno();

  const [profMap, habilidades, erros, engajamento] = await Promise.all([
    proficienciaPorAluno({ alunoId: usuario.id }, etapa),
    desempenhoPorHabilidade({ alunoId: usuario.id }, etapa),
    errosFrequentes({ alunoId: usuario.id }, { etapa, limite: 5 }),
    engajamentoDoAluno(usuario.id, etapa),
  ]);

  const prof = profMap.get(usuario.id);
  const filtradas = filtroDisc === "TODAS" ? habilidades : habilidades.filter((h) => h.disciplina === filtroDisc);
  const desbloqueadas = engajamento.conquistas.filter((c) => c.desbloqueada).length;

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Cabeçalho Promover 5.0 */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#155E75] px-3.5 py-1 text-xs font-black uppercase tracking-wide text-white shadow-[3px_3px_0px_#C2410C]">
            <span>{ROTULO_ETAPA[etapa]}</span>
            <span aria-hidden="true">·</span>
            <span>Escala SAEB</span>
          </div>
          <h1 className="pt-1 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">
            Meu Progresso
          </h1>
          <p className="text-sm font-semibold text-slate-600">
            Acompanhe sua pontuação estimada, conquistas e habilidades prioritárias para subir sua nota.
          </p>
        </div>

        <Link
          href="/aluno/biblioteca"
          className="promover-btn-acao inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 text-xs uppercase"
        >
          <BookOpen className="h-4 w-4" />
          Abrir Biblioteca
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      {/* Cards de proficiência + Régua visual SAEB */}
      <div className="grid gap-5 md:grid-cols-2">
        {(["LINGUA_PORTUGUESA", "MATEMATICA"] as Disciplina[]).map((d) => {
          const p = prof?.[d];
          const tema = TEMA_DISCIPLINA[d];
          const Icone = d === "LINGUA_PORTUGUESA" ? BookOpen : Calculator;
          const classeTema = d === "MATEMATICA" ? "promover-mat" : "promover-lp";
          return (
            <div key={d} className={classeTema}>
              <div className="promover-theory-box h-full space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={cx(
                        "flex h-10 w-10 items-center justify-center rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]",
                        tema.iconeBg,
                      )}
                    >
                      <Icone className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-base font-black text-slate-900">{ROTULO_DISCIPLINA[d]}</h2>
                      <p className="text-xs font-semibold text-slate-500">
                        {p ? `Nível ${p.nivel?.nivel} · ${p.n} questões distintas` : "Estimativa na escala SAEB"}
                      </p>
                    </div>
                  </div>
                  {p?.nivel && <SeloPadrao padrao={p.nivel.padrao} />}
                </div>
                {p ? (
                  <div className="space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-4xl font-black tabular-nums"
                        style={{ color: "var(--p-dark)" }}
                      >
                        {Math.round(p.theta)}
                      </span>
                      <span className="text-xs font-bold text-slate-500">pontos (estimado)</span>
                    </div>
                    <ReguaSaeb etapa={etapa} disciplina={d} nota={p.theta} />
                    {p.nivel?.descricao && (
                      <p className="text-xs font-medium leading-relaxed text-slate-600">{p.nivel.descricao}</p>
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3.5 text-sm font-medium text-slate-600">
                    Responda pelo menos <strong>{MIN_RESPOSTAS_ESTIMATIVA} questões distintas</strong> de{" "}
                    {ROTULO_DISCIPLINA[d]} para desbloquear sua proficiência estimada.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Estante de Conquistas */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="promover-section-badge inline-flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5" />
            Minhas Conquistas
          </span>
          <span className="rounded-full border-2 border-slate-900 bg-[#FEF3C7] px-3 py-0.5 text-xs font-extrabold text-[#78350F] shadow-[2px_2px_0px_#0f172a]">
            {desbloqueadas}/{engajamento.conquistas.length} desbloqueadas · {engajamento.xp} XP
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {engajamento.conquistas.map((c) => {
            const Icone = ICONE_CONQUISTA[c.id];
            return (
              <div
                key={c.id}
                className={cx(
                  "flex items-start gap-3 rounded-2xl border-2 p-4 transition",
                  c.desbloqueada
                    ? "border-slate-900 bg-white shadow-[3px_3px_0px_#0f172a]"
                    : "border-slate-300 bg-white/75 opacity-70",
                )}
              >
                <span
                  className={cx(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2",
                    c.desbloqueada
                      ? "border-slate-900 bg-[#FEF3C7] text-[#B45309]"
                      : "border-slate-300 bg-slate-100 text-slate-400",
                  )}
                >
                  {c.desbloqueada ? <Icone className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-slate-900">{c.titulo}</div>
                  <p className="mt-0.5 text-xs font-medium leading-snug text-slate-600">{c.descricao}</p>
                  {c.progresso && !c.desbloqueada && (
                    <span className="mt-1.5 inline-block rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                      {c.progresso}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {erros.length > 0 && (
        <section className="promover-card-borda space-y-3 p-5">
          <h2 className="text-base font-black uppercase text-slate-900">Armadilhas para ficar de olho</h2>
          <p className="text-xs font-semibold text-slate-500">
            Padrões de erro mais frequentes nas questões que você errou.
          </p>
          <div className="flex flex-wrap gap-2">
            {erros.map((e) => (
              <span
                key={e.categoria ?? "outro"}
                className="inline-flex items-center gap-2 rounded-full border-2 border-slate-900 bg-[#FFE4E6] px-3 py-1 text-xs font-bold text-[#881337] shadow-[2px_2px_0px_#0f172a]"
              >
                <span>{e.categoria}</span>
                <strong className="rounded-full bg-[#BE123C] px-1.5 py-0.5 text-[10px] font-black text-white tabular-nums">
                  {e.total}x
                </strong>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Desempenho por habilidade */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="promover-section-badge">Desempenho por Habilidade</span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["TODAS", "Todas"],
                ["LINGUA_PORTUGUESA", "Português"],
                ["MATEMATICA", "Matemática"],
              ] as const
            ).map(([k, r]) => {
              const ativo = filtroDisc === k;
              return (
                <Link
                  key={k}
                  href={k === "TODAS" ? "/aluno/desempenho" : `?d=${k}`}
                  className={cx(
                    "inline-flex min-h-[36px] items-center rounded-xl border-2 border-slate-900 px-3.5 py-1 text-xs font-extrabold transition",
                    ativo
                      ? "bg-[#155E75] text-white shadow-[2px_2px_0px_#C2410C]"
                      : "bg-white text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50",
                  )}
                >
                  {r}
                </Link>
              );
            })}
          </div>
        </div>

        {filtradas.length === 0 ? (
          <div className="promover-card-borda py-10 text-center text-sm font-bold text-slate-600">
            Você ainda não respondeu questões {filtroDisc === "TODAS" ? "" : `de ${ROTULO_DISCIPLINA[filtroDisc]}`}.
            Comece um estudo na aba Hoje ou na Biblioteca!
          </div>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {filtradas.map((h) => {
                const tema = TEMA_DISCIPLINA[h.disciplina];
                return (
                  <div key={h.habilidadeId} className="promover-card-borda space-y-2.5 p-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={cx(
                          "rounded-md border border-slate-900 px-2 py-0.5 font-mono text-xs font-extrabold",
                          tema.selobg,
                        )}
                      >
                        {h.codigo}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{ROTULO_DISCIPLINA[h.disciplina]}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{h.descricao}</p>
                    <div className="flex items-center justify-between border-t-2 border-dashed border-slate-200 pt-2.5">
                      <BarraAcerto pct={pct(h.acertos, h.total)} total={h.total} />
                      <Link
                        href={`/aluno/estudar/${h.habilidadeId}`}
                        className="inline-flex items-center gap-1 rounded-lg border-2 border-slate-900 bg-white px-2.5 py-1 text-xs font-extrabold text-[#155E75] shadow-[2px_2px_0px_#0f172a]"
                      >
                        Estudar aula →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="promover-card-borda hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-slate-900 bg-[#CFFAFE]/60 text-xs font-black uppercase text-slate-900">
                  <tr>
                    <th className="px-4 py-3">Habilidade</th>
                    <th className="px-4 py-3">Disciplina</th>
                    <th className="px-4 py-3">Aproveitamento</th>
                    <th className="px-4 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtradas.map((h) => {
                    const tema = TEMA_DISCIPLINA[h.disciplina];
                    return (
                      <tr key={h.habilidadeId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <span
                            className={cx(
                              "mr-2 rounded-md border border-slate-900 px-2 py-0.5 font-mono text-xs font-extrabold",
                              tema.selobg,
                            )}
                          >
                            {h.codigo}
                          </span>
                          <span className="font-medium text-slate-800">{h.descricao}</span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-bold text-slate-600">
                          {ROTULO_DISCIPLINA[h.disciplina]}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <BarraAcerto pct={pct(h.acertos, h.total)} total={h.total} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <Link
                            href={`/aluno/estudar/${h.habilidadeId}`}
                            className="inline-flex items-center rounded-lg border-2 border-slate-900 bg-white px-2.5 py-1 text-xs font-extrabold text-[#155E75] shadow-[2px_2px_0px_#0f172a] hover:bg-[#ECFEFF]"
                          >
                            Estudar aula →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <Aviso>
        Os valores de proficiência são estimativas de apoio ao estudo baseadas no histórico de respostas na plataforma.
      </Aviso>
    </div>
  );
}
