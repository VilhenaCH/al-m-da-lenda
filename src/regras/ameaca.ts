import type { Gravura } from "../SeloAmeaca";
import { rolagemLivre } from "./livre";
import type { Sorteio } from "./testes";

export const tiposPoder = ["Chegada", "Pressão", "Preço"] as const;
export type Poder = { nome: string; gatilho: string; efeito: string };
export const segredos = [
  "Quer",
  "Regra",
  "Verdade",
  "Peculiaridade",
  "Custo",
  "Se ela vencer",
] as const;
export type Segredo = (typeof segredos)[number];
export type Frente = {
  nome: string;
  circulo: number;
  selo: Gravura;
  arte?: string;
  presenca: string;
  defesa: number;
  movimento: string;
  sentido: string;
  ataque: string;
  dados: number[];
  bonus: number;
  resistencia: number;
  encerra: string;
  poderes: Poder[];
};
export type Acionamento = {
  id: string;
  cena: number;
  quando: number;
  poder: string;
  acao: "Ativar" | "Forçar" | "Ignorar" | "Desfazer";
  desfaz: string;
};
export type Carta = Frente & {
  pv: number;
  max: number;
  verso: Record<Segredo, string>;
  registro: Acionamento[];
};
export type Revelada = Frente & { verso?: Carta["verso"] };
export const faixas = [
  "Efeito leve",
  "Um poder muda a cena",
  "Preço permanente",
  "Como se encerra",
];
export function sugestao(c: number) {
  const max = [10, 16, 20, 30, 35, 50, 0, 0, 0][c - 1];
  if (max === undefined) throw Error("Círculo inválido");
  const dados = c <= 2 ? [6, 6] : c <= 4 ? [10, 8] : c <= 6 ? [12, 10] : [];
  return {
    circulo: c,
    max,
    pv: max,
    dados,
    bonus: c <= 2 || c >= 7 ? 0 : c <= 4 ? 2 : 3,
  };
}
export function criarCarta(c: number): Carta {
  return {
    ...sugestao(c),
    nome: "",
    selo: "Véu",
    presenca: "",
    defesa: 0,
    movimento: "",
    sentido: "",
    ataque: "",
    resistencia: 0,
    encerra: "",
    poderes: tiposPoder.map(() => ({ nome: "", gatilho: "", efeito: "" })),
    verso: {
      Quer: "",
      Regra: "",
      Verdade: "",
      Peculiaridade: "",
      Custo: "",
      "Se ela vencer": "",
    },
    registro: [],
  };
}
// Só a lista explícita de campos públicos cruza a fronteira da mesa.
export function revelar(a: Carta, verso: boolean): Revelada {
  const {
    nome,
    circulo,
    selo,
    presenca,
    defesa,
    movimento,
    sentido,
    ataque,
    dados,
    bonus,
    resistencia,
    encerra,
    poderes,
  } = a;
  return {
    nome,
    circulo,
    selo,
    presenca,
    defesa,
    movimento,
    sentido,
    ataque,
    dados,
    bonus,
    resistencia,
    encerra: circulo >= 7 ? encerra : "",
    poderes,
    ...(a.arte ? { arte: a.arte } : {}),
    ...(verso ? { verso: a.verso } : {}),
  };
}
export function acionar(
  a: Carta,
  cena: number,
  i: number,
  acao: Acionamento["acao"],
): Carta {
  const nome = tiposPoder[i];
  const eventos = a.registro.filter((e) => e.cena === cena && e.poder === nome);
  const anterior = eventos.find(
    (e) => e.acao !== "Desfazer" && !eventos.some((d) => d.desfaz === e.id),
  );
  if (acao === "Desfazer" && !anterior) return a;
  const evento = {
    id: crypto.randomUUID(),
    cena,
    quando: Date.now(),
    poder: nome,
    acao,
    desfaz: acao === "Desfazer" ? anterior!.id : "",
  };
  return { ...a, registro: [evento, ...a.registro].slice(0, 300) };
}
export function testeAmeaca(a: Frente, resistir = false, rng?: Sorteio) {
  const dados = resistir ? [a.resistencia] : a.dados;
  const r = rolagemLivre({ dados, bonus: 0, dt: null, explodir: true }, rng);
  const dano =
    Math.max(...r.linhas.map((l) => l.reduce((n, v) => n + v.valor, 0))) +
    a.bonus;
  return (
    (resistir ? "Resistência" : a.ataque || "Ataque") +
    " · " +
    r.texto +
    (resistir ? "" : " · Dano " + dano)
  );
}
