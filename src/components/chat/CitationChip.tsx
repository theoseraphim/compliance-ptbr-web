import type { Citacao } from "../../api/types";
import { rotuloCitacao } from "../../lib/text";

export function CitationChip({ citacao, onAbrir }: { citacao: Citacao; onAbrir: (c: Citacao) => void }) {
  return (
    <button
      type="button"
      onClick={() => onAbrir(citacao)}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-marca-100 bg-marca-50 px-3 text-sm font-medium text-marca-700 hover:bg-marca-100"
      aria-label={`Ver fonte: ${citacao.titulo}, versão ${citacao.versao}, item ${citacao.item}`}
    >
      <span aria-hidden="true">§</span>
      {rotuloCitacao(citacao)}
    </button>
  );
}
