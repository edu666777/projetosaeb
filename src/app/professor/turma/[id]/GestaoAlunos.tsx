"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Eye,
  KeyRound,
  Printer,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import { useActionState, useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import { BotaoCopiar } from "@/components/BotaoCopiar";
import {
  Aviso,
  BarraAcerto,
  Campo,
  Cartao,
  classeBotao,
  classeInput,
  cx,
  dataRelativa,
  ReguaSaeb,
  ROTULO_DISCIPLINA,
  SeloPadrao,
  TEMA_DISCIPLINA,
} from "@/components/ui";
import type { Etapa, Padrao } from "@/db/schema";
import type { FraquezaAluno } from "@/lib/consultas-professor";
import { MIN_RESPOSTAS_ESTIMATIVA } from "@/lib/constantes-saeb";
import { formatarCredenciaisTexto, normalizarListaNomes } from "@/lib/pedagogico-professor";
import { acaoAlternarAtivoAluno, acaoCriarAlunos, acaoRedefinirSenhaAluno, type CredencialGerada } from "./actions";

export type LinhaAluno = {
  id: string;
  nome: string;
  login: string;
  ativo: boolean;
  ultimoAcessoEm: string | null;
  total: number;
  acertos: number;
  pct: number;
  concluidas: number;
  errosPendentes: number;
  lp: { theta: number; padrao?: Padrao } | null;
  mt: { theta: number; padrao?: Padrao } | null;
  fraquezas: FraquezaAluno[];
};

export type FiltroAluno = "TODOS" | "ATENCAO" | "INATIVOS_7D" | "SEM_RESPOSTA";
type ColunaOrdenacao = "nome" | "acesso" | "acerto" | "lp" | "mt" | "erros";

const SETE_DIAS_MS = 7 * 86_400_000;
const COLLATOR = new Intl.Collator("pt-BR", { numeric: true, sensitivity: "base" });

const ROTULO_COLUNA: Record<ColunaOrdenacao, string> = {
  nome: "Aluno",
  acesso: "Último acesso",
  acerto: "Acerto geral",
  lp: "Português",
  mt: "Matemática",
  erros: "Caderno de erros",
};

type AcaoConfirmacao =
  | { tipo: "RESET_SENHA"; aluno: LinhaAluno }
  | { tipo: "DESATIVAR"; aluno: LinhaAluno };

function alunoEmAtencao(a: LinhaAluno) {
  const lpBaixo = a.lp?.padrao === "INSUFICIENTE" || a.lp?.padrao === "BASICO";
  const mtBaixo = a.mt?.padrao === "INSUFICIENTE" || a.mt?.padrao === "BASICO";
  return lpBaixo || mtBaixo;
}

function alunoInativo7d(a: LinhaAluno, limite7d: number) {
  if (!a.ativo) return false;
  if (!a.ultimoAcessoEm) return true;
  return new Date(a.ultimoAcessoEm).getTime() < limite7d;
}

export function GestaoAlunos({
  turmaId,
  turmaNome,
  escolaNome,
  etapa,
  alunos,
  referenciaAgoraMs,
  filtroInicial = "TODOS",
  abrirCadastroSinal = 0,
}: {
  turmaId: string;
  turmaNome: string;
  escolaNome: string;
  etapa: Etapa;
  alunos: LinhaAluno[];
  referenciaAgoraMs: number;
  filtroInicial?: FiltroAluno;
  abrirCadastroSinal?: number;
}) {
  const [estadoLote, acaoLote, enviandoLote] = useActionState(acaoCriarAlunos, {});
  const [credenciaisAtivas, setCredenciaisAtivas] = useState<CredencialGerada[] | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [avisoOk, setAvisoOk] = useState<string | null>(null);
  const [mostrarForm, setMostrarForm] = useState(abrirCadastroSinal > 0);
  const [textoNomes, setTextoNomes] = useState("");
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroAluno>(filtroInicial);
  const [sortCol, setSortCol] = useState<ColunaOrdenacao>("nome");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [statusOrdenacao, setStatusOrdenacao] = useState("");
  const [confirmacao, setConfirmacao] = useState<AcaoConfirmacao | null>(null);
  const [alunoDetalhe, setAlunoDetalhe] = useState<LinhaAluno | null>(null);
  const [pendente, startTransition] = useTransition();

  const dialogConfirmRef = useRef<HTMLDialogElement>(null);
  const dialogDetalheRef = useRef<HTMLDialogElement>(null);
  const pointerForaConfirmRef = useRef(false);
  const pointerForaDetalheRef = useRef(false);
  const formCadastroRef = useRef<HTMLTextAreaElement>(null);
  const captionId = useId();
  const confirmTitleId = useId();
  const detalheTitleId = useId();

  useEffect(() => {
    setFiltro(filtroInicial);
  }, [filtroInicial]);

  useEffect(() => {
    if (abrirCadastroSinal > 0) {
      setMostrarForm(true);
      requestAnimationFrame(() => formCadastroRef.current?.focus());
    }
  }, [abrirCadastroSinal]);

  useEffect(() => {
    if (estadoLote.criadas?.length) {
      setCredenciaisAtivas(estadoLote.criadas);
      setTextoNomes("");
      setErroAcao(null);
      setAvisoOk(
        `${estadoLote.criadas.length} ${estadoLote.criadas.length === 1 ? "aluno cadastrado" : "alunos cadastrados"} com sucesso. Imprima ou copie os cartões de acesso abaixo.`,
      );
    }
  }, [estadoLote.criadas]);

  // Abre/fecha <dialog> nativo de confirmação
  useEffect(() => {
    const dlg = dialogConfirmRef.current;
    if (!dlg) return;
    if (confirmacao) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [confirmacao]);

  // Abre/fecha <dialog> nativo de perfil do aluno
  useEffect(() => {
    const dlg = dialogDetalheRef.current;
    if (!dlg) return;
    if (alunoDetalhe) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [alunoDetalhe]);

  // Sincroniza alunoDetalhe após revalidação (ex.: alternou ativo)
  const alunoDetalheAtual = useMemo(
    () => (alunoDetalhe ? alunos.find((a) => a.id === alunoDetalhe.id) ?? alunoDetalhe : null),
    [alunoDetalhe, alunos],
  );

  const nomesDetectados = useMemo(() => normalizarListaNomes(textoNomes), [textoNomes]);

  const credenciaisParaImprimir = credenciaisAtivas?.length ? credenciaisAtivas : null;

  const contagensFiltro = useMemo(() => {
    const limite7d = referenciaAgoraMs - SETE_DIAS_MS;
    let atencao = 0;
    let inativos7d = 0;
    let semResposta = 0;
    for (const a of alunos) {
      if (alunoEmAtencao(a)) atencao++;
      if (alunoInativo7d(a, limite7d)) inativos7d++;
      if (a.total === 0) semResposta++;
    }
    return { todos: alunos.length, atencao, inativos7d, semResposta };
  }, [alunos, referenciaAgoraMs]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const limite7d = referenciaAgoraMs - SETE_DIAS_MS;
    const base = alunos.filter((a) => {
      if (q && !a.nome.toLowerCase().includes(q) && !a.login.toLowerCase().includes(q)) return false;
      if (filtro === "SEM_RESPOSTA") return a.total === 0;
      if (filtro === "INATIVOS_7D") return alunoInativo7d(a, limite7d);
      if (filtro === "ATENCAO") return alunoEmAtencao(a);
      return true;
    });

    const fator = sortDir === "asc" ? 1 : -1;
    const copia = [...base];
    copia.sort((a, b) => {
      if (sortCol === "nome") return fator * COLLATOR.compare(a.nome, b.nome);
      if (sortCol === "acesso") {
        const ta = a.ultimoAcessoEm ? new Date(a.ultimoAcessoEm).getTime() : 0;
        const tb = b.ultimoAcessoEm ? new Date(b.ultimoAcessoEm).getTime() : 0;
        return fator * (ta - tb);
      }
      if (sortCol === "acerto") {
        const va = a.total > 0 ? a.pct : -1;
        const vb = b.total > 0 ? b.pct : -1;
        return fator * (va - vb);
      }
      if (sortCol === "lp") {
        return fator * ((a.lp?.theta ?? -1) - (b.lp?.theta ?? -1));
      }
      if (sortCol === "mt") {
        return fator * ((a.mt?.theta ?? -1) - (b.mt?.theta ?? -1));
      }
      return fator * (a.errosPendentes - b.errosPendentes);
    });
    return copia;
  }, [alunos, busca, filtro, sortCol, sortDir, referenciaAgoraMs]);

  function ordenarPor(col: ColunaOrdenacao) {
    const novaDir: "asc" | "desc" = sortCol === col && sortDir === "asc" ? "desc" : "asc";
    setSortCol(col);
    setSortDir(novaDir);
    setStatusOrdenacao(
      `Tabela ordenada por ${ROTULO_COLUNA[col]}, ordem ${novaDir === "asc" ? "crescente" : "decrescente"}, ${filtrados.length} ${filtrados.length === 1 ? "aluno" : "alunos"}.`,
    );
  }

  function executarConfirmacao() {
    if (!confirmacao) return;
    const alvo = confirmacao;
    setConfirmacao(null);
    setErroAcao(null);
    setAvisoOk(null);

    if (alvo.tipo === "RESET_SENHA") {
      startTransition(async () => {
        try {
          const r = await acaoRedefinirSenhaAluno(turmaId, alvo.aluno.id);
          if (r.erro) {
            setErroAcao(r.erro);
          } else if (r.credencial) {
            setCredenciaisAtivas([r.credencial]);
            setAvisoOk(`Nova senha gerada para ${r.credencial.nome}. Copie ou imprima o cartão abaixo.`);
          }
        } catch {
          setErroAcao("Não foi possível redefinir a senha agora. Tente novamente.");
        }
      });
    } else {
      startTransition(async () => {
        try {
          const r = await acaoAlternarAtivoAluno(turmaId, alvo.aluno.id, false);
          if (r?.erro) {
            setErroAcao(r.erro);
          } else {
            setAvisoOk(`Acesso de ${alvo.aluno.nome} desativado.`);
          }
        } catch {
          setErroAcao("Não foi possível desativar o aluno agora. Tente novamente.");
        }
      });
    }
  }

  function reativarAluno(aluno: LinhaAluno) {
    setErroAcao(null);
    setAvisoOk(null);
    startTransition(async () => {
      try {
        const r = await acaoAlternarAtivoAluno(turmaId, aluno.id, true);
        if (r?.erro) {
          setErroAcao(r.erro);
        } else {
          setAvisoOk(`Acesso de ${aluno.nome} reativado.`);
        }
      } catch {
        setErroAcao("Não foi possível reativar o aluno agora. Tente novamente.");
      }
    });
  }

  function pontoForaDialog(e: React.PointerEvent<HTMLDialogElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
  }

  function IconeOrdenacao({ col }: { col: ColunaOrdenacao }) {
    if (sortCol !== col) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
    );
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho da seção */}
      <div className="nao-imprimir flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Alunos e acessos ({alunos.length})</h2>
          <p className="text-xs text-slate-500">
            Acompanhe desempenho individual, cadastre turmas inteiras colando a chamada e gere senhas fáceis de digitar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMostrarForm((v) => !v)}
          className={classeBotao(mostrarForm ? "secundario" : "primario")}
        >
          {mostrarForm ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              Fechar cadastro
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Cadastrar alunos
            </>
          )}
        </button>
      </div>

      {/* Formulário em lote com contagem viva e limpeza automática */}
      {mostrarForm && (
        <Cartao className="nao-imprimir border-teal-200/80 bg-teal-50/30">
          <form action={acaoLote} className="space-y-3">
            <input type="hidden" name="turmaId" value={turmaId} />
            <Campo rotulo="Cole os nomes dos alunos (um por linha — numeração da chamada é limpa automaticamente)">
              <textarea
                ref={formCadastroRef}
                name="nomes"
                rows={5}
                value={textoNomes}
                onChange={(e) => setTextoNomes(e.target.value)}
                placeholder={"1. Ana Beatriz Silva\n2. Carlos Eduardo Oliveira\n3. Maria Clara Santos"}
                className={classeInput}
                required
              />
            </Campo>

            {nomesDetectados.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-xs">
                <span className="font-semibold text-teal-900 tabular-nums">
                  {nomesDetectados.length}{" "}
                  {nomesDetectados.length === 1 ? "aluno detectado" : "alunos detectados"}
                  {nomesDetectados.length > 100 && " (máximo 100 por vez)"}
                </span>
                <span className="truncate text-slate-500">
                  Prévia: {nomesDetectados.slice(0, 3).join(", ")}
                  {nomesDetectados.length > 3 ? ` e mais ${nomesDetectados.length - 3}…` : ""}
                </span>
              </div>
            )}

            {estadoLote.erro && (
              <div role="alert">
                <Aviso tipo="erro">{estadoLote.erro}</Aviso>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                Cada aluno recebe um login único e uma senha fácil (ex.: <code translate="no">gato4271</code>).
              </span>
              <button
                type="submit"
                disabled={enviandoLote || nomesDetectados.length === 0 || nomesDetectados.length > 100}
                className={classeBotao("primario")}
              >
                {enviandoLote
                  ? "Gerando acessos…"
                  : nomesDetectados.length > 0
                    ? `Cadastrar ${nomesDetectados.length} ${nomesDetectados.length === 1 ? "aluno" : "alunos"} e gerar senhas`
                    : "Cadastrar e gerar senhas"}
              </button>
            </div>
          </form>
        </Cartao>
      )}

      {/* Feedbacks acessíveis */}
      {erroAcao && (
        <div role="alert">
          <Aviso tipo="erro">{erroAcao}</Aviso>
        </div>
      )}
      {avisoOk && (
        <div role="status" aria-live="polite" className="nao-imprimir">
          <Aviso tipo="ok">
            <div className="flex items-center justify-between gap-2">
              <span>{avisoOk}</span>
              <button
                type="button"
                onClick={() => setAvisoOk(null)}
                aria-label="Fechar aviso"
                className="rounded-md p-1 text-emerald-800 hover:bg-emerald-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </Aviso>
        </div>
      )}

      {/* Cartões de acesso gerados (impressão + cópia em 1 clique) */}
      {credenciaisParaImprimir && (
        <Cartao className="border-emerald-300 bg-emerald-50/60">
          <div className="nao-imprimir mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-emerald-950">
                Cartões de acesso gerados ({credenciaisParaImprimir.length})
              </div>
              <p className="text-xs text-emerald-800">
                Por segurança, as senhas aparecem apenas agora. Imprima ou copie antes de sair da página.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <BotaoCopiar
                texto={formatarCredenciaisTexto(turmaNome, escolaNome, credenciaisParaImprimir)}
                rotulo="Copiar todos"
                rotuloCopiado="Lista copiada"
              />
              <button type="button" onClick={() => window.print()} className={classeBotao("primario", "min-h-[38px] px-3 py-1.5 text-xs")}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Imprimir cartões
              </button>
              <button
                type="button"
                onClick={() => setCredenciaisAtivas(null)}
                className={classeBotao("secundario", "min-h-[38px] px-3 py-1.5 text-xs")}
              >
                Fechar
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {credenciaisParaImprimir.map((c) => (
              <div key={c.login} className="cartao-impressao rounded-xl border border-dashed border-slate-400 bg-white p-3.5 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-teal-700">Rumo ao SAEB</div>
                    <div className="truncate font-bold text-slate-900">{c.nome}</div>
                    <div className="truncate text-xs text-slate-500">
                      {turmaNome} · {escolaNome}
                    </div>
                  </div>
                  <div className="nao-imprimir shrink-0">
                    <BotaoCopiar
                      compacto
                      texto={`${c.nome} — Usuário: ${c.login} | Senha: ${c.senha}`}
                      ariaLabel={`Copiar usuário e senha de ${c.nome}`}
                      rotuloCopiado="Copiado"
                    />
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2 text-xs">
                  <div>
                    <div className="text-slate-500">Usuário</div>
                    <div className="font-mono font-bold text-slate-900" translate="no">
                      {c.login}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Senha</div>
                    <div className="font-mono font-bold text-slate-900" translate="no">
                      {c.senha}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Cartao>
      )}

      {/* Barra de busca, filtros com contadores e ordenação mobile */}
      {alunos.length > 0 && (
        <div className="nao-imprimir space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                name="busca-aluno"
                autoComplete="off"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar aluno por nome ou usuário…"
                aria-label="Filtrar aluno por nome ou usuário"
                className={cx(classeInput, "pl-10")}
              />
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar alunos por situação">
              {(
                [
                  ["TODOS", `Todos (${contagensFiltro.todos})`],
                  ["ATENCAO", `Insuf./Básico (${contagensFiltro.atencao})`],
                  ["INATIVOS_7D", `Sem acesso 7d (${contagensFiltro.inativos7d})`],
                  ["SEM_RESPOSTA", `Sem respostas (${contagensFiltro.semResposta})`],
                ] as const
              ).map(([k, rotulo]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFiltro(k)}
                  aria-pressed={filtro === k}
                  className={cx(
                    "min-h-[36px] rounded-xl border px-3 text-xs font-semibold tabular-nums transition-colors",
                    filtro === k
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {rotulo}
                </button>
              ))}
            </div>
          </div>

          {/* Controle de ordenação compacto para celular */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500 md:hidden">
            <span className="tabular-nums">
              {filtrados.length} {filtrados.length === 1 ? "aluno" : "alunos"}
            </span>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <span>Ordenar:</span>
              <select
                value={`${sortCol}:${sortDir}`}
                onChange={(e) => {
                  const [c, d] = e.target.value.split(":") as [ColunaOrdenacao, "asc" | "desc"];
                  setSortCol(c);
                  setSortDir(d);
                }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold leading-normal text-slate-800"
              >
                <option value="nome:asc">Nome (A–Z)</option>
                <option value="acerto:asc">Menor acerto</option>
                <option value="acerto:desc">Maior acerto</option>
                <option value="erros:desc">Mais erros ativos</option>
                <option value="acesso:desc">Acesso mais recente</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Lista de alunos (mobile cards + desktop sortable table) */}
      {alunos.length === 0 ? (
        <Cartao className="nao-imprimir p-8 text-center text-sm text-slate-500">
          Nenhum aluno cadastrado nesta turma ainda. Clique em <strong>Cadastrar alunos</strong> para gerar os acessos da chamada.
        </Cartao>
      ) : filtrados.length === 0 ? (
        <Cartao className="nao-imprimir p-8 text-center text-sm text-slate-500">
          Nenhum aluno corresponde aos filtros aplicados.{" "}
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setFiltro("TODOS");
            }}
            className="font-semibold text-teal-700 underline-offset-2 hover:underline"
          >
            Mostrar todos
          </button>
        </Cartao>
      ) : (
        <>
          {/* Cartões responsivos no celular */}
          <div className="nao-imprimir space-y-3 md:hidden">
            {filtrados.map((a) => (
              <Cartao key={a.id} className={cx("space-y-3 p-4", !a.ativo && "opacity-70")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setAlunoDetalhe(a)}
                      className="text-left font-bold text-slate-900 underline-offset-2 hover:text-teal-700 hover:underline"
                    >
                      {a.nome}
                    </button>
                    <div className="font-mono text-xs text-slate-500" translate="no">
                      {a.login} {!a.ativo && "· inativo"}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">{dataRelativa(a.ultimoAcessoEm)}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <div className="text-slate-500">Português (est.)</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {a.lp ? (
                        <>
                          <strong className="tabular-nums text-slate-900">{Math.round(a.lp.theta)}</strong>
                          {a.lp.padrao && <SeloPadrao padrao={a.lp.padrao} />}
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <div className="text-slate-500">Matemática (est.)</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {a.mt ? (
                        <>
                          <strong className="tabular-nums text-slate-900">{Math.round(a.mt.theta)}</strong>
                          {a.mt.padrao && <SeloPadrao padrao={a.mt.padrao} />}
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  {a.total > 0 ? (
                    <BarraAcerto pct={a.pct} total={a.total} />
                  ) : (
                    <span className="text-slate-400">Sem respostas</span>
                  )}
                  <span className="ml-auto inline-flex items-center gap-2 tabular-nums">
                    <span className="text-emerald-700 font-semibold">{a.concluidas} ✓</span>
                    {a.errosPendentes > 0 && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                        {a.errosPendentes} erros
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setAlunoDetalhe(a)}
                    className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-teal-700 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Ver diagnóstico
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={pendente}
                      onClick={() => setConfirmacao({ tipo: "RESET_SENHA", aluno: a })}
                      className="min-h-[36px] font-semibold text-slate-700 hover:text-teal-700 hover:underline disabled:opacity-50"
                    >
                      Nova senha
                    </button>
                    <button
                      type="button"
                      disabled={pendente}
                      onClick={() =>
                        a.ativo ? setConfirmacao({ tipo: "DESATIVAR", aluno: a }) : reativarAluno(a)
                      }
                      className="min-h-[36px] text-slate-500 hover:text-slate-900 hover:underline disabled:opacity-50"
                    >
                      {a.ativo ? "Desativar" : "Reativar"}
                    </button>
                  </div>
                </div>
              </Cartao>
            ))}
          </div>

          {/* Tabela ordenável acessível em desktop */}
          <Cartao className="nao-imprimir hidden p-0 md:block">
            <div
              role="region"
              aria-labelledby={captionId}
              tabIndex={0}
              className="overflow-x-auto rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <table className="w-full text-left text-sm">
                <caption id={captionId} className="sr-only">
                  Lista de alunos da turma {turmaNome} com engajamento, aproveitamento e proficiência estimada
                </caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th
                      scope="col"
                      aria-sort={sortCol === "nome" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                      className="p-0"
                    >
                      <button
                        type="button"
                        aria-description="Ordenável"
                        onClick={() => ordenarPor("nome")}
                        className="flex min-h-[42px] w-full items-center gap-1.5 px-3.5 py-2.5 text-left hover:bg-slate-100/80"
                      >
                        <span>Aluno</span>
                        <IconeOrdenacao col="nome" />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "acesso" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                      className="p-0"
                    >
                      <button
                        type="button"
                        aria-description="Ordenável"
                        onClick={() => ordenarPor("acesso")}
                        className="flex min-h-[42px] w-full items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 text-left hover:bg-slate-100/80"
                      >
                        <span>Acesso</span>
                        <IconeOrdenacao col="acesso" />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "acerto" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                      className="p-0"
                    >
                      <button
                        type="button"
                        aria-description="Ordenável"
                        onClick={() => ordenarPor("acerto")}
                        className="flex min-h-[42px] w-full items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 text-left hover:bg-slate-100/80"
                      >
                        <span>Acerto geral</span>
                        <IconeOrdenacao col="acerto" />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "lp" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                      className="p-0"
                    >
                      <button
                        type="button"
                        aria-description="Ordenável"
                        onClick={() => ordenarPor("lp")}
                        className="flex min-h-[42px] w-full items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 text-left hover:bg-slate-100/80"
                      >
                        <span>Português</span>
                        <IconeOrdenacao col="lp" />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "mt" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                      className="p-0"
                    >
                      <button
                        type="button"
                        aria-description="Ordenável"
                        onClick={() => ordenarPor("mt")}
                        className="flex min-h-[42px] w-full items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 text-left hover:bg-slate-100/80"
                      >
                        <span>Matemática</span>
                        <IconeOrdenacao col="mt" />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "erros" ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                      className="p-0"
                    >
                      <button
                        type="button"
                        aria-description="Ordenável"
                        onClick={() => ordenarPor("erros")}
                        className="flex min-h-[42px] w-full items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 text-left hover:bg-slate-100/80"
                      >
                        <span>Estudo</span>
                        <IconeOrdenacao col="erros" />
                      </button>
                    </th>
                    <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtrados.map((a) => (
                    <tr
                      key={a.id}
                      className={cx(
                        "transition-colors hover:bg-slate-50/80",
                        !a.ativo && "bg-slate-50/60 opacity-65",
                      )}
                    >
                      <td className="max-w-[190px] px-3.5 py-3">
                        <button
                          type="button"
                          onClick={() => setAlunoDetalhe(a)}
                          className="block max-w-full truncate text-left font-semibold text-slate-900 underline-offset-2 hover:text-teal-700 hover:underline"
                          title={a.nome}
                        >
                          {a.nome}
                        </button>
                        <div className="truncate font-mono text-xs text-slate-500" translate="no">
                          {a.login} {!a.ativo && "· inativo"}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3 text-xs text-slate-600">
                        {dataRelativa(a.ultimoAcessoEm)}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        {a.total > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <div className="h-2 w-14 overflow-hidden rounded-full bg-slate-200/80 xl:w-20" aria-hidden="true">
                              <div
                                className={cx(
                                  "h-full rounded-full",
                                  a.pct < 40
                                    ? "bg-rose-500"
                                    : a.pct < 70
                                      ? "bg-amber-400"
                                      : a.pct < 85
                                        ? "bg-emerald-500"
                                        : "bg-sky-500",
                                )}
                                style={{ width: `${a.pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-800 tabular-nums">{a.pct}%</span>
                            <span className="text-[11px] text-slate-400 tabular-nums">({a.total})</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        {a.lp ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 tabular-nums">{Math.round(a.lp.theta)}</span>
                            {a.lp.padrao && <SeloPadrao padrao={a.lp.padrao} />}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        {a.mt ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 tabular-nums">{Math.round(a.mt.theta)}</span>
                            {a.mt.padrao && <SeloPadrao padrao={a.mt.padrao} />}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3 text-xs tabular-nums">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-emerald-700">{a.concluidas} ✓</span>
                          <span className={a.errosPendentes > 0 ? "font-medium text-rose-700" : "text-slate-400"}>
                            {a.errosPendentes} {a.errosPendentes === 1 ? "erro" : "erros"}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right text-xs">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAlunoDetalhe(a)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                          >
                            Perfil
                          </button>
                          <button
                            type="button"
                            disabled={pendente}
                            onClick={() => setConfirmacao({ tipo: "RESET_SENHA", aluno: a })}
                            title="Gerar nova senha"
                            className="rounded-lg px-2 py-1.5 font-semibold text-teal-700 hover:bg-teal-50 disabled:opacity-50"
                          >
                            Nova senha
                          </button>
                          <button
                            type="button"
                            disabled={pendente}
                            onClick={() =>
                              a.ativo ? setConfirmacao({ tipo: "DESATIVAR", aluno: a }) : reativarAluno(a)
                            }
                            className="rounded-lg px-2 py-1.5 font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                          >
                            {a.ativo ? "Desativar" : "Reativar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div role="status" aria-live="polite" className="sr-only">
              {statusOrdenacao}
            </div>
          </Cartao>
        </>
      )}

      {/* Modal nativo <dialog> de confirmação para ações destrutivas */}
      <dialog
        ref={dialogConfirmRef}
        aria-labelledby={confirmTitleId}
        onCancel={(e) => {
          e.preventDefault();
          setConfirmacao(null);
        }}
        onPointerDown={(e) => {
          pointerForaConfirmRef.current = pontoForaDialog(e);
        }}
        onPointerUp={(e) => {
          if (pointerForaConfirmRef.current && pontoForaDialog(e)) setConfirmacao(null);
          pointerForaConfirmRef.current = false;
        }}
        className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
      >
        {confirmacao && (
          <div className="space-y-4 p-6">
            <div className="flex items-start gap-3">
              <span
                className={cx(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  confirmacao.tipo === "DESATIVAR" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800",
                )}
                aria-hidden="true"
              >
                {confirmacao.tipo === "DESATIVAR" ? <UserX className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
              </span>
              <div className="space-y-1">
                <h1 id={confirmTitleId} className="text-base font-extrabold text-slate-900 text-balance">
                  {confirmacao.tipo === "RESET_SENHA"
                    ? `Gerar nova senha para ${confirmacao.aluno.nome}?`
                    : `Desativar o acesso de ${confirmacao.aluno.nome}?`}
                </h1>
                <p className="text-sm leading-relaxed text-slate-600">
                  {confirmacao.tipo === "RESET_SENHA"
                    ? "A senha anterior deixará de funcionar imediatamente e a sessão ativa do aluno será encerrada. Um novo cartão de acesso será exibido para impressão ou cópia."
                    : "O aluno não conseguirá entrar na plataforma até ser reativado. O histórico de respostas e proficiência permanece preservado."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmacao(null)}
                className={classeBotao("secundario")}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pendente}
                onClick={executarConfirmacao}
                className={classeBotao(confirmacao.tipo === "DESATIVAR" ? "perigo" : "primario")}
              >
                {confirmacao.tipo === "RESET_SENHA" ? "Sim, gerar nova senha" : "Sim, desativar acesso"}
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Modal nativo <dialog> com diagnóstico individual completo do aluno */}
      <dialog
        ref={dialogDetalheRef}
        aria-labelledby={detalheTitleId}
        onCancel={(e) => {
          e.preventDefault();
          setAlunoDetalhe(null);
        }}
        onPointerDown={(e) => {
          pointerForaDetalheRef.current = pontoForaDialog(e);
        }}
        onPointerUp={(e) => {
          if (pointerForaDetalheRef.current && pontoForaDialog(e)) setAlunoDetalhe(null);
          pointerForaDetalheRef.current = false;
        }}
        className="m-auto max-h-[88dvh] w-[min(94vw,40rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
      >
        {alunoDetalheAtual && (
          <div className="space-y-5 p-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 id={detalheTitleId} className="truncate text-lg font-extrabold text-slate-900">
                    {alunoDetalheAtual.nome}
                  </h1>
                  <span
                    className={cx(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      alunoDetalheAtual.ativo ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700",
                    )}
                  >
                    {alunoDetalheAtual.ativo ? "Ativo" : "Inativo"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-700" translate="no">
                    {alunoDetalheAtual.login}
                  </span>
                  <BotaoCopiar
                    compacto
                    texto={alunoDetalheAtual.login}
                    ariaLabel={`Copiar usuário ${alunoDetalheAtual.login}`}
                  />
                  <span>· Último acesso: {dataRelativa(alunoDetalheAtual.ultimoAcessoEm)}</span>
                </div>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setAlunoDetalhe(null)}
                aria-label="Fechar diagnóstico do aluno"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Indicadores do aluno */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] text-slate-500">Questões</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900 tabular-nums">
                  {alunoDetalheAtual.total}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] text-slate-500">Aproveitamento</div>
                <div className="mt-0.5 text-lg font-extrabold text-slate-900 tabular-nums">
                  {alunoDetalheAtual.total > 0 ? `${alunoDetalheAtual.pct}%` : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3">
                <div className="text-[11px] text-emerald-800">Biblioteca (✓)</div>
                <div className="mt-0.5 text-lg font-extrabold text-emerald-900 tabular-nums">
                  {alunoDetalheAtual.concluidas}
                </div>
              </div>
              <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3">
                <div className="text-[11px] text-rose-800">Erros ativos</div>
                <div className="mt-0.5 text-lg font-extrabold text-rose-900 tabular-nums">
                  {alunoDetalheAtual.errosPendentes}
                </div>
              </div>
            </div>

            {/* Termômetros SAEB */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#4C1D95]">Língua Portuguesa</span>
                  {alunoDetalheAtual.lp?.padrao && <SeloPadrao padrao={alunoDetalheAtual.lp.padrao} />}
                </div>
                {alunoDetalheAtual.lp ? (
                  <>
                    <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {Math.round(alunoDetalheAtual.lp.theta)} <span className="text-xs font-medium text-slate-500">pts est.</span>
                    </div>
                    <ReguaSaeb etapa={etapa} disciplina="LINGUA_PORTUGUESA" nota={alunoDetalheAtual.lp.theta} />
                  </>
                ) : (
                  <p className="text-xs text-slate-500">
                    Precisa de ao menos {MIN_RESPOSTAS_ESTIMATIVA} questões distintas em Português para estimativa SAEB.
                  </p>
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#155E75]">Matemática</span>
                  {alunoDetalheAtual.mt?.padrao && <SeloPadrao padrao={alunoDetalheAtual.mt.padrao} />}
                </div>
                {alunoDetalheAtual.mt ? (
                  <>
                    <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {Math.round(alunoDetalheAtual.mt.theta)} <span className="text-xs font-medium text-slate-500">pts est.</span>
                    </div>
                    <ReguaSaeb etapa={etapa} disciplina="MATEMATICA" nota={alunoDetalheAtual.mt.theta} />
                  </>
                ) : (
                  <p className="text-xs text-slate-500">
                    Precisa de ao menos {MIN_RESPOSTAS_ESTIMATIVA} questões distintas em Matemática para estimativa SAEB.
                  </p>
                )}
              </div>
            </div>

            {/* Descritores que o aluno mais errou */}
            <div className="space-y-2">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Descritores prioritários para este aluno
              </h2>
              {alunoDetalheAtual.fraquezas.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  {alunoDetalheAtual.total > 0
                    ? "Nenhum descritor abaixo de 75% de acerto até o momento."
                    : "O aluno ainda não respondeu questões na plataforma."}
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {alunoDetalheAtual.fraquezas.map((f) => {
                    const tema = TEMA_DISCIPLINA[f.disciplina];
                    return (
                      <li key={f.habilidadeId} className="flex items-start justify-between gap-3 p-3 text-xs">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={cx("rounded px-1.5 py-0.5 font-mono text-[11px] font-bold", tema.selobg)}
                              translate="no"
                            >
                              {f.codigo}
                            </span>
                            <span className="text-slate-500">{ROTULO_DISCIPLINA[f.disciplina]}</span>
                          </div>
                          <p className="font-medium text-slate-800">{f.descricao}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 font-bold text-rose-800 tabular-nums">
                          {f.pct}% ({f.acertos}/{f.total})
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Ações rápidas no rodapé do perfil */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pendente}
                  onClick={() => {
                    const alvo = alunoDetalheAtual;
                    setAlunoDetalhe(null);
                    setConfirmacao({ tipo: "RESET_SENHA", aluno: alvo });
                  }}
                  className={classeBotao("secundario", "min-h-[38px] px-3 py-1.5 text-xs")}
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Gerar nova senha
                </button>
                <button
                  type="button"
                  disabled={pendente}
                  onClick={() => {
                    const alvo = alunoDetalheAtual;
                    if (alvo.ativo) {
                      setAlunoDetalhe(null);
                      setConfirmacao({ tipo: "DESATIVAR", aluno: alvo });
                    } else {
                      reativarAluno(alvo);
                    }
                  }}
                  className={classeBotao("secundario", "min-h-[38px] px-3 py-1.5 text-xs")}
                >
                  {alunoDetalheAtual.ativo ? (
                    <>
                      <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                      Desativar
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Reativar
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAlunoDetalhe(null)}
                className={classeBotao("primario", "min-h-[38px] px-4 py-1.5 text-xs")}
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
