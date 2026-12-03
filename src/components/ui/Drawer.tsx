import { type ReactNode, useEffect, useId, useRef } from "react";

const FOCAVEIS = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Painel lateral (desktop) ou folha inferior (celular). Prende o foco enquanto aberto,
 * fecha com Esc e devolve o foco ao elemento que abriu.
 */
export function Drawer({
  aberto,
  titulo,
  onFechar,
  children,
}: {
  aberto: boolean;
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
}) {
  const painel = useRef<HTMLDivElement>(null);
  const tituloId = useId();

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    const el = painel.current;
    el?.querySelector<HTMLElement>(FOCAVEIS)?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onFechar();
        return;
      }
      if (e.key !== "Tab" || !el) return;
      const itens = Array.from(el.querySelectorAll<HTMLElement>(FOCAVEIS));
      if (itens.length === 0) return;
      const primeiro = itens[0]!;
      const ultimo = itens[itens.length - 1]!;
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      anterior?.focus();
    };
  }, [aberto, onFechar]);

  if (!aberto) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-end sm:items-stretch">
      <div className="absolute inset-0 bg-slate-900/40" aria-hidden="true" onClick={onFechar} />
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-superficie p-5 shadow-xl sm:max-h-none sm:w-[28rem] sm:rounded-none"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={tituloId} className="text-lg font-semibold">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={onFechar}
            className="min-h-11 min-w-11 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
