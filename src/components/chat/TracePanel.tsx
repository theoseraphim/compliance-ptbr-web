import { useId, useMemo, useState } from "react";

import {
  FAZENDO_AGORA,
  formatarValorMetrica,
  profundidades,
  type Rastro,
  ROTULOS_METRICA,
  type SpanRastro,
} from "../../lib/rastro";
import { Icone, type NomeIcone } from "../ui/Icone";

const fmtMs = (ms: number | null) =>
  ms === null ? "…" : ms >= 1000 ? `${(ms / 1000).toFixed(2).replace(".", ",")} s` : `${Math.round(ms)} ms`;

function valorTexto(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? "sim" : "não";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(3).replace(".", ",");
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.length === 0 ? "nenhum" : v.map(valorTexto).join(", ");
  return JSON.stringify(v);
}

/** Passos da pipeline enquanto a resposta é gerada: o que a Lina está fazendo agora. */
export function PassosAoVivo({ rastro }: { rastro?: Rastro }) {
  const passos = (rastro?.spans ?? []).filter((s) => s.pai !== null);
  const aberto = [...passos].reverse().find((s) => s.duracaoMs === null);
  const frase = aberto ? (FAZENDO_AGORA[aberto.nome] ?? aberto.rotulo) : "Consultando os documentos";

  return (
    <div className="rounded-2xl border border-slate-200 bg-superficie p-4 shadow-cartao">
      <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-marca-500 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-marca-500" />
        </span>
        {frase}…
      </p>
      {passos.length > 0 && (
        <ol className="mt-3 space-y-1.5" aria-label="Etapas concluídas">
          {passos.map((s) => (
            <li key={s.id} className="flex items-center gap-2 text-sm animate-entrar">
              {s.duracaoMs === null ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-marca-500"
                />
              ) : s.status === "erro" ? (
                <Icone nome="erro" className="h-4 w-4 text-bloqueio-800" />
              ) : (
                <Icone nome="check" className="h-4 w-4 text-ok-700" />
              )}
              <span className={s.duracaoMs === null ? "font-medium text-slate-900" : "text-slate-600"}>{s.rotulo}</span>
              <span className="ml-auto font-mono text-xs tabular-nums text-slate-500">{fmtMs(s.duracaoMs)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

type Aba = "trace" | "logs" | "metricas";

const ABAS: { id: Aba; rotulo: string; icone: NomeIcone }[] = [
  { id: "trace", rotulo: "Trace", icone: "atividade" },
  { id: "logs", rotulo: "Logs", icone: "lista" },
  { id: "metricas", rotulo: "Métricas", icone: "grafico" },
];

const COR_NIVEL: Record<string, string> = {
  debug: "bg-slate-100 text-slate-600",
  info: "bg-marca-50 text-marca-700",
  aviso: "bg-humano-50 text-humano-800",
  erro: "bg-bloqueio-50 text-bloqueio-800",
};

function LinhaSpan({
  s,
  total,
  prof,
  aberto,
  onAlternar,
}: {
  s: SpanRastro;
  total: number;
  prof: number;
  aberto: boolean;
  onAlternar: () => void;
}) {
  const esquerda = total > 0 ? (s.inicioMs / total) * 100 : 0;
  const largura = total > 0 ? Math.max(((s.duracaoMs ?? 0) / total) * 100, 0.8) : 100;
  const attrs = Object.entries(s.atributos);
  const cor = s.status === "erro" ? "bg-bloqueio-500" : s.pai === null ? "bg-marca-600" : s.nome === "geracao_llm" ? "bg-acento-500" : "bg-marca-400";

  return (
    <li>
      <button
        type="button"
        onClick={onAlternar}
        disabled={attrs.length === 0}
        aria-expanded={attrs.length ? aberto : undefined}
        className="grid w-full grid-cols-[minmax(9rem,14rem)_1fr_4.5rem] items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: `${prof * 0.85}rem` }}>
          {attrs.length > 0 && (
            <Icone nome="seta" className={`h-3 w-3 text-slate-400 transition-transform ${aberto ? "rotate-90" : ""}`} />
          )}
          <span className="truncate text-slate-800" title={s.nome}>
            {s.rotulo}
          </span>
        </span>
        <span className="relative h-2.5 rounded-full bg-slate-100" aria-hidden="true">
          <span
            className={`absolute top-0 h-full rounded-full ${cor} ${s.duracaoMs === null ? "animate-pulso-suave" : ""}`}
            style={{ left: `${Math.min(esquerda, 99)}%`, width: `${Math.min(largura, 100 - Math.min(esquerda, 99))}%` }}
          />
        </span>
        <span className="text-right font-mono text-xs tabular-nums text-slate-600">{fmtMs(s.duracaoMs)}</span>
      </button>
      {aberto && attrs.length > 0 && (
        <dl
          className="mb-2 ml-2 grid gap-x-4 gap-y-1 rounded-xl border border-slate-200 bg-superficie-2 p-3 text-xs sm:grid-cols-[auto_1fr]"
          style={{ marginLeft: `${prof * 0.85 + 0.5}rem` }}
        >
          {attrs.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-mono text-slate-500">{k}</dt>
              <dd className="break-words font-mono text-slate-800">{valorTexto(v)}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

/** Painel completo de observabilidade de uma resposta: trace (waterfall), logs e métricas. */
export function TracePanel({ rastro }: { rastro: Rastro }) {
  const [aba, setAba] = useState<Aba>("trace");
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const base = useId();

  const total = useMemo(
    () => rastro.latenciaMs ?? Math.max(1, ...rastro.spans.map((s) => s.inicioMs + (s.duracaoMs ?? 0))),
    [rastro],
  );
  const prof = useMemo(() => profundidades(rastro.spans), [rastro.spans]);
  const ordenados = useMemo(() => [...rastro.spans].sort((a, b) => a.inicioMs - b.inicioMs), [rastro.spans]);

  if (rastro.origem === "sem_stream") {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-600">
        Este servidor ainda não tem o streaming com rastreamento (/api/v1/chat/stream). A resposta veio pela rota
        normal{rastro.latenciaMs !== null ? `, em ${fmtMs(rastro.latenciaMs)}` : ""}.
      </p>
    );
  }

  const alternar = (id: string) =>
    setAbertos((a) => {
      const n = new Set(a);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const contagem: Record<Aba, number> = {
    trace: rastro.spans.length,
    logs: rastro.logs.length,
    metricas: rastro.metricas.length,
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-superficie shadow-cartao">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-superficie-2 px-3 py-2">
        <div role="tablist" aria-label="Observabilidade" className="flex gap-1">
          {ABAS.map((a) => (
            <button
              key={a.id}
              id={`${base}-aba-${a.id}`}
              role="tab"
              type="button"
              aria-selected={aba === a.id}
              aria-controls={`${base}-painel-${a.id}`}
              onClick={() => setAba(a.id)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 aria-selected:bg-superficie aria-selected:text-marca-700 aria-selected:shadow-sm"
            >
              <Icone nome={a.icone} className="h-4 w-4" />
              {a.rotulo}
              <span className="rounded-full bg-slate-100 px-1.5 text-[11px] tabular-nums text-slate-600">{contagem[a.id]}</span>
            </button>
          ))}
        </div>
        <p className="flex items-center gap-3 font-mono text-[11px] text-slate-500">
          {rastro.traceId && <span title="Identificador do trace no log do servidor">trace {rastro.traceId}</span>}
          <span className="inline-flex items-center gap-1">
            <Icone nome="relogio" className="h-3.5 w-3.5" />
            {fmtMs(rastro.latenciaMs ?? (rastro.concluido ? total : null))}
          </span>
        </p>
      </div>

      <div
        id={`${base}-painel-${aba}`}
        role="tabpanel"
        aria-labelledby={`${base}-aba-${aba}`}
        className="rolagem-fina max-h-96 overflow-y-auto p-2"
      >
        {aba === "trace" &&
          (ordenados.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">Nenhum span recebido.</p>
          ) : (
            <ul>
              {ordenados.map((s) => (
                <LinhaSpan
                  key={s.id}
                  s={s}
                  total={total}
                  prof={prof.get(s.id) ?? 0}
                  aberto={abertos.has(s.id)}
                  onAlternar={() => alternar(s.id)}
                />
              ))}
            </ul>
          ))}

        {aba === "logs" &&
          (rastro.logs.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">Nenhum log nesta resposta.</p>
          ) : (
            <ol className="space-y-1 font-mono text-xs">
              {rastro.logs.map((l, i) => (
                <li key={i} className="flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100">
                  <span className="w-14 shrink-0 text-right tabular-nums text-slate-500">+{Math.round(l.t_ms)}ms</span>
                  <span
                    className={`w-12 shrink-0 rounded px-1 text-center text-[10px] font-bold uppercase ${COR_NIVEL[l.nivel] ?? COR_NIVEL.info}`}
                  >
                    {l.nivel}
                  </span>
                  <span className="min-w-0 break-words text-slate-800">{l.mensagem}</span>
                </li>
              ))}
            </ol>
          ))}

        {aba === "metricas" &&
          (rastro.metricas.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">Nenhuma métrica nesta resposta.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-2 p-1 sm:grid-cols-4">
              {rastro.metricas.map((m) => (
                <li key={m.nome} className="rounded-xl border border-slate-200 bg-superficie-2 p-3">
                  <p className="text-lg font-bold tabular-nums text-slate-900">{formatarValorMetrica(m.valor, m.unidade)}</p>
                  <p className="text-xs text-slate-600">{ROTULOS_METRICA[m.nome] ?? m.nome}</p>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </div>
  );
}

/** Botão recolhível "Ver como cheguei nesta resposta". */
export function RastroRecolhivel({ rastro }: { rastro: Rastro }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  const n = rastro.spans.filter((s) => s.pai !== null).length;
  return (
    <div className="space-y-2">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((v) => !v)}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-marca-700 hover:bg-marca-50"
      >
        <Icone nome="atividade" className="h-4 w-4" />
        {aberto ? "Ocultar rastreamento" : "Ver rastreamento"}
        <span className="font-normal text-slate-500">
          {rastro.origem === "stream" ? `· ${n} etapas · traces, logs e métricas` : "· indisponível"}
        </span>
      </button>
      {aberto && (
        <div id={id} className="animate-entrar">
          <TracePanel rastro={rastro} />
        </div>
      )}
    </div>
  );
}
