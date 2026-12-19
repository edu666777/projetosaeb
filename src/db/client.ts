import fs from "node:fs";
import path from "node:path";
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

const fechadores = new WeakMap<object, () => Promise<void>>();

/**
 * Fecha a conexão/instância subjacente (importante nos scripts CLI para que
 * o PGlite faça flush do WAL e remova `postmaster.pid` de forma limpa).
 */
export async function fecharDb(db: Db) {
  const fn = fechadores.get(db);
  if (fn) await fn();
}

function ehHostLocal(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

/**
 * DATABASE_URL:
 *  - "postgres://..." / "postgresql://..."  → Postgres real (produção: Supabase, Neon, RDS...)
 *  - "pglite:./.data/pglite" (dev local)     → Postgres embutido (WASM), bloqueado em produção
 *
 * Configurado para compatibilidade nativa com Vercel Serverless + Supabase Transaction Pooler (porta 6543).
 */
export function createDb(urlArg?: string): Db {
  const isProd = process.env.NODE_ENV === "production";
  const url = urlArg ?? process.env.DATABASE_URL ?? (isProd ? "" : "pglite:./.data/pglite");

  if (isProd && (!url || url.startsWith("pglite:"))) {
    throw new Error(
      "DATABASE_URL PostgreSQL obrigatória em produção (PGlite local não é permitido em produção).",
    );
  }

  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const postgres = require("postgres") as typeof import("postgres");
    const maxRaw = Number(process.env.DB_POOL_MAX ?? (isProd ? 5 : 10));
    const max = Number.isFinite(maxRaw) && maxRaw >= 1 && maxRaw <= 100 ? Math.floor(maxRaw) : isProd ? 5 : 10;
    const desabilitarSsl = /[?&]sslmode=disable\b/i.test(url) || ehHostLocal(url);

    const client = postgres(url, {
      max,
      prepare: false, // Obrigatório para Supavisor / PgBouncer em Transaction Pooling
      idle_timeout: 20,
      connect_timeout: 10,
      max_lifetime: 60 * 30,
      ...(isProd && !desabilitarSsl ? { ssl: "require" as const } : {}),
    });
    const db = drizzlePg(client, { schema });
    fechadores.set(db, () => client.end({ timeout: 5 }));
    return db;
  }

  if (url.startsWith("pglite:")) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PGlite } = require("@electric-sql/pglite") as typeof import("@electric-sql/pglite");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { drizzle } = require("drizzle-orm/pglite") as typeof import("drizzle-orm/pglite");
    const dir = url.slice("pglite:".length) || "./.data/pglite";
    fs.mkdirSync(dir, { recursive: true });

    // Apenas no Windows (ex.: pasta sob OneDrive), remove flag ReadOnly que causa EACCES no WASM.
    if (process.platform === "win32") {
      const garantirGravavel = (alvo: string) => {
        try {
          fs.chmodSync(alvo, 0o700);
        } catch {
          return;
        }
        let entradas: fs.Dirent[];
        try {
          entradas = fs.readdirSync(alvo, { withFileTypes: true });
        } catch {
          return;
        }
        for (const e of entradas) {
          const p = path.join(alvo, e.name);
          if (e.isDirectory()) garantirGravavel(p);
          else {
            try {
              fs.chmodSync(p, 0o600);
            } catch {}
          }
        }
      };
      garantirGravavel(dir);
    }

    // Limpa `postmaster.pid` deixado por encerramento abrupto do `next dev`.
    const pidFile = path.join(dir, "postmaster.pid");
    if (fs.existsSync(pidFile)) {
      try {
        fs.unlinkSync(pidFile);
      } catch {}
    }

    const client = new PGlite(dir);
    const db = drizzle(client, { schema }) as unknown as Db;
    let fechado = false;
    const close = async () => {
      if (fechado) return;
      fechado = true;
      await client.close().catch(() => {});
    };
    fechadores.set(db, close);
    return db;
  }

  throw new Error("DATABASE_URL não suportada: informe uma URL postgres://, postgresql:// ou pglite:.");
}
