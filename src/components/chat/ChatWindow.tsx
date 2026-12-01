import type { Citacao } from "../../api/types";
import { config } from "../../config";
import type { Mensagem } from "../../lib/conversas";
import { ErrorState } from "../ui/ErrorState";
import { Spinner } from "../ui/Spinner";
import { AnswerActions } from "./AnswerActions";
import { AnswerCard } from "./AnswerCard";
import { MessageBubble } from "./MessageBubble";

export type { Mensagem };

export function AvatarAssistente() {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marca-600 text-sm font-bold text-white"
    >
      {config.nomeAssistente.slice(0, 1)}
    </span>
  );
}

/** Lista de mensagens. role="log" + aria-live: o leitor de tela anuncia status e conclusão sem mover o foco. */
export function ChatWindow({
  mensagens,
  onAbrirCitacao,
  onFeedback,
}: {
  mensagens: Mensagem[];
  onAbrirCitacao: (c: Citacao) => void;
  onFeedback: (mensagemId: string, f: "util" | "nao_util") => void;
}) {
  return (
    <div role="log" aria-live="polite" aria-label="Conversa" className="space-y-5">
      {mensagens.map((m) => (
        <div key={m.id} className="space-y-2">
          <MessageBubble texto={m.pergunta} data={m.data} />
          <div className="flex gap-3">
            <AvatarAssistente />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-semibold text-slate-500">{config.nomeAssistente}</p>
              {m.estado === "pendente" && <Spinner rotulo="Consultando os documentos" />}
              {m.estado === "ok" && m.resposta && (
                <>
                  <AnswerCard resposta={m.resposta} onAbrirCitacao={onAbrirCitacao} />
                  <AnswerActions resposta={m.resposta} feedback={m.feedback} onFeedback={(f) => onFeedback(m.id, f)} />
                </>
              )}
              {m.estado === "erro" && m.erro && <ErrorState mensagem={m.erro} />}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
