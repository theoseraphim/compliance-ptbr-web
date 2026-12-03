import { formatarData } from "../../lib/dates";

export function MessageBubble({ texto, data }: { texto: string; data: string }) {
  return (
    <div className="flex justify-end animate-entrar">
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-linear-to-br from-petroleo to-[#0a5764] px-4 py-2.5 text-white shadow-cartao">
        <p className="whitespace-pre-wrap">{texto}</p>
        <p className="mt-1 text-xs text-white/75">consulta em {formatarData(data)}</p>
      </div>
    </div>
  );
}
