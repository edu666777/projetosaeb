"use client";

import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { acaoIniciarRevisaoErros } from "@/app/aluno/actions";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { cx, ROTULO_DISCIPLINA, TEMA_DISCIPLINA } from "@/components/ui";
import type { Disciplina } from "@/db/schema";
import type { AbaCadernoErros } from "@/lib/caderno";

export type ErroRenderizavel = {
  itemId: string;
  habilidadeId: string;
  habCodigo: string;
  habTitulo: string;
  disciplina: Disciplina;
  caixaRevisao: number;
  errosTotal: number;
  acertosSeguidos: number;
  prazoTexto: string;
  vencida: boolean;
  superado: boolean;
  letraMarcada: string | null;
  letraCorreta: string;
  diagnosticoErro: string | null;
  comandoNode: ReactNode;
  suporteNode: ReactNode;
  textoMarcadoNode: ReactNode;
  textoCorretoNode: ReactNode;
  resolucaoNode: ReactNode;
};

function EtapasEspacadas({ caixa, superado }: { caixa: number; superado: boolean }) {
  const etapas = [
    { n: 1, rotulo: "1d" },
    { n: 2, rotulo: "3d" },
    { n: 3, rotulo: "7d" },
  ];
  return (
    <div className="inline-flex items-center gap-1" title="Progresso na revisão espaçada: 1 dia → 3 dias → 7 dias → Superado">
      {etapas.map((et) => {
        const passada = superado || caixa > et.n;
        const atual = !superado && caixa === et.n;
        return (
          <span
            key={et.n}
            className={cx(
              "inline-flex h-6 items-center rounded-md border border-slate-900 px-1.5 font-mono text-[10px] font-extrabold",
              passada
                ? "bg-[#059669] text-white"
                : atual
                  ? "bg-[#FEF08A] text-[#713F12]"
                  : "bg-slate-100 text-slate-400",
            )}
          >
            {passada ? <Check className="h-3 w-3 stroke-[3]" /> : et.rotulo}
          </span>
        );
      })}
    </div>
  );
}

export function ListaErros({
  aba,
  pagina,
  totalPaginas,
  contagens,
  itens,
}: {
  aba: AbaCadernoErros;
  pagina: number;
  totalPaginas: number;
  contagens: { paraHoje: number; agendados: number; superados: number };
  itens: ErroRenderizavel[];
}) {
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-5">
      {/* Abas estilo Promover 5.0 (navegação paginada no servidor) */}
      <nav className="flex flex-wrap gap-2" aria-label="Filtrar caderno de erros">
        {(
          [
            ["hoje", `Para hoje (${contagens.paraHoje})`],
            ["agendados", `Agendados (${contagens.agendados})`],
            ["superados", `Superados ✓ (${contagens.superados})`],
          ] as [AbaCadernoErros, string][]
        ).map(([k, label]) => {
          const ativo = aba === k;
          return (
            <Link
              key={k}
              href={`/aluno/erros?aba=${k}`}
              aria-current={ativo ? "page" : undefined}
              className={cx(
                "inline-flex min-h-[40px] items-center rounded-xl border-2 border-slate-900 px-4 py-2 text-xs font-extrabold uppercase transition",
                ativo
                  ? "bg-[#155E75] text-white shadow-[3px_3px_0px_#C2410C]"
                  : "bg-white text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50",
              )}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {itens.length === 0 ? (
        <div className="promover-card-borda py-10 text-center text-sm font-bold text-slate-600">
          {aba === "hoje"
            ? "Nenhum erro vencido para hoje — seu caderno está em dia!"
            : aba === "agendados"
              ? "Nenhuma revisão agendada para os próximos dias."
              : "Ainda não há erros superados. Acerte nas revisões de 1d → 3d → 7d para colecionar vitórias aqui!"}
        </div>
      ) : (
        <div className="space-y-4">
          {itens.map((e) => {
            const tema = TEMA_DISCIPLINA[e.disciplina];
            const aberto = Boolean(abertos[e.itemId]);
            const classeTema = e.disciplina === "MATEMATICA" ? "promover-mat" : "promover-lp";

            return (
              <div key={e.itemId} className={classeTema}>
                <article className="promover-theory-box space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cx(
                          "rounded-md border border-slate-900 px-2 py-0.5 font-mono text-[11px] font-extrabold",
                          tema.selobg,
                        )}
                      >
                        {e.habCodigo}
                      </span>
                      <span className="text-sm font-black text-slate-900">{e.habTitulo}</span>
                      <span className="text-xs font-bold text-slate-500">· {ROTULO_DISCIPLINA[e.disciplina]}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <EtapasEspacadas caixa={e.caixaRevisao} superado={e.superado} />
                      <span
                        className={cx(
                          "rounded-full border border-slate-900 px-2.5 py-0.5 text-[11px] font-extrabold",
                          e.superado
                            ? "bg-[#D1FAE5] text-[#065F46]"
                            : e.vencida
                              ? "bg-[#FFE4E6] text-[#BE123C]"
                              : "bg-[#FEF3C7] text-[#78350F]",
                        )}
                      >
                        {e.prazoTexto}
                      </span>
                    </div>
                  </div>

                  {/* Enunciado */}
                  <div className="rounded-xl border-2 border-slate-200 bg-slate-50/90 p-4 text-sm">
                    {e.suporteNode && <div className="mb-3 border-b border-slate-200 pb-3">{e.suporteNode}</div>}
                    <div className="font-bold text-slate-900">{e.comandoNode}</div>
                  </div>

                  {/* Recordação ativa: diagnóstico e resolução expansíveis */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setAbertos((prev) => ({ ...prev, [e.itemId]: !prev[e.itemId] }))}
                      aria-expanded={aberto}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold underline hover:opacity-80"
                      style={{ color: "var(--p-dark)" }}
                    >
                      {aberto ? (
                        <>
                          Ocultar diagnóstico do erro e resolução
                          <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Ver por que errei e a resolução comentada
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>

                    {aberto && (
                      <div
                        className="animar-entrada mt-3 space-y-2.5 rounded-xl border-2 border-dashed bg-[#FAFAFA] p-4 text-sm"
                        style={{ borderColor: "var(--p-dark)" }}
                      >
                        {e.letraMarcada && (
                          <div className="rounded-r-lg border-l-4 border-[#BE123C] bg-[#FFE4E6] p-3 text-[#7F1D1D]">
                            <div className="text-xs font-black uppercase tracking-wide text-[#BE123C]">
                              Seu erro antes (Alternativa {e.letraMarcada})
                            </div>
                            {e.textoMarcadoNode && <div className="mt-1 font-semibold">{e.textoMarcadoNode}</div>}
                            {e.diagnosticoErro && (
                              <p className="mt-1.5 text-xs leading-relaxed">
                                <strong>Rasteira:</strong> {e.diagnosticoErro}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="rounded-r-lg border-l-4 border-[#059669] bg-[#D1FAE5] p-3 text-[#065F46]">
                          <div className="text-xs font-black uppercase tracking-wide text-[#059669]">
                            A Verdade Direta e Certa (Alternativa {e.letraCorreta})
                          </div>
                          {e.textoCorretoNode && <div className="mt-1 font-bold">{e.textoCorretoNode}</div>}
                          {e.resolucaoNode && (
                            <div className="mt-2 border-t border-[#059669]/25 pt-2 text-xs font-medium leading-relaxed text-slate-900">
                              <strong>Resolução passo a passo:</strong>
                              <div className="mt-1">{e.resolucaoNode}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-slate-200 pt-3">
                    <Link
                      href={`/aluno/estudar/${e.habilidadeId}`}
                      className="promover-btn-sec inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase"
                    >
                      <BookOpen className="h-3.5 w-3.5" style={{ color: "var(--p-dark)" }} />
                      Revisar aula ({e.habCodigo})
                    </Link>

                    <form action={acaoIniciarRevisaoErros}>
                      <input type="hidden" name="itemId" value={e.itemId} />
                      <BotaoSubmit
                        variante="primario"
                        carregando="Abrindo..."
                        className="promover-btn-acao min-h-[40px] px-4 py-1.5 text-xs uppercase"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Refazer questão
                        <ArrowRight className="h-3.5 w-3.5" />
                      </BotaoSubmit>
                    </form>
                  </div>
                </article>
              </div>
            );
          })}

          {totalPaginas > 1 && (
            <nav
              aria-label="Paginação do Caderno de Erros"
              className="flex items-center justify-between gap-3 pt-2"
            >
              {pagina > 1 ? (
                <Link
                  href={`/aluno/erros?aba=${aba}&pagina=${pagina - 1}`}
                  className="promover-btn-sec inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Anterior
                </Link>
              ) : (
                <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-slate-100 px-3.5 py-1.5 text-xs font-extrabold uppercase text-slate-400">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Anterior
                </span>
              )}

              <span className="font-mono text-xs font-extrabold text-slate-700 tabular-nums">
                Página {pagina} de {totalPaginas}
              </span>

              {pagina < totalPaginas ? (
                <Link
                  href={`/aluno/erros?aba=${aba}&pagina=${pagina + 1}`}
                  className="promover-btn-sec inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase"
                >
                  Próxima
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-slate-100 px-3.5 py-1.5 text-xs font-extrabold uppercase text-slate-400">
                  Próxima
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              )}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
