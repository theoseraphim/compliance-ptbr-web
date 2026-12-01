import type { ResumoDocumento } from "../../api/types";
import { Badge } from "../ui/Badge";

const INFO: Record<ResumoDocumento["situacao"], { rotulo: string; icone: string; classe: string }> = {
  vigente: { rotulo: "Vigente", icone: "●", classe: "bg-ok-50 text-ok-700" },
  futuro: { rotulo: "Futuro", icone: "◷", classe: "bg-marca-50 text-marca-700" },
  historico: { rotulo: "Histórico", icone: "↺", classe: "bg-recusa-50 text-recusa-700" },
};

export function VigenciaBadge({ situacao }: { situacao: ResumoDocumento["situacao"] }) {
  const i = INFO[situacao];
  return (
    <Badge icone={i.icone} className={i.classe}>
      {i.rotulo}
    </Badge>
  );
}

export function FicticioBadge() {
  return (
    <Badge icone="✎" className="bg-humano-50 text-humano-800">
      FICTÍCIO
    </Badge>
  );
}
