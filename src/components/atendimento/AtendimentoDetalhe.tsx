import { Link } from "react-router";

import type { Acesso } from "../../api/client";
import { useMudarStatus } from "../../api/hooks";
import type { Atendimento, StatusAtendimento } from "../../api/types";
import { formatarData, formatarDataHora } from "../../lib/dates";
import { ancoraItem } from "../../lib/text";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { AtendimentoThread } from "./AtendimentoThread";
import { StatusAtendimentoBadge } from "./StatusAtendimentoBadge";

const MOTIVOS: Record<string, string> = {
  sem_evidencia: "Os documentos oficiais não trazem essa regra.",
  conflito_sem_prioridade: "Duas regras vigentes se contradizem e não há regra de prioridade.",
  modelo_indisponivel: "O modelo estava indisponível.",
};

export const RESPOSTAS_RAPIDAS = [
  "Olá! Recebi sua dúvida e vou verificar com a área responsável. Respondo por aqui.",
  "Os documentos do cenário não definem essa regra. Vou confirmar com a equipe de compliance.",
  "Encontramos duas regras vigentes diferentes. Vamos confirmar qual delas vale e voltamos por aqui.",
  "Esse caso é individual e precisa de análise da equipe de cadastro. Vamos entrar em contato.",
  "Obrigado pelo contato! Vou encerrar este atendimento. Se precisar, é só escrever de novo.",
];

/** Citação "REG@2.0#7.2" -> link para o item no documento. */
function linkCitacao(c: string) {
  const [doc, resto] = c.split("@");
  const [versao, item] = (resto ?? "").split("#");
  return { doc: doc ?? "", versao: versao ?? "", item: item ?? "" };
}

export function AtendimentoDetalhe({ atendimento, acesso }: { atendimento: Atendimento; acesso: Acesso }) {
  const status = useMudarStatus(atendimento.id, acesso);
  const mudar = (s: StatusAtendimento) => status.mutate(s);
  const a = atendimento;

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Atendimento {a.id}</h2>
          <p className="text-xs text-slate-500">
            Aberto em {formatarDataHora(a.criado_em)} · {a.origem === "chat" ? "encaminhado pelo assistente" : "chamado de suporte"}
          </p>
        </div>
        <StatusAtendimentoBadge status={a.status} />
      </div>

      <dl className="space-y-3 text-sm">
        <div>
          <dt className="font-semibold text-slate-700">Pergunta do cliente</dt>
          <dd className="mt-1 rounded-lg bg-slate-50 p-2 text-slate-900">{a.pergunta}</dd>
        </div>
        {a.resposta_assistente && (
          <div>
            <dt className="font-semibold text-slate-700">O que o assistente respondeu</dt>
            <dd className="mt-1 text-slate-800">{a.resposta_assistente}</dd>
          </div>
        )}
        {a.motivo && (
          <div>
            <dt className="font-semibold text-slate-700">Motivo do encaminhamento</dt>
            <dd className="mt-1 text-slate-800">{MOTIVOS[a.motivo] ?? a.motivo}</dd>
          </div>
        )}
        {a.data_referencia && (
          <div>
            <dt className="font-semibold text-slate-700">Data de referência da consulta</dt>
            <dd className="mt-1 text-slate-800">{formatarData(a.data_referencia)}</dd>
          </div>
        )}
        {a.citacoes.length > 0 && (
          <div>
            <dt className="font-semibold text-slate-700">Fontes consultadas</dt>
            <dd className="mt-1 flex flex-wrap gap-2">
              {a.citacoes.map((c) => {
                const l = linkCitacao(c);
                return (
                  <Link
                    key={c}
                    to={`/documentos/${l.doc}/${l.versao}#${ancoraItem(l.item)}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-marca-100 bg-marca-50 px-3 text-sm text-marca-700"
                  >
                    {l.doc} v{l.versao} · item {l.item}
                  </Link>
                );
              })}
            </dd>
          </div>
        )}
      </dl>

      <section aria-label="Conversa com o cliente" className="space-y-2">
        <h3 className="font-semibold text-slate-900">Conversa</h3>
        <AtendimentoThread atendimento={a} acesso={acesso} papel="atendente" respostasRapidas={RESPOSTAS_RAPIDAS} />
      </section>

      <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3">
        {a.status !== "em_atendimento" && a.status !== "resolvido" && (
          <Button variante="secundario" onClick={() => mudar("em_atendimento")} disabled={status.isPending}>
            Assumir atendimento
          </Button>
        )}
        {a.status !== "resolvido" ? (
          <Button onClick={() => mudar("resolvido")} disabled={status.isPending}>
            Marcar como resolvido
          </Button>
        ) : (
          <Button variante="secundario" onClick={() => mudar("aberto")} disabled={status.isPending}>
            Reabrir
          </Button>
        )}
      </div>
    </Card>
  );
}
