import { Link } from "react-router";

import type { Citacao } from "../../api/types";
import { formatarVigencia } from "../../lib/dates";
import { ancoraItem, rotuloCitacao } from "../../lib/text";
import { Drawer } from "../ui/Drawer";

/** Trecho literal citado, com documento, versão, vigência e link para o item no documento completo. */
export function CitationPanel({ citacao, onFechar }: { citacao: Citacao | null; onFechar: () => void }) {
  return (
    <Drawer aberto={citacao !== null} titulo="Fonte da resposta" onFechar={onFechar}>
      {citacao && (
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-semibold text-slate-900">{citacao.titulo}</p>
            <p className="text-slate-600">{rotuloCitacao(citacao)}</p>
            <p className="text-slate-600">{formatarVigencia(citacao.vigencia_inicio, citacao.vigencia_fim)}</p>
          </div>
          <blockquote className="rounded-lg border-l-4 border-yellow-400 bg-yellow-50 p-3 text-base text-slate-900">
            <mark className="bg-transparent">{citacao.trecho}</mark>
          </blockquote>
          <Link
            to={`/documentos/${citacao.doc_id}/${citacao.versao}#${ancoraItem(citacao.item)}`}
            onClick={onFechar}
            className="inline-flex min-h-11 items-center font-medium text-marca-700 underline"
          >
            Ver o documento completo
          </Link>
        </div>
      )}
    </Drawer>
  );
}
