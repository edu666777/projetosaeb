import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";
import { conferirSenha, gerarLoginAluno, gerarSenhaAluno, hashSenha, slugNome } from "../credenciais";

describe("credenciais", () => {
  it("gera slug limpo sem acentos", () => {
    expect(slugNome("João Pedro da Conceição")).toBe("joao.conceicao");
    expect(slugNome("Ana")).toBe("ana");
  });

  it("gera login e senha simples para alunos com boa entropia", () => {
    expect(gerarLoginAluno("Maria Clara")).toMatch(/^maria\.clara\d{4}$/);
    expect(gerarSenhaAluno()).toMatch(/^[a-z]+\d{4}$/);
  });

  it("faz hash scrypt e confere senha corretamente", async () => {
    const h = await hashSenha("segredo123");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(h).not.toBe("segredo123");
    expect(await conferirSenha("segredo123", h)).toBe(true);
    expect(await conferirSenha("errada", h)).toBe(false);
  });

  it("mantém compatibilidade com hashes bcrypt legados", async () => {
    const hLegacy = await bcrypt.hash("demo1234", 8);
    expect(await conferirSenha("demo1234", hLegacy)).toBe(true);
    expect(await conferirSenha("errada", hLegacy)).toBe(false);
  });
});
