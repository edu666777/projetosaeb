CREATE INDEX "atividades_aluno_status_idx" ON "atividades" USING btree ("aluno_id","status","iniciada_em");--> statement-breakpoint
CREATE INDEX "item_hab_habilidade_idx" ON "item_habilidades" USING btree ("habilidade_id");--> statement-breakpoint
CREATE INDEX "prof_turmas_turma_idx" ON "professor_turmas" USING btree ("turma_id");--> statement-breakpoint
CREATE INDEX "respostas_aluno_item_em_idx" ON "respostas" USING btree ("aluno_id","item_id","respondida_em");--> statement-breakpoint
CREATE INDEX "respostas_aluno_em_idx" ON "respostas" USING btree ("aluno_id","respondida_em");--> statement-breakpoint
CREATE INDEX "sessoes_usuario_idx" ON "sessoes" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "sessoes_expira_idx" ON "sessoes" USING btree ("expira_em");--> statement-breakpoint
CREATE INDEX "usuarios_rede_papel_idx" ON "usuarios" USING btree ("rede_id","papel");