import { useEffect, useRef, useState } from "react";

import { useHealth } from "../../api/hooks";
import { useToast } from "../ui/Toast";

/** Consulta /health. Se não responder em 3 s, mostra "acordando o servidor" com contagem e tenta a cada 5 s. */
export function ServerStatus() {
  const { isSuccess, isError, isFetching } = useHealth();
  const acordando = !isSuccess && (isError || isFetching);
  const [segundos, setSegundos] = useState(0);
  const toast = useToast();
  const estavaAcordando = useRef(false);

  useEffect(() => {
    if (!acordando) return;
    const inicio = Date.now();
    const t = setInterval(() => setSegundos(Math.floor((Date.now() - inicio) / 1000)), 1000);
    return () => {
      clearInterval(t);
      setSegundos(0);
    };
  }, [acordando]);

  // Avisa quando o servidor termina de acordar (só se o visitante chegou a ver a espera).
  useEffect(() => {
    if (segundos >= 3) estavaAcordando.current = true;
    if (isSuccess && estavaAcordando.current) {
      estavaAcordando.current = false;
      toast.sucesso("Servidor no ar", "Pode perguntar à vontade.");
    }
  }, [isSuccess, segundos, toast]);

  if (isSuccess) {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-2 rounded-full bg-ok-50 px-3 py-1.5 text-xs font-semibold text-ok-700"
        title="Servidor no ar"
      >
        <span aria-hidden="true" className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok-500 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-ok-500" />
        </span>
        <span aria-hidden="true" className="hidden whitespace-nowrap sm:inline xl:hidden 2xl:inline">
          Servidor no ar
        </span>
        <span className="sr-only">Servidor no ar</span>
      </span>
    );
  }
  return (
    <span
      role="status"
      className="inline-flex items-center gap-2 rounded-full bg-humano-50 px-3 py-1.5 text-xs font-semibold text-humano-800"
    >
      <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-humano-500" />
      <span className="max-w-[11rem] truncate sm:max-w-none">
        {segundos >= 3 || isError ? `Acordando o servidor (${segundos} s)` : "Conectando…"}
      </span>
    </span>
  );
}
