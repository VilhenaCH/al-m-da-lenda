import { it, expect } from "vitest";
import { nova, type Ficha } from "../src/regras/ficha";
import { jogar, gastar, type Pedido } from "../src/regras/jogada";
import { avancarPavor } from "../src/regras/identidade";
import { lerRolagem } from "../src/regras/historico";
const f: Ficha = {
  ...nova(),
  pronta: true,
  pavor: 6,
  adv: 2,
  dados: { Garra: 8, Corpo: 6 },
  livres: ["Sangue-frio"],
  tracos: ["Perspicaz"],
  graus: [2],
  marcas: [{ nome: "Medo do fogo", perdida: false }],
};
const perigo: Pedido = { tipo: "perigo", dt: 9 };
const serie =
  (...ns: number[]) =>
  () =>
    ns.shift()!;
it.each([
  [4, 7, false],
  [3, 10, true],
  [1, 10, true],
])("aplica Pavor %i aos totais de 7 e 3", (p, base, ok) => {
  const j = jogar(f, perigo, "eu", serie(7, 3, p));
  expect(j.r?.base).toBe(base);
  expect(j.sucesso).toBe(ok);
  expect(j.patch.pavor).toBe(p === 1 ? 0 : undefined);
  expect(lerRolagem(j.texto).dados.find((d) => d.nome === "Pavor")?.soma).toBe(
    p,
  );
  if (p === 4) expect(j.texto).toContain("anulad");
});
it("aplica Pavor depois das explosões, cancela crítico e não explode no 20", () => {
  const j = jogar(
    { ...f, pavor: 20 },
    { tipo: "resistencia", dt: 25 },
    "eu",
    serie(8, 3, 4, 10),
  );
  expect(j.r?.base).toBe(11);
  expect(j.r?.critico).toBe(false);
  expect(j.sucesso).toBe(false);
  expect(avancarPavor({ ...f, pavor: 20 }).pavor).toBe(20);
  expect(avancarPavor(f).pavor).toBe(8);
});
it("falha total não aceita PA ou bônus e não revela estado cego", () => {
  const j = jogar(
    f,
    {
      tipo: "teste",
      config: {
        atributo: "Garra",
        habilidade: "Sangue-frio",
        dt: 7,
        social: false,
        bazinga: "",
        bonus: 10,
        itens: [],
      },
    },
    "eu",
    serie(1, 2, 6),
  );
  expect(j.sucesso).toBe(false);
  expect(() => gastar(j, { ...f, ...j.patch })).toThrow();
  expect(
    jogar(f, perigo, "mestre", serie(7, 3, 1)).patch.pavor,
  ).toBeUndefined();
});
it("ajusta com o mesmo dado e não reabre a cena anterior", () => {
  const j = jogar(f, perigo, "eu", serie(7, 3, 5));
  const a = { ...f, ...j.patch };
  expect(
    gastar(j, a, () => {
      throw Error();
    }).r,
  ).toBe(j.r);
  expect(() => gastar(j, { ...a, cena: 1 })).toThrow();
});
it("Garra pura supera sem Pavor e sem remover o trauma", () => {
  const j = jogar(
    f,
    { tipo: "superar", indice: 0, nome: "Medo do fogo" },
    "eu",
    serie(8, 1),
  );
  expect(j.sucesso).toBe(true);
  expect(j.patch.superados).toEqual([0]);
  expect(j.patch.pavor).toBeUndefined();
  expect(j.texto).not.toContain("Sangue-frio");
  expect(
    jogar(
      f,
      { tipo: "superar", indice: 0, nome: "Medo do fogo" },
      "mestre",
      serie(8, 1),
    ).patch.superados,
  ).toBeUndefined();
});
it("traço separado respeita grau, saldo e identidade", () => {
  const p: Pedido = { tipo: "traco", indice: 0, nome: "Perspicaz" };
  const j = jogar(f, p, "eu", serie(6));
  expect(j.isolado?.total).toBe(6);
  expect(j.isolado?.faces).toHaveLength(1);
  expect(j.patch.usosTracos).toEqual([1]);
  expect(() => jogar({ ...f, usosTracos: [2] }, p, "eu")).toThrow();
  expect(() => jogar({ ...f, tracos: ["Atento"] }, p, "eu")).toThrow();
});
it("atributo sem DT não dá PA quando anulado", () => {
  const j = jogar(
    f,
    { tipo: "atributo", atributo: "Garra" },
    "eu",
    serie(2, 4),
  );
  expect(j.resultado).toContain("Total 0");
  expect(j.patch.adv).toBeUndefined();
});
