"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db";
import { escolas, professorTurmas, sessoes, turmas, usuarios } from "@/db/schema";
import { registrarAuditoria } from "@/lib/auditoria";
import { exigirUsuario, extrairIpConfiavel } from "@/lib/auth";
import { sanitizarTextoUmaLinha, uuidValido } from "@/lib/constantes-saeb";
import { gerarSenhaTemporaria, hashSenha, normalizarLogin } from "@/lib/credenciais";
import { escolaDaRede } from "@/lib/permissoes";
import { resolverRede } from "@/lib/rede";

export type ResultadoAcao = { ok?: string; erro?: string; credencial?: { nome: string; login: string; senha: string } };

async function resolverRedeGestao(redeIdForm?: FormDataEntryValue | null) {
  const u = await exigirUsuario("GESTOR", "ADMIN");
  const { rede } = await resolverRede(u, typeof redeIdForm === "string" ? redeIdForm : null);
  return { u, rede };
}

export async function acaoCriarEscola(_: ResultadoAcao, form: FormData): Promise<ResultadoAcao> {
  const { u, rede } = await resolverRedeGestao(form.get("redeId"));
  if (!rede) return { erro: "Rede não encontrada." };

  const nome = sanitizarTextoUmaLinha(String(form.get("nome") ?? ""));
  const codigoInep = sanitizarTextoUmaLinha(String(form.get("codigoInep") ?? "")) || null;
  if (nome.length < 3) return { erro: "Informe o nome da escola (mínimo 3 caracteres)." };

  const [criada] = await db
    .insert(escolas)
    .values({ redeId: rede.id, nome: nome.slice(0, 150), codigoInep: codigoInep?.slice(0, 20) ?? null })
    .returning({ id: escolas.id });

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: "ESCOLA_CRIADA",
    alvoTipo: "escola",
    alvoId: criada?.id,
    ip: extrairIpConfiavel(await headers()),
  });

  revalidatePath("/rede/gestao");
  revalidatePath("/rede");
  return { ok: `Escola "${nome}" cadastrada.` };
}

export async function acaoCriarTurma(_: ResultadoAcao, form: FormData): Promise<ResultadoAcao> {
  const { u, rede } = await resolverRedeGestao(form.get("redeId"));
  if (!rede) return { erro: "Rede não encontrada." };

  const parsed = z
    .object({
      escolaId: z.string().uuid(),
      nome: z.string().transform(sanitizarTextoUmaLinha).pipe(z.string().min(2).max(80)),
      etapa: z.enum(["EF_5_ANO", "EF_9_ANO"]),
      anoLetivo: z.coerce.number().int().min(2020).max(2050),
    })
    .safeParse({
      escolaId: form.get("escolaId"),
      nome: String(form.get("nome") ?? ""),
      etapa: form.get("etapa"),
      anoLetivo: form.get("anoLetivo"),
    });
  if (!parsed.success) return { erro: "Preencha corretamente escola, nome da turma, etapa e ano letivo." };

  const escola = await escolaDaRede(rede.id, parsed.data.escolaId);
  if (!escola) return { erro: "Escola não pertence a esta rede." };

  const [criada] = await db.insert(turmas).values(parsed.data).returning({ id: turmas.id });

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: "TURMA_CRIADA",
    alvoTipo: "turma",
    alvoId: criada?.id,
    ip: extrairIpConfiavel(await headers()),
    metadados: { escolaId: escola.id, etapa: parsed.data.etapa },
  });

  revalidatePath("/rede/gestao");
  revalidatePath("/rede");
  return { ok: `Turma "${parsed.data.nome}" criada em ${escola.nome}.` };
}

export async function acaoCriarProfessor(_: ResultadoAcao, form: FormData): Promise<ResultadoAcao> {
  const { u, rede } = await resolverRedeGestao(form.get("redeId"));
  if (!rede) return { erro: "Rede não encontrada." };

  const nome = sanitizarTextoUmaLinha(String(form.get("nome") ?? ""));
  const login = normalizarLogin(String(form.get("login") ?? ""));
  const turmaIds = form
    .getAll("turmaIds")
    .map(String)
    .filter(uuidValido);

  const emailCheck = z.string().email().max(120).safeParse(login);
  if (nome.length < 3) return { erro: "Informe o nome completo do professor." };
  if (!emailCheck.success) return { erro: "Informe um e-mail válido para o login do professor." };

  const [existe] = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.login, login)).limit(1);
  if (existe) return { erro: "Não foi possível usar este e-mail. Verifique se ele já está cadastrado." };

  const turmasValidas = turmaIds.length
    ? await db
        .select({ id: turmas.id })
        .from(turmas)
        .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
        .where(and(eq(escolas.redeId, rede.id), inArray(turmas.id, turmaIds)))
    : [];

  const senha = gerarSenhaTemporaria();
  const senhaHash = await hashSenha(senha);

  let profId: string;
  try {
    profId = await db.transaction(async (tx) => {
      const [prof] = await tx
        .insert(usuarios)
        .values({ redeId: rede.id, papel: "PROFESSOR", nome: nome.slice(0, 120), login, senhaHash })
        .returning({ id: usuarios.id });
      if (turmasValidas.length) {
        await tx.insert(professorTurmas).values(turmasValidas.map((t) => ({ professorId: prof.id, turmaId: t.id })));
      }
      return prof.id;
    });
  } catch (err) {
    const code = (err as { code?: string; cause?: { code?: string } })?.code ?? (err as { cause?: { code?: string } })?.cause?.code;
    if (code === "23505") {
      return { erro: "Não foi possível usar este e-mail. Verifique se ele já está cadastrado." };
    }
    console.error("[acaoCriarProfessor] falha ao criar professor", err);
    return { erro: "Não foi possível cadastrar o professor agora. Tente novamente." };
  }

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: "PROFESSOR_CRIADO",
    alvoTipo: "usuario",
    alvoId: profId,
    ip: extrairIpConfiavel(await headers()),
    metadados: { turmas: turmasValidas.length },
  });

  revalidatePath("/rede/gestao");
  return { credencial: { nome, login, senha } };
}

export async function acaoVincularTurma(
  redeId: string,
  professorId: string,
  turmaId: string,
  vincular: boolean,
): Promise<{ erro?: string }> {
  const { u, rede } = await resolverRedeGestao(redeId);
  if (!rede) return { erro: "Rede não encontrada." };

  const parsed = z
    .object({ professorId: z.string().uuid(), turmaId: z.string().uuid(), vincular: z.boolean() })
    .safeParse({ professorId, turmaId, vincular });
  if (!parsed.success) return { erro: "Parâmetros inválidos." };

  const { professorId: pid, turmaId: tid } = parsed.data;
  const [[prof], [turma]] = await Promise.all([
    db
      .select({ id: usuarios.id })
      .from(usuarios)
      .where(and(eq(usuarios.id, pid), eq(usuarios.redeId, rede.id), eq(usuarios.papel, "PROFESSOR")))
      .limit(1),
    db
      .select({ id: turmas.id })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(and(eq(turmas.id, tid), eq(escolas.redeId, rede.id)))
      .limit(1),
  ]);
  if (!prof || !turma) return { erro: "Professor ou turma não pertencem a esta rede." };

  if (parsed.data.vincular) {
    await db.insert(professorTurmas).values({ professorId: pid, turmaId: tid }).onConflictDoNothing();
  } else {
    await db.delete(professorTurmas).where(and(eq(professorTurmas.professorId, pid), eq(professorTurmas.turmaId, tid)));
  }

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: parsed.data.vincular ? "PROFESSOR_TURMA_VINCULADA" : "PROFESSOR_TURMA_DESVINCULADA",
    alvoTipo: "usuario",
    alvoId: pid,
    ip: extrairIpConfiavel(await headers()),
    metadados: { turmaId: tid },
  });

  revalidatePath("/rede/gestao");
  return {};
}

export async function acaoRedefinirSenhaProfessor(
  redeId: string,
  professorId: string,
): Promise<{ credencial?: { nome: string; login: string; senha: string }; erro?: string }> {
  const { u, rede } = await resolverRedeGestao(redeId);
  if (!rede) return { erro: "Rede não encontrada." };

  const parsed = z.string().uuid().safeParse(professorId);
  if (!parsed.success) return { erro: "Professor inválido." };
  const pid = parsed.data;

  const [prof] = await db
    .select({ id: usuarios.id, nome: usuarios.nome, login: usuarios.login })
    .from(usuarios)
    .where(and(eq(usuarios.id, pid), eq(usuarios.redeId, rede.id), eq(usuarios.papel, "PROFESSOR")))
    .limit(1);
  if (!prof) return { erro: "Professor não encontrado." };

  const senha = gerarSenhaTemporaria();
  const senhaHash = await hashSenha(senha);
  await db.transaction(async (tx) => {
    await tx.update(usuarios).set({ senhaHash }).where(and(eq(usuarios.id, prof.id), eq(usuarios.redeId, rede.id)));
    await tx.delete(sessoes).where(eq(sessoes.usuarioId, prof.id));
  });

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: "SENHA_PROFESSOR_REDEFINIDA",
    alvoTipo: "usuario",
    alvoId: prof.id,
    ip: extrairIpConfiavel(await headers()),
  });

  return { credencial: { nome: prof.nome, login: prof.login, senha } };
}

export async function acaoAlternarAtivoProfessor(
  redeId: string,
  professorId: string,
  ativo: boolean,
): Promise<{ erro?: string }> {
  const { u, rede } = await resolverRedeGestao(redeId);
  if (!rede) return { erro: "Rede não encontrada." };

  const parsed = z
    .object({ professorId: z.string().uuid(), ativo: z.boolean() })
    .safeParse({ professorId, ativo });
  if (!parsed.success) return { erro: "Parâmetros inválidos." };

  const pid = parsed.data.professorId;
  const atualizou = await db.transaction(async (tx) => {
    const rows = await tx
      .update(usuarios)
      .set({ ativo: parsed.data.ativo })
      .where(and(eq(usuarios.id, pid), eq(usuarios.redeId, rede.id), eq(usuarios.papel, "PROFESSOR")))
      .returning({ id: usuarios.id });
    if (rows.length > 0 && !parsed.data.ativo) {
      await tx.delete(sessoes).where(eq(sessoes.usuarioId, pid));
    }
    return rows.length > 0;
  });

  if (!atualizou) return { erro: "Professor não encontrado nesta rede." };

  await registrarAuditoria({
    atorId: u.id,
    atorPapel: u.papel,
    redeId: rede.id,
    acao: parsed.data.ativo ? "PROFESSOR_REATIVADO" : "PROFESSOR_DESATIVADO",
    alvoTipo: "usuario",
    alvoId: pid,
    ip: extrairIpConfiavel(await headers()),
  });

  revalidatePath("/rede/gestao");
  return {};
}
