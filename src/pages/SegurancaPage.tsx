import { useAlertas } from "../api/hooks";
import { IncidentAlertCard } from "../components/security/IncidentAlertCard";
import { SimulateAttackButton } from "../components/security/SimulateAttackButton";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";
import { PageHeader } from "../components/ui/PageHeader";

const PROTECOES = [
  ["Limite de requisições", "Cada endereço pode fazer até 10 perguntas por minuto e 60 por hora. Acima disso, a API pede para esperar."],
  ["Varredura e força bruta", "Quem procura rotas inexistentes ou erra o token de acesso várias vezes fica bloqueado por alguns minutos."],
  ["Injeção tratada como dado", "Comandos de SQL e pedidos para mudar as regras do assistente nunca são executados; viram um evento registrado."],
  ["Registro e privacidade", "Toda resposta fica registrada com a fonte. Dados pessoais são mascarados e o endereço IP é guardado só como código."],
];

export function SegurancaPage() {
  const alertas = useAlertas();
  return (
    <div className="space-y-8">
      <PageHeader
        sobretitulo="Guardrails e incidentes"
        icone="escudo"
        titulo="Segurança"
        lina="alerta"
        descricao={
          <p>
            A API se protege contra abuso e transforma eventos suspeitos em um alerta de incidente que qualquer pessoa da
            equipe consegue ler: o que aconteceu, onde olhar e o que fazer agora.
          </p>
        }
      />

      <ul className="grid gap-3 sm:grid-cols-2">
        {PROTECOES.map(([t, d]) => (
          <li key={t}>
            <Card interativo className="h-full border-t-4 border-t-bloqueio-500">
              <p className="font-semibold text-slate-900">{t}</p>
              <p className="mt-1 text-sm text-slate-700">{d}</p>
            </Card>
          </li>
        ))}
      </ul>

      <section aria-labelledby="titulo-simulacao" className="space-y-3">
        <h2 id="titulo-simulacao" className="text-xl font-semibold text-slate-900">
          Simulação de ataque
        </h2>
        <SimulateAttackButton />
      </section>

      <section aria-labelledby="titulo-alertas" className="space-y-3">
        <h2 id="titulo-alertas" className="text-xl font-semibold text-slate-900">
          Últimos alertas
        </h2>
        {alertas.isPending && <Spinner rotulo="Carregando alertas" />}
        {alertas.isError && (
          <ErrorState mensagem="Não foi possível carregar os alertas." onTentarDeNovo={() => alertas.refetch()} />
        )}
        {alertas.data?.alertas.length === 0 && (
          <EmptyState titulo="Nenhum alerta até agora.">Use o botão de simulação acima para gerar um.</EmptyState>
        )}
        <div className="space-y-3">
          {alertas.data?.alertas.map((a) => <IncidentAlertCard key={a.id} alerta={a} />)}
        </div>
      </section>
    </div>
  );
}
