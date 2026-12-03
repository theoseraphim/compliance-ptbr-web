import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type PreferenciaTema = "claro" | "escuro" | "sistema";
const CHAVE = "thjk.tema";

function lerPreferencia(): PreferenciaTema {
  try {
    const v = localStorage.getItem(CHAVE);
    if (v === "claro" || v === "escuro" || v === "sistema") return v;
  } catch {
    /* armazenamento bloqueado: segue o sistema */
  }
  return "sistema";
}

const midiaEscura = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

function aplicar(pref: PreferenciaTema): "claro" | "escuro" {
  const efetivo = pref === "sistema" ? (midiaEscura()?.matches ? "escuro" : "claro") : pref;
  const raiz = document.documentElement;
  raiz.classList.toggle("dark", efetivo === "escuro");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", efetivo === "escuro" ? "#0c161a" : "#0d6c7c");
  return efetivo;
}

interface ContextoTema {
  preferencia: PreferenciaTema;
  efetivo: "claro" | "escuro";
  definir: (p: PreferenciaTema) => void;
  alternar: () => void;
}

const Ctx = createContext<ContextoTema | null>(null);

export function TemaProvider({ children }: { children: ReactNode }) {
  const [preferencia, setPreferencia] = useState<PreferenciaTema>(lerPreferencia);
  const [efetivo, setEfetivo] = useState<"claro" | "escuro">(() => aplicar(lerPreferencia()));

  useEffect(() => {
    setEfetivo(aplicar(preferencia));
    try {
      localStorage.setItem(CHAVE, preferencia);
    } catch {
      /* ignora */
    }
    if (preferencia !== "sistema") return;
    const m = midiaEscura();
    if (!m) return;
    const ouvir = () => setEfetivo(aplicar("sistema"));
    m.addEventListener("change", ouvir);
    return () => m.removeEventListener("change", ouvir);
  }, [preferencia]);

  const alternar = useCallback(() => setPreferencia(efetivo === "escuro" ? "claro" : "escuro"), [efetivo]);
  const valor = useMemo(
    () => ({ preferencia, efetivo, definir: setPreferencia, alternar }),
    [preferencia, efetivo, alternar],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useTema(): ContextoTema {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTema fora do TemaProvider");
  return c;
}
