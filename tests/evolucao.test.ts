import { it, expect } from "vitest";
import { nova, dado, maxPV, etapas, type Ficha } from "../src/regras/ficha";
import {
  vantagens,
  definir,
  vagas,
  chaveIntervalo,
} from "../src/regras/vantagens";
import { tiposCena } from "../src/campanha";
const f: Ficha = {
  ...nova(),
  pronta: true,
  nome: "Lia",
  dados: { Corpo: 8 },
  pv: 19,
  exposicao: 6,
};
it("exige uma e só uma Vantagem do catálogo ainda na prévia", () => {
  expect(vantagens).toHaveLength(16);
  expect(etapas({ ...f, pronta: false })[4]).toBe(false);
  expect(etapas({ ...f, pronta: false, vantagens: ["Família"] })[4]).toBe(true);
  expect(etapas({ ...f, pronta: false, vantagens: ["inexistente"] })[4]).toBe(
    false,
  );
  expect(
    etapas({ ...f, pronta: false, vantagens: ["Família", "Mãos Vazias"] })[4],
  ).toBe(false);
});
it("preserva a evolução antiga sem perder Exposição e sem dar uma troca extra", () => {
  const antiga = { ...f, evolucao: 3 };
  expect(vagas(antiga)).toEqual(["", "", ""]);
  const a = { ...antiga, ...definir(antiga, 0, "Família", true, false, false) };
  expect(a.evolucao).toBe(3);
  expect(a.exposicao).toBe(6);
  expect(() => definir(a, 0, "No Braço", false, false, true)).toThrow();
  expect(() => definir(a, 1, "Família", false, false, true)).toThrow();
  expect(() => definir(a, 3, "No Braço", false, false, true)).toThrow();
});
it("um avanço por Interlúdio, mesmo reabrindo e em fichas vinculadas", () => {
  expect(tiposCena).toContain("Interlúdio");
  const a = { ...f, vantagens: ["Família"], mesa: "x", cenaVinculo: "x/9" };
  expect(chaveIntervalo(a)).toEqual("x/9");
  expect(() => definir(a, 1, "No Braço", false, false, false)).toThrow();
  const b = { ...a, ...definir(a, 1, "No Braço", false, false, true) };
  expect(b.vantagens).toEqual(["Família", "No Braço"]);
  expect(() => definir(b, 1, "Corta Caminho", false, false, true)).toThrow();
  const c = definir(
    { ...b, cenaVinculo: "x/10" },
    1,
    "Corta Caminho",
    false,
    false,
    true,
  );
  expect(c.vantagens).toEqual(["Família", "Corta Caminho"]);
  expect(() =>
    definir(
      { ...b, vantagens: vantagens.slice(0, 6).map((v) => v.nome) },
      6,
      "No Braço",
      false,
      false,
      true,
    ),
  ).toThrow();
});
it("Treino Pesado recalcula o teto sem dar cura e respeita escolha do Marombeiro", () => {
  const a = { ...f, ...definir(f, 0, "Treino Pesado", false, false, false) };
  expect(dado(a, "Corpo")).toBe(10);
  expect(maxPV(a)).toBe(22);
  expect(a.pv).toBe(19);
  const maromba: Ficha = { ...a, origem: "Marombeiro" };
  expect(dado(maromba, "Corpo")).toBe(10);
  expect(dado({ ...maromba, somarTreino: true }, "Corpo")).toBe(12);
  expect(
    dado({ ...maromba, somarTreino: true, dados: { Corpo: 12 } }, "Corpo"),
  ).toBe(12);
  expect(definir({ ...a, pv: 22 }, 0, "No Braço", false, false, true).pv).toBe(
    20,
  );
});
it("Treino Pesado antes de Marombeiro também exige a decisão da mesa", () => {
  const rascunho = {
    ...f,
    pronta: false,
    ...definir(
      { ...f, pronta: false },
      0,
      "Treino Pesado",
      false,
      false,
      false,
    ),
    origem: "Marombeiro" as const,
  };
  expect(etapas(rascunho)[4]).toBe(false);
  expect(etapas({ ...rascunho, somarTreino: false })[4]).toBe(true);
});
