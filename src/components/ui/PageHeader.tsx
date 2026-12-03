import type { ReactNode } from "react";

import { type NomeIcone, Icone } from "./Icone";
import { Lina, type PoseLina } from "./Lina";

/**
 * Cabeçalho padrão das páginas: faixa com gradiente da marca, título, descrição e uma pose da Lina.
 */
export function PageHeader({
  titulo,
  descricao,
  sobretitulo,
  icone,
  lina,
  children,
}: {
  titulo: ReactNode;
  descricao?: ReactNode;
  sobretitulo?: ReactNode;
  icone?: NomeIcone;
  lina?: PoseLina;
  children?: ReactNode;
}) {
  return (
    <section className="relative mb-8 overflow-hidden rounded-3xl border border-slate-200 bg-superficie shadow-cartao">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-br from-marca-50 via-transparent to-acento-50 opacity-90"
      />
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-marca-500/10 blur-2xl" />
      <div className="relative flex items-end gap-6 px-5 py-6 sm:px-8 sm:py-8">
        <div className="min-w-0 flex-1 space-y-3">
          {sobretitulo && (
            <p className="inline-flex items-center gap-2 rounded-full bg-superficie/70 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-marca-700 ring-1 ring-marca-200">
              {icone && <Icone nome={icone} className="h-3.5 w-3.5" />}
              {sobretitulo}
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{titulo}</h1>
          {descricao && <div className="max-w-2xl text-slate-700">{descricao}</div>}
          {children && <div className="pt-1">{children}</div>}
        </div>
        {lina && <Lina pose={lina} className="-mb-8 hidden h-40 shrink-0 sm:block lg:h-48" />}
      </div>
    </section>
  );
}
