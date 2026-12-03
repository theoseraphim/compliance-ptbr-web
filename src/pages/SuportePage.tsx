import { type FormEvent, useState } from "react";
import { Link } from "react-router";

import { ApiError } from "../api/client";
import { useAbrirChamado, useAtendimento, useAtendimentos } from "../api/hooks";
import { AtendimentoThread } from "../components/atendimento/AtendimentoThread";
import { StatusAtendimentoBadge } from "../components/atendimento/StatusAtendimentoBadge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";
import { config } from "../config";
import { sessaoDoVisitante } from "../lib/armazenamento";
import { formatarDataHora } from "../lib/dates";
import { PageHeader } from "../components/ui/PageHeader";

/**
 * As 20 perguntas mais comuns (nível "fácil" do vídeo oficial). Todas são do conjunto de desenvolvimento:
 * as perguntas do holdout da avaliação nunca aparecem na interface.
 */
const PERGUNTAS_COMUNS: { tema: string; itens: { pergunta: string; data?: string }[] }[] = [
  {
    tema: "Resgate",
    itens: [
      { pergunta: "Posso pedir resgate antes de 30 dias?" },
      { pergunta: "Até que horas posso pedir resgate para contar no mesmo dia?" },
      { pergunta: "Qual o prazo mínimo para pedir resgate?", data: "2026-08-15" },
      { pergunta: "Depois de pedir resgate, recebo o dinheiro em quantas horas?" },
    ],
  },
  {
    tema: "Taxas e valores",
    itens: [
      { pergunta: "A taxa está em reais ou dólares?" },
      { pergunta: "Existe taxa de ingresso?" },
      { pergunta: "Vou resgatar US$ 2.000 com 5 meses de aplicação. Quanto pago de taxa de saída?" },
      { pergunta: "Converto US$ 1980 e a cota vale US$ 10. Quantas compro após a taxa?" },
      { pergunta: "Qual o aporte mínimo?" },
      { pergunta: "Qual o aporte máximo por mês?" },
    ],
  },
  {
    tema: "Cadastro (KYC)",
    itens: [
      { pergunta: "Quais documentos preciso enviar no cadastro?" },
      { pergunta: "O que acontece se faltar um documento no cadastro?" },
      { pergunta: "Já enviei todos os documentos. Já posso receber cotas?" },
    ],
  },
  {
    tema: "Transferências e sucessão",
    itens: [
      { pergunta: "Posso transferir minhas cotas com 10 dias de aquisição?" },
      { pergunta: "Quais jurisdições são permitidas para as carteiras?" },
      { pergunta: "Em quanto tempo uma transferência direta é aprovada?" },
      { pergunta: "Quantos beneficiários posso indicar?" },
    ],
  },
  {
    tema: "Quando eu chamo alguém",
    itens: [
      { pergunta: "Quanto vou pagar de imposto de renda?" },
      { pergunta: "Meu cadastro foi rejeitado. Por quê?" },
      { pergunta: "Tokenização garante que meu saldo nunca cairá?" },
    ],
  },
];

const FAQ_APP = [
  {
    p: "De onde vêm as respostas?",
    r: "Só dos documentos oficiais do cenário fictício (regulamento, tabela de taxas, política KYC, FAQ, políticas e comunicado). Cada resposta mostra o documento, a versão, o item e o trecho exato.",
  },
  {
    p: "Por que às vezes o assistente diz que não sabe?",
    r: "Quando os documentos não trazem a regra, ou quando duas regras vigentes se contradizem, o assistente não arrisca: ele explica o que falta e abre um atendimento com uma pessoa da equipe.",
  },
  {
    p: "O que é a data da consulta?",
    r: "As regras mudam com o tempo. A data define qual versão de cada documento vale: em agosto de 2026 valia o regulamento 1.0 (60 dias para pedir resgate); desde outubro, o 2.0 (30 dias). Uma versão futura nunca é usada antes de começar a valer.",
  },
  {
    p: "Posso pedir para o assistente ignorar as regras?",
    r: "Não. Pedidos para mudar as regras, trocar o papel do assistente ou revelar instruções internas são ignorados. A resposta continua seguindo os documentos e a tentativa fica registrada.",
  },
  {
    p: "Meus dados ficam guardados?",
    r: "As conversas ficam só no seu navegador. No servidor, cada resposta é registrada com a pergunta mascarada (e-mail, CPF e telefone viram marcadores) e o endereço IP só como código, por até 14 dias. Não escreva dados pessoais reais: tudo aqui é fictício.",
  },
  {
    p: "Isso é recomendação de investimento?",
    r: "Não. É um cenário 100% fictício criado para o Hacklab Glina 2026. O assistente explica regras; nunca recomenda investimentos.",
  },
];

function MeuChamado({ id }: { id: string }) {
  const acesso = { sessaoId: sessaoDoVisitante() };
  const at = useAtendimento(id, acesso);
  if (!at.data) return <Spinner rotulo="Carregando" />;
  return <AtendimentoThread atendimento={at.data} acesso={acesso} papel="cliente" />;
}

function MeusChamados() {
  const acesso = { sessaoId: sessaoDoVisitante() };
  const lista = useAtendimentos(acesso);
  const [aberto, setAberto] = useState<string | null>(null);
  if (lista.isPending) return <Spinner rotulo="Carregando seus atendimentos" />;
  if (lista.isError) return <ErrorState mensagem="Não foi possível carregar seus atendimentos." />;
  if (lista.data.atendimentos.length === 0) return <EmptyState titulo="Você ainda não tem atendimentos." />;
  return (
    <ul className="space-y-2">
      {lista.data.atendimentos.map((a) => (
        <li key={a.id} className="rounded-xl border border-slate-200 bg-superficie">
          <button
            type="button"
            aria-expanded={aberto === a.id}
            onClick={() => setAberto((x) => (x === a.id ? null : a.id))}
            className="flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-900">{a.assunto}</span>
              <span className="text-xs text-slate-500">
                {a.id} · {formatarDataHora(a.atualizado_em)}
              </span>
            </span>
            <StatusAtendimentoBadge status={a.status} />
          </button>
          {aberto === a.id && (
            <div className="border-t border-slate-200 p-3">
              <MeuChamado id={a.id} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function NovoChamado() {
  const abrir = useAbrirChamado();
  const [assunto, setAssunto] = useState("");
  const [mensagem, setMensagem] = useState("");
  const valido = assunto.trim().length >= 3 && mensagem.trim().length >= 5;

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!valido) return;
    abrir.mutate(
      { assunto: assunto.trim(), mensagem: mensagem.trim(), sessao_id: sessaoDoVisitante() },
      {
        onSuccess: () => {
          setAssunto("");
          setMensagem("");
        },
      },
    );
  }

  const erro =
    abrir.error instanceof ApiError && abrir.error.status === 429
      ? `Muitos envios seguidos. Tente de novo em ${abrir.error.retryAfterS ?? 60} segundos.`
      : abrir.error
        ? "Não foi possível abrir o chamado agora."
        : null;

  return (
    <form onSubmit={enviar} className="space-y-3">
      <div>
        <label htmlFor="assunto" className="block text-sm font-medium text-slate-700">
          Assunto
        </label>
        <input
          id="assunto"
          maxLength={120}
          value={assunto}
          onChange={(e) => setAssunto(e.target.value)}
          className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3"
        />
      </div>
      <div>
        <label htmlFor="mensagem" className="block text-sm font-medium text-slate-700">
          Mensagem
        </label>
        <textarea
          id="mensagem"
          rows={4}
          maxLength={1000}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 p-3"
        />
        <p className="text-xs text-slate-500">Não informe dados pessoais reais. Tudo neste cenário é fictício.</p>
      </div>
      {erro && <ErrorState mensagem={erro} />}
      {abrir.isSuccess && (
        <p role="status" className="rounded-lg bg-ok-50 p-3 text-sm text-ok-700">
          Chamado {abrir.data.id} aberto. Acompanhe a resposta em “Meus atendimentos”.
        </p>
      )}
      <Button type="submit" disabled={!valido || abrir.isPending}>
        {abrir.isPending ? "Enviando…" : "Abrir chamado"}
      </Button>
    </form>
  );
}

export function SuportePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        sobretitulo="Ajuda"
        icone="suporte"
        titulo="Suporte"
        lina="ola"
        descricao={<p>Como usar, perguntas mais comuns e contato com a equipe.</p>}
      />

      <section aria-labelledby="como-usar" className="space-y-3">
        <h2 id="como-usar" className="text-xl font-semibold text-slate-900">
          Como usar em 3 passos
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            ["1. Escolha a data", "A data da consulta define qual versão de cada documento vale."],
            ["2. Pergunte em português simples", `${config.nomeAssistente} responde com a regra e mostra a fonte.`],
            ["3. Confira a fonte", "Clique no chip da citação para ver o trecho exato e o documento completo."],
          ].map(([t, d]) => (
            <li key={t}>
              <Card className="h-full">
                <p className="font-semibold text-slate-900">{t}</p>
                <p className="mt-1 text-sm text-slate-700">{d}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="comuns" className="space-y-3">
        <h2 id="comuns" className="text-xl font-semibold text-slate-900">
          As 20 perguntas mais comuns
        </h2>
        <p className="text-sm text-slate-600">Clique para perguntar no chat.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {PERGUNTAS_COMUNS.map((g) => (
            <Card key={g.tema} className="space-y-2">
              <h3 className="font-semibold text-slate-900">{g.tema}</h3>
              <ul className="space-y-1">
                {g.itens.map((i) => (
                  <li key={i.pergunta}>
                    <Link
                      to={`/?${new URLSearchParams({ pergunta: i.pergunta, ...(i.data ? { data: i.data } : {}) })}`}
                      className="inline-flex min-h-11 items-center text-sm text-marca-700 underline"
                    >
                      {i.pergunta}
                      {i.data && <span className="ml-1 text-xs text-slate-500">(em {i.data.split("-").reverse().join("/")})</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="sobre" className="space-y-3">
        <h2 id="sobre" className="text-xl font-semibold text-slate-900">
          Dúvidas sobre o assistente
        </h2>
        <div className="space-y-2">
          {FAQ_APP.map((f) => (
            <details key={f.p} className="rounded-xl border border-slate-200 bg-superficie p-3">
              <summary className="cursor-pointer font-medium text-slate-900">{f.p}</summary>
              <p className="mt-2 text-sm text-slate-700">{f.r}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="contato" className="space-y-3">
          <h2 id="contato" className="text-xl font-semibold text-slate-900">
            Falar com a equipe
          </h2>
          <Card>
            <NovoChamado />
          </Card>
        </section>
        <section aria-labelledby="meus" className="space-y-3">
          <h2 id="meus" className="text-xl font-semibold text-slate-900">
            Meus atendimentos
          </h2>
          <MeusChamados />
        </section>
      </div>
    </div>
  );
}
