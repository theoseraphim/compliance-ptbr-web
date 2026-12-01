import type { Citacao, RespostaChat } from "../../api/types";
import { formatarData } from "../../lib/dates";
import { Card } from "../ui/Card";
import { CitationChip } from "./CitationChip";
import { ConflictNotice } from "./ConflictNotice";
import { HandoffNotice } from "./HandoffNotice";
import { StatusBadge } from "./StatusBadge";
import { VersionWarning } from "./VersionWarning";

/** Resposta do assistente: status, conclusão, explicação, limite, avisos, citações e encaminhamento. */
export function AnswerCard({
  resposta,
  onAbrirCitacao = () => {},
}: {
  resposta: RespostaChat;
  onAbrirCitacao?: (c: Citacao) => void;
}) {
  const r = resposta;
  return (
    <Card className="space-y-3" aria-label="Resposta do assistente">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={r.status} />
        <span className="text-xs text-slate-500">Data da consulta: {formatarData(r.data_referencia)}</span>
      </div>

      <p className="text-base font-semibold text-slate-900">{r.conclusao}</p>
      {r.explicacao && <p className="text-sm text-slate-700">{r.explicacao}</p>}

      {r.status === "conflito" && <ConflictNotice citacoes={r.citacoes} />}

      {r.limite_da_informacao && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          <p className="font-semibold">O que os documentos não dizem</p>
          <p className="mt-1">{r.limite_da_informacao}</p>
        </div>
      )}

      {r.avisos.map((a, i) => (
        <VersionWarning key={`${a.tipo}-${i}`} aviso={a} />
      ))}

      {r.citacoes.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Fontes</p>
          <ul className="flex flex-wrap gap-2">
            {r.citacoes.map((c) => (
              <li key={`${c.doc_id}-${c.versao}-${c.item}`}>
                <CitationChip citacao={c} onAbrir={onAbrirCitacao} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.encaminhar_humano && <HandoffNotice motivo={r.motivo_encaminhamento} canal={r.canal_humano} />}
    </Card>
  );
}
