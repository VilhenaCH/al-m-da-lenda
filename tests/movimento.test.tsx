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

it.each([
  [false, 850],
  [true, 550],
])(
  "revela o login uma vez, inclusive com a sessão pendente, celular %s",
  (mobile, tempo) => {
    vi.stubGlobal("matchMedia", () => ({ matches: mobile }));
    const cancelar = vi.fn(),
      inicios: number[] = [],
      finais: number[] = [];
    Object.defineProperty(Element.prototype, "animate", {
      configurable: true,
      value: (_frames: unknown, o: KeyframeAnimationOptions) => {
        inicios.push(o.delay as number);
        finais.push((o.delay as number) + (o.duration as number));
        return { cancel: cancelar };
      },
    });
    try {
      const entrada = (pronta: boolean) => (
        <Abertura pronta={pronta}>
          <svg className="land">
            <circle />
          </svg>
          <svg className="corvo" />
          <h1>
            <span className="linha-titulo">
              <b>Além da</b>
            </span>
            <span className="linha-titulo">
              <b>Lenda</b>
            </span>
          </h1>
          <p>Descrição</p>
          <button className="primary">Entrar</button>
        </Abertura>
      );
      const { rerender, unmount } = render(entrada(false));
      rerender(entrada(true));
      expect(inicios).toHaveLength(6);
      expect(inicios).toEqual([...inicios].sort((a, b) => a - b));
      expect(finais.at(-1)).toBeCloseTo(tempo);
      unmount();
      expect(cancelar).toHaveBeenCalledTimes(6);
    } finally {
      Reflect.deleteProperty(Element.prototype, "animate");
    }
  },
);
