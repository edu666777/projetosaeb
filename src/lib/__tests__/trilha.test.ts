import { describe, expect, it } from "vitest";
import { type EntradaHabilidadeTrilha, estrelasDaEstacao, montarTrilha, tituloCurtoHabilidade } from "../trilha";

function hab(parcial: Partial<EntradaHabilidadeTrilha> & Pick<EntradaHabilidadeTrilha, "id" | "codigo" | "eixo">): EntradaHabilidadeTrilha {
  return {
    descricao: `Descrição de ${parcial.codigo}`,
    ineditaBncc: false,
    faixaSaebMin: 200,
    qtdItens: 3,
    acertos: 0,
    total: 0,
    ...parcial,
  };
}

describe("estrelasDaEstacao", () => {
  it("atribui de 0 a 3 estrelas conforme a taxa de acerto", () => {
    expect(estrelasDaEstacao(0, 0)).toBe(0);
    expect(estrelasDaEstacao(4, 10)).toBe(0);
    expect(estrelasDaEstacao(5, 10)).toBe(1);
    expect(estrelasDaEstacao(69, 100)).toBe(1);
    expect(estrelasDaEstacao(7, 10)).toBe(2);
    expect(estrelasDaEstacao(89, 100)).toBe(2);
    expect(estrelasDaEstacao(9, 10)).toBe(3);
    expect(estrelasDaEstacao(3, 3)).toBe(3);
  });
});

describe("tituloCurtoHabilidade", () => {
  it("usa rótulo amigável para descritores conhecidos e fallback limpo para novos códigos", () => {
    expect(tituloCurtoHabilidade("MATEMATICA", "EF_5_ANO", "D14", "Identificar a localização...")).toBe("Reta numérica");
    expect(tituloCurtoHabilidade("LINGUA_PORTUGUESA", "EF_9_ANO", "D16", "Identificar efeitos de ironia...")).toBe(
      "Ironia e humor",
    );
    const fb = tituloCurtoHabilidade(
      "MATEMATICA",
      "EF_5_ANO",
      "D99",
      "Identificar padrões geométricos muito longos em mosaicos coloridos",
    );
    expect(fb.startsWith("padrões geométricos")).toBe(true);
    expect(fb.length).toBeLessThanOrEqual(32);
  });
});

describe("montarTrilha", () => {
  it("agrupa Matemática em unidades temáticas e ordena por faixaSaebMin crescente", () => {
    const entrada: EntradaHabilidadeTrilha[] = [
      hab({ id: "m2", codigo: "D26", eixo: "Tema III. Números e Operações", faixaSaebMin: 250, acertos: 1, total: 3 }),
      hab({ id: "m1", codigo: "D14", eixo: "Tema III. Números e Operações", faixaSaebMin: 175, acertos: 3, total: 3 }),
      hab({ id: "g1", codigo: "D1", eixo: "Tema I. Espaço e Forma", faixaSaebMin: 150, acertos: 0, total: 0 }),
      hab({ id: "b1", codigo: "BNCC-MT5-E", eixo: "Probabilidade", ineditaBncc: true, faixaSaebMin: 225 }),
    ];

    const trilha = montarTrilha(entrada, "MATEMATICA", "EF_5_ANO");

    expect(trilha.unidades.map((u) => u.chave)).toEqual(["NUMEROS", "GEOMETRIA", "BNCC"]);
    // Dentro de NUMEROS, D14 (175) vem antes de D26 (250)
    expect(trilha.unidades[0].estacoes.map((e) => e.codigo)).toEqual(["D14", "D26"]);
    // D14 foi dominada (100% -> 3 estrelas), logo D26 (33%) vira a estação ATUAL
    expect(trilha.unidades[0].estacoes[0].status).toBe("CONCLUIDA");
    expect(trilha.unidades[0].estacoes[0].estrelas).toBe(3);
    expect(trilha.unidades[0].estacoes[1].status).toBe("ATUAL");
    expect(trilha.estacaoAtual?.id).toBe("m2");
    // Estações futuras ficam PROXIMA (nunca bloqueadas)
    expect(trilha.unidades[1].estacoes[0].status).toBe("PROXIMA");
    expect(trilha.concluidas).toBe(1);
    expect(trilha.totalEstacoes).toBe(4);
    expect(trilha.estrelasGanhas).toBe(3);
    expect(trilha.estrelasMax).toBe(12);
  });

  it("marca outras habilidades abaixo de 70% como REVISAR e zera estacaoAtual quando tudo é dominado", () => {
    const entrada: EntradaHabilidadeTrilha[] = [
      hab({ id: "p1", codigo: "D1", eixo: "Tópico I. Procedimentos de Leitura", faixaSaebMin: 150, acertos: 0, total: 0 }),
      hab({ id: "p2", codigo: "D4", eixo: "Tópico I. Procedimentos de Leitura", faixaSaebMin: 200, acertos: 1, total: 4 }),
      hab({ id: "p3", codigo: "D9", eixo: "Tópico II. Implicações do Suporte", faixaSaebMin: 175, acertos: 4, total: 5 }),
    ];

    const trilha = montarTrilha(entrada, "LINGUA_PORTUGUESA", "EF_5_ANO");
    expect(trilha.estacaoAtual?.id).toBe("p1");
    expect(trilha.unidades[0].estacoes[1].status).toBe("REVISAR");
    expect(trilha.unidades[1].estacoes[0].status).toBe("CONCLUIDA");

    // Agora todas dominadas (>= 70%)
    const todasDominadas = montarTrilha(
      entrada.map((h) => ({ ...h, acertos: 4, total: 5 })),
      "LINGUA_PORTUGUESA",
      "EF_5_ANO",
    );
    expect(todasDominadas.estacaoAtual).toBeNull();
    expect(todasDominadas.concluidas).toBe(3);
    expect(todasDominadas.estrelasGanhas).toBe(6); // 80% -> 2 estrelas cada
  });
});
