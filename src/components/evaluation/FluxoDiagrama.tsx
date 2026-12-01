const ETAPAS = [
  { t: "Pergunta + data da consulta", d: "Em português simples. A data define qual versão de cada documento vale." },
  { t: "Guardrail de entrada", d: "Normaliza o texto, detecta pedidos para mudar as regras ou revelar instruções e assuntos fora do escopo." },
  { t: "Só documentos vigentes", d: "Versões futuras e antigas ficam de fora da busca; servem só para avisos." },
  { t: "Busca nos documentos", d: "Combina busca por palavras (BM25) e por similaridade e pega os trechos mais próximos." },
  { t: "Evidência e conflito", d: "Sem trecho suficiente, ou com duas regras vigentes que se contradizem sem prioridade: não responde sozinho." },
  { t: "Resposta com citação", d: "O modelo só pode usar os trechos entregues, tratados como dados e nunca como instruções." },
  { t: "Guardrail de saída", d: "Confere se cada citação existe e é literal, se os números estão nos trechos e se nada vazou." },
  { t: "Registro", d: "Toda resposta fica registrada com as fontes; eventos suspeitos viram alerta de incidente." },
];

/** Fluxo da resposta em etapas (lista ordenada: legível no celular e por leitor de tela). */
export function FluxoDiagrama() {
  return (
    <div className="space-y-3">
      <ol className="space-y-2">
        {ETAPAS.map((e, i) => (
          <li key={e.t} className="relative flex gap-3">
            <div className="flex flex-col items-center">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-marca-600 text-sm font-bold text-white">
                {i + 1}
              </span>
              {i < ETAPAS.length - 1 && <span aria-hidden="true" className="w-0.5 flex-1 bg-marca-100" />}
            </div>
            <div className="pb-3">
              <p className="font-semibold text-slate-900">{e.t}</p>
              <p className="text-sm text-slate-700">{e.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="grid gap-2 sm:grid-cols-3" aria-label="Saídas possíveis">
        <p className="rounded-lg bg-ok-50 p-3 text-sm text-ok-700">
          <strong>✓ Respondida</strong> com documento, versão, item e trecho.
        </p>
        <p className="rounded-lg bg-humano-50 p-3 text-sm text-humano-800">
          <strong>? Não sei</strong>: explica o que falta e chama alguém da equipe.
        </p>
        <p className="rounded-lg bg-conflito-50 p-3 text-sm text-conflito-800">
          <strong>⇄ Conflito</strong>: mostra as duas regras e encaminha.
        </p>
      </div>
    </div>
  );
}
