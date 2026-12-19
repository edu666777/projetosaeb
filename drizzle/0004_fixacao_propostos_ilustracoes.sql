-- Migração 0004: Separação pedagógica (Fixação vs Exercícios Propostos),
-- suporte a ilustrações SVG paramétricas e fila de imagens reais futuras.

DO $$ BEGIN
  CREATE TYPE "public"."papel_pedagogico" AS ENUM('FIXACAO', 'PROPOSTO');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

ALTER TABLE "itens"
  ADD COLUMN IF NOT EXISTS "papel_pedagogico" "papel_pedagogico" DEFAULT 'PROPOSTO' NOT NULL,
  ADD COLUMN IF NOT EXISTS "ilustracao_spec" jsonb,
  ADD COLUMN IF NOT EXISTS "imagem_pendente" boolean DEFAULT false NOT NULL,
  ADD COLUMN IF NOT EXISTS "briefing_imagem" text;
--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "itens_hab_papel_idx"
  ON "itens" USING btree ("habilidade_principal_id", "papel_pedagogico", "status");
--> statement-breakpoint

ALTER TABLE "atividades"
  ADD COLUMN IF NOT EXISTS "papel_estudo" "papel_pedagogico";
--> statement-breakpoint

-- Backfill de sessões ESTUDO abertas legadas para PROPOSTO antes de recriar o índice único por (aluno, habilidade, papel)
UPDATE "atividades"
SET "papel_estudo" = 'PROPOSTO'
WHERE "tipo" = 'ESTUDO' AND "papel_estudo" IS NULL;
--> statement-breakpoint

DROP INDEX IF EXISTS "atividades_estudo_aberto_uq";
--> statement-breakpoint

CREATE UNIQUE INDEX IF NOT EXISTS "atividades_estudo_aberto_uq"
  ON "atividades" USING btree ("aluno_id", "habilidade_id", "papel_estudo")
  WHERE "tipo" = 'ESTUDO' AND "status" = 'EM_ANDAMENTO' AND "habilidade_id" IS NOT NULL;
