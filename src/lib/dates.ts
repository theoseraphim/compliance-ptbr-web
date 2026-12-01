const FUSO = "America/Sao_Paulo";

/** Hoje em America/Sao_Paulo, no formato ISO (AAAA-MM-DD). */
export function hojeSaoPaulo(agora: Date = new Date()): string {
  // en-CA formata como AAAA-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    agora,
  );
}

/** "2026-12-02" -> "02/12/2026" (sem passar por Date, para não sofrer com fuso). */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return "";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function formatarVigencia(inicio: string, fim: string | null): string {
  return fim ? `Vigente de ${formatarData(inicio)} a ${formatarData(fim)}` : `Vigente a partir de ${formatarData(inicio)}`;
}

export function formatarDataHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, dateStyle: "short", timeStyle: "short" }).format(d);
}
