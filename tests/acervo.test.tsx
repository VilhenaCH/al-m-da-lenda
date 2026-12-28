// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { nova, carga, type Ficha } from "../src/regras/ficha";
import {
  catalogo,
  categoria,
  categorias,
  impedimento,
  usados,
  escolherBolso,
} from "../src/regras/inventario";
import { definir } from "../src/regras/vantagens";
import { limiteItem } from "../src/regras/cena";
import { jogar, gastar } from "../src/regras/jogada";
import { padraoAtaque } from "../src/regras/combate";
import { Inventario } from "../src/Inventario";
afterEach(cleanup);
const f: Ficha = {
  ...nova(),
  pronta: true,
  dados: { Conflito: 8 },
  adv: 2,
  vantagens: ["Bolso de Emergência"],
  itens: ["Giz", "Lanterna", "Corda"].map((nome, i) => ({
    nome,
    local: "bolso",
    espacos: i === 2 ? 2 : 1,
  })),
};
it("cada modelo aparece em um grupo, com os dois kits de três usos", () => {
  expect(
    categorias.map((c) => catalogo.filter((x) => categoria(x) === c).length),
  ).toEqual([12, 7, 5, 3, 9, 2, 1, 1]);
  expect(limiteItem({ nome: "Kit de Medicina", espacos: 1 })).toBe(3);
});
it("combina busca e categoria no escudo e mantém o filtro ao voltar", () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  render(<Inventario f={f} alterar={vi.fn()} />);
  fireEvent.click(screen.getByText("Entregar item"));
  fireEvent.change(screen.getByLabelText("Categoria"), {
    target: { value: "Acessórios" },
  });
  fireEvent.change(screen.getByLabelText("Buscar item"), {
    target: { value: "camera" },
  });
  expect(screen.queryByText("Arco")).toBeNull();
  fireEvent.click(screen.getByText("Câmera portátil"));
  fireEvent.click(screen.getByRole("button", { name: /Catálogo/ }));
  expect((screen.getByLabelText("Categoria") as HTMLSelectElement).value).toBe(
    "Acessórios",
  );
  expect(screen.getByText("Câmera portátil")).toBeTruthy();
});
it("duas peças de um espaço no bolso e uma escolha por intervalo, sem perder itens ao trocar", () => {
  expect(() => escolherBolso(f, [0, 1], false)).toThrow();
  expect(() => escolherBolso(f, [0, 0], true)).toThrow();
  expect(() => escolherBolso(f, [0, 2], true)).toThrow();
  const a = { ...f, ...escolherBolso(f, [0, 1], true) };
  expect(usados(a.itens, "bolso")).toBe(2);
  expect(carga(a)).toBe(2);
  expect(() => escolherBolso(a, [0, 1], true)).toThrow();
  expect(usados([{ ...a.itens[0], local: "mochila" }], "mochila")).toBe(1);
  expect(impedimento(a, a.itens, f.itens[2])).toBe("");
  expect(() =>
    definir(
      { ...a, itens: [...a.itens, f.itens[2]] },
      0,
      "Família",
      false,
      false,
      true,
    ),
  ).toThrow();
  expect(
    definir(a, 0, "Família", false, false, true).itens?.some(
      (i) => i.emergencia,
    ),
  ).toBe(false);
});
it("Até Quebrar protege só a primeira quebra por arma, mesmo no ataque ajustado por PA", () => {
  const a: Ficha = {
    ...f,
    vantagens: ["Até Quebrar"],
    itens: [{ nome: "Marreta", espacos: 1, local: "equipado", desgaste: 4 }],
    dados: { Corpo: 8, Conflito: 6 },
  };
  const j = jogar(
    a,
    { tipo: "ataque", dt: 7, ataque: { ...padraoAtaque, indice: 0 }, bonus: 0 },
    "eu",
    () => 3,
  );
  const ajuste = gastar(j, { ...a, ...j.patch }, () => 1);
  expect(ajuste.patch.itens?.[0].desgaste).toBe(4);
  expect(ajuste.texto).toContain("Até Quebrar");
  const final = jogar(
    { ...a, ...ajuste.patch },
    { tipo: "uso", indice: 0 },
    "eu",
    () => 2,
  );
  expect(final.patch.itens?.[0].desgaste).toBe(0);
});
it("a mochila cheia não recebe um item isento nos bolsos", () => {
  const bolsa = { ...f, ...escolherBolso(f, [0, 1], true) };
  const mochila = {
    nome: "Mochila",
    capacidade: 8,
    local: "equipado" as const,
    espacos: 0,
  };
  expect(
    impedimento(
      bolsa,
      [mochila, { nome: "Caixa", local: "mochila", espacos: 8 }],
      { ...bolsa.itens[0], local: "mochila" },
    ),
  ).toMatch(/Sem espaço/);
});
