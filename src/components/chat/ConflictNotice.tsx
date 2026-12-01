import type { Citacao } from "../../api/types";
import { rotuloCitacao } from "../../lib/text";

/** Mostra as duas regras conflitantes lado a lado. */
export function ConflictNotice({ citacoes }: { citacoes: Citacao[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-label="Regras em conflito">
      {citacoes.map((c) => (
        <figure
          key={`${c.doc_id}-${c.versao}-${c.item}`}
          className="rounded-lg border border-conflito-800/20 bg-conflito-50 p-3 text-sm"
        >
          <figcaption className="mb-1 font-semibold text-conflito-800">
            {c.titulo} ({rotuloCitacao(c)})
          </figcaption>
          <blockquote className="text-slate-800">“{c.trecho}”</blockquote>
        </figure>
      ))}
    </div>
  );
}
