import { useEffect } from "react";

import type { DocumentoCompleto } from "../../api/types";
import { ancoraItem } from "../../lib/text";

/** Texto completo com âncoras por item (#item-7-2); ao vir de uma citação, rola até o item e destaca. */
export function DocumentViewer({ documento, itemDestacado }: { documento: DocumentoCompleto; itemDestacado?: string }) {
  useEffect(() => {
    if (!itemDestacado) return;
    document.getElementById(itemDestacado)?.scrollIntoView({ block: "center" });
  }, [itemDestacado, documento]);

  return (
    <article className="space-y-4">
      <p className="text-sm text-slate-600">{documento.linha_vigencia}</p>
      {documento.itens.map((it) => {
        const ancora = ancoraItem(it.item);
        return (
          <section
            key={it.item}
            id={ancora}
            aria-labelledby={`${ancora}-titulo`}
            className={`scroll-mt-24 p-3 ${ancora === itemDestacado ? "item-destacado" : ""}`}
          >
            <h2 id={`${ancora}-titulo`} className="font-semibold text-slate-900">
              {it.item} {it.titulo_item}
            </h2>
            <p className="mt-1 whitespace-pre-line text-slate-800">{it.texto}</p>
          </section>
        );
      })}
    </article>
  );
}
