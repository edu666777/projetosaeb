"use client";

import { ArrowRight, BookOpen, Check, CheckCircle2, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { acaoAlternarConfere } from "@/app/aluno/actions";
import { BarraAcerto, cx, TEMA_DISCIPLINA } from "@/components/ui";
import type { Disciplina } from "@/db/schema";
import type { ItemBiblioteca } from "@/lib/caderno";

type Filtro = "TODOS" | "ESTUDAR" | "REVISAR" | "CONCLUIDOS";

export function ListaBiblioteca({ disciplina, itens }: { disciplina: Disciplina; itens: ItemBiblioteca[] }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("TODOS");
  const [concluidosMapa, setConcluidosMapa] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    for (const it of itens) m[it.id] = it.concluida;
    return m;
  });
  const [pendenteId, setPendenteId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const tema = TEMA_DISCIPLINA[disciplina];

  const itensAtualizados = useMemo(
    () => itens.map((it) => ({ ...it, concluida: concluidosMapa[it.id] ?? it.concluida })),
    [itens, concluidosMapa],
  );

  const contagens = useMemo(() => {
    let concluidos = 0;
    let revisar = 0;
    let estudar = 0;
    for (const h of itensAtualizados) {
      if (h.concluida) concluidos++;
      else if (h.pct !== null && h.pct < 70) revisar++;
      else estudar++;
    }
    return { todos: itensAtualizados.length, concluidos, revisar, estudar };
  }, [itensAtualizados]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return itensAtualizados.filter((h) => {
      if (filtro === "CONCLUIDOS" && !h.concluida) return false;
      if (filtro === "REVISAR" && !(h.pct !== null && h.pct < 70 && !h.concluida)) return false;
      if (filtro === "ESTUDAR" && h.concluida) return false;
      if (!q) return true;
      return (
        h.codigo.toLowerCase().includes(q) ||
        h.tituloCurto.toLowerCase().includes(q) ||
        h.descricao.toLowerCase().includes(q) ||
        h.eixo.toLowerCase().includes(q)
      );
    });
  }, [itensAtualizados, busca, filtro]);

  const grupos = useMemo(() => {
    const m = new Map<string, typeof filtrados>();
    for (const h of filtrados) {
      const lista = m.get(h.eixo) ?? [];
      lista.push(h);
      m.set(h.eixo, lista);
    }
    return [...m.entries()];
  }, [filtrados]);

  function alternarConfere(id: string) {
    const atual = concluidosMapa[id] ?? itens.find((x) => x.id === id)?.concluida ?? false;
    const novo = !atual;
    setConcluidosMapa((prev) => ({ ...prev, [id]: novo }));
    setPendenteId(id);
    startTransition(async () => {
      try {
        const res = await acaoAlternarConfere(id, novo);
        if (res?.erro) {
          setConcluidosMapa((prev) => ({ ...prev, [id]: atual }));
        }
      } catch {
        setConcluidosMapa((prev) => ({ ...prev, [id]: atual }));
      } finally {
        setPendenteId((cur) => (cur === id ? null : cur));
      }
    });
  }

  const pctCobertura = contagens.todos ? Math.round((contagens.concluidos / contagens.todos) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Progresso + Busca + Filtros no estilo Promover 5.0 */}
      <div className="promover-card-borda space-y-4 p-4 sm:p-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-[#059669]" />
              {contagens.concluidos} de {contagens.todos} conteúdos com Confere (✓)
            </span>
            <span className="font-mono text-sm font-black tabular-nums text-[#059669]">{pctCobertura}%</span>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-full border-2 border-slate-900 bg-slate-100">
            <div className="h-full bg-[#059669] transition-all duration-300" style={{ width: `${pctCobertura}%` }} />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar tema ou código (ex.: D15)..."
              aria-label="Buscar conteúdo na biblioteca"
              className="w-full rounded-full border-2 border-slate-900 bg-white py-2.5 pl-11 pr-4 text-base font-semibold text-slate-900 shadow-[3px_3px_0px_#0f172a] outline-none placeholder:text-slate-400 focus:shadow-[2px_2px_0px_var(--p-contrast)] sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar conteúdos">
            {(
              [
                ["TODOS", `Todos (${contagens.todos})`],
                ["ESTUDAR", `A estudar (${contagens.todos - contagens.concluidos})`],
                ["REVISAR", `Revisar (${contagens.revisar})`],
                ["CONCLUIDOS", `Concluídos ✓ (${contagens.concluidos})`],
              ] as [Filtro, string][]
            ).map(([chave, rotulo]) => {
              const ativo = filtro === chave;
              return (
                <button
                  key={chave}
                  type="button"
                  role="tab"
                  aria-selected={ativo}
                  onClick={() => setFiltro(chave)}
                  className={cx(
                    "min-h-[36px] rounded-xl border-2 border-slate-900 px-3 py-1 text-xs font-extrabold transition",
                    ativo
                      ? "text-white shadow-[2px_2px_0px_var(--p-contrast)]"
                      : "bg-white text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50",
                  )}
                  style={ativo ? { backgroundColor: "var(--p-dark)" } : undefined}
                >
                  {rotulo}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lista de conteúdos agrupados por Eixo */}
      {grupos.length === 0 ? (
        <div className="promover-card-borda py-10 text-center text-sm font-bold" style={{ color: "var(--p-dark)" }}>
          Nenhum conteúdo encontrado para esse filtro.
        </div>
      ) : (
        <div className="space-y-6">
          {grupos.map(([eixo, lista]) => {
            const conclEixo = lista.filter((x) => x.concluida).length;
            return (
              <section key={eixo} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="promover-section-badge">{eixo}</span>
                  <span className="rounded-lg border-2 border-slate-900 bg-white px-2.5 py-0.5 font-mono text-xs font-black text-slate-900 shadow-[2px_2px_0px_#0f172a] tabular-nums">
                    {conclEixo}/{lista.length} ✓
                  </span>
                </div>

                <div className="promover-card-borda overflow-hidden">
                  <ul className="divide-y-2 divide-slate-200">
                    {lista.map((h) => (
                      <li
                        key={h.id}
                        className={cx(
                          "flex flex-col gap-3 p-4 transition sm:flex-row sm:items-center sm:justify-between",
                          h.concluida && "bg-[#D1FAE5]/30",
                        )}
                      >
                        <div className="flex items-start gap-3">
                          {/* Checkbox de Confere (✓) */}
                          <button
                            type="button"
                            disabled={pendenteId === h.id}
                            onClick={() => alternarConfere(h.id)}
                            aria-pressed={h.concluida}
                            aria-label={
                              h.concluida
                                ? `Desmarcar confere de ${h.codigo} ${h.tituloCurto}`
                                : `Marcar confere em ${h.codigo} ${h.tituloCurto}`
                            }
                            title={h.concluida ? "Conteúdo concluído (clique para desmarcar)" : "Marcar como concluído"}
                            className={cx(
                              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a] transition",
                              h.concluida
                                ? "bg-[#059669] text-white"
                                : "bg-white text-transparent hover:bg-[#D1FAE5]/50",
                            )}
                          >
                            <Check className="h-4.5 w-4.5 stroke-[3]" />
                          </button>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={cx(
                                  "rounded-md border border-slate-900 px-2 py-0.5 font-mono text-[11px] font-extrabold",
                                  tema.selobg,
                                )}
                              >
                                {h.codigo}
                              </span>
                              <span className="text-sm font-black text-slate-900">{h.tituloCurto}</span>
                              {h.ineditaBncc && (
                                <span className="rounded-md border border-slate-900 bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-extrabold text-[#78350F]">
                                  BNCC
                                </span>
                              )}
                              {h.concluida && (
                                <span className="rounded-full border border-[#059669] bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-extrabold text-[#065F46]">
                                  Concluído ✓
                                </span>
                              )}
                            </div>

                            <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-600">{h.descricao}</p>

                            <div className="flex flex-wrap items-center gap-3 pt-0.5">
                              {h.pct !== null ? (
                                <BarraAcerto pct={h.pct} total={h.total} />
                              ) : (
                                <span className="text-[11px] font-bold text-slate-500">
                                  Teoria + {h.qtdItens} {h.qtdItens === 1 ? "questão" : "questões"}
                                </span>
                              )}
                              {h.teoriaLida && !h.concluida && (
                                <span className="text-[11px] font-extrabold" style={{ color: "var(--p-contrast)" }}>
                                  Teoria lida
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center pl-11 sm:pl-0">
                          <Link
                            href={`/aluno/estudar/${h.id}?origem=biblioteca`}
                            className={cx(
                              "inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 px-4 py-2 text-xs uppercase sm:w-auto",
                              h.concluida ? "promover-btn-sec" : "promover-btn-acao",
                            )}
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            {h.concluida ? "Revisar" : "Estudar"}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
