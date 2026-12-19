import fs from "node:fs";
import path from "node:path";
import {
  arquivoEtapasSchema,
  arquivoHabilidadesSchema,
  arquivoItensSchema,
  type ArquivoItens,
  validarConsistencia,
} from "../src/conteudo/contrato";

export const DIR_CONTEUDO = path.resolve("conteudo");

function lerJson(arquivo: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(DIR_CONTEUDO, arquivo), "utf8"));
}

/** Lê e valida todos os arquivos de /conteudo. Itens: qualquer arquivo que contenha "itens" no nome. */
export function carregarConteudo() {
  const etapas = arquivoEtapasSchema.parse(lerJson("01_etapas_disciplinas_escala.json"));
  const habilidades = arquivoHabilidadesSchema.parse(lerJson("02_habilidades_matrizes.json"));
  const arquivosItens = fs.readdirSync(DIR_CONTEUDO).filter((f) => /itens.*\.json$/i.test(f)).sort();
  const lotes: ArquivoItens[] = arquivosItens.map((f) => {
    const r = arquivoItensSchema.safeParse(lerJson(f));
    if (!r.success) throw new Error(`Arquivo ${f} inválido:\n${r.error.message}`);
    return r.data;
  });
  const { erros, avisos } = validarConsistencia(etapas, habilidades, lotes);
  return { etapas, habilidades, lotes, arquivosItens, erros, avisos };
}
