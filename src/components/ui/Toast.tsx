import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { Icone, type NomeIcone } from "./Icone";

export type TipoToast = "sucesso" | "info" | "aviso" | "erro";

interface Toast {
  id: number;
  tipo: TipoToast;
  titulo: string;
  descricao?: string;
  duracaoMs: number;
}

type NovoToast = { titulo: string; descricao?: string; duracaoMs?: number };

interface ApiToast {
  mostrar: (tipo: TipoToast, t: NovoToast) => void;
  sucesso: (titulo: string, descricao?: string) => void;
  info: (titulo: string, descricao?: string) => void;
  aviso: (titulo: string, descricao?: string) => void;
  erro: (titulo: string, descricao?: string) => void;
}

const ESTILO: Record<TipoToast, { icone: NomeIcone; cor: string; barra: string }> = {
  sucesso: { icone: "check", cor: "bg-ok-50 text-ok-700", barra: "bg-ok-500" },
  info: { icone: "info", cor: "bg-marca-50 text-marca-700", barra: "bg-marca-500" },
  aviso: { icone: "alerta", cor: "bg-humano-50 text-humano-800", barra: "bg-humano-500" },
  erro: { icone: "erro", cor: "bg-bloqueio-50 text-bloqueio-800", barra: "bg-bloqueio-500" },
};

const Ctx = createContext<ApiToast | null>(null);

function ItemToast({ t, onFechar }: { t: Toast; onFechar: (id: number) => void }) {
  const [pausado, setPausado] = useState(false);
  const restante = useRef(t.duracaoMs);
  const inicio = useRef(Date.now());

  useEffect(() => {
    if (pausado) return;
    inicio.current = Date.now();
    const timer = window.setTimeout(() => onFechar(t.id), restante.current);
    return () => {
      window.clearTimeout(timer);
      restante.current -= Date.now() - inicio.current;
    };
  }, [pausado, onFechar, t.id]);

  const e = ESTILO[t.tipo];
  return (
    <li
      className="pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-superficie p-3.5 pr-10 shadow-elevado animate-toast sm:w-96"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <span className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${e.cor}`}>
        <Icone nome={e.icone} className="h-4.5 w-4.5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900">{t.titulo}</p>
        {t.descricao && <p className="mt-0.5 text-sm text-slate-600">{t.descricao}</p>}
      </div>
      <button
        type="button"
        onClick={() => onFechar(t.id)}
        className="absolute right-1.5 top-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
        aria-label="Fechar aviso"
      >
        <Icone nome="fechar" className="h-4 w-4" />
      </button>
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-0.5 ${e.barra}`}
        style={{
          width: "100%",
          animation: `encolher ${t.duracaoMs}ms linear forwards`,
          animationPlayState: pausado ? "paused" : "running",
        }}
      />
    </li>
  );
}

/** Avisos rápidos (canto inferior). Anunciados pelo leitor de tela via role="status". */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const fechar = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  const mostrar = useCallback((tipo: TipoToast, t: NovoToast) => {
    const id = ++seq.current;
    setToasts((ts) => [...ts.slice(-3), { id, tipo, duracaoMs: t.duracaoMs ?? (tipo === "erro" ? 7000 : 4500), ...t }]);
  }, []);

  const api = useMemo<ApiToast>(
    () => ({
      mostrar,
      sucesso: (titulo, descricao) => mostrar("sucesso", { titulo, descricao }),
      info: (titulo, descricao) => mostrar("info", { titulo, descricao }),
      aviso: (titulo, descricao) => mostrar("aviso", { titulo, descricao }),
      erro: (titulo, descricao) => mostrar("erro", { titulo, descricao }),
    }),
    [mostrar],
  );

  return (
    <Ctx.Provider value={api}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-5 sm:bottom-5">
        <ol className="flex flex-col items-end gap-2">
          {toasts.map((t) => (
            <ItemToast key={t.id} t={t} onFechar={fechar} />
          ))}
        </ol>
      </div>
    </Ctx.Provider>
  );
}

const SEM_PROVIDER: ApiToast = { mostrar: () => {}, sucesso: () => {}, info: () => {}, aviso: () => {}, erro: () => {} };

/** Fora do provider (testes de componente) vira no-op. */
export function useToast(): ApiToast {
  return useContext(Ctx) ?? SEM_PROVIDER;
}
