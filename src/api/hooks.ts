import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ApiError,
  getAlertas,
  getAvaliacao,
  getDocumento,
  getHealth,
  getMeta,
  listDocumentos,
  postChat,
  postSimulacao,
} from "./client";
import type { PerguntaRequest } from "./types";

const TIMEOUT_HEALTH_MS = 3000;

/** /health com timeout de 3 s; enquanto falhar, tenta de novo a cada 5 s (servidor "acordando"). */
export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => getHealth(AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_HEALTH_MS)])),
    retry: false,
    refetchInterval: (query) => (query.state.status === "success" ? 60_000 : 5_000),
    refetchOnWindowFocus: false,
  });
}

export const useMeta = () => useQuery({ queryKey: ["meta"], queryFn: getMeta, staleTime: 5 * 60_000 });

/** Envia a pergunta. Falha de rede (servidor dormindo) é repetida a cada 5 s por até 1 minuto. */
export function useChat() {
  return useMutation({
    mutationFn: (body: PerguntaRequest) => postChat(body),
    retry: (falhas, erro) => erro instanceof ApiError && erro.status === 0 && falhas < 12,
    retryDelay: 5_000,
  });
}

export const useDocumentos = (dataReferencia?: string) =>
  useQuery({ queryKey: ["documentos", dataReferencia], queryFn: () => listDocumentos(dataReferencia) });

export const useDocumento = (docId: string, versao: string) =>
  useQuery({ queryKey: ["documento", docId, versao], queryFn: () => getDocumento(docId, versao) });

export const useAvaliacao = () =>
  useQuery({ queryKey: ["avaliacao"], queryFn: getAvaliacao, retry: false });

export const useAlertas = () => useQuery({ queryKey: ["alertas"], queryFn: getAlertas });

export function useSimulacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postSimulacao,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alertas"] }),
  });
}
