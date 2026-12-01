import { type FormEvent, type KeyboardEvent, useId, useState } from "react";

import { Button } from "../ui/Button";

const MAX = 800;

/** Enter envia, Shift+Enter quebra linha; contador de 800 caracteres. */
export function ChatInput({ onEnviar, enviando }: { onEnviar: (texto: string) => void; enviando: boolean }) {
  const [texto, setTexto] = useState("");
  const id = useId();
  const valido = texto.trim().length >= 2;

  function enviar(e?: FormEvent) {
    e?.preventDefault();
    if (!valido || enviando) return;
    onEnviar(texto.trim());
    setTexto("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        Sua pergunta
      </label>
      <textarea
        id={id}
        value={texto}
        maxLength={MAX}
        rows={2}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ex.: Posso solicitar resgate com 20 dias?"
        className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-base"
        aria-describedby={`${id}-contador`}
      />
      <div className="flex items-center justify-between gap-2">
        <span id={`${id}-contador`} className="text-xs text-slate-500">
          {texto.length}/{MAX} · Enter envia, Shift+Enter quebra linha
        </span>
        <Button type="submit" disabled={!valido || enviando}>
          {enviando ? "Enviando…" : "Perguntar"}
        </Button>
      </div>
    </form>
  );
}
