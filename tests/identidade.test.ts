import { it, expect } from "vitest";
import { nova, etapas } from "../src/regras/ficha";
import {
  tracos,
  traumas,
  grau,
  perder,
  novaCena,
  marcas,
} from "../src/regras/identidade";
const f = {
  ...nova(),
  tracos: ["Atento", "Perspicaz", "Teimoso", "Generoso"],
  graus: [1, 1, 1, 1],
};
it("entrega o catálogo do playtest sem duplicatas", () => {
  expect(new Set(tracos.map((t) => t.nome)).size).toBe(19);
  expect(tracos.filter((t) => !t.proposta).map((t) => t.nome)).toEqual([
    "Perspicaz",
  ]);
  expect(new Set(traumas.map((t) => t.nome)).size).toBe(72);
});
it("exige dois aumentos e um trauma somente com cinco", () => {
  expect(etapas(f)[3]).toBe(false);
  for (const graus of [
    [3, 1, 1, 1],
    [2, 1, 1, 2],
  ])
    expect(etapas({ ...f, graus })[3]).toBe(true);
  for (const graus of [
    [4, 1, 1, 1],
    [2, 2, 2, 1],
    [3, 1, 1, 0],
  ])
    expect(etapas({ ...f, graus })[3]).toBe(false);
  const quinto = {
    ...f,
    tracos: [...f.tracos, "Agressivo"],
    graus: [2, 2, 1, 1, 1],
  };
  expect(etapas(quinto)[3]).toBe(false);
  expect(
    etapas({
      ...quinto,
      marcas: [{ nome: "Medo do fogo", perdida: false }],
    })[3],
  ).toBe(true);
  expect(
    etapas({
      ...quinto,
      tracos: [...f.tracos, "Atento"],
      marcas: [{ nome: "Medo do fogo", perdida: false }],
    })[3],
  ).toBe(false);
});
it("preserva índices de homônimos, legado e efeitos persistentes ao mudar de cena", () => {
  const a = {
    ...f,
    tracos: ["Leal", "Leal"],
    graus: [1, 3],
    usosTracos: [1, 2],
    traumas: "Escuro",
    pavor: 8,
  };
  const b = { ...a, ...perder(a, 0, "Medo do fogo") };
  expect(grau(b, 0)).toBe(3);
  expect(b.usosTracos).toEqual([2]);
  expect(marcas(b).map((m) => m.nome)).toEqual(["Escuro", "Medo do fogo"]);
  const c = { ...b, ...novaCena(b) };
  expect(c.pavor).toBe(8);
  expect(c.usosTracos[0] ?? 0).toBe(0);
  expect(c.perdidos).toEqual(["Leal"]);
});
it("conclui o rascunho antigo com homônimos sem liberá-los em novas fichas", () => {
  const a = {
    ...f,
    tracos: ["Leal", "Leal", "Atento", "Generoso"],
    graus: [1, 3, 1, 1],
    catalogoInicial: undefined,
  };
  expect(etapas(a)[3]).toBe(true);
  expect(etapas({ ...a, catalogoInicial: true })[3]).toBe(false);
});

import { reconciliarTraumas } from "../src/regras/identidade";
it("corrige trauma ativo duplicado sem apagar perdido, legado ou trocar a superação", () => {
  const m = { nome: "Medo do escuro", perdida: false };
  const raro = { nome: "Antigo", perdida: false };
  const pronta = {
    ...f,
    marcas: [m, { ...m }, raro, { ...m, perdida: true }, raro],
    superados: [1, 2],
  };
  const v = reconciliarTraumas(pronta);
  expect(v.marcas).toEqual([m, raro, { ...m, perdida: true }, raro]);
  expect(v.superados).toEqual([0, 1]);
  expect(reconciliarTraumas(v)).toBe(v);
  expect(() => perder(v, 0, m.nome)).toThrow();
});
