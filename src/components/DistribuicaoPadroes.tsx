import { BookOpen, Calculator } from "lucide-react";
import { Cartao, cx, ROTULO_DISCIPLINA, TEMA_DISCIPLINA } from "@/components/ui";
import type { Disciplina, Padrao } from "@/db/schema";
import type { ResumoDistribuicao } from "@/lib/consultas";
import { MIN_RESPOSTAS_ESTIMATIVA, ROTULO_PADRAO } from "@/lib/proficiencia";

const ORDEM: { k: Padrao; cor: string; badge: string; fundo: string }[] = [
  { k: "INSUFICIENTE", cor: "bg-rose-500", badge: "text-rose-700", fundo: "bg-rose-50/70" },
  { k: "BASICO", cor: "bg-amber-400", badge: "text-amber-800", fundo: "bg-amber-50/70" },
  { k: "PROFICIENTE", cor: "bg-emerald-500", badge: "text-emerald-700", fundo: "bg-emerald-50/70" },
  { k: "AVANCADO", cor: "bg-sky-500", badge: "text-sky-700", fundo: "bg-sky-50/70" },
];

export function CartaoDistribuicao({
  disciplina,
  resumo,
  subtitulo,
}: {
  disciplina: Disciplina;
  resumo: ResumoDistribuicao;
  subtitulo?: string;
}) {
  const tema = TEMA_DISCIPLINA[disciplina];
  const Icone = disciplina === "LINGUA_PORTUGUESA" ? BookOpen : Calculator;
  const adequado = resumo.padroes.PROFICIENTE + resumo.padroes.AVANCADO;
  const pctAdequado = resumo.avaliados ? Math.round((adequado / resumo.avaliados) * 100) : 0;

  return (
    <Cartao className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", tema.iconeBg)}>
            <Icone className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-extrabold text-slate-900">{ROTULO_DISCIPLINA[disciplina]}</h3>
            {subtitulo && <p className="text-xs text-slate-500">{subtitulo}</p>}
          </div>
        </div>
        {resumo.media !== null && (
          <div className="text-right">
            <div className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">{resumo.media}</div>
            <div className="text-[11px] font-medium text-slate-400">média estimada</div>
          </div>
        )}
      </div>

      {resumo.avaliados === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-500">
          Ainda não há alunos com pelo menos {MIN_RESPOSTAS_ESTIMATIVA} questões distintas respondidas nesta disciplina.
        </p>
      ) : (
        <div className="mt-4 space-y-3.5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            {ORDEM.map(({ k, cor }) => {
              const n = resumo.padroes[k];
              if (!n) return null;
              return (
                <div
                  key={k}
                  className={cor}
                  style={{ width: `${(n / resumo.avaliados) * 100}%` }}
                  title={`${ROTULO_PADRAO[k]}: ${n}`}
                />
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            {ORDEM.map(({ k, badge, fundo }) => {
              const n = resumo.padroes[k];
              const p = Math.round((n / resumo.avaliados) * 100);
              return (
                <div key={k} className={cx("rounded-xl px-2.5 py-2", fundo)}>
                  <div className={cx("font-bold", badge)}>{ROTULO_PADRAO[k]}</div>
                  <div className="mt-0.5 text-slate-800 tabular-nums">
                    <strong className="text-sm">{n}</strong> <span className="text-slate-500">({p}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
            <span>
              <strong className="text-emerald-700">{pctAdequado}%</strong> em aprendizado adequado (Proficiente + Avançado)
            </span>
            <span className="tabular-nums">
              {resumo.avaliados} {resumo.avaliados === 1 ? "aluno avaliado" : "alunos avaliados"}
            </span>
          </div>
        </div>
      )}
    </Cartao>
  );
}
