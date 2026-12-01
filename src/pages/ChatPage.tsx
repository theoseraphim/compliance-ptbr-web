import { useCallback, useState } from "react";

import { ApiError } from "../api/client";
import { useChat, useMeta } from "../api/hooks";
import type { Citacao, PerguntaExemplo } from "../api/types";
import { ChatInput } from "../components/chat/ChatInput";
import { ChatWindow, type Mensagem } from "../components/chat/ChatWindow";
import { ReferenceDatePicker } from "../components/chat/ReferenceDatePicker";
import { SuggestedQuestions } from "../components/chat/SuggestedQuestions";
import { CitationPanel } from "../components/citations/CitationPanel";
import { hojeSaoPaulo } from "../lib/dates";

function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError && erro.status === 429) {
    return `Muitas perguntas seguidas. Tente de novo em ${erro.retryAfterS ?? 60} segundos.`;
  }
  if (erro instanceof ApiError && erro.status === 422) {
    return "A pergunta precisa ter entre 2 e 800 caracteres.";
  }
  // 503, rede, servidor dormindo ou contrato divergente: abstenção amigável, sem quebrar a tela.
  return "Não consegui consultar os documentos agora. Vou chamar alguém.";
}

export function ChatPage() {
  const [data, setData] = useState(hojeSaoPaulo());
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [citacao, setCitacao] = useState<Citacao | null>(null);
  const chat = useChat();
  const meta = useMeta();

  const perguntar = useCallback(
    async (pergunta: string, dataReferencia: string) => {
      const id = crypto.randomUUID();
      setMensagens((ms) => [...ms, { id, pergunta, data: dataReferencia, estado: "pendente" }]);
      try {
        const resposta = await chat.mutateAsync({ pergunta, data_referencia: dataReferencia });
        setMensagens((ms) => ms.map((m) => (m.id === id ? { ...m, estado: "ok", resposta } : m)));
      } catch (erro) {
        setMensagens((ms) => ms.map((m) => (m.id === id ? { ...m, estado: "erro", erro: mensagemDeErro(erro) } : m)));
      }
    },
    [chat],
  );

  function escolherSugestao(p: PerguntaExemplo) {
    const d = p.data_referencia ?? data;
    if (p.data_referencia) setData(p.data_referencia);
    void perguntar(p.pergunta, d);
  }

  const fecharCitacao = useCallback(() => setCitacao(null), []);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">Compliance que fala português</h1>
        <p className="text-slate-700">
          Respostas só com base nos documentos oficiais do cenário, sempre com a fonte. Na dúvida, chamo alguém.
        </p>
        <ReferenceDatePicker valor={data} onMudar={setData} />
      </div>

      {mensagens.length === 0 ? (
        <SuggestedQuestions perguntas={meta.data?.perguntas_exemplo} onEscolher={escolherSugestao} />
      ) : (
        <ChatWindow mensagens={mensagens} onAbrirCitacao={setCitacao} />
      )}

      <div className="sticky bottom-0 -mx-4 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur">
        <ChatInput enviando={chat.isPending} onEnviar={(t) => void perguntar(t, data)} />
      </div>

      {mensagens.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-marca-700">Mais perguntas de exemplo</summary>
          <div className="mt-3">
            <SuggestedQuestions perguntas={meta.data?.perguntas_exemplo} onEscolher={escolherSugestao} />
          </div>
        </details>
      )}

      <CitationPanel citacao={citacao} onFechar={fecharCitacao} />
    </div>
  );
}
