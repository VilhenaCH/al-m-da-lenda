// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  PreferenciasDoSite,
  lerAjustes,
  movimento,
  publicoInicial,
} from "../src/Ajustes";
import { Poder, PoderCriacao } from "../src/Origem";
import { origens } from "../src/regras/catalogo";
import { duracaoDado, passoExplosao, progressoDado } from "../src/Bandeja";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

it("respeita o sistema em automático e preserva escolhas individuais", () => {
  const p = { ...lerAjustes("a"), pontos: false };
  const parado = { cenario: false, pontos: false, dados: false };
  const ligado = { cenario: true, pontos: false, dados: true };
  expect(movimento(p, true)).toEqual(parado);
  expect(movimento(p, false)).toEqual(ligado);
  expect(movimento({ ...p, modo: "completo" }, true)).toEqual(ligado);
  expect(movimento({ ...p, modo: "reduzido" }, false)).toEqual(parado);
});
it("migra a preferência antiga de dados e separa as contas", () => {
  localStorage.setItem("dados3d/a", "não");
  expect(lerAjustes("a").dados).toBe(false);
  localStorage.setItem(
    "adl/ajustes/a",
    JSON.stringify({ dados: true, rapida: true, publico: "mestre" }),
  );
  expect(lerAjustes("a")).toMatchObject({
    dados: true,
    rapida: true,
    publico: "mestre",
  });
  expect(lerAjustes("b")).toMatchObject({ rapida: false, publico: "auto" });
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw Error("bloqueado");
  });
  expect(lerAjustes("a").publico).toBe("auto");
});
it("protege rolagens privadas e fichas sem mesa", () => {
  expect(publicoInicial("grupo", true, true)).toBe("dupla");
  expect(publicoInicial("auto", true, false)).toBe("grupo");
  expect(publicoInicial("mestre", false, true)).toBe("eu");
});
it("mostra a regra integral das 15 origens na ficha e reserva a narrativa à criação", () => {
  const { container, rerender } = render(<></>);
  const limpar = (s: string) => s.replace(/[\s*|-]/g, "");
  for (const o of origens) {
    rerender(<Poder o={o} />);
    const painel = container.querySelector("details")!;
    expect(painel.open).toBe(false);
    fireEvent.click(painel.querySelector("summary")!);
    expect(painel.open).toBe(true);
    const texto = limpar(painel.querySelector(".livro")!.textContent!);
    expect(texto).toContain(limpar(o.power + o.effect));
    expect(texto).not.toContain(limpar(o.abertura));
    rerender(<PoderCriacao o={o} />);
    expect(limpar(container.querySelector(".abertura")!.textContent!)).toBe(
      limpar(o.abertura),
    );
    expect(limpar(container.textContent!)).toContain(limpar(o.effect));
  }
});
it("mantém as 15 aberturas, regras, resumos e a tabela do Repórter", () => {
  expect(origens).toHaveLength(15);
  for (const o of origens) {
    expect(o.abertura.trim()).toBeTruthy();
    expect(o.effect.length).toBeGreaterThan(o.resumo.length);
  }
  render(<Poder o={origens.find((o) => o.name === "Repórter")!} />);
  fireEvent.click(document.querySelector("summary")!);
  expect(screen.getAllByRole("row").length).toBeGreaterThan(2);
});
it("sobrepõe a entrada do próximo dado à acomodação do anterior até o d20", () => {
  expect(passoExplosao).toBeLessThan(duracaoDado);
  for (let i = 1; i <= 5; i++) {
    const t = i * passoExplosao;
    expect(progressoDado(t - 1, i)).toBe(0);
    expect(progressoDado(t + 16, i)).toBeGreaterThan(0);
    expect(progressoDado(t + 16, i - 1)).toBeLessThan(1);
    expect(progressoDado(t + duracaoDado, i)).toBe(1);
  }
});

it.each([
  ["auto", true, false],
  ["auto", false, true],
  ["reduzido", false, false],
  ["completo", true, true],
] as const)(
  "movimento %s, redução solicitada %s, interface ativa %s",
  (modo, reduzir, esperado) => {
    try {
      vi.stubGlobal("matchMedia", () => ({ matches: reduzir }));
      localStorage.setItem("adl/ajustes/visitante", JSON.stringify({ modo }));
      const { container } = render(
        <PreferenciasDoSite uid="">
          <span />
        </PreferenciasDoSite>,
      );
      expect(container.querySelector(".site")?.getAttribute("data-suave")).toBe(
        String(esperado),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  },
);
