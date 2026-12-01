import { Link } from "react-router";

import type { ResumoDocumento } from "../../api/types";
import { formatarData } from "../../lib/dates";
import { Card } from "../ui/Card";
import { FicticioBadge, VigenciaBadge } from "./VigenciaBadge";

const TIPOS: Record<ResumoDocumento["tipo"], string> = {
  regulamento: "Regulamento",
  tabela_taxas: "Tabela de taxas",
  politica_kyc: "Política KYC",
  faq: "Perguntas frequentes",
  politica: "Política",
  comunicado: "Comunicado",
};

/** Cartões por documento, com as versões e o selo Vigente / Futuro / Histórico na data escolhida. */
export function DocumentList({ documentos }: { documentos: ResumoDocumento[] }) {
  const porDoc = new Map<string, ResumoDocumento[]>();
  for (const d of documentos) porDoc.set(d.doc_id, [...(porDoc.get(d.doc_id) ?? []), d]);

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {[...porDoc.entries()].map(([docId, versoes]) => (
        <li key={docId}>
          <Card className="h-full space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-slate-900">{versoes[0]!.titulo}</h2>
                <p className="text-sm text-slate-600">
                  {TIPOS[versoes[0]!.tipo]} · prioridade {versoes[0]!.prioridade}
                </p>
              </div>
              <FicticioBadge />
            </div>
            <ul className="space-y-2">
              {versoes.map((v) => (
                <li key={v.versao} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <Link
                    to={`/documentos/${v.doc_id}/${v.versao}`}
                    className="inline-flex min-h-11 items-center font-medium text-marca-700 underline"
                  >
                    Versão {v.versao}
                  </Link>
                  <span className="text-slate-600">
                    {formatarData(v.vigencia_inicio)} a {v.vigencia_fim ? formatarData(v.vigencia_fim) : "sem término"}
                  </span>
                  <VigenciaBadge situacao={v.situacao} />
                </li>
              ))}
            </ul>
          </Card>
        </li>
      ))}
    </ul>
  );
}
