import { Link } from "react-router";

import { useAtendimento } from "../../api/hooks";
import { sessaoDoVisitante } from "../../lib/armazenamento";
import { Spinner } from "../ui/Spinner";
import { AtendimentoThread } from "./AtendimentoThread";
import { StatusAtendimentoBadge } from "./StatusAtendimentoBadge";

/** Visão do cliente de um atendimento aberto pelo chat: status, conversa com a equipe e campo de mensagem. */
export function AtendimentoCliente({ atendimentoId }: { atendimentoId: string }) {
  const acesso = { sessaoId: sessaoDoVisitante() };
  const at = useAtendimento(atendimentoId, acesso);
  if (at.isPending) return <Spinner rotulo="Carregando o atendimento" />;
  if (at.isError || !at.data) return <p className="text-sm text-slate-600">Não foi possível carregar o atendimento agora.</p>;
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusAtendimentoBadge status={at.data.status} />
        <span className="text-xs text-slate-500">Protocolo {at.data.id}</span>
      </div>
      <AtendimentoThread atendimento={at.data} acesso={acesso} papel="cliente" />
      <p className="text-xs text-slate-500">
        Na demonstração, você mesmo pode responder como atendente na{" "}
        <Link to={`/atendimento?id=${at.data.id}`} className="underline">
          área do atendente
        </Link>
        .
      </p>
    </div>
  );
}
