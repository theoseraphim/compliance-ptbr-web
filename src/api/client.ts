import { config } from "../config";
import type {
  Atendimento,
  DocumentoCompleto,
  FeedbackRequest,
  Health,
  ListaAlertas,
  ListaAtendimentos,
  ListaDocumentos,
  ListaRegistros,
  Meta,
  NovaMensagemAtendimento,
  NovoChamadoSuporte,
  PerguntaRequest,
  RelatorioAvaliacao,
  RespostaChat,
  RespostaSimulacao,
  StatusAtendimento,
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

// ------------------------------------------------------------------ atendimento humano

/** Acesso à área do atendente: token (atendente real) ou sessão do visitante (modo demonstração). */
export interface Acesso {
  sessaoId: string;
  token?: string | null;
}

function cabecalhos(acesso: Acesso): Record<string, string> {
  return acesso.token ? { "X-Atendente-Token": acesso.token } : {};
}

function query(acesso: Acesso, extra: Record<string, string | undefined> = {}): string {
  const p = new URLSearchParams();
  if (!acesso.token) p.set("sessao_id", acesso.sessaoId);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const listAtendimentos = (acesso: Acesso, status?: StatusAtendimento) =>
  request<ListaAtendimentos>(`/api/v1/atendimentos${query(acesso, { status })}`, { headers: cabecalhos(acesso) });

export const getAtendimento = (id: string, acesso: Acesso) =>
  request<Atendimento>(`/api/v1/atendimentos/${encodeURIComponent(id)}${query(acesso)}`, {
    headers: cabecalhos(acesso),
  });

export const postMensagemAtendimento = (id: string, acesso: Acesso, corpo: Omit<NovaMensagemAtendimento, "sessao_id">) =>
  request<Atendimento>(`/api/v1/atendimentos/${encodeURIComponent(id)}/mensagens`, {
    method: "POST",
    headers: corpo.autor === "atendente" ? cabecalhos(acesso) : {},
    body: JSON.stringify({ ...corpo, sessao_id: acesso.sessaoId }),
  });

export const postStatusAtendimento = (id: string, acesso: Acesso, status: StatusAtendimento) =>
  request<Atendimento>(`/api/v1/atendimentos/${encodeURIComponent(id)}/status`, {
    method: "POST",
    headers: cabecalhos(acesso),
    body: JSON.stringify({ status, sessao_id: acesso.sessaoId }),
  });

export const postSuporte = (corpo: NovoChamadoSuporte) =>
  request<Atendimento>("/api/v1/suporte", { method: "POST", body: JSON.stringify(corpo) });

export const postFeedback = (corpo: FeedbackRequest) =>
  request<{ ok: true }>("/api/v1/feedback", { method: "POST", body: JSON.stringify(corpo) });

export const getRegistro = (acesso: Acesso, limite = 50) =>
  request<ListaRegistros>(`/api/v1/registro${query(acesso, { limite: String(limite) })}`, {
    headers: cabecalhos(acesso),
  });
