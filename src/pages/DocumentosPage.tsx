import { useState } from "react";

import { useDocumentos } from "../api/hooks";
import { ReferenceDatePicker } from "../components/chat/ReferenceDatePicker";
import { DocumentList } from "../components/documents/DocumentList";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";
import { hojeSaoPaulo } from "../lib/dates";
import { PageHeader } from "../components/ui/PageHeader";

export function DocumentosPage() {
  const [data, setData] = useState(hojeSaoPaulo());
  const docs = useDocumentos(data);
  return (
    <div className="space-y-5">
      <PageHeader
        sobretitulo="Base documental"
        icone="livros"
        titulo="Documentos do cenário"
        lina="comparando"
        descricao={
          <p>
            Estes documentos foram criados pelo time para o Hacklab Glina 2026 e são a única fonte do assistente. Mude a
            data para ver quais versões estavam vigentes.
          </p>
        }
      >
        <ReferenceDatePicker valor={data} onMudar={setData} />
      </PageHeader>
      {docs.isPending && <Spinner rotulo="Carregando documentos" />}
      {docs.isError && <ErrorState mensagem="Não foi possível carregar os documentos." onTentarDeNovo={() => docs.refetch()} />}
      {docs.data && <DocumentList documentos={docs.data.documentos} />}
    </div>
  );
}
