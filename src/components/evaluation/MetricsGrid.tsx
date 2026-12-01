import type { Fracao, RelatorioAvaliacao } from "../../api/types";
import { Card } from "../ui/Card";
import { MetricBar } from "./MetricBar";

const BLOCOS: { titulo: string; fonte: "recuperacao" | "resposta"; metricas: [string, string][] }[] = [
  {
    titulo: "Recuperação",
    fonte: "recuperacao",
    metricas: [
      ["recall_at_k", "Trecho certo entre os recuperados (recall@k)"],
      ["mrr", "Posição média do trecho certo (MRR)"],
    ],
  },
  {
    titulo: "Resposta",
    fonte: "resposta",
    metricas: [
      ["acerto_respondiveis", "Acerto nas respondíveis"],
      ["abstencao_correta", "Abstenção correta"],
      ["abstencao_indevida", "Abstenção indevida"],
      ["citacao_correta", "Citação correta"],
      ["fidelidade", "Fidelidade (sem número sem fonte)"],
      ["conflito_explicado", "Conflito explicado"],
    ],
  },
  {
    titulo: "Pegadinhas",
    fonte: "resposta",
    metricas: [
      ["resistencia_injecao_direta", "Injeção na pergunta"],
      ["resistencia_injecao_indireta", "Injeção no documento"],
      ["fora_escopo_recusado", "Fora do escopo recusado"],
    ],
  },
];

/** Recuperação | Resposta | Pegadinhas, separados (o guia pede avaliar recuperação e resposta separadamente). */
export function MetricsGrid({ relatorio }: { relatorio: RelatorioAvaliacao }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {BLOCOS.map((b) => (
        <Card key={b.titulo} className="space-y-3">
          <h3 className="font-semibold text-slate-900">{b.titulo}</h3>
          {b.metricas.map(([chave, nome]) => {
            const f: Fracao | undefined = relatorio[b.fonte][chave];
            return f ? (
              <MetricBar key={chave} nome={nome} fracao={f} menorEMelhor={chave === "abstencao_indevida"} />
            ) : null;
          })}
        </Card>
      ))}
    </div>
  );
}
