import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/db";
import { auditoriaEventos, type Papel } from "@/db/schema";

export function hashIp(ip: string | null | undefined): string | null {
  if (!ip || ip === "local") return null;
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

/**
 * Registra evento imutável na trilha de auditoria (LGPD / segurança administrativa).
 * Nunca lança exceção para não quebrar a ação principal em falhas transitórias de log.
 */
export async function registrarAuditoria(params: {
  atorId?: string | null;
  atorPapel?: Papel | null;
  redeId?: string | null;
  acao: string;
  alvoTipo?: string | null;
  alvoId?: string | null;
  ip?: string | null;
  metadados?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditoriaEventos).values({
      atorId: params.atorId ?? null,
      atorPapel: params.atorPapel ?? null,
      redeId: params.redeId ?? null,
      acao: params.acao,
      alvoTipo: params.alvoTipo ?? null,
      alvoId: params.alvoId ?? null,
      ipHash: hashIp(params.ip),
      metadados: params.metadados ?? {},
    });
  } catch (err) {
    console.error("[auditoria] falha ao registrar evento", params.acao, err);
  }
}
