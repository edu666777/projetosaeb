import { migrate as migratePg } from "drizzle-orm/postgres-js/migrator";
import { createDb, fecharDb } from "../src/db/client";
import { carregarEnv } from "./_env";

carregarEnv();

async function main() {
  const url = process.env.DATABASE_URL ?? "pglite:./.data/pglite";
  const db = createDb(url);
  try {
    if (url.startsWith("pglite:")) {
      const { migrate } = await import("drizzle-orm/pglite/migrator");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await migrate(db as any, { migrationsFolder: "./drizzle" });
    } else {
      await migratePg(db, { migrationsFolder: "./drizzle" });
    }
    console.log("✔ Migrations aplicadas");
  } finally {
    await fecharDb(db);
  }
}

main().catch((e) => {
  const msg = String(e);
  if (msg.includes("pglite") || msg.includes("EPERM") || msg.includes("EBUSY") || msg.includes("_checkReady")) {
    console.error("✖ Não foi possível abrir o banco PGlite local. Se `npm run dev` estiver rodando, pare-o antes de rodar `npm run db:migrate`.");
  }
  console.error(e);
  process.exit(1);
});
