import { useId } from "react";

import { formatarData, hojeSaoPaulo } from "../../lib/dates";

const ATALHOS = [
  { rotulo: "Hoje", data: () => hojeSaoPaulo() },
  { rotulo: "15/08/2026 (v1)", data: () => "2026-08-15" },
  { rotulo: "15/01/2027 (v3)", data: () => "2027-01-15" },
];

/** Data de referência da consulta: decide quais versões dos documentos estão vigentes. */
export function ReferenceDatePicker({ valor, onMudar }: { valor: string; onMudar: (iso: string) => void }) {
  const id = useId();
  return (
    <fieldset className="flex flex-wrap items-center gap-2 text-sm">
      <legend className="sr-only">Data de referência</legend>
      <label htmlFor={id} className="font-medium text-slate-700">
        Data da consulta: <span className="font-semibold">{formatarData(valor)}</span>
      </label>
      <input
        id={id}
        type="date"
        value={valor}
        onChange={(e) => e.target.value && onMudar(e.target.value)}
        className="min-h-10 rounded-xl border border-slate-300 bg-superficie px-2 text-slate-900"
      />
      {ATALHOS.map((a) => {
        const data = a.data();
        return (
          <button
            key={a.rotulo}
            type="button"
            onClick={() => onMudar(data)}
            aria-pressed={valor === data}
            className={`min-h-10 rounded-full border px-3 text-xs font-semibold transition-colors ${
              valor === data
                ? "border-marca-500 bg-marca-50 text-marca-700"
                : "border-slate-300 bg-superficie text-slate-700 hover:border-marca-400"
            }`}
          >
            {a.rotulo}
          </button>
        );
      })}
    </fieldset>
  );
}
