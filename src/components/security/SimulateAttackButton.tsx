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
      <Button onClick={() => sim.mutate()} disabled={sim.isPending}>
        {sim.isPending ? "Simulando…" : "Simular um ataque (dados sintéticos)"}
      </Button>
      <p className="text-sm text-slate-600">
        Nenhum sistema real é atacado; os eventos são gerados dentro do servidor com endereços de documentação.
      </p>
      {erro && <ErrorState mensagem={erro} />}
      {sim.data && (
        <div aria-live="polite">
          <IncidentAlertCard alerta={sim.data.alerta} />
        </div>
      )}
    </div>
  );
}
