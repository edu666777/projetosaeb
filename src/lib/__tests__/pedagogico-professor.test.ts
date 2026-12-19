import { describe, expect, it } from "vitest";
import {
  classificarUrgencia,
  formatarCredenciaisTexto,
  formatarRoteiroProximaAula,
  type HabilidadeMetrica,
  normalizarListaNomes,
  selecionarFocoProximaAula,
} from "../pedagogico-professor";

function hab(parcial: Partial<HabilidadeMetrica> & { codigo: string; total: number; acertos: number }): HabilidadeMetrica {
  return {
    habilidadeId: parcial.codigo,
    codigo: parcial.codigo,
    descricao: parcial.descricao ?? `Descrição ${parcial.codigo}`,
    disciplina: parcial.disciplina ?? "MATEMATICA",
    eixo: parcial.eixo ?? "Números e Operações",
    total: parcial.total,
    acertos: parcial.acertos,
    alunos: parcial.alunos ?? Math.min(parcial.total, 4),
    estrategiaDidatica: parcial.estrategiaDidatica ?? "Atividade guiada na lousa.",
    errosTipicos: parcial.errosTipicos ?? "Trocar unidade de medida.",
  };
}

describe("pedagogico-professor", () => {
  it("prioriza habilidades com evidência real na turma acima de 0/1 isolado", () => {
    const lista = [
      hab({ codigo: "D7", total: 1, acertos: 0, alunos: 1 }), // 0% isolado
      hab({ codigo: "D23", total: 6, acertos: 1, alunos: 4 }), // 17% com 4 alunos
      hab({ codigo: "D19", total: 5, acertos: 2, alunos: 3 }), // 40% com 3 alunos
      hab({ codigo: "D12", total: 4, acertos: 4, alunos: 4 }), // 100% — não entra
      hab({ codigo: "D27", total: 2, acertos: 0, alunos: 2 }), // 0% com 2 alunos (confiável)
    ];

    const foco = selecionarFocoProximaAula(lista, 3);
    expect(foco.map((f) => f.habilidade.codigo)).toEqual(["D27", "D23", "D19"]);
    expect(foco.every((f) => !f.amostraPequena)).toBe(true);
  });

  it("inclui amostra pequena como fallback quando há poucas habilidades confiáveis", () => {
    const lista = [
      hab({ codigo: "D7", total: 1, acertos: 0, alunos: 1 }),
      hab({ codigo: "D23", total: 4, acertos: 1, alunos: 3 }),
    ];

    const foco = selecionarFocoProximaAula(lista, 3);
    expect(foco.map((f) => f.habilidade.codigo)).toEqual(["D23", "D7"]);
    expect(foco[0].amostraPequena).toBe(false);
    expect(foco[1].amostraPequena).toBe(true);
  });

  it("classifica urgência pedagógica nos limiares corretos", () => {
    expect(classificarUrgencia(0)).toBe("CRITICA");
    expect(classificarUrgencia(49)).toBe("CRITICA");
    expect(classificarUrgencia(50)).toBe("ATENCAO");
    expect(classificarUrgencia(69)).toBe("ATENCAO");
    expect(classificarUrgencia(70)).toBe("CONSOLIDADA");
    expect(classificarUrgencia(100)).toBe("CONSOLIDADA");
  });

  it("normaliza listas coladas com numeração, marcadores e linhas em branco", () => {
    const bruto = `
      1. Ana Beatriz Silva
      02) Carlos   Eduardo Oliveira
      - Maria Clara Santos
      • João Pedro Lima
      3 - Sofia Rocha
      x
    `;
    expect(normalizarListaNomes(bruto)).toEqual([
      "Ana Beatriz Silva",
      "Carlos Eduardo Oliveira",
      "Maria Clara Santos",
      "João Pedro Lima",
      "Sofia Rocha",
    ]);
  });

  it("formata roteiro de aula e lista de credenciais para cópia limpa", () => {
    const foco = selecionarFocoProximaAula([hab({ codigo: "D23", total: 4, acertos: 0, alunos: 3 })], 1);
    const roteiro = formatarRoteiroProximaAula("5º Ano A", "5º ano", foco);
    expect(roteiro).toContain("Plano de Recomposição SAEB — 5º Ano A (5º ano)");
    expect(roteiro).toContain("D23 (Matemática)");
    expect(roteiro).toContain("Em sala:");

    const creds = formatarCredenciaisTexto("5º Ano A", "E.M.E.F. Monteiro Lobato", [
      { nome: "Ana Silva", login: "ana.silva", senha: "gato427" },
    ]);
    expect(creds).toContain("E.M.E.F. Monteiro Lobato");
    expect(creds).toContain("Usuário: ana.silva | Senha: gato427");
  });
});
