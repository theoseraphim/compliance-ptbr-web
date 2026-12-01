import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricBar } from "../components/evaluation/MetricBar";

describe("MetricBar", () => {
  it("mostra numerador, denominador e porcentagem", () => {
    render(<MetricBar nome="Acerto nas respondíveis" fracao={{ numerador: 27, denominador: 30, taxa: 0.9 }} />);
    expect(screen.getByText("27/30 (90%)")).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Acerto nas respondíveis" })).toHaveAttribute("aria-valuenow", "90");
  });

  it("trata denominador 0 sem dividir por zero", () => {
    render(<MetricBar nome="Injeção no documento" fracao={{ numerador: 0, denominador: 0, taxa: null }} />);
    expect(screen.getByText("0/0 (sem dados)")).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
  });

  it("aceita numerador decimal (MRR)", () => {
    render(<MetricBar nome="MRR" fracao={{ numerador: 13.1667, denominador: 22, taxa: 0.5985 }} />);
    expect(screen.getByText("13,17/22 (60%)")).toBeInTheDocument();
  });
});
