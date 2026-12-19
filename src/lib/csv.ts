/**
 * Serialização segura para CSV (RFC 4180) com BOM UTF-8 para abrir corretamente acentos no Excel
 * e proteção contra CSV/Formula Injection (OWASP).
 */

const PREFIXO_FORMULA = /^[\s\u00A0\t\r\n]*[=+\-@|]|^[\t\r\n]/;

export function escaparCelulaCsv(valor: string | number | boolean | null | undefined): string {
  if (valor === null || valor === undefined) return "";
  let s = String(valor);
  if (PREFIXO_FORMULA.test(s)) s = `'${s}`;
  if (/[;"\r\n,]/.test(s)) {
    return `"${s.replaceAll('"', '""')}"`;
  }
  return s;
}

/** Gera CSV usando ponto-e-vírgula (padrão do Excel em pt-BR) com BOM UTF-8. */
export function gerarCsv(cabecalho: string[], linhas: (string | number | boolean | null | undefined)[][]): string {
  const sep = ";";
  const corpo = [
    cabecalho.map(escaparCelulaCsv).join(sep),
    ...linhas.map((linha) => linha.map(escaparCelulaCsv).join(sep)),
  ].join("\r\n");
  return `\uFEFF${corpo}\r\n`;
}
