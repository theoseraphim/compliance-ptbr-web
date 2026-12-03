import { useCallback, useEffect, useState } from "react";

import type { RespostaChat } from "../api/types";
import { gravar, ler, novoId } from "./armazenamento";
import { hojeSaoPaulo } from "./dates";
import { encerrar, type Rastro } from "./rastro";

export interface Mensagem {
  id: string;
  pergunta: string;
  data: string;
  estado: "pendente" | "ok" | "erro";
  resposta?: RespostaChat;
  /** Traces, logs e métricas do streaming (quando o servidor tem /chat/stream). */
  rastro?: Rastro;
  erro?: string;
  feedback?: "util" | "nao_util";
}

export interface Conversa {
  id: string;
  titulo: string;
  criadaEm: string;
  data: string; // data de referência escolhida nesta conversa
  mensagens: Mensagem[];
}

const CHAVE = "cfp:conversas";
const MAX_CONVERSAS = 30;

function nova(): Conversa {
  return { id: novoId("c"), titulo: "Nova conversa", criadaEm: new Date().toISOString(), data: hojeSaoPaulo(), mensagens: [] };
}

/** Mensagens que ficaram "pendente" quando a página fechou viram erro ao recarregar. */
function carregar(): Conversa[] {
  const salvas = ler<Conversa[]>(CHAVE, []);
  if (!Array.isArray(salvas) || salvas.length === 0) return [nova()];
  return salvas.map((c) => ({
    ...c,
    mensagens: c.mensagens.map((m) =>
      m.estado === "pendente"
        ? {
            ...m,
            estado: "erro" as const,
            erro: "A consulta foi interrompida. Pergunte de novo.",
            rastro: m.rastro ? encerrar(m.rastro, true) : undefined,
          }
        : m,
    ),
  }));
}

/** Conversas guardadas só neste navegador (localStorage). Nada disso vai para o servidor além das perguntas. */
export function useConversas() {
  const [conversas, setConversas] = useState<Conversa[]>(carregar);
  const [atualId, setAtualId] = useState<string>(() => conversas[0]!.id);

  useEffect(() => gravar(CHAVE, conversas.slice(0, MAX_CONVERSAS)), [conversas]);

  const atual = conversas.find((c) => c.id === atualId) ?? conversas[0]!;

  const criar = useCallback(() => {
    const c = nova();
    setConversas((cs) => {
      // reaproveita uma conversa vazia em vez de empilhar várias
      const vazia = cs.find((x) => x.mensagens.length === 0);
      if (vazia) {
        setAtualId(vazia.id);
        return cs;
      }
      setAtualId(c.id);
      return [c, ...cs];
    });
  }, []);

  const remover = useCallback((id: string) => {
    setConversas((cs) => {
      const resto = cs.filter((c) => c.id !== id);
      const lista = resto.length ? resto : [nova()];
      setAtualId((a) => (a === id ? lista[0]!.id : a));
      return lista;
    });
  }, []);

  const atualizar = useCallback((id: string, fn: (c: Conversa) => Conversa) => {
    setConversas((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));
  }, []);

  return { conversas, atual, selecionar: setAtualId, criar, remover, atualizar };
}

export function tituloDaPergunta(pergunta: string): string {
  const t = pergunta.trim().replace(/\s+/g, " ");
  return t.length > 48 ? `${t.slice(0, 45)}…` : t;
}
