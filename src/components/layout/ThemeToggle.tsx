import { useEffect, useRef, useState } from "react";

import { type PreferenciaTema, useTema } from "../../lib/tema";
import { Icone, type NomeIcone } from "../ui/Icone";

const OPCOES: { valor: PreferenciaTema; rotulo: string; icone: NomeIcone }[] = [
  { valor: "claro", rotulo: "Claro", icone: "sol" },
  { valor: "escuro", rotulo: "Escuro", icone: "lua" },
  { valor: "sistema", rotulo: "Igual ao sistema", icone: "monitor" },
];

/** Botão de tema com menu: claro, escuro ou seguir o sistema. */
export function ThemeToggle() {
  const { preferencia, efetivo, definir } = useTema();
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    function fora(e: MouseEvent) {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") setAberto(false);
    }
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={`Tema: ${efetivo === "escuro" ? "escuro" : "claro"}. Trocar tema`}
        title="Trocar tema"
        onClick={() => setAberto((v) => !v)}
      >
        <Icone nome={efetivo === "escuro" ? "lua" : "sol"} />
      </button>
      {aberto && (
        <ul
          role="menu"
          aria-label="Tema"
          className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-superficie p-1.5 shadow-elevado animate-entrar"
        >
          {OPCOES.map((o) => (
            <li key={o.valor} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={preferencia === o.valor}
                onClick={() => {
                  definir(o.valor);
                  setAberto(false);
                }}
                className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm text-slate-700 hover:bg-slate-100 aria-checked:bg-marca-50 aria-checked:font-semibold aria-checked:text-marca-700"
              >
                <Icone nome={o.icone} className="h-4 w-4" />
                <span className="flex-1">{o.rotulo}</span>
                {preferencia === o.valor && <Icone nome="check" className="h-4 w-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
