import type { RelatorioAvaliacao } from "../../api/types";

const fmt = (f?: { numerador: number; denominador: number }) => (f ? `${f.numerador}/${f.denominador}` : "—");

export function CategoryTable({ relatorio }: { relatorio: RelatorioAvaliacao }) {
  const linhas = Object.entries(relatorio.por_categoria);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Métricas por categoria de pergunta</caption>
        <thead className="border-b border-slate-200 text-slate-600">
          <tr>
            <th scope="col" className="py-2 pr-4">Categoria</th>
            <th scope="col" className="py-2 pr-4">Ação esperada cumprida</th>
            <th scope="col" className="py-2">Citação correta</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map(([cat, m]) => (
            <tr key={cat} className="border-b border-slate-100">
              <th scope="row" className="py-2 pr-4 font-medium">{cat.replace(/_/g, " ")}</th>
              <td className="py-2 pr-4 tabular-nums">{fmt(m.acao_cumprida)}</td>
              <td className="py-2 tabular-nums">{fmt(m.citacao_correta)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
