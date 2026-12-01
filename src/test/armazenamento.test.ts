import { beforeEach, describe, expect, it } from "vitest";

import { gravar, ler, sessaoDoVisitante } from "../lib/armazenamento";

describe("armazenamento local", () => {
  beforeEach(() => window.localStorage.clear());

  it("gera uma sessão no formato aceito pelo server e reaproveita", () => {
    const s = sessaoDoVisitante();
    expect(s).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(sessaoDoVisitante()).toBe(s);
  });

  it("troca uma sessão salva em formato inválido", () => {
    gravar("cfp:sessao", "x");
    expect(sessaoDoVisitante()).not.toBe("x");
  });

  it("devolve o padrão quando o valor salvo não é JSON", () => {
    window.localStorage.setItem("quebrado", "{nao-json");
    expect(ler("quebrado", 42)).toBe(42);
  });
});
