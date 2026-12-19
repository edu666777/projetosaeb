"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { redes, usuarios } from "@/db/schema";
import { hashIp, registrarAuditoria } from "@/lib/auditoria";
import {
  criarSessao,
  encerrarSessao,
  estaBloqueadoRateLimit,
  extrairIpConfiavel,
  limparRateLimit,
  registrarFalhaRateLimit,
  rotaInicial,
} from "@/lib/auth";
import { conferirSenha, normalizarLogin } from "@/lib/credenciais";

// Hash scrypt pré-computado estático para mitigar enumeração por timing inclusive no cold-start
const HASH_FICTICIO =
  "scrypt$16384$8$1$0123456789abcdef0123456789abcdef$8c9a8d08e2676f786b97a66a35e9d9b4f839c72245f89695f2e7f4a4b4f3a1c2";

export type EstadoLogin = { erro?: string };

export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const login = normalizarLogin(String(form.get("login") ?? ""));
  const senha = String(form.get("senha") ?? "");
  if (!login || !senha) return { erro: "Informe usuário e senha." };
  if (login.length > 120 || senha.length > 128) return { erro: "Usuário ou senha incorretos." };

  const h = await headers();
  const ip = extrairIpConfiavel(h);
  const ipHash = hashIp(ip) ?? "local";

  const chaveConta = `login:conta:${login}`;
  const chaveIp = `login:ip:${ipHash}`;

  // Somente consulta (não bloqueia logins válidos em laboratórios escolares com NAT compartilhado)
  const bloqueado = await estaBloqueadoRateLimit([
    { chave: chaveConta, limite: 8 },
    { chave: chaveIp, limite: 100 },
  ]);
  if (bloqueado) {
    await registrarAuditoria({ acao: "LOGIN_BLOQUEADO", alvoTipo: "usuario", alvoId: login, ip });
    return { erro: "Muitas tentativas incorretas. Aguarde 15 minutos e tente novamente." };
  }

  const [u] = await db
    .select({
      id: usuarios.id,
      papel: usuarios.papel,
      redeId: usuarios.redeId,
      turmaId: usuarios.turmaId,
      ativo: usuarios.ativo,
      senhaHash: usuarios.senhaHash,
      redeAtiva: redes.ativo,
    })
    .from(usuarios)
    .leftJoin(redes, eq(redes.id, usuarios.redeId))
    .where(eq(usuarios.login, login))
    .limit(1);

  // Compara mesmo quando o usuário não existe para mitigar enumeração por tempo de resposta
  const ok = await conferirSenha(senha, u?.senhaHash ?? HASH_FICTICIO);
  const redeSuspensa = Boolean(u && u.redeId !== null && u.redeAtiva === false);

  if (!u || !ok || !u.ativo || redeSuspensa) {
    await Promise.all([
      registrarFalhaRateLimit(chaveConta),
      ip !== "local" ? registrarFalhaRateLimit(chaveIp) : Promise.resolve(0),
    ]);
    await registrarAuditoria({
      atorId: u?.id ?? null,
      atorPapel: u?.papel ?? null,
      redeId: u?.redeId ?? null,
      acao: "LOGIN_FALHA",
      alvoTipo: "usuario",
      alvoId: login,
      ip,
      metadados: { motivo: redeSuspensa ? "rede_inativa" : "credenciais_invalidas" },
    });
    return { erro: "Usuário ou senha incorretos." };
  }

  if (u.papel === "ALUNO" && !u.turmaId) {
    return { erro: "Sua conta ainda não está vinculada a uma turma. Peça ajuda ao seu professor." };
  }

  await limparRateLimit(chaveConta);
  await criarSessao(u.id, u.papel);
  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: u.redeId,
    acao: "LOGIN_OK",
    alvoTipo: "usuario",
    alvoId: u.id,
    ip,
  });
  redirect(rotaInicial(u.papel));
}

export async function sair() {
  await encerrarSessao();
  redirect("/login");
}
