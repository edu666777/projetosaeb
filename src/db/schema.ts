import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { IlustracaoSpec } from "@/conteudo/ilustracao";

/* ------------------------------------------------------------------ */
/* Enums                                                              */
/* ------------------------------------------------------------------ */

export const etapaEnum = pgEnum("etapa", ["EF_5_ANO", "EF_9_ANO"]);
export const disciplinaEnum = pgEnum("disciplina", ["LINGUA_PORTUGUESA", "MATEMATICA"]);
export const tipoMatrizEnum = pgEnum("tipo_matriz", ["SAEB_2001", "SAEB_BNCC"]);
export const padraoEnum = pgEnum("padrao_desempenho", ["INSUFICIENTE", "BASICO", "PROFICIENTE", "AVANCADO"]);
export const dificuldadeEnum = pgEnum("nivel_dificuldade", ["FACIL", "MEDIO", "DIFICIL"]);
export const statusItemEnum = pgEnum("status_item", ["RASCUNHO", "EM_REVISAO", "APROVADO", "ARQUIVADO"]);
export const papelPedagogicoEnum = pgEnum("papel_pedagogico", ["FIXACAO", "PROPOSTO"]);
export const papelEnum = pgEnum("papel", ["ADMIN", "GESTOR", "PROFESSOR", "ALUNO"]);
export const tipoAtividadeEnum = pgEnum("tipo_atividade", [
  "TREINO",
  "SIMULADO",
  "ESTUDO",
  "MINI_SIMULADO",
  "REVISAO_ERROS",
]);
export const statusAtividadeEnum = pgEnum("status_atividade", ["EM_ANDAMENTO", "FINALIZADA"]);

export type TipoAtividade = (typeof tipoAtividadeEnum.enumValues)[number];
export type PapelPedagogico = (typeof papelPedagogicoEnum.enumValues)[number];

export type Etapa = (typeof etapaEnum.enumValues)[number];
export type Disciplina = (typeof disciplinaEnum.enumValues)[number];
export type Papel = (typeof papelEnum.enumValues)[number];
export type Padrao = (typeof padraoEnum.enumValues)[number];

const criadoEm = () => timestamp("criado_em", { withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------------ */
/* Conteúdo pedagógico (global, compartilhado por todas as redes)      */
/* ------------------------------------------------------------------ */

export const etapasConfig = pgTable("etapas_config", {
  etapa: etapaEnum("etapa").primaryKey(),
  nome: text("nome").notNull(),
  itensPorBloco: integer("itens_por_bloco").notNull(),
  blocosPorDisciplina: integer("blocos_por_disciplina").notNull(),
  numAlternativas: integer("num_alternativas").notNull(),
  tempoPorBlocoMin: integer("tempo_por_bloco_min").notNull(),
});

export const escalaNiveis = pgTable(
  "escala_niveis",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    etapa: etapaEnum("etapa").notNull(),
    disciplina: disciplinaEnum("disciplina").notNull(),
    nivel: integer("nivel").notNull(),
    notaMinima: real("nota_minima").notNull(),
    notaMaxima: real("nota_maxima"),
    padrao: padraoEnum("padrao").notNull(),
    descricao: text("descricao").notNull(),
  },
  (t) => [uniqueIndex("escala_uq").on(t.etapa, t.disciplina, t.nivel)],
);

export const habilidades = pgTable(
  "habilidades",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    etapa: etapaEnum("etapa").notNull(),
    disciplina: disciplinaEnum("disciplina").notNull(),
    tipoMatriz: tipoMatrizEnum("tipo_matriz").notNull(),
    codigo: text("codigo").notNull(),
    eixo: text("eixo").notNull(),
    eixoCognitivo: text("eixo_cognitivo"),
    descricao: text("descricao").notNull(),
    ineditaBncc: boolean("inedita_bncc").notNull().default(false),
    faixaSaebMin: real("faixa_saeb_min"),
    faixaSaebMax: real("faixa_saeb_max"),
    oQueCai: text("o_que_cai"),
    oQueNaoCai: text("o_que_nao_cai"),
    errosTipicos: text("erros_tipicos"),
    estrategiaDidatica: text("estrategia_didatica"),
    /** [{ codigoBncc, grauCorrespondencia, observacao }] */
    deParaBncc: jsonb("de_para_bncc").$type<{ codigoBncc: string; grauCorrespondencia: string; observacao: string | null }[]>().notNull().default([]),
    /** [{ codigo, tipoMatriz, prioridade }] — mesma etapa/disciplina */
    prerequisitos: jsonb("prerequisitos").$type<{ codigo: string; tipoMatriz: string; prioridade: number }[]>().notNull().default([]),
  },
  (t) => [uniqueIndex("habilidade_uq").on(t.etapa, t.disciplina, t.tipoMatriz, t.codigo)],
);

export const itens = pgTable(
  "itens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    codigoExterno: text("codigo_externo").notNull().unique(),
    etapa: etapaEnum("etapa").notNull(),
    disciplina: disciplinaEnum("disciplina").notNull(),
    papelPedagogico: papelPedagogicoEnum("papel_pedagogico").notNull().default("PROPOSTO"),
    status: statusItemEnum("status").notNull().default("RASCUNHO"),
    faixaEtariaSuporte: text("faixa_etaria_suporte"),
    tipoSuporte: text("tipo_suporte"),
    suporteMarkdown: text("suporte_markdown"),
    suporteImagemUrl: text("suporte_imagem_url"),
    suporteFonte: text("suporte_fonte"),
    ilustracaoSpec: jsonb("ilustracao_spec").$type<IlustracaoSpec | null>(),
    imagemPendente: boolean("imagem_pendente").notNull().default(false),
    briefingImagem: text("briefing_imagem"),
    comando: text("comando").notNull(),
    resolucaoComentada: text("resolucao_comentada"),
    ehItemAncora: boolean("eh_item_ancora").notNull().default(false),
    nivelDificuldade: dificuldadeEnum("nivel_dificuldade").notNull(),
    /** Parâmetros TRI (3PL). b na escala SAEB; a e c na métrica padrão. Estimados, não calibrados. */
    bSaeb: real("b_saeb").notNull(),
    aParam: real("a_param").notNull().default(1),
    cParam: real("c_param").notNull().default(0.2),
    habilidadePrincipalId: uuid("habilidade_principal_id").notNull().references(() => habilidades.id),
    criadoEm: criadoEm(),
  },
  (t) => [
    index("itens_escopo_idx").on(t.etapa, t.disciplina, t.status),
    index("itens_hab_idx").on(t.habilidadePrincipalId),
    index("itens_hab_papel_idx").on(t.habilidadePrincipalId, t.papelPedagogico, t.status),
  ],
);

export const itemHabilidades = pgTable(
  "item_habilidades",
  {
    itemId: uuid("item_id").notNull().references(() => itens.id, { onDelete: "cascade" }),
    habilidadeId: uuid("habilidade_id").notNull().references(() => habilidades.id),
    ehPrincipal: boolean("eh_principal").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.itemId, t.habilidadeId] }), index("item_hab_habilidade_idx").on(t.habilidadeId)],
);

export const alternativas = pgTable(
  "alternativas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id").notNull().references(() => itens.id, { onDelete: "cascade" }),
    letra: text("letra").notNull(),
    texto: text("texto").notNull(),
    ehGabarito: boolean("eh_gabarito").notNull().default(false),
    categoriaErro: text("categoria_erro"),
    diagnostico: text("diagnostico"),
    habilidadeRevisarId: uuid("habilidade_revisar_id").references(() => habilidades.id),
  },
  (t) => [uniqueIndex("alternativa_uq").on(t.itemId, t.letra)],
);

/* ------------------------------------------------------------------ */
/* Multi-tenant: rede (prefeitura) > escola > turma > aluno            */
/* ------------------------------------------------------------------ */

export const redes = pgTable("redes", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  municipio: text("municipio").notNull(),
  uf: text("uf").notNull(),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: criadoEm(),
});

export const escolas = pgTable(
  "escolas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    redeId: uuid("rede_id").notNull().references(() => redes.id),
    nome: text("nome").notNull(),
    codigoInep: text("codigo_inep"),
    criadoEm: criadoEm(),
  },
  (t) => [index("escolas_rede_idx").on(t.redeId)],
);

export const turmas = pgTable(
  "turmas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    escolaId: uuid("escola_id").notNull().references(() => escolas.id),
    nome: text("nome").notNull(),
    etapa: etapaEnum("etapa").notNull(),
    anoLetivo: integer("ano_letivo").notNull(),
    criadoEm: criadoEm(),
  },
  (t) => [index("turmas_escola_idx").on(t.escolaId)],
);

export const usuarios = pgTable(
  "usuarios",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** null apenas para ADMIN da plataforma */
    redeId: uuid("rede_id").references(() => redes.id),
    papel: papelEnum("papel").notNull(),
    nome: text("nome").notNull(),
    /** e-mail (equipe) ou usuário gerado (aluno). Sempre minúsculo. */
    login: text("login").notNull().unique(),
    senhaHash: text("senha_hash").notNull(),
    /** aluno pertence a uma turma */
    turmaId: uuid("turma_id").references(() => turmas.id),
    ativo: boolean("ativo").notNull().default(true),
    ultimoAcessoEm: timestamp("ultimo_acesso_em", { withTimezone: true }),
    criadoEm: criadoEm(),
  },
  (t) => [
    index("usuarios_turma_idx").on(t.turmaId),
    index("usuarios_rede_papel_idx").on(t.redeId, t.papel),
    index("usuarios_turma_ativo_idx").on(t.turmaId).where(sql`${t.ativo} = true and ${t.papel} = 'ALUNO'`),
    index("usuarios_rede_ativo_idx").on(t.redeId, t.papel).where(sql`${t.ativo} = true`),
  ],
);

export const professorTurmas = pgTable(
  "professor_turmas",
  {
    professorId: uuid("professor_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    turmaId: uuid("turma_id").notNull().references(() => turmas.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.professorId, t.turmaId] }), index("prof_turmas_turma_idx").on(t.turmaId)],
);

export const sessoes = pgTable(
  "sessoes",
  {
    /** sha256 do token do cookie */
    id: text("id").primaryKey(),
    usuarioId: uuid("usuario_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
    criadoEm: criadoEm(),
  },
  (t) => [index("sessoes_usuario_idx").on(t.usuarioId), index("sessoes_expira_idx").on(t.expiraEm)],
);

/* ------------------------------------------------------------------ */
/* Estudo: atividades (treino/simulado) e respostas                    */
/* ------------------------------------------------------------------ */

export const atividades = pgTable(
  "atividades",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    alunoId: uuid("aluno_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    tipo: tipoAtividadeEnum("tipo").notNull(),
    etapa: etapaEnum("etapa").notNull(),
    disciplina: disciplinaEnum("disciplina").notNull(),
    habilidadeId: uuid("habilidade_id").references(() => habilidades.id),
    papelEstudo: papelPedagogicoEnum("papel_estudo"),
    status: statusAtividadeEnum("status").notNull().default("EM_ANDAMENTO"),
    tempoLimiteMin: integer("tempo_limite_min"),
    totalItens: integer("total_itens").notNull().default(0),
    acertos: integer("acertos").notNull().default(0),
    proficienciaEstimada: real("proficiencia_estimada"),
    iniciadaEm: timestamp("iniciada_em", { withTimezone: true }).notNull().defaultNow(),
    finalizadaEm: timestamp("finalizada_em", { withTimezone: true }),
  },
  (t) => [
    index("atividades_aluno_idx").on(t.alunoId, t.iniciadaEm),
    index("atividades_aluno_status_idx").on(t.alunoId, t.status, t.iniciadaEm),
    index("atividades_aluno_tipo_status_idx").on(t.alunoId, t.tipo, t.status, t.iniciadaEm),
    uniqueIndex("atividades_estudo_aberto_uq")
      .on(t.alunoId, t.habilidadeId, t.papelEstudo)
      .where(sql`${t.tipo} = 'ESTUDO' and ${t.status} = 'EM_ANDAMENTO' and ${t.habilidadeId} is not null`),
  ],
);

/** Itens pré-sorteados de um simulado (ordem fixa). */
export const atividadeItens = pgTable(
  "atividade_itens",
  {
    atividadeId: uuid("atividade_id").notNull().references(() => atividades.id, { onDelete: "cascade" }),
    itemId: uuid("item_id").notNull().references(() => itens.id),
    ordem: integer("ordem").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.atividadeId, t.itemId] }),
    uniqueIndex("atividade_itens_ordem_uq").on(t.atividadeId, t.ordem),
  ],
);

export const respostas = pgTable(
  "respostas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    atividadeId: uuid("atividade_id").notNull().references(() => atividades.id, { onDelete: "cascade" }),
    alunoId: uuid("aluno_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    itemId: uuid("item_id").notNull().references(() => itens.id),
    alternativaId: uuid("alternativa_id").references(() => alternativas.id),
    /** desnormalizado para agregações rápidas nos painéis */
    habilidadeId: uuid("habilidade_id").notNull().references(() => habilidades.id),
    correta: boolean("correta").notNull(),
    tempoMs: integer("tempo_ms"),
    respondidaEm: timestamp("respondida_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("resposta_atividade_item_uq").on(t.atividadeId, t.itemId),
    index("respostas_aluno_item_em_idx").on(t.alunoId, t.itemId, t.respondidaEm),
    index("respostas_aluno_em_idx").on(t.alunoId, t.respondidaEm),
    index("respostas_aluno_hab_idx").on(t.alunoId, t.habilidadeId),
    index("respostas_respondida_em_idx").on(t.respondidaEm),
    index("respostas_alt_erro_idx").on(t.alternativaId).where(sql`${t.correta} = false`),
    index("respostas_hab_idx").on(t.habilidadeId),
  ],
);

/* ------------------------------------------------------------------ */
/* Caderno de Estudo (confere da biblioteca) e Revisão Espaçada       */
/* ------------------------------------------------------------------ */

export const estudoHabilidades = pgTable(
  "estudo_habilidades",
  {
    alunoId: uuid("aluno_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    habilidadeId: uuid("habilidade_id").notNull().references(() => habilidades.id, { onDelete: "cascade" }),
    teoriaLidaEm: timestamp("teoria_lida_em", { withTimezone: true }),
    /** Confere (✓) da biblioteca de conteúdos */
    concluidaEm: timestamp("concluida_em", { withTimezone: true }),
    concluidaManual: boolean("concluida_manual").notNull().default(false),
    /** Caixa de revisão espaçada (1..5 -> 1d, 3d, 7d, 14d, 30d) para o Mini Simulado Diário */
    caixaRevisao: integer("caixa_revisao").notNull().default(1),
    intervaloDias: integer("intervalo_dias").notNull().default(1),
    proximaRevisaoEm: timestamp("proxima_revisao_em", { withTimezone: true }),
    ultimaPraticaEm: timestamp("ultima_pratica_em", { withTimezone: true }),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.alunoId, t.habilidadeId] }),
    index("estudo_hab_revisao_idx").on(t.alunoId, t.proximaRevisaoEm),
    index("estudo_hab_concluidas_idx").on(t.alunoId).where(sql`${t.concluidaEm} is not null`),
  ],
);

export const cadernoErros = pgTable(
  "caderno_erros",
  {
    alunoId: uuid("aluno_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    itemId: uuid("item_id").notNull().references(() => itens.id, { onDelete: "cascade" }),
    habilidadeId: uuid("habilidade_id").notNull().references(() => habilidades.id),
    disciplina: disciplinaEnum("disciplina").notNull(),
    ultimaAlternativaId: uuid("ultima_alternativa_id").references(() => alternativas.id),
    /** Caixa de revisão espaçada (1: 1d, 2: 3d, 3: 7d, 4: superado) */
    caixaRevisao: integer("caixa_revisao").notNull().default(1),
    intervaloDias: integer("intervalo_dias").notNull().default(1),
    proximaRevisaoEm: timestamp("proxima_revisao_em", { withTimezone: true }).notNull(),
    errosTotal: integer("erros_total").notNull().default(1),
    acertosSeguidos: integer("acertos_seguidos").notNull().default(0),
    superadoEm: timestamp("superado_em", { withTimezone: true }),
    ultimoErroEm: timestamp("ultimo_erro_em", { withTimezone: true }).notNull().defaultNow(),
    ultimaRevisaoEm: timestamp("ultima_revisao_em", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.alunoId, t.itemId] }),
    index("caderno_erros_fila_idx").on(t.alunoId, t.superadoEm, t.proximaRevisaoEm),
    index("caderno_erros_ativos_idx").on(t.alunoId, t.proximaRevisaoEm).where(sql`${t.superadoEm} is null`),
  ],
);

/* ------------------------------------------------------------------ */
/* Escala municipal, segurança serverless e auditoria LGPD            */
/* ------------------------------------------------------------------ */

/** Proficiência TRI EAP materializada por aluno/etapa/disciplina (evita full-scan em RAM no painel /rede). */
export const alunoProficiencia = pgTable(
  "aluno_proficiencia",
  {
    alunoId: uuid("aluno_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    etapa: etapaEnum("etapa").notNull(),
    disciplina: disciplinaEnum("disciplina").notNull(),
    theta: real("theta").notNull(),
    erroPadrao: real("erro_padrao").notNull(),
    nItens: integer("n_itens").notNull(),
    nivel: integer("nivel"),
    padrao: padraoEnum("padrao"),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.alunoId, t.etapa, t.disciplina] }),
    index("aluno_prof_etapa_disc_idx").on(t.etapa, t.disciplina, t.padrao),
  ],
);

/** Rate limit persistente em Postgres (funciona em Vercel Serverless multi-instância e dev local). */
export const rateLimits = pgTable(
  "rate_limits",
  {
    chave: text("chave").primaryKey(),
    contagem: integer("contagem").notNull().default(1),
    janelaAte: timestamp("janela_ate", { withTimezone: true }).notNull(),
  },
  (t) => [index("rate_limits_janela_idx").on(t.janelaAte)],
);

/** Trilha de auditoria append-only para ações administrativas, auth e exportações nominais (LGPD). */
export const auditoriaEventos = pgTable(
  "auditoria_eventos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    atorId: uuid("ator_id").references(() => usuarios.id, { onDelete: "set null" }),
    atorPapel: papelEnum("ator_papel"),
    redeId: uuid("rede_id").references(() => redes.id, { onDelete: "set null" }),
    acao: text("acao").notNull(),
    alvoTipo: text("alvo_tipo"),
    alvoId: text("alvo_id"),
    ipHash: text("ip_hash"),
    metadados: jsonb("metadados").$type<Record<string, unknown>>().notNull().default({}),
    criadoEm: criadoEm(),
  },
  (t) => [
    index("auditoria_rede_em_idx").on(t.redeId, t.criadoEm),
    index("auditoria_ator_em_idx").on(t.atorId, t.criadoEm),
  ],
);

/* ------------------------------------------------------------------ */
/* Relations (para queries relacionais do Drizzle)                     */
/* ------------------------------------------------------------------ */

export const itensRelations = relations(itens, ({ many, one }) => ({
  alternativas: many(alternativas),
  habilidadePrincipal: one(habilidades, { fields: [itens.habilidadePrincipalId], references: [habilidades.id] }),
}));

export const alternativasRelations = relations(alternativas, ({ one }) => ({
  item: one(itens, { fields: [alternativas.itemId], references: [itens.id] }),
  habilidadeRevisar: one(habilidades, { fields: [alternativas.habilidadeRevisarId], references: [habilidades.id] }),
}));
