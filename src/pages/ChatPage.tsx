import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { ApiError } from "../api/client";
import { useChat, useMeta } from "../api/hooks";
import type { Citacao, PerguntaExemplo } from "../api/types";
import { ChatInput } from "../components/chat/ChatInput";
import { AvatarAssistente, ChatWindow } from "../components/chat/ChatWindow";
import { ConversationSidebar } from "../components/chat/ConversationSidebar";
import { ReferenceDatePicker } from "../components/chat/ReferenceDatePicker";
import { SuggestedQuestions } from "../components/chat/SuggestedQuestions";
import { CitationPanel } from "../components/citations/CitationPanel";
import { config } from "../config";
import { novoId, sessaoDoVisitante } from "../lib/armazenamento";
import { tituloDaPergunta, useConversas } from "../lib/conversas";

function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError && erro.status === 429) {
    return `Muitas perguntas seguidas. Tente de novo em ${erro.retryAfterS ?? 60} segundos.`;
  }
  if (erro instanceof ApiError && erro.status === 422) {
    return "A pergunta precisa ter entre 2 e 800 caracteres.";
  }
  if (erro instanceof ApiError && erro.status === 403) {
    return "Acesso temporariamente bloqueado por excesso de requisições. Tente mais tarde.";
  }
  // 503, rede, servidor dormindo ou contrato divergente: abstenção amigável, sem quebrar a tela.
  return "Não consegui consultar os documentos agora. Vou chamar alguém.";
}

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export function ChatPage() {
  const { conversas, atual, selecionar, criar, remover, atualizar } = useConversas();
  const [citacao, setCitacao] = useState<Citacao | null>(null);
  const [params, setParams] = useSearchParams();
  const chat = useChat();
  const meta = useMeta();
  const fimRef = useRef<HTMLDivElement>(null);
  const consumido = useRef(false);

  const perguntar = useCallback(
    async (conversaId: string, pergunta: string, dataReferencia: string) => {
      const id = novoId("m");
      atualizar(conversaId, (c) => ({
        ...c,
        titulo: c.mensagens.length === 0 ? tituloDaPergunta(pergunta) : c.titulo,
        mensagens: [...c.mensagens, { id, pergunta, data: dataReferencia, estado: "pendente" }],
      }));
      try {
        const resposta = await chat.mutateAsync({
          pergunta,
          data_referencia: dataReferencia,
          sessao_id: sessaoDoVisitante(),
        });
        atualizar(conversaId, (c) => ({
          ...c,
          mensagens: c.mensagens.map((m) => (m.id === id ? { ...m, estado: "ok", resposta } : m)),
        }));
      } catch (erro) {
        atualizar(conversaId, (c) => ({
          ...c,
          mensagens: c.mensagens.map((m) => (m.id === id ? { ...m, estado: "erro", erro: mensagemDeErro(erro) } : m)),
        }));
      }
    },
    [atualizar, chat],
  );

  const mudarData = (data: string) => atualizar(atual.id, (c) => ({ ...c, data }));

  function escolherSugestao(p: PerguntaExemplo) {
    const d = p.data_referencia ?? atual.data;
    if (p.data_referencia) mudarData(p.data_referencia);
    void perguntar(atual.id, p.pergunta, d);
  }

  // Links vindos de outras páginas: /?pergunta=...&data=AAAA-MM-DD
  useEffect(() => {
    const pergunta = params.get("pergunta");
    if (!pergunta || consumido.current) return;
    consumido.current = true;
    const data = params.get("data");
    const d = data && DATA_ISO.test(data) ? data : atual.data;
    if (d !== atual.data) mudarData(d);
    setParams({}, { replace: true });
    void perguntar(atual.id, pergunta.slice(0, 800), d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    fimRef.current?.scrollIntoView?.({ block: "end", behavior: "smooth" });
  }, [atual.mensagens.length]);

  const fecharCitacao = useCallback(() => setCitacao(null), []);
  const vazia = atual.mensagens.length === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <ConversationSidebar
          conversas={conversas}
          atualId={atual.id}
          onSelecionar={selecionar}
          onNova={criar}
          onRemover={remover}
        />
      </aside>

      <div className="min-w-0 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">Compliance que fala português</h1>
          <p className="text-slate-700">
            Respostas só com base nos documentos oficiais do cenário, sempre com a fonte. Na dúvida, chamo alguém.
          </p>
          <ReferenceDatePicker valor={atual.data} onMudar={mudarData} />
        </div>

        {vazia ? (
          <div className="space-y-5">
            <div className="flex gap-3">
              <AvatarAssistente />
              <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 text-slate-800">
                <p>
                  Oi! Eu sou {config.usarLina ? "a Lina" : "o assistente"} da Estrutura Horizonte (cenário fictício). Explico
                  as regras dos documentos oficiais e mostro de onde tirei cada resposta.
                </p>
                <p className="mt-2">Quando os documentos não dizem algo, eu não invento: chamo alguém da equipe.</p>
              </div>
            </div>
            <SuggestedQuestions perguntas={meta.data?.perguntas_exemplo} onEscolher={escolherSugestao} />
          </div>
        ) : (
          <ChatWindow
            mensagens={atual.mensagens}
            onAbrirCitacao={setCitacao}
            onFeedback={(mensagemId, f) =>
              atualizar(atual.id, (c) => ({
                ...c,
                mensagens: c.mensagens.map((m) => (m.id === mensagemId ? { ...m, feedback: f } : m)),
              }))
            }
          />
        )}
        <div ref={fimRef} />

        <div className="sticky bottom-0 -mx-4 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur">
          <ChatInput enviando={chat.isPending} onEnviar={(t) => void perguntar(atual.id, t, atual.data)} />
        </div>

        {!vazia && (
          <details className="text-sm">
            <summary className="cursor-pointer text-marca-700">Mais perguntas de exemplo</summary>
            <div className="mt-3">
              <SuggestedQuestions perguntas={meta.data?.perguntas_exemplo} onEscolher={escolherSugestao} />
            </div>
          </details>
        )}
      </div>

      <CitationPanel citacao={citacao} onFechar={fecharCitacao} />
    </div>
  );
}
