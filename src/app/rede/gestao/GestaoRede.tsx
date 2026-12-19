"use client";

import { Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { BotaoCopiar } from "@/components/BotaoCopiar";
import { Aviso, Campo, Cartao, classeBotao, classeInput, cx, ROTULO_ETAPA } from "@/components/ui";
import type { Etapa } from "@/db/schema";
import {
  acaoAlternarAtivoProfessor,
  acaoCriarEscola,
  acaoCriarProfessor,
  acaoCriarTurma,
  acaoRedefinirSenhaProfessor,
  acaoVincularTurma,
} from "./actions";

type EscolaItem = { id: string; nome: string; codigoInep: string | null };
type TurmaItem = { id: string; nome: string; etapa: Etapa; anoLetivo: number; escolaId: string; escolaNome: string };
type ProfessorItem = { id: string; nome: string; login: string; ativo: boolean; turmaIds: string[] };
type CredencialProf = { nome: string; login: string; senha: string };

export function GestaoRede({
  redeId,
  anoPadrao,
  escolas,
  turmas,
  professores,
}: {
  redeId: string;
  anoPadrao: number;
  escolas: EscolaItem[];
  turmas: TurmaItem[];
  professores: ProfessorItem[];
}) {
  const [stEscola, formEscola, pendEscola] = useActionState(acaoCriarEscola, {});
  const [stTurma, formTurma, pendTurma] = useActionState(acaoCriarTurma, {});
  const [stProf, formProf, pendProf] = useActionState(acaoCriarProfessor, {});
  const [credencialAtiva, setCredencialAtiva] = useState<CredencialProf | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [pendente, startTransition] = useTransition();

  // Filtros escaláveis (evita explosão de DOM em redes com 50+ escolas e centenas de turmas)
  const [escolaFiltroTurmas, setEscolaFiltroTurmas] = useState<string>("TODAS");
  const [buscaTurma, setBuscaTurma] = useState("");
  const [escolaFormProf, setEscolaFormProf] = useState<string>(() => escolas[0]?.id ?? "TODAS");
  const [turmasNovoProf, setTurmasNovoProf] = useState<string[]>([]);
  const [buscaProf, setBuscaProf] = useState("");
  const [escolaFiltroProf, setEscolaFiltroProf] = useState<string>("TODAS");
  const [turmaSelecionadaPorProf, setTurmaSelecionadaPorProf] = useState<Record<string, string>>({});

  useEffect(() => {
    if (stProf.credencial) {
      setCredencialAtiva(stProf.credencial);
      setTurmasNovoProf([]);
      setErroAcao(null);
    }
  }, [stProf.credencial]);

  const mapaTurmas = useMemo(() => new Map(turmas.map((t) => [t.id, t])), [turmas]);

  const turmasPorEscola = useMemo(() => {
    const mapa = new Map<string, TurmaItem[]>();
    for (const t of turmas) {
      const lista = mapa.get(t.escolaId);
      if (lista) lista.push(t);
      else mapa.set(t.escolaId, [t]);
    }
    return mapa;
  }, [turmas]);

  const turmasFiltradas = useMemo(() => {
    const q = buscaTurma.trim().toLowerCase();
    return turmas.filter((t) => {
      if (escolaFiltroTurmas !== "TODAS" && t.escolaId !== escolaFiltroTurmas) return false;
      if (!q) return true;
      return t.nome.toLowerCase().includes(q) || t.escolaNome.toLowerCase().includes(q);
    });
  }, [turmas, escolaFiltroTurmas, buscaTurma]);

  const turmasVisiveisFormProf = useMemo(() => {
    if (escolaFormProf === "TODAS") return turmas;
    return turmasPorEscola.get(escolaFormProf) ?? [];
  }, [turmas, turmasPorEscola, escolaFormProf]);

  const professoresFiltrados = useMemo(() => {
    const q = buscaProf.trim().toLowerCase();
    return professores.filter((p) => {
      if (escolaFiltroProf !== "TODAS") {
        const temNaEscola = p.turmaIds.some((tid) => mapaTurmas.get(tid)?.escolaId === escolaFiltroProf);
        if (!temNaEscola) return false;
      }
      if (!q) return true;
      return p.nome.toLowerCase().includes(q) || p.login.toLowerCase().includes(q);
    });
  }, [professores, buscaProf, escolaFiltroProf, mapaTurmas]);

  function alternarTurmaNovoProf(id: string) {
    setTurmasNovoProf((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function executarVinculo(professorId: string, turmaId: string, vincular: boolean) {
    if (!turmaId) return;
    setErroAcao(null);
    startTransition(async () => {
      try {
        const r = await acaoVincularTurma(redeId, professorId, turmaId, vincular);
        if (r?.erro) {
          setErroAcao(r.erro);
        } else if (vincular) {
          setTurmaSelecionadaPorProf((prev) => ({ ...prev, [professorId]: "" }));
        }
      } catch {
        setErroAcao("Não foi possível atualizar o vínculo da turma agora. Tente novamente.");
      }
    });
  }

  function redefinirSenha(professorId: string) {
    setErroAcao(null);
    startTransition(async () => {
      try {
        const r = await acaoRedefinirSenhaProfessor(redeId, professorId);
        if (r.erro) {
          setErroAcao(r.erro);
        } else if (r.credencial) {
          setCredencialAtiva(r.credencial);
        }
      } catch {
        setErroAcao("Não foi possível redefinir a senha agora. Tente novamente.");
      }
    });
  }

  function alternarAtivo(professorId: string, ativo: boolean) {
    setErroAcao(null);
    startTransition(async () => {
      try {
        const r = await acaoAlternarAtivoProfessor(redeId, professorId, ativo);
        if (r?.erro) setErroAcao(r.erro);
      } catch {
        setErroAcao("Não foi possível atualizar o status do professor agora. Tente novamente.");
      }
    });
  }

  return (
    <div className="space-y-8">
      {erroAcao && (
        <div role="alert">
          <Aviso tipo="erro">{erroAcao}</Aviso>
        </div>
      )}

      {credencialAtiva && (
        <Aviso tipo="ok">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong>Acesso gerado para {credencialAtiva.nome}:</strong> e-mail{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono" translate="no">
                {credencialAtiva.login}
              </code>{" "}
              · senha temporária{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold" translate="no">
                {credencialAtiva.senha}
              </code>
              <div className="mt-1 text-xs opacity-80">
                Anote e envie ao professor — a senha não será exibida novamente.
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BotaoCopiar
                texto={`Acesso Rumo ao SAEB\nE-mail: ${credencialAtiva.login}\nSenha temporária: ${credencialAtiva.senha}`}
                rotulo="Copiar acesso"
                rotuloCopiado="Copiado!"
              />
              <button
                type="button"
                onClick={() => setCredencialAtiva(null)}
                className="rounded-md border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
              >
                Fechar
              </button>
            </div>
          </div>
        </Aviso>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Cartao>
          <h2 className="mb-3 text-base font-bold text-slate-900">Nova escola</h2>
          <form action={formEscola} className="space-y-3">
            <input type="hidden" name="redeId" value={redeId} />
            <Campo rotulo="Nome da escola">
              <input name="nome" required placeholder="Ex.: E.M.E.F. Monteiro Lobato" className={classeInput} />
            </Campo>
            <Campo rotulo="Código INEP (opcional)">
              <input name="codigoInep" placeholder="Ex.: 23065432" className={classeInput} />
            </Campo>
            {stEscola.erro && <Aviso tipo="erro">{stEscola.erro}</Aviso>}
            {stEscola.ok && <Aviso tipo="ok">{stEscola.ok}</Aviso>}
            <button disabled={pendEscola} className={classeBotao("primario")}>
              {pendEscola ? "Salvando..." : "Cadastrar escola"}
            </button>
          </form>
        </Cartao>

        <Cartao>
          <h2 className="mb-3 text-base font-bold text-slate-900">Nova turma</h2>
          {escolas.length === 0 ? (
            <p className="text-sm text-slate-500">Cadastre ao menos uma escola antes de criar turmas.</p>
          ) : (
            <form action={formTurma} className="space-y-3">
              <input type="hidden" name="redeId" value={redeId} />
              <Campo rotulo="Escola">
                <select name="escolaId" required className={classeInput}>
                  {escolas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </select>
              </Campo>
              <div className="grid gap-3 sm:grid-cols-3">
                <Campo rotulo="Nome da turma">
                  <input name="nome" required placeholder="Ex.: 5º Ano A" className={classeInput} />
                </Campo>
                <Campo rotulo="Etapa SAEB">
                  <select name="etapa" className={classeInput}>
                    <option value="EF_5_ANO">5º ano</option>
                    <option value="EF_9_ANO">9º ano</option>
                  </select>
                </Campo>
                <Campo rotulo="Ano letivo">
                  <input name="anoLetivo" type="number" defaultValue={anoPadrao} required className={classeInput} />
                </Campo>
              </div>
              {stTurma.erro && <Aviso tipo="erro">{stTurma.erro}</Aviso>}
              {stTurma.ok && <Aviso tipo="ok">{stTurma.ok}</Aviso>}
              <button disabled={pendTurma} className={classeBotao("primario")}>
                {pendTurma ? "Salvando..." : "Criar turma"}
              </button>
            </form>
          )}
        </Cartao>
      </div>

      <Cartao className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Turmas cadastradas ({turmas.length})</h2>
          {turmas.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {escolas.length > 1 && (
                <select
                  aria-label="Filtrar turmas por escola"
                  value={escolaFiltroTurmas}
                  onChange={(e) => setEscolaFiltroTurmas(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
                >
                  <option value="TODAS">Todas as escolas ({escolas.length})</option>
                  {escolas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </select>
              )}
              {turmas.length > 6 && (
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={buscaTurma}
                    onChange={(e) => setBuscaTurma(e.target.value)}
                    placeholder="Buscar turma..."
                    aria-label="Buscar turma"
                    className="h-9 rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-xs text-slate-800"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {turmas.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma turma criada ainda.</p>
        ) : turmasFiltradas.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma turma encontrada com esse filtro.</p>
        ) : (
          <div className="grid max-h-[380px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {turmasFiltradas.map((t) => (
              <Link
                key={t.id}
                href={`/professor/turma/${t.id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-marca-500 hover:bg-marca-50/40"
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate font-semibold text-slate-900">{t.nome}</div>
                  <div className="truncate text-xs text-slate-500">
                    {t.escolaNome} · {ROTULO_ETAPA[t.etapa]} ({t.anoLetivo})
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-marca-600">Abrir →</span>
              </Link>
            ))}
          </div>
        )}
      </Cartao>

      <Cartao className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Professores ({professores.length})</h2>
            <p className="text-xs text-slate-500">
              Cadastre professores e vincule apenas às turmas que cada um acompanha.
            </p>
          </div>
        </div>

        <form action={formProf} className="space-y-3 rounded-xl bg-slate-50 p-4">
          <input type="hidden" name="redeId" value={redeId} />
          {turmasNovoProf.map((tid) => (
            <input key={tid} type="hidden" name="turmaIds" value={tid} />
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo rotulo="Nome do professor">
              <input name="nome" required placeholder="Ex.: Prof.ª Helena Costa" className={classeInput} />
            </Campo>
            <Campo rotulo="E-mail de acesso">
              <input name="login" type="email" required placeholder="helena@municipio.gov.br" className={classeInput} />
            </Campo>
          </div>
          {turmas.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">
                  Vincular às turmas (opcional{turmasNovoProf.length > 0 ? ` · ${turmasNovoProf.length} selecionadas` : ""}):
                </span>
                {escolas.length > 1 && (
                  <select
                    aria-label="Filtrar turmas por escola no cadastro de professor"
                    value={escolaFormProf}
                    onChange={(e) => setEscolaFormProf(e.target.value)}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700"
                  >
                    <option value="TODAS">Todas as escolas</option>
                    {escolas.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nome}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2.5">
                {turmasVisiveisFormProf.length === 0 ? (
                  <span className="text-xs text-slate-400">Nenhuma turma nesta escola.</span>
                ) : (
                  turmasVisiveisFormProf.map((t) => {
                    const marcado = turmasNovoProf.includes(t.id);
                    return (
                      <label
                        key={t.id}
                        className={cx(
                          "flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition",
                          marcado
                            ? "border-marca-500 bg-marca-50 font-semibold text-marca-700"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={marcado}
                          onChange={() => alternarTurmaNovoProf(t.id)}
                        />
                        <span>
                          {t.nome}
                          {escolaFormProf === "TODAS" ? ` (${t.escolaNome})` : ""}
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {stProf.erro && <Aviso tipo="erro">{stProf.erro}</Aviso>}
          <button disabled={pendProf} className={classeBotao("primario")}>
            {pendProf ? "Cadastrando..." : "Cadastrar professor e gerar senha"}
          </button>
        </form>

        {professores.length > 0 && (
          <div className="space-y-3">
            {(professores.length > 5 || escolas.length > 1) && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={buscaProf}
                    onChange={(e) => setBuscaProf(e.target.value)}
                    placeholder="Buscar professor por nome ou e-mail..."
                    aria-label="Buscar professor"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800"
                  />
                </div>
                {escolas.length > 1 && (
                  <select
                    aria-label="Filtrar professores por escola vinculada"
                    value={escolaFiltroProf}
                    onChange={(e) => setEscolaFiltroProf(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
                  >
                    <option value="TODAS">Todas as escolas</option>
                    {escolas.map((e) => (
                      <option key={e.id} value={e.id}>
                        Com turma em {e.nome}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {professoresFiltrados.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">Nenhum professor corresponde ao filtro.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {professoresFiltrados.map((p) => {
                  const vinculadas = p.turmaIds
                    .map((id) => mapaTurmas.get(id))
                    .filter((t): t is TurmaItem => Boolean(t));
                  const setVinculadas = new Set(p.turmaIds);
                  const disponiveisPorEscola = escolas
                    .map((esc) => ({
                      escola: esc,
                      lista: (turmasPorEscola.get(esc.id) ?? []).filter((t) => !setVinculadas.has(t.id)),
                    }))
                    .filter((g) => g.lista.length > 0);
                  const turmaEscolhida = turmaSelecionadaPorProf[p.id] ?? "";

                  return (
                    <div key={p.id} className={cx("space-y-2.5 py-3.5", !p.ativo && "opacity-60")}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-900">
                            {p.nome} {!p.ativo && <span className="text-xs font-normal text-slate-400">(inativo)</span>}
                          </div>
                          <div className="font-mono text-xs text-slate-500" translate="no">
                            {p.login}
                          </div>
                        </div>
                        <div className="flex gap-3 text-xs">
                          <button
                            type="button"
                            disabled={pendente}
                            onClick={() => redefinirSenha(p.id)}
                            className="font-semibold text-marca-600 hover:underline disabled:opacity-50"
                          >
                            Nova senha
                          </button>
                          <button
                            type="button"
                            disabled={pendente}
                            onClick={() => alternarAtivo(p.id, !p.ativo)}
                            className="text-slate-500 hover:text-slate-800 hover:underline disabled:opacity-50"
                          >
                            {p.ativo ? "Desativar" : "Reativar"}
                          </button>
                        </div>
                      </div>

                      {/* Somente turmas atualmente vinculadas (chips removíveis) + seletor para adicionar */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {vinculadas.length === 0 ? (
                          <span className="text-xs text-slate-400">Sem turmas vinculadas</span>
                        ) : (
                          vinculadas.map((t) => (
                            <span
                              key={t.id}
                              className="inline-flex items-center gap-1 rounded-full border border-marca-500 bg-marca-50 py-0.5 pl-2.5 pr-1.5 text-xs font-semibold text-marca-700"
                            >
                              <span>
                                {t.nome} · {t.escolaNome}
                              </span>
                              <button
                                type="button"
                                disabled={pendente}
                                onClick={() => executarVinculo(p.id, t.id, false)}
                                aria-label={`Remover vínculo de ${p.nome} com ${t.nome}`}
                                title="Desvincular turma"
                                className="rounded-full p-0.5 text-marca-700 hover:bg-marca-100 disabled:opacity-50"
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </span>
                          ))
                        )}

                        {disponiveisPorEscola.length > 0 && (
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              aria-label={`Selecionar turma para vincular a ${p.nome}`}
                              value={turmaEscolhida}
                              onChange={(e) =>
                                setTurmaSelecionadaPorProf((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              className="h-7 max-w-[240px] rounded-full border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
                            >
                              <option value="">+ Adicionar turma…</option>
                              {disponiveisPorEscola.map(({ escola, lista }) => (
                                <optgroup key={escola.id} label={escola.nome}>
                                  {lista.map((t) => (
                                    <option key={t.id} value={t.id}>
                                      {t.nome} ({ROTULO_ETAPA[t.etapa]})
                                    </option>
                                  ))}
                                </optgroup>
                              ))}
                            </select>
                            {turmaEscolhida && (
                              <button
                                type="button"
                                disabled={pendente}
                                onClick={() => executarVinculo(p.id, turmaEscolhida, true)}
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-marca-600 px-2.5 text-xs font-semibold text-white hover:bg-marca-700 disabled:opacity-50"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                Vincular
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Cartao>
    </div>
  );
}
