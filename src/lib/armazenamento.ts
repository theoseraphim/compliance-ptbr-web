// localStorage/sessionStorage podem falhar (aba anônima, cota cheia, bloqueio do navegador):
// toda leitura e escrita passa por aqui e a interface funciona mesmo sem armazenamento.

type Tipo = "local" | "sessao";

function area(tipo: Tipo): Storage | null {
  try {
    return tipo === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function ler<T>(chave: string, padrao: T, tipo: Tipo = "local"): T {
  try {
    const bruto = area(tipo)?.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

export function gravar(chave: string, valor: unknown, tipo: Tipo = "local"): void {
  try {
    area(tipo)?.setItem(chave, JSON.stringify(valor));
  } catch {
    // sem armazenamento: segue só em memória
  }
}

export function remover(chave: string, tipo: Tipo = "local"): void {
  try {
    area(tipo)?.removeItem(chave);
  } catch {
    // ignora
  }
}

export function novoId(prefixo: string): string {
  const aleatorio =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "")
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return `${prefixo}-${aleatorio.slice(0, 20)}`;
}

/**
 * Identificador anônimo deste navegador (formato aceito pelo server: 8 a 64 de [A-Za-z0-9_-]).
 * No modo demonstração, é ele que isola os atendimentos de cada visitante.
 */
export function sessaoDoVisitante(): string {
  const atual = ler<string | null>("cfp:sessao", null);
  if (atual && /^[A-Za-z0-9_-]{8,64}$/.test(atual)) return atual;
  const nova = novoId("v");
  gravar("cfp:sessao", nova);
  return nova;
}
