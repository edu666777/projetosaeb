import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  arquivoEtapasSchema,
  arquivoHabilidadesSchema,
  arquivoItensSchema,
  validarConsistencia,
} from "../../conteudo/contrato";

describe("contrato de conteúdo /conteudo", () => {
  const dir = path.resolve("conteudo");
  const etapas = arquivoEtapasSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "01_etapas_disciplinas_escala.json"), "utf8")));
  const habs = arquivoHabilidadesSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "02_habilidades_matrizes.json"), "utf8")));
  const mat = arquivoItensSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "03_itens_matematica.json"), "utf8")));
  const lp = arquivoItensSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, "04_itens_lingua_portuguesa.json"), "utf8")));

  it("arquivos reais em /conteudo não têm erros de consistência", () => {
    const { erros } = validarConsistencia(etapas, habs, [mat, lp]);
    expect(erros).toEqual([]);
  });

  it("detecta item com dois gabaritos", () => {
    const quebrado = structuredClone(mat);
    quebrado.itens[0].alternativas[0].ehGabarito = true;
    quebrado.itens[0].alternativas[1].ehGabarito = true;
    const { erros } = validarConsistencia(etapas, habs, [quebrado]);
    expect(erros.some((e) => e.includes("exatamente 1 gabarito"))).toBe(true);
  });

  it("rejeita URLs inseguras em suporteImagemUrl", () => {
    const malicioso = structuredClone(mat);
    malicioso.itens[0].suporteImagemUrl = "javascript:alert(1)";
    expect(arquivoItensSchema.safeParse(malicioso).success).toBe(false);

    malicioso.itens[0].suporteImagemUrl = "https://cdn.exemplo.gov.br/img.png";
    expect(arquivoItensSchema.safeParse(malicioso).success).toBe(true);

    malicioso.itens[0].suporteImagemUrl = "/imagens/questao1.png";
    expect(arquivoItensSchema.safeParse(malicioso).success).toBe(true);
  });
});
