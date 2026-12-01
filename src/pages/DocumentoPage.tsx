import { Link, useLocation, useParams } from "react-router";

import { ApiError } from "../api/client";
import { useDocumento } from "../api/hooks";
import { DocumentViewer } from "../components/documents/DocumentViewer";
import { FicticioBadge } from "../components/documents/VigenciaBadge";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";

export function DocumentoPage() {
  const { docId = "", versao = "" } = useParams();
  const { hash } = useLocation();
  const doc = useDocumento(docId, versao);
  const naoExiste = doc.error instanceof ApiError && (doc.error.status === 404 || doc.error.status === 422);

  return (
    <div className="space-y-4">
      <Link to="/documentos" className="inline-flex min-h-11 items-center text-sm text-marca-700 underline">
        ← Todos os documentos
      </Link>
      {doc.isPending && <Spinner rotulo="Carregando documento" />}
      {doc.isError && (
        <ErrorState
          mensagem={naoExiste ? "Documento ou versão inexistente." : "Não foi possível carregar o documento."}
          onTentarDeNovo={naoExiste ? undefined : () => doc.refetch()}
        />
      )}
      {doc.data && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              {doc.data.titulo} <span className="text-slate-500">v{doc.data.versao}</span>
            </h1>
            <FicticioBadge />
          </div>
          <DocumentViewer documento={doc.data} itemDestacado={hash ? hash.slice(1) : undefined} />
        </>
      )}
    </div>
  );
}
