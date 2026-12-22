import { expect, it } from "vitest";
import { nova } from "../src/regras/ficha";
import { emCena, alterarUsos, ajusteItem } from "../src/regras/cena";
import { jogar } from "../src/regras/jogada";
import type { Campanha } from "../src/campanha";
const c: Campanha = {
  id: "mesa",
  mestre: "gm",
  nome: "C",
  membros: ["gm", "eu"],
  bloqueados: [],
  circulo: 1,
};
const f = {
  ...nova(),
  mesa: c.id,
  dados: { Garra: 8 },
  tracos: ["Atento"],
  usosTracos: [1],
  graus: [2],
  socialFalhou: true,
  superados: [0],
  pavor: 6,
};
const ativa = {
  ...c,
  cena: { numero: 1, tipo: "Livre" as const, pavor: "um" },
};
it("preserva saldos legados sem ativar Pavor até a seleção", () => {
  expect(emCena(f, c).usosTracos).toEqual([1]);
  expect(emCena(f, ativa).pavor).toBe(0);
  const marcado = { ...f, pavorAtivo: "um", cenaVinculo: "mesa/1" };
  const a = emCena(marcado, ativa);
  expect(a.pavor).toBe(6);
  expect(
    jogar(a, { tipo: "atributo", atributo: "Garra" }, "eu", () => 2).pavor?.d,
  ).toBe(6);
  expect(
    emCena(a, { ...ativa, cena: { ...ativa.cena, tipo: "Combate" } })
      .usosTracos,
  ).toEqual([1]);
  for (const pavor of ["", "outra"])
    expect(emCena(a, { ...ativa, cena: { ...ativa.cena, pavor } }).pavor).toBe(
      0,
    );
  expect(emCena({ ...a, mesa: "b" }, { ...ativa, id: "b" }).pavor).toBe(0);
});
it("renova quem chega depois sem apagar graus nem mudar a ficha de origem", () => {
  const b = emCena(f, {
    ...ativa,
    cena: { numero: 2, tipo: "Furtividade", pavor: "" },
  });
  expect(b.socialFalhou).toBe(false);
  expect(b.superados).toEqual([]);
  expect(b.usosTracos).toEqual([]);
  expect(b.graus).toEqual([2]);
  expect(f.usosTracos).toEqual([1]);
  expect(
    emCena(
      { ...b, usosTracos: [1] },
      { ...ativa, cena: { numero: 2, tipo: "Combate", pavor: "" } },
    ).usosTracos,
  ).toEqual([1]);
});
it("respeita os limites de usos e não aumenta a munição sem espaço", () => {
  expect(alterarUsos(f, 0, 1)).toEqual({ usosTracos: [2] });
  expect(alterarUsos(f, 0, -1)).toEqual({ usosTracos: [0] });
  expect(() => alterarUsos({ ...f, usosTracos: [2] }, 0, 1)).toThrow();
  const muni = { nome: "Munição 1d10", local: "bolso" as const, espacos: 4 };
  expect(() => ajusteItem({ ...f, itens: [muni] }, 0, 1)).toThrow();
  expect(ajusteItem({ ...f, itens: [muni] }, 0, -1).itens[0].nome).toBe(
    "Munição 1d8",
  );
});
it("preserva o dado de uso de itens personalizados com nome de kit", () => {
  const item = {
    nome: "Kit de viagem",
    espacos: 1,
    local: "bolso" as const,
    dadoUso: 8,
  };
  expect(ajusteItem({ ...f, itens: [item] }, 0, -1).itens[0]).toEqual({
    ...item,
    dadoUso: 6,
  });
});
