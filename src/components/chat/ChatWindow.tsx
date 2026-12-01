import type { Citacao, RespostaChat } from "../../api/types";
import { ErrorState } from "../ui/ErrorState";
import { Spinner } from "../ui/Spinner";
import { AnswerCard } from "./AnswerCard";
import { MessageBubble } from "./MessageBubble";

export interface Mensagem {
  id: string;
  pergunta: string;
  data: string;
  estado: "pendente" | "ok" | "erro";
  resposta?: RespostaChat;
  erro?: string;
}

/** Lista de mensagens. role="log" + aria-live: o leitor de tela anuncia status e conclusão sem mover o foco. */
export function ChatWindow({ mensagens, onAbrirCitacao }: { mensagens: Mensagem[]; onAbrirCitacao: (c: Citacao) => void }) {
  return (
    <div role="log" aria-live="polite" aria-label="Conversa" className="space-y-4">
      {mensagens.map((m) => (
        <div key={m.id} className="space-y-2">
          <MessageBubble texto={m.pergunta} data={m.data} />
          {m.estado === "pendente" && <Spinner rotulo="Consultando os documentos" />}
          {m.estado === "ok" && m.resposta && <AnswerCard resposta={m.resposta} onAbrirCitacao={onAbrirCitacao} />}
          {m.estado === "erro" && m.erro && <ErrorState mensagem={m.erro} />}
        </div>
      ))}
    </div>
  );
}
