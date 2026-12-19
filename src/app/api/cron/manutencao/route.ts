import { timingSafeEqual } from "node:crypto";
import { and, eq, lt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { atividades, rateLimits, sessoes } from "@/db/schema";

export const dynamic = "force-dynamic";

function autorizado(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const auth = req.headers.get("authorization") ?? "";
  const esperado = `Bearer ${secret}`;
  const a = Buffer.from(auth);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Endpoint de manutenção periódica (compatível com Vercel Cron).
 * Limpa sessões expiradas, limpa janelas antigas de rate limit e encerra simulados com tempo esgotado.
 */
export async function GET(req: Request) {
  if (!autorizado(req)) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const agora = new Date();
  const [sessoesRemovidas, rlRemovidos, simuladosEncerrados] = await Promise.all([
    db.delete(sessoes).where(lt(sessoes.expiraEm, agora)).returning({ id: sessoes.id }),
    db.delete(rateLimits).where(lt(rateLimits.janelaAte, agora)).returning({ chave: rateLimits.chave }),
    db
      .update(atividades)
      .set({ status: "FINALIZADA", finalizadaEm: agora })
      .where(
        and(
          eq(atividades.status, "EM_ANDAMENTO"),
          sql`${atividades.tempoLimiteMin} is not null`,
          sql`${atividades.iniciadaEm} + (${atividades.tempoLimiteMin} * interval '1 minute') + interval '5 minutes' < now()`,
        ),
      )
      .returning({ id: atividades.id }),
  ]);

  return NextResponse.json(
    {
      status: "ok",
      sessoesRemovidas: sessoesRemovidas.length,
      rateLimitsRemovidos: rlRemovidos.length,
      simuladosEncerrados: simuladosEncerrados.length,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
