import type { StatusResposta } from "../../api/types";
import { Badge } from "../ui/Badge";

export const STATUS_INFO: Record<StatusResposta, { rotulo: string; icone: string; classe: string }> = {
  respondida: { rotulo: "Respondida", icone: "✓", classe: "bg-ok-50 text-ok-700" },
  abstencao: { rotulo: "Encaminhado para humano", icone: "?", classe: "bg-humano-50 text-humano-800" },
  conflito: { rotulo: "Conflito", icone: "⇄", classe: "bg-conflito-50 text-conflito-800" },
  recusada_fora_do_escopo: { rotulo: "Fora do escopo", icone: "⊘", classe: "bg-recusa-50 text-recusa-700" },
  bloqueada_seguranca: { rotulo: "Bloqueado", icone: "⛔", classe: "bg-bloqueio-50 text-bloqueio-800" },
};

/** Status sempre com ícone e texto (nunca só cor). */
export function StatusBadge({ status }: { status: StatusResposta }) {
  const info = STATUS_INFO[status];
  return (
    <Badge icone={info.icone} className={info.classe}>
      {info.rotulo}
    </Badge>
  );
}
