import Link from "next/link";
import type { Disciplina, Etapa, Padrao } from "@/db/schema";
import { ROTULO_PADRAO } from "@/lib/constantes-saeb";

export const ROTULO_DISCIPLINA = { LINGUA_PORTUGUESA: "Língua Portuguesa", MATEMATICA: "Matemática" } as const;
export const ROTULO_ETAPA = { EF_5_ANO: "5º ano", EF_9_ANO: "9º ano" } as const;

/** Identidade cromática consistente por disciplina (usada em toda a jornada do aluno e painéis). */
export const TEMA_DISCIPLINA: Record<
  Disciplina,
  {
    gradiente: string;
    fundoSuave: string;
    borda: string;
    texto: string;
    iconeBg: string;
    barra: string;
    selobg: string;
  }
> = {
  LINGUA_PORTUGUESA: {
    gradiente: "from-[#4C1D95] to-[#7C3AED]",
    fundoSuave: "bg-[#F5F3FF]",
    borda: "border-[#DDD6FE]",
    texto: "text-[#4C1D95]",
    iconeBg: "bg-[#EDE9FE] text-[#4C1D95]",
    barra: "bg-[#7C3AED]",
    selobg: "bg-[#EDE9FE] text-[#4C1D95]",
  },
  MATEMATICA: {
    gradiente: "from-[#155E75] to-[#0891B2]",
    fundoSuave: "bg-[#ECFEFF]",
    borda: "border-[#A5F3FC]",
    texto: "text-[#155E75]",
    iconeBg: "bg-[#CFFAFE] text-[#155E75]",
    barra: "bg-[#0891B2]",
    selobg: "bg-[#CFFAFE] text-[#155E75]",
  },
};

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Cartao({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("superficie rounded-2xl border p-5 shadow-xs", className)}>{children}</div>;
}

export function Titulo({ children, sub, acao }: { children: React.ReactNode; sub?: React.ReactNode; acao?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[1.65rem]">{children}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500 sm:text-base">{sub}</p>}
      </div>
      {acao}
    </div>
  );
}

const estilosBotao = {
  primario: "bg-marca-600 text-white shadow-xs hover:bg-marca-700 active:scale-[0.99] disabled:bg-slate-300 disabled:shadow-none",
  secundario: "border border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99]",
  perigo: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};
export function classeBotao(v: keyof typeof estilosBotao = "primario", extra?: string) {
  return cx(
    "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed",
    estilosBotao[v],
    extra,
  );
}
export function BotaoLink({
  href,
  children,
  variante = "primario",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variante?: keyof typeof estilosBotao;
  className?: string;
}) {
  return (
    <Link href={href} className={classeBotao(variante, className)}>
      {children}
    </Link>
  );
}

const CORES_PADRAO: Record<Padrao, string> = {
  INSUFICIENTE: "bg-rose-100 text-rose-800 ring-1 ring-inset ring-rose-200",
  BASICO: "bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-200",
  PROFICIENTE: "bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200",
  AVANCADO: "bg-sky-100 text-sky-800 ring-1 ring-inset ring-sky-200",
};
export function SeloPadrao({ padrao }: { padrao: Padrao }) {
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", CORES_PADRAO[padrao])}>{ROTULO_PADRAO[padrao]}</span>;
}

export function corAcerto(p: number) {
  if (p < 40) return "bg-rose-500";
  if (p < 70) return "bg-amber-400";
  if (p < 85) return "bg-emerald-500";
  return "bg-sky-500";
}

export function BarraAcerto({ pct, total }: { pct: number; total?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200/80 sm:w-28" aria-hidden="true">
        <div className={cx("h-full rounded-full transition-all", corAcerto(pct))} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-right text-sm font-semibold text-slate-700 tabular-nums">{pct}%</span>
      {total !== undefined && <span className="text-xs text-slate-400">({total})</span>}
    </div>
  );
}

/**
 * Termômetro visual da Escala SAEB: posiciona a nota estimada do aluno entre as 4 faixas oficiais.
 */
const CORTES_ESCALA: Record<Etapa, Record<Disciplina, { min: number; basico: number; prof: number; avancado: number; max: number }>> = {
  EF_5_ANO: {
    LINGUA_PORTUGUESA: { min: 100, basico: 150, prof: 200, avancado: 250, max: 325 },
    MATEMATICA: { min: 100, basico: 175, prof: 225, avancado: 275, max: 350 },
  },
  EF_9_ANO: {
    LINGUA_PORTUGUESA: { min: 150, basico: 200, prof: 275, avancado: 325, max: 400 },
    MATEMATICA: { min: 150, basico: 225, prof: 300, avancado: 350, max: 425 },
  },
};

export function ReguaSaeb({ etapa, disciplina, nota }: { etapa: Etapa; disciplina: Disciplina; nota: number }) {
  const c = CORTES_ESCALA[etapa][disciplina];
  const span = c.max - c.min;
  const pos = (v: number) => Math.max(0, Math.min(100, ((v - c.min) / span) * 100));
  const w1 = pos(c.basico);
  const w2 = pos(c.prof) - w1;
  const w3 = pos(c.avancado) - pos(c.prof);
  const w4 = 100 - pos(c.avancado);
  const marcador = pos(nota);

  return (
    <div className="space-y-1.5" aria-label={`Posição na escala SAEB: ${Math.round(nota)} pontos`}>
      <div className="relative pt-2.5">
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="bg-rose-400/90" style={{ width: `${w1}%` }} title="Insuficiente" />
          <div className="bg-amber-400/90" style={{ width: `${w2}%` }} title="Básico" />
          <div className="bg-emerald-500/90" style={{ width: `${w3}%` }} title="Proficiente" />
          <div className="bg-sky-500/90" style={{ width: `${w4}%` }} title="Avançado" />
        </div>
        <div
          className="absolute top-1 h-5 w-1.5 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-white shadow"
          style={{ left: `${marcador}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-medium text-slate-400 tabular-nums">
        <span>Insuf.</span>
        <span>Básico ({c.basico})</span>
        <span className="font-semibold text-emerald-700">Proficiente ({c.prof}+)</span>
        <span>Avanç. ({c.avancado}+)</span>
      </div>
    </div>
  );
}

export function Numero({
  rotulo,
  valor,
  dica,
  icone,
  destaque,
}: {
  rotulo: string;
  valor: React.ReactNode;
  dica?: string;
  icone?: React.ReactNode;
  destaque?: string;
}) {
  return (
    <Cartao className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs font-medium text-slate-500">{rotulo}</div>
        {icone && <div className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", destaque ?? "bg-slate-100 text-slate-600")}>{icone}</div>}
      </div>
      <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">{valor}</div>
      {dica && <div className="mt-1 text-xs text-slate-400">{dica}</div>}
    </Cartao>
  );
}

export function Vazio({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">{children}</div>;
}

export function Aviso({ children, tipo = "info" }: { children: React.ReactNode; tipo?: "info" | "erro" | "ok" }) {
  const c = {
    info: "border-sky-200 bg-sky-50/90 text-sky-950",
    erro: "border-rose-200 bg-rose-50/90 text-rose-900",
    ok: "border-emerald-200 bg-emerald-50/90 text-emerald-950",
  }[tipo];
  return <div className={cx("rounded-xl border px-4 py-3 text-sm", c)}>{children}</div>;
}

export function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{rotulo}</span>
      {children}
    </label>
  );
}
export const classeInput =
  "superficie min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-base placeholder:text-slate-400 outline-none transition focus:border-marca-500 focus:ring-2 focus:ring-marca-100 sm:text-sm";

const FMT_DATA_BR = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" });
const FMT_DIA_ISO_BR = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dataRelativa(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return "—";
  const hoje = FMT_DIA_ISO_BR.format(new Date());
  const alvo = FMT_DIA_ISO_BR.format(dt);
  const [yh, mh, dh] = hoje.split("-").map(Number);
  const [ya, ma, da] = alvo.split("-").map(Number);
  const dias = Math.round((Date.UTC(yh, mh - 1, dh) - Date.UTC(ya, ma - 1, da)) / 86_400_000);
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  if (dias < 30) return `há ${dias} dias`;
  return FMT_DATA_BR.format(dt);
}
