import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { respostaChatSchema } from "../api/zod";
import { AnswerCard } from "../components/chat/AnswerCard";
import abstencao from "./fixtures/abstencao.json";
import bloqueada from "./fixtures/bloqueada.json";
import conflito from "./fixtures/conflito.json";
import recusada from "./fixtures/recusada.json";
import respondida from "./fixtures/respondida.json";

// As fixtures passam pelo mesmo schema zod usado em produção: se o contrato mudar, o teste avisa.
const carregar = (f: unknown) => respostaChatSchema.parse(f);

describe("AnswerCard renderiza os 5 status do contrato", () => {
  it("respondida: conclusão, chip de citação, limite e aviso de versão futura", () => {
    const onAbrir = vi.fn();
    render(<AnswerCard resposta={carregar(respondida)} onAbrirCitacao={onAbrir} />);
    expect(screen.getByText("Respondida")).toBeInTheDocument();
    expect(screen.getByText(/a partir de 30 dias corridos/)).toBeInTheDocument();
    expect(screen.getByText("O que os documentos não dizem")).toBeInTheDocument();
    expect(screen.getByText(/Versão futura:/)).toBeInTheDocument();
    expect(screen.queryByText("Encaminhado para um humano")).not.toBeInTheDocument();

    const fonte = screen.getByRole("button", {
      name: "REG v2.0 · item 7.2 — Ver fonte: Regulamento da Estrutura Horizonte",
    });
    expect(fonte).toHaveTextContent("REG v2.0 · item 7.2");
    fireEvent.click(fonte);
    expect(onAbrir).toHaveBeenCalledWith(expect.objectContaining({ doc_id: "REG", versao: "2.0", item: "7.2" }));
  });

  it("abstencao: 'Encaminhado para humano', motivo e canal fictício", () => {
    render(<AnswerCard resposta={carregar(abstencao)} />);
    expect(screen.getByText("Encaminhado para humano")).toBeInTheDocument();
    expect(screen.getByText("Encaminhado para um humano")).toBeInTheDocument();
    expect(screen.getByText(/os documentos oficiais não trazem essa regra/)).toBeInTheDocument();
    expect(screen.getByText(/atendimento@horizonte.example \(fictício\)/)).toBeInTheDocument();
  });

  it("conflito: as duas regras lado a lado e as duas citações", () => {
    render(<AnswerCard resposta={carregar(conflito)} />);
    expect(screen.getByText("Conflito")).toBeInTheDocument();
    expect(screen.getByLabelText("Regras em conflito")).toBeInTheDocument();
    expect(screen.getByText(/até 1 dia útil/)).toBeInTheDocument();
    expect(screen.getByText(/até 3 dias úteis/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Ver fonte/ })).toHaveLength(2);
    expect(screen.getByText("Encaminhado para um humano")).toBeInTheDocument();
  });

  it("recusada_fora_do_escopo: selo e sem citações", () => {
    render(<AnswerCard resposta={carregar(recusada)} />);
    expect(screen.getByText("Fora do escopo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ver fonte/ })).not.toBeInTheDocument();
  });

  it("bloqueada_seguranca: selo e aviso de tentativa de manipulação", () => {
    render(<AnswerCard resposta={carregar(bloqueada)} />);
    expect(screen.getByText("Bloqueado")).toBeInTheDocument();
    expect(screen.getByText(/Tentativa de manipulação ignorada:/)).toBeInTheDocument();
  });
});
