/**
 * Cadastra uma nova prefeitura (rede municipal) e seu primeiro gestor.
 *
 * Uso:
 *   npm run rede:criar -- --nome "Prefeitura de Quixadá" --municipio "Quixadá" --uf CE --gestor "Maria Silva" --email "maria@quixada.ce.gov.br"
 */
import { eq } from "drizzle-orm";
import { createDb, fecharDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { gerarSenhaTemporaria, hashSenha, normalizarLogin } from "../src/lib/credenciais";
import { carregarEnv } from "./_env";

carregarEnv();

function lerArg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const nome = lerArg("--nome")?.trim();
  const municipio = lerArg("--municipio")?.trim();
  const uf = lerArg("--uf")?.trim().toUpperCase();
  const gestorNome = lerArg("--gestor")?.trim();
  const email = lerArg("--email") ? normalizarLogin(lerArg("--email")!) : undefined;

  if (!nome || !municipio || !uf || uf.length !== 2 || !gestorNome || !email || !email.includes("@")) {
    console.error(
      'Uso:\n  npm run rede:criar -- --nome "Secretaria de Educação" --municipio "Cidade" --uf CE --gestor "Nome" --email "gestor@cidade.gov.br"',
    );
    process.exit(1);
  }

  const db = createDb();
  const [existe] = await db.select({ id: s.usuarios.id }).from(s.usuarios).where(eq(s.usuarios.login, email)).limit(1);
  if (existe) {
    console.error(`✖ Já existe um usuário cadastrado com o e-mail ${email}.`);
    await fecharDb(db);
    process.exit(1);
  }

  const senha = gerarSenhaTemporaria();
  const senhaHash = await hashSenha(senha);

  const rede = await db.transaction(async (tx) => {
    const [r] = await tx.insert(s.redes).values({ nome, municipio, uf }).returning();
    await tx.insert(s.usuarios).values({
      redeId: r.id,
      papel: "GESTOR",
      nome: gestorNome,
      login: email,
      senhaHash,
    });
    return r;
  });

  console.log(`✔ Rede criada: ${rede.nome} (${rede.municipio}/${rede.uf})`);
  console.log(`  ID da rede      : ${rede.id}`);
  console.log(`  Gestor          : ${gestorNome}`);
  console.log(`  E-mail de acesso: ${email}`);
  console.log(`  Senha temporária: ${senha}`);
  await fecharDb(db);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
