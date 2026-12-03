import { type FormEvent, useId, useState } from "react";

import type { Acesso } from "../../api/client";
import { useEnviarMensagem } from "../../api/hooks";
import type { Atendimento, MensagemAtendimento } from "../../api/types";
import { formatarDataHora } from "../../lib/dates";
import { Button } from "../ui/Button";
import { ErrorState } from "../ui/ErrorState";

const AUTORES: Record<MensagemAtendimento["autor"], string> = {
  cliente: "Você",
  atendente: "Atendente",
  sistema: "Sistema",
};

function rotuloAutor(autor: MensagemAtendimento["autor"], papel: "cliente" | "atendente") {
  if (papel === "atendente") return autor === "cliente" ? "Cliente" : autor === "atendente" ? "Você (atendente)" : "Sistema";
  return AUTORES[autor];
}

/** Conversa de um atendimento, com campo de resposta. `papel` define quem está escrevendo. */
export function AtendimentoThread({
  atendimento,
  acesso,
  papel,
  respostasRapidas = [],
}: {
  atendimento: Atendimento;
  acesso: Acesso;
  papel: "cliente" | "atendente";
  respostasRapidas?: string[];
}) {
  const [texto, setTexto] = useState("");
  const enviar = useEnviarMensagem(atendimento.id, acesso);
  const id = useId();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const t = texto.trim();
    if (!t) return;
    enviar.mutate({ autor: papel, texto: t }, { onSuccess: () => setTexto("") });
  }

  return (
    <div className="space-y-3">
      <ol className="space-y-2" aria-label="Mensagens do atendimento">
        {atendimento.mensagens.map((m) => {
          const minha = m.autor === papel;
          const sistema = m.autor === "sistema";
          return (
            <li key={m.id} className={`flex ${sistema ? "justify-center" : minha ? "justify-end" : "justify-start"}`}>
              <div
                className={
                  sistema
                    ? "rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600"
                    : `max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                        minha ? "bg-marca-600 text-white" : "border border-slate-200 bg-superficie text-slate-900"
                      }`
                }
              >
                {!sistema && (
                  <p className={`text-xs font-semibold ${minha ? "text-marca-100" : "text-slate-500"}`}>
                    {rotuloAutor(m.autor, papel)} · {formatarDataHora(m.ts)}
                  </p>
                )}
                <p className="whitespace-pre-wrap">{m.texto}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {papel === "cliente" && atendimento.status !== "resolvido" && atendimento.ultimo_autor !== "atendente" && (
        <p className="text-sm text-slate-600" role="status">
          Aguardando uma pessoa da equipe. A resposta aparece aqui automaticamente.
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-2">
        {respostasRapidas.length > 0 && (
          <div className="flex flex-wrap gap-2" aria-label="Respostas rápidas">
            {respostasRapidas.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setTexto(r)}
                className="min-h-11 rounded-lg border border-slate-300 bg-superficie px-3 text-left text-xs text-slate-700 hover:bg-slate-100"
              >
                {r.length > 60 ? `${r.slice(0, 57)}…` : r}
              </button>
            ))}
          </div>
        )}
        <label htmlFor={id} className="sr-only">
          {papel === "atendente" ? "Resposta ao cliente" : "Mensagem para a equipe"}
        </label>
        <textarea
          id={id}
          rows={2}
          maxLength={1000}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={papel === "atendente" ? "Escreva a resposta ao cliente" : "Escreva para a equipe (sem dados pessoais reais)"}
          className="w-full rounded-lg border border-slate-300 bg-superficie p-2 text-sm"
        />
        {enviar.isError && <ErrorState mensagem="Não foi possível enviar. Tente de novo." />}
        <div className="flex justify-end">
          <Button type="submit" disabled={!texto.trim() || enviar.isPending}>
            {enviar.isPending ? "Enviando…" : "Enviar"}
          </Button>
        </div>
      </form>
    </div>
  );
}
