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

function lerJson(caminhoRelativo: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(DIR_CONTEUDO, caminhoRelativo), "utf8"));
}

/**
 * Lê e valida todos os arquivos de /conteudo:
 * - raiz: qualquer arquivo com "itens" no nome (*.json)
 * - subpasta conteudo/lotes/: qualquer arquivo *.json (lotes temáticos por etapa/descritor)
 */
export function carregarConteudo() {
  const etapas = arquivoEtapasSchema.parse(lerJson("01_etapas_disciplinas_escala.json"));
  const habilidades = arquivoHabilidadesSchema.parse(lerJson("02_habilidades_matrizes.json"));

  const arquivosRaiz = fs
    .readdirSync(DIR_CONTEUDO)
    .filter((f) => /itens.*\.json$/i.test(f))
    .sort();

  const dirLotes = path.join(DIR_CONTEUDO, "lotes");
  const arquivosLotes = fs.existsSync(dirLotes)
    ? fs
        .readdirSync(dirLotes)
        .filter((f) => /\.json$/i.test(f))
        .sort()
        .map((f) => path.join("lotes", f))
    : [];

  const arquivosItens = [...arquivosRaiz, ...arquivosLotes];
  const lotes: ArquivoItens[] = arquivosItens.map((f) => {
    const r = arquivoItensSchema.safeParse(lerJson(f));
    if (!r.success) throw new Error(`Arquivo ${f} inválido:\n${r.error.message}`);
    return r.data;
  });
  const { erros, avisos } = validarConsistencia(etapas, habilidades, lotes);
  return { etapas, habilidades, lotes, arquivosItens, erros, avisos };
}
