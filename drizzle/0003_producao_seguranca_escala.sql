-- Onda 1 + Onda 2: tabelas de escala municipal (proficiência incremental),
-- rate limit persistente serverless, auditoria LGPD e índices compostos/parciais.

CREATE TABLE IF NOT EXISTS "aluno_proficiencia" (
  "aluno_id" uuid NOT NULL REFERENCES "usuarios"("id") ON DELETE CASCADE,
  "etapa" "etapa" NOT NULL,
  "disciplina" "disciplina" NOT NULL,
  "theta" real NOT NULL,
  "erro_padrao" real NOT NULL,
  "n_itens" integer NOT NULL,
  "nivel" integer,
  "padrao" "padrao_desempenho",
  "atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "aluno_proficiencia_aluno_id_etapa_disciplina_pk" PRIMARY KEY ("aluno_id", "etapa", "disciplina")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "aluno_prof_etapa_disc_idx" ON "aluno_proficiencia" ("etapa", "disciplina", "padrao");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "rate_limits" (
  "chave" text PRIMARY KEY NOT NULL,
  "contagem" integer DEFAULT 1 NOT NULL,
  "janela_ate" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "rate_limits_janela_idx" ON "rate_limits" ("janela_ate");
--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "auditoria_eventos" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "ator_id" uuid REFERENCES "usuarios"("id") ON DELETE SET NULL,
  "ator_papel" "papel",
  "rede_id" uuid REFERENCES "redes"("id") ON DELETE SET NULL,
  "acao" text NOT NULL,
  "alvo_tipo" text,
  "alvo_id" text,
  "ip_hash" text,
  "metadados" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "auditoria_rede_em_idx" ON "auditoria_eventos" ("rede_id", "criado_em");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "auditoria_ator_em_idx" ON "auditoria_eventos" ("ator_id", "criado_em");
--> statement-breakpoint

-- Remove índices 100% redundantes (cobertos por prefixo de índices compostos)
DROP INDEX IF EXISTS "respostas_aluno_idx";
--> statement-breakpoint
DROP INDEX IF EXISTS "usuarios_rede_idx";
--> statement-breakpoint

-- Índices compostos e parciais para escala municipal
CREATE INDEX IF NOT EXISTS "respostas_aluno_hab_idx" ON "respostas" ("aluno_id", "habilidade_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "respostas_respondida_em_idx" ON "respostas" ("respondida_em");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "respostas_alt_erro_idx" ON "respostas" ("alternativa_id") WHERE "correta" = false;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "caderno_erros_ativos_idx" ON "caderno_erros" ("aluno_id", "proxima_revisao_em") WHERE "superado_em" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "estudo_hab_concluidas_idx" ON "estudo_habilidades" ("aluno_id") WHERE "concluida_em" IS NOT NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "atividades_aluno_tipo_status_idx" ON "atividades" ("aluno_id", "tipo", "status", "iniciada_em");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "usuarios_turma_ativo_idx" ON "usuarios" ("turma_id") WHERE "ativo" = true AND "papel" = 'ALUNO';
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "usuarios_rede_ativo_idx" ON "usuarios" ("rede_id", "papel") WHERE "ativo" = true;
--> statement-breakpoint

-- Integridade contra condições de corrida (limpa eventuais duplicatas antigas antes do índice único)
DELETE FROM "atividade_itens" a
USING "atividade_itens" b
WHERE a.ctid < b.ctid AND a."atividade_id" = b."atividade_id" AND a."ordem" = b."ordem";
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "atividade_itens_ordem_uq" ON "atividade_itens" ("atividade_id", "ordem");
--> statement-breakpoint

UPDATE "atividades" a
SET "status" = 'FINALIZADA', "finalizada_em" = COALESCE(a."finalizada_em", now())
WHERE a."tipo" = 'ESTUDO'
  AND a."status" = 'EM_ANDAMENTO'
  AND a."habilidade_id" IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM "atividades" b
    WHERE b."aluno_id" = a."aluno_id"
      AND b."habilidade_id" = a."habilidade_id"
      AND b."tipo" = 'ESTUDO'
      AND b."status" = 'EM_ANDAMENTO'
      AND (b."iniciada_em" > a."iniciada_em" OR (b."iniciada_em" = a."iniciada_em" AND b."id" > a."id"))
  );
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "atividades_estudo_aberto_uq"
  ON "atividades" ("aluno_id", "habilidade_id")
  WHERE "tipo" = 'ESTUDO' AND "status" = 'EM_ANDAMENTO' AND "habilidade_id" IS NOT NULL;
