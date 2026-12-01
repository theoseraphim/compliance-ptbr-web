import type { Aviso } from "../../api/types";

const ROTULOS: Record<Aviso["tipo"], string> = {
  versao_futura: "Versão futura",
  versao_anterior: "Versão anterior",
  tentativa_de_manipulacao: "Tentativa de manipulação ignorada",
  servidor_degradado: "Servidor degradado",
};

export function VersionWarning({ aviso }: { aviso: Aviso }) {
  return (
    <div className="flex gap-2 rounded-lg border border-humano-800/20 bg-humano-50 p-3 text-sm text-humano-800">
      <span aria-hidden="true">⚠</span>
      <p>
        <strong>{ROTULOS[aviso.tipo]}:</strong> {aviso.mensagem}
      </p>
    </div>
  );
}
