"use client";

import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  Lightbulb,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  BarraAcerto,
  Cartao,
  classeInput,
  cx,
  ROTULO_DISCIPLINA,
  TEMA_DISCIPLINA,
  Vazio,
} from "@/components/ui";
import type { Disciplina } from "@/db/schema";
import type { HabilidadeDetalhadaTurma } from "@/lib/consultas-professor";
import { classificarUrgencia, pctSeguro, type UrgenciaHabilidade } from "@/lib/pedagogico-professor";

type OrdenacaoHab = "MENOR_ACERTO" | "MAIS_ERROS" | "CODIGO" | "MAIOR_ACERTO";

const SELO_URGENCIA: Record<UrgenciaHabilidade, { rotulo: string; classe: string }> = {
  CRITICA: { rotulo: "Crítica", classe: "bg-rose-100 text-rose-800 ring-1 ring-inset ring-rose-200" },
  ATENCAO: { rotulo: "Atenção", classe: "bg-amber-100 text-amber-900 ring-1 ring-inset ring-amber-200" },
  CONSOLIDADA: { rotulo: "Consolidada", classe: "bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200" },
};

const COLLATOR = new Intl.Collator("pt-BR", { numeric: true, sensitivity: "base" });

export function MapaHabilidades({
  habilidades,
  totalHabilidadesEtapa,
  disciplinaInicial = "TODAS",
  habilidadeDestaque,
}: {
  habilidades: HabilidadeDetalhadaTurma[];
  totalHabilidadesEtapa: number;
  disciplinaInicial?: Disciplina | "TODAS";
  habilidadeDestaque?: string | null;
}) {
  const [disciplina, setDisciplina] = useState<Disciplina | "TODAS">(disciplinaInicial);
  const [urgencia, setUrgencia] = useState<"TODAS" | UrgenciaHabilidade>("TODAS");
  const [busca, setBusca] = useState("");
  const [ordenacao, setOrdenacao] = useState<OrdenacaoHab>("MENOR_ACERTO");
  const [abertas, setAbertas] = useState<Record<string, boolean>>(() =>
    habilidadeDestaque ? { [habilidadeDestaque]: true } : {},
  );

  useEffect(() => {
    if (!habilidadeDestaque) return;
    setDisciplina("TODAS");
    setUrgencia("TODAS");
    setBusca("");
    setAbertas((prev) => ({ ...prev, [habilidadeDestaque]: true }));
  }, [habilidadeDestaque]);

  const contagensUrgencia = useMemo(() => {
    const base = disciplina === "TODAS" ? habilidades : habilidades.filter((h) => h.disciplina === disciplina);
    let criticas = 0;
    let atencao = 0;
    let consolidadas = 0;
    for (const h of base) {
      const u = classificarUrgencia(pctSeguro(h.acertos, h.total));
      if (u === "CRITICA") criticas++;
      else if (u === "ATENCAO") atencao++;
      else consolidadas++;
    }
    return { todas: base.length, criticas, atencao, consolidadas };
  }, [habilidades, disciplina]);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const lista = habilidades.filter((h) => {
      if (disciplina !== "TODAS" && h.disciplina !== disciplina) return false;
      const p = pctSeguro(h.acertos, h.total);
      if (urgencia !== "TODAS" && classificarUrgencia(p) !== urgencia) return false;
      if (!q) return true;
      return (
        h.codigo.toLowerCase().includes(q) ||
        h.descricao.toLowerCase().includes(q) ||
        h.eixo.toLowerCase().includes(q) ||
        (h.estrategiaDidatica?.toLowerCase().includes(q) ?? false)
      );
    });

    const copia = [...lista];
    copia.sort((a, b) => {
      if (ordenacao === "CODIGO") {
        return a.disciplina.localeCompare(b.disciplina) || COLLATOR.compare(a.codigo, b.codigo);
      }
      if (ordenacao === "MAIS_ERROS") {
        const errA = a.total - a.acertos;
        const errB = b.total - b.acertos;
        return errB - errA || a.acertos / a.total - b.acertos / b.total;
      }
      if (ordenacao === "MAIOR_ACERTO") {
        return b.acertos / b.total - a.acertos / a.total || b.total - a.total;
      }
      return a.acertos / a.total - b.acertos / b.total || (b.total - b.acertos) - (a.total - a.acertos);
    });
    return copia;
  }, [habilidades, disciplina, urgencia, busca, ordenacao]);

  const coberturaPct = totalHabilidadesEtapa > 0 ? Math.min(100, Math.round((habilidades.length / totalHabilidadesEtapa) * 100)) : 0;

  function alternarAberta(id: string) {
    setAbertas((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (habilidades.length === 0) {
    return (
      <Vazio>
        Os alunos desta turma ainda não responderam questões suficientes para montar o mapa de habilidades.
      </Vazio>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cobertura da matriz SAEB */}
      <Cartao className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Cobertura da matriz SAEB nesta turma</span>
          </div>
          <span className="font-bold text-slate-900 tabular-nums">
            {habilidades.length} de {totalHabilidadesEtapa} descritores praticados ({coberturaPct}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div className="h-full rounded-full bg-teal-600 transition-[width]" style={{ width: `${coberturaPct}%` }} />
        </div>
      </Cartao>

      {/* Barra de busca, disciplina, urgência e ordenação (instantânea, sem reload) */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              name="busca-habilidade"
              autoComplete="off"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por descritor (ex.: D23), tema ou eixo…"
              aria-label="Buscar habilidade por código, descrição ou eixo"
              className={cx(classeInput, "pl-10")}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Filtrar por disciplina">
              {(
                [
                  ["TODAS", "Todas"],
                  ["LINGUA_PORTUGUESA", "Português"],
                  ["MATEMATICA", "Matemática"],
                ] as const
              ).map(([k, rotulo]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDisciplina(k)}
                  aria-pressed={disciplina === k}
                  className={cx(
                    "min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors",
                    disciplina === k ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {rotulo}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span className="sr-only">Ordenar habilidades</span>
              <select
                value={ordenacao}
                onChange={(e) => setOrdenacao(e.target.value as OrdenacaoHab)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold leading-normal text-slate-700 outline-none focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-100"
              >
                <option value="MENOR_ACERTO">Menor acerto primeiro</option>
                <option value="MAIS_ERROS">Mais erros na turma</option>
                <option value="CODIGO">Ordem de código</option>
                <option value="MAIOR_ACERTO">Maior acerto primeiro</option>
              </select>
            </label>
          </div>
        </div>

        {/* Filtros por situação pedagógica com contagem viva */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por situação da habilidade">
            {(
              [
                ["TODAS", `Todas (${contagensUrgencia.todas})`, "border-slate-300 bg-slate-100 text-slate-900"],
                ["CRITICA", `Críticas < 50% (${contagensUrgencia.criticas})`, "border-rose-300 bg-rose-50 text-rose-900"],
                ["ATENCAO", `Atenção 50–69% (${contagensUrgencia.atencao})`, "border-amber-300 bg-amber-50 text-amber-950"],
                ["CONSOLIDADA", `Consolidadas ≥ 70% (${contagensUrgencia.consolidadas})`, "border-emerald-300 bg-emerald-50 text-emerald-900"],
              ] as const
            ).map(([k, rotulo, ativoCls]) => (
              <button
                key={k}
                type="button"
                onClick={() => setUrgencia(k)}
                aria-pressed={urgencia === k}
                className={cx(
                  "min-h-[34px] rounded-full border px-3 text-xs font-semibold tabular-nums transition-colors",
                  urgencia === k ? ativoCls : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                )}
              >
                {rotulo}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 tabular-nums" role="status" aria-live="polite">
            Mostrando <strong>{filtradas.length}</strong> de {habilidades.length}
          </span>
        </div>
      </div>

      {/* Lista compacta e expansível */}
      {filtradas.length === 0 ? (
        <Cartao className="p-8 text-center text-sm text-slate-500">
          Nenhuma habilidade corresponde aos filtros aplicados.{" "}
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setDisciplina("TODAS");
              setUrgencia("TODAS");
            }}
            className="font-semibold text-teal-700 underline-offset-2 hover:underline"
          >
            Limpar filtros
          </button>
        </Cartao>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs divide-y divide-slate-100">
          {filtradas.map((h) => {
            const p = pctSeguro(h.acertos, h.total);
            const urg = classificarUrgencia(p);
            const seloUrg = SELO_URGENCIA[urg];
            const tema = TEMA_DISCIPLINA[h.disciplina];
            const aberta = Boolean(abertas[h.habilidadeId]);
            const temDossie = Boolean(
              h.errosTipicos ||
                h.estrategiaDidatica ||
                h.oQueCai ||
                h.oQueNaoCai ||
                h.prerequisitos.length > 0 ||
                h.deParaBncc.length > 0 ||
                h.alunosComErroPendente.length > 0,
            );

            return (
              <div key={h.habilidadeId} className={cx("transition-colors", aberta && "bg-slate-50/60")}>
                <button
                  type="button"
                  onClick={() => temDossie && alternarAberta(h.habilidadeId)}
                  aria-expanded={temDossie ? aberta : undefined}
                  className={cx(
                    "flex w-full flex-col gap-3 px-4 py-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between",
                    temDossie && "hover:bg-slate-50",
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cx("rounded-md px-2 py-0.5 font-mono text-xs font-bold", tema.selobg)}
                        translate="no"
                      >
                        {h.codigo}
                      </span>
                      <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-semibold", seloUrg.classe)}>
                        {seloUrg.rotulo}
                      </span>
                      <span className="text-xs text-slate-500">
                        {ROTULO_DISCIPLINA[h.disciplina]} · {h.eixo}
                      </span>
                      {h.alunosComErroPendente.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums">
                          <AlertCircle className="h-3 w-3" aria-hidden="true" />
                          {h.alunosComErroPendente.length}{" "}
                          {h.alunosComErroPendente.length === 1 ? "aluno com erro ativo" : "alunos com erro ativo"}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold leading-snug text-slate-900">{h.descricao}</p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <div className="flex flex-col items-start sm:items-end">
                      <BarraAcerto pct={p} total={h.total} />
                      <span className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        {h.alunos} {h.alunos === 1 ? "aluno praticou" : "alunos praticaram"} · {h.total - h.acertos}{" "}
                        {h.total - h.acertos === 1 ? "erro" : "erros"}
                      </span>
                    </div>
                    {temDossie && (
                      <ChevronDown
                        className={cx(
                          "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                          aberta && "rotate-180 text-teal-700",
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>

                {aberta && temDossie && (
                  <div className="space-y-3 border-t border-slate-200/70 bg-slate-50/80 px-4 py-4 text-xs text-slate-700">
                    <div className="grid gap-3 md:grid-cols-2">
                      {h.estrategiaDidatica && (
                        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/75 p-3 text-emerald-950">
                          <div className="mb-1 flex items-center gap-1.5 font-bold text-emerald-800">
                            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                            Intervenção sugerida em sala
                          </div>
                          <p className="leading-relaxed">{h.estrategiaDidatica}</p>
                        </div>
                      )}
                      {h.errosTipicos && (
                        <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-amber-950">
                          <div className="mb-1 flex items-center gap-1.5 font-bold text-amber-900">
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Erro típico dos estudantes
                          </div>
                          <p className="leading-relaxed">{h.errosTipicos}</p>
                        </div>
                      )}
                    </div>

                    {(h.oQueCai || h.oQueNaoCai) && (
                      <div className="grid gap-3 md:grid-cols-2">
                        {h.oQueCai && (
                          <div className="rounded-xl border border-slate-200 bg-white p-3">
                            <div className="mb-1 font-bold text-slate-800">O que costuma cair no SAEB</div>
                            <p className="leading-relaxed text-slate-600">{h.oQueCai}</p>
                          </div>
                        )}
                        {h.oQueNaoCai && (
                          <div className="rounded-xl border border-slate-200 bg-white p-3">
                            <div className="mb-1 font-bold text-slate-800">O que não é cobrado neste descritor</div>
                            <p className="leading-relaxed text-slate-600">{h.oQueNaoCai}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {h.alunosComErroPendente.length > 0 && (
                      <div className="rounded-xl border border-rose-200/80 bg-white p-3">
                        <div className="mb-1.5 flex items-center gap-1.5 font-bold text-rose-800">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          Alunos com item pendente no caderno de erros ({h.alunosComErroPendente.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {h.alunosComErroPendente.map((aluno) => (
                            <span
                              key={aluno.id}
                              className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-900 ring-1 ring-inset ring-rose-200"
                            >
                              {aluno.nome}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(h.prerequisitos.length > 0 || h.deParaBncc.length > 0) && (
                      <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                        {h.prerequisitos.length > 0 && (
                          <div>
                            <strong className="text-slate-700">Pré-requisitos:</strong>{" "}
                            {h.prerequisitos.map((pr) => pr.codigo).join(", ")}
                          </div>
                        )}
                        {h.deParaBncc.length > 0 && (
                          <div>
                            <strong className="text-slate-700">Correspondência BNCC:</strong>{" "}
                            {h.deParaBncc.map((b) => b.codigoBncc).join(", ")}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
