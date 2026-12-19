import { describe, expect, it } from "vitest";
import { calcularEngajamento, calcularMaiorSequencia, calcularSequencia } from "../engajamento";

describe("engajamento do aluno", () => {
  it("calcula sequência consecutiva considerando hoje ou ontem ativo", () => {
    const dias = new Set(["2026-12-17", "2026-12-18", "2026-12-19"]);
    expect(calcularSequencia(dias, "2026-12-19")).toBe(3);

    // ainda não praticou hoje, mas praticou ontem e anteontem → sequência viva de 2 dias
    const ateOntem = new Set(["2026-12-17", "2026-12-18"]);
    expect(calcularSequencia(ateOntem, "2026-12-19")).toBe(2);

    // pulou ontem e hoje → sequência zerada
    const quebrada = new Set(["2026-12-16", "2026-12-17"]);
    expect(calcularSequencia(quebrada, "2026-12-19")).toBe(0);
  });

  it("calcula XP, meta diária e conquistas corretamente", () => {
    const res = calcularEngajamento({
      diasContagem: [
        { dia: "2026-12-17", total: 5 },
        { dia: "2026-12-18", total: 6 },
        { dia: "2026-12-19", total: 12 },
      ],
      totalQuestoes: 23,
      totalAcertos: 18,
      simuladosConcluidos: 1,
      lpTotal: 11,
      lpAcertos: 9,
      mtTotal: 12,
      mtAcertos: 9,
      agora: new Date("2026-12-19T15:00:00Z"),
    });

    expect(res.questoesHoje).toBe(12);
    expect(res.metaBatidaHoje).toBe(true);
    expect(res.sequenciaDias).toBe(3);
    expect(res.xp).toBe(23 * 10 + 18 * 5 + 40);
    expect(res.conquistas.find((c) => c.id === "META_DIARIA")?.desbloqueada).toBe(true);
    expect(res.conquistas.find((c) => c.id === "SEQUENCIA_3D")?.desbloqueada).toBe(true);
    expect(res.conquistas.find((c) => c.id === "LEITOR_ATENTO")?.desbloqueada).toBe(true);
    expect(res.conquistas.find((c) => c.id === "MARATONISTA")?.desbloqueada).toBe(false);
  });

  it("mantém a conquista SEQUENCIA_3D desbloqueada mesmo após pausa posterior", () => {
    const dias = new Set(["2026-12-10", "2026-12-11", "2026-12-12"]);
    expect(calcularMaiorSequencia(dias)).toBe(3);

    const res = calcularEngajamento({
      diasContagem: [
        { dia: "2026-12-10", total: 4 },
        { dia: "2026-12-11", total: 4 },
        { dia: "2026-12-12", total: 4 },
      ],
      totalQuestoes: 12,
      totalAcertos: 9,
      simuladosConcluidos: 0,
      lpTotal: 6,
      lpAcertos: 5,
      mtTotal: 6,
      mtAcertos: 4,
      agora: new Date("2026-12-19T15:00:00Z"),
    });

    expect(res.sequenciaDias).toBe(0);
    expect(res.conquistas.find((c) => c.id === "SEQUENCIA_3D")?.desbloqueada).toBe(true);
  });
});
