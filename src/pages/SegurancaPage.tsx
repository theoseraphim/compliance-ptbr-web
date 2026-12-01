import { useAlertas } from "../api/hooks";
import { IncidentAlertCard } from "../components/security/IncidentAlertCard";
import { SimulateAttackButton } from "../components/security/SimulateAttackButton";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";

/** Esqueleto. TODO(web): revisar textos, layout da lista de alertas e estados de erro. */
export function SegurancaPage() {
  const alertas = useAlertas();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Segurança</h1>
      <p className="text-slate-700">
        A API limita o número de requisições por endereço, bloqueia varredura de rotas e força bruta, trata tentativas de
        injeção de SQL e de prompt como dado e registra cada resposta com a fonte usada. Eventos suspeitos viram um alerta
        de incidente legível.
      </p>
      <SimulateAttackButton />
      <section aria-labelledby="titulo-alertas" className="space-y-3">
        <h2 id="titulo-alertas" className="text-xl font-semibold text-slate-900">
          Últimos alertas
        </h2>
        {alertas.isPending && <Spinner rotulo="Carregando alertas" />}
        {alertas.data?.alertas.length === 0 && <EmptyState titulo="Nenhum alerta até agora." />}
        {alertas.data?.alertas.map((a) => <IncidentAlertCard key={a.id} alerta={a} />)}
      </section>
    </div>
  );
}
