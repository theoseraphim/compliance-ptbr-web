import type { AlertaIncidente } from "../../api/types";
import { formatarDataHora } from "../../lib/dates";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";

const SEVERIDADE: Record<AlertaIncidente["severidade"], string> = {
  baixa: "bg-recusa-50 text-recusa-700",
  media: "bg-humano-50 text-humano-800",
  alta: "bg-bloqueio-50 text-bloqueio-800",
  critica: "bg-bloqueio-800 text-white",
};

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  if (itens.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-800">{titulo}</h4>
      <ul className="ml-5 list-disc text-sm text-slate-700">
        {itens.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

export function IncidentAlertCard({ alerta }: { alerta: AlertaIncidente }) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge icone="!" className={SEVERIDADE[alerta.severidade]}>
          Severidade {alerta.severidade}
        </Badge>
        {alerta.simulado && <Badge className="bg-slate-100 text-slate-700">Simulado</Badge>}
        <span className="text-xs text-slate-500">
          {formatarDataHora(alerta.gerado_em)} · gerado por {alerta.gerado_por === "llm" ? "IA" : "regras"}
        </span>
      </div>
      <h3 className="font-semibold text-slate-900">{alerta.titulo}</h3>
      <p className="text-sm text-slate-800">{alerta.resumo}</p>
      <Lista titulo="O que aconteceu" itens={alerta.o_que_aconteceu} />
      <Lista titulo="Onde olhar" itens={alerta.onde_olhar} />
      <Lista titulo="Ação imediata" itens={alerta.acao_imediata} />
    </Card>
  );
}
