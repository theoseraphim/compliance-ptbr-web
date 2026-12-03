import { useState } from "react";

import { useFeedback } from "../../api/hooks";
import type { RespostaChat } from "../../api/types";
import { sessaoDoVisitante } from "../../lib/armazenamento";
import { rotuloCitacao } from "../../lib/text";
import { AtendimentoCliente } from "../atendimento/AtendimentoCliente";
import { Icone } from "../ui/Icone";
import { useToast } from "../ui/Toast";

function textoParaCopiar(r: RespostaChat): string {
  const partes = [r.conclusao, r.explicacao, r.limite_da_informacao && `O que os documentos não dizem: ${r.limite_da_informacao}`];
  const fontes = r.citacoes.map((c) => `- ${c.titulo} (${rotuloCitacao(c)}): "${c.trecho}"`);
  return [...partes.filter(Boolean), ...(fontes.length ? ["Fontes:", ...fontes] : [])].join("\n");
}

/** Copiar, avaliar (útil / não útil) e acompanhar o atendimento humano, quando houver. */
export function AnswerActions({
  resposta,
  feedback,
  onFeedback,
}: {
  resposta: RespostaChat;
  feedback?: "util" | "nao_util";
  onFeedback: (f: "util" | "nao_util") => void;
}) {
  const enviar = useFeedback();
  const [copiado, setCopiado] = useState(false);
  const toast = useToast();
  const [verAtendimento, setVerAtendimento] = useState(Boolean(resposta.atendimento_id));

  async function copiar() {
    try {
      await navigator.clipboard.writeText(textoParaCopiar(resposta));
      setCopiado(true);
      toast.sucesso("Resposta copiada", "Com as fontes, pronta para colar.");
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
      toast.erro("Não consegui copiar", "O navegador bloqueou a área de transferência.");
    }
  }

  function avaliar(util: boolean) {
    const valor = util ? "util" : "nao_util";
    onFeedback(valor);
    enviar.mutate({ resposta_id: resposta.id, util, sessao_id: sessaoDoVisitante() });
  }

  const botao =
    "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 aria-pressed:bg-marca-50 aria-pressed:text-marca-700";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Ações da resposta">
        <button type="button" className={botao} onClick={() => void copiar()}>
          <Icone nome="copiar" className="h-4 w-4" />
          {copiado ? "Copiado" : "Copiar"}
        </button>
        <button type="button" className={botao} aria-pressed={feedback === "util"} onClick={() => avaliar(true)}>
          <Icone nome="check" className="h-4 w-4" /> Útil
        </button>
        <button type="button" className={botao} aria-pressed={feedback === "nao_util"} onClick={() => avaliar(false)}>
          <Icone nome="fechar" className="h-4 w-4" /> Não ajudou
        </button>
        {resposta.atendimento_id && (
          <button
            type="button"
            className={botao}
            aria-expanded={verAtendimento}
            onClick={() => setVerAtendimento((v) => !v)}
          >
            <Icone nome="pessoas" className="h-4 w-4" />
            {verAtendimento ? "Ocultar atendimento" : "Acompanhar atendimento"}
          </button>
        )}
        {feedback && <span className="text-xs text-slate-500">Obrigado pela avaliação.</span>}
      </div>
      {resposta.atendimento_id && verAtendimento && <AtendimentoCliente atendimentoId={resposta.atendimento_id} />}
    </div>
  );
}
