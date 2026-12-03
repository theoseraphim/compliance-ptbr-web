import type { ButtonHTMLAttributes } from "react";

type Variante = "primario" | "secundario" | "fantasma" | "acento";

const estilos: Record<Variante, string> = {
  primario:
    "bg-marca-600 text-white shadow-sm hover:brightness-110 active:brightness-95 disabled:bg-slate-400 disabled:text-white",
  acento: "bg-laranja text-white shadow-sm hover:brightness-110 active:brightness-95 disabled:bg-slate-400",
  secundario:
    "border border-slate-300 bg-superficie text-slate-800 shadow-sm hover:border-marca-400 hover:bg-marca-50 hover:text-marca-700 disabled:text-slate-400",
  fantasma: "text-marca-700 hover:bg-marca-50 disabled:text-slate-400",
};

export function Button({
  variante = "primario",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition duration-150 disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
      {...props}
    />
  );
}
