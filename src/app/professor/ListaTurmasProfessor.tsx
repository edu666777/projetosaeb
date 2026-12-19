"use client";

import {
  Activity,
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Clock,
  KeyRound,
  School,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BarraAcerto, Cartao, classeInput, cx, ROTULO_DISCIPLINA, ROTULO_ETAPA, TEMA_DISCIPLINA } from "@/components/ui";
import type { Disciplina, Etapa } from "@/db/schema";

export type TurmaResumoItem = {
  id: string;
  nome: string;
  etapa: Etapa;
  anoLetivo: number;
  escolaNome: string;
  qtdAlunos: number;
  ativos7d: number;
  inativos7d: number;
  totalRespostas: number;
  acertos: number;
  pctAcerto: number;
  errosPendentes: number;
  prioridade: {
    codigo: string;
    disciplina: Disciplina;
    pctAcerto: number;
    total: number;
    alunos: number;
  } | null;
};

export function ListaTurmasProfessor({ turmas }: { turmas: TurmaResumoItem[] }) {
  const [busca, setBusca] = useState("");
  const [etapa, setEtapa] = useState<"TODAS" | Etapa>("TODAS");

  const etapasPresentes = useMemo(() => {
    const s = new Set(turmas.map((t) => t.etapa));
    return s.size > 1;
  }, [turmas]);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return turmas.filter((t) => {
      if (etapa !== "TODAS" && t.etapa !== etapa) return false;
      if (!q) return true;
      return (
        t.nome.toLowerCase().includes(q) ||
        t.escolaNome.toLowerCase().includes(q) ||
        (t.prioridade?.codigo.toLowerCase().includes(q) ?? false)
      );
    });
  }, [turmas, busca, etapa]);

  return (
    <div className="space-y-4">
      {turmas.length >= 2 && (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              name="busca-turma"
              autoComplete="off"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar turma, escola ou descritor…"
              aria-label="Buscar turma, escola ou descritor"
              className={cx(classeInput, "pl-10")}
            />
          </div>

          {etapasPresentes && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por etapa">
              {(
                [
                  ["TODAS", `Todas (${turmas.length})`],
                  ["EF_5_ANO", `5º ano (${turmas.filter((t) => t.etapa === "EF_5_ANO").length})`],
                  ["EF_9_ANO", `9º ano (${turmas.filter((t) => t.etapa === "EF_9_ANO").length})`],
                ] as const
              ).map(([k, rotulo]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setEtapa(k)}
                  aria-pressed={etapa === k}
                  className={cx(
                    "min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors",
                    etapa === k
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
                  )}
                >
                  {rotulo}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {filtradas.length === 0 ? (
        <Cartao className="p-8 text-center text-sm text-slate-500">
          Nenhuma turma encontrada para o filtro informado.{" "}
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setEtapa("TODAS");
            }}
            className="font-semibold text-teal-700 underline-offset-2 hover:underline"
          >
            Limpar filtros
          </button>
        </Cartao>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtradas.map((t) => {
            const engPct = t.qtdAlunos > 0 ? Math.round((t.ativos7d / t.qtdAlunos) * 100) : 0;
            const temaPrio = t.prioridade ? TEMA_DISCIPLINA[t.prioridade.disciplina] : null;
            return (
              <Cartao
                key={t.id}
                className="flex h-full flex-col justify-between gap-4 p-5 transition-colors hover:border-teal-400/80"
              >
                <div className="space-y-4">
                  {/* Topo: identificação da turma */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700"
                        aria-hidden="true"
                      >
                        <School className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/professor/turma/${t.id}`}
                          className="block truncate text-lg font-extrabold text-slate-900 transition-colors hover:text-teal-700"
                        >
                          {t.nome}
                        </Link>
                        <p className="truncate text-xs text-slate-500">
                          {t.escolaNome} · {ROTULO_ETAPA[t.etapa]} · {t.anoLetivo}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
                      <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      {t.qtdAlunos}
                    </span>
                  </div>

                  {/* Sinais acionáveis da semana */}
                  <div className="flex flex-wrap gap-2">
                    {t.prioridade && temaPrio ? (
                      <Link
                        href={`/professor/turma/${t.id}?aba=resumo`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/90 bg-amber-50/80 px-2.5 py-1.5 text-xs text-amber-950 transition-colors hover:bg-amber-100/80"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                        <span>
                          Foco:{" "}
                          <strong className={cx("rounded px-1.5 py-0.5 font-mono text-[11px]", temaPrio.selobg)} translate="no">
                            {t.prioridade.codigo}
                          </strong>{" "}
                          <span className="font-semibold text-rose-700 tabular-nums">
                            {t.prioridade.pctAcerto}% acerto
                          </span>
                          <span className="text-amber-800/80"> · {ROTULO_DISCIPLINA[t.prioridade.disciplina]}</span>
                        </span>
                      </Link>
                    ) : t.totalRespostas > 0 ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5 text-xs font-medium text-emerald-900">
                        <BookOpenCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        Descritores praticados em dia (≥ 65%)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                        Aguardando primeiras respostas da turma
                      </span>
                    )}

                    {t.inativos7d > 0 && (
                      <Link
                        href={`/professor/turma/${t.id}?aba=alunos&filtro=INATIVOS_7D`}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200/80 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-800 tabular-nums transition-colors hover:bg-rose-100/80"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.inativos7d} sem acesso (7d)
                      </Link>
                    )}

                    {t.errosPendentes > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 tabular-nums">
                        <AlertCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        {t.errosPendentes} no caderno de erros
                      </span>
                    )}
                  </div>

                  {/* Barras de engajamento e aproveitamento */}
                  <div className="space-y-2.5 border-t border-slate-100 pt-3.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Activity className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                          Praticaram na semana
                        </span>
                        <span className="font-semibold text-slate-800 tabular-nums">
                          {t.ativos7d}/{t.qtdAlunos} ({engPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                        <div
                          className={cx(
                            "h-full rounded-full transition-[width]",
                            engPct >= 70 ? "bg-emerald-500" : engPct >= 40 ? "bg-amber-400" : "bg-rose-400",
                          )}
                          style={{ width: `${engPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                      <span>Aproveitamento geral</span>
                      {t.totalRespostas > 0 ? (
                        <BarraAcerto pct={t.pctAcerto} total={t.totalRespostas} />
                      ) : (
                        <span className="text-slate-400">Sem respostas ainda</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rodapé com atalhos diretos */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Link
                      href={`/professor/turma/${t.id}?aba=habilidades`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      Habilidades
                    </Link>
                    <Link
                      href={`/professor/turma/${t.id}?aba=alunos`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      <KeyRound className="h-3 w-3 text-slate-500" aria-hidden="true" />
                      Alunos e senhas
                    </Link>
                  </div>

                  <Link
                    href={`/professor/turma/${t.id}`}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                  >
                    Abrir painel
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Cartao>
            );
          })}
        </div>
      )}
    </div>
  );
}
