/**
 * Geração de logins/senhas e hashing seguro (scrypt nativo C++ no threadpool do Node.js,
 * com compatibilidade retroativa para hashes bcrypt legados durante migração).
 */
import { randomBytes, randomInt, type ScryptOptions, scrypt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

function scryptAsync(senha: string, salt: string, keylen: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(senha, salt, keylen, options, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

// 80 palavras curtas (3-6 letras, sem acento) × 9.000 números = 720.000 combinações (~19,5 bits)
// combinadas com lockout persistente no banco após 8 erros.
const PALAVRAS = [
  "sol", "lua", "mar", "rio", "gato", "pato", "bola", "flor", "casa", "livro",
  "peixe", "nuvem", "verde", "azul", "folha", "pipa", "trem", "ponte", "fruta", "doce",
  "vento", "chuva", "pedra", "areia", "monte", "lago", "campo", "trigo", "milho", "manga",
  "caju", "coco", "pera", "uva", "lima", "mel", "pao", "bolo", "suco", "cafe",
  "galo", "lobo", "urso", "sapo", "foca", "leao", "tigre", "zebra", "panda", "coruja",
  "arara", "tucano", "abelha", "navio", "barco", "aviao", "carro", "moto", "roda", "vela",
  "estrela", "cometa", "astro", "terra", "marte", "ouro", "prata", "bronze", "brisa", "vidro",
  "piano", "flauta", "violao", "tambor", "cor", "tinta", "lapis", "papel", "caderno", "escola",
];

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 32;

export function normalizarLogin(s: string): string {
  return s.trim().toLowerCase();
}

export function slugNome(nome: string): string {
  const partes = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (!partes.length) return "aluno";
  const primeiro = partes[0];
  const ultimo = partes.length > 1 ? partes[partes.length - 1] : "";
  return (ultimo ? `${primeiro}.${ultimo}` : primeiro).slice(0, 20);
}

export function gerarLoginAluno(nome: string): string {
  return `${slugNome(nome)}${randomInt(1000, 10000)}`;
}

export function gerarSenhaAluno(): string {
  return `${PALAVRAS[randomInt(PALAVRAS.length)]}${randomInt(1000, 10000)}`;
}

export function gerarSenhaTemporaria(): string {
  const chars = "abcdefghjkmnpqrstuvwxyzACDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 12 }, () => chars[randomInt(chars.length)]).join("");
}

/** Gera hash scrypt assíncrono (executa em threadpool C++ nativo sem travar o Event Loop). */
export async function hashSenha(senha: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await scryptAsync(senha, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derived.toString("hex")}`;
}

/** Confere tanto hashes scrypt novos quanto hashes bcrypt ($2a$/$2b$/$2y$) legados. */
export async function conferirSenha(senha: string, hash: string): Promise<boolean> {
  if (hash.startsWith("scrypt$")) {
    const partes = hash.split("$");
    if (partes.length !== 6) return false;
    const [, nStr, rStr, pStr, salt, esperadoHex] = partes;
    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);
    if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !esperadoHex) {
      return false;
    }
    const esperado = Buffer.from(esperadoHex, "hex");
    if (!esperado.length) return false;
    const derived = await scryptAsync(senha, salt, esperado.length, { N, r, p });
    return derived.length === esperado.length && timingSafeEqual(derived, esperado);
  }
  return bcrypt.compare(senha, hash);
}
