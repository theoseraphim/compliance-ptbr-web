import { useState } from "react";

import { useDocumentos } from "../api/hooks";
import { ReferenceDatePicker } from "../components/chat/ReferenceDatePicker";
import { DocumentList } from "../components/documents/DocumentList";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";
import { hojeSaoPaulo } from "../lib/dates";

export function DocumentosPage() {
  const [data, setData] = useState(hojeSaoPaulo());
  const docs = useDocumentos(data);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">Documentos do cenário</h1>
      <p className="rounded-lg bg-marca-50 p-3 text-sm text-marca-900">
        Estes documentos foram criados pelo time para o Hacklab Glina 2026 e são a única fonte do assistente.
      </p>
      <ReferenceDatePicker valor={data} onMudar={setData} />
      {docs.isPending && <Spinner rotulo="Carregando documentos" />}
      {docs.isError && <ErrorState mensagem="Não foi possível carregar os documentos." onTentarDeNovo={() => docs.refetch()} />}
      {docs.data && <DocumentList documentos={docs.data.documentos} />}
    </div>
  );
}
