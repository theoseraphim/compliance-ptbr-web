import type { Citacao } from "../../api/types";
import { config } from "../../config";
import type { Mensagem } from "../../lib/conversas";
import { ErrorState } from "../ui/ErrorState";
import { AvatarLina } from "../ui/Lina";
import { AnswerActions } from "./AnswerActions";
import { AnswerCard } from "./AnswerCard";
import { MessageBubble } from "./MessageBubble";
import { PassosAoVivo, RastroRecolhivel } from "./TracePanel";

export type { Mensagem };

/** Avatar do assistente: rosto da Lina. */
export function AvatarAssistente() {
  return <AvatarLina />;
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
    <div role="log" aria-live="polite" aria-label="Conversa" className="space-y-6">
      {mensagens.map((m) => (
        <div key={m.id} className="space-y-3">
          <MessageBubble texto={m.pergunta} data={m.data} />
          <div className="flex gap-3 animate-entrar">
            <AvatarAssistente />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-semibold text-slate-500">{config.nomeAssistente}</p>
              {m.estado === "pendente" && <PassosAoVivo rastro={m.rastro} />}
              {m.estado === "ok" && m.resposta && (
                <>
                  <AnswerCard resposta={m.resposta} onAbrirCitacao={onAbrirCitacao} />
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <AnswerActions resposta={m.resposta} feedback={m.feedback} onFeedback={(f) => onFeedback(m.id, f)} />
                  </div>
                  {m.rastro && <RastroRecolhivel rastro={m.rastro} />}
                </>
              )}
              {m.estado === "erro" && m.erro && (
                <>
                  <ErrorState mensagem={m.erro} />
                  {m.rastro && m.rastro.spans.length > 0 && <RastroRecolhivel rastro={m.rastro} />}
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
