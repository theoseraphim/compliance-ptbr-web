import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  type Acesso,
  ApiError,
  getAlertas,
  getAtendimento,
  getAvaliacao,
  getDocumento,
  getHealth,
  getMeta,
  getRegistro,
  listAtendimentos,
  listDocumentos,
  postChat,
  postFeedback,
  postMensagemAtendimento,
  postSimulacao,
  postStatusAtendimento,
  postSuporte,
} from "./client";
import type { Atendimento, NovaMensagemAtendimento, PerguntaRequest, StatusAtendimento } from "./types";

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

// ------------------------------------------------------------------ atendimento humano

const chaveAcesso = (a: Acesso) => (a.token ? "token" : a.sessaoId);

/** Fila do atendente; atualiza a cada 10 s para mostrar novos encaminhamentos. */
export const useAtendimentos = (acesso: Acesso, status?: StatusAtendimento, ativo = true) =>
  useQuery({
    queryKey: ["atendimentos", chaveAcesso(acesso), status],
    queryFn: () => listAtendimentos(acesso, status),
    enabled: ativo,
    refetchInterval: 10_000,
    retry: false,
  });

/** Um atendimento com a conversa; enquanto não estiver resolvido, atualiza a cada 5 s (respostas do atendente). */
export const useAtendimento = (id: string | null, acesso: Acesso) =>
  useQuery({
    queryKey: ["atendimento", id, chaveAcesso(acesso)],
    queryFn: () => getAtendimento(id!, acesso),
    enabled: id !== null,
    refetchInterval: (q) => (q.state.data?.status === "resolvido" ? false : 5_000),
    retry: false,
  });

function useAtualizaAtendimento() {
  const qc = useQueryClient();
  return (at: Atendimento) => {
    qc.setQueriesData({ queryKey: ["atendimento", at.id] }, at);
    void qc.invalidateQueries({ queryKey: ["atendimentos"] });
  };
}

export function useEnviarMensagem(id: string, acesso: Acesso) {
  const atualizar = useAtualizaAtendimento();
  return useMutation({
    mutationFn: (corpo: Omit<NovaMensagemAtendimento, "sessao_id">) => postMensagemAtendimento(id, acesso, corpo),
    onSuccess: atualizar,
  });
}

export function useMudarStatus(id: string, acesso: Acesso) {
  const atualizar = useAtualizaAtendimento();
  return useMutation({
    mutationFn: (status: StatusAtendimento) => postStatusAtendimento(id, acesso, status),
    onSuccess: atualizar,
  });
}

export function useAbrirChamado() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postSuporte,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimentos"] }),
  });
}

export const useFeedback = () => useMutation({ mutationFn: postFeedback });

export const useRegistro = (acesso: Acesso, ativo = true) =>
  useQuery({
    queryKey: ["registro", chaveAcesso(acesso)],
    queryFn: () => getRegistro(acesso),
    enabled: ativo,
    refetchInterval: 15_000,
    retry: false,
  });
