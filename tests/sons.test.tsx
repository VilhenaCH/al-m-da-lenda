// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { Sons, sintetizar } from "../src/sons";
import { PreferenciasDoSite, lerAjustes } from "../src/Ajustes";
import { Engrenagem } from "../src/Menu";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("sintetiza oito efeitos finitos com finais suaves sem consumir o sorteio do jogo", () => {
  const rng = vi.spyOn(Math, "random");
  const efeitos = [
    "dados",
    "explosao",
    "sucesso",
    "falha",
    "critico",
    "pv",
    "pa",
    "aba",
  ] as const;
  for (const e of efeitos) {
    const dados = sintetizar(e);
    expect(dados.every((v) => Number.isFinite(v) && Math.abs(v) < 1)).toBe(
      true,
    );
    expect(dados.some((v) => Math.abs(v) > 0.05)).toBe(true);
    expect(dados.at(-1)).toBeCloseTo(0);
  }
  expect(rng).not.toHaveBeenCalled();
});

it("mantém volume e estado por conta mesmo com movimento reduzido", () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  render(
    <PreferenciasDoSite uid="a">
      <Engrenagem />
    </PreferenciasDoSite>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Ajustes" }));
  fireEvent.click(screen.getByRole("button", { name: "Reduzido" }));
  const barra = screen.getByRole("slider");
  fireEvent.change(barra, { target: { value: "26" } });
  const on = screen.getByRole("switch", { name: "Efeitos sonoros" });
  fireEvent.click(on);
  expect(lerAjustes("a")).toMatchObject({
    volume: 26,
    sons: false,
    modo: "reduzido",
  });
  expect(lerAjustes("b")).toMatchObject({ volume: 45, sons: true });
  expect(
    screen.getByRole("button", { name: "Testar" }).hasAttribute("disabled"),
  ).toBe(true);
  fireEvent.click(on);
  expect(lerAjustes("a")).toMatchObject({ volume: 26, sons: true });
});

it("reutiliza os sons e interrompe até as notas agendadas ao silenciar", () => {
  const start = vi.fn(),
    stop = vi.fn(),
    close = vi.fn(async () => {}),
    createBuffer = vi.fn(() => ({
      getChannelData: () => new Float32Array(24000),
    }));
  const ganho = { gain: { value: 0 }, connect: vi.fn() };
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal(
    "AudioContext",
    class {
      state = "running";
      currentTime = 1;
      createGain = () => ganho;
      createBuffer = createBuffer;
      createBufferSource = () => ({ connect: vi.fn(), start, stop });
      close = close;
    },
  );
  const som = new Sons(45);
  som.gesto("dados");
  som.tocar("dados", 0.39);
  expect(start).toHaveBeenCalledTimes(2);
  expect(start.mock.calls[0][0]).toBe(1);
  expect(start.mock.calls[1][0]).toBeCloseTo(1.39, 6);
  expect(ganho.gain.value).toBe(0.45);
  expect(createBuffer).toHaveBeenCalledTimes(1);
  som.ajustar(0);
  expect(stop).toHaveBeenCalledTimes(2);
  som.gesto("dados");
  expect(start).toHaveBeenCalledTimes(2);
  som.fechar();
  expect(close).toHaveBeenCalledTimes(1);
});
it("mantém o jogo utilizável quando o navegador bloqueia o áudio", () => {
  vi.stubGlobal(
    "AudioContext",
    class {
      constructor() {
        throw Error("bloqueado");
      }
    },
  );
  const som = new Sons(45);
  expect(som.ativar()).toBe(false);
  expect(() => som.gesto("dados")).not.toThrow();
  localStorage.setItem("adl/ajustes/a", JSON.stringify({ volume: 150 }));
  expect(lerAjustes("a").volume).toBe(45);
});
