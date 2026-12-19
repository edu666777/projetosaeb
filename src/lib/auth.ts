import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, inArray, ne, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { type Papel, rateLimits, redes, sessoes, usuarios } from "@/db/schema";

const IS_PROD = process.env.NODE_ENV === "production";
const COOKIE = IS_PROD ? "__Host-saeb_sessao" : "saeb_sessao";
const COOKIE_LEGADO = "saeb_sessao";

const DIAS_ALUNO_RAW = Number(process.env.SESSAO_DIAS ?? 14);
const DIAS_ALUNO =
  Number.isFinite(DIAS_ALUNO_RAW) && DIAS_ALUNO_RAW > 0 && DIAS_ALUNO_RAW <= 30 ? DIAS_ALUNO_RAW : 14;

/** Duração da sessão diferenciada por perfil (segurança em laboratórios compartilhados). */
function duracaoSessaoDias(papel?: Papel): number {
  switch (papel) {
    case "ADMIN":
    case "GESTOR":
      return 1;
    case "PROFESSOR":
      return 7;
    case "ALUNO":
    default:
      return DIAS_ALUNO;
  }
}

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export type UsuarioSessao = {
  id: string;
  nome: string;
  login: string;
  papel: Papel;
  redeId: string | null;
  turmaId: string | null;
};

export async function criarSessao(usuarioId: string, papel?: Papel) {
  const token = randomBytes(32).toString("base64url");
  const idHash = hashToken(token);
  const expiraEm = new Date(Date.now() + duracaoSessaoDias(papel) * 86_400_000);

  await Promise.all([
    db.insert(sessoes).values({ id: idHash, usuarioId, expiraEm }),
    db.update(usuarios).set({ ultimoAcessoEm: new Date() }).where(eq(usuarios.id, usuarioId)),
  ]);

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    expires: expiraEm,
  });
  if (IS_PROD && jar.get(COOKIE_LEGADO)) {
    jar.delete(COOKIE_LEGADO);
  }
  return idHash;
}

export async function encerrarSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? (IS_PROD ? jar.get(COOKIE_LEGADO)?.value : undefined);
  if (token) await db.delete(sessoes).where(eq(sessoes.id, hashToken(token)));
  jar.delete(COOKIE);
  if (IS_PROD) jar.delete(COOKIE_LEGADO);
}

/** Revoga todas as sessões de um usuário (exceto opcionalmente a sessão recém-criada). */
export async function revogarOutrasSessoes(usuarioId: string, manterSessaoId?: string) {
  if (manterSessaoId) {
    await db.delete(sessoes).where(and(eq(sessoes.usuarioId, usuarioId), ne(sessoes.id, manterSessaoId)));
  } else {
    await db.delete(sessoes).where(eq(sessoes.usuarioId, usuarioId));
  }
}

/** Usuário logado (memoizado por requisição) ou null. Respeita `usuarios.ativo` e `redes.ativo`. */
export const usuarioAtual = cache(async (): Promise<UsuarioSessao | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? (IS_PROD ? jar.get(COOKIE_LEGADO)?.value : undefined);
  if (!token) return null;
  const [row] = await db
    .select({
      id: usuarios.id,
      nome: usuarios.nome,
      login: usuarios.login,
      papel: usuarios.papel,
      redeId: usuarios.redeId,
      turmaId: usuarios.turmaId,
      ativo: usuarios.ativo,
      redeAtiva: redes.ativo,
    })
    .from(sessoes)
    .innerJoin(usuarios, eq(usuarios.id, sessoes.usuarioId))
    .leftJoin(redes, eq(redes.id, usuarios.redeId))
    .where(and(eq(sessoes.id, hashToken(token)), gt(sessoes.expiraEm, new Date())))
    .limit(1);
  if (!row || !row.ativo) return null;
  if (row.redeId !== null && row.redeAtiva === false) return null;
  const { ativo: _ativo, redeAtiva: _redeAtiva, ...u } = row;
  return u;
});

/** Garante login (e opcionalmente papel). Use em TODA página e server action protegida. */
export async function exigirUsuario(...papeis: Papel[]): Promise<UsuarioSessao> {
  const u = await usuarioAtual();
  if (!u) redirect("/login");
  if (papeis.length && !papeis.includes(u.papel)) redirect(rotaInicial(u.papel));
  return u;
}

export function rotaInicial(papel: Papel): string {
  switch (papel) {
    case "ALUNO":
      return "/aluno";
    case "PROFESSOR":
      return "/professor";
    case "GESTOR":
    case "ADMIN":
      return "/rede";
  }
}

/* -------------------------------------------------------------------------- */
/* Rate limiting persistente em PostgreSQL (compatível com Vercel Serverless) */
/* -------------------------------------------------------------------------- */

const JANELA_PADRAO_MS = 15 * 60_000;

/** Extrai o IP confiável do proxy (Vercel/Cloudflare/NGINX), evitando spoofing do 1º item de XFF. */
export function extrairIpConfiavel(h: Headers): string {
  const vercelIp = h.get("x-vercel-forwarded-for")?.split(",").pop()?.trim();
  if (vercelIp) return vercelIp;
  const cfIp = h.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = h.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const xff = h.get("x-forwarded-for")
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (xff?.length) return xff[xff.length - 1];
  return "local";
}

/** Verifica (somente leitura) se alguma das chaves já atingiu o limite dentro da janela ativa. */
export async function estaBloqueadoRateLimit(regras: { chave: string; limite: number }[]): Promise<boolean> {
  if (!regras.length) return false;
  const agora = new Date();
  const rows = await db
    .select({ chave: rateLimits.chave, contagem: rateLimits.contagem })
    .from(rateLimits)
    .where(and(inArray(rateLimits.chave, regras.map((r) => r.chave)), gt(rateLimits.janelaAte, agora)));

  const mapa = new Map(rows.map((r) => [r.chave, r.contagem]));
  return regras.some((regra) => (mapa.get(regra.chave) ?? 0) >= regra.limite);
}

/** Incrementa atomicamente o contador de falhas para uma chave (somente em falha de autenticação). */
export async function registrarFalhaRateLimit(chave: string, janelaMs = JANELA_PADRAO_MS): Promise<number> {
  const agora = new Date();
  const agoraIso = agora.toISOString();
  const novaJanela = new Date(agora.getTime() + janelaMs);
  const [row] = await db
    .insert(rateLimits)
    .values({ chave, contagem: 1, janelaAte: novaJanela })
    .onConflictDoUpdate({
      target: rateLimits.chave,
      set: {
        contagem: sql`CASE WHEN ${rateLimits.janelaAte} <= ${agoraIso}::timestamptz THEN 1 ELSE ${rateLimits.contagem} + 1 END`,
        janelaAte: sql`CASE WHEN ${rateLimits.janelaAte} <= ${agoraIso}::timestamptz THEN excluded.janela_ate ELSE ${rateLimits.janelaAte} END`,
      },
    })
    .returning({ contagem: rateLimits.contagem });
  return row?.contagem ?? 1;
}

export async function limparRateLimit(chave: string): Promise<void> {
  await db.delete(rateLimits).where(eq(rateLimits.chave, chave));
}
