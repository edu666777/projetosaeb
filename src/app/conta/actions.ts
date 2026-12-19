"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { usuarios } from "@/db/schema";
import { registrarAuditoria } from "@/lib/auditoria";
import {
  criarSessao,
  estaBloqueadoRateLimit,
  exigirUsuario,
  extrairIpConfiavel,
  limparRateLimit,
  registrarFalhaRateLimit,
  revogarOutrasSessoes,
} from "@/lib/auth";
import { conferirSenha, hashSenha } from "@/lib/credenciais";

export type EstadoSenha = { ok?: string; erro?: string };

export async function acaoAlterarSenha(_: EstadoSenha, form: FormData): Promise<EstadoSenha> {
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  const atual = String(form.get("atual") ?? "");
  const nova = String(form.get("nova") ?? "");
  const confirmar = String(form.get("confirmar") ?? "");

  if (!atual || !nova || !confirmar) return { erro: "Preencha todos os campos." };
  if (nova.trim().length < 8) return { erro: "A nova senha deve ter pelo menos 8 caracteres (sem apenas espaços)." };
  if (nova.length > 128 || atual.length > 128) return { erro: "Senha muito longa (máximo 128 caracteres)." };
  if (nova !== confirmar) return { erro: "A confirmação não confere com a nova senha." };
  if (nova === atual) return { erro: "A nova senha deve ser diferente da senha atual." };

  const chaveRl = `conta:senha:${u.id}`;
  if (await estaBloqueadoRateLimit([{ chave: chaveRl, limite: 6 }])) {
    return { erro: "Muitas tentativas incorretas. Aguarde 15 minutos para tentar novamente." };
  }

  const [reg] = await db.select({ senhaHash: usuarios.senhaHash }).from(usuarios).where(eq(usuarios.id, u.id)).limit(1);
  if (!reg || !(await conferirSenha(atual, reg.senhaHash))) {
    await registrarFalhaRateLimit(chaveRl);
    return { erro: "Senha atual incorreta." };
  }

  await limparRateLimit(chaveRl);
  const novoHash = await hashSenha(nova);
  await db.update(usuarios).set({ senhaHash: novoHash }).where(eq(usuarios.id, u.id));

  // Rotaciona a sessão atual e revoga todas as outras sessões abertas em outros dispositivos
  const novaSessaoId = await criarSessao(u.id, u.papel);
  await revogarOutrasSessoes(u.id, novaSessaoId);

  const ip = extrairIpConfiavel(await headers());
  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: u.redeId,
    acao: "SENHA_ALTERADA",
    alvoTipo: "usuario",
    alvoId: u.id,
    ip,
  });

  return { ok: "Senha alterada com sucesso! Outras sessões ativas foram encerradas." };
}
