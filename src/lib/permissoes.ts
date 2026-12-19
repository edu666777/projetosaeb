import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { escolas, professorTurmas, turmas } from "@/db/schema";
import type { UsuarioSessao } from "./auth";

/**
 * Regras de acesso multi-tenant:
 *  - ADMIN: tudo
 *  - GESTOR: tudo da própria rede
 *  - PROFESSOR: apenas turmas vinculadas
 *  - ALUNO: apenas os próprios dados
 */
export async function turmaVisivel(u: UsuarioSessao, turmaId: string) {
  const [t] = await db
    .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, anoLetivo: turmas.anoLetivo, escolaId: turmas.escolaId, escolaNome: escolas.nome, redeId: escolas.redeId })
    .from(turmas)
    .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
    .where(eq(turmas.id, turmaId))
    .limit(1);
  if (!t) return null;
  if (u.papel === "ADMIN") return t;
  if (u.papel === "GESTOR") return t.redeId === u.redeId ? t : null;
  if (u.papel === "PROFESSOR") {
    const [v] = await db
      .select()
      .from(professorTurmas)
      .where(and(eq(professorTurmas.professorId, u.id), eq(professorTurmas.turmaId, turmaId)))
      .limit(1);
    return v ? t : null;
  }
  return null;
}

/** Igual a turmaVisivel, mas responde 404 quando não há acesso (não revela existência). */
export async function exigirTurma(u: UsuarioSessao, turmaId: string) {
  const t = await turmaVisivel(u, turmaId);
  if (!t) notFound();
  return t;
}

export async function idsTurmasDoProfessor(professorId: string): Promise<string[]> {
  const rows = await db.select({ id: professorTurmas.turmaId }).from(professorTurmas).where(eq(professorTurmas.professorId, professorId));
  return rows.map((r) => r.id);
}

export async function escolaDaRede(redeId: string, escolaId: string) {
  const [e] = await db.select().from(escolas).where(and(eq(escolas.id, escolaId), eq(escolas.redeId, redeId))).limit(1);
  return e ?? null;
}

export async function turmasDaRede(redeId: string, ids?: string[]) {
  const cond = ids ? and(eq(escolas.redeId, redeId), inArray(turmas.id, ids)) : eq(escolas.redeId, redeId);
  return db
    .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, anoLetivo: turmas.anoLetivo, escolaId: escolas.id, escolaNome: escolas.nome })
    .from(turmas)
    .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
    .where(cond)
    .orderBy(escolas.nome, turmas.nome);
}
