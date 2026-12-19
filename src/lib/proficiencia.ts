/**
 * Estimativa de proficiência na escala SAEB via TRI (modelo logístico de 3 parâmetros) — EAP.
 *
 * IMPORTANTE: os parâmetros dos itens (a, b, c) do banco atual são ESTIMATIVAS pedagógicas,
 * não calibrações oficiais do INEP. A nota gerada é um indicador de tendência para orientar
 * o estudo, e assim deve ser comunicada ao usuário ("proficiência estimada").
 */
import type { Disciplina, Etapa, Padrao } from "@/db/schema";
import { MIN_RESPOSTAS_ESTIMATIVA, ROTULO_PADRAO } from "./constantes-saeb";

export { MIN_RESPOSTAS_ESTIMATIVA, ROTULO_PADRAO };

const D = 1.7;
const DP_ESCALA = 50;
const EPS = 1e-9;

/** Grade de quadratura fixa (0 a 500 de 4 em 4 → 126 pontos; precisão < 0,05 pt na escala SAEB). */
const PASSO = 4;
const N_PONTOS = 500 / PASSO + 1;
const GRADE_THETA = Float64Array.from({ length: N_PONTOS }, (_, i) => i * PASSO);

/** Médias a priori aproximadas por etapa/disciplina (próximas das médias nacionais recentes). */
export const PRIORI: Record<Etapa, Record<Disciplina, number>> = {
  EF_5_ANO: { LINGUA_PORTUGUESA: 205, MATEMATICA: 215 },
  EF_9_ANO: { LINGUA_PORTUGUESA: 255, MATEMATICA: 255 },
};
const DP_PRIORI = 50;

export type RespostaTri = { correta: boolean; a: number; b: number; c: number };

export function probAcerto(theta: number, a: number, b: number, c: number): number {
  const p = c + (1 - c) / (1 + Math.exp((-D * a * (theta - b)) / DP_ESCALA));
  return p < EPS ? EPS : p > 1 - EPS ? 1 - EPS : p;
}

export function estimarProficiencia(
  respostas: RespostaTri[],
  priori: number,
  dpPriori = DP_PRIORI,
): { theta: number; erroPadrao: number; n: number } {
  const logLs = new Float64Array(N_PONTOS);
  let maxLogL = -Infinity;

  for (let i = 0; i < N_PONTOS; i++) {
    const theta = GRADE_THETA[i];
    const z = (theta - priori) / dpPriori;
    let logL = -0.5 * z * z;
    for (let j = 0; j < respostas.length; j++) {
      const r = respostas[j];
      const p = probAcerto(theta, r.a, r.b, r.c);
      logL += Math.log(r.correta ? p : 1 - p);
    }
    logLs[i] = logL;
    if (logL > maxLogL) maxLogL = logL;
  }

  let somaW = 0;
  let somaWT = 0;
  let somaWT2 = 0;
  for (let i = 0; i < N_PONTOS; i++) {
    const theta = GRADE_THETA[i];
    const w = Math.exp(logLs[i] - maxLogL);
    somaW += w;
    somaWT += w * theta;
    somaWT2 += w * theta * theta;
  }

  const media = somaW > 0 ? somaWT / somaW : priori;
  const variancia = somaW > 0 ? Math.max(somaWT2 / somaW - media * media, 0) : dpPriori * dpPriori;
  return {
    theta: Math.round(media * 10) / 10,
    erroPadrao: Math.round(Math.sqrt(variancia) * 10) / 10,
    n: respostas.length,
  };
}

export type NivelEscala = { nivel: number; notaMinima: number; notaMaxima: number | null; padrao: Padrao; descricao: string };

export function nivelDaNota(nota: number, niveis: NivelEscala[]): NivelEscala | undefined {
  if (!niveis.length) return undefined;
  let jaOrdenado = true;
  for (let i = 1; i < niveis.length; i++) {
    if (niveis[i].notaMinima < niveis[i - 1].notaMinima) {
      jaOrdenado = false;
      break;
    }
  }
  const lista = jaOrdenado ? niveis : [...niveis].sort((x, y) => x.notaMinima - y.notaMinima);
  let achado = lista[0];
  for (const n of lista) if (nota >= n.notaMinima) achado = n;
  return achado;
}
