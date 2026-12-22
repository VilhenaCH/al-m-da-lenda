// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  render,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from "@testing-library/react";
import { Menu } from "../src/Menu";
import { Reservas } from "../src/Movimento";
import { mudanca, Abertura } from "../src/Cinematica";
import { inicioCena } from "../src/campanha";

const ajuste = vi.hoisted(() => ({ suave: true, cenario: true }));
vi.mock("../src/Ajustes", () => ({ useAjustes: () => ajuste }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  ajuste.suave = true;
});

const base = { id: "Lia", cena: inicioCena, perdas: 0, pavor: 0 };
it("habilitar Pavor sem atingir a ficha não dá sinal ao jogador", () => {
  expect(
    mudanca(base, { ...base, cena: { ...inicioCena, pavor: "ativo" } }),
  ).toBeUndefined();
  expect(mudanca(base, { ...base, pavor: 6 })).toBe("pavor");
  expect(mudanca({ ...base, pavor: 8 }, { ...base, pavor: 6 })).toBeUndefined();
  expect(mudanca(base, { ...base, id: "Caio", pavor: 8 })).toBeUndefined();
});
it("diferencia os eventos de cena, combate e perda efetiva", () => {
  expect(mudanca(base, base)).toBeUndefined();
  expect(mudanca(base, { ...base, cena: { ...inicioCena, numero: 2 } })).toBe(
    "cena",
  );
  expect(
    mudanca(base, { ...base, cena: { ...inicioCena, tipo: "Combate" } }),
  ).toBe("combate");
  expect(mudanca(base, { ...base, perdas: 1 })).toBe("perda");
});
it("devolve o foco no Escape e permite reabrir durante a saída", async () => {
  render(
    <Menu titulo="Público" icone="⋯">
      <button>Grupo</button>
    </Menu>,
  );
  const botao = screen.getByRole("button", { name: "Público" });
  fireEvent.click(botao);
  const opcao = screen.getByRole("button", { name: "Grupo" });
  opcao.focus();
  fireEvent.keyDown(opcao, { key: "Escape" });
  expect(document.activeElement).toBe(botao);
  expect(screen.queryByRole("group")).toBeNull();
  fireEvent.click(botao);
  expect(screen.getAllByRole("group")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Grupo" }));
  await waitFor(() =>
    expect(document.querySelector(".opcoes-menu")).toBeNull(),
  );
});
it("em modo reduzido a entrada não espera GSAP e o menu fecha imediatamente", () => {
  ajuste.suave = false;
  render(
    <Abertura pronta>
      <Menu titulo="Menu" icone="⋯">
        Conteúdo
      </Menu>
    </Abertura>,
  );
  expect(screen.getByRole("main").hasAttribute("data-abrindo")).toBe(false);
  const botao = screen.getByRole("button");
  fireEvent.click(botao);
  expect(screen.getByRole("group")).toBeTruthy();
  fireEvent.click(botao);
  expect(screen.queryByText("Conteúdo")).toBeNull();
});
it("recolher no celular preserva os marcadores e tira os controles da navegação", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const gaveta = (aberta: boolean) => (
    <Reservas aberta={aberta}>
      <button>1 PA</button>
    </Reservas>
  );
  const { rerender } = render(gaveta(true));
  const marcador = screen.getByRole("button");
  rerender(gaveta(false));
  expect(screen.queryByRole("button")).toBeNull();
  expect(marcador.closest("[inert]")).toBeTruthy();
  rerender(gaveta(true));
  expect(screen.getByRole("button")).toBe(marcador);
});

it("o login continua disponível se o módulo de animação atrasar", async () => {
  let liberar!: () => void;
  const contexto = vi.fn();
  const rede = new Promise<void>((resolve) => {
    liberar = resolve;
  });
  vi.doMock("gsap", async () => {
    await rede;
    return { gsap: { context: contexto } };
  });
  try {
    const { unmount } = render(
      <Abertura pronta>
        <button>Entrar</button>
      </Abertura>,
    );
    const pagina = screen.getByRole("main");
    expect(screen.getByRole("button").hasAttribute("disabled")).toBe(false);
    await waitFor(() =>
      expect(pagina.hasAttribute("data-abrindo")).toBe(false),
    );
    unmount();
    liberar();
    await import("gsap");
    expect(contexto).not.toHaveBeenCalled();
  } finally {
    liberar();
    vi.doUnmock("gsap");
  }
});

it("evita uma segunda abertura quando a verificação da conta já exibiu a página", async () => {
  const { rerender } = render(<Abertura pronta={false}>Conectando</Abertura>);
  const pagina = screen.getByRole("main");
  await waitFor(() => expect(pagina.hasAttribute("data-abrindo")).toBe(false));
  rerender(<Abertura pronta>Entrar</Abertura>);
  expect(pagina.hasAttribute("data-abrindo")).toBe(false);
});
