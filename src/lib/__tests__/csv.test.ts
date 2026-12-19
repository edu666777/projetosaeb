import { describe, expect, it } from "vitest";
import { escaparCelulaCsv, gerarCsv } from "../csv";

describe("csv seguro", () => {
  it("neutraliza fórmulas potencialmente maliciosas (CSV injection)", () => {
    expect(escaparCelulaCsv("=SUM(A1:A5)")).toBe("'=SUM(A1:A5)");
    expect(escaparCelulaCsv("+cmd|' /C calc'!A0")).toBe("'+cmd|' /C calc'!A0");
    expect(escaparCelulaCsv("-2+3")).toBe("'-2+3");
    expect(escaparCelulaCsv("@SUM(1+1)")).toBe("'@SUM(1+1)");
    expect(escaparCelulaCsv("  =1+1")).toBe("'  =1+1");
    expect(escaparCelulaCsv("\n=1+1")).toBe(`"'\n=1+1"`);
    expect(escaparCelulaCsv("|calc")).toBe("'|calc");
  });

  it("escapa aspas, ponto-e-vírgula e gera BOM UTF-8", () => {
    const csv = gerarCsv(["Aluno", "Observação"], [['Ana "Bia"', "Bom; evoluiu"]]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Ana ""Bia""";"Bom; evoluiu"');
  });
});
