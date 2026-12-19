import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  NotebookPen,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import {
  Aviso,
  cx,
  dataRelativa,
  ReguaSaeb,
  ROTULO_DISCIPLINA,
  ROTULO_ETAPA,
  SeloPadrao,
  TEMA_DISCIPLINA,
} from "@/components/ui";
import type { Disciplina, TipoAtividade } from "@/db/schema";
import { exigirAluno } from "@/lib/aluno";
import { carregarCadernoDoDia } from "@/lib/caderno";
import { MIN_RESPOSTAS_ESTIMATIVA } from "@/lib/constantes-saeb";
import { carregarEtapasConfig, engajamentoDoAluno, pct, proficienciaPorAluno } from "@/lib/consultas";
import { resolverMensagemErroAluno } from "@/lib/erros-estudo";
import { acaoIniciarMiniSimulado, acaoIniciarRevisaoErros, acaoIniciarSimulado } from "./actions";

export const metadata = { title: "Hoje · Caderno SAEB" };

const ROTULO_TIPO: Record<TipoAtividade, string> = {
  ESTUDO: "Estudo guiado",
  MINI_SIMULADO: "Mini simulado de retenção",
  REVISAO_ERROS: "Revisão de erros",
  SIMULADO: "Simulado SAEB",
  TREINO: "Prática",
};

const FMT_HOJE_EXTENSO = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  weekday: "long",
  day: "numeric",
  month: "long",
});

function dataHojeExtenso(): string {
  const txt = FMT_HOJE_EXTENSO.format(new Date());
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

export default async function HomeAluno({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro: erroCod } = await searchParams;
  const erro = resolverMensagemErroAluno(erroCod);
  const { usuario, turma, etapa } = await exigirAluno();

  const [caderno, engajamento, prof, configs] = await Promise.all([
    carregarCadernoDoDia(usuario.id, etapa),
    engajamentoDoAluno(usuario.id, etapa),
    proficienciaPorAluno({ alunoId: usuario.id }, etapa),
    carregarEtapasConfig(),
  ]);

  const minha = prof.get(usuario.id);
  const cfg = configs.get(etapa);
  const primeiroNome = usuario.nome.split(" ")[0];
  const pctMeta = Math.min(100, Math.round((engajamento.questoesHoje / engajamento.metaDiaria) * 100));
  const pctBiblioteca = caderno.totalBiblioteca
    ? Math.round((caderno.concluidosTotal / caderno.totalBiblioteca) * 100)
    : 0;

  const passosConcluidosHoje =
    Number(caderno.estudoFeitoHoje) +
    Number(caderno.miniSimuladoFeitoHoje) +
    Number(caderno.revisaoErrosFeitaHoje || (caderno.errosParaHoje === 0 && engajamento.questoesHoje > 0));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {erro && (
        <div role="alert">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}

      {/* Cartão de Boas-Vindas + Semana (estilo Promover 5.0) */}
      <section className="promover-card-borda space-y-5 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-lg border-2 border-slate-900 bg-[#155E75] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-[2px_2px_0px_#C2410C]">
              <span>{dataHojeExtenso()}</span>
              <span aria-hidden="true">·</span>
              <span>{turma.nome}</span>
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">
              Olá, {primeiroNome}!
            </h1>
            <p className="text-sm font-medium text-slate-600">
              Seu plano de hoje está pronto: entenda a teoria, teste a memória e vença seus erros.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#FEF3C7] px-3.5 py-2 shadow-[3px_3px_0px_#0f172a]">
              <Flame className="h-4.5 w-4.5 text-[#C2410C]" />
              <div className="leading-tight">
                <div className="text-sm font-black tabular-nums text-slate-900">
                  {engajamento.sequenciaDias} {engajamento.sequenciaDias === 1 ? "dia" : "dias"}
                </div>
                <div className="text-[10px] font-bold uppercase text-[#78350F]">Sequência</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#CFFAFE] px-3.5 py-2 shadow-[3px_3px_0px_#0f172a]">
              <Target className="h-4.5 w-4.5 text-[#155E75]" />
              <div className="leading-tight">
                <div className="text-sm font-black tabular-nums text-slate-900">
                  {engajamento.questoesHoje}/{engajamento.metaDiaria}
                </div>
                <div className="text-[10px] font-bold uppercase text-[#155E75]">Questões</div>
              </div>
            </div>
          </div>
        </div>

        {/* Faixa de constância semanal (Seg–Dom) */}
        <div className="space-y-2.5 border-t-2 border-dashed border-slate-200 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold uppercase tracking-wide text-slate-800">Sua semana de estudos</span>
            <span className="font-bold text-[#155E75]">
              {passosConcluidosHoje}/3 missões de hoje · meta {pctMeta}%
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {caderno.semana.map((dia) => (
              <div
                key={dia.chave}
                className={cx(
                  "flex flex-col items-center justify-center rounded-xl border-2 py-2 text-center transition",
                  dia.estudou
                    ? "border-[#059669] bg-[#D1FAE5] text-[#065F46] shadow-[2px_2px_0px_#059669]"
                    : dia.ehHoje
                      ? "border-slate-900 bg-[#CFFAFE] text-[#155E75] shadow-[2px_2px_0px_#C2410C]"
                      : "border-slate-300 bg-slate-50 text-slate-500",
                )}
              >
                <span className="text-[10px] font-extrabold uppercase">{dia.sigla}</span>
                <span
                  className={cx(
                    "mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-black",
                    dia.estudou
                      ? "border-[#059669] bg-[#059669] text-white"
                      : dia.ehHoje
                        ? "border-slate-900 bg-[#155E75] text-white"
                        : "border-slate-300 bg-white text-slate-300",
                  )}
                >
                  {dia.estudou ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : dia.ehHoje ? "•" : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Banner de retomada se houver atividade em andamento */}
      {caderno.emAndamento && (
        <div className="promover-card-borda flex flex-wrap items-center justify-between gap-3 bg-[#FEF3C7] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-[#B45309] shadow-[2px_2px_0px_#0f172a]">
              <Play className="h-5 w-5 fill-current" />
            </span>
            <div>
              <div className="text-sm font-black text-slate-900">
                Você tem um {ROTULO_TIPO[caderno.emAndamento.tipo].toLowerCase()} em andamento
              </div>
              <div className="text-xs font-semibold text-[#78350F]">Retome de onde parou sem perder seu progresso.</div>
            </div>
          </div>
          <Link
            href={`/aluno/atividade/${caderno.emAndamento.id}`}
            className="promover-btn-acao inline-flex min-h-[42px] items-center gap-1.5 px-4 py-2 text-xs uppercase"
          >
            Continuar
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* PLANO DO DIA — 3 PASSOS CLAROS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="promover-section-badge">Seu Plano de Hoje</span>
          <span className="text-xs font-extrabold uppercase tracking-wide text-slate-600">~15 min · na ordem</span>
        </div>

        {/* PASSO 1 — ESTUDO DO DIA (AULA + PRÁTICA COM PALETA DA DISCIPLINA) */}
        {caderno.estudoDoDia && (
          <div className={caderno.estudoDoDia.disciplina === "MATEMATICA" ? "promover-mat" : "promover-lp"}>
            <div className="promover-theory-box">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <span
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 text-base font-black text-white shadow-[2px_2px_0px_#0f172a]"
                    style={{ backgroundColor: caderno.estudoFeitoHoje ? "#059669" : "var(--p-dark)" }}
                  >
                    {caderno.estudoFeitoHoje ? <Check className="h-5 w-5 stroke-[3]" /> : "1"}
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-xs font-black uppercase tracking-wide"
                        style={{ color: "var(--p-dark)" }}
                      >
                        Estudo do Dia · Teoria + Prática
                      </span>
                      <span
                        className={cx(
                          "rounded-md border border-slate-900 px-2 py-0.5 text-[11px] font-extrabold",
                          TEMA_DISCIPLINA[caderno.estudoDoDia.disciplina].selobg,
                        )}
                      >
                        {ROTULO_DISCIPLINA[caderno.estudoDoDia.disciplina]} · {caderno.estudoDoDia.codigo}
                      </span>
                      {caderno.estudoFeitoHoje && (
                        <span className="rounded-full border border-[#059669] bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-extrabold text-[#065F46]">
                          Feito hoje ✓
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-black text-slate-900">{caderno.estudoDoDia.tituloCurto}</h2>
                    <p className="max-w-xl text-sm font-medium leading-relaxed text-slate-700">
                      Teoria explicada passo a passo (com esquema visual e dicas) +{" "}
                      <strong>
                        {Math.min(10, caderno.estudoDoDia.qtdItens)}{" "}
                        {Math.min(10, caderno.estudoDoDia.qtdItens) === 1 ? "questão prática" : "questões práticas"}
                      </strong>{" "}
                      com diagnóstico completo de cada alternativa.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                  <Link
                    href={`/aluno/estudar/${caderno.estudoDoDia.id}`}
                    className="promover-btn-acao inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-5 py-2.5 text-sm uppercase sm:w-auto"
                  >
                    <BookOpen className="h-4 w-4" />
                    Estudar agora
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/aluno/biblioteca?d=${caderno.estudoDoDia.disciplina}`}
                    className="text-center text-xs font-bold underline hover:opacity-80 sm:text-right"
                    style={{ color: "var(--p-dark)" }}
                  >
                    Trocar tema na Biblioteca →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PASSOS 2 e 3 lado a lado */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* PASSO 2 — MINI SIMULADO DIÁRIO DE RETENÇÃO */}
          <div className="promover-lp">
            <div className="promover-card-borda flex h-full flex-col justify-between gap-4 p-5">
              <div className="flex items-start gap-3">
                <span
                  className={cx(
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 text-sm font-black text-white shadow-[2px_2px_0px_#0f172a]",
                    caderno.miniSimuladoFeitoHoje ? "bg-[#059669]" : "bg-[#4C1D95]",
                  )}
                >
                  {caderno.miniSimuladoFeitoHoje ? <Check className="h-4.5 w-4.5 stroke-[3]" /> : "2"}
                </span>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wide text-[#4C1D95]">
                      Mini Simulado Diário
                    </span>
                    {caderno.miniSimuladoFeitoHoje && (
                      <span className="rounded-full border border-[#059669] bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-extrabold text-[#065F46]">
                        Feito hoje ✓
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-black text-slate-900">Revisão espaçada do que já viu</h3>
                  <p className="text-xs font-medium leading-relaxed text-slate-600">
                    5 questões rápidas puxando conteúdos já estudados (Português e Matemática) para fixar na memória.
                  </p>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EDE9FE] px-2.5 py-1 text-xs font-bold text-[#4C1D95]">
                    <Brain className="h-3.5 w-3.5" />
                    {caderno.conteudosVistos > 0 ? (
                      <span>
                        {caderno.conteudosVistos} conteúdos vistos
                        {caderno.conteudosVencidosRevisao > 0 ? ` · ${caderno.conteudosVencidosRevisao} para reforço` : ""}
                      </span>
                    ) : (
                      <span>Conclua o Estudo do Dia para liberar</span>
                    )}
                  </div>
                </div>
              </div>

              <form action={acaoIniciarMiniSimulado}>
                <BotaoSubmit
                  variante="primario"
                  carregando="Montando revisão..."
                  className="promover-btn-acao min-h-[46px] w-full text-xs uppercase"
                >
                  <Sparkles className="h-4 w-4" />
                  {caderno.miniSimuladoFeitoHoje ? "Outro Mini Simulado (5q)" : "Iniciar Mini Simulado (5q)"}
                </BotaoSubmit>
              </form>
            </div>
          </div>

          {/* PASSO 3 — CADERNO DE ERROS (REVISÃO ESPAÇADA) */}
          <div className="promover-card-borda flex h-full flex-col justify-between gap-4 p-5">
            <div className="flex items-start gap-3">
              <span
                className={cx(
                  "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 text-sm font-black text-white shadow-[2px_2px_0px_#0f172a]",
                  caderno.errosParaHoje === 0 ? "bg-[#059669]" : "bg-[#BE123C]",
                )}
              >
                {caderno.errosParaHoje === 0 ? <Check className="h-4.5 w-4.5 stroke-[3]" /> : "3"}
              </span>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cx(
                      "text-xs font-black uppercase tracking-wide",
                      caderno.errosParaHoje > 0 ? "text-[#BE123C]" : "text-[#059669]",
                    )}
                  >
                    Caderno de Erros
                  </span>
                  {caderno.errosParaHoje > 0 ? (
                    <span className="rounded-full border border-[#BE123C] bg-[#FFE4E6] px-2 py-0.5 text-[10px] font-extrabold text-[#BE123C]">
                      {caderno.errosParaHoje} para hoje
                    </span>
                  ) : (
                    <span className="rounded-full border border-[#059669] bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-extrabold text-[#065F46]">
                      Em dia ✓
                    </span>
                  )}
                </div>
                <h3 className="text-base font-black text-slate-900">
                  {caderno.errosParaHoje > 0
                    ? `Vença ${caderno.errosParaHoje} ${caderno.errosParaHoje === 1 ? "erro agendado" : "erros agendados"} para hoje`
                    : "Nenhum erro vencido hoje!"}
                </h3>
                <p className="text-xs font-medium leading-relaxed text-slate-600">
                  {caderno.errosParaHoje > 0
                    ? "Refaça o que você errou antes: acertar em 1d → 3d → 7d transforma o erro em ponto garantido."
                    : `${caderno.errosAgendados} agendados · ${caderno.errosSuperados} já superados ✓.`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {caderno.errosParaHoje > 0 ? (
                <form action={acaoIniciarRevisaoErros} className="flex-1">
                  <BotaoSubmit
                    variante="primario"
                    carregando="Abrindo erros..."
                    className="min-h-[46px] w-full rounded-xl border-2 border-slate-900 bg-[#BE123C] text-xs font-extrabold uppercase text-white shadow-[4px_4px_0px_#0f172a] hover:bg-[#9F1239]"
                  >
                    <NotebookPen className="h-4 w-4" />
                    Revisar erros de hoje
                  </BotaoSubmit>
                </form>
              ) : (
                <Link
                  href="/aluno/erros"
                  className="promover-btn-sec inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 px-4 py-2 text-xs uppercase"
                >
                  <NotebookPen className="h-4 w-4 text-[#155E75]" />
                  Abrir Caderno de Erros
                </Link>
              )}
              {caderno.errosParaHoje > 0 && (
                <Link
                  href="/aluno/erros"
                  className="promover-btn-sec inline-flex min-h-[46px] items-center justify-center px-3.5 text-xs uppercase"
                >
                  Ver lista
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* COBERTURA DA BIBLIOTECA (CONFERE ✓) */}
      <section className="promover-card-borda space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#155E75]">
              Biblioteca SAEB ({ROTULO_ETAPA[etapa]})
            </div>
            <div className="text-base font-black text-slate-900">
              {caderno.concluidosTotal} de {caderno.totalBiblioteca} conteúdos com Confere (✓)
            </div>
          </div>
          <Link
            href="/aluno/biblioteca"
            className="promover-btn-sec inline-flex min-h-[40px] items-center gap-1.5 px-4 py-2 text-xs uppercase"
          >
            Abrir Biblioteca
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-slate-900 bg-slate-100">
            <div className="h-full bg-[#059669] transition-all" style={{ width: `${pctBiblioteca}%` }} />
          </div>
          <span className="font-mono text-sm font-black tabular-nums text-[#059669]">{pctBiblioteca}%</span>
        </div>
      </section>

      {/* ESCALA SAEB + SIMULADOS OFICIAIS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="promover-section-badge">Nível SAEB e Simulados</span>
          <Link href="/aluno/desempenho" className="text-xs font-extrabold text-[#155E75] underline hover:opacity-80">
            Ver progresso completo →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {(["LINGUA_PORTUGUESA", "MATEMATICA"] as Disciplina[]).map((d) => {
            const p = minha?.[d];
            const tema = TEMA_DISCIPLINA[d];
            const Icone = d === "LINGUA_PORTUGUESA" ? BookOpen : Calculator;
            return (
              <div key={d} className="promover-card-borda flex flex-col justify-between gap-4 p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cx(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]",
                          tema.iconeBg,
                        )}
                      >
                        <Icone className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-black text-slate-900">{ROTULO_DISCIPLINA[d]}</h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {p ? `Nível ${p.nivel?.nivel} · ${p.n} questões` : "Escala oficial SAEB"}
                        </p>
                      </div>
                    </div>
                    {p?.nivel && <SeloPadrao padrao={p.nivel.padrao} />}
                  </div>

                  {p ? (
                    <div className="space-y-2.5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-black tabular-nums text-slate-900">{Math.round(p.theta)}</span>
                        <span className="text-xs font-bold text-slate-500">pontos estimados</span>
                      </div>
                      <ReguaSaeb etapa={etapa} disciplina={d} nota={p.theta} />
                    </div>
                  ) : (
                    <p className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 text-xs font-semibold text-slate-600">
                      Responda pelo menos <strong>{MIN_RESPOSTAS_ESTIMATIVA} questões</strong> para estimar sua nota na
                      escala do SAEB.
                    </p>
                  )}
                </div>

                <form action={acaoIniciarSimulado}>
                  <input type="hidden" name="disciplina" value={d} />
                  <BotaoSubmit
                    variante="secundario"
                    carregando="Montando simulado..."
                    className="promover-btn-sec min-h-[44px] w-full text-xs uppercase"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Simulado SAEB ({cfg?.itensPorBloco}q · {cfg?.tempoPorBlocoMin} min)
                  </BotaoSubmit>
                </form>
              </div>
            );
          })}
        </div>
      </section>

      {/* ÚLTIMAS ATIVIDADES */}
      {caderno.recentes.length > 0 && (
        <section className="space-y-3">
          <span className="promover-section-badge">Últimas Atividades</span>
          <div className="promover-card-borda overflow-hidden">
            <ul className="divide-y-2 divide-slate-100">
              {caderno.recentes.map((a) => {
                const aproveitamento = pct(a.acertos, a.totalItens);
                return (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm sm:px-5">
                    <div>
                      <div className="font-extrabold text-slate-900">
                        {ROTULO_TIPO[a.tipo]}
                        {a.tipo !== "MINI_SIMULADO" && a.tipo !== "REVISAO_ERROS"
                          ? ` · ${ROTULO_DISCIPLINA[a.disciplina]}`
                          : ""}
                      </div>
                      <div className="text-xs font-semibold text-slate-500">{dataRelativa(a.iniciadaEm)}</div>
                    </div>
                    {a.status === "FINALIZADA" ? (
                      <Link
                        href={`/aluno/atividade/${a.id}/resultado`}
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-900 shadow-[2px_2px_0px_#0f172a] transition hover:bg-slate-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                        {a.acertos}/{a.totalItens} ({aproveitamento}%)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <Link
                        href={`/aluno/atividade/${a.id}`}
                        className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-900 bg-[#FEF3C7] px-3 py-1.5 text-xs font-extrabold text-slate-900 shadow-[2px_2px_0px_#0f172a]"
                      >
                        Continuar
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
