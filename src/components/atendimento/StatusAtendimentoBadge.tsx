import type { StatusAtendimento } from "../../api/types";
import { Badge } from "../ui/Badge";

export const STATUS_ATENDIMENTO: Record<StatusAtendimento, { rotulo: string; icone: string; classe: string }> = {
  aberto: { rotulo: "Aguardando atendente", icone: "●", classe: "bg-humano-50 text-humano-800" },
  em_atendimento: { rotulo: "Em atendimento", icone: "◐", classe: "bg-marca-50 text-marca-700" },
  resolvido: { rotulo: "Resolvido", icone: "✓", classe: "bg-ok-50 text-ok-700" },
};

export function StatusAtendimentoBadge({ status }: { status: StatusAtendimento }) {
  const i = STATUS_ATENDIMENTO[status];
  return (
    <Badge icone={i.icone} className={i.classe}>
      {i.rotulo}
    </Badge>
  );
}
