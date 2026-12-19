import "server-only";
import { createDb, type Db } from "./client";

/**
 * Singleton preguiçoso (lazy) do banco para o app Next.js.
 * - Só abre conexão (Postgres ou PGlite) na primeira consulta real, evitando
 *   locks/conexões durante `next build` (que importa módulos em múltiplos workers).
 * - Em dev, guarda a instância em globalThis para sobreviver ao hot-reload.
 */
const g = globalThis as unknown as { __saebDbV2?: Db };

function instancia(): Db {
  return (g.__saebDbV2 ??= createDb());
}

export const db: Db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    const inst = instancia();
    const val = Reflect.get(inst, prop, receiver);
    return typeof val === "function" ? val.bind(inst) : val;
  },
});
