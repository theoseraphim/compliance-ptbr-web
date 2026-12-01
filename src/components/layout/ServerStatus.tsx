import { useEffect, useState } from "react";

import { useHealth } from "../../api/hooks";

/** Consulta /health. Se não responder em 3 s, mostra "acordando o servidor" com contagem e tenta a cada 5 s. */
export function ServerStatus() {
  const { isSuccess, isError, isFetching } = useHealth();
  const acordando = !isSuccess && (isError || isFetching);
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    if (!acordando) return;
    const inicio = Date.now();
    const t = setInterval(() => setSegundos(Math.floor((Date.now() - inicio) / 1000)), 1000);
    return () => {
      clearInterval(t);
      setSegundos(0);
    };
  }, [acordando]);

  if (isSuccess) {
    return (
      <span role="status" className="inline-flex items-center gap-2 text-sm text-ok-700">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-ok-700" />
        Servidor no ar
      </span>
    );
  }
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-humano-800">
      <span aria-hidden="true" className="h-2.5 w-2.5 animate-pulse rounded-full bg-humano-800" />
      {segundos >= 3 || isError
        ? `Acordando o servidor, isso pode levar até 1 minuto (${segundos} s)`
        : "Conectando ao servidor"}
    </span>
  );
}
