import type { RelatorioAvaliacao } from "../../api/types";
import { formatarDataHora } from "../../lib/dates";

export function RunInfo({ relatorio }: { relatorio: RelatorioAvaliacao }) {
  const c = relatorio.config_modelo as Record<string, unknown>;
  const itens: [string, string][] = [
    ["Conjunto", relatorio.split],
    ["Cenários", relatorio.cenarios.join(", ")],
    ["Executado em", formatarDataHora(relatorio.executado_em)],
    ["Versão da base", relatorio.versao_base],
    ["Versão do app", relatorio.versao_app],
    ["Modelo", `${String(c.provider ?? "?")} ${String(c.modelo ?? "")}`.trim()],
    ["Embeddings", String(c.embeddings ?? "?")],
    ["top-k", String(c.top_k ?? "?")],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
      {itens.map(([k, v]) => (
        <div key={k}>
          <dt className="text-slate-500">{k}</dt>
          <dd className="font-medium text-slate-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
