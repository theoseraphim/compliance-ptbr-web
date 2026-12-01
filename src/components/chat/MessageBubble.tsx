import { formatarData } from "../../lib/dates";

export function MessageBubble({ texto, data }: { texto: string; data: string }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-marca-600 px-4 py-2 text-white">
        <p className="whitespace-pre-wrap">{texto}</p>
        <p className="mt-1 text-xs text-marca-100">consulta em {formatarData(data)}</p>
      </div>
    </div>
  );
}
