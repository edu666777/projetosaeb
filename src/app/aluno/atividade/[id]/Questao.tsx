"use client";

import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Clock,
  Flame,
  NotebookPen,
  Tag,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Aviso, cx, TEMA_DISCIPLINA } from "@/components/ui";
import type { Disciplina, Etapa, TipoAtividade } from "@/db/schema";
import { dispararConfeteAcerto } from "@/lib/confete";
import { lerSomAtivo, salvarSomAtivo, tocarSom } from "@/lib/conforto";
import type { Feedback, PassoAtividade } from "@/lib/estudo";
import { acaoEncerrar, acaoResponder } from "../../actions";

type Props = {
  atividadeId: string;
  tipo: TipoAtividade;
  etapa: Etapa;
  disciplina: Disciplina;
  titulo: string;
  ordem: number;
  total: number;
  nivelDificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  passos: PassoAtividade[];
  prazo: number | null;
  itemId: string;
  alternativas: { id: string; letra: string; texto: string }[];
  acertoTitulo: string;
  erroTitulo: string;
  suporte: React.ReactNode;
};

const SELO_DIFICULDADE: Record<Props["nivelDificuldade"], { rotulo: string; estilo: string }> = {
  FACIL: { rotulo: "Fácil", estilo: "bg-[#D1FAE5] text-[#065F46]" },
  MEDIO: { rotulo: "Médio", estilo: "bg-[#FEF08A] text-[#713F12]" },
  DIFICIL: { rotulo: "Difícil", estilo: "bg-[#FECACA] text-[#7F1D1D]" },
};

const TAMANHOS_FONTE = ["text-[0.95rem]", "text-[1.03rem]", "text-[1.14rem]", "text-[1.24rem]"] as const;
const CHAVE_FONTE = "saeb_fonte_idx";
const CHAVE_STREAK = (id: string) => `saeb_streak_${id}`;

function formatarSegundos(seg: number) {
  const s = Math.max(0, seg);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function Questao({
  atividadeId,
  tipo,
  disciplina,
  titulo,
  ordem,
  total,
  nivelDificuldade,
  passos,
  prazo,
  itemId,
  alternativas,
  acertoTitulo,
  erroTitulo,
  suporte,
}: Props) {
  const router = useRouter();
  const tema = TEMA_DISCIPLINA[disciplina];
  const IconeDisc = disciplina === "LINGUA_PORTUGUESA" ? BookOpen : Calculator;
  const inicioRef = useRef<number>(Date.now());
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const encerrandoAutoRef = useRef(false);
  const enviandoRef = useRef(false);

  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [sacudir, setSacudir] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const [indiceFonte, setIndiceFonte] = useState(1);
  const [somAtivo, setSomAtivo] = useState(true);
  const [seguidas, setSeguidas] = useState(0);
  const [pendente, startTransition] = useTransition();
  // Inicializa como null no SSR para evitar hydration mismatch por Date.now()
  const [restanteSeg, setRestanteSeg] = useState<number | null>(null);

  useEffect(() => {
    inicioRef.current = Date.now();
    setSomAtivo(lerSomAtivo());
    try {
      const f = localStorage.getItem(CHAVE_FONTE);
      if (f !== null) {
        const idx = Number(f);
        if (idx >= 0 && idx < TAMANHOS_FONTE.length) setIndiceFonte(idx);
      }
      const s = Number(sessionStorage.getItem(CHAVE_STREAK(atividadeId)) ?? 0);
      if (Number.isFinite(s) && s > 0) setSeguidas(s);
    } catch {}
  }, [atividadeId, itemId]);

  function mudarFonte(delta: number) {
    setIndiceFonte((atual) => {
      const prox = Math.max(0, Math.min(TAMANHOS_FONTE.length - 1, atual + delta));
      try {
        localStorage.setItem(CHAVE_FONTE, String(prox));
      } catch {}
      return prox;
    });
  }

  function alternarSom() {
    setSomAtivo((atual) => {
      const prox = !atual;
      salvarSomAtivo(prox);
      return prox;
    });
  }

  useEffect(() => {
    if (!prazo) return;
    const tick = () => {
      const seg = Math.max(0, Math.floor((prazo - Date.now()) / 1000));
      setRestanteSeg(seg);
      if (seg === 0 && !encerrandoAutoRef.current) {
        encerrandoAutoRef.current = true;
        startTransition(() => acaoEncerrar(atividadeId));
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [prazo, atividadeId]);

  useEffect(() => {
    if (tipo !== "SIMULADO") return;
    const aoSair = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", aoSair);
    return () => window.removeEventListener("beforeunload", aoSair);
  }, [tipo]);

  useEffect(() => {
    if (feedback && feedbackRef.current) {
      feedbackRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [feedback]);

  const enviar = useCallback(
    (altId: string | null) => {
      if (pendente || feedback || enviandoRef.current) return;
      enviandoRef.current = true;
      setErro(null);
      const tempoMs = Date.now() - inicioRef.current;
      startTransition(async () => {
        try {
          const res = await acaoResponder({ atividadeId, itemId, alternativaId: altId, tempoMs });
          if (res.erro) {
            setErro(res.erro);
            return;
          }
          if (res.fim) {
            router.push(`/aluno/atividade/${atividadeId}/resultado`);
            return;
          }
          if (tipo === "SIMULADO" || !res.feedback) {
            router.refresh();
            return;
          }
          const novaSeq = res.feedback.correta ? seguidas + 1 : 0;
          setSeguidas(novaSeq);
          try {
            sessionStorage.setItem(CHAVE_STREAK(atividadeId), String(novaSeq));
          } catch {}

          if (res.feedback.correta) {
            tocarSom(novaSeq >= 3 ? "conquista" : "acerto");
            dispararConfeteAcerto();
          } else {
            tocarSom("erro");
            setSacudir(false);
            requestAnimationFrame(() => setSacudir(true));
            setTimeout(() => setSacudir(false), 450);
          }
          setFeedback(res.feedback);
        } catch (e) {
          if (
            e &&
            typeof e === "object" &&
            "digest" in e &&
            String((e as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
          ) {
            throw e;
          }
          setErro("Não foi possível enviar sua resposta agora. Verifique a conexão e tente novamente.");
        } finally {
          enviandoRef.current = false;
        }
      });
    },
    [atividadeId, feedback, itemId, pendente, router, seguidas, tipo],
  );

  const avancar = useCallback(() => {
    router.refresh();
  }, [router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const k = e.key.toUpperCase();
      if (!feedback && !pendente) {
        const porLetra = alternativas.find((a) => a.letra.toUpperCase() === k);
        if (porLetra) {
          setSelecionada(porLetra.id);
          return;
        }
        const idx = Number(k) - 1;
        if (Number.isInteger(idx) && idx >= 0 && idx < alternativas.length) {
          setSelecionada(alternativas[idx].id);
          return;
        }
      }
      if (e.key === "Enter" && tag !== "BUTTON") {
        if (feedback) {
          e.preventDefault();
          avancar();
        } else if (selecionada && !pendente) {
          e.preventDefault();
          enviar(selecionada);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [alternativas, avancar, enviar, feedback, pendente, selecionada]);

  const tempoCritico = restanteSeg !== null && restanteSeg <= 180;

  return (
    <div className="animar-entrada space-y-4 pb-24 sm:space-y-5 sm:pb-6">
      {/* Cabeçalho compacto Promover 5.0 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={cx(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]",
              tema.iconeBg,
            )}
          >
            <IconeDisc className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-black uppercase tracking-tight text-slate-900">{titulo}</div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-600">
              <span>
                Questão <strong>{ordem}</strong> de <strong>{total}</strong>
              </span>
              {tipo !== "SIMULADO" && seguidas >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-900 bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-extrabold text-[#78350F]">
                  <Flame className="h-3 w-3 text-[#C2410C]" />
                  {seguidas} seguidas!
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {tipo !== "SIMULADO" && (
            <button
              type="button"
              onClick={alternarSom}
              aria-label={somAtivo ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
              title={somAtivo ? "Som ligado" : "Som desligado"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50"
            >
              {somAtivo ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-50" />}
            </button>
          )}

          <div
            className="flex items-center overflow-hidden rounded-xl border-2 border-slate-900 bg-white shadow-[2px_2px_0px_#0f172a]"
            role="group"
            aria-label="Tamanho do texto"
          >
            <button
              type="button"
              disabled={indiceFonte === 0}
              onClick={() => mudarFonte(-1)}
              aria-label="Diminuir tamanho da letra"
              className="h-9 px-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50 disabled:opacity-35"
            >
              A-
            </button>
            <button
              type="button"
              disabled={indiceFonte === TAMANHOS_FONTE.length - 1}
              onClick={() => mudarFonte(1)}
              aria-label="Aumentar tamanho da letra"
              className="h-9 border-l-2 border-slate-900 px-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50 disabled:opacity-35"
            >
              A+
            </button>
          </div>

          {restanteSeg !== null && (
            <div
              className={cx(
                "inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-slate-900 px-2.5 font-mono text-xs font-black tabular-nums shadow-[2px_2px_0px_#0f172a] sm:text-sm",
                tempoCritico ? "animate-pulse bg-[#FFE4E6] text-[#BE123C]" : "bg-white text-slate-900",
              )}
              aria-label="Tempo restante"
            >
              <Clock className="h-3.5 w-3.5" />
              {formatarSegundos(restanteSeg)}
            </div>
          )}

          {!confirmarSaida ? (
            <button
              type="button"
              onClick={() => setConfirmarSaida(true)}
              className="min-h-[36px] rounded-xl border-2 border-slate-900 bg-white px-2.5 text-xs font-extrabold text-slate-800 shadow-[2px_2px_0px_#0f172a] hover:bg-slate-50"
            >
              Encerrar
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#FEF3C7] px-2.5 py-1.5 text-xs shadow-[2px_2px_0px_#0f172a]">
              <span className="font-extrabold text-slate-900">Entregar?</span>
              <button
                type="button"
                disabled={pendente}
                onClick={() => startTransition(() => acaoEncerrar(atividadeId))}
                className="font-black text-[#BE123C] hover:underline"
              >
                Sim
              </button>
              <button type="button" onClick={() => setConfirmarSaida(false)} className="font-bold text-slate-700 hover:underline">
                Não
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mapa horizontal de questões estilo Promover 5.0 (map-dot) */}
      <div
        className="flex gap-2 overflow-x-auto px-0.5 py-1"
        role="progressbar"
        aria-valuenow={ordem}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Progresso: questão ${ordem} de ${total}`}
      >
        {passos.map((st, idx) => {
          const estadoFinal =
            st === "ATUAL" && feedback ? (feedback.correta ? "CERTA" : "ERRADA") : st;
          return (
            <div
              key={idx}
              className={cx(
                "flex h-9 min-w-[36px] items-center justify-center rounded-lg border-2 text-xs font-extrabold transition",
                estadoFinal === "CERTA"
                  ? "border-[#059669] bg-[#D1FAE5] text-[#059669]"
                  : estadoFinal === "ERRADA"
                    ? "border-[#BE123C] bg-[#FFE4E6] text-[#BE123C]"
                    : estadoFinal === "RESPONDIDA"
                      ? "border-slate-900 bg-[#CFFAFE] text-[#155E75]"
                      : estadoFinal === "ATUAL"
                        ? "scale-105 border-slate-900 text-white shadow-[2px_2px_0px_var(--p-contrast)]"
                        : "border-slate-900 bg-white text-slate-500",
              )}
              style={estadoFinal === "ATUAL" ? { backgroundColor: "var(--p-dark)" } : undefined}
            >
              {idx + 1}
            </div>
          );
        })}
      </div>

      {/* Cartão da questão (Promover 5.0) */}
      <article className={cx("promover-card-borda space-y-5 p-4 sm:p-6", sacudir && "shake-effect")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={cx(
              "inline-block rounded-full border-2 border-slate-900 px-3 py-0.5 text-[11px] font-extrabold uppercase shadow-[2px_2px_0px_#0f172a]",
              SELO_DIFICULDADE[nivelDificuldade].estilo,
            )}
          >
            {SELO_DIFICULDADE[nivelDificuldade].rotulo}
          </span>
          <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--p-dark)" }}>
            Questão {ordem} de {total}
          </span>
        </div>

        <div className={TAMANHOS_FONTE[indiceFonte]}>{suporte}</div>

        {/* Alternativas táteis */}
        <fieldset className="space-y-2.5" disabled={Boolean(feedback) || pendente}>
          <legend className="sr-only">Alternativas da questão</legend>
          {alternativas.map((alt) => {
            const marcada = selecionada === alt.id;
            const ehCorreta = feedback?.alternativaCorretaId === alt.id;
            const errouEsta = Boolean(feedback && marcada && !feedback.correta);

            let estiloBtn =
              "border-slate-900 bg-white text-slate-900 shadow-[3px_3px_0px_rgba(15,23,42,0.12)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_var(--p-contrast)]";
            let estiloCirculo = "border-slate-900";

            if (feedback) {
              if (ehCorreta) {
                estiloBtn = "border-[#059669] bg-[#D1FAE5] text-slate-900 shadow-[2px_2px_0px_#059669]";
                estiloCirculo = "border-[#059669] bg-[#059669] text-white";
              } else if (errouEsta) {
                estiloBtn = "border-[#BE123C] bg-[#FFE4E6] text-slate-900 shadow-none";
                estiloCirculo = "border-[#BE123C] bg-[#BE123C] text-white";
              } else {
                estiloBtn = "border-slate-300 bg-white text-slate-500 opacity-65 shadow-none";
                estiloCirculo = "border-slate-400";
              }
            } else if (marcada) {
              estiloBtn = "border-slate-900 bg-[#ECFEFF] text-slate-900 shadow-[4px_4px_0px_var(--p-contrast)]";
              estiloCirculo = "border-slate-900 text-white";
            }

            return (
              <button
                key={alt.id}
                type="button"
                role="radio"
                aria-checked={marcada}
                onClick={() => setSelecionada(alt.id)}
                className={cx(
                  "flex min-h-[56px] w-full items-center gap-3.5 rounded-xl border-2 p-3.5 text-left text-sm font-semibold transition sm:p-4",
                  estiloBtn,
                )}
              >
                <span
                  className={cx(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black",
                    estiloCirculo,
                  )}
                  style={
                    !feedback
                      ? marcada
                        ? { backgroundColor: "var(--p-dark)" }
                        : { backgroundColor: "var(--p-light)", color: "var(--p-dark)" }
                      : undefined
                  }
                >
                  {alt.letra}
                </span>
                <span className={cx("flex-1 leading-relaxed", TAMANHOS_FONTE[indiceFonte])}>{alt.texto}</span>
              </button>
            );
          })}
        </fieldset>

        {erro && (
          <div role="alert">
            <Aviso tipo="erro">{erro}</Aviso>
          </div>
        )}

        {/* Feedback completo Promover 5.0 (A Verdade + Diagnóstico de TODAS as rasteiras) */}
        <div ref={feedbackRef} aria-live="polite">
          {feedback && (
            <div
              className="animar-entrada space-y-3 rounded-xl border-2 border-dashed bg-[#FAFAFA] p-4 sm:p-5"
              style={{ borderColor: "var(--p-dark)" }}
            >
              <div
                className="flex items-center gap-2 text-sm font-black uppercase"
                style={{ color: feedback.correta ? "#059669" : "#BE123C" }}
              >
                {feedback.correta ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    {acertoTitulo}
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5" />
                    {erroTitulo}
                  </>
                )}
              </div>

              <div className="rounded-r-lg border-l-4 border-[#059669] bg-[#D1FAE5] px-3 py-2.5 text-sm font-bold text-[#065F46]">
                <strong>A Verdade Direta e Certa:</strong> {feedback.alternativaCorretaTexto}
              </div>

              {feedback.resolucao && (
                <div className="flex items-start gap-2 text-sm font-semibold leading-relaxed text-slate-900">
                  <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                  <div>
                    <strong>Como resolver: </strong>
                    {feedback.resolucao}
                  </div>
                </div>
              )}

              {feedback.explicacoesAlternativas.some((x) => !x.ehGabarito && x.diagnostico) && (
                <div className="space-y-2 border-t border-dashed pt-3" style={{ borderColor: "var(--p-light)" }}>
                  <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--p-dark)" }}>
                    Diagnóstico das Rasteiras e Distratores:
                  </div>
                  {feedback.explicacoesAlternativas
                    .filter((x) => !x.ehGabarito)
                    .map((x) => (
                      <div
                        key={x.id}
                        className="border-l-[3px] border-[#BE123C] pl-2.5 text-xs leading-relaxed text-[#7F1D1D]"
                      >
                        <strong>{x.letra})</strong> {x.diagnostico ?? "Alternativa incorreta para este enunciado."}
                      </div>
                    ))}
                </div>
              )}

              {feedback.habilidade && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Tag className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    <strong>{feedback.habilidade.codigo}</strong> — {feedback.habilidade.descricao}
                  </span>
                </div>
              )}

              {!feedback.correta ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#78350F]">
                  <NotebookPen className="h-3.5 w-3.5 shrink-0" />
                  Salva automaticamente no seu Caderno de Erros para revisão espaçada.
                </div>
              ) : tipo === "REVISAO_ERROS" ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-[#D1FAE5] px-3 py-2 text-xs font-bold text-[#065F46]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  Excelente! Este erro avançou para a próxima etapa da revisão espaçada.
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Barra de ação no desktop */}
        <div className="hidden border-t-2 border-dashed border-slate-200 pt-4 sm:flex sm:items-center sm:justify-between">
          {feedback ? (
            <>
              <span className="text-xs font-semibold text-slate-500">
                Pressione <kbd className="rounded border border-slate-900 bg-white px-1.5 py-0.5 font-mono text-[11px]">Enter</kbd> para avançar
              </span>
              <button
                type="button"
                onClick={avancar}
                className="promover-btn-acao inline-flex min-h-[46px] items-center gap-2 px-6 py-2.5 text-sm uppercase"
              >
                {ordem >= total ? "Ver Relatório Final" : "Próxima Questão"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              {tipo === "SIMULADO" ? (
                <button
                  type="button"
                  disabled={pendente}
                  onClick={() => enviar(null)}
                  className="text-xs font-extrabold uppercase text-slate-500 underline hover:text-slate-900 disabled:opacity-50"
                >
                  Pular (em branco)
                </button>
              ) : (
                <span className="text-xs font-semibold text-slate-500">
                  Atalho: <kbd className="rounded border border-slate-900 bg-white px-1.5 py-0.5 font-mono text-[11px]">A–D</kbd> +{" "}
                  <kbd className="rounded border border-slate-900 bg-white px-1.5 py-0.5 font-mono text-[11px]">Enter</kbd>
                </span>
              )}
              <button
                type="button"
                disabled={!selecionada || pendente}
                aria-busy={pendente}
                onClick={() => selecionada && enviar(selecionada)}
                className="promover-btn-acao inline-flex min-h-[46px] items-center gap-2 px-6 py-2.5 text-sm uppercase"
              >
                {pendente
                  ? "Conferindo..."
                  : tipo === "SIMULADO"
                    ? ordem >= total
                      ? "Finalizar Simulado"
                      : "Salvar e Avançar"
                    : "Confirmar Resposta"}
                {!pendente && <ArrowRight className="h-4 w-4" />}
              </button>
            </>
          )}
        </div>
      </article>

      {/* Rodapé fixo no celular (estilo Promover 5.0) */}
      <div
        className="nao-imprimir fixed inset-x-0 bottom-0 z-30 border-t-2 border-slate-900 px-3.5 pt-2.5 sm:hidden"
        style={{
          backgroundColor: "var(--p-bg)",
          paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="mx-auto flex max-w-[660px] items-center gap-2.5">
          {feedback ? (
            <button
              type="button"
              onClick={avancar}
              className="promover-btn-acao inline-flex min-h-[48px] w-full items-center justify-center gap-2 text-sm uppercase"
            >
              {ordem >= total ? "Ver Relatório Final" : "Próxima Questão"}
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <>
              {tipo === "SIMULADO" && (
                <button
                  type="button"
                  disabled={pendente}
                  onClick={() => enviar(null)}
                  className="promover-btn-sec min-h-[48px] shrink-0 px-4 text-xs uppercase"
                >
                  Pular
                </button>
              )}
              <button
                type="button"
                disabled={!selecionada || pendente}
                aria-busy={pendente}
                onClick={() => selecionada && enviar(selecionada)}
                className="promover-btn-acao inline-flex min-h-[48px] w-full items-center justify-center gap-2 text-sm uppercase"
              >
                {pendente
                  ? "Conferindo..."
                  : tipo === "SIMULADO"
                    ? ordem >= total
                      ? "Finalizar Simulado"
                      : "Salvar e Avançar"
                    : "Confirmar Resposta"}
                {!pendente && <ArrowRight className="h-5 w-5" />}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
