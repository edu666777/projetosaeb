import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { escolas, turmas } from "@/db/schema";
import { exigirUsuario } from "./auth";

/** Aluno logado + etapa/turma/escola dele (memoizado por requisição). */
export const exigirAluno = cache(async () => {
  const u = await exigirUsuario("ALUNO");
  if (!u.turmaId) redirect("/sem-turma");
  const [t] = await db
    .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, escolaNome: escolas.nome })
    .from(turmas)
    .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
    .where(eq(turmas.id, u.turmaId))
    .limit(1);
  if (!t) redirect("/sem-turma");
  return { usuario: u, turma: t, etapa: t.etapa };
});
