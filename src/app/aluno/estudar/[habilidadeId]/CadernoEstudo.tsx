"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ClipboardCheck,
  NotebookPen,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  acaoAlternarConfere,
  acaoFinalizarEstudo,
  acaoIniciarMiniSimulado,
  acaoMarcarTeoriaLida,
  acaoReiniciarEstudo,
  acaoResponder,
} from "@/app/aluno/actions";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { cx } from "@/components/ui";
import type { Disciplina } from "@/db/schema";
import { dispararConfeteAcerto } from "@/lib/confete";
import type { ExplicacaoAlternativa } from "@/lib/estudo";
import type { TabelaDidatica } from "@/lib/teoria/tipos";

export type RespostaSalva = {
  alternativaMarcadaId: string | null;
  correta: boolean;
  alternativaCorretaId: string;
  alternativaCorretaTexto: string;
  diagnostico: string | null;
  resolucao: string | null;
  explicacoesAlternativas: ExplicacaoAlternativa[];
};

export type SecaoTeoriaRender = {
  numero: number;
  badge: string;
  titulo: string;
  resumo?: string;
  lista?: string[];
  formulaPalavras?: string[];
  desenhoNode: ReactNode;
  tabela?: TabelaDidatica;
  exemploNode: ReactNode;
  dica?: string;
  cuidados?: string[];
  textoBusca: string;
};

export type QuestaoEstudo = {
  ordem: number;
  itemId: string;
  nivelDificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  temSuporte: boolean;
  tipoSuporte: string | null;
  suporteNode: ReactNode;
  comandoNode: ReactNode;
  comandoTextoCurto: string;
  alternativas: { id: string; letra: string; textoCurto: string; textoNode: ReactNode }[];
  respostaInicial: RespostaSalva | null;
};

type AbaPratica = "fixacao" | "propostos";
type ModoTela = "teoria" | "fixacao" | "propostos" | "resultado_fixacao" | "resultado_propostos";

const ROTULO_NIVEL: Record<QuestaoEstudo["nivelDificuldade"], { texto: string; estilo: string }> = {
  FACIL: { texto: "Fácil", estilo: "bg-[#D1FAE5] text-[#065F46]" },
  MEDIO: { texto: "Médio", estilo: "bg-[#FEF08A] text-[#713F12]" },
  DIFICIL: { texto: "Difícil", estilo: "bg-[#FECACA] text-[#7F1D1D]" },
};

function normalizar(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function mapaInicial(lista: QuestaoEstudo[]) {
  const mapa: Record<string, RespostaSalva> = {};
  for (const q of lista) {
    if (q.respostaInicial) mapa[q.itemId] = q.respostaInicial;
  }
  return mapa;
}

function indiceInicial(lista: QuestaoEstudo[]) {
  const idx = lista.findIndex((q) => !q.respostaInicial);
  return idx >= 0 ? idx : 0;
}

export function CadernoEstudo({
  habilidadeId,
  fixacaoAtividadeId,
  propostosAtividadeId,
  disciplina,
  disciplinaRotulo,
  etapaRotulo,
  codigo,
  tituloCurto,
  eixo,
  voltarHref,
  modoForcado,
  teoriaLidaInicial,
  concluidaInicial,
  secoes,
  questoesFixacao,
  questoesPropostos,
}: {
  habilidadeId: string;
  fixacaoAtividadeId: string | null;
  propostosAtividadeId: string | null;
  disciplina: Disciplina;
  disciplinaRotulo: string;
  etapaRotulo: string;
  codigo: string;
  tituloCurto: string;
  eixo: string;
  voltarHref: string;
  modoForcado: AbaPratica | null;
  teoriaLidaInicial: boolean;
  concluidaInicial: boolean;
  secoes: SecaoTeoriaRender[];
  questoesFixacao: QuestaoEstudo[];
  questoesPropostos: QuestaoEstudo[];
}) {
  const [respostasFix, setRespostasFix] = useState<Record<string, RespostaSalva>>(() => mapaInicial(questoesFixacao));
  const [respostasPro, setRespostasPro] = useState<Record<string, RespostaSalva>>(() => mapaInicial(questoesPropostos));

  const [indiceFix, setIndiceFix] = useState(() => indiceInicial(questoesFixacao));
  const [indicePro, setIndicePro] = useState(() => indiceInicial(questoesPropostos));

  const [modo, setModo] = useState<ModoTela>(() => {
    if (modoForcado === "fixacao") return "fixacao";
    if (modoForcado === "propostos") {
      return questoesPropostos.length > 0 ? "propostos" : questoesFixacao.length > 0 ? "fixacao" : "propostos";
    }
    if (questoesFixacao.some((q) => q.respostaInicial)) return "fixacao";
    if (questoesPropostos.some((q) => q.respostaInicial)) return "propostos";
    return "teoria";
  });

  const [buscaTeoria, setBuscaTeoria] = useState("");
  const [teoriaLida, setTeoriaLida] = useState(teoriaLidaInicial);
  const [concluida, setConcluida] = useState(concluidaInicial);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [sacudir, setSacudir] = useState(false);

  const [enviando, startResp] = useTransition();
  const [trocandoConfere, startConfere] = useTransition();
  const enviandoRef = useRef(false);

  const inicioQuestaoRef = useRef<number>(Date.now());
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const mapaRef = useRef<HTMLDivElement | null>(null);

  const abaPraticaAtiva: AbaPratica =
    modo === "fixacao" || modo === "resultado_fixacao" ? "fixacao" : "propostos";
  const emPratica = modo === "fixacao" || modo === "propostos";
  const emResultado = modo === "resultado_fixacao" || modo === "resultado_propostos";

  const questoes = abaPraticaAtiva === "fixacao" ? questoesFixacao : questoesPropostos;
  const atividadeId = abaPraticaAtiva === "fixacao" ? fixacaoAtividadeId : propostosAtividadeId;
  const respostas = abaPraticaAtiva === "fixacao" ? respostasFix : respostasPro;
  const setRespostas = abaPraticaAtiva === "fixacao" ? setRespostasFix : setRespostasPro;
  const indiceAtual = abaPraticaAtiva === "fixacao" ? indiceFix : indicePro;
  const setIndiceAtual = abaPraticaAtiva === "fixacao" ? setIndiceFix : setIndicePro;

  const questaoAtual = questoes[indiceAtual] ?? null;
  const respostaAtual = questaoAtual ? respostas[questaoAtual.itemId] ?? null : null;

  const totalQuestoes = questoes.length;
  const totalRespondidas = Object.keys(respostas).length;
  const totalAcertos = Object.values(respostas).filter((r) => r.correta).length;
  const totalErros = totalRespondidas - totalAcertos;
  const pctFinal = totalQuestoes > 0 ? Math.round((totalAcertos / totalQuestoes) * 100) : 0;

  const secoesFiltradas = useMemo(() => {
    const q = normalizar(buscaTeoria.trim());
    if (!q) return secoes;
    return secoes.filter((s) => normalizar(s.textoBusca).includes(q));
  }, [secoes, buscaTeoria]);

  useEffect(() => {
    inicioQuestaoRef.current = Date.now();
    setErroEnvio(null);
  }, [indiceAtual, modo]);

  useEffect(() => {
    if (!emPratica || !mapaRef.current) return;
    const dotAtivo = mapaRef.current.querySelector<HTMLElement>("[data-ativo='true']");
    if (dotAtivo) {
      const box = mapaRef.current.getBoundingClientRect();
      const dBox = dotAtivo.getBoundingClientRect();
      mapaRef.current.scrollTo({
        left: mapaRef.current.scrollLeft + dBox.left - box.left - (box.width - dBox.width) / 2,
        behavior: "smooth",
      });
    }
  }, [indiceAtual, emPratica]);

  function abrirAbaPratica(destino: AbaPratica) {
    if (!teoriaLida) {
      setTeoriaLida(true);
      void acaoMarcarTeoriaLida(habilidadeId).catch(() => {});
    }
    setModo(destino);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function alternarConfere() {
    const anterior = concluida;
    const novo = !anterior;
    setConcluida(novo);
    setErroEnvio(null);
    startConfere(async () => {
      try {
        const res = await acaoAlternarConfere(habilidadeId, novo);
        if (res?.erro) {
          setConcluida(anterior);
          setErroEnvio(res.erro);
        }
      } catch {
        setConcluida(anterior);
        setErroEnvio("Não foi possível atualizar o Confere agora. Tente novamente.");
      }
    });
  }

  function responderAlternativa(alternativaId: string) {
    if (!questaoAtual || !atividadeId || respostaAtual || enviando || enviandoRef.current) return;
    enviandoRef.current = true;
    setErroEnvio(null);
    const tempoMs = Date.now() - inicioQuestaoRef.current;

    startResp(async () => {
      try {
        const res = await acaoResponder({
          atividadeId,
          itemId: questaoAtual.itemId,
          alternativaId,
          tempoMs,
        });

        if (res.erro) {
          setErroEnvio(res.erro);
          return;
        }

        if (res.feedback) {
          const novaResp: RespostaSalva = {
            alternativaMarcadaId: alternativaId,
            correta: res.feedback.correta,
            alternativaCorretaId: res.feedback.alternativaCorretaId,
            alternativaCorretaTexto: res.feedback.alternativaCorretaTexto,
            diagnostico: res.feedback.diagnostico,
            resolucao: res.feedback.resolucao,
            explicacoesAlternativas: res.feedback.explicacoesAlternativas,
          };

          if (novaResp.correta) {
            dispararConfeteAcerto();
          } else {
            setSacudir(false);
            requestAnimationFrame(() => setSacudir(true));
            setTimeout(() => setSacudir(false), 450);
          }

          const prox = { ...respostas, [questaoAtual.itemId]: novaResp };
          setRespostas(prox);
          const nResp = Object.keys(prox).length;
          const nCert = Object.values(prox).filter((r) => r.correta).length;
          if (totalQuestoes > 0 && nResp >= totalQuestoes && Math.round((nCert / totalQuestoes) * 100) >= 70) {
            setConcluida(true);
          }

          if (!teoriaLida) {
            setTeoriaLida(true);
            void acaoMarcarTeoriaLida(habilidadeId).catch(() => {});
          }

          setTimeout(() => {
            feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 60);
        }
      } catch (e) {
        if (
          e &&
          typeof e === "object" &&
          "digest" in e &&
          String((e as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
        ) {
          throw e;
        }
        setErroEnvio("Não foi possível salvar sua resposta agora. Verifique sua conexão e tente novamente.");
      } finally {
        enviandoRef.current = false;
      }
    });
  }

  function irParaQuestao(i: number) {
    setIndiceAtual(i);
    mapaRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function finalizarPratica() {
    const destinoResultado: ModoTela =
      abaPraticaAtiva === "fixacao" ? "resultado_fixacao" : "resultado_propostos";
    if (atividadeId && totalRespondidas > 0) {
      startResp(async () => {
        try {
          await acaoFinalizarEstudo(atividadeId);
        } catch {
          // Mantém relatório local acessível mesmo em oscilação de rede
        }
        setModo(destinoResultado);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }
    setModo(destinoResultado);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const classeTema = disciplina === "MATEMATICA" ? "promover-mat" : "promover-lp";

  return (
    <div
      className={cx(
        classeTema,
        "promover-canvas -mx-3.5 -mt-5 min-h-[calc(100dvh-56px)] px-3.5 pb-28 pt-5 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:border-2 sm:border-slate-900 sm:px-6 sm:pb-28 sm:pt-6",
      )}
    >
      <div className="mx-auto max-w-[660px] space-y-5">
        {/* Barra superior de retorno + Confere (✓) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={voltarHref}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-white px-3 py-1 text-xs font-extrabold text-slate-900 shadow-[2px_2px_0px_#0f172a] transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </Link>

          <button
            type="button"
            disabled={trocandoConfere}
            onClick={alternarConfere}
            aria-pressed={concluida}
            className={cx(
              "inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-slate-900 px-3.5 py-1 text-xs font-extrabold shadow-[2px_2px_0px_#0f172a] transition",
              concluida ? "bg-[#D1FAE5] text-[#065F46]" : "bg-white text-slate-800 hover:bg-slate-50",
            )}
          >
            <span
              className={cx(
                "flex h-4 w-4 items-center justify-center rounded-full",
                concluida ? "bg-[#059669] text-white" : "border-2 border-slate-400",
              )}
            >
              {concluida && <Check className="h-3 w-3 stroke-[3]" />}
            </span>
            {concluida ? "Concluído ✓" : "Marcar confere"}
          </button>
        </div>

        {/* Cabeçalho estilo Promover 5.0 */}
        <header className="space-y-1.5 text-center">
          <div
            className="mx-auto inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 px-3.5 py-1 text-xs font-black uppercase tracking-wide text-white shadow-[3px_3px_0px_var(--p-contrast)]"
            style={{ backgroundColor: "var(--p-dark)" }}
          >
            <span>{disciplinaRotulo}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{codigo}</span>
          </div>
          <h1 className="pt-1 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-[1.75rem]">
            {tituloCurto}
          </h1>
          <p className="text-xs font-semibold sm:text-sm" style={{ color: "var(--p-dark)" }}>
            {etapaRotulo} · {eixo}
          </p>
        </header>

        {/* Seletor 3 abas Promover 5.0: Teoria | Fixação (5) | Propostos (10) */}
        <div
          className="grid grid-cols-3 rounded-2xl border-2 border-slate-900 bg-white p-1 shadow-[3px_3px_0px_#0f172a] sm:rounded-full"
          role="tablist"
          aria-label="Alternar entre Teoria, Fixação e Exercícios Propostos"
        >
          <button
            type="button"
            role="tab"
            aria-selected={modo === "teoria"}
            onClick={() => setModo("teoria")}
            className={cx(
              "flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold transition sm:rounded-full sm:text-sm",
              modo === "teoria" ? "text-white shadow-xs" : "hover:bg-slate-50",
            )}
            style={modo === "teoria" ? { backgroundColor: "var(--p-dark)" } : { color: "var(--p-dark)" }}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Teoria</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={modo === "fixacao" || modo === "resultado_fixacao"}
            onClick={() => abrirAbaPratica("fixacao")}
            className={cx(
              "flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold transition sm:rounded-full sm:text-sm",
              modo === "fixacao" || modo === "resultado_fixacao" ? "text-white shadow-xs" : "hover:bg-slate-50",
            )}
            style={
              modo === "fixacao" || modo === "resultado_fixacao"
                ? { backgroundColor: "var(--p-dark)" }
                : { color: "var(--p-dark)" }
            }
          >
            <ClipboardCheck className="h-4 w-4 shrink-0" />
            <span>Fixação ({questoesFixacao.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={modo === "propostos" || modo === "resultado_propostos"}
            onClick={() => abrirAbaPratica("propostos")}
            className={cx(
              "flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold transition sm:rounded-full sm:text-sm",
              modo === "propostos" || modo === "resultado_propostos" ? "text-white shadow-xs" : "hover:bg-slate-50",
            )}
            style={
              modo === "propostos" || modo === "resultado_propostos"
                ? { backgroundColor: "var(--p-dark)" }
                : { color: "var(--p-dark)" }
            }
          >
            <Brain className="h-4 w-4 shrink-0" />
            <span>Propostos ({questoesPropostos.length})</span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* ABA 1 — TEORIA ESTRUTURADA (PROMOVER 5.0)                    */}
        {/* ============================================================ */}
        {modo === "teoria" && (
          <div className="animar-entrada space-y-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={buscaTeoria}
                onChange={(e) => setBuscaTeoria(e.target.value)}
                aria-label="Pesquisar conceito nesta aula"
                placeholder="Pesquisar conceito..."
                className="w-full rounded-full border-2 border-slate-900 bg-white py-3 pl-11 pr-4 text-base font-semibold text-slate-900 shadow-[4px_4px_0px_#0f172a] outline-none placeholder:text-slate-400 focus:shadow-[2px_2px_0px_var(--p-contrast)] sm:text-sm"
              />
            </div>

            {secoesFiltradas.length === 0 ? (
              <div className="promover-card-borda p-6 text-center text-sm font-bold" style={{ color: "var(--p-dark)" }}>
                Termo não encontrado nesta aula. Tente outra palavra-chave.
              </div>
            ) : (
              secoesFiltradas.map((sec) => (
                <section key={sec.numero} className="flex flex-col gap-2.5">
                  <span className="promover-section-badge self-start">{sec.badge}</span>

                  <div className="promover-theory-box space-y-3.5 text-sm leading-relaxed text-slate-800">
                    <h2
                      className="border-b-2 pb-2 text-lg font-black"
                      style={{ color: "var(--p-dark)", borderColor: "var(--p-light)" }}
                    >
                      {sec.titulo}
                    </h2>

                    {sec.resumo && <p className="font-medium text-slate-800">{sec.resumo}</p>}

                    {sec.lista && sec.lista.length > 0 && (
                      <ul className="list-disc space-y-1.5 pl-5 font-medium text-slate-700">
                        {sec.lista.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {sec.formulaPalavras && sec.formulaPalavras.length > 0 && (
                      <div className="promover-visual space-y-1.5 text-sm sm:text-base">
                        {sec.formulaPalavras.map((f, idx) => (
                          <div key={idx}>{f}</div>
                        ))}
                      </div>
                    )}

                    {sec.desenhoNode && (
                      <div className="rounded-xl border border-slate-200 bg-white p-2">{sec.desenhoNode}</div>
                    )}

                    {sec.tabela && (
                      <div className="overflow-x-auto rounded-xl border border-slate-900">
                        <table className="w-full border-collapse text-left text-xs font-semibold sm:text-sm">
                          <thead>
                            <tr style={{ backgroundColor: "var(--p-light)" }}>
                              {sec.tabela.cabecalho.map((col, idx) => (
                                <th
                                  key={idx}
                                  className="border-b border-r border-slate-900 px-3 py-2 font-extrabold text-slate-900 last:border-r-0"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {sec.tabela.linhas.map((linha, rIdx) => (
                              <tr key={rIdx} className="bg-white odd:bg-slate-50/50">
                                {linha.map((cel, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="border-b border-r border-slate-200 px-3 py-2 text-slate-800 last:border-r-0"
                                  >
                                    {cel}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {sec.exemploNode && <div className="text-sm leading-relaxed text-slate-800">{sec.exemploNode}</div>}

                    {sec.cuidados && sec.cuidados.length > 0 && (
                      <div className="space-y-2">
                        {sec.cuidados.map((c, idx) => (
                          <div key={idx} className="promover-highlight-warning">
                            <strong>Cuidado:</strong> {/[.!?]$/.test(c.trim()) ? c.trim() : `${c.trim()}.`}
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.dica && (
                      <div className="promover-highlight">
                        <strong>Dica:</strong> {sec.dica}
                      </div>
                    )}
                  </div>
                </section>
              ))
            )}

            {questoesFixacao.length > 0 ? (
              <button
                type="button"
                onClick={() => abrirAbaPratica("fixacao")}
                className="promover-btn-acao flex min-h-[54px] w-full items-center justify-center gap-2 px-5 py-3 text-base uppercase"
              >
                Iniciar Fixação ({questoesFixacao.length}{" "}
                {questoesFixacao.length === 1 ? "questão" : "questões"})
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : questoesPropostos.length > 0 ? (
              <button
                type="button"
                onClick={() => abrirAbaPratica("propostos")}
                className="promover-btn-acao flex min-h-[54px] w-full items-center justify-center gap-2 px-5 py-3 text-base uppercase"
              >
                Iniciar Exercícios Propostos ({questoesPropostos.length}{" "}
                {questoesPropostos.length === 1 ? "questão" : "questões"})
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : null}
          </div>
        )}

        {/* ============================================================ */}
        {/* ABAS 2 E 3 — FIXAÇÃO (5) E EXERCÍCIOS PROPOSTOS (10)         */}
        {/* ============================================================ */}
        {emPratica && !questaoAtual && (
          <div className="promover-card-borda animar-entrada space-y-4 p-6 text-center">
            <h2 className="text-lg font-black uppercase text-slate-900">
              {abaPraticaAtiva === "fixacao" ? "Questões de Fixação em preparação" : "Exercícios Propostos em preparação"}
            </h2>
            <p className="text-sm font-medium text-slate-600">
              {abaPraticaAtiva === "fixacao" && questoesPropostos.length > 0
                ? "As 5 questões de Fixação desta habilidade estão sendo adicionadas no próximo lote. Enquanto isso, você já pode praticar nos Exercícios Propostos!"
                : "Esta habilidade já possui o resumo teórico completo e receberá suas questões nos próximos lotes do banco SAEB."}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              {abaPraticaAtiva === "fixacao" && questoesPropostos.length > 0 ? (
                <button
                  type="button"
                  onClick={() => abrirAbaPratica("propostos")}
                  className="promover-btn-acao inline-flex min-h-[44px] items-center gap-2 px-5 py-2 text-xs uppercase"
                >
                  Ir para Propostos ({questoesPropostos.length})
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModo("teoria")}
                  className="promover-btn-acao inline-flex min-h-[44px] items-center gap-2 px-5 py-2 text-xs uppercase"
                >
                  <BookOpen className="h-4 w-4" />
                  Voltar para a Teoria
                </button>
              )}
              <Link
                href={voltarHref}
                className="promover-btn-sec inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs uppercase"
              >
                Voltar
              </Link>
            </div>
          </div>
        )}

        {emPratica && questaoAtual && (
          <div className="animar-entrada space-y-4">
            <div className="promover-card-borda p-4">
              <div className="text-base font-black" style={{ color: "var(--p-dark)" }}>
                {abaPraticaAtiva === "fixacao"
                  ? "Etapa 1 · Questões de Fixação"
                  : "Etapa 2 · Exercícios Propostos (Estilo SAEB)"}
              </div>
              <p className="mt-0.5 text-xs font-semibold leading-relaxed text-slate-700 sm:text-sm">
                {abaPraticaAtiva === "fixacao" ? (
                  <>
                    {totalQuestoes} {totalQuestoes === 1 ? "questão direta" : "questões diretas"} para fixar{" "}
                    <strong>{tituloCurto}</strong> logo após a teoria. Ao terminar, avance para os Exercícios Propostos!
                  </>
                ) : (
                  <>
                    {totalQuestoes} {totalQuestoes === 1 ? "questão" : "questões"} calibradas no nível da prova do SAEB
                    (Fácil, Médio e Difícil). Acerte <strong>70%</strong> para conquistar o <strong>Confere (✓)</strong>!
                  </>
                )}
              </p>
            </div>

            {/* Mapa horizontal de questões (map-dot) */}
            <div
              ref={mapaRef}
              className="flex gap-2 overflow-x-auto px-1 py-1.5"
              role="navigation"
              aria-label="Mapa de questões"
            >
              {questoes.map((q, idx) => {
                const r = respostas[q.itemId];
                const ativa = idx === indiceAtual;
                return (
                  <button
                    key={q.itemId}
                    type="button"
                    data-ativo={ativa ? "true" : undefined}
                    onClick={() => irParaQuestao(idx)}
                    aria-label={`Ir para a questão ${q.ordem}`}
                    aria-current={ativa ? "step" : undefined}
                    className={cx(
                      "flex h-9 min-w-[38px] items-center justify-center rounded-lg border-2 text-xs font-extrabold transition",
                      r
                        ? r.correta
                          ? "border-[#059669] bg-[#D1FAE5] text-[#059669]"
                          : "border-[#BE123C] bg-[#FFE4E6] text-[#BE123C]"
                        : ativa
                          ? "border-slate-900 text-white"
                          : "border-slate-900 bg-white",
                      ativa && "scale-105 shadow-[2px_2px_0px_var(--p-contrast)]",
                    )}
                    style={
                      !r && ativa
                        ? { backgroundColor: "var(--p-dark)" }
                        : !r
                          ? { color: "var(--p-dark)" }
                          : undefined
                    }
                  >
                    {q.ordem}
                  </button>
                );
              })}
            </div>

            {/* Cartão da questão */}
            <article className={cx("promover-card-borda space-y-4 p-4 sm:p-5", sacudir && "shake-effect")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cx(
                    "inline-block rounded-full border-2 border-slate-900 px-3 py-0.5 text-[11px] font-extrabold uppercase shadow-[2px_2px_0px_#0f172a]",
                    ROTULO_NIVEL[questaoAtual.nivelDificuldade].estilo,
                  )}
                >
                  {ROTULO_NIVEL[questaoAtual.nivelDificuldade].texto}
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--p-dark)" }}>
                  Questão {questaoAtual.ordem} de {totalQuestoes}
                </span>
              </div>

              {questaoAtual.temSuporte && (
                <div className="rounded-xl border-2 border-slate-200 bg-slate-50/90 p-3.5 text-sm sm:p-4">
                  {questaoAtual.tipoSuporte && (
                    <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {questaoAtual.tipoSuporte}
                    </div>
                  )}
                  {questaoAtual.suporteNode}
                </div>
              )}

              <div className="text-base font-extrabold leading-relaxed text-slate-900">{questaoAtual.comandoNode}</div>

              <div className="space-y-2.5" role="group" aria-label="Alternativas da questão">
                {questaoAtual.alternativas.map((alt) => {
                  const ehEscolhida = respostaAtual?.alternativaMarcadaId === alt.id;
                  const ehCerta = respostaAtual?.alternativaCorretaId === alt.id;
                  const errouEsta = Boolean(respostaAtual && ehEscolhida && !respostaAtual.correta);

                  let estiloBtn =
                    "border-slate-900 bg-white text-slate-900 shadow-[3px_3px_0px_rgba(15,23,42,0.12)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_var(--p-contrast)]";
                  let estiloCirculo = "border-slate-900";

                  if (respostaAtual) {
                    if (ehCerta) {
                      estiloBtn = "border-[#059669] bg-[#D1FAE5] text-slate-900 shadow-[2px_2px_0px_#059669]";
                      estiloCirculo = "border-[#059669] bg-[#059669] text-white";
                    } else if (errouEsta) {
                      estiloBtn = "border-[#BE123C] bg-[#FFE4E6] text-slate-900 shadow-none";
                      estiloCirculo = "border-[#BE123C] bg-[#BE123C] text-white";
                    } else {
                      estiloBtn = "border-slate-300 bg-white text-slate-600 opacity-65 shadow-none";
                      estiloCirculo = "border-slate-400";
                    }
                  }

                  return (
                    <button
                      key={alt.id}
                      type="button"
                      disabled={Boolean(respostaAtual) || enviando}
                      onClick={() => responderAlternativa(alt.id)}
                      className={cx(
                        "flex min-h-[56px] w-full items-center gap-3.5 rounded-xl border-2 p-3.5 text-left text-sm font-semibold transition",
                        estiloBtn,
                      )}
                    >
                      <span
                        className={cx(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black",
                          estiloCirculo,
                        )}
                        style={
                          !respostaAtual
                            ? { backgroundColor: "var(--p-light)", color: "var(--p-dark)" }
                            : undefined
                        }
                      >
                        {alt.letra}
                      </span>
                      <div className="flex-1 leading-relaxed">{alt.textoNode}</div>
                    </button>
                  );
                })}
              </div>

              {erroEnvio && (
                <div role="alert" className="rounded-xl border-2 border-[#BE123C] bg-[#FFE4E6] px-4 py-2.5 text-xs font-bold text-[#881337]">
                  {erroEnvio}
                </div>
              )}

              {respostaAtual && (
                <div
                  ref={feedbackRef}
                  className="animar-entrada space-y-3 rounded-xl border-2 border-dashed bg-[#FAFAFA] p-4 sm:p-5"
                  style={{ borderColor: "var(--p-dark)" }}
                  aria-live="polite"
                >
                  <div
                    className="flex items-center gap-2 text-sm font-black uppercase"
                    style={{ color: respostaAtual.correta ? "#059669" : "#BE123C" }}
                  >
                    {respostaAtual.correta ? (
                      <>
                        <CheckCircle2 className="h-5 w-5" />
                        Raciocínio Aprovado!
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5" />
                        Ops! Falha Detectada:
                      </>
                    )}
                  </div>

                  <div className="rounded-r-lg border-l-4 border-[#059669] bg-[#D1FAE5] px-3 py-2.5 text-sm font-bold text-[#065F46]">
                    <strong>A Verdade Direta e Certa:</strong> {respostaAtual.alternativaCorretaTexto}
                  </div>

                  {respostaAtual.resolucao && (
                    <p className="text-sm font-semibold leading-relaxed text-slate-900">{respostaAtual.resolucao}</p>
                  )}

                  {respostaAtual.explicacoesAlternativas.some((x) => !x.ehGabarito && x.diagnostico) && (
                    <div className="space-y-2 border-t border-dashed pt-3" style={{ borderColor: "var(--p-light)" }}>
                      <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: "var(--p-dark)" }}>
                        Diagnóstico das Rasteiras e Distratores:
                      </div>
                      {respostaAtual.explicacoesAlternativas
                        .filter((x) => !x.ehGabarito)
                        .map((x) => (
                          <div
                            key={x.id}
                            className="border-l-[3px] border-[#BE123C] pl-2.5 text-xs leading-relaxed text-[#7F1D1D]"
                          >
                            <strong>{x.letra})</strong>{" "}
                            {x.diagnostico ?? "Esta alternativa não corresponde ao que o enunciado pede."}
                          </div>
                        ))}
                    </div>
                  )}

                  {!respostaAtual.correta && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
                      <NotebookPen className="h-3.5 w-3.5 shrink-0" />
                      Salva automaticamente no seu Caderno de Erros (revisão espaçada 1d → 3d → 7d).
                    </div>
                  )}
                </div>
              )}
            </article>
          </div>
        )}

        {/* ============================================================ */}
        {/* RELATÓRIO FINAL (FIXAÇÃO OU EXERCÍCIOS PROPOSTOS)            */}
        {/* ============================================================ */}
        {emResultado && (
          <div className="animar-entrada space-y-5">
            <div className="promover-card-borda space-y-4 p-6 text-center sm:p-7">
              <h2 className="text-lg font-black uppercase tracking-wide text-slate-900">
                {modo === "resultado_fixacao" ? "Relatório · Fixação" : "Relatório · Exercícios Propostos"}
              </h2>
              <div className="text-4xl tracking-widest" aria-label={`${pctFinal >= 80 ? 5 : pctFinal >= 70 ? 3 : 1} estrelas`}>
                {pctFinal >= 80 ? "⭐⭐⭐⭐⭐" : pctFinal >= 70 ? "⭐⭐⭐" : "⭐"}
              </div>
              <div
                className="text-6xl font-black leading-none tabular-nums"
                style={{ color: "var(--p-dark)", textShadow: "3px 3px 0px var(--p-contrast)" }}
              >
                {pctFinal}%
              </div>
              <p className="text-base font-bold text-slate-600">
                Você acertou {totalAcertos} de {totalQuestoes} {totalQuestoes === 1 ? "questão" : "questões"}.
              </p>

              {pctFinal >= 70 ? (
                <div className="rounded-xl border-2 border-[#059669] bg-[#D1FAE5] p-4 text-left text-sm font-semibold text-[#065F46]">
                  {modo === "resultado_fixacao" && questoesPropostos.length > 0 ? (
                    <>
                      <strong>Fixação concluída!</strong> Agora avance para os{" "}
                      <strong>Exercícios Propostos ({questoesPropostos.length} questões)</strong> no nível da prova do SAEB.
                    </>
                  ) : (
                    <>
                      <strong>Excelente desempenho!</strong> Este conteúdo ganhou o <strong>Confere (✓)</strong> na sua
                      Biblioteca e entrou no calendário do seu Mini Simulado Diário de Retenção.
                    </>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border-2 border-[#BE123C] bg-[#FFE4E6] p-4 text-left text-sm font-semibold text-[#881337]">
                  <strong>Domínio em construção!</strong> Revise a aba <strong>Teoria</strong> com atenção antes de
                  tentar novamente — a meta para o Confere (✓) é 70%.
                </div>
              )}

              {totalAcertos < totalQuestoes && (
                <div className="space-y-2.5 pt-2 text-left">
                  <h3 className="text-sm font-black uppercase text-slate-900">Relatório de Falhas e Correções:</h3>
                  {questoes.map((q) => {
                    const r = respostas[q.itemId];
                    if (r?.correta) return null;
                    const altMarcada = r
                      ? q.alternativas.find((a) => a.id === r.alternativaMarcadaId)?.textoCurto
                      : null;
                    return (
                      <div
                        key={q.itemId}
                        className="rounded-xl border-2 border-dashed bg-white p-3.5 text-xs leading-relaxed"
                        style={{ borderColor: "var(--p-dark)" }}
                      >
                        <div className="font-bold text-slate-900">
                          <span style={{ color: "var(--p-dark)" }}>Q{q.ordem}:</span> {q.comandoTextoCurto}
                          {q.comandoTextoCurto.length >= 140 ? "…" : ""}
                        </div>
                        <div className="mt-1.5 font-semibold text-[#BE123C]">
                          {altMarcada ? `Seu erro: ${altMarcada}` : "Questão não respondida"}
                        </div>
                        {r && <div className="mt-0.5 font-bold text-[#059669]">A Verdade: {r.alternativaCorretaTexto}</div>}
                      </div>
                    );
                  })}
                  {totalErros > 0 && (
                    <Link
                      href="/aluno/erros"
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-extrabold text-[#BE123C] underline"
                    >
                      <NotebookPen className="h-3.5 w-3.5" />
                      Ver esses erros no meu Caderno de Erros →
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {modo === "resultado_fixacao" && questoesPropostos.length > 0 ? (
                <button
                  type="button"
                  onClick={() => abrirAbaPratica("propostos")}
                  className="promover-btn-acao flex min-h-[50px] w-full items-center justify-center gap-2 px-5 py-3 text-sm uppercase"
                >
                  Ir para Exercícios Propostos ({questoesPropostos.length} questões)
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  href="/aluno"
                  className="promover-btn-acao flex min-h-[50px] w-full items-center justify-center gap-2 px-5 py-3 text-sm uppercase"
                >
                  Voltar para Hoje
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <div className="grid gap-2.5 sm:grid-cols-2">
                <form action={acaoReiniciarEstudo}>
                  <input type="hidden" name="habilidadeId" value={habilidadeId} />
                  <input type="hidden" name="papel" value={abaPraticaAtiva === "fixacao" ? "FIXACAO" : "PROPOSTO"} />
                  <BotaoSubmit
                    variante="secundario"
                    carregando="Reiniciando..."
                    className="min-h-[46px] w-full border-2 border-slate-900 font-extrabold text-slate-900 shadow-[3px_3px_0px_#0f172a]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {abaPraticaAtiva === "fixacao" ? "Refazer Fixação" : "Refazer Propostos"}
                  </BotaoSubmit>
                </form>

                <form action={acaoIniciarMiniSimulado}>
                  <BotaoSubmit
                    variante="secundario"
                    carregando="Montando..."
                    className="min-h-[46px] w-full border-2 border-slate-900 font-extrabold text-slate-900 shadow-[3px_3px_0px_#0f172a]"
                  >
                    <Sparkles className="h-4 w-4 text-[#7C3AED]" />
                    Mini Simulado (5q)
                  </BotaoSubmit>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rodapé fixo da Prática (estilo quiz-footer do Promover 5.0) */}
      {emPratica && totalQuestoes > 0 && (
        <footer
          className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-slate-900 px-4 py-3"
          style={{
            backgroundColor: "var(--p-bg)",
            paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
          }}
        >
          <div className="mx-auto flex max-w-[660px] items-center justify-between gap-3">
            <button
              type="button"
              disabled={indiceAtual === 0}
              onClick={() => irParaQuestao(indiceAtual - 1)}
              className="min-h-[44px] rounded-xl border-2 border-slate-900 bg-white px-5 py-2 text-xs font-extrabold uppercase text-slate-900 shadow-[2px_2px_0px_#0f172a] transition hover:bg-slate-50 disabled:opacity-45"
            >
              Anterior
            </button>

            <span className="font-mono text-xs font-extrabold text-slate-700 tabular-nums">
              {totalRespondidas}/{totalQuestoes}
            </span>

            {indiceAtual >= totalQuestoes - 1 ? (
              <button
                type="button"
                onClick={finalizarPratica}
                className="min-h-[44px] rounded-xl border-2 border-slate-900 px-5 py-2 text-xs font-extrabold uppercase text-white shadow-[2px_2px_0px_#0f172a] transition hover:brightness-110"
                style={{ backgroundColor: "var(--p-dark)" }}
              >
                {abaPraticaAtiva === "fixacao" ? "Concluir Fixação" : "Finalizar Propostos"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => irParaQuestao(indiceAtual + 1)}
                className="min-h-[44px] rounded-xl border-2 border-slate-900 px-5 py-2 text-xs font-extrabold uppercase text-white shadow-[2px_2px_0px_#0f172a] transition hover:brightness-110"
                style={{ backgroundColor: "var(--p-dark)" }}
              >
                Avançar
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
