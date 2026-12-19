import "server-only";
import { and, asc, count, desc, eq, exists, inArray, max, sql } from "drizzle-orm";
import type { IlustracaoSpec } from "@/conteudo/ilustracao";
import { db } from "@/db";
import {
  alternativas,
  atividadeItens,
  atividades,
  type Disciplina,
  type Etapa,
  habilidades,
  itemHabilidades,
  itens,
  respostas,
} from "@/db/schema";
import { registrarRespostaNaRevisaoEspacada } from "./caderno";
import {
  carregarEscala,
  carregarEtapasConfig,
  proficienciaCorrente,
  recalcularProficienciaAluno,
} from "./consultas";
import { ErroEstudo } from "./erros-estudo";
import { estimarProficiencia, nivelDaNota, PRIORI } from "./proficiencia";
import { type Candidato, escolherProximoItemTreino, montarSimulado } from "./selecao";

export { ErroEstudo };

export const TAMANHO_TREINO = 10;
const TOLERANCIA_TEMPO_MS = 60_000;

/* ---------------- Itens candidatos com histórico do aluno (2 queries paralelas) ---------------- */

async function candidatos(alunoId: string, etapa: Etapa, disciplina: Disciplina, habilidadeId?: string | null): Promise<Candidato[]> {
  const [pool, historico] = await Promise.all([
    db
      .select({
        id: itens.id,
        bSaeb: itens.bSaeb,
        nivelDificuldade: itens.nivelDificuldade,
        habilidadePrincipalId: itens.habilidadePrincipalId,
      })
      .from(itens)
      .where(
        and(
          eq(itens.etapa, etapa),
          eq(itens.disciplina, disciplina),
          eq(itens.status, "APROVADO"),
          habilidadeId
            ? exists(
                db
                  .select({ x: sql`1` })
                  .from(itemHabilidades)
                  .where(and(eq(itemHabilidades.itemId, itens.id), eq(itemHabilidades.habilidadeId, habilidadeId))),
              )
            : undefined,
        ),
      ),
    db
      .select({
        itemId: respostas.itemId,
        vezes: count().as("vezes"),
        ultima: max(respostas.respondidaEm).as("ultima"),
        ultimaCorreta: sql<boolean>`(array_agg(${respostas.correta} order by ${respostas.respondidaEm} desc))[1]`,
      })
      .from(respostas)
      .where(eq(respostas.alunoId, alunoId))
      .groupBy(respostas.itemId),
  ]);

  const mapaHist = new Map(historico.map((c) => [c.itemId, c]));

  return pool.map((r) => {
    const h = mapaHist.get(r.id);
    return {
      id: r.id,
      bSaeb: r.bSaeb,
      nivelDificuldade: r.nivelDificuldade,
      habilidadePrincipalId: r.habilidadePrincipalId,
      vezesRespondido: Number(h?.vezes ?? 0),
      ultimaCorreta: h ? Boolean(h.ultimaCorreta) : null,
      ultimaRespostaEm: h?.ultima ? new Date(h.ultima as unknown as string).getTime() : null,
    };
  });
}

/* ---------------- Início de atividades ---------------- */

export async function iniciarTreino(alunoId: string, etapa: Etapa, disciplina: Disciplina, habilidadeId?: string | null) {
  const [habCheck, cands] = await Promise.all([
    habilidadeId
      ? db.select({ etapa: habilidades.etapa, disciplina: habilidades.disciplina }).from(habilidades).where(eq(habilidades.id, habilidadeId)).limit(1)
      : Promise.resolve(null),
    candidatos(alunoId, etapa, disciplina, habilidadeId),
  ]);
  if (habilidadeId) {
    const h = habCheck?.[0];
    if (!h || h.etapa !== etapa || h.disciplina !== disciplina) {
      throw new ErroEstudo("Habilidade inválida.", "habilidade_invalida");
    }
  }
  if (!cands.length) {
    throw new ErroEstudo("Ainda não há questões disponíveis para essa escolha.", "sem_questoes");
  }
  const [a] = await db
    .insert(atividades)
    .values({ alunoId, tipo: "TREINO", etapa, disciplina, habilidadeId: habilidadeId ?? null, totalItens: Math.min(TAMANHO_TREINO, cands.length) })
    .returning({ id: atividades.id });
  return a.id;
}

export async function iniciarSimulado(alunoId: string, etapa: Etapa, disciplina: Disciplina) {
  const [configs, cands] = await Promise.all([carregarEtapasConfig(), candidatos(alunoId, etapa, disciplina)]);
  const cfg = configs.get(etapa);
  if (!cfg) throw new ErroEstudo("Etapa não configurada.", "etapa_nao_configurada");
  const escolhidos = montarSimulado(cands, cfg.itensPorBloco);
  if (escolhidos.length < Math.min(5, cfg.itensPorBloco)) {
    throw new ErroEstudo("Questões insuficientes para montar um simulado.", "simulado_insuficiente");
  }
  return db.transaction(async (tx) => {
    const [a] = await tx
      .insert(atividades)
      .values({ alunoId, tipo: "SIMULADO", etapa, disciplina, totalItens: escolhidos.length, tempoLimiteMin: cfg.tempoPorBlocoMin })
      .returning({ id: atividades.id });
    await tx.insert(atividadeItens).values(escolhidos.map((c, i) => ({ atividadeId: a.id, itemId: c.id, ordem: i + 1 })));
    return a.id;
  });
}

/* ---------------- Item atual ---------------- */

export type ItemPublico = {
  id: string;
  nivelDificuldade: "FACIL" | "MEDIO" | "DIFICIL";
  tipoSuporte: string | null;
  suporteMarkdown: string | null;
  suporteImagemUrl: string | null;
  suporteFonte: string | null;
  ilustracaoSpec: IlustracaoSpec | null;
  comando: string;
  alternativas: { id: string; letra: string; texto: string }[];
};

/** Busca o item SEM informação de gabarito (seguro para enviar ao navegador). */
export async function itemPublico(itemId: string): Promise<ItemPublico> {
  const [[it], alts] = await Promise.all([
    db
      .select({
        id: itens.id,
        nivelDificuldade: itens.nivelDificuldade,
        tipoSuporte: itens.tipoSuporte,
        suporteMarkdown: itens.suporteMarkdown,
        suporteImagemUrl: itens.suporteImagemUrl,
        suporteFonte: itens.suporteFonte,
        ilustracaoSpec: itens.ilustracaoSpec,
        comando: itens.comando,
      })
      .from(itens)
      .where(eq(itens.id, itemId)),
    db
      .select({ id: alternativas.id, letra: alternativas.letra, texto: alternativas.texto })
      .from(alternativas)
      .where(eq(alternativas.itemId, itemId))
      .orderBy(asc(alternativas.letra)),
  ]);
  if (!it) throw new ErroEstudo("Questão não encontrada.", "sem_questoes");
  return { ...it, alternativas: alts };
}

export async function carregarAtividade(alunoId: string, atividadeId: string) {
  const [a] = await db
    .select()
    .from(atividades)
    .where(and(eq(atividades.id, atividadeId), eq(atividades.alunoId, alunoId)))
    .limit(1);
  return a ?? null;
}

export type AtividadeRow = typeof atividades.$inferSelect;

export type PassoAtividade = "CERTA" | "ERRADA" | "RESPONDIDA" | "ATUAL" | "PENDENTE";

export type EstadoAtividade =
  | { fim: true; atividade: AtividadeRow }
  | { fim: false; atividade: AtividadeRow; item: ItemPublico; ordem: number; total: number; prazo: number | null; passos: PassoAtividade[] };

/** Retorna o item pendente da atividade (sorteando o próximo no treino) ou indica o fim. */
export async function estadoAtividade(alunoId: string, atividadeId: string): Promise<EstadoAtividade | null> {
  const a = await carregarAtividade(alunoId, atividadeId);
  if (!a) return null;
  if (a.status === "FINALIZADA") return { fim: true, atividade: a };

  const prazo = a.tempoLimiteMin ? a.iniciadaEm.getTime() + a.tempoLimiteMin * 60_000 : null;
  if (prazo && Date.now() > prazo + TOLERANCIA_TEMPO_MS) {
    await finalizarAtividade(a.id);
    return { fim: true, atividade: a };
  }

  const lista = await db
    .select({ itemId: atividadeItens.itemId, ordem: atividadeItens.ordem, respostaId: respostas.id, correta: respostas.correta })
    .from(atividadeItens)
    .leftJoin(respostas, and(eq(respostas.atividadeId, atividadeItens.atividadeId), eq(respostas.itemId, atividadeItens.itemId)))
    .where(eq(atividadeItens.atividadeId, a.id))
    .orderBy(asc(atividadeItens.ordem));

  const montarPassos = (ordemAtual: number): PassoAtividade[] =>
    Array.from({ length: a.totalItens }, (_, idx) => {
      const ord = idx + 1;
      const reg = lista.find((l) => l.ordem === ord);
      if (reg?.respostaId) {
        if (a.tipo === "SIMULADO") return "RESPONDIDA";
        return reg.correta ? "CERTA" : "ERRADA";
      }
      return ord === ordemAtual ? "ATUAL" : "PENDENTE";
    });

  const pendente = lista.find((l) => !l.respostaId);
  if (pendente) {
    return {
      fim: false,
      atividade: a,
      item: await itemPublico(pendente.itemId),
      ordem: pendente.ordem,
      total: a.totalItens,
      prazo,
      passos: montarPassos(pendente.ordem),
    };
  }

  if (a.tipo !== "TREINO" || lista.length >= a.totalItens) {
    await finalizarAtividade(a.id);
    return { fim: true, atividade: a };
  }

  const usados = new Set(lista.map((l) => l.itemId));
  const [todosCands, prof] = await Promise.all([
    candidatos(alunoId, a.etapa, a.disciplina, a.habilidadeId),
    proficienciaCorrente(alunoId, a.etapa, a.disciplina),
  ]);
  const cands = todosCands.filter((c) => !usados.has(c.id));
  const prox = escolherProximoItemTreino(cands, prof);
  if (!prox) {
    await finalizarAtividade(a.id);
    return { fim: true, atividade: a };
  }
  const ordem = lista.length + 1;
  // Usa onConflictDoNothing protegido por UNIQUE(atividade_id, ordem) e lê o item vencedor em corrida
  await db.insert(atividadeItens).values({ atividadeId: a.id, itemId: prox.id, ordem }).onConflictDoNothing();
  const [itemOrdem] = await db
    .select({ itemId: atividadeItens.itemId })
    .from(atividadeItens)
    .where(and(eq(atividadeItens.atividadeId, a.id), eq(atividadeItens.ordem, ordem)))
    .limit(1);
  const itemFinalId = itemOrdem?.itemId ?? prox.id;

  return {
    fim: false,
    atividade: a,
    item: await itemPublico(itemFinalId),
    ordem,
    total: a.totalItens,
    prazo,
    passos: montarPassos(ordem),
  };
}

/* ---------------- Responder (transação atômica + atualização incremental de proficiência) ---------------- */

export type ExplicacaoAlternativa = {
  id: string;
  letra: string;
  texto: string;
  ehGabarito: boolean;
  diagnostico: string | null;
};

export type Feedback = {
  correta: boolean;
  alternativaCorretaId: string;
  alternativaCorretaTexto: string;
  diagnostico: string | null;
  categoriaErro: string | null;
  resolucao: string | null;
  habilidade: { codigo: string; descricao: string } | null;
  explicacoesAlternativas: ExplicacaoAlternativa[];
};

export async function responder(input: {
  alunoId: string;
  atividadeId: string;
  itemId: string;
  alternativaId: string | null;
  tempoMs?: number;
}): Promise<{ registrada: boolean; feedback: Feedback | null; fim: boolean }> {
  const a = await carregarAtividade(input.alunoId, input.atividadeId);
  if (!a || a.status === "FINALIZADA") return { registrada: false, feedback: null, fim: true };
  if (a.tempoLimiteMin && Date.now() > a.iniciadaEm.getTime() + a.tempoLimiteMin * 60_000 + TOLERANCIA_TEMPO_MS) {
    await finalizarAtividade(a.id);
    return { registrada: false, feedback: null, fim: true };
  }
  if (a.tipo !== "SIMULADO" && !input.alternativaId) {
    throw new ErroEstudo("Selecione uma alternativa antes de responder.");
  }

  const [[vinculo], [item], alts] = await Promise.all([
    db
      .select({ itemId: atividadeItens.itemId })
      .from(atividadeItens)
      .where(and(eq(atividadeItens.atividadeId, a.id), eq(atividadeItens.itemId, input.itemId)))
      .limit(1),
    db
      .select({
        habilidadePrincipalId: itens.habilidadePrincipalId,
        disciplina: itens.disciplina,
        resolucao: itens.resolucaoComentada,
      })
      .from(itens)
      .where(eq(itens.id, input.itemId))
      .limit(1),
    db.select().from(alternativas).where(eq(alternativas.itemId, input.itemId)),
  ]);

  if (!vinculo || !item) throw new ErroEstudo("Questão não pertence a esta atividade.");
  const gabarito = alts.find((x) => x.ehGabarito);
  if (!gabarito) throw new ErroEstudo("Questão sem gabarito configurado.");
  const escolhida = input.alternativaId ? alts.find((x) => x.id === input.alternativaId) : undefined;
  if (input.alternativaId && !escolhida) throw new ErroEstudo("Alternativa inválida.");
  const correta = !!escolhida?.ehGabarito;

  const gravado = await db.transaction(async (tx) => {
    const inseridas = await tx
      .insert(respostas)
      .values({
        atividadeId: a.id,
        alunoId: input.alunoId,
        itemId: input.itemId,
        alternativaId: escolhida?.id ?? null,
        habilidadeId: item.habilidadePrincipalId,
        correta,
        tempoMs: input.tempoMs ? Math.min(Math.max(0, Math.round(input.tempoMs)), 3_600_000) : null,
      })
      .onConflictDoNothing()
      .returning({ id: respostas.id });

    if (!inseridas.length) return false;

    if (correta) {
      await tx.update(atividades).set({ acertos: sql`${atividades.acertos} + 1` }).where(eq(atividades.id, a.id));
    }

    await registrarRespostaNaRevisaoEspacada(
      {
        alunoId: input.alunoId,
        itemId: input.itemId,
        habilidadeId: item.habilidadePrincipalId,
        habilidadeContextoId: a.tipo === "ESTUDO" ? a.habilidadeId : null,
        disciplina: item.disciplina,
        alternativaId: escolhida?.id ?? null,
        correta,
      },
      tx,
    );

    return true;
  });

  if (!gravado) return { registrada: false, feedback: null, fim: false }; // clique duplo

  if (a.tipo === "SIMULADO") return { registrada: true, feedback: null, fim: false };

  // Atualiza proficiência incremental + checa término automático do modo ESTUDO
  const habRevisar = escolhida?.habilidadeRevisarId ?? item.habilidadePrincipalId;
  const [contEstudo, [h]] = await Promise.all([
    a.tipo === "ESTUDO"
      ? db.select({ n: count() }).from(respostas).where(eq(respostas.atividadeId, a.id))
      : Promise.resolve(null),
    db.select({ codigo: habilidades.codigo, descricao: habilidades.descricao }).from(habilidades).where(eq(habilidades.id, habRevisar)).limit(1),
    recalcularProficienciaAluno(input.alunoId, a.etapa, item.disciplina).catch(() => null),
  ]);

  let terminouEstudo = false;
  if (a.tipo === "ESTUDO" && Number(contEstudo?.[0]?.n ?? 0) >= a.totalItens) {
    await finalizarAtividade(a.id);
    terminouEstudo = true;
  }

  const altsOrdenadas = [...alts].sort((x, y) => x.letra.localeCompare(y.letra));
  return {
    registrada: true,
    fim: terminouEstudo,
    feedback: {
      correta,
      alternativaCorretaId: gabarito.id,
      alternativaCorretaTexto: gabarito.texto,
      diagnostico: correta ? null : (escolhida?.diagnostico ?? null),
      categoriaErro: correta ? null : (escolhida?.categoriaErro ?? null),
      resolucao: item.resolucao,
      habilidade: h ?? null,
      explicacoesAlternativas: altsOrdenadas.map((x) => ({
        id: x.id,
        letra: x.letra,
        texto: x.texto,
        ehGabarito: x.ehGabarito,
        diagnostico: x.diagnostico,
      })),
    },
  };
}

/* ---------------- Finalização ---------------- */

export async function finalizarAtividade(atividadeId: string) {
  const [a] = await db.select().from(atividades).where(eq(atividades.id, atividadeId)).limit(1);
  if (!a || a.status === "FINALIZADA") return;

  const lista = await db
    .select({ correta: respostas.correta, a: itens.aParam, b: itens.bSaeb, c: itens.cParam, disciplina: itens.disciplina })
    .from(atividadeItens)
    .innerJoin(itens, eq(itens.id, atividadeItens.itemId))
    .leftJoin(respostas, and(eq(respostas.atividadeId, atividadeItens.atividadeId), eq(respostas.itemId, atividadeItens.itemId)))
    .where(eq(atividadeItens.atividadeId, a.id));

  const consideradas =
    a.tipo === "SIMULADO"
      ? lista.map((l) => ({ ...l, correta: !!l.correta }))
      : lista.filter((l) => l.correta !== null).map((l) => ({ ...l, correta: !!l.correta }));
  const acertos = consideradas.filter((l) => l.correta).length;
  const calcularTri = a.tipo === "SIMULADO" || a.tipo === "TREINO";
  const prof =
    calcularTri && consideradas.length >= 5
      ? estimarProficiencia(consideradas, PRIORI[a.etapa][a.disciplina]).theta
      : null;

  await db
    .update(atividades)
    .set({
      status: "FINALIZADA",
      finalizadaEm: new Date(),
      acertos,
      totalItens: a.tipo === "TREINO" && lista.length > 0 ? lista.length : a.totalItens,
      proficienciaEstimada: prof,
    })
    .where(eq(atividades.id, a.id));

  // Atualiza proficiência incremental em todas as disciplinas tocadas pela atividade
  const disciplinasTocadas = new Set<Disciplina>([a.disciplina, ...lista.map((l) => l.disciplina)]);
  await Promise.all(
    [...disciplinasTocadas].map((d) => recalcularProficienciaAluno(a.alunoId, a.etapa, d).catch(() => null)),
  );
}

/* ---------------- Resultado ---------------- */

export async function resultadoAtividade(alunoId: string, atividadeId: string) {
  const a = await carregarAtividade(alunoId, atividadeId);
  if (!a) return null;
  const linhas = await db
    .select({
      ordem: atividadeItens.ordem,
      itemId: itens.id,
      comando: itens.comando,
      resolucao: itens.resolucaoComentada,
      correta: respostas.correta,
      alternativaId: respostas.alternativaId,
      habCodigo: habilidades.codigo,
      habDescricao: habilidades.descricao,
    })
    .from(atividadeItens)
    .innerJoin(itens, eq(itens.id, atividadeItens.itemId))
    .innerJoin(habilidades, eq(habilidades.id, itens.habilidadePrincipalId))
    .leftJoin(respostas, and(eq(respostas.atividadeId, atividadeItens.atividadeId), eq(respostas.itemId, atividadeItens.itemId)))
    .where(eq(atividadeItens.atividadeId, a.id))
    .orderBy(asc(atividadeItens.ordem));

  const ids = linhas.map((l) => l.itemId);
  const [alts, escala] = await Promise.all([
    ids.length ? db.select().from(alternativas).where(inArray(alternativas.itemId, ids)) : Promise.resolve([]),
    carregarEscala(),
  ]);
  const nivel = a.proficienciaEstimada != null ? nivelDaNota(a.proficienciaEstimada, escala.get(`${a.etapa}|${a.disciplina}`) ?? []) : undefined;

  return {
    atividade: a,
    nivel,
    questoes: linhas.map((l) => {
      const doItem = alts.filter((x) => x.itemId === l.itemId).sort((x, y) => x.letra.localeCompare(y.letra));
      const marcada = doItem.find((x) => x.id === l.alternativaId);
      return {
        ...l,
        letraMarcada: marcada?.letra ?? null,
        letraCorreta: doItem.find((x) => x.ehGabarito)?.letra ?? "?",
        diagnostico: marcada && !marcada.ehGabarito ? marcada.diagnostico : null,
      };
    }),
  };
}
