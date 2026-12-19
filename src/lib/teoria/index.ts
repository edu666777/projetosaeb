import type { Disciplina, Etapa } from "@/db/schema";
import { TEORIA_LP5 } from "./lp5";
import { TEORIA_LP9 } from "./lp9";
import { TEORIA_MT5 } from "./mt5";
import { TEORIA_MT9 } from "./mt9";
import type { ConteudoTeoria } from "./tipos";

export type { ConteudoTeoria, TabelaDidatica, TipoDesenho } from "./tipos";

export const CATALOGO_TEORIA: Record<`${Disciplina}|${Etapa}`, Record<string, ConteudoTeoria>> = {
  "MATEMATICA|EF_5_ANO": TEORIA_MT5,
  "LINGUA_PORTUGUESA|EF_5_ANO": TEORIA_LP5,
  "MATEMATICA|EF_9_ANO": TEORIA_MT9,
  "LINGUA_PORTUGUESA|EF_9_ANO": TEORIA_LP9,
};

export function obterTeoriaHabilidade(
  disciplina: Disciplina,
  etapa: Etapa,
  codigo: string,
): ConteudoTeoria | null {
  return CATALOGO_TEORIA[`${disciplina}|${etapa}`]?.[codigo] ?? null;
}
