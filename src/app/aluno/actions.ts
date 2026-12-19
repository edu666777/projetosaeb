"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { atividades, respostas } from "@/db/schema";
import { exigirAluno } from "@/lib/aluno";
import { exigirUsuario } from "@/lib/auth";
import {
  alternarConfereHabilidade,
  iniciarMiniSimuladoRetencao,
  iniciarRevisaoCadernoErros,
  marcarTeoriaLida,
} from "@/lib/caderno";
import { ErroEstudo } from "@/lib/erros-estudo";
import {
  carregarAtividade,
  type Feedback,
  finalizarAtividade,
  iniciarSimulado,
  iniciarTreino,
  responder,
} from "@/lib/estudo";

const disciplinaSchema = z.enum(["LINGUA_PORTUGUESA", "MATEMATICA"]);

export async function acaoIniciarTreino(form: FormData) {
  const { usuario, etapa } = await exigirAluno();
  const d = disciplinaSchema.safeParse(form.get("disciplina"));
  if (!d.success) redirect("/aluno/biblioteca?erro=habilidade_invalida");
  const hab = z.string().uuid().nullish().catch(null).parse(form.get("habilidadeId") || null);
  let id: string;
  try {
    id = await iniciarTreino(usuario.id, etapa, d.data, hab);
  } catch (e) {
    if (e instanceof ErroEstudo) redirect(`/aluno/biblioteca?erro=${e.codigo}`);
    throw e;
  }
  redirect(`/aluno/atividade/${id}`);
}

export async function acaoIniciarSimulado(form: FormData) {
  const { usuario, etapa } = await exigirAluno();
  const d = disciplinaSchema.safeParse(form.get("disciplina"));
  if (!d.success) redirect("/aluno?erro=erro_generico");
  let id: string;
  try {
    id = await iniciarSimulado(usuario.id, etapa, d.data);
  } catch (e) {
    if (e instanceof ErroEstudo) redirect(`/aluno?erro=${e.codigo}`);
    throw e;
  }
  redirect(`/aluno/atividade/${id}`);
}

export async function acaoIniciarMiniSimulado(form: FormData) {
  const { usuario, etapa } = await exigirAluno();
  const dRaw = form.get("disciplina");
  const d = dRaw === "LINGUA_PORTUGUESA" || dRaw === "MATEMATICA" ? dRaw : null;
  let id: string;
  try {
    id = await iniciarMiniSimuladoRetencao(usuario.id, etapa, d);
  } catch (e) {
    if (e instanceof ErroEstudo) redirect(`/aluno?erro=${e.codigo}`);
    console.error("[acaoIniciarMiniSimulado] erro inesperado", e);
    redirect("/aluno?erro=erro_generico");
  }
  redirect(`/aluno/atividade/${id}`);
}

export async function acaoIniciarRevisaoErros(form: FormData) {
  const { usuario, etapa } = await exigirAluno();
  const itemId = z.string().uuid().nullish().catch(null).parse(form.get("itemId") || null);
  let id: string;
  try {
    id = await iniciarRevisaoCadernoErros(usuario.id, etapa, itemId);
  } catch (e) {
    if (e instanceof ErroEstudo) redirect(`/aluno/erros?erro=${e.codigo}`);
    console.error("[acaoIniciarRevisaoErros] erro inesperado", e);
    redirect("/aluno/erros?erro=erro_generico");
  }
  redirect(`/aluno/atividade/${id}`);
}

export async function acaoMarcarTeoriaLida(habilidadeId: string) {
  const { usuario, etapa } = await exigirAluno();
  const parsed = z.string().uuid().safeParse(habilidadeId);
  if (!parsed.success) return;
  await marcarTeoriaLida(usuario.id, etapa, parsed.data);
  revalidatePath("/aluno");
  revalidatePath("/aluno/biblioteca");
}

export async function acaoAlternarConfere(habilidadeId: string, concluida: boolean): Promise<{ erro?: string }> {
  const { usuario, etapa } = await exigirAluno();
  const parsed = z.object({ habilidadeId: z.string().uuid(), concluida: z.boolean() }).safeParse({
    habilidadeId,
    concluida,
  });
  if (!parsed.success) return { erro: "Parâmetros inválidos." };
  await alternarConfereHabilidade(usuario.id, etapa, parsed.data.habilidadeId, parsed.data.concluida);
  revalidatePath("/aluno");
  revalidatePath("/aluno/biblioteca");
  revalidatePath(`/aluno/estudar/${parsed.data.habilidadeId}`);
  return {};
}

/** Finaliza a atividade de estudo guiado quando o aluno clica em "Finalizar Prática". */
export async function acaoFinalizarEstudo(atividadeId: string): Promise<{ erro?: string }> {
  const usuario = await exigirUsuario("ALUNO");
  const parsed = z.string().uuid().safeParse(atividadeId);
  if (!parsed.success) return { erro: "Atividade inválida." };
  const a = await carregarAtividade(usuario.id, parsed.data);
  if (!a || a.tipo !== "ESTUDO") return { erro: "Atividade não encontrada." };
  const [cont] = await db.select({ n: count() }).from(respostas).where(eq(respostas.atividadeId, a.id));
  if (Number(cont?.n ?? 0) > 0) {
    await finalizarAtividade(a.id);
    revalidatePath("/aluno");
    revalidatePath("/aluno/biblioteca");
  }
  return {};
}

/** Encerra eventual sessão ESTUDO pendente (por papel FIXACAO ou PROPOSTO) e inicia nova prática. */
export async function acaoReiniciarEstudo(form: FormData) {
  const { usuario } = await exigirAluno();
  const parsed = z.string().uuid().safeParse(form.get("habilidadeId"));
  if (!parsed.success) redirect("/aluno/biblioteca?erro=habilidade_invalida");
  const habId = parsed.data;
  const papelRaw = form.get("papel");
  const papel: "FIXACAO" | "PROPOSTO" = papelRaw === "FIXACAO" ? "FIXACAO" : "PROPOSTO";

  const abertas = await db
    .select({ id: atividades.id })
    .from(atividades)
    .where(
      and(
        eq(atividades.alunoId, usuario.id),
        eq(atividades.tipo, "ESTUDO"),
        eq(atividades.habilidadeId, habId),
        eq(atividades.papelEstudo, papel),
        eq(atividades.status, "EM_ANDAMENTO"),
      ),
    );

  for (const atv of abertas) {
    const [cont] = await db.select({ n: count() }).from(respostas).where(eq(respostas.atividadeId, atv.id));
    if (Number(cont?.n ?? 0) === 0) {
      await db.delete(atividades).where(eq(atividades.id, atv.id));
    } else {
      await finalizarAtividade(atv.id);
    }
  }

  revalidatePath(`/aluno/estudar/${habId}`);
  redirect(`/aluno/estudar/${habId}?modo=${papel === "FIXACAO" ? "fixacao" : "propostos"}`);
}

/** Encerra (entrega) a atividade — por decisão do aluno ou porque o tempo acabou. */
export async function acaoEncerrar(atividadeId: string) {
  const usuario = await exigirUsuario("ALUNO");
  const parsed = z.string().uuid().safeParse(atividadeId);
  if (!parsed.success) redirect("/aluno");
  const a = await carregarAtividade(usuario.id, parsed.data);
  if (!a) redirect("/aluno");
  await finalizarAtividade(a.id);
  redirect(`/aluno/atividade/${a.id}/resultado`);
}

const entradaResposta = z.object({
  atividadeId: z.string().uuid(),
  itemId: z.string().uuid(),
  alternativaId: z.string().uuid().nullable(),
  tempoMs: z.number().int().nonnegative().optional(),
});

export async function acaoResponder(
  dados: z.infer<typeof entradaResposta>,
): Promise<{ feedback: Feedback | null; fim: boolean; erro?: string }> {
  const usuario = await exigirUsuario("ALUNO");
  const parsed = entradaResposta.safeParse(dados);
  if (!parsed.success) return { feedback: null, fim: false, erro: "Dados da resposta inválidos." };
  try {
    const r = await responder({ alunoId: usuario.id, ...parsed.data });
    return { feedback: r.feedback, fim: r.fim };
  } catch (e) {
    if (e instanceof ErroEstudo) return { feedback: null, fim: false, erro: e.message };
    console.error("[acaoResponder] erro inesperado", e);
    return { feedback: null, fim: false, erro: "Não foi possível salvar sua resposta agora. Tente novamente." };
  }
}
