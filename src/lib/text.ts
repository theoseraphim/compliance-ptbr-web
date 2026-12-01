export interface Parte {
  texto: string;
  destaque: boolean;
}

/** Divide `texto` em partes, marcando o trecho citado (ignora caixa; espaços repetidos contam como um). */
export function destacarTrecho(texto: string, trecho: string): Parte[] {
  const alvo = trecho.trim();
  if (!alvo) return [{ texto, destaque: false }];
  const escapado = alvo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const m = new RegExp(escapado, "i").exec(texto);
  if (!m) return [{ texto, destaque: false }];
  const partes: Parte[] = [];
  if (m.index > 0) partes.push({ texto: texto.slice(0, m.index), destaque: false });
  partes.push({ texto: m[0], destaque: true });
  const fim = m.index + m[0].length;
  if (fim < texto.length) partes.push({ texto: texto.slice(fim), destaque: false });
  return partes;
}

/** Âncora do item no documento: "7.2" -> "item-7-2"; "C.1" -> "item-c-1". */
export const ancoraItem = (item: string) => `item-${item.toLowerCase().replace(/\./g, "-")}`;

export const rotuloCitacao = (c: { doc_id: string; versao: string; item: string }) =>
  `${c.doc_id} v${c.versao} · item ${c.item}`;
