import type { Conversa } from "../../lib/conversas";
import { Button } from "../ui/Button";

/** Histórico de conversas deste navegador: nova conversa, trocar e apagar. */
export function ConversationSidebar({
  conversas,
  atualId,
  onSelecionar,
  onNova,
  onRemover,
}: {
  conversas: Conversa[];
  atualId: string;
  onSelecionar: (id: string) => void;
  onNova: () => void;
  onRemover: (id: string) => void;
}) {
  return (
    <nav aria-label="Conversas" className="space-y-3">
      <Button className="w-full" onClick={onNova}>
        + Nova conversa
      </Button>
      <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {conversas.map((c) => {
          const atual = c.id === atualId;
          return (
            <li key={c.id} className="flex shrink-0 items-stretch lg:shrink">
              <button
                type="button"
                onClick={() => onSelecionar(c.id)}
                aria-current={atual ? "true" : undefined}
                className={`min-h-11 flex-1 rounded-l-lg px-3 py-2 text-left text-sm ${
                  atual ? "bg-marca-50 font-semibold text-marca-700" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="line-clamp-2">{c.titulo}</span>
                <span className="block text-xs font-normal text-slate-500">
                  {c.mensagens.length} {c.mensagens.length === 1 ? "pergunta" : "perguntas"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemover(c.id)}
                className="min-h-11 min-w-11 rounded-r-lg text-slate-500 hover:bg-slate-100 hover:text-bloqueio-800"
                aria-label={`Apagar a conversa "${c.titulo}"`}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="hidden text-xs text-slate-500 lg:block">
        As conversas ficam guardadas só neste navegador.
      </p>
    </nav>
  );
}
