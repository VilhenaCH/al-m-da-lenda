import { it, expect } from "vitest";
import {
  sugestao,
  criarCarta,
  acionar,
  revelar,
  testeAmeaca,
} from "../src/regras/ameaca";
it("calibra os nove círculos, deixando o ataque dos últimos em aberto", () => {
  expect(Array.from({ length: 9 }, (_, i) => sugestao(i + 1).max)).toEqual([
    10, 16, 20, 30, 35, 50, 0, 0, 0,
  ]);
  expect(sugestao(3)).toMatchObject({ dados: [10, 8], bonus: 2 });
  expect(sugestao(6)).toMatchObject({ dados: [12, 10], bonus: 3 });
  expect(sugestao(9).dados).toEqual([]);
});
it("usa a maior cadeia, não a soma dos dados, para dano", () => {
  const a = criarCarta(3);
  const faces = [10, 2, 7];
  expect(testeAmeaca(a, false, () => faces.shift()!)).toContain("Dano 14");
  a.resistencia = 8;
  expect(testeAmeaca(a, true, () => 4)).not.toContain("Dano");
});
it("não revela PV, notas ou verso por acidente", () => {
  const a = acionar(criarCarta(2), 3, 0, "Ignorar");
  a.verso.Regra = "segredo";
  const front = revelar(a, false);
  for (const k of ["max", "pv", "registro", "verso"])
    expect(front).not.toHaveProperty(k);
  expect(revelar(a, true).verso?.Regra).toBe("segredo");
});
it("o mestre força, ignora e desfaz até esgotar as ativações da cena", () => {
  let a = acionar(criarCarta(2), 1, 2, "Forçar");
  a = acionar(a, 1, 2, "Ignorar");
  expect(acionar(a, 2, 2, "Desfazer")).toBe(a);
  a = acionar(acionar(a, 1, 2, "Desfazer"), 1, 2, "Desfazer");
  expect(a.registro[0].desfaz).toBe(a.registro[3].id);
  expect(acionar(a, 1, 2, "Desfazer")).toBe(a);
});
