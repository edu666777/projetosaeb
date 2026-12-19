import { describe, expect, it } from "vitest";
import { type Candidato, escolherProximoItemTreino, montarSimulado } from "../selecao";

const cand = (overrides: Partial<Candidato> & { id: string }): Candidato => ({
  bSaeb: 220,
  nivelDificuldade: "MEDIO",
  habilidadePrincipalId: `hab-${overrides.id}`,
  vezesRespondido: 0,
  ultimaCorreta: null,
  ultimaRespostaEm: null,
  ...overrides,
});

describe("selecao de itens", () => {
  it("escolherProximoItemTreino prioriza inéditos próximos do nível, depois errados, depois mais antigos", () => {
    const a = cand({ id: "a", bSaeb: 150, vezesRespondido: 0 });
    const b = cand({ id: "b", bSaeb: 230, vezesRespondido: 0 });
    const c = cand({ id: "c", bSaeb: 220, vezesRespondido: 1, ultimaCorreta: false, ultimaRespostaEm: 100 });
    // rnd = 0 elimina ruído → alvo = 220 + 10 = 230 → escolhe b
    expect(escolherProximoItemTreino([a, b, c], 220, () => 0)?.id).toBe("b");

    // sem inéditos → escolhe quem foi errado mais antigamente
    const d = cand({ id: "d", vezesRespondido: 1, ultimaCorreta: false, ultimaRespostaEm: 50 });
    const e = cand({ id: "e", vezesRespondido: 1, ultimaCorreta: true, ultimaRespostaEm: 10 });
    expect(escolherProximoItemTreino([c, d, e], 220, () => 0)?.id).toBe("d");

    // todos acertados → escolhe o mais antigo
    const f = cand({ id: "f", vezesRespondido: 1, ultimaCorreta: true, ultimaRespostaEm: 200 });
    expect(escolherProximoItemTreino([e, f], 220, () => 0)?.id).toBe("e");
  });

  it("montarSimulado respeita quantidade, prioriza inéditos e evita repetir habilidades", () => {
    const pool: Candidato[] = [
      cand({ id: "f1", nivelDificuldade: "FACIL", bSaeb: 170, habilidadePrincipalId: "h1" }),
      cand({ id: "f2", nivelDificuldade: "FACIL", bSaeb: 175, habilidadePrincipalId: "h2" }),
      cand({ id: "f3", nivelDificuldade: "FACIL", bSaeb: 180, habilidadePrincipalId: "h3" }),
      cand({ id: "m1", nivelDificuldade: "MEDIO", bSaeb: 210, habilidadePrincipalId: "h4" }),
      cand({ id: "m2", nivelDificuldade: "MEDIO", bSaeb: 215, habilidadePrincipalId: "h5" }),
      cand({ id: "m3", nivelDificuldade: "MEDIO", bSaeb: 220, habilidadePrincipalId: "h6" }),
      cand({ id: "m4", nivelDificuldade: "MEDIO", bSaeb: 225, habilidadePrincipalId: "h7" }),
      cand({ id: "m5", nivelDificuldade: "MEDIO", bSaeb: 230, habilidadePrincipalId: "h8" }),
      cand({ id: "m6", nivelDificuldade: "MEDIO", bSaeb: 235, habilidadePrincipalId: "h9" }),
      cand({ id: "d1", nivelDificuldade: "DIFICIL", bSaeb: 265, habilidadePrincipalId: "h10" }),
      cand({ id: "d2", nivelDificuldade: "DIFICIL", bSaeb: 270, habilidadePrincipalId: "h11" }),
      cand({ id: "d3", nivelDificuldade: "DIFICIL", bSaeb: 275, habilidadePrincipalId: "h12" }),
      // já respondido
      cand({ id: "v1", nivelDificuldade: "MEDIO", bSaeb: 220, habilidadePrincipalId: "h13", vezesRespondido: 2, ultimaRespostaEm: 100 }),
    ];

    const sim = montarSimulado(pool, 11, () => 0.3);
    expect(sim).toHaveLength(11);
    expect(new Set(sim.map((x) => x.id)).size).toBe(11);
    expect(new Set(sim.map((x) => x.habilidadePrincipalId)).size).toBe(11);
    // não deve incluir o item já respondido quando há 12 inéditos disponíveis
    expect(sim.some((x) => x.id === "v1")).toBe(false);
    // distribuição 25% / 50% / 25% de 11 → 3 fácil, 5 médio, 3 difícil
    expect(sim.filter((x) => x.nivelDificuldade === "FACIL")).toHaveLength(3);
    expect(sim.filter((x) => x.nivelDificuldade === "MEDIO")).toHaveLength(5);
    expect(sim.filter((x) => x.nivelDificuldade === "DIFICIL")).toHaveLength(3);
  });
});
