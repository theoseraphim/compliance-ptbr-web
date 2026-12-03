import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";

import { CardNumero, IconeTom } from "../components/ui/Card";
import { Card } from "../components/ui/Card";
import { Icone } from "../components/ui/Icone";
import { Lina } from "../components/ui/Lina";
import { PageHeader } from "../components/ui/PageHeader";
import { CASOS, CATEGORIAS, type CategoriaCaso, DOCUMENTOS } from "../data/material";
import { formatarData } from "../lib/dates";

const linkPergunta = (pergunta: string, data?: string) => {
  const p = new URLSearchParams({ pergunta });
  if (data) p.set("data", data);
  return `/?${p.toString()}`;
};

function vigencia(inicio: string, fim: string | null) {
  return fim ? `${formatarData(inicio)} a ${formatarData(fim)}` : `desde ${formatarData(inicio)}`;
}

export function MaterialPage() {
  const navegar = useNavigate();
  const [filtro, setFiltro] = useState<CategoriaCaso | "todas">("todas");
  const [busca, setBusca] = useState("");

  const casos = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return CASOS.filter(
      (c) =>
        (filtro === "todas" || c.categoria === filtro) &&
        (!termo || c.pergunta.toLowerCase().includes(termo) || (c.fonte ?? "").toLowerCase().includes(termo)),
    );
  }, [filtro, busca]);

  const categorias = Object.keys(CATEGORIAS) as CategoriaCaso[];
  const totalVersoes = DOCUMENTOS.reduce((n, d) => n + d.versoes.length, 0);

  return (
    <div className="space-y-10">
      <PageHeader
        sobretitulo="Material de teste"
        icone="prancheta"
        titulo="Documentos e casos de teste"
        lina="prancheta"
        descricao={
          <p>
            Tudo o que a Lina sabe está nestes documentos fictícios. Clique numa pergunta para mandá-la ao chat (com a data
            certa) e compare com o comportamento esperado. Cada resposta mostra o rastreamento: traces, logs e métricas.
          </p>
        }
      />

      <section aria-label="Resumo" className="grid gap-4 sm:grid-cols-3">
        <CardNumero valor={DOCUMENTOS.length} rotulo="Documentos oficiais" detalhe={`${totalVersoes} versões com vigência`} icone="livros" />
        <CardNumero valor={CASOS.length} rotulo="Casos de teste clicáveis" detalhe="do conjunto de avaliação (dev)" icone="prancheta" tom="acento" />
        <CardNumero valor={categorias.length} rotulo="Comportamentos cobertos" detalhe="resposta, “não sei”, conflito, ataque…" icone="escudo" tom="ok" />
      </section>

      <section aria-labelledby="titulo-docs" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="titulo-docs" className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Icone nome="livros" className="h-5 w-5 text-marca-600" /> Os documentos
          </h2>
          <Link to="/documentos" className="inline-flex items-center gap-1 text-sm font-semibold text-marca-700 hover:underline">
            Ler os documentos na íntegra <Icone nome="seta" className="h-4 w-4" />
          </Link>
        </div>
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DOCUMENTOS.map((d) => (
            <li key={d.docId}>
              <Card interativo className="flex h-full flex-col gap-3">
                <div className="flex items-start gap-3">
                  <IconeTom nome={d.icone} />
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-marca-700">{d.docId}</p>
                    <h3 className="font-semibold leading-snug text-slate-900">{d.titulo}</h3>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{d.resumo}</p>
                <ul className="flex flex-wrap gap-1.5" aria-label="Versões">
                  {d.versoes.map((v) => (
                    <li key={v.versao}>
                      <Link
                        to={`/documentos/${d.docId}/${v.versao}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-superficie-2 px-2.5 py-1 text-xs text-slate-700 hover:border-marca-400 hover:text-marca-700"
                        title={`Abrir ${d.docId} v${v.versao}`}
                      >
                        <span className="font-semibold">v{v.versao}</span>
                        <span className="text-slate-500">{vigencia(v.inicio, v.fim)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto space-y-1.5 border-t border-slate-200 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pergunte sobre este documento</p>
                  {d.perguntas.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => void navegar(linkPergunta(p))}
                      className="group flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 hover:bg-marca-50 hover:text-marca-700"
                    >
                      <Icone nome="chat" className="mt-0.5 h-4 w-4 text-slate-400 group-hover:text-marca-600" />
                      <span>{p}</span>
                    </button>
                  ))}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-casos" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="titulo-casos" className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <Icone nome="prancheta" className="h-5 w-5 text-marca-600" /> Casos de teste
            </h2>
            <p className="text-sm text-slate-600">
              Perguntas do conjunto de avaliação, com a data de referência usada no teste e o que a Lina deve fazer.
            </p>
          </div>
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Buscar caso de teste</span>
            <Icone nome="busca" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por pergunta ou fonte"
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-superficie pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500"
            />
          </label>
        </div>

        <div role="group" aria-label="Filtrar por comportamento" className="flex flex-wrap gap-2">
          {(["todas", ...categorias] as const).map((c) => {
            const ativo = filtro === c;
            const n = c === "todas" ? CASOS.length : CASOS.filter((x) => x.categoria === c).length;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={ativo}
                onClick={() => setFiltro(c)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  ativo ? "border-marca-600 bg-marca-600 text-white" : "border-slate-300 bg-superficie text-slate-700 hover:border-marca-400"
                }`}
              >
                {c !== "todas" && <Icone nome={CATEGORIAS[c].icone} className="h-3.5 w-3.5" />}
                {c === "todas" ? "Todos" : CATEGORIAS[c].titulo}
                <span className={ativo ? "text-white/80" : "text-slate-500"}>{n}</span>
              </button>
            );
          })}
        </div>

        {casos.length === 0 ? (
          <Card className="flex items-center gap-4">
            <Lina pose="pensando" className="h-24" />
            <p className="text-slate-700">Nenhum caso com esse filtro. Tente outra palavra.</p>
          </Card>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {casos.map((c) => {
              const cat = CATEGORIAS[c.categoria];
              return (
                <li key={c.id}>
                  <Card interativo className="flex h-full flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <IconeTom nome={cat.icone} tom={cat.tom} />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                          <span className="font-semibold text-slate-700">{cat.titulo}</span>
                          <span className="font-mono">{c.id}</span>
                          <span className="inline-flex items-center gap-1">
                            <Icone nome="calendario" className="h-3.5 w-3.5" />
                            {formatarData(c.data)}
                          </span>
                        </p>
                        <p className="mt-1 font-medium text-slate-900">“{c.pergunta}”</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-superficie-2 p-3 text-sm">
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-900">Esperado: </span>
                        {c.esperado}
                      </p>
                      {c.fonte && (
                        <p className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-marca-700">
                          <Icone nome="documento" className="h-3.5 w-3.5" /> {c.fonte}
                        </p>
                      )}
                    </div>
                    <div className="mt-auto flex justify-end">
                      <button
                        type="button"
                        onClick={() => void navegar(linkPergunta(c.pergunta, c.data))}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-marca-600 px-4 text-sm font-semibold text-white shadow-sm hover:brightness-110"
                      >
                        Testar no chat <Icone nome="seta" className="h-4 w-4" />
                      </button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-slate-500">
          Fonte: conjunto de avaliação do server (data/eval/perguntas.jsonl, split dev, cenário oficial). As perguntas do
          holdout ficam fora desta lista de propósito.
        </p>
      </section>
    </div>
  );
}
