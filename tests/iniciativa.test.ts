import { revelar } from "../src/regras/ameaca";
import { expect, it } from "vitest";
import {
  novoCampo,
  aplicar,
  candidatos,
  criatura,
  ferimento,
  ultima,
  type Ordem,
} from "../src/regras/iniciativa";
import { criarCarta } from "../src/regras/ameaca";
function mesa() {
  let f = novoCampo(1);
  const fazer = (a: Ordem, uid = "gm") =>
    (f = aplicar(f, a, uid, uid === "gm"));
  for (const id of ["a", "b", "c"])
    fazer({ tipo: "entrar", id, ator: criatura(id, criarCarta(1), id) });
  fazer({ tipo: "seguir", id: "a" });
  return { fazer, ler: () => f };
}
it("reação é independente e o último escolhe outro para abrir", () => {
  const { ler, fazer } = mesa();
  fazer({ tipo: "reagir", id: "b" }, "b");
  for (const [atual, id] of [
    ["a", "c"],
    ["c", "b"],
  ]) {
    fazer({ tipo: "passar" }, atual);
    expect(candidatos(ler())).toContain(id);
    fazer({ tipo: "seguir", id }, atual);
  }
  expect(ultima(ler())).toBe(true);
  expect(ler().gastas).toEqual(["b"]);
  fazer({ tipo: "passar" }, "b");
  expect(candidatos(ler())).toEqual(["a", "c"]);
  expect(() => fazer({ tipo: "seguir", id: "b" }, "b")).toThrow();
  expect(fazer({ tipo: "seguir", id: "a" }, "b")).toMatchObject({
    rodada: 2,
    feitos: [],
    gastas: [],
    vez: "a",
  });
});
it("impede passar por outro, escolher duas vezes ou reutilizar quem já foi", () => {
  const { ler, fazer } = mesa();
  expect(() => fazer({ tipo: "passar" }, "c")).toThrow();
  fazer({ tipo: "passar" }, "a");
  fazer({ tipo: "seguir", id: "b" }, "a");
  expect(() => fazer({ tipo: "seguir", id: "c" }, "a")).toThrow();
  fazer({ tipo: "passar" }, "b");
  expect(candidatos(ler())).toEqual(["c"]);
  expect(() => fazer({ tipo: "seguir", id: "a" }, "b")).toThrow();
});
it("saída do ativo libera o mestre e preserva as outras ações", () => {
  const { fazer } = mesa();
  fazer({ tipo: "concluir", id: "c" });
  fazer({ tipo: "passar" });
  expect(fazer({ tipo: "sair", id: "a" })).toMatchObject({
    feitos: ["c"],
    passando: false,
    vez: "",
  });
  expect(fazer({ tipo: "agir", id: "c" })).toMatchObject({
    feitos: [],
    vez: "c",
  });
  expect(fazer({ tipo: "esperar", id: "c" }).vez).toBe("");
  expect(fazer({ tipo: "rodada" }).rodada).toBe(2);
});
it("distingue o limiar de metade, zero e ausência de PV", () => {
  expect([20, 19, 10, 0].map((x) => ferimento(x, 20))).toEqual([0, 1, 2, 3]);
  expect(ferimento(0, 0)).toBe(4);
});

it("preserva o verso revelado quando o mestre escreve um novo segredo", () => {
  const a = criarCarta(2);
  a.verso.Regra = "primeira";
  const x = { ...criatura("c", a, "gm"), carta: revelar(a, true) };
  const editada = { ...a, verso: { ...a.verso, Regra: "outra" } };
  expect(criatura("c", editada, "gm", x).carta?.verso?.Regra).toBe("primeira");
});
it("somente o mestre pode devolver uma reação antes da rodada", () => {
  const { fazer } = mesa();
  fazer({ tipo: "reagir", id: "a" }, "a");
  expect(() => fazer({ tipo: "reagir", id: "a" }, "a")).toThrow();
  expect(fazer({ tipo: "reagir", id: "a" }).gastas).toEqual([]);
});
