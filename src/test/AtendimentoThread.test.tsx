import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Atendimento } from "../api/types";
import { AtendimentoThread } from "../components/atendimento/AtendimentoThread";

const ATENDIMENTO: Atendimento = {
  id: "at-0123456789",
  criado_em: "2026-12-02T10:00:00-03:00",
  atualizado_em: "2026-12-02T10:05:00-03:00",
  status: "aberto",
  origem: "chat",
  assunto: "Quanto vou pagar de imposto de renda?",
  motivo: "sem_evidencia",
  data_referencia: "2026-12-02",
  quantidade_mensagens: 2,
  ultimo_autor: "cliente",
  resposta_id: null,
  pergunta: "Quanto vou pagar de imposto de renda?",
  resposta_assistente: "Não sei responder isso com segurança.",
  citacoes: ["FAQ@1.0#4.3"],
  mensagens: [
    { id: 1, ts: "2026-12-02T10:00:00-03:00", autor: "sistema", texto: "Encaminhado automaticamente pelo assistente." },
    { id: 2, ts: "2026-12-02T10:05:00-03:00", autor: "cliente", texto: "Alguém pode me ajudar?" },
  ],
};

function envolver(ui: ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

afterEach(() => vi.unstubAllGlobals());

describe("AtendimentoThread", () => {
  it("mostra quem escreveu cada mensagem, do ponto de vista do atendente", () => {
    envolver(<AtendimentoThread atendimento={ATENDIMENTO} acesso={{ sessaoId: "v-abcdefgh12" }} papel="atendente" />);
    expect(screen.getByText("Encaminhado automaticamente pelo assistente.")).toBeInTheDocument();
    expect(screen.getByText(/^Cliente ·/)).toBeInTheDocument();
    expect(screen.getByText("Alguém pode me ajudar?")).toBeInTheDocument();
  });

  it("cliente vê o aviso de espera enquanto a equipe não respondeu", () => {
    envolver(<AtendimentoThread atendimento={ATENDIMENTO} acesso={{ sessaoId: "v-abcdefgh12" }} papel="cliente" />);
    expect(screen.getByText(/Aguardando uma pessoa da equipe/)).toBeInTheDocument();
  });

  it("atendente com token envia a mensagem com o cabeçalho X-Atendente-Token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ...ATENDIMENTO, status: "em_atendimento" }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    envolver(
      <AtendimentoThread
        atendimento={ATENDIMENTO}
        acesso={{ sessaoId: "v-abcdefgh12", token: "tok-123" }}
        papel="atendente"
        respostasRapidas={["Olá! Vou verificar com a equipe."]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Olá! Vou verificar com a equipe." }));
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/v1/atendimentos/at-0123456789/mensagens");
    expect((init.headers as Record<string, string>)["X-Atendente-Token"]).toBe("tok-123");
    expect(JSON.parse(init.body as string)).toEqual({
      autor: "atendente",
      texto: "Olá! Vou verificar com a equipe.",
      sessao_id: "v-abcdefgh12",
    });
  });
});
