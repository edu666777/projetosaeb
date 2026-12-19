ALTER TYPE "public"."tipo_atividade" ADD VALUE IF NOT EXISTS 'ESTUDO';
--> statement-breakpoint
ALTER TYPE "public"."tipo_atividade" ADD VALUE IF NOT EXISTS 'MINI_SIMULADO';
--> statement-breakpoint
ALTER TYPE "public"."tipo_atividade" ADD VALUE IF NOT EXISTS 'REVISAO_ERROS';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "estudo_habilidades" (
	"aluno_id" uuid NOT NULL,
	"habilidade_id" uuid NOT NULL,
	"teoria_lida_em" timestamp with time zone,
	"concluida_em" timestamp with time zone,
	"concluida_manual" boolean DEFAULT false NOT NULL,
	"caixa_revisao" integer DEFAULT 1 NOT NULL,
	"intervalo_dias" integer DEFAULT 1 NOT NULL,
	"proxima_revisao_em" timestamp with time zone,
	"ultima_pratica_em" timestamp with time zone,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "estudo_habilidades_aluno_id_habilidade_id_pk" PRIMARY KEY("aluno_id","habilidade_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "caderno_erros" (
	"aluno_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"habilidade_id" uuid NOT NULL,
	"disciplina" "disciplina" NOT NULL,
	"ultima_alternativa_id" uuid,
	"caixa_revisao" integer DEFAULT 1 NOT NULL,
	"intervalo_dias" integer DEFAULT 1 NOT NULL,
	"proxima_revisao_em" timestamp with time zone NOT NULL,
	"erros_total" integer DEFAULT 1 NOT NULL,
	"acertos_seguidos" integer DEFAULT 0 NOT NULL,
	"superado_em" timestamp with time zone,
	"ultimo_erro_em" timestamp with time zone DEFAULT now() NOT NULL,
	"ultima_revisao_em" timestamp with time zone,
	CONSTRAINT "caderno_erros_aluno_id_item_id_pk" PRIMARY KEY("aluno_id","item_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "estudo_habilidades" ADD CONSTRAINT "estudo_habilidades_aluno_id_usuarios_id_fk" FOREIGN KEY ("aluno_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "estudo_habilidades" ADD CONSTRAINT "estudo_habilidades_habilidade_id_habilidades_id_fk" FOREIGN KEY ("habilidade_id") REFERENCES "public"."habilidades"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "caderno_erros" ADD CONSTRAINT "caderno_erros_aluno_id_usuarios_id_fk" FOREIGN KEY ("aluno_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "caderno_erros" ADD CONSTRAINT "caderno_erros_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "caderno_erros" ADD CONSTRAINT "caderno_erros_habilidade_id_habilidades_id_fk" FOREIGN KEY ("habilidade_id") REFERENCES "public"."habilidades"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "caderno_erros" ADD CONSTRAINT "caderno_erros_ultima_alternativa_id_alternativas_id_fk" FOREIGN KEY ("ultima_alternativa_id") REFERENCES "public"."alternativas"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "estudo_hab_revisao_idx" ON "estudo_habilidades" USING btree ("aluno_id","proxima_revisao_em");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "caderno_erros_fila_idx" ON "caderno_erros" USING btree ("aluno_id","superado_em","proxima_revisao_em");
