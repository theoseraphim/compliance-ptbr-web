const MOTIVOS: Record<string, string> = {
  sem_evidencia: "os documentos oficiais não trazem essa regra",
  conflito_sem_prioridade: "há duas regras vigentes que se contradizem, sem regra de prioridade",
  modelo_indisponivel: "não consegui consultar os documentos agora",
};

export function HandoffNotice({ motivo, canal }: { motivo: string | null; canal: string | null }) {
  return (
    <div className="rounded-lg border border-humano-800/20 bg-humano-50 p-3 text-sm text-humano-800">
      <p className="font-semibold">
        <span aria-hidden="true">👤 </span>Encaminhado para um humano
      </p>
      {motivo && <p className="mt-1">Motivo: {MOTIVOS[motivo] ?? motivo}.</p>}
      {canal && <p className="mt-1">Canal: {canal}</p>}
    </div>
  );
}
