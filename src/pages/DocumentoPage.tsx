import { Link, useLocation, useParams } from "react-router";

import { ApiError } from "../api/client";
import { useDocumento } from "../api/hooks";
import { DocumentViewer } from "../components/documents/DocumentViewer";
import { FicticioBadge } from "../components/documents/VigenciaBadge";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";
import { Icone } from "../components/ui/Icone";

export function DocumentoPage() {
  const { docId = "", versao = "" } = useParams();
  const { hash } = useLocation();
  const doc = useDocumento(docId, versao);
  const naoExiste = doc.error instanceof ApiError && (doc.error.status === 404 || doc.error.status === 422);

  return (
    <div className="space-y-4">
      <Link to="/documentos" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-marca-700 hover:underline">
        <Icone nome="seta" className="h-4 w-4 rotate-180" /> Todos os documentos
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
          <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-slate-200 bg-superficie px-6 py-5 shadow-cartao">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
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
