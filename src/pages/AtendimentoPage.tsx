import { type FormEvent, useState } from "react";
import { useSearchParams } from "react-router";

import { type Acesso, ApiError } from "../api/client";
import { useAtendimento, useAtendimentos, useMeta, useRegistro } from "../api/hooks";
import type { StatusAtendimento } from "../api/types";
import { AtendimentoDetalhe } from "../components/atendimento/AtendimentoDetalhe";
import { FilaAtendimentos } from "../components/atendimento/FilaAtendimentos";
import { RegistroRespostas } from "../components/atendimento/RegistroRespostas";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Spinner } from "../components/ui/Spinner";
import { gravar, ler, remover, sessaoDoVisitante } from "../lib/armazenamento";
import { PageHeader } from "../components/ui/PageHeader";

const CHAVE_TOKEN = "cfp:token-atendente";

function TokenForm({ onToken }: { onToken: (t: string) => void }) {
  const [t, setT] = useState("");
  function enviar(e: FormEvent) {
    e.preventDefault();
    if (t.trim()) onToken(t.trim());
  }
  return (
    <form onSubmit={enviar} className="max-w-md space-y-2 rounded-xl border border-slate-200 bg-superficie p-4">
      <label htmlFor="token-atendente" className="block text-sm font-medium text-slate-700">
        Token de atendente
      </label>
      <input
        id="token-atendente"
        type="password"
        autoComplete="off"
        value={t}
        onChange={(e) => setT(e.target.value)}
        className="min-h-11 w-full rounded-lg border border-slate-300 px-3"
      />
      <p className="text-xs text-slate-500">Fica só nesta aba (sessionStorage) e é enviado no cabeçalho X-Atendente-Token.</p>
      <Button type="submit">Entrar</Button>
    </form>
  );
}

export function AtendimentoPage() {
  const meta = useMeta();
  const [params, setParams] = useSearchParams();
  const [aba, setAba] = useState<"fila" | "registro">("fila");
  const [filtro, setFiltro] = useState<StatusAtendimento | "todos">("todos");
  const [token, setToken] = useState<string | null>(() => ler<string | null>(CHAVE_TOKEN, null, "sessao"));
  const selecionadoId = params.get("id");

  const demo = meta.data?.atendimento_aberto ?? true;
  const acesso: Acesso = { sessaoId: sessaoDoVisitante(), token: demo ? null : token };
  const precisaToken = !demo && !token;

  const fila = useAtendimentos(acesso, filtro === "todos" ? undefined : filtro, !precisaToken);
  const detalhe = useAtendimento(precisaToken ? null : selecionadoId, acesso);
  const registro = useRegistro(acesso, aba === "registro" && !precisaToken);
  const tokenInvalido = fila.error instanceof ApiError && fila.error.status === 401;

  function entrar(t: string) {
    gravar(CHAVE_TOKEN, t, "sessao");
    setToken(t);
  }
  function sair() {
    remover(CHAVE_TOKEN, "sessao");
    setToken(null);
  }
  const selecionar = (id: string) => setParams({ id });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          sobretitulo="Human in the loop"
          icone="pessoas"
          titulo="Área do atendente"
          lina="bracos-cruzados"
          descricao={<p>Perguntas que o assistente encaminhou para uma pessoa e chamados de suporte.</p>}
        />
        {!demo && token && (
          <Button variante="secundario" onClick={sair}>
            Sair
          </Button>
        )}
      </div>

      {demo && (
        <p className="rounded-lg bg-humano-50 p-3 text-sm text-humano-800">
          <strong>Modo demonstração:</strong> sem login, você vê e responde só os atendimentos abertos neste navegador. Assim
          dá para testar o caminho completo (o assistente encaminha, a equipe responde, a resposta aparece no chat) sem
          ver dados de outras pessoas.
        </p>
      )}

      {precisaToken || tokenInvalido ? (
        <>
          {tokenInvalido && <ErrorState mensagem="Token inválido." />}
          <TokenForm onToken={entrar} />
        </>
      ) : (
        <>
          <div role="tablist" aria-label="Seções" className="flex gap-1 border-b border-slate-200">
            {(
              [
                ["fila", "Fila de atendimentos"],
                ["registro", "Registro de respostas"],
              ] as const
            ).map(([id, rotulo]) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={aba === id}
                onClick={() => setAba(id)}
                className={`min-h-11 border-b-2 px-4 text-sm font-medium ${
                  aba === id ? "border-marca-600 text-marca-700" : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>

          {aba === "fila" ? (
            <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
              <div role="tabpanel">
                {fila.isPending && <Spinner rotulo="Carregando a fila" />}
                {fila.isError && !tokenInvalido && (
                  <ErrorState mensagem="Não foi possível carregar a fila." onTentarDeNovo={() => fila.refetch()} />
                )}
                {fila.data && (
                  <FilaAtendimentos
                    atendimentos={fila.data.atendimentos}
                    contagem={fila.data.contagem}
                    filtro={filtro}
                    onFiltro={setFiltro}
                    selecionadoId={selecionadoId}
                    onSelecionar={selecionar}
                  />
                )}
              </div>
              <div>
                {!selecionadoId && <EmptyState titulo="Selecione um atendimento na fila." />}
                {selecionadoId && detalhe.isPending && <Spinner rotulo="Carregando o atendimento" />}
                {selecionadoId && detalhe.isError && <ErrorState mensagem="Atendimento não encontrado." />}
                {detalhe.data && <AtendimentoDetalhe atendimento={detalhe.data} acesso={acesso} />}
              </div>
            </div>
          ) : (
            <div role="tabpanel" className="space-y-2">
              <p className="text-sm text-slate-600">
                Cada resposta do assistente fica registrada com a data, o status e as fontes usadas. A pergunta é gravada
                mascarada (e-mail, CPF e telefone viram marcadores) e o endereço IP nunca aparece aqui.
              </p>
              {registro.isPending && <Spinner rotulo="Carregando o registro" />}
              {registro.isError && <ErrorState mensagem="Não foi possível carregar o registro." />}
              {registro.data && <RegistroRespostas registros={registro.data.registros} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
