import { ApiError } from "../api/client";
import { useAvaliacao } from "../api/hooks";
import { CategoryTable } from "../components/evaluation/CategoryTable";
import { MetricsGrid } from "../components/evaluation/MetricsGrid";
import { RunInfo } from "../components/evaluation/RunInfo";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";

/**
 * Esqueleto. TODO(web): diagrama do fluxo (SVG estático, igual ao da seção 1 do arquivo 06), seção
 * "Testes contra manipulação" (direta, indireta, escondida, vazamento; defesa em camadas; a frase
 * "não prometemos imunidade a prompt injection"), "Limitações", "Uso de IA" e link para o relatório no repositório.
 */
export function ComoFuncionaPage() {
  const av = useAvaliacao();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Como funciona</h1>
      <ol className="grid gap-3 sm:grid-cols-3">
        {[
          ["Só documentos oficiais", "Busca apenas nos documentos vigentes na data da consulta."],
          ["Fonte citada", "Cada resposta mostra documento, versão, item e o trecho literal."],
          ["Na dúvida, um humano", "Sem evidência ou com conflito, o assistente diz que não sabe e encaminha."],
        ].map(([t, d]) => (
          <li key={t}>
            <Card className="h-full">
              <p className="font-semibold text-slate-900">{t}</p>
              <p className="mt-1 text-sm text-slate-700">{d}</p>
            </Card>
          </li>
        ))}
      </ol>

      <section aria-labelledby="titulo-avaliacao" className="space-y-4">
        <h2 id="titulo-avaliacao" className="text-xl font-semibold text-slate-900">
          Avaliação
        </h2>
        {av.isPending && <Spinner rotulo="Carregando a avaliação" />}
        {av.isError && (
          <EmptyState titulo="Avaliação indisponível">
            {av.error instanceof ApiError && av.error.status === 404
              ? "Ainda não há relatório publicado."
              : "Não foi possível carregar o relatório agora."}
          </EmptyState>
        )}
        {av.data && (
          <>
            {av.data.config_modelo.provider === "fake" && (
              <p className="rounded-lg bg-humano-50 p-3 text-sm text-humano-800">
                Relatório gerado com o modelo de teste (fake): mostra o formato, não mede a qualidade.
              </p>
            )}
            <Card>
              <RunInfo relatorio={av.data} />
            </Card>
            <MetricsGrid relatorio={av.data} />
            <Card>
              <h3 className="mb-2 font-semibold text-slate-900">Por categoria</h3>
              <CategoryTable relatorio={av.data} />
            </Card>
            <details className="text-sm">
              <summary className="cursor-pointer text-marca-700">Ver o relatório completo (JSON)</summary>
              <pre className="mt-2 max-h-96 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
                {JSON.stringify(av.data, null, 2)}
              </pre>
            </details>
          </>
        )}
      </section>
    </div>
  );
}
