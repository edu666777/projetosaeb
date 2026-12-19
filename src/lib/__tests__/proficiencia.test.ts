import { describe, expect, it } from "vitest";
import { estimarProficiencia, nivelDaNota, probAcerto, type NivelEscala } from "../proficiencia";

describe("proficiencia (TRI 3PL / EAP)", () => {
  it("probAcerto cresce com a proficiência e respeita o parâmetro de chute c", () => {
    const pBaixa = probAcerto(50, 1, 250, 0.2);
    const pMedia = probAcerto(250, 1, 250, 0.2);
    const pAlta = probAcerto(450, 1, 250, 0.2);
    expect(pBaixa).toBeGreaterThanOrEqual(0.2);
    expect(pBaixa).toBeLessThan(0.25);
    expect(pMedia).toBeCloseTo(0.6, 5);
    expect(pAlta).toBeGreaterThan(0.98);
  });

  it("ordena corretamente quem acerta tudo > parcial > erra tudo", () => {
    const itens = [175, 200, 225, 250, 275, 300, 325, 350].map((b) => ({ a: 1, b, c: 0.2 }));
    const tudoCerto = estimarProficiencia(itens.map((i) => ({ ...i, correta: true })), 250);
    const metade = estimarProficiencia(itens.map((i, idx) => ({ ...i, correta: idx < 4 })), 250);
    const tudoErrado = estimarProficiencia(itens.map((i) => ({ ...i, correta: false })), 250);

    expect(tudoCerto.theta).toBeGreaterThan(metade.theta);
    expect(metade.theta).toBeGreaterThan(tudoErrado.theta);
    expect(tudoCerto.erroPadrao).toBeGreaterThan(0);
    expect(tudoCerto.n).toBe(8);
  });

  it("não sofre underflow numérico mesmo com 2.000 respostas acumuladas (log-sum-exp)", () => {
    const muitas = Array.from({ length: 2000 }, (_, i) => ({
      a: 1.2,
      b: 180 + (i % 6) * 25,
      c: 0.2,
      correta: i % 3 !== 0,
    }));
    const est = estimarProficiencia(muitas, 250);
    expect(Number.isFinite(est.theta)).toBe(true);
    expect(Number.isFinite(est.erroPadrao)).toBe(true);
    expect(est.theta).toBeGreaterThan(150);
    expect(est.theta).toBeLessThan(350);
    expect(est.n).toBe(2000);
  });

  it("classifica corretamente o nível na escala SAEB", () => {
    const niveis: NivelEscala[] = [
      { nivel: 0, notaMinima: 0, notaMaxima: 124.99, padrao: "INSUFICIENTE", descricao: "N0" },
      { nivel: 2, notaMinima: 150, notaMaxima: 174.99, padrao: "BASICO", descricao: "N2" },
      { nivel: 4, notaMinima: 200, notaMaxima: 224.99, padrao: "PROFICIENTE", descricao: "N4" },
      { nivel: 6, notaMinima: 250, notaMaxima: null, padrao: "AVANCADO", descricao: "N6" },
    ];
    expect(nivelDaNota(110, niveis)?.nivel).toBe(0);
    expect(nivelDaNota(150, niveis)?.padrao).toBe("BASICO");
    expect(nivelDaNota(210, niveis)?.padrao).toBe("PROFICIENTE");
    expect(nivelDaNota(310, niveis)?.padrao).toBe("AVANCADO");
  });
});
