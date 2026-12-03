/**
 * Rastro de uma resposta: spans (trace), logs e métricas que o servidor manda durante o streaming.
 * Fica guardado junto da mensagem (localStorage) para o painel de observabilidade.
 */
import type { EventoLog, EventoMetrica, EventoStream } from "../api/stream";

export interface SpanRastro {
  id: string;
  pai: string | null;
  nome: string;
  rotulo: string;
  inicioMs: number;
  duracaoMs: number | null; // null = ainda rodando
  status: "ok" | "erro" | null;
  atributos: Record<string, unknown>;
}

export interface Rastro {
  traceId: string | null;
  origem: "stream" | "sem_stream";
  spans: SpanRastro[];
  logs: EventoLog[];
  metricas: EventoMetrica[];
  latenciaMs: number | null;
  concluido: boolean;
}

/** Rótulos em português para quando o servidor não mandar `rotulo`. */
export const ROTULOS_SPAN: Record<string, string> = {
  pipeline: "Pipeline completa",
  data_referencia: "Data de referência",
  guardrail_entrada: "Guardrail de entrada",
  recuperacao: "Busca nos documentos",
  escopo: "Verificação de escopo",
  conflito: "Detecção de conflito",
  evidencia: "Evidência mínima",
  geracao_llm: "Geração da resposta (LLM)",
  guardrail_saida: "Guardrail de saída",
  montagem: "Montagem da resposta",
};

/** Frase do "o que estou fazendo agora", usada enquanto o span está aberto. */
export const FAZENDO_AGORA: Record<string, string> = {
  pipeline: "Começando",
  data_referencia: "Conferindo a data de referência",
  guardrail_entrada: "Verificando a pergunta",
  recuperacao: "Procurando nos documentos vigentes",
  escopo: "Conferindo se o assunto está nos documentos",
  conflito: "Procurando regras em conflito",
  evidencia: "Conferindo se há evidência suficiente",
  geracao_llm: "Escrevendo a resposta com as fontes",
  guardrail_saida: "Conferindo citações e números",
  montagem: "Montando a resposta",
};

export const novoRastro = (origem: Rastro["origem"] = "stream"): Rastro => ({
  traceId: null,
  origem,
  spans: [],
  logs: [],
  metricas: [],
  latenciaMs: null,
  concluido: false,
});

/** Aplica um evento do streaming ao rastro (função pura). */
export function aplicarEvento(r: Rastro, e: EventoStream): Rastro {
  switch (e.tipo) {
    case "inicio":
      return { ...r, traceId: e.traceId ?? r.traceId };
    case "span": {
      const s = e.span;
      if (s.fase === "inicio") {
        const novo: SpanRastro = {
          id: s.id,
          pai: s.pai ?? null,
          nome: s.nome,
          rotulo: s.rotulo ?? ROTULOS_SPAN[s.nome] ?? s.nome,
          inicioMs: s.t_ms,
          duracaoMs: null,
          status: null,
          atributos: s.atributos ?? {},
        };
        return { ...r, spans: [...r.spans.filter((x) => x.id !== s.id), novo] };
      }
      const existe = r.spans.some((x) => x.id === s.id);
      const fim = (x: SpanRastro): SpanRastro => ({
        ...x,
        duracaoMs: s.duracao_ms ?? Math.max(0, s.t_ms - x.inicioMs),
        status: s.status === "erro" ? "erro" : "ok",
        atributos: { ...x.atributos, ...(s.atributos ?? {}) },
      });
      if (existe) return { ...r, spans: r.spans.map((x) => (x.id === s.id ? fim(x) : x)) };
      const inicio = s.t_ms - (s.duracao_ms ?? 0);
      return {
        ...r,
        spans: [
          ...r.spans,
          fim({
            id: s.id,
            pai: s.pai ?? null,
            nome: s.nome,
            rotulo: s.rotulo ?? ROTULOS_SPAN[s.nome] ?? s.nome,
            inicioMs: inicio,
            duracaoMs: null,
            status: null,
            atributos: {},
          }),
        ],
      };
    }
    case "log":
      return { ...r, logs: [...r.logs, e.log] };
    case "metrica":
      return { ...r, metricas: [...r.metricas.filter((m) => m.nome !== e.metrica.nome), e.metrica] };
    case "resposta":
      return r;
    case "fim":
      return { ...r, traceId: e.traceId ?? r.traceId, latenciaMs: e.latenciaMs ?? r.latenciaMs, concluido: true };
  }
}

/** Ao terminar (ou falhar), fecha spans que ficaram abertos. */
export function encerrar(r: Rastro, erro = false): Rastro {
  const total = r.latenciaMs ?? Math.max(0, ...r.spans.map((s) => s.inicioMs + (s.duracaoMs ?? 0)));
  return {
    ...r,
    concluido: true,
    spans: r.spans.map((s) =>
      s.duracaoMs === null ? { ...s, duracaoMs: Math.max(0, total - s.inicioMs), status: erro ? "erro" : "ok" } : s,
    ),
  };
}

/** Profundidade de cada span na árvore (para indentar o waterfall). */
export function profundidades(spans: SpanRastro[]): Map<string, number> {
  const porId = new Map(spans.map((s) => [s.id, s]));
  const memo = new Map<string, number>();
  const prof = (s: SpanRastro, guarda = 0): number => {
    if (memo.has(s.id)) return memo.get(s.id)!;
    const pai = s.pai ? porId.get(s.pai) : undefined;
    const p = pai && guarda < 20 ? prof(pai, guarda + 1) + 1 : 0;
    memo.set(s.id, p);
    return p;
  };
  spans.forEach((s) => prof(s));
  return memo;
}

export function formatarValorMetrica(valor: number, unidade?: string | null): string {
  if (unidade === "ms") return valor >= 1000 ? `${(valor / 1000).toFixed(2).replace(".", ",")} s` : `${Math.round(valor)} ms`;
  if (unidade === "score") return valor.toFixed(2).replace(".", ",");
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(2).replace(".", ",");
}

export const ROTULOS_METRICA: Record<string, string> = {
  latencia_total_ms: "Latência total",
  tokens_entrada: "Tokens de entrada",
  tokens_saida: "Tokens de saída",
  trechos_recuperados: "Trechos recuperados",
  citacoes_validas: "Citações válidas",
  tentativas_llm: "Tentativas do LLM",
  score_injecao: "Score de injeção",
  melhor_cobertura: "Melhor cobertura",
};
