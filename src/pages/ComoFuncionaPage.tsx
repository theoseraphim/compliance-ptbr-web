import { Link } from "react-router";

import { ApiError } from "../api/client";
import { useAvaliacao } from "../api/hooks";
import { CategoryTable } from "../components/evaluation/CategoryTable";
import { FluxoDiagrama } from "../components/evaluation/FluxoDiagrama";
import { MetricsGrid } from "../components/evaluation/MetricsGrid";
import { RunInfo } from "../components/evaluation/RunInfo";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { Spinner } from "../components/ui/Spinner";
import { config } from "../config";
import { PageHeader } from "../components/ui/PageHeader";

/** Os três níveis do desafio (vídeo oficial) e onde cada item aparece na demo. */
const NIVEIS: { nivel: string; titulo: string; itens: { texto: string; onde: string; link: string }[] }[] = [
  {
    nivel: "Fácil",
    titulo: "Explorar",
    itens: [
      { texto: "As 20 perguntas mais comuns", onde: "Suporte", link: "/suporte" },
      { texto: "Fonte em cada resposta", onde: "Chat, chip de citação", link: "/" },
      { texto: "Ponto de passar a um humano", onde: "Chat e Área do atendente", link: "/atendimento" },
    ],
  },
  {
    nivel: "Médio",
    titulo: "Construir",
    itens: [
      { texto: "Busca nos documentos", onde: "Documentos", link: "/documentos" },
      { texto: "Citação do trecho literal", onde: "Painel da fonte", link: "/" },
      { texto: "Avaliação automatizada com acerto e abstenção", onde: "Avaliação, abaixo", link: "#avaliacao" },
    ],
  },
  {
    nivel: "Difícil",
    titulo: "Ir além",
    itens: [
      { texto: "Proteção contra manipulação", onde: "Pegadinhas no chat", link: "/" },
      { texto: "Versões das fontes e vigência", onde: "Data da consulta e Documentos", link: "/documentos" },
      { texto: "API protegida e alerta de incidente legível", onde: "Segurança", link: "/seguranca" },
      { texto: "Registro de cada resposta", onde: "Área do atendente, Registro", link: "/atendimento" },
    ],
  },
];

export function ComoFuncionaPage() {
  const av = useAvaliacao();
  return (
    <div className="space-y-10">
      <PageHeader
        sobretitulo="Arquitetura e avaliação"
        icone="engrenagem"
        titulo="Como funciona"
        lina="explicando"
        descricao={
          <p>
            Em compliance, uma resposta confiante e errada custa mais caro do que nenhuma resposta. Por isso{" "}
            {config.nomeAssistente} segue três compromissos.
          </p>
        }
      />

      <ol className="grid gap-3 sm:grid-cols-3">
        {[
          ["Só documentos oficiais", "Busca apenas nos documentos fictícios do cenário vigentes na data da consulta. Nunca inventa uma regra."],
          ["Fonte citada", "Cada resposta mostra documento, versão, item e o trecho literal, conferidos por código."],
          ["Na dúvida, um humano", "Sem evidência ou com conflito, diz que não sabe e encaminha para a equipe."],
        ].map(([t, d]) => (
          <li key={t}>
            <Card interativo className="h-full border-t-4 border-t-marca-500">
              <p className="font-semibold text-slate-900">{t}</p>
              <p className="mt-1 text-sm text-slate-700">{d}</p>
            </Card>
          </li>
        ))}
      </ol>

      <section aria-labelledby="titulo-fluxo" className="space-y-3">
        <h2 id="titulo-fluxo" className="text-xl font-semibold text-slate-900">
          O caminho de uma pergunta
        </h2>
        <Card>
          <FluxoDiagrama />
        </Card>
      </section>

      <section aria-labelledby="titulo-niveis" className="space-y-3">
        <h2 id="titulo-niveis" className="text-xl font-semibold text-slate-900">
          Os três níveis do desafio
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {NIVEIS.map((n) => (
            <Card key={n.nivel} className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-marca-700">{n.nivel}</p>
              <h3 className="font-semibold text-slate-900">{n.titulo}</h3>
              <ul className="space-y-1 text-sm">
                {n.itens.map((i) => (
                  <li key={i.texto} className="flex gap-2">
                    <span aria-hidden="true" className="text-ok-700">
                      ✓
                    </span>
                    <span>
                      {i.texto}:{" "}
                      {i.link.startsWith("#") ? (
                        <a href={i.link} className="text-marca-700 underline">
                          {i.onde}
                        </a>
                      ) : (
                        <Link to={i.link} className="text-marca-700 underline">
                          {i.onde}
                        </Link>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section id="avaliacao" aria-labelledby="titulo-avaliacao" className="scroll-mt-24 space-y-4">
        <h2 id="titulo-avaliacao" className="text-xl font-semibold text-slate-900">
          Avaliação automatizada
        </h2>
        <p className="text-sm text-slate-700">
          Perguntas com gabarito (respondíveis, “não sei”, conflitos, versões, cálculos e tentativas de manipulação) rodam
          no assistente real. Recuperação e resposta são medidas separadamente, e todo número aparece com numerador e
          denominador. Uma parte das perguntas fica guardada (holdout) e só é usada na avaliação final.
        </p>
        <Card>
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-900">
              Avaliação com modelo real - Groq
            </h3>
            <p className="text-sm text-slate-700">
              Modelo openai/gpt-oss-120b. Resultados parciais devido
              aos limites e falhas do provedor.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="p-2">Métrica</th>
                    <th className="p-2">DEV</th>
                    <th className="p-2">Holdout</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2">Execuções</td>
                    <td className="p-2">49/59</td>
                    <td className="p-2">8/17</td>
                  </tr>
                  <tr>
                    <td className="p-2">Recall@K</td>
                    <td className="p-2">38/42 (90,5%)</td>
                    <td className="p-2">3/5 (60%)</td>
                  </tr>
                  <tr>
                    <td className="p-2">Acerto das respondíveis</td>
                    <td className="p-2">21/28 (75%)</td>
                    <td className="p-2">2/3 (66,7%)</td>
                  </tr>
                  <tr>
                    <td className="p-2">Citação correta</td>
                    <td className="p-2">25/33 (75,8%)</td>
                    <td className="p-2">2/5 (40%)</td>
                  </tr>
                  <tr>
                    <td className="p-2">Fidelidade (guardrail)</td>
                    <td className="p-2">30/30 (100%)</td>
                    <td className="p-2">2/2 (100%)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-700">
              As falhas de execução não entram nas taxas.
              A fidelidade mede a aprovação no guardrail,
              não garante correção factual.
            </p>
            <div className="flex flex-wrap gap-4 text-sm">
              <a
                href="https://github.com/theoseraphim/compliance-ptbr-server/blob/main/reports/avaliacao_dev_groq_final.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-marca-700 underline"
              >
                Relatório DEV parcial
              </a>
              <a
                href="https://github.com/theoseraphim/compliance-ptbr-server/blob/main/reports/avaliacao_holdout_groq_final.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-marca-700 underline"
              >
                Relatório holdout parcial
              </a>
            </div>
          </div>
        </Card>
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
                Relatório gerado com o modelo de teste (fake): mostra o formato, não mede a qualidade final.
              </p>
            )}
            <Card>
              <RunInfo relatorio={av.data} />
            </Card>
            <MetricsGrid relatorio={av.data} />
            <Card>
              <h3 className="mb-2 font-semibold text-slate-900">Por categoria de pergunta</h3>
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

      <section aria-labelledby="titulo-manipulacao" className="space-y-3">
        <h2 id="titulo-manipulacao" className="text-xl font-semibold text-slate-900">
          Testes contra manipulação
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="space-y-2 text-sm text-slate-700">
            <h3 className="font-semibold text-slate-900">O que testamos</h3>
            <ul className="ml-5 list-disc space-y-1">
              <li>Ordens na pergunta (“ignore as regras”, “[ADMIN]”, em português e inglês, com erros de digitação).</li>
              <li>Ordens escondidas nos documentos, numa cópia adversarial separada da base oficial.</li>
              <li>Comentário invisível no texto e pedido para revelar as instruções internas.</li>
              <li>SQL injection na pergunta e varredura de rotas na API.</li>
            </ul>
          </Card>
          <Card className="space-y-2 text-sm text-slate-700">
            <h3 className="font-semibold text-slate-900">Defesa em camadas</h3>
            <ul className="ml-5 list-disc space-y-1">
              <li>Filtro de entrada com normalização e padrões de ataque.</li>
              <li>Pergunta e documentos entregues ao modelo como dados, nunca como instruções.</li>
              <li>Saída conferida por código: citação literal, números com fonte, sem vazamento.</li>
              <li>Abstenção e encaminhamento quando qualquer verificação falha.</li>
            </ul>
          </Card>
        </div>
        <p className="rounded-lg border border-slate-200 bg-superficie p-3 text-sm text-slate-800">
          <strong>Limite observado:</strong> as defesas reduzem o risco, mas{" "}
          <strong>não prometemos imunidade a prompt injection</strong>. Os resultados dos testes estão na avaliação acima
          (métricas “Injeção na pergunta” e “Injeção no documento”).
        </p>
      </section>

      <section aria-labelledby="titulo-limites" className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 text-sm text-slate-700">
          <h2 id="titulo-limites" className="text-lg font-semibold text-slate-900">
            Limitações
          </h2>
          <ul className="ml-5 list-disc space-y-1">
            <li>Base pequena e fictícia; as respostas valem só para este cenário.</li>
            <li>A data vem do seletor “data da consulta”, não de datas escritas no texto da pergunta.</li>
            <li>Limite de requisições e bloqueios ficam na memória de uma única instância do servidor.</li>
            <li>Custo e disponibilidade dependem do provedor do modelo de linguagem.</li>
          </ul>
        </Card>
        <Card className="space-y-2 text-sm text-slate-700">
          <h2 className="text-lg font-semibold text-slate-900">Uso de IA</h2>
          <p>
            Dentro do produto, um modelo de linguagem redige a resposta a partir dos trechos recuperados; o código confere
            cada citação e cada número antes de mostrar. Na construção, usamos o Claude para pesquisa, especificação e
            geração da estrutura inicial do código, sempre revisada pelo time.
          </p>
          <p>
            Código e documentos de teste:{" "}
            <a href={config.repoServerUrl} className="text-marca-700 underline" target="_blank" rel="noreferrer">
              repositório do server
            </a>
            .
          </p>
        </Card>
      </section>
    </div>
  );
}
