CREATE TYPE "public"."nivel_dificuldade" AS ENUM('FACIL', 'MEDIO', 'DIFICIL');--> statement-breakpoint
CREATE TYPE "public"."disciplina" AS ENUM('LINGUA_PORTUGUESA', 'MATEMATICA');--> statement-breakpoint
CREATE TYPE "public"."etapa" AS ENUM('EF_5_ANO', 'EF_9_ANO');--> statement-breakpoint
CREATE TYPE "public"."padrao_desempenho" AS ENUM('INSUFICIENTE', 'BASICO', 'PROFICIENTE', 'AVANCADO');--> statement-breakpoint
CREATE TYPE "public"."papel" AS ENUM('ADMIN', 'GESTOR', 'PROFESSOR', 'ALUNO');--> statement-breakpoint
CREATE TYPE "public"."status_atividade" AS ENUM('EM_ANDAMENTO', 'FINALIZADA');--> statement-breakpoint
CREATE TYPE "public"."status_item" AS ENUM('RASCUNHO', 'EM_REVISAO', 'APROVADO', 'ARQUIVADO');--> statement-breakpoint
CREATE TYPE "public"."tipo_atividade" AS ENUM('TREINO', 'SIMULADO');--> statement-breakpoint
CREATE TYPE "public"."tipo_matriz" AS ENUM('SAEB_2001', 'SAEB_BNCC');--> statement-breakpoint
CREATE TABLE "alternativas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"item_id" uuid NOT NULL,
	"letra" text NOT NULL,
	"texto" text NOT NULL,
	"eh_gabarito" boolean DEFAULT false NOT NULL,
	"categoria_erro" text,
	"diagnostico" text,
	"habilidade_revisar_id" uuid
);
--> statement-breakpoint
CREATE TABLE "atividade_itens" (
	"atividade_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"ordem" integer NOT NULL,
	CONSTRAINT "atividade_itens_atividade_id_item_id_pk" PRIMARY KEY("atividade_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "atividades" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aluno_id" uuid NOT NULL,
	"tipo" "tipo_atividade" NOT NULL,
	"etapa" "etapa" NOT NULL,
	"disciplina" "disciplina" NOT NULL,
	"habilidade_id" uuid,
	"status" "status_atividade" DEFAULT 'EM_ANDAMENTO' NOT NULL,
	"tempo_limite_min" integer,
	"total_itens" integer DEFAULT 0 NOT NULL,
	"acertos" integer DEFAULT 0 NOT NULL,
	"proficiencia_estimada" real,
	"iniciada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"finalizada_em" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "escala_niveis" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"etapa" "etapa" NOT NULL,
	"disciplina" "disciplina" NOT NULL,
	"nivel" integer NOT NULL,
	"nota_minima" real NOT NULL,
	"nota_maxima" real,
	"padrao" "padrao_desempenho" NOT NULL,
	"descricao" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "escolas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rede_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"codigo_inep" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "etapas_config" (
	"etapa" "etapa" PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"itens_por_bloco" integer NOT NULL,
	"blocos_por_disciplina" integer NOT NULL,
	"num_alternativas" integer NOT NULL,
	"tempo_por_bloco_min" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "habilidades" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"etapa" "etapa" NOT NULL,
	"disciplina" "disciplina" NOT NULL,
	"tipo_matriz" "tipo_matriz" NOT NULL,
	"codigo" text NOT NULL,
	"eixo" text NOT NULL,
	"eixo_cognitivo" text,
	"descricao" text NOT NULL,
	"inedita_bncc" boolean DEFAULT false NOT NULL,
	"faixa_saeb_min" real,
	"faixa_saeb_max" real,
	"o_que_cai" text,
	"o_que_nao_cai" text,
	"erros_tipicos" text,
	"estrategia_didatica" text,
	"de_para_bncc" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"prerequisitos" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "item_habilidades" (
	"item_id" uuid NOT NULL,
	"habilidade_id" uuid NOT NULL,
	"eh_principal" boolean DEFAULT false NOT NULL,
	CONSTRAINT "item_habilidades_item_id_habilidade_id_pk" PRIMARY KEY("item_id","habilidade_id")
);
--> statement-breakpoint
CREATE TABLE "itens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"codigo_externo" text NOT NULL,
	"etapa" "etapa" NOT NULL,
	"disciplina" "disciplina" NOT NULL,
	"status" "status_item" DEFAULT 'RASCUNHO' NOT NULL,
	"faixa_etaria_suporte" text,
	"tipo_suporte" text,
	"suporte_markdown" text,
	"suporte_imagem_url" text,
	"suporte_fonte" text,
	"comando" text NOT NULL,
	"resolucao_comentada" text,
	"eh_item_ancora" boolean DEFAULT false NOT NULL,
	"nivel_dificuldade" "nivel_dificuldade" NOT NULL,
	"b_saeb" real NOT NULL,
	"a_param" real DEFAULT 1 NOT NULL,
	"c_param" real DEFAULT 0.2 NOT NULL,
	"habilidade_principal_id" uuid NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "itens_codigo_externo_unique" UNIQUE("codigo_externo")
);
--> statement-breakpoint
CREATE TABLE "professor_turmas" (
	"professor_id" uuid NOT NULL,
	"turma_id" uuid NOT NULL,
	CONSTRAINT "professor_turmas_professor_id_turma_id_pk" PRIMARY KEY("professor_id","turma_id")
);
--> statement-breakpoint
CREATE TABLE "redes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"municipio" text NOT NULL,
	"uf" text NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "respostas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"atividade_id" uuid NOT NULL,
	"aluno_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"alternativa_id" uuid,
	"habilidade_id" uuid NOT NULL,
	"correta" boolean NOT NULL,
	"tempo_ms" integer,
	"respondida_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessoes" (
	"id" text PRIMARY KEY NOT NULL,
	"usuario_id" uuid NOT NULL,
	"expira_em" timestamp with time zone NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "turmas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"escola_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"etapa" "etapa" NOT NULL,
	"ano_letivo" integer NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rede_id" uuid,
	"papel" "papel" NOT NULL,
	"nome" text NOT NULL,
	"login" text NOT NULL,
	"senha_hash" text NOT NULL,
	"turma_id" uuid,
	"ativo" boolean DEFAULT true NOT NULL,
	"ultimo_acesso_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_login_unique" UNIQUE("login")
);
--> statement-breakpoint
ALTER TABLE "alternativas" ADD CONSTRAINT "alternativas_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alternativas" ADD CONSTRAINT "alternativas_habilidade_revisar_id_habilidades_id_fk" FOREIGN KEY ("habilidade_revisar_id") REFERENCES "public"."habilidades"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atividade_itens" ADD CONSTRAINT "atividade_itens_atividade_id_atividades_id_fk" FOREIGN KEY ("atividade_id") REFERENCES "public"."atividades"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atividade_itens" ADD CONSTRAINT "atividade_itens_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atividades" ADD CONSTRAINT "atividades_aluno_id_usuarios_id_fk" FOREIGN KEY ("aluno_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atividades" ADD CONSTRAINT "atividades_habilidade_id_habilidades_id_fk" FOREIGN KEY ("habilidade_id") REFERENCES "public"."habilidades"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escolas" ADD CONSTRAINT "escolas_rede_id_redes_id_fk" FOREIGN KEY ("rede_id") REFERENCES "public"."redes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_habilidades" ADD CONSTRAINT "item_habilidades_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_habilidades" ADD CONSTRAINT "item_habilidades_habilidade_id_habilidades_id_fk" FOREIGN KEY ("habilidade_id") REFERENCES "public"."habilidades"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "itens" ADD CONSTRAINT "itens_habilidade_principal_id_habilidades_id_fk" FOREIGN KEY ("habilidade_principal_id") REFERENCES "public"."habilidades"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "professor_turmas" ADD CONSTRAINT "professor_turmas_professor_id_usuarios_id_fk" FOREIGN KEY ("professor_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "professor_turmas" ADD CONSTRAINT "professor_turmas_turma_id_turmas_id_fk" FOREIGN KEY ("turma_id") REFERENCES "public"."turmas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "respostas" ADD CONSTRAINT "respostas_atividade_id_atividades_id_fk" FOREIGN KEY ("atividade_id") REFERENCES "public"."atividades"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "respostas" ADD CONSTRAINT "respostas_aluno_id_usuarios_id_fk" FOREIGN KEY ("aluno_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "respostas" ADD CONSTRAINT "respostas_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "respostas" ADD CONSTRAINT "respostas_alternativa_id_alternativas_id_fk" FOREIGN KEY ("alternativa_id") REFERENCES "public"."alternativas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "respostas" ADD CONSTRAINT "respostas_habilidade_id_habilidades_id_fk" FOREIGN KEY ("habilidade_id") REFERENCES "public"."habilidades"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "turmas" ADD CONSTRAINT "turmas_escola_id_escolas_id_fk" FOREIGN KEY ("escola_id") REFERENCES "public"."escolas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_rede_id_redes_id_fk" FOREIGN KEY ("rede_id") REFERENCES "public"."redes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_turma_id_turmas_id_fk" FOREIGN KEY ("turma_id") REFERENCES "public"."turmas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "alternativa_uq" ON "alternativas" USING btree ("item_id","letra");--> statement-breakpoint
CREATE INDEX "atividades_aluno_idx" ON "atividades" USING btree ("aluno_id","iniciada_em");--> statement-breakpoint
CREATE UNIQUE INDEX "escala_uq" ON "escala_niveis" USING btree ("etapa","disciplina","nivel");--> statement-breakpoint
CREATE INDEX "escolas_rede_idx" ON "escolas" USING btree ("rede_id");--> statement-breakpoint
CREATE UNIQUE INDEX "habilidade_uq" ON "habilidades" USING btree ("etapa","disciplina","tipo_matriz","codigo");--> statement-breakpoint
CREATE INDEX "itens_escopo_idx" ON "itens" USING btree ("etapa","disciplina","status");--> statement-breakpoint
CREATE INDEX "itens_hab_idx" ON "itens" USING btree ("habilidade_principal_id");--> statement-breakpoint
CREATE UNIQUE INDEX "resposta_atividade_item_uq" ON "respostas" USING btree ("atividade_id","item_id");--> statement-breakpoint
CREATE INDEX "respostas_aluno_idx" ON "respostas" USING btree ("aluno_id");--> statement-breakpoint
CREATE INDEX "respostas_hab_idx" ON "respostas" USING btree ("habilidade_id");--> statement-breakpoint
CREATE INDEX "turmas_escola_idx" ON "turmas" USING btree ("escola_id");--> statement-breakpoint
CREATE INDEX "usuarios_turma_idx" ON "usuarios" USING btree ("turma_id");--> statement-breakpoint
CREATE INDEX "usuarios_rede_idx" ON "usuarios" USING btree ("rede_id");