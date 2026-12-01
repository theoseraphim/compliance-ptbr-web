import type { Fracao } from "../../api/types";

function formatarNumero(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

/** "27/30 (90%)": numerador e denominador sempre visíveis. Denominador 0 = "sem dados". */
export function MetricBar({ nome, fracao, menorEMelhor = false }: { nome: string; fracao: Fracao; menorEMelhor?: boolean }) {
  const { numerador, denominador, taxa } = fracao;
  const pct = taxa === null ? null : Math.round(taxa * 100);
  const texto = `${formatarNumero(numerador)}/${denominador}${pct === null ? " (sem dados)" : ` (${pct}%)`}`;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-slate-700">
          {nome}
          {menorEMelhor && <span className="text-xs text-slate-500"> (menor é melhor)</span>}
        </span>
        <span className="font-semibold tabular-nums text-slate-900">{texto}</span>
      </div>
      <div
        role="meter"
        aria-label={nome}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct ?? 0}
        aria-valuetext={texto}
        className="h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div className="h-full rounded-full bg-marca-600" style={{ width: `${pct ?? 0}%` }} />
      </div>
    </div>
  );
}
