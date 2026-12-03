import type { ResumoAtendimento, StatusAtendimento } from "../../api/types";
import { formatarDataHora } from "../../lib/dates";
import { EmptyState } from "../ui/EmptyState";
import { STATUS_ATENDIMENTO, StatusAtendimentoBadge } from "./StatusAtendimentoBadge";

const FILTROS: (StatusAtendimento | "todos")[] = ["todos", "aberto", "em_atendimento", "resolvido"];

export function FilaAtendimentos({
  atendimentos,
  contagem,
  filtro,
  onFiltro,
  selecionadoId,
  onSelecionar,
}: {
  atendimentos: ResumoAtendimento[];
  contagem: Record<string, number>;
  filtro: StatusAtendimento | "todos";
  onFiltro: (f: StatusAtendimento | "todos") => void;
  selecionadoId: string | null;
  onSelecionar: (id: string) => void;
}) {
  const total = Object.values(contagem).reduce((a, b) => a + b, 0);
  return (
    <div className="space-y-3">
      <div role="group" aria-label="Filtrar por status" className="flex flex-wrap gap-1">
        {FILTROS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => onFiltro(f)}
            className="min-h-11 rounded-lg border border-slate-300 bg-superficie px-3 text-sm text-slate-700 aria-pressed:border-marca-600 aria-pressed:bg-marca-50 aria-pressed:text-marca-700"
          >
            {f === "todos" ? "Todos" : STATUS_ATENDIMENTO[f].rotulo} ({f === "todos" ? total : (contagem[f] ?? 0)})
          </button>
        ))}
      </div>
      {atendimentos.length === 0 ? (
        <EmptyState titulo="Nenhum atendimento aqui.">
          Faça no chat uma pergunta que a base não responde (ex.: “Quanto vou pagar de imposto de renda?”) ou abra um
          chamado em Suporte.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {atendimentos.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onSelecionar(a.id)}
                aria-current={a.id === selecionadoId ? "true" : undefined}
                className={`w-full rounded-xl border p-3 text-left ${
                  a.id === selecionadoId ? "border-marca-600 bg-marca-50" : "border-slate-200 bg-superficie hover:border-slate-300"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusAtendimentoBadge status={a.status} />
                  <span className="text-xs text-slate-500">{formatarDataHora(a.atualizado_em)}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium text-slate-900">{a.assunto}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {a.origem === "chat" ? "Encaminhado pelo assistente" : "Chamado de suporte"} · {a.quantidade_mensagens}{" "}
                  {a.quantidade_mensagens === 1 ? "mensagem" : "mensagens"}
                  {a.ultimo_autor === "cliente" && " · aguardando resposta"}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
