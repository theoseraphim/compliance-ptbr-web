import { ApiError } from "../../api/client";
import { useSimulacao } from "../../api/hooks";
import { Button } from "../ui/Button";
import { ErrorState } from "../ui/ErrorState";
import { IncidentAlertCard } from "./IncidentAlertCard";

export function SimulateAttackButton() {
  const sim = useSimulacao();
  const erro =
    sim.error instanceof ApiError && sim.error.status === 429
      ? `Limite de simulações atingido. Tente de novo em ${sim.error.retryAfterS ?? 60} segundos.`
      : sim.error
        ? "Não foi possível simular agora."
        : null;
  return (
    <div className="space-y-4">
      <Button aria-disabled={sim.isPending} onClick={() => { if (!sim.isPending) sim.mutate(); }}>
        {sim.isPending ? "Simulando…" : "Simular um ataque (dados sintéticos)"}
      </Button>
      <p className="text-sm text-slate-600">
        Nenhum sistema real é atacado; os eventos são gerados dentro do servidor com endereços de documentação.
      </p>
      {erro && <ErrorState mensagem={erro} />}
      <p role="status" className="sr-only">
        {sim.isPending ? "Gerando alerta." : sim.data ? `Alerta gerado. Severidade ${sim.data.alerta.severidade}.` : ""}
      </p>
      {sim.data && <IncidentAlertCard alerta={sim.data.alerta} />}
    </div>
  );
}
