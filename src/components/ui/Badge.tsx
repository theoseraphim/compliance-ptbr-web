import type { ReactNode } from "react";

/** Selo com ícone + texto (nunca só cor). */
export function Badge({ icone, children, className = "" }: { icone?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      {icone && <span aria-hidden="true">{icone}</span>}
      {children}
    </span>
  );
}
