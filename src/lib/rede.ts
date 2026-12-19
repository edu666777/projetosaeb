import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { redes } from "@/db/schema";
import type { UsuarioSessao } from "./auth";

/**
 * Resolve qual rede o GESTOR ou ADMIN está operando (estritamente fail-closed).
 * - GESTOR: travado exclusivamente na própria rede ativa.
 * - ADMIN: pode escolher qualquer rede; se passar `redeIdOpcional` inválido, retorna `rede: null` (nunca cai em `todas[0]`).
 * - Qualquer outro papel: retorna `rede: null`.
 */
export async function resolverRede(u: UsuarioSessao, redeIdOpcional?: string | null) {
  if (u.papel === "GESTOR") {
    if (!u.redeId) return { rede: null, todasRedes: [] };
    const [r] = await db
      .select()
      .from(redes)
      .where(and(eq(redes.id, u.redeId), eq(redes.ativo, true)))
      .limit(1);
    return { rede: r ?? null, todasRedes: r ? [r] : [] };
  }

  if (u.papel !== "ADMIN") {
    return { rede: null, todasRedes: [] };
  }

  const todas = await db.select().from(redes).orderBy(asc(redes.nome));
  if (redeIdOpcional) {
    const escolhida = todas.find((r) => r.id === redeIdOpcional) ?? null;
    return { rede: escolhida, todasRedes: todas };
  }
  return { rede: todas[0] ?? null, todasRedes: todas };
}
