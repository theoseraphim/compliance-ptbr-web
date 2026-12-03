import type { HTMLAttributes, ReactNode } from "react";

import { Icone, type NomeIcone } from "./Icone";

type Tom = "neutro" | "marca" | "acento" | "ok" | "humano" | "conflito" | "bloqueio";

const TONS: Record<Tom, string> = {
  neutro: "bg-slate-100 text-slate-700",
  marca: "bg-marca-50 text-marca-700",
  acento: "bg-acento-50 text-acento-600",
  ok: "bg-ok-50 text-ok-700",
  humano: "bg-humano-50 text-humano-800",
  conflito: "bg-conflito-50 text-conflito-800",
  bloqueio: "bg-bloqueio-50 text-bloqueio-800",
};

/** Cartão base: superfície, borda suave e sombra leve. `interativo` adiciona elevação no hover. */
export function Card({
  className = "",
  interativo = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { interativo?: boolean }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-superficie p-4 shadow-cartao sm:p-5 ${
        interativo ? "transition duration-200 hover:-translate-y-0.5 hover:border-marca-400/50 hover:shadow-elevado" : ""
      } ${className}`}
      {...props}
    />
  );
}

/** Quadrado com ícone colorido, usado no topo de cartões. */
export function IconeTom({ nome, tom = "marca", className = "" }: { nome: NomeIcone; tom?: Tom; className?: string }) {
  return (
    <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONS[tom]} ${className}`}>
      <Icone nome={nome} className="h-5 w-5" />
    </span>
  );
}

/** Cartão de destaque com ícone, título e texto. */
export function CardRecurso({
  icone,
  tom = "marca",
  titulo,
  children,
  className = "",
}: {
  icone: NomeIcone;
  tom?: Tom;
  titulo: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Card interativo className={`flex flex-col gap-3 ${className}`}>
      <IconeTom nome={icone} tom={tom} />
      <h3 className="font-semibold text-slate-900">{titulo}</h3>
      {children && <div className="text-sm leading-relaxed text-slate-600">{children}</div>}
    </Card>
  );
}

/** Número grande com rótulo (KPI). */
export function CardNumero({
  valor,
  rotulo,
  detalhe,
  icone,
  tom = "marca",
}: {
  valor: ReactNode;
  rotulo: ReactNode;
  detalhe?: ReactNode;
  icone?: NomeIcone;
  tom?: Tom;
}) {
  return (
    <Card className="flex items-start gap-3">
      {icone && <IconeTom nome={icone} tom={tom} />}
      <div className="min-w-0">
        <p className="text-2xl font-bold tabular-nums text-slate-900">{valor}</p>
        <p className="text-sm font-medium text-slate-700">{rotulo}</p>
        {detalhe && <p className="mt-0.5 text-xs text-slate-500">{detalhe}</p>}
      </div>
    </Card>
  );
}
