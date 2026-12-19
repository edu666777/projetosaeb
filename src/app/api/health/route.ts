import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";

export const dynamic = "force-dynamic";

// Cache curto de 3s para evitar que floods em /api/health esgotem o pool do banco.
let ultimoCheck: { ok: boolean; em: number } | null = null;
const TTL_MS = 3_000;

export async function GET() {
  const agora = Date.now();
  if (ultimoCheck && agora - ultimoCheck.em < TTL_MS) {
    return NextResponse.json(
      { status: ultimoCheck.ok ? "ok" : "erro" },
      { status: ultimoCheck.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    await db.execute(sql`select 1`);
    ultimoCheck = { ok: true, em: agora };
    return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    ultimoCheck = { ok: false, em: agora };
    return NextResponse.json({ status: "erro" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
