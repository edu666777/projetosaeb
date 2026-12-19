"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { sessoes, usuarios } from "@/db/schema";
import { registrarAuditoria } from "@/lib/auditoria";
import { exigirUsuario, extrairIpConfiavel } from "@/lib/auth";
import { sanitizarTextoUmaLinha } from "@/lib/constantes-saeb";
import { gerarLoginAluno, gerarSenhaAluno, hashSenha } from "@/lib/credenciais";
import { normalizarListaNomes } from "@/lib/pedagogico-professor";
import { exigirTurma } from "@/lib/permissoes";

export type CredencialGerada = { nome: string; login: string; senha: string };
export type ResultadoLote = { criadas?: CredencialGerada[]; erro?: string };

/**
 * Gera logins únicos para um lote inteiro em 1–3 queries (`IN (...)`),
 * evitando o padrão N+1 de consultas individuais por aluno.
 */
async function gerarLoginsUnicosEmLote(nomes: string[]): Promise<string[]> {
  const usados = new Set<string>();
  const candidatos = nomes.map((nome) => {
    let login = gerarLoginAluno(nome);
    while (usados.has(login)) login = gerarLoginAluno(nome);
    usados.add(login);
    return login;
  });

  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const existentes = await db
      .select({ login: usuarios.login })
      .from(usuarios)
      .where(inArray(usuarios.login, candidatos));
    if (!existentes.length) return candidatos;

    const ocupados = new Set(existentes.map((e) => e.login));
    for (let i = 0; i < candidatos.length; i++) {
      if (ocupados.has(candidatos[i])) {
        let novo = gerarLoginAluno(nomes[i]);
        while (usados.has(novo) || ocupados.has(novo)) novo = gerarLoginAluno(nomes[i]);
        usados.add(novo);
        candidatos[i] = novo;
      }
    }
  }
  return candidatos;
}

/** Calcula hashes scrypt em paralelo controlado (threadpool C++ nativo). */
async function hashEmLote(senhas: string[], concorrencia = 10): Promise<string[]> {
  const out = new Array<string>(senhas.length);
  for (let i = 0; i < senhas.length; i += concorrencia) {
    const fatia = senhas.slice(i, i + concorrencia);
    const hashes = await Promise.all(fatia.map((s) => hashSenha(s)));
    for (let j = 0; j < hashes.length; j++) out[i + j] = hashes[j];
  }
  return out;
}

export async function acaoCriarAlunos(_: ResultadoLote, form: FormData): Promise<ResultadoLote> {
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  const parsedTurma = z.string().uuid().safeParse(form.get("turmaId"));
  if (!parsedTurma.success) return { erro: "Turma inválida." };
  const turma = await exigirTurma(u, parsedTurma.data);

  const bruto = String(form.get("nomes") ?? "");
  const nomes = normalizarListaNomes(bruto).map((n) => sanitizarTextoUmaLinha(n).slice(0, 120));

  if (!nomes.length) return { erro: "Informe pelo menos um nome (um aluno por linha)." };
  if (nomes.length > 100) return { erro: "Cadastre no máximo 100 alunos por vez." };

  const senhas = nomes.map(() => gerarSenhaAluno());
  const [logins, hashes] = await Promise.all([gerarLoginsUnicosEmLote(nomes), hashEmLote(senhas)]);

  const criadas: CredencialGerada[] = nomes.map((nome, i) => ({
    nome,
    login: logins[i],
    senha: senhas[i],
  }));

  try {
    await db.transaction(async (tx) => {
      await tx.insert(usuarios).values(
        nomes.map((nome, i) => ({
          redeId: turma.redeId,
          papel: "ALUNO" as const,
          nome,
          login: logins[i],
          senhaHash: hashes[i],
          turmaId: turma.id,
        })),
      );
    });
  } catch (err) {
    console.error("[acaoCriarAlunos] falha ao gravar lote", err);
    return { erro: "Não foi possível concluir o cadastro do lote. Nenhum aluno parcial foi salvo; tente novamente." };
  }

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: turma.redeId,
    acao: "ALUNOS_CRIADOS_LOTE",
    alvoTipo: "turma",
    alvoId: turma.id,
    ip: extrairIpConfiavel(await headers()),
    metadados: { quantidade: criadas.length },
  });

  revalidatePath(`/professor/turma/${turma.id}`);
  return { criadas };
}

export async function acaoRedefinirSenhaAluno(
  turmaId: string,
  alunoId: string,
): Promise<{ credencial?: CredencialGerada; erro?: string }> {
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  const parsed = z.object({ turmaId: z.string().uuid(), alunoId: z.string().uuid() }).safeParse({ turmaId, alunoId });
  if (!parsed.success) return { erro: "Identificador inválido." };

  const turma = await exigirTurma(u, parsed.data.turmaId);
  const id = parsed.data.alunoId;

  const [aluno] = await db
    .select({ id: usuarios.id, nome: usuarios.nome, login: usuarios.login })
    .from(usuarios)
    .where(and(eq(usuarios.id, id), eq(usuarios.turmaId, turma.id), eq(usuarios.papel, "ALUNO")))
    .limit(1);
  if (!aluno) return { erro: "Aluno não encontrado nesta turma." };

  const senha = gerarSenhaAluno();
  const senhaHash = await hashSenha(senha);
  await db.transaction(async (tx) => {
    await tx.update(usuarios).set({ senhaHash }).where(and(eq(usuarios.id, aluno.id), eq(usuarios.turmaId, turma.id)));
    await tx.delete(sessoes).where(eq(sessoes.usuarioId, aluno.id));
  });

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: turma.redeId,
    acao: "SENHA_ALUNO_REDEFINIDA",
    alvoTipo: "usuario",
    alvoId: aluno.id,
    ip: extrairIpConfiavel(await headers()),
    metadados: { turmaId: turma.id },
  });

  return { credencial: { nome: aluno.nome, login: aluno.login, senha } };
}

export async function acaoAlternarAtivoAluno(
  turmaId: string,
  alunoId: string,
  ativo: boolean,
): Promise<{ erro?: string }> {
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  const parsed = z
    .object({ turmaId: z.string().uuid(), alunoId: z.string().uuid(), ativo: z.boolean() })
    .safeParse({ turmaId, alunoId, ativo });
  if (!parsed.success) return { erro: "Parâmetros inválidos." };

  const turma = await exigirTurma(u, parsed.data.turmaId);
  const id = parsed.data.alunoId;

  const atualizou = await db.transaction(async (tx) => {
    const rows = await tx
      .update(usuarios)
      .set({ ativo: parsed.data.ativo })
      .where(and(eq(usuarios.id, id), eq(usuarios.turmaId, turma.id), eq(usuarios.papel, "ALUNO")))
      .returning({ id: usuarios.id });
    if (rows.length > 0 && !parsed.data.ativo) {
      await tx.delete(sessoes).where(eq(sessoes.usuarioId, id));
    }
    return rows.length > 0;
  });

  if (!atualizou) return { erro: "Aluno não encontrado nesta turma." };

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: turma.redeId,
    acao: parsed.data.ativo ? "ALUNO_REATIVADO" : "ALUNO_DESATIVADO",
    alvoTipo: "usuario",
    alvoId: id,
    ip: extrairIpConfiavel(await headers()),
    metadados: { turmaId: turma.id },
  });

  revalidatePath(`/professor/turma/${turma.id}`);
  return {};
}
