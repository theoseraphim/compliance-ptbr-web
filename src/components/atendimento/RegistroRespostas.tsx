import type { RegistroResposta } from "../../api/types";
import { formatarData, formatarDataHora } from "../../lib/dates";
import { STATUS_INFO } from "../chat/StatusBadge";
import { EmptyState } from "../ui/EmptyState";

/** Registro de cada resposta (log): quando, o que foi perguntado (mascarado), status e fontes. Sem IP. */
export function RegistroRespostas({ registros }: { registros: RegistroResposta[] }) {
  if (registros.length === 0) return <EmptyState titulo="Nenhuma resposta registrada ainda." />;
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-superficie">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">Últimas respostas do assistente</caption>
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th scope="col" className="p-2">Quando</th>
            <th scope="col" className="p-2">Pergunta (mascarada)</th>
            <th scope="col" className="p-2">Status</th>
            <th scope="col" className="p-2">Fontes</th>
            <th scope="col" className="p-2">Data ref.</th>
            <th scope="col" className="p-2">Tempo</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((r) => {
            const info = STATUS_INFO[r.status as keyof typeof STATUS_INFO];
            return (
              <tr key={r.id} className="border-b border-slate-100 align-top">
                <td className="whitespace-nowrap p-2 text-slate-600">{formatarDataHora(r.ts)}</td>
                <td className="p-2 text-slate-900">{r.pergunta_mascarada}</td>
                <td className="whitespace-nowrap p-2">
                  <span aria-hidden="true">{info?.icone} </span>
                  {info?.rotulo ?? r.status}
                  {r.encaminhar_humano && <span className="block text-xs text-humano-800">encaminhado</span>}
                </td>
                <td className="p-2 font-mono text-xs text-slate-700">{r.citacoes.join(", ") || "—"}</td>
                <td className="whitespace-nowrap p-2 text-slate-600">{formatarData(r.data_referencia)}</td>
                <td className="whitespace-nowrap p-2 tabular-nums text-slate-600">
                  {r.latencia_ms != null ? `${r.latencia_ms} ms` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
