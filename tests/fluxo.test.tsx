// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { App } from "../src/App";
beforeAll(() => {
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const botao = (name: RegExp) => screen.getByRole("button", { name });
const clicar = (name: RegExp) => fireEvent.click(botao(name));
it("pesquisa sem acentos e permite confirmar os dois treinos fixos", () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Buscar origem"), {
    target: { value: "conspiracao" },
  });
  expect(botao(/Teórico/)).toBeTruthy();
  clicar(/Limpar busca/);
  clicar(/Trambiqueiro/);
  clicar(/Confirmar origem/);
  expect((botao(/Continuar/) as HTMLButtonElement).disabled).toBe(false);
});
it("finaliza uma ficha, resolve uma falha, verifica recursos e histórico do mestre", () => {
  render(<App />);
  clicar(/Nerdola/);
  clicar(/Investigação d6/);
  clicar(/Confirmar origem/);
  clicar(/Continuar/);
  for (const t of [
    /Corpo d12/,
    /Garra d10/,
    /Mente d8/,
    /Carisma d6/,
    /Conflito d4/,
  ])
    clicar(t);
  clicar(/Continuar/);
  for (const t of [/^Amparo/, /^Condução/, /^Luta/, /^Medicina/]) clicar(t);
  clicar(/Continuar/);
  for (const t of [/Atento/, /Generoso/, /Teimoso/, /Audacioso/]) clicar(t);
  clicar(/Continuar/);
  fireEvent.change(screen.getByLabelText(/Nome do sobrevivente/), {
    target: { value: "Lia" },
  });
  clicar(/Continuar/);
  clicar(/Finalizar/);
  expect(screen.getByText("Lia")).toBeTruthy();
  clicar(/^Investigação/);
  vi.spyOn(Math, "random").mockReturnValue(0);
  clicar(/Rolar d8/);
  expect(screen.getByText(/Falha · 2/)).toBeTruthy();
  clicar(/Confirmar resultado/);
  expect(screen.getByText(/DT 9 · Falha/)).toBeTruthy();
  clicar(/Mestre/);
  expect(botao(/24\/24 PV · 1\/5 PA/)).toBeTruthy();
  expect(screen.getByText(/DT 9 · Falha/)).toBeTruthy();
}, 15000);
