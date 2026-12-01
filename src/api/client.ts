import { config } from "../config";
import type {
  DocumentoCompleto,
  Health,
  ListaAlertas,
  ListaDocumentos,
  Meta,
  PerguntaRequest,
  RelatorioAvaliacao,
  RespostaChat,
  RespostaSimulacao,
} from "./types";
import { alertaIncidenteSchema, respostaChatSchema } from "./zod";

/** status 0 = falha de rede (servidor dormindo, sem internet ou CORS). */
export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
    public retryAfterS?: number,
  ) {
    super(detail);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, "sem conexão com o servidor");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { detail?: unknown; retry_after_s?: number };
    const detail = typeof body.detail === "string" ? body.detail : res.statusText;
    const retry = body.retry_after_s ?? (Number(res.headers.get("Retry-After")) || undefined);
    throw new ApiError(res.status, detail, retry);
  }
  return res.json() as Promise<T>;
}

export const getHealth = (signal?: AbortSignal) => request<Health>("/health", { signal });
export const getMeta = () => request<Meta>("/api/v1/meta");

export async function postChat(body: PerguntaRequest): Promise<RespostaChat> {
  const data = await request<unknown>("/api/v1/chat", { method: "POST", body: JSON.stringify(body) });
  return respostaChatSchema.parse(data); // falha controlada se o contrato divergir
}

export const listDocumentos = (dataReferencia?: string) =>
  request<ListaDocumentos>(
    `/api/v1/documentos${dataReferencia ? `?data_referencia=${encodeURIComponent(dataReferencia)}` : ""}`,
  );

export const getDocumento = (docId: string, versao: string) =>
  request<DocumentoCompleto>(
    `/api/v1/documentos/${encodeURIComponent(docId)}/versoes/${encodeURIComponent(versao)}`,
  );

export const getAvaliacao = () => request<RelatorioAvaliacao>("/api/v1/avaliacao");
export const getAlertas = () => request<ListaAlertas>("/api/v1/seguranca/alertas");

export async function postSimulacao(): Promise<RespostaSimulacao> {
  const data = await request<RespostaSimulacao>("/api/v1/seguranca/simulacao", { method: "POST", body: "{}" });
  return { alerta: alertaIncidenteSchema.parse(data.alerta) };
}
