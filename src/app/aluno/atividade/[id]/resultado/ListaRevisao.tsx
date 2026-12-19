"use client";

import { BookOpenCheck, CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { useState } from "react";
import { cx } from "@/components/ui";

export type ItemRevisao = {
  ordem: number;
  itemId: string;
  habCodigo: string;
  habDescricao: string;
  correta: boolean | null;
  letraMarcada: string | null;
  letraCorreta: string;
  diagnostico: string | null;
  resolucao: string | null;
  comandoHtml: React.ReactNode;
};

export function ListaRevisao({ questoes }: { questoes: ItemRevisao[] }) {
  const [soErros, setSoErros] = useState(false);
  const qtdErros = questoes.filter((q) => q.correta !== true).length;
  const visiveis = soErros ? questoes.filter((q) => q.correta !== true) : questoes;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="promover-section-badge">Revisão das Questões</span>
        {qtdErros > 0 && (
          <div className="flex gap-2" role="group" aria-label="Filtrar revisão">
            <button
              type="button"
              onClick={() => setSoErros(false)}
              className={cx(
                "min-h-[36px] rounded-xl border-2 border-slate-900 px-3 text-xs font-extrabold transition",
                !soErros
                  ? "bg-[#155E75] text-white shadow-[2px_2px_0px_#C2410C]"
                  : "bg-white text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50",
              )}
            >
              Todas ({questoes.length})
            </button>
            <button
              type="button"
              onClick={() => setSoErros(true)}
              className={cx(
                "min-h-[36px] rounded-xl border-2 border-slate-900 px-3 text-xs font-extrabold transition",
                soErros
                  ? "bg-[#BE123C] text-white shadow-[2px_2px_0px_#0f172a]"
                  : "bg-white text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50",
              )}
            >
              Só erros ({qtdErros})
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3.5">
        {visiveis.map((q) => {
          const acertou = q.correta === true;
          const emBranco = q.letraMarcada === null;
          return (
            <article key={q.itemId} className="promover-card-borda space-y-3 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cx(
                      "inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 px-2.5 py-0.5 text-xs font-extrabold",
                      acertou ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#FFE4E6] text-[#BE123C]",
                    )}
                  >
                    {acertou ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    Questão {q.ordem} · {acertou ? "Acertou" : emBranco ? "Em branco" : "Errou"}
                  </span>
                  <span className="rounded-md border border-slate-900 bg-slate-100 px-2 py-0.5 font-mono text-xs font-extrabold text-slate-900">
                    {q.habCodigo}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Marcada: <strong className="font-mono text-slate-900">{q.letraMarcada ?? "—"}</strong> · Gabarito:{" "}
                  <strong className="font-mono text-[#059669]">{q.letraCorreta}</strong>
                </div>
              </div>

              <div className="text-sm font-bold text-slate-900">{q.comandoHtml}</div>

              {!acertou && q.diagnostico && (
                <div className="flex items-start gap-2 rounded-r-lg border-l-4 border-[#BE123C] bg-[#FFE4E6] px-3.5 py-2.5 text-sm font-medium text-[#7F1D1D]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                  <div>
                    <strong>Rasteira:</strong> {q.diagnostico}
                  </div>
                </div>
              )}

              {q.resolucao && (
                <div className="flex items-start gap-2 rounded-r-lg border-l-4 border-[#059669] bg-[#D1FAE5]/70 px-3.5 py-2.5 text-sm font-medium text-[#065F46]">
                  <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  <div>
                    <strong>Resolução:</strong> {q.resolucao}
                  </div>
                </div>
              )}

              <p className="text-xs font-semibold text-slate-500">
                {q.habCodigo}: {q.habDescricao}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
