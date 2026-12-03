import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { ApiError } from "../api/client";
import { useChat, useMeta } from "../api/hooks";
import { postChatStream, StreamIndisponivel } from "../api/stream";
import type { Citacao, PerguntaExemplo, RespostaChat } from "../api/types";
import { ChatInput } from "../components/chat/ChatInput";
import { ChatWindow } from "../components/chat/ChatWindow";
import { ConversationSidebar } from "../components/chat/ConversationSidebar";
import { ReferenceDatePicker } from "../components/chat/ReferenceDatePicker";
import { SuggestedQuestions } from "../components/chat/SuggestedQuestions";
import { CitationPanel } from "../components/citations/CitationPanel";
import { Icone } from "../components/ui/Icone";
import { Lina } from "../components/ui/Lina";
import { useToast } from "../components/ui/Toast";
import { config } from "../config";
import { novoId, sessaoDoVisitante } from "../lib/armazenamento";
import { type Mensagem, tituloDaPergunta, useConversas } from "../lib/conversas";
import { aplicarEvento, encerrar, novoRastro } from "../lib/rastro";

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
  const [enviando, setEnviando] = useState(false);
  const [params, setParams] = useSearchParams();
  const chat = useChat();
  const meta = useMeta();
  const toast = useToast();
  const fimRef = useRef<HTMLDivElement>(null);
  const consumido = useRef(false);

  const perguntar = useCallback(
    async (conversaId: string, pergunta: string, dataReferencia: string) => {
      const id = novoId("m");
      setEnviando(true);
      atualizar(conversaId, (c) => ({
        ...c,
        titulo: c.mensagens.length === 0 ? tituloDaPergunta(pergunta) : c.titulo,
        mensagens: [...c.mensagens, { id, pergunta, data: dataReferencia, estado: "pendente", rastro: novoRastro() }],
      }));
      const mudarMensagem = (fn: (m: Mensagem) => Mensagem) =>
        atualizar(conversaId, (c) => ({ ...c, mensagens: c.mensagens.map((m) => (m.id === id ? fn(m) : m)) }));

      const body = { pergunta, data_referencia: dataReferencia, sessao_id: sessaoDoVisitante() };
      try {
        let resposta: RespostaChat;
        try {
          // 1º: streaming com traces, logs e métricas ao vivo.
          resposta = await postChatStream(body, (e) =>
            mudarMensagem((m) => ({ ...m, rastro: aplicarEvento(m.rastro ?? novoRastro(), e) })),
          );
        } catch (erro) {
          // Servidor sem a rota nova ou dormindo (rede): cai para POST /chat, que repete enquanto acorda.
          const semStream = erro instanceof StreamIndisponivel;
          const rede = erro instanceof ApiError && erro.status === 0;
          if (!semStream && !rede) throw erro;
          const inicio = performance.now();
          resposta = await chat.mutateAsync(body);
          mudarMensagem((m) => ({
            ...m,
            rastro: { ...novoRastro("sem_stream"), latenciaMs: Math.round(performance.now() - inicio), concluido: true },
          }));
        }
        mudarMensagem((m) => ({ ...m, estado: "ok", resposta, rastro: m.rastro ? encerrar(m.rastro) : undefined }));
        if (resposta.atendimento_id) {
          toast.info("Atendimento aberto", "Uma pessoa da equipe vai continuar esta conversa. Acompanhe abaixo da resposta.");
        } else if (resposta.status === "bloqueada_seguranca") {
          toast.aviso("Tentativa de manipulação bloqueada", "O pedido foi registrado na página Segurança.");
        }
      } catch (erro) {
        const msg = mensagemDeErro(erro);
        mudarMensagem((m) => ({ ...m, estado: "erro", erro: msg, rastro: m.rastro ? encerrar(m.rastro, true) : undefined }));
        if (erro instanceof ApiError && erro.status === 429) toast.aviso("Calma aí", msg);
      } finally {
        setEnviando(false);
      }
    },
    [atualizar, chat, toast],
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
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
      <aside className="order-last lg:sticky lg:top-28 lg:order-none lg:self-start">
        <div className="rounded-2xl border border-slate-200 bg-superficie p-3 shadow-cartao">
          <ConversationSidebar
            conversas={conversas}
            atualId={atual.id}
            onSelecionar={selecionar}
            onNova={criar}
            onRemover={remover}
          />
        </div>
        <Link
          to="/material"
          className="mt-3 hidden items-center gap-2 rounded-2xl border border-dashed border-marca-400/60 bg-marca-50 p-3 text-sm font-medium text-marca-700 hover:border-marca-500 lg:flex"
        >
          <Icone nome="prancheta" className="h-4 w-4" />
          Casos de teste prontos para clicar
          <Icone nome="seta" className="ml-auto h-4 w-4" />
        </Link>
      </aside>

      <div className="min-w-0 space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-superficie px-5 py-5 shadow-cartao sm:px-7">
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-marca-50 via-transparent to-acento-50" />
          <div className="relative flex items-center gap-5">
            <div className="min-w-0 flex-1 space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full bg-superficie/70 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-marca-700 ring-1 ring-marca-200">
                <Icone nome="chat" className="h-3.5 w-3.5" /> THJK Compliance
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Pergunte {config.usarLina ? "à Lina" : "ao assistente"}
              </h1>
              <p className="max-w-2xl text-slate-700">
                Respostas só com base nos documentos oficiais do cenário, sempre com a fonte. Na dúvida, chamo alguém. Você
                acompanha cada etapa ao vivo: traces, logs e métricas.
              </p>
              <ReferenceDatePicker valor={atual.data} onMudar={mudarData} />
            </div>
            <Lina pose={vazia ? "ola" : "explicando"} className="hidden h-40 shrink-0 self-end -mb-5 md:block" />
          </div>
        </section>

        {vazia ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-superficie p-5 shadow-cartao">
              <p className="text-slate-800">
                Oi! Eu sou {config.usarLina ? "a Lina" : "o assistente"} da Estrutura Horizonte (cenário fictício). Explico
                as regras dos documentos oficiais e mostro de onde tirei cada resposta.
              </p>
              <p className="mt-2 text-slate-700">Quando os documentos não dizem algo, eu não invento: chamo alguém da equipe.</p>
            </div>
            <SuggestedQuestions perguntas={meta.data?.perguntas_exemplo} onEscolher={escolherSugestao} />
          </div>
        ) : (
          <ChatWindow
            mensagens={atual.mensagens}
            onAbrirCitacao={setCitacao}
            onFeedback={(mensagemId, f) => {
              atualizar(atual.id, (c) => ({
                ...c,
                mensagens: c.mensagens.map((m) => (m.id === mensagemId ? { ...m, feedback: f } : m)),
              }));
              toast.sucesso("Obrigado pela avaliação", f === "util" ? "Que bom que ajudou." : "Vamos usar isso para melhorar.");
            }}
          />
        )}
        <div ref={fimRef} />

        <div className="sticky bottom-3 z-10">
          <div className="rounded-2xl border border-slate-200 bg-superficie/95 p-3 shadow-elevado backdrop-blur">
            <ChatInput enviando={enviando} onEnviar={(t) => void perguntar(atual.id, t, atual.data)} />
          </div>
        </div>

        {!vazia && (
          <details className="rounded-2xl border border-slate-200 bg-superficie p-4 text-sm shadow-cartao">
            <summary className="cursor-pointer font-semibold text-marca-700">Mais perguntas de exemplo</summary>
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
