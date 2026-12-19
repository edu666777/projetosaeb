import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Disciplina, Etapa } from "@/db/schema";
import { montarMicroAula } from "../microaula";
import { obterTeoriaHabilidade } from "../teoria";

const RAIZ = path.resolve(import.meta.dirname, "../../..");

type HabilidadeJson = {
  etapa: Etapa;
  disciplina: Disciplina;
  tipoMatriz: string;
  codigo: string;
  eixoOuTopico: string;
  descricaoOficial: string;
  ineditaBncc: boolean;
  oQueCai: string | null;
  oQueNaoCai: string | null;
  errosTipicosResumo: string | null;
  estrategiaDidatica: string | null;
};

type ItemJson = {
  codigoExterno: string;
  resolucaoComentada: string | null;
  alternativas: {
    letra: string;
    texto: string;
    ehGabarito: boolean;
    diagnosticoPedagogico: string | null;
  }[];
};

describe("Cobertura 100% no padrão Promover 5.0", () => {
  const matriz = JSON.parse(
    fs.readFileSync(path.join(RAIZ, "conteudo/02_habilidades_matrizes.json"), "utf8"),
  ) as { habilidades: HabilidadeJson[] };

  const alvo = matriz.habilidades.filter((h) => h.tipoMatriz === "SAEB_2001" || h.ineditaBncc);

  it("cobre 100% das 117 habilidades alvo com teoria autoral (zero fallback genérico)", () => {
    expect(alvo.length).toBe(117);

    const faltantes: string[] = [];
    const problemas: string[] = [];

    for (const h of alvo) {
      const autoral = obterTeoriaHabilidade(h.disciplina, h.etapa, h.codigo);
      if (!autoral) {
        faltantes.push(`${h.disciplina}|${h.etapa}|${h.codigo}`);
        continue;
      }

      const aula = montarMicroAula({
        codigo: h.codigo,
        etapa: h.etapa,
        disciplina: h.disciplina,
        eixo: h.eixoOuTopico,
        descricao: h.descricaoOficial,
        oQueCai: h.oQueCai,
        oQueNaoCai: h.oQueNaoCai,
        errosTipicos: h.errosTipicosResumo,
        estrategiaDidatica: h.estrategiaDidatica,
      });

      const id = `${h.disciplina}|${h.etapa}|${h.codigo}`;
      if (aula.secoes.length < 3) problemas.push(`${id}: menos de 3 seções`);
      if (!autoral.conceito || autoral.conceito.length < 30) problemas.push(`${id}: conceito muito curto`);
      if (autoral.oQueSaber.length < 2) problemas.push(`${id}: menos de 2 tópicos em oQueSaber`);
      if (autoral.formulaPalavras.length < 1) problemas.push(`${id}: sem formulaPalavras`);
      if (!autoral.dica || autoral.dica.includes("QVL")) problemas.push(`${id}: dica vazia ou com jargão docente`);
      if (autoral.cuidados.length < 1) problemas.push(`${id}: sem alertas de Cuidado`);
      if (!autoral.exemplo || autoral.exemplo.includes("[[")) problemas.push(`${id}: exemplo inválido`);
    }

    expect(faltantes).toEqual([]);
    expect(problemas).toEqual([]);
  });

  it("garante que 100% das questões têm resolução comentada e 100% das alternativas erradas têm diagnóstico", () => {
    const mat = JSON.parse(
      fs.readFileSync(path.join(RAIZ, "conteudo/03_itens_matematica.json"), "utf8"),
    ) as { itens: ItemJson[] };
    const lp = JSON.parse(
      fs.readFileSync(path.join(RAIZ, "conteudo/04_itens_lingua_portuguesa.json"), "utf8"),
    ) as { itens: ItemJson[] };
    const todos = [...mat.itens, ...lp.itens];

    expect(todos.length).toBe(118);

    const erros: string[] = [];
    for (const it of todos) {
      if (!it.resolucaoComentada?.trim()) erros.push(`${it.codigoExterno}: sem resolucaoComentada`);
      const certas = it.alternativas.filter((a) => a.ehGabarito);
      if (certas.length !== 1) erros.push(`${it.codigoExterno}: gabarito inválido`);
      for (const a of it.alternativas) {
        if (!a.ehGabarito && !a.diagnosticoPedagogico?.trim()) {
          erros.push(`${it.codigoExterno} (${a.letra}): alternativa errada sem diagnóstico`);
        }
      }
    }

    expect(erros).toEqual([]);
  });
});
