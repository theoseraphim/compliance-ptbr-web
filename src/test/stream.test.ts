import { describe, expect, it } from "vitest";

import { lerBlocosSse } from "../api/stream";
import { aplicarEvento, encerrar, novoRastro, profundidades } from "../lib/rastro";

describe("lerBlocosSse", () => {
  it("separa eventos completos e guarda o resto", () => {
    const texto = 'event: span\ndata: {"a":1}\n\n: keep-alive\n\nevent: log\ndata: {"b"';
    const { blocos, resto } = lerBlocosSse(texto);
    expect(blocos).toEqual([{ evento: "span", dados: '{"a":1}' }]);
    expect(resto).toBe('event: log\ndata: {"b"');
  });

  it("aceita CRLF e junta várias linhas de data", () => {
    const { blocos } = lerBlocosSse("event: fim\r\ndata: {\"x\":\r\ndata: 1}\r\n\r\n");
    expect(blocos).toEqual([{ evento: "fim", dados: '{"x":\n1}' }]);
  });
});

describe("rastro", () => {
  it("abre e fecha spans, guarda logs e métricas", () => {
    let r = novoRastro();
    r = aplicarEvento(r, { tipo: "inicio", traceId: "t-1" });
    r = aplicarEvento(r, { tipo: "span", span: { id: "s1", pai: null, nome: "pipeline", rotulo: "Pipeline", fase: "inicio", t_ms: 0 } });
    r = aplicarEvento(r, {
      tipo: "span",
      span: { id: "s2", pai: "s1", nome: "guardrail_entrada", fase: "inicio", t_ms: 1 },
    });
    expect(r.spans.find((s) => s.id === "s2")?.rotulo).toBe("Guardrail de entrada");
    expect(r.spans.find((s) => s.id === "s2")?.duracaoMs).toBeNull();
    r = aplicarEvento(r, {
      tipo: "span",
      span: { id: "s2", pai: "s1", nome: "guardrail_entrada", fase: "fim", t_ms: 4, duracao_ms: 3, status: "ok", atributos: { acao: "permitir" } },
    });
    r = aplicarEvento(r, { tipo: "log", log: { t_ms: 4, nivel: "info", mensagem: "ok" } });
    r = aplicarEvento(r, { tipo: "metrica", metrica: { nome: "latencia_total_ms", valor: 10, unidade: "ms" } });
    r = aplicarEvento(r, { tipo: "metrica", metrica: { nome: "latencia_total_ms", valor: 12, unidade: "ms" } });
    r = aplicarEvento(r, { tipo: "fim", traceId: "t-1", latenciaMs: 12 });

    const s2 = r.spans.find((s) => s.id === "s2")!;
    expect(s2.duracaoMs).toBe(3);
    expect(s2.atributos).toEqual({ acao: "permitir" });
    expect(r.logs).toHaveLength(1);
    expect(r.metricas).toEqual([{ nome: "latencia_total_ms", valor: 12, unidade: "ms" }]);
    expect(r.concluido).toBe(true);
    expect(profundidades(r.spans).get("s2")).toBe(1);

    const fechado = encerrar(r);
    expect(fechado.spans.every((s) => s.duracaoMs !== null)).toBe(true);
  });
});
