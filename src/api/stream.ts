/**
 * POST /api/v1/chat/stream: a resposta chega como Server-Sent Events, com as "observações" da pipeline
 * (spans de trace, logs e métricas) enquanto ela roda, e o JSON da resposta no evento `resposta`.
 *
 * EventSource não faz POST, então lemos o corpo com fetch + ReadableStream.
 * Se o servidor ainda não tiver a rota (404/405), quem chama cai para POST /api/v1/chat.
 */
import { z } from "zod";

import { config } from "../config";
import { ApiError } from "./client";
import type { PerguntaRequest, RespostaChat } from "./types";
import { respostaChatSchema } from "./zod";

const valorAtributo = z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(z.unknown()), z.record(z.string(), z.unknown())]);

export const spanSchema = z.object({
  id: z.string(),
  pai: z.string().nullish(),
  nome: z.string(),
  rotulo: z.string().nullish(),
  fase: z.enum(["inicio", "fim"]),
  t_ms: z.number(),
  duracao_ms: z.number().nullish(),
  status: z.string().nullish(),
  atributos: z.record(z.string(), valorAtributo).nullish(),
});

export const logSchema = z.object({
  t_ms: z.number(),
  nivel: z.string(),
  mensagem: z.string(),
  span_id: z.string().nullish(),
});

export const metricaSchema = z.object({
  nome: z.string(),
  valor: z.number(),
  unidade: z.string().nullish(),
});

const inicioSchema = z.object({ trace_id: z.string().nullish(), data_referencia: z.string().nullish() }).passthrough();
const fimSchema = z.object({ trace_id: z.string().nullish(), latencia_ms: z.number().nullish() }).passthrough();
const erroSchema = z.object({ status: z.number().nullish(), detail: z.string().nullish() }).passthrough();

export type EventoSpan = z.infer<typeof spanSchema>;
export type EventoLog = z.infer<typeof logSchema>;
export type EventoMetrica = z.infer<typeof metricaSchema>;

export type EventoStream =
  | { tipo: "inicio"; traceId?: string | null }
  | { tipo: "span"; span: EventoSpan }
  | { tipo: "log"; log: EventoLog }
  | { tipo: "metrica"; metrica: EventoMetrica }
  | { tipo: "resposta"; resposta: RespostaChat }
  | { tipo: "fim"; traceId?: string | null; latenciaMs?: number | null };

/** O servidor publicado ainda não tem a rota de streaming. */
export class StreamIndisponivel extends Error {}

function interpretar(evento: string, dados: string): EventoStream | null {
  let json: unknown;
  try {
    json = JSON.parse(dados);
  } catch {
    return null;
  }
  switch (evento) {
    case "inicio": {
      const r = inicioSchema.safeParse(json);
      return r.success ? { tipo: "inicio", traceId: r.data.trace_id } : null;
    }
    case "span": {
      const r = spanSchema.safeParse(json);
      return r.success ? { tipo: "span", span: r.data } : null;
    }
    case "log": {
      const r = logSchema.safeParse(json);
      return r.success ? { tipo: "log", log: r.data } : null;
    }
    case "metrica": {
      const r = metricaSchema.safeParse(json);
      return r.success ? { tipo: "metrica", metrica: r.data } : null;
    }
    case "resposta":
      return { tipo: "resposta", resposta: respostaChatSchema.parse(json) as RespostaChat };
    case "fim": {
      const r = fimSchema.safeParse(json);
      return r.success ? { tipo: "fim", traceId: r.data.trace_id, latenciaMs: r.data.latencia_ms } : null;
    }
    case "erro": {
      const r = erroSchema.safeParse(json);
      const status = r.success ? (r.data.status ?? 503) : 503;
      throw new ApiError(status, (r.success && r.data.detail) || "erro no streaming");
    }
    default:
      return null;
  }
}

/** Separa o texto recebido em blocos SSE completos ("\n\n") e devolve o que sobrou. */
export function lerBlocosSse(buffer: string): { blocos: { evento: string; dados: string }[]; resto: string } {
  const normalizado = buffer.replace(/\r\n/g, "\n");
  const partes = normalizado.split("\n\n");
  const resto = partes.pop() ?? "";
  const blocos = partes
    .map((bloco) => {
      let evento = "message";
      const dados: string[] = [];
      for (const linha of bloco.split("\n")) {
        if (linha.startsWith(":")) continue; // comentário / keep-alive
        const i = linha.indexOf(":");
        const campo = i === -1 ? linha : linha.slice(0, i);
        const valor = i === -1 ? "" : linha.slice(i + 1).replace(/^ /, "");
        if (campo === "event") evento = valor;
        else if (campo === "data") dados.push(valor);
      }
      return { evento, dados: dados.join("\n") };
    })
    .filter((b) => b.dados.length > 0);
  return { blocos, resto };
}

export async function postChatStream(
  body: PerguntaRequest,
  onEvento: (e: EventoStream) => void,
  signal?: AbortSignal,
): Promise<RespostaChat> {
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}/api/v1/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    throw new ApiError(0, "sem conexão com o servidor");
  }
  if (res.status === 404 || res.status === 405) throw new StreamIndisponivel();
  if (!res.ok) {
    const corpo = (await res.json().catch(() => ({}))) as { detail?: unknown; retry_after_s?: number };
    const detail = typeof corpo.detail === "string" ? corpo.detail : res.statusText;
    const retry = corpo.retry_after_s ?? (Number(res.headers.get("Retry-After")) || undefined);
    throw new ApiError(res.status, detail, retry);
  }
  if (!res.body || !(res.headers.get("content-type") ?? "").includes("text/event-stream")) {
    throw new StreamIndisponivel();
  }

  const leitor = res.body.getReader();
  const decodificador = new TextDecoder();
  let buffer = "";
  let resposta: RespostaChat | null = null;

  for (;;) {
    let parte: ReadableStreamReadResult<Uint8Array>;
    try {
      parte = await leitor.read();
    } catch {
      throw new ApiError(0, "conexão interrompida durante a resposta");
    }
    if (parte.done) break;
    buffer += decodificador.decode(parte.value, { stream: true });
    const { blocos, resto } = lerBlocosSse(buffer);
    buffer = resto;
    for (const b of blocos) {
      const e = interpretar(b.evento, b.dados);
      if (!e) continue;
      if (e.tipo === "resposta") resposta = e.resposta;
      onEvento(e);
    }
  }
  buffer += decodificador.decode();
  for (const b of lerBlocosSse(buffer + "\n\n").blocos) {
    const e = interpretar(b.evento, b.dados);
    if (!e) continue;
    if (e.tipo === "resposta") resposta = e.resposta;
    onEvento(e);
  }

  if (!resposta) throw new ApiError(503, "o streaming terminou sem resposta");
  return resposta;
}
