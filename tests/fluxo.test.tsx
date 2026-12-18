// @vitest-environment jsdom
import { segurar } from "./segurar";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { nova, type Ficha } from "../src/regras/ficha";
import { App } from "../src/App";
const conta = {
  observar: (fn: (uid: string) => void) => {
    fn("dono");
    return () => {};
  },
  entrar: vi.fn(),
  sair: vi.fn(),
  ler: vi.fn(async () => []),
  gravar: vi.fn(async () => {}),
};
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
it("pesquisa sem acentos e permite confirmar os dois treinos fixos", async () => {
  render(<App nuvem={conta} />);
  await screen.findByLabelText("Buscar origem");
  fireEvent.change(screen.getByLabelText("Buscar origem"), {
    target: { value: "conspiracao" },
  });
  expect(botao(/Teórico/)).toBeTruthy();
  clicar(/Limpar busca/);
  clicar(/Trambiqueiro/);
  clicar(/Confirmar origem/);
  expect((botao(/Continuar/) as HTMLButtonElement).disabled).toBe(false);
});
it("finaliza uma ficha, resolve uma falha, verifica recursos e separa o histórico pessoal das campanhas", async () => {
  render(<App nuvem={conta} />);
  await screen.findByLabelText("Buscar origem");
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
  expect(await screen.findByText(/Falha · 2/)).toBeTruthy();
  clicar(/Fechar rolagem/);
  expect(screen.getByText(/DT 9 · Falha/)).toBeTruthy();
  clicar(/^Campanhas$/);
  expect(screen.queryByText(/DT 9 · Falha/)).toBeNull();
  expect(screen.queryByText(/Histórico da mesa/)).toBeNull();
  clicar(/^Sobreviventes$/);
  expect(botao(/24\/24 PV/)).toBeTruthy();
}, 15000);
it("exige autenticação antes de exibir as fichas e explica o bloqueio do popup", async () => {
  const entrar = vi.fn().mockRejectedValue({ code: "auth/popup-blocked" });
  render(
    <App
      nuvem={{
        ...conta,
        entrar,
        observar: (fn) => {
          fn("");
          return () => {};
        },
      }}
    />,
  );
  expect(screen.queryByLabelText("Buscar origem")).toBeNull();
  expect(screen.queryByRole("button", { name: "Ajustes" })).toBeNull();
  clicar(/Entrar com Google/);
  expect((await screen.findByRole("alert")).textContent).toMatch(
    /Permita a janela/,
  );
});
it("envia a última edição do rascunho à conta conectada", async () => {
  const gravar = vi.fn(async () => {});
  render(<App nuvem={{ ...conta, gravar }} />);
  await screen.findByLabelText("Buscar origem");
  clicar(/Trambiqueiro/);
  clicar(/Confirmar origem/);
  clicar(/Menu da conta/);
  await screen.findByText("Na nuvem", {}, { timeout: 2500 });
  expect(gravar).toHaveBeenCalledWith(
    "dono",
    expect.objectContaining({ origem: "Trambiqueiro", escolha: "Crime" }),
  );
});
it("pausa e retoma a paisagem sem perder a criação em andamento", async () => {
  const { container } = render(<App nuvem={conta} />);
  const busca = await screen.findByLabelText("Buscar origem");
  fireEvent.change(busca, { target: { value: "nerdola" } });
  expect(container.querySelector("header .corvo")).toBeTruthy();
  clicar(/^Ajustes$/);
  expect(screen.queryByText(/Quem vê/)).toBeNull();
  clicar(/^Reduzido$/);
  expect(container.querySelector(".hero.pausada")).toBeTruthy();
  clicar(/^Completo$/);
  clicar(/^Concluir$/);
  expect(container.querySelector(".hero.pausada")).toBeNull();
  expect(screen.getByDisplayValue("nerdola")).toBe(busca);
});
it("destaca traços no cartão e confirma a exclusão só da ficha escolhida", async () => {
  const x: Ficha = {
    ...nova(),
    nome: "Rui",
    origem: "Militar",
    pronta: true,
    tracos: ["Leal", "Atento"],
    adv: 3,
    pv: 12,
  };
  const excluirFicha = vi.fn(async () => {});
  render(
    <App nuvem={{ ...conta, ler: async () => [x, nova()], excluirFicha }} />,
  );
  await screen.findByText("Leal");
  expect(screen.queryByText(/3\/5 PA/)).toBeNull();
  clicar(/^Excluir Rui$/);
  clicar(/^Cancelar$/);
  expect(excluirFicha).not.toHaveBeenCalled();
  clicar(/^Excluir Rui$/);
  segurar(botao(/^Excluir definitivamente$/));
  await screen.findByText("Continuar criação");
  expect(excluirFicha).toHaveBeenCalledWith("dono", x.id);
  expect(screen.queryByText("Rui")).toBeNull();
  expect(screen.getByText("Sem nome")).toBeTruthy();
});
