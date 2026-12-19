import type { Padrao } from "@/db/schema";

/** Mínimo de respostas distintas na disciplina para exibir estimativa na escala SAEB. */
export const MIN_RESPOSTAS_ESTIMATIVA = 8;

export const ROTULO_PADRAO: Record<Padrao, string> = {
  INSUFICIENTE: "Insuficiente",
  BASICO: "Básico",
  PROFICIENTE: "Proficiente",
  AVANCADO: "Avançado",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function uuidValido(valor: unknown): valor is string {
  return typeof valor === "string" && UUID_RE.test(valor);
}

/** Agrupamento compatível com Node.js 20+ (evita Map.groupBy exclusivo de Node 21+). */
export function agruparPor<T, K>(itens: Iterable<T>, chave: (item: T) => K): Map<K, T[]> {
  const mapa = new Map<K, T[]>();
  for (const item of itens) {
    const k = chave(item);
    const arr = mapa.get(k);
    if (arr) arr.push(item);
    else mapa.set(k, [item]);
  }
  return mapa;
}

/** Remove quebras de linha e espaços duplicados em nomes de escolas, turmas e usuários. */
export function sanitizarTextoUmaLinha(valor: string): string {
  return valor.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Aceita apenas caminho local simples (`/foo.png`, bloqueando `//` e `/\`) ou URL `https://` válida. */
export function imagemSegura(url: string | null | undefined): string | null {
  if (!url) return null;
  const limpo = url.trim();
  if (/^\/(?!\/|\\)/.test(limpo)) return limpo;
  try {
    const parsed = new URL(limpo);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    // URL inválida
  }
  return null;
}
