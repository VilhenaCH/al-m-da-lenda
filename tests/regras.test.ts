import { it, expect } from "vitest";
import { atributos, lista, origens } from "../src/regras/catalogo";
import {
  nova,
  escolher,
  distribuir,
  etapas,
  finalizar,
  fixos,
  treino,
  maxPV,
} from "../src/regras/ficha";
import {
  cadeia,
  lancar,
  resolver,
  dano,
  type Config,
} from "../src/regras/testes";
const exemplo = (n = 0) => {
  const o = origens[n],
    f = escolher(nova(), o, o.options[0]);
  f.livres = lista.filter((t) => !fixos(f).includes(t)).slice(0, 4);
  f.tracos = ["Atento", "Perspicaz", "Teimoso", "Generoso"];
  f.graus = [2, 1, 2, 1];
  f.nome = "Teste";
  f.vantagens = ["Corta Caminho"];
  if (o.name === "Militar") f.promocao = "Pontaria";
  atributos.forEach((a, i) => (f.dados = distribuir(f, a, 4 + i * 2)));
  return finalizar(f);
};
const c: Config = {
  atributo: "Mente",
  habilidade: "Tecnologia",
  dt: 9,
  social: false,
  bazinga: "",
  bonus: 0,
  itens: [],
};
function serie(...n: number[]) {
  return () => n.shift()!;
}
it.each(origens.map((o, i) => [o.name, i] as const))(
  "cria %s com seis treinos distintos",
  (_, i) => {
    const f = exemplo(i);
    expect(new Set([...fixos(f), ...f.livres]).size).toBe(6);
    expect(f.adv).toBe(0);
  },
);
it("remove sobreposição ao trocar o treino de origem", () => {
  const f = exemplo();
  f.livres[0] = "Reparos";
  expect(etapas(escolher(f, origens[0], "Reparos"))[2]).toBe(false);
});
it("troca dados, protege PV e aplica os efeitos de criação", () => {
  const f = exemplo(12);
  expect(maxPV(f)).toBe(18);
  f.dados = distribuir(f, "Corpo", 12);
  expect(maxPV(f)).toBe(24);
  expect(f.dados.Carisma).toBe(4);
  expect(treino(exemplo(13), "Pontaria")).toBe(8);
  expect(() => finalizar(f)).toThrow();
});
it("encerra no d20 e soma a sequência", () =>
  expect(cadeia(4, false, (d) => d)).toMatchObject({
    total: 60,
    natural: true,
  }));
it("aplica margem social só ao primeiro dado", () =>
  expect(cadeia(6, true, serie(5, 7)).total).toBe(12));
it.each([[3, false], [4, true], [6, true]])(
  "com atributo máximo, habilidade d6 na face %i produz crítico %s",
  (face, critico) => {
    const f = exemplo();
    const r = lancar(f, { ...c, dt: 99 }, serie(6, 1, face));
    expect(r.critico).toBe(critico);
    expect(r.b.faces).toEqual([{ d: 6, valor: face }]);
    expect(resolver(f, r, 0).sucesso).toBe(critico);
  },
);
it("aceita atributo d4 no crítico com habilidade treinada", () => {
  expect(
    lancar(exemplo(), { ...c, atributo: "Corpo" }, serie(4, 1, 4)).critico,
  ).toBe(true);
});
it("habilidade sem treino fica em uma face e não concede crítico", () => {
  const f = { ...exemplo(), origem: "Nerdola" as const, livres: [] };
  const r = lancar(f, { ...c, habilidade: "Luta" }, serie(6, 1, 4));
  expect(r.b.faces).toEqual([{ d: 4, valor: 4 }]);
  expect(r.critico).toBe(false);
});
it.each([[5, false], [6, true]])(
  "Queridinha explode a habilidade em teste social e avalia o máximo natural %i",
  (face, critico) => {
    const f = exemplo(2);
    const r = lancar(
      f,
      { ...c, social: true, habilidade: "Influência" },
      serie(face, 1, 4),
    );
    expect(r.critico).toBe(critico);
    const socialComExplosao = lancar(
      f,
      { ...c, social: true, habilidade: "Influência" },
      serie(face, 1, 5, 1),
    );
    expect(socialComExplosao.b.faces).toEqual([{ d: 6, valor: 5 }, { d: 8, valor: 1 }]);
    expect(socialComExplosao.critico).toBe(critico);
  },
);
it("20 natural garante sucesso acima do total", () => {
  const f = exemplo();
  expect(
    resolver(
      f,
      lancar(f, { ...c, dt: 100 }, (d) => d),
      0,
    ).sucesso,
  ).toBe(true);
});
it("cobra Bazinga! sem somar o custo ao teste", () => {
  const f = { ...exemplo(), adv: 1 },
    r = lancar(f, { ...c, bazinga: "Erudição", dt: 5 }, () => 2);
  expect(resolver(f, r, 0)).toMatchObject({ adv: 1, total: 4, sucesso: false });
  expect(() => resolver(f, r, 1)).toThrow();
});
it("usa o maior Item e permite gastar após ver a rolagem, empate passa", () => {
  const f = { ...exemplo(), adv: 4 },
    r = lancar(f, { ...c, itens: [1, 2, 2] }, () => 2);
  expect(resolver(f, r, 3)).toMatchObject({ sucesso: true, adv: 1, total: 9 });
});
it("respeita o teto e os ganhos especiais", () => {
  for (const [n, adv, esperado] of [
    [0, 5, 5],
    [2, 0, 2],
    [4, 1, 3],
  ]) {
    const f = { ...exemplo(n), adv };
    expect(
      resolver(
        f,
        lancar(f, { ...c, habilidade: "Medicina", social: true }, () => 1),
        0,
      ).adv,
    ).toBe(esperado);
  }
});
it("calcula dano antes da redução", () => {
  expect(dano("armado", 14, 2, 3, 1, 1)).toBe(16);
  expect(dano("desarmado", 14, 2, 0, 1, 3)).toBe(0);
  expect(dano("disparo", 1, 1, 7, 3, 2)).toBe(19);
});
