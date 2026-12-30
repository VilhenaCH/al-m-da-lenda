import { it, expect } from "vitest";
import { conteudo } from "../src/regras/conteudo";
it("preserva ordem dos itens, usos e alterações reais, ignorando a ordem de chaves de mapas", () => {
  const faca = { nome: "Faca", local: "bolso" },
    muni = { nome: "Balas", uso: 6 };
  const chave = conteudo([faca, muni]);
  expect(
    conteudo([
      { local: "bolso", nome: "Faca" },
      { uso: 6, nome: "Balas" },
    ]),
  ).toBe(chave);
  expect(conteudo([muni, faca])).not.toBe(chave);
  expect(conteudo([faca, { ...muni, uso: 4 }])).not.toBe(chave);
});
