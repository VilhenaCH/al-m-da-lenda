import { enfileirar } from "../src/fila";
import { it, expect } from "vitest";
import { nova, maxPV, dado, type Ficha } from "../src/regras/ficha";
import {
  condicoes,
  marcasParanormais,
  aplicar,
  descanso,
  ativas,
  deslocamento,
  pausa,
} from "../src/regras/condicoes";
import { jogar, gastar } from "../src/regras/jogada";
import { lancar, resolver, type Config } from "../src/regras/testes";
import { padraoAtaque } from "../src/regras/combate";
const f: Ficha = {
  ...nova(),
  pronta: true,
  pv: 18,
  adv: 3,
  dados: { Corpo: 8, Conflito: 6, Garra: 10, Mente: 12, Carisma: 4 },
  livres: ["Luta", "Mobilidade"],
  vantagens: [
    "Jogo de Pernas",
    "Vem pro Chão",
    "Mãos Vazias",
    "Eu Descanso Depois",
  ],
};
const c: Config = {
  atributo: "Corpo",
  habilidade: "Mobilidade",
  dt: 9,
  itens: [],
  social: false,
  bonus: 0,
  bazinga: "",
};
function serie(...n: number[]) {
  return () => n.shift()!;
}
it("lista 25 condições e quatro marcas, deriva Apavorado e mantém uma só ocorrência", () => {
  expect(condicoes.length).toBe(25);
  expect(marcasParanormais.length).toBe(4);
  expect(ativas({ ...f, pavor: 6 })).toContain("Apavorado");
  expect(aplicar({ ...f, condicoes: ["Lento"] }, "Lento").condicoes).toEqual([
    "Lento",
  ]);
  expect(() => aplicar(f, "Apavorado")).toThrow();
});
it("aplica a maior DT e respeita os sentidos, a ficha e PA", () => {
  const a: Ficha = {
    ...f,
    condicoes: ["Fatigado", "Doente", "Cegado", "Surdo"],
  };
  const r = lancar(a, c, serie(4, 5));
  expect(r.c.dt).toBe(11);
  expect(c.dt).toBe(9);
  expect(resolver(a, r, 2).sucesso).toBe(true);
  expect(lancar(a, { ...c, visual: true }, serie(4, 5)).c.dt).toBe(12);
  expect(
    lancar(
      a,
      { ...c, atributo: "Mente", habilidade: "Investigação" },
      serie(4, 3),
    ).c.dt,
  ).toBe(9);
  expect(
    lancar(
      a,
      { ...c, atributo: "Mente", habilidade: "Investigação", auditivo: true },
      serie(4, 3),
    ).c.dt,
  ).toBe(10);
  expect(
    lancar({ ...f, condicoes: ["Exausto"], exausto: "Corpo" }, c, serie(4, 5)).c
      .dt,
  ).toBe(11);
});
it("o crítico vence a DT ajustada somente se ambos os dados sobreviverem ao Pavor", () => {
  const a: Ficha = { ...f, condicoes: ["Doente"], pavor: 6 };
  const r = lancar(a, { ...c, dt: 99 }, serie(8, 1, 4, 4));
  expect(resolver(a, r, 0).sucesso).toBe(true);
  expect(lancar(a, { ...c, dt: 99 }, serie(8, 1, 4, 5)).critico).toBe(false);
});
it("reduz ferimento só no dado atual e limpa as condições de descanso ou cena", () => {
  const a: Ficha = {
    ...f,
    condicoes: ["Sangrando", "Doente", "Ferimento temporário", "Lento"],
    ferimento: "Corpo",
    fimCena: "solo/0",
  };
  expect(dado(a, "Corpo")).toBe(6);
  expect(maxPV(a)).toBe(20);
  expect(deslocamento(a)).toBe(4.5);
  expect(ativas({ ...a, cena: 1 })).not.toContain("Lento");
  expect(ativas({ ...a, cena: 1 })).toContain("Sangrando");
  expect(descanso(a).condicoes).toEqual(["Doente", "Lento"]);
  expect(pausa(a, 7).cura).toBe(3);
  expect(pausa(f, 7).excedente).toBe(5);
  expect(jogar(f, { tipo: "pausa" }, "eu", () => 4).detalhe).toContain("6 PV");
});
it("Esquiva de Mobilidade é opcional e a restrição de reação é aplicada", () => {
  const p = {
    tipo: "defesa",
    mult: 2,
    dt: 9,
    acao: "Esquiva",
    pernas: true,
  } as const;
  expect(jogar(f, p, "eu", () => 3).r?.h).toBe("Mobilidade");
  expect(jogar(f, { ...p, acao: "Bloqueio" }, "eu", () => 3).r?.h).toBe("Luta");
  expect(() => jogar({ ...f, condicoes: ["Imobilizado"] }, p, "eu")).toThrow();
  expect(
    jogar(
      {
        ...f,
        condicoes: ["Ofuscado"],
        itens: [
          { nome: "Pistola", espacos: 1, local: "equipado" },
          { nome: "Munição 1d4", espacos: 1, local: "bolso" },
        ],
      },
      {
        tipo: "ataque",
        ataque: { ...padraoAtaque, indice: 0, municao: 1 },
        dt: 9,
        bonus: 0,
      },
      "eu",
      () => 3,
    ).r?.c.dt,
  ).toBe(10);
});
it("Mãos Vazias soma 2 à DT e Estabilizar consome uma vez mesmo com ajuste", () => {
  const p = { tipo: "estabilizar", dt: 7, semKit: true } as const;
  expect(jogar(f, p, "eu", () => 3).r?.c.dt).toBe(9);
  expect(() => jogar({ ...f, vantagens: [] }, p, "eu")).toThrow();
  const a: Ficha = {
    ...f,
    itens: [{ nome: "Kit de Medicina", espacos: 1, local: "bolso" }],
  };
  const j = jogar(a, { ...p, semKit: false }, "eu", () => 3);
  expect(j.patch.itens?.[0].usos).toBe(2);
  expect(gastar(j, { ...a, ...j.patch }).patch.itens?.[0].usos).toBe(2);
});
it("testes opostos de manobra usam o total e não concedem PA antes da comparação", () => {
  const j = jogar(
    f,
    { tipo: "manobra", nome: "Derrubar", esforco: true },
    "eu",
    () => 2,
  );
  expect(j.r?.h).toBe("Esforço");
  expect(j.sucesso).toBeUndefined();
  expect(j.resultado).toContain("Total 4");
  expect(j.patch.adv).toBe(3);
  expect(gastar(j, { ...f, ...j.patch }).patch.adv).toBe(2);
});
it("Segura Minha Mão concede 2 sem revelar o resultado cego", () => {
  const a = { ...f, marcas: [{ nome: "Teste", perdida: false }] };
  const j = jogar(
    a,
    { tipo: "superar", nome: "Teste", indice: 0, ajuda: true },
    "mestre",
    () => 7,
  );
  expect(j.r?.base).toBe(9);
  expect(j.patch.superados).toBeUndefined();
});
it("a DT do segundo alvo da Varredura também aumenta", () => {
  const a: Ficha = {
    ...f,
    condicoes: ["Exausto"],
    exausto: "Conflito",
    itens: [{ nome: "Facão", local: "equipado", espacos: 2 }],
  };
  const j = jogar(
    a,
    {
      tipo: "ataque",
      ataque: { ...padraoAtaque, indice: 0, segundo: 9 },
      dt: 7,
      bonus: 0,
    },
    "eu",
    serie(5, 4, 3),
  );
  expect(j.texto).toContain("2º alvo · DT 11 · dano 0");
});
it("cansaço substitui só cansaço e a queda termina ao recuperar PV", () => {
  const queda = { ...f, pv: 0, ...aplicar(f, "Inconsciente") };
  expect(aplicar(queda, "Fatigado").condicoes).toContain("Inconsciente");
  expect(ativas({ ...queda, pv: 1 })).not.toContain("Inconsciente");
  const exausto = { ...f, ...aplicar(f, "Exausto", "Corpo") };
  expect(aplicar(exausto, "Inconsciente").condicoes).toContain("Exausto");
  const semForcas = {
    ...exausto,
    ...aplicar(exausto, "Inconsciente", undefined, true),
  };
  expect(ativas(semForcas)).toEqual(["Inconsciente"]);
  expect(ativas({ ...semForcas, cena: 1 })).toEqual([]);
});

it("recuperar PV encerra a queda mesmo que a ficha volte a zerar antes de salvar", () => {
  const queda: Ficha = {
    ...f,
    pv: 0,
    condicoes: ["Morrendo", "Inconsciente", "Sangrando"],
  };
  const cura = enfileirar(undefined, "eu", queda, { pv: 1 });
  const novaQueda = enfileirar(cura, "eu", cura.f, { pv: 0 });
  expect(ativas(novaQueda.f)).toEqual(["Sangrando"]);
  const porCansaco = {
    ...queda,
    ...aplicar(queda, "Inconsciente", undefined, true),
  };
  expect(ativas(enfileirar(undefined, "eu", porCansaco, { pv: 1 }).f)).toEqual([
    "Sangrando",
    "Inconsciente",
  ]);
});
