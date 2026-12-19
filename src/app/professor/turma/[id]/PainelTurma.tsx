"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckSquare,
  ChevronRight,
  Clock,
  Download,
  Lightbulb,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { BotaoCopiar } from "@/components/BotaoCopiar";
import { CartaoDistribuicao } from "@/components/DistribuicaoPadroes";
import {
  Aviso,
  Cartao,
  classeBotao,
  cx,
  Numero,
  ROTULO_DISCIPLINA,
  ROTULO_ETAPA,
  TEMA_DISCIPLINA,
} from "@/components/ui";
import type { Disciplina, Etapa } from "@/db/schema";
import type { ResumoDistribuicao } from "@/lib/consultas";
import type { HabilidadeDetalhadaTurma, TurmaAtalho } from "@/lib/consultas-professor";
import {
  formatarRoteiroProximaAula,
  pctSeguro,
  selecionarFocoProximaAula,
} from "@/lib/pedagogico-professor";
import { type FiltroAluno, GestaoAlunos, type LinhaAluno } from "./GestaoAlunos";
import { MapaHabilidades } from "./MapaHabilidades";

export type AbaTurma = "resumo" | "habilidades" | "alunos";

const SETE_DIAS_MS = 7 * 86_400_000;

export function PainelTurma({
  turma,
  voltarHref,
  outrasTurmas,
  referenciaAgoraMs,
  totais,
  distLp,
  distMt,
  habilidades,
  totalHabilidadesEtapa,
  totalErrosPendentes,
  errosFrequentes,
  alunos,
  abaInicial,
  filtroAlunoInicial,
  disciplinaInicial,
}: {
  turma: { id: string; nome: string; escolaNome: string; etapa: Etapa; anoLetivo: number };
  voltarHref: string;
  outrasTurmas: TurmaAtalho[];
  referenciaAgoraMs: number;
  totais: { respostas: number; acertos: number; alunosAtivos7d: number };
  distLp: ResumoDistribuicao;
  distMt: ResumoDistribuicao;
  habilidades: HabilidadeDetalhadaTurma[];
  totalHabilidadesEtapa: number;
  totalErrosPendentes: number;
  errosFrequentes: { categoria: string | null; total: number }[];
  alunos: LinhaAluno[];
  abaInicial: AbaTurma;
  filtroAlunoInicial: FiltroAluno;
  disciplinaInicial: Disciplina | "TODAS";
}) {
  const router = useRouter();
  const [aba, setAba] = useState<AbaTurma>(abaInicial);
  const [filtroAluno, setFiltroAluno] = useState<FiltroAluno>(filtroAlunoInicial);
  const [abrirCadastroSinal, setAbrirCadastroSinal] = useState(0);
  const [habDestaque, setHabDestaque] = useState<string | null>(null);

  const tabResumoRef = useRef<HTMLButtonElement>(null);
  const tabHabsRef = useRef<HTMLButtonElement>(null);
  const tabAlunosRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();

  const ativosTotal = useMemo(() => alunos.filter((a) => a.ativo).length, [alunos]);
  const focoProximaAula = useMemo(() => selecionarFocoProximaAula(habilidades, 3), [habilidades]);
  const roteiroTexto = useMemo(
    () => formatarRoteiroProximaAula(turma.nome, ROTULO_ETAPA[turma.etapa], focoProximaAula),
    [turma.nome, turma.etapa, focoProximaAula],
  );

  const { qtdAtencao, qtdInativos7d } = useMemo(() => {
    const limite7d = referenciaAgoraMs - SETE_DIAS_MS;
    let atencao = 0;
    let inativos = 0;
    for (const a of alunos) {
      if (
        a.lp?.padrao === "INSUFICIENTE" ||
        a.lp?.padrao === "BASICO" ||
        a.mt?.padrao === "INSUFICIENTE" ||
        a.mt?.padrao === "BASICO"
      ) {
        atencao++;
      }
      if (a.ativo && (!a.ultimoAcessoEm || new Date(a.ultimoAcessoEm).getTime() < limite7d)) {
        inativos++;
      }
    }
    return { qtdAtencao: atencao, qtdInativos7d: inativos };
  }, [alunos, referenciaAgoraMs]);

  const maxErroFreq = errosFrequentes[0]?.total ?? 1;

  function sincronizarUrl(novaAba: AbaTurma, novoFiltro?: FiltroAluno) {
    const params = new URLSearchParams();
    if (novaAba !== "resumo") params.set("aba", novaAba);
    if (novaAba === "alunos" && novoFiltro && novoFiltro !== "TODOS") params.set("filtro", novoFiltro);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/professor/turma/${turma.id}?${qs}` : `/professor/turma/${turma.id}`);
  }

  function selecionarAba(novaAba: AbaTurma, novoFiltro?: FiltroAluno) {
    setAba(novaAba);
    if (novoFiltro) setFiltroAluno(novoFiltro);
    sincronizarUrl(novaAba, novoFiltro);
  }

  function abrirCadastroAlunos() {
    selecionarAba("alunos", "TODOS");
    setAbrirCadastroSinal((n) => n + 1);
  }

  function abrirHabilidadeNoMapa(habilidadeId: string) {
    setHabDestaque(habilidadeId);
    selecionarAba("habilidades");
  }

  function onKeyDownTab(e: React.KeyboardEvent<HTMLButtonElement>, indiceAtual: number) {
    const ordem: AbaTurma[] = ["resumo", "habilidades", "alunos"];
    const refs = [tabResumoRef, tabHabsRef, tabAlunosRef];
    let prox = indiceAtual;
    if (e.key === "ArrowRight") prox = (indiceAtual + 1) % ordem.length;
    else if (e.key === "ArrowLeft") prox = (indiceAtual - 1 + ordem.length) % ordem.length;
    else if (e.key === "Home") prox = 0;
    else if (e.key === "End") prox = ordem.length - 1;
    else return;

    e.preventDefault();
    selecionarAba(ordem[prox]);
    refs[prox].current?.focus();
  }

  const abasConfig: {
    id: AbaTurma;
    rotulo: string;
    rotuloCurto: string;
    badge?: number;
    ref: React.RefObject<HTMLButtonElement | null>;
  }[] = [
    { id: "resumo", rotulo: "Resumo e próxima aula", rotuloCurto: "Resumo", ref: tabResumoRef },
    { id: "habilidades", rotulo: "Mapa de habilidades", rotuloCurto: "Habilidades", badge: habilidades.length, ref: tabHabsRef },
    { id: "alunos", rotulo: "Alunos e senhas", rotuloCurto: "Alunos", badge: alunos.length, ref: tabAlunosRef },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho contextual + breadcrumb + troca rápida de turma */}
      <div className="nao-imprimir space-y-4">
        <nav aria-label="Caminho de navegação" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link href={voltarHref} className="font-semibold text-teal-700 hover:underline">
            {voltarHref === "/professor" ? "Minhas turmas" : "Painel da rede"}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span className="truncate font-medium text-slate-700">{turma.nome}</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-[1.7rem]">
                {turma.nome}
              </h1>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800 ring-1 ring-inset ring-teal-200">
                {ROTULO_ETAPA[turma.etapa]}
              </span>
              {outrasTurmas.length > 1 && (
                <label className="inline-flex items-center">
                  <span className="sr-only">Trocar de turma</span>
                  <select
                    value={turma.id}
                    onChange={(e) => router.push(`/professor/turma/${e.target.value}`)}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold leading-normal text-slate-700 outline-none hover:border-slate-300 focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-100"
                  >
                    {outrasTurmas.map((ot) => (
                      <option key={ot.id} value={ot.id}>
                        {ot.nome} · {ROTULO_ETAPA[ot.etapa]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <p className="text-sm text-slate-500">
              {turma.escolaNome} · Ano letivo {turma.anoLetivo}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={abrirCadastroAlunos} className={classeBotao("primario")}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Cadastrar alunos
            </button>
            <a href={`/api/relatorio/turma/${turma.id}`} className={classeBotao("secundario")}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Exportar CSV
            </a>
          </div>
        </div>

        {/* 4 indicadores-chave enxutos (2x2 no celular para ver abas sem rolar demais) */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
          <Numero
            rotulo="Alunos ativos"
            valor={ativosTotal}
            dica={`${alunos.length} cadastrados${qtdInativos7d > 0 ? ` · ${qtdInativos7d} sem acesso 7d` : ""}`}
            icone={<Users className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-teal-50 text-teal-700"
          />
          <Numero
            rotulo="Praticaram (7 dias)"
            valor={`${totais.alunosAtivos7d}/${ativosTotal}`}
            dica={`${pctSeguro(totais.alunosAtivos7d, ativosTotal)}% de engajamento semanal`}
            icone={<Activity className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-emerald-50 text-emerald-700"
          />
          <Numero
            rotulo="Acerto médio"
            valor={totais.respostas ? `${pctSeguro(totais.acertos, totais.respostas)}%` : "—"}
            dica={`${totais.respostas} questões respondidas`}
            icone={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-sky-50 text-sky-700"
          />
          <Numero
            rotulo="Erros em revisão"
            valor={totalErrosPendentes}
            dica={`${habilidades.length}/${totalHabilidadesEtapa} descritores praticados`}
            icone={<CheckSquare className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-amber-50 text-amber-700"
          />
        </div>

        {/* Navegação em 3 abas (linha única com scroll horizontal suave e indicador visual de borda) */}
        <div className="border-b border-slate-200">
          <div
            role="tablist"
            aria-label="Seções do painel da turma"
            className="sem-barra-rolagem -mb-px flex gap-1 overflow-x-auto"
          >
            {abasConfig.map((item, idx) => {
              const selecionada = aba === item.id;
              return (
                <button
                  key={item.id}
                  ref={item.ref}
                  id={`${baseId}-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selecionada}
                  tabIndex={selecionada ? 0 : -1}
                  onClick={() => selecionarAba(item.id)}
                  onKeyDown={(e) => onKeyDownTab(e, idx)}
                  className={cx(
                    "relative flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm",
                    selecionada ? "text-teal-800" : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  <span className="sm:hidden">{item.rotuloCurto}</span>
                  <span className="hidden sm:inline">{item.rotulo}</span>
                  {item.badge !== undefined && (
                    <span
                      className={cx(
                        "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                        selecionada ? "bg-teal-100 text-teal-900" : "bg-slate-100 text-slate-600",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  {selecionada && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 border-b-[3px] border-teal-700"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ABA 1: Resumo e Próxima Aula */}
      <div
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-resumo`}
        hidden={aba !== "resumo"}
        className="nao-imprimir"
      >
        {aba === "resumo" && (
          <div className="space-y-6">
            {/* Foco sugerido para a próxima aula */}
            {focoProximaAula.length > 0 ? (
              <section className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50/80 via-white to-white p-5 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800"
                      aria-hidden="true"
                    >
                      <Lightbulb className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">Foco sugerido para a próxima aula</h2>
                      <p className="text-xs text-slate-600">
                        Priorizado por evidência real na turma (mais alunos e respostas antes de erros isolados).
                      </p>
                    </div>
                  </div>
                  <BotaoCopiar
                    texto={roteiroTexto}
                    rotulo="Copiar roteiro da aula"
                    rotuloCopiado="Roteiro copiado"
                  />
                </div>

                <div className="grid gap-3.5 lg:grid-cols-3">
                  {focoProximaAula.map((item) => {
                    const h = item.habilidade;
                    const tema = TEMA_DISCIPLINA[h.disciplina];
                    return (
                      <div
                        key={h.habilidadeId}
                        className="flex flex-col justify-between gap-3.5 rounded-2xl border border-amber-200/80 bg-white p-4 shadow-2xs"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cx("rounded-lg px-2 py-0.5 font-mono text-xs font-bold", tema.selobg)}
                                translate="no"
                              >
                                {h.codigo}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                {ROTULO_DISCIPLINA[h.disciplina]}
                              </span>
                            </div>
                            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800 tabular-nums">
                              {item.pctAcerto}% ({h.acertos}/{h.total})
                            </span>
                          </div>

                          <p className="text-sm font-semibold leading-snug text-slate-900">{h.descricao}</p>

                          <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600 tabular-nums">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5">
                              {h.alunos} {h.alunos === 1 ? "aluno praticou" : "alunos praticaram"}
                            </span>
                            {h.alunosComErroPendente.length > 0 && (
                              <span className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-800">
                                {h.alunosComErroPendente.length} com erro ativo
                              </span>
                            )}
                            {item.amostraPequena && (
                              <span className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                                Amostra inicial
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          {h.estrategiaDidatica && (
                            <div className="rounded-xl bg-emerald-50/85 p-3 text-xs leading-relaxed text-emerald-950">
                              <strong className="text-emerald-800">Em sala:</strong> {h.estrategiaDidatica}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => abrirHabilidadeNoMapa(h.habilidadeId)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
                          >
                            Ver dossiê completo e alunos
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : (
              <Cartao className="flex flex-wrap items-center justify-between gap-3 border-emerald-200 bg-emerald-50/50 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700" aria-hidden="true">
                    <BookOpenCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-extrabold text-emerald-950">
                      {totais.respostas > 0
                        ? "Todos os descritores praticados estão acima de 65%"
                        : "Aguardando as primeiras respostas da turma"}
                    </h2>
                    <p className="text-xs text-emerald-800">
                      {totais.respostas > 0
                        ? "Explore o Mapa de Habilidades para avançar para novos descritores da matriz SAEB."
                        : "Compartilhe os cartões de acesso na aba Alunos e senhas para iniciar o diagnóstico."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selecionarAba(totais.respostas > 0 ? "habilidades" : "alunos")}
                  className={classeBotao("secundario", "min-h-[36px] px-3 py-1.5 text-xs")}
                >
                  {totais.respostas > 0 ? "Ver mapa de habilidades" : "Ir para alunos e senhas"}
                </button>
              </Cartao>
            )}

            {/* Faixa de acompanhamento rápido de alunos */}
            {(qtdAtencao > 0 || qtdInativos7d > 0) && (
              <Cartao className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <Sparkles className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <span>Acompanhamento rápido de estudantes:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {qtdAtencao > 0 && (
                    <button
                      type="button"
                      onClick={() => selecionarAba("alunos", "ATENCAO")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100"
                    >
                      <Users className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      Ver {qtdAtencao} em Insuficiente/Básico
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {qtdInativos7d > 0 && (
                    <button
                      type="button"
                      onClick={() => selecionarAba("alunos", "INATIVOS_7D")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100"
                    >
                      <Clock className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
                      Ver {qtdInativos7d} sem acesso há 7d
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </Cartao>
            )}

            {/* Distribuição na escala SAEB */}
            <div className="grid gap-5 md:grid-cols-2">
              <CartaoDistribuicao disciplina="LINGUA_PORTUGUESA" resumo={distLp} />
              <CartaoDistribuicao disciplina="MATEMATICA" resumo={distMt} />
            </div>

            {/* Erros mais frequentes (com barra proporcional) */}
            {errosFrequentes.length > 0 && (
              <Cartao>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <h2 className="text-base font-extrabold text-slate-900">Padrões de erro mais frequentes na turma</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Categorias diagnósticas dos distratores mais marcados pelos alunos — útil para corrigir equívocos coletivos na lousa.
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {errosFrequentes.map((e) => {
                    const largura = Math.max(12, Math.round((e.total / maxErroFreq) * 100));
                    return (
                      <div
                        key={e.categoria ?? "outro"}
                        className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-800">{e.categoria}</span>
                          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900 tabular-nums">
                            {e.total} {e.total === 1 ? "ocorrência" : "ocorrências"}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70" aria-hidden="true">
                          <div className="h-full rounded-full bg-amber-500" style={{ width: `${largura}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Cartao>
            )}
          </div>
        )}
      </div>

      {/* ABA 2: Mapa de Habilidades (mantida montada para preservar busca/filtros) */}
      <div
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-habilidades`}
        hidden={aba !== "habilidades"}
        className="nao-imprimir"
      >
        <MapaHabilidades
          habilidades={habilidades}
          totalHabilidadesEtapa={totalHabilidadesEtapa}
          disciplinaInicial={disciplinaInicial}
          habilidadeDestaque={habDestaque}
        />
      </div>

      {/* ABA 3: Alunos e Senhas (mantida montada para preservar cartões gerados e rascunhos) */}
      <div role="tabpanel" aria-labelledby={`${baseId}-tab-alunos`} hidden={aba !== "alunos"}>
        <GestaoAlunos
          turmaId={turma.id}
          turmaNome={turma.nome}
          escolaNome={turma.escolaNome}
          etapa={turma.etapa}
          alunos={alunos}
          referenciaAgoraMs={referenciaAgoraMs}
          filtroInicial={filtroAluno}
          abrirCadastroSinal={abrirCadastroSinal}
        />
      </div>

      <div className="nao-imprimir">
        <Aviso>
          Proficiências na escala SAEB são estimativas pedagógicas calculadas a partir dos itens praticados na plataforma.
        </Aviso>
      </div>
    </div>
  );
}
