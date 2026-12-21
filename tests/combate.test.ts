import { expect, it, vi } from "vitest";
import { nova, type Ficha } from "../src/regras/ficha";
import { consumir, padraoAtaque, type Ataque } from "../src/regras/combate";
import { gastar, jogar, type Pedido } from "../src/regras/jogada";
function equipado(nome: string): Ficha {
  return {
    ...nova(),
    pronta: true,
    adv: 2,
    dados: { Corpo: 10, Conflito: 8, Mente: 12 },
    livres: ["Luta", "Pontaria"],
    itens: [
      { nome, espacos: 1, local: "equipado" },
      { nome: "Munição 1d6", espacos: 2, local: "bolso" },
    ],
  };
}
const ataque = (p: Partial<Ataque> = {}): Pedido => ({
  tipo: "ataque",
  dt: 7,
  bonus: 0,
  ataque: { ...padraoAtaque, indice: 0, municao: 1, ...p },
});
const dados = (...valores: number[]) => vi.fn(() => valores.shift()!);
it("consome o kit na tentativa e recalcula o reparo com PA sem gastar de novo", () => {
  const f = equipado("Proteção leve");
  f.itens[0].usos = 1;
  f.itens.push({ nome: "Kit de Reparos", local: "bolso", espacos: 1, usos: 1 });
  const j = jogar(f, { tipo: "reparo", dt: 7 }, "eu", dados(3, 3));
  expect(j.sucesso).toBe(false);
  expect(j.patch.itens?.[2].usos).toBe(0);
  expect(j.patch.itens?.[0].usos).toBe(1);
  const ajustada = gastar(j, { ...f, ...j.patch });
  expect(ajustada.patch.itens?.[2].usos).toBe(0);
  expect(ajustada.patch.itens?.[0].usos).toBe(2);
  expect(ajustada.esgotado).toBe(true);
  expect(f.itens[2].usos).toBe(1);
});
it.each([4, 6, 8, 10, 12])(
  "consome d%i em 1 ou 2 sem explodir no máximo",
  (d) => {
    const lista = [{ nome: "Munição 1d" + d, espacos: d / 2 - 1 }];
    expect(consumir(lista, 0, () => d).novo).toBe(d);
    const c = consumir(lista, 0, () => 2);
    expect(c.novo).toBe(d > 4 ? d - 2 : 0);
    expect(c.lista[0]?.espacos ?? 0).toBe(d / 2 - 2);
  },
);
it("consome a munição e o preparo mesmo com erro, e gastar PA não repete o consumo", () => {
  const f = equipado("Besta");
  f.itens[0].preparada = true;
  const j = jogar(f, ataque(), "grupo", dados(2, 2, 1));
  expect(j.sucesso).toBe(false);
  expect(j.dadoRecurso).toEqual({ d: 6, valor: 1 });
  expect(j.patch.itens?.[0].preparada).toBe(false);
  expect(j.patch.itens?.[1].nome).toBe("Munição 1d4");
  const rng = dados();
  const novo = gastar(j, { ...f, ...j.patch }, rng);
  expect(novo.sucesso).toBe(true);
  expect(novo.detalhe).toContain("Dano 6");
  expect(rng).not.toHaveBeenCalled();
});
it("aplica a DT e o dano multiplicado antes de subtrair bloqueio e RD", () => {
  const j = jogar(
    equipado("Pistola"),
    ataque({ mult: 3, reacao: "bloqueio", bloqueio: 6, rd: 2 }),
    "grupo",
    dados(7, 5, 4),
  );
  expect(j.r?.c.dt).toBe(12);
  expect(j.detalhe).toContain("Dano 13");
});
it("respeita bloqueio natural mesmo com 20 do atacante", () => {
  const j = jogar(
    equipado("Marreta"),
    ataque({ reacao: "bloqueio20" }),
    "grupo",
    dados(8, 10, 12, 20, 1),
  );
  expect(j.detalhe).toContain("Dano 0");
  expect(j.patch.itens).toBeUndefined();
});
it("troca o maior pelo menor com bloqueio e considera empunhadura", () => {
  const j = jogar(
    equipado("Bastão reforçado"),
    ataque({ duas: true, reacao: "bloqueio" }),
    "grupo",
    dados(7, 2, 1),
  );
  expect(j.detalhe).toContain("Dano 4");
  expect(j.patch.itens?.[0].desgaste).toBe(6);
});
it("desgasta uma única vez ao converter falha em acerto, quebra no d4 e impede uso", () => {
  const f = equipado("Marreta");
  f.itens[0].desgaste = 4;
  const j = jogar(f, ataque(), "eu", dados(4, 2));
  expect(j.patch.itens).toBeUndefined();
  const novo = gastar(j, { ...f, ...j.patch }, dados(1));
  expect(novo.detalhe).toContain("arma quebrada");
  expect(() => jogar({ ...f, ...novo.patch }, ataque(), "eu")).toThrow(
    /quebrada/,
  );
});
it("isola o atributo com explosão sem somar treino ou PA", () => {
  const j = jogar(
    equipado("Marreta"),
    { tipo: "atributo", atributo: "Mente" },
    "eu",
    dados(12, 15),
  );
  expect(j.resultado).toBe("Total 27");
  expect(j.patch).toEqual({});
});
it("permite consumo avulso de dados de uso personalizados", () => {
  const f = equipado("Arco");
  f.itens.push({ nome: "Tocha", dadoUso: 6, espacos: 1 });
  const j = jogar(f, { tipo: "uso", indice: 2 }, "eu", dados(2));
  expect(j.patch.itens?.[2].dadoUso).toBe(4);
  expect(f.itens[2].dadoUso).toBe(6);
});
it("combina acuidade, esquiva e ataques sem armas", () => {
  const j = jogar(
    equipado("Florete"),
    ataque({ atributo: "Mente", reacao: "esquiva" }),
    "grupo",
    dados(6, 2),
  );
  expect(j.r?.c.atributo).toBe("Mente");
  expect(j.sucesso).toBe(false);
  const d = jogar(
    equipado("Canivete"),
    ataque({ indice: -1 }),
    "eu",
    dados(5, 2),
  );
  expect(d.detalhe).toContain("Dano 2");
  expect(d.patch.itens).toBeUndefined();
});
it("mostra Pavor com munição e ajusta o acerto sem consumir novamente", () => {
  const f = { ...equipado("Pistola"), pavor: 6 };
  const rng = dados(6, 3, 4, 1);
  const j = jogar(f, ataque(), "grupo", rng);
  expect(j.sucesso).toBe(false);
  expect(j.pavor?.valor).toBe(4);
  expect(j.dadoRecurso?.valor).toBe(1);
  const a = gastar(j, { ...f, ...j.patch }, rng);
  expect(a.sucesso).toBe(true);
  expect(a.patch.itens).toEqual(j.patch.itens);
  expect(rng).toHaveBeenCalledTimes(4);
});
it("não revela sucesso por desgaste ou conserto no canal do mestre", () => {
  const f = { ...equipado("Marreta"), pavor: 6 };
  f.itens[0].desgaste = 4;
  const acerto = jogar(f, ataque(), "mestre", dados(7, 4, 2, 1));
  const erro = jogar(f, ataque(), "mestre", dados(1, 2, 4));
  expect(acerto.sucesso).toBe(true);
  expect(acerto.patch).toEqual(erro.patch);
  expect(acerto.esgotado).toBe(erro.esgotado);
  const g = { ...equipado("Proteção leve"), pavor: 6 };
  g.itens[0].usos = 1;
  g.itens.push({ nome: "Kit de Reparos", espacos: 1, usos: 3 });
  const p: Pedido = { tipo: "reparo", dt: 7 };
  const sim = jogar(g, p, "mestre", dados(9, 2, 5));
  const nao = jogar(g, p, "mestre", dados(2, 1, 5));
  expect(sim.sucesso).toBe(true);
  expect(nao.sucesso).toBe(false);
  expect(sim.patch).toEqual(nao.patch);
  expect(sim.esgotado).toBe(nao.esgotado);
  expect(sim.patch.itens?.[0].usos).toBe(1);
  expect(sim.patch.itens?.[2].usos).toBe(2);
  expect(sim.patch.itens?.[0]).toHaveProperty("reparosPendentes", 1);
});
