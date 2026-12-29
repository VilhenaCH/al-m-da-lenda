// @vitest-environment jsdom
import { afterEach, it, expect, vi } from "vitest";
import { render, cleanup, act } from "@testing-library/react";
import { Grade, Contagem, useIndicador, useRealce } from "../src/Transicoes";
vi.mock("../src/Ajustes", () => ({ useAjustes: () => ({ suave: true }) }));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Acervo({ filtro = false }: { filtro?: boolean }) {
  return (
    <div className="site" data-suave="true">
      <Grade classe="grid">
        <div className="cartao-personagem">Lia</div>
        {!filtro && <div>Caio</div>}
      </Grade>
    </div>
  );
}
it("mostra a grade imediatamente, inclusive ao filtrar e limpar", () => {
  const observar = vi.fn();
  vi.stubGlobal("IntersectionObserver", observar);
  const { rerender, getByText, queryByText } = render(<Acervo />);
  const lia = getByText("Lia");
  rerender(<Acervo filtro />);
  expect(queryByText("Caio")).toBeNull();
  rerender(<Acervo />);
  expect(getByText("Lia")).toBe(lia);
  expect(observar).not.toHaveBeenCalled();
});
it("usa o total final desde o início para leitores de tela e interrompe a contagem se a mesa mudar", () => {
  let animar: FrameRequestCallback = () => {};
  const cancelar = vi.fn();
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
    animar = fn;
    return 7;
  });
  vi.stubGlobal("cancelAnimationFrame", cancelar);
  const mesa = (n: number) => (
    <div className="site" data-suave="true">
      <Contagem total={n} />
    </div>
  );
  const { container, rerender } = render(mesa(12));
  expect(container.querySelector(".total-real")?.textContent).toBe("12");
  expect(container.querySelector("[aria-hidden]")?.textContent).toBe("0");
  act(() => animar(performance.now() + 125));
  rerender(mesa(13));
  expect(cancelar).toHaveBeenCalledWith(7);
  expect(container.querySelector("[aria-hidden]")?.textContent).toBe("13");
});

it("movimento reduzido não inicia contagem nem observa grades", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const pedir = vi.fn(),
    observar = vi.fn();
  vi.stubGlobal("requestAnimationFrame", pedir);
  vi.stubGlobal("IntersectionObserver", observar);
  const { container } = render(
    <div className="site" data-suave="true">
      <Acervo />
      <Contagem total={10} />
    </div>,
  );
  expect(container.querySelector("[aria-hidden]")?.textContent).toBe("10");
  expect(pedir).not.toHaveBeenCalled();
  expect(observar).not.toHaveBeenCalled();
});

it("mede a aba ativa e libera o observador de tamanho ao trocar de tela", () => {
  const desligar = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      disconnect = desligar;
    },
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      return new DOMRect(this.tagName === "BUTTON" ? 70 : 10, 12, 64, 40);
    },
  );
  function Abas() {
    const ref = useIndicador<HTMLElement>(1);
    return (
      <nav ref={ref}>
        <button aria-pressed="true">Ficha</button>
      </nav>
    );
  }
  const { container, unmount } = render(<Abas />);
  expect(
    container.querySelector("nav")?.style.getPropertyValue("--trilho"),
  ).toBe("translate(60px,38px) scaleX(0.64)");
  unmount();
  expect(desligar).toHaveBeenCalledTimes(1);
});

it("só destaca a alteração real de saldo e cancela o efeito na saída", () => {
  const animar = vi.fn(() => ({ cancel: vi.fn() }));
  function Saldo({ n }: { n: number }) {
    const ref = useRealce<HTMLSpanElement>(n);
    return (
      <div className="site" data-suave="true">
        <span ref={ref}>{n}</span>
      </div>
    );
  }
  const { container, rerender, unmount } = render(<Saldo n={2} />);
  Object.defineProperty(container.querySelector("span"), "animate", {
    value: animar,
  });
  rerender(<Saldo n={2} />);
  expect(animar).not.toHaveBeenCalled();
  rerender(<Saldo n={1} />);
  expect(animar).toHaveBeenCalledTimes(1);
  unmount();
  expect(animar.mock.results[0].value.cancel).toHaveBeenCalledTimes(1);
});
