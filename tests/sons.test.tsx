// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { Sons } from "../src/sons";
import { PreferenciasDoSite, lerAjustes } from "../src/Ajustes";
import { Engrenagem } from "../src/Menu";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("mantém o volume anterior e começa com PV e PA silenciosos", () => {
  localStorage.setItem(
    "adl/ajustes/a",
    JSON.stringify({ sons: true, volume: 33 }),
  );
  expect(lerAjustes("a")).toMatchObject({
    volume: 33,
    somDados: true,
    somPontos: false,
    somResultado: true,
    somExplosao: true,
  });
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
  fireEvent.click(screen.getByRole("switch", { name: "Resultados" }));
  fireEvent.click(screen.getByRole("switch", { name: "PV e PA" }));
  expect(lerAjustes("a")).toMatchObject({
    somResultado: false,
    somPontos: true,
    somDados: true,
  });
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

it("decodifica uma vez, alterna gravações, respeita categorias e cancela efeitos pendentes", async () => {
  const start = vi.fn(),
    stop = vi.fn(),
    close = vi.fn(async () => {}),
    decode = vi.fn(async () => ({}));
  const ganho = { gain: { value: 0 }, connect: vi.fn() };
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(10),
    })),
  );
  vi.stubGlobal(
    "AudioContext",
    class {
      state = "running";
      currentTime = 1;
      createGain = () => ganho;
      decodeAudioData = decode;
      createBufferSource = () => ({ connect: vi.fn(), start, stop });
      close = close;
    },
  );
  const som = new Sons(45, lerAjustes("a"));
  const sorteio = vi.spyOn(Math, "random");
  som.gesto("dados");
  som.tocar("pv");
  som.tocar("pa");
  const cancelar = som.tocar("falha", 0.25);
  cancelar?.();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(start).toHaveBeenCalledTimes(1);
  expect(start.mock.calls[0]).toEqual([1, 0, 0.67]);
  som.tocar("dados", 0.39);
  // Depois da primeira decodificação o agendamento já ocorre no gesto.
  expect(start.mock.calls[1][0]).toBeCloseTo(1.39, 6);
  expect(start.mock.calls[1][1]).toBe(0.81);
  expect(decode).toHaveBeenCalledTimes(1);
  expect(sorteio).not.toHaveBeenCalled();
  expect(ganho.gain.value).toBe(0.45);
  som.ajustar(45, { ...lerAjustes("a"), somDados: false });
  som.tocar("dados");
  som.tocar("sucesso");
  expect(start).toHaveBeenCalledTimes(3);
  expect(start.mock.calls[2][1]).toBe(3.24);
  som.ajustar(0);
  expect(stop).toHaveBeenCalledTimes(3);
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
