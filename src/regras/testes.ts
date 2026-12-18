import { type Atributo, type Habilidade } from "./catalogo";
import { dado, escala, treino, type Ficha } from "./ficha";
export type Sorteio = (lados: number) => number;
export const rolar: Sorteio = (d) => Math.floor(Math.random() * d) + 1;
export function cadeia(d: number, margem = false, rng: Sorteio = rolar) {
  const inicio = escala.indexOf(d);
  if (inicio < 0) throw Error("Dado inexistente");
  const faces: { d: number; valor: number }[] = [];
  for (const lados of escala.slice(inicio)) {
    const valor = rng(lados);
    if (!Number.isInteger(valor) || valor < 1 || valor > lados)
      throw Error("Face inválida");
    faces.push({ d: lados, valor });
    if (valor < lados - Number(margem && faces.length === 1)) break;
  }
  return {
    faces,
    total: faces.reduce((n, v) => n + v.valor, 0),
    natural: faces.some((x) => x.d === 20 && x.valor === 20),
    explodiu: faces.length > 1,
  };
}
export type Config = {
  atributo: Atributo;
  habilidade: Habilidade;
  dt: number;
  social: boolean;
  bazinga: "" | "Erudição" | "Tecnologia";
  bonus: number;
  itens: number[];
};
const inteiro = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function lancar(f: Ficha, c: Config, rng: Sorteio = rolar) {
  if (
    !f.pronta ||
    !inteiro(c.dt) ||
    c.dt === 0 ||
    !inteiro(c.bonus) ||
    !c.itens.every(inteiro)
  )
    throw Error("Confira a ficha, a DT e os bônus.");
  if (c.bazinga && (f.origem !== "Nerdola" || f.adv < 1 || f.bazingaUsado))
    throw Error("Bazinga! indisponível.");
  const social = c.social && f.origem === "Patricinha";
  const h = c.bazinga || c.habilidade;
  const a = cadeia(dado(f, c.atributo), social, rng),
    b = cadeia(treino(f, h), social, rng);
  const dupla = [a, b].every((x) => x.faces[0].d >= 6 && x.explodiu);
  const natural = a.natural || b.natural;
  const item = Math.max(0, ...c.itens);
  return {
    a,
    b,
    dupla,
    natural,
    h,
    c,
    item,
    base: a.total + b.total + c.bonus + item,
    disponivel: f.adv - Number(!!c.bazinga),
  };
}
export type Rolagem = ReturnType<typeof lancar>;
export const linha = (r: Rolagem["a"]) =>
  r.faces.map((x) => "d" + x.d + " [" + x.valor + "]").join(" → ");
export function resolver(f: Ficha, r: Rolagem, gasto: number) {
  if (!inteiro(gasto) || gasto > r.disponivel)
    throw Error("Adversidade insuficiente.");
  const { c, h, dupla, natural, a, b, item } = r;
  const total = r.base + gasto;
  const sucesso = natural || dupla || total >= c.dt;
  const primeira = c.social && f.origem === "Patricinha" && !f.socialFalhou;
  const ganho = sucesso
    ? 0
    : primeira || (f.origem === "Enfermeiro" && h === "Medicina")
      ? 2
      : 1;
  const adv = Math.min(5, r.disponivel - gasto + ganho);
  const texto = [
    c.habilidade,
    c.bazinga && "Bazinga! −1 PA",
    c.atributo + " " + linha(a),
    h + " " + linha(b),
    item && "Item +" + item,
    c.bonus && "Bônus +" + c.bonus,
    gasto && "PA +" + gasto,
    natural && "20 natural",
    dupla && "Dupla explosão",
    total + " / DT " + c.dt,
    sucesso ? "Sucesso" : "Falha",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    total,
    sucesso,
    adv,
    texto,
    socialFalhou: f.socialFalhou || (!sucesso && primeira),
  };
}
export function dano(
  tipo: "armado" | "desarmado" | "disparo",
  a: number,
  b: number,
  arma: number,
  mult: 1 | 2 | 3,
  rd: number,
) {
  const bruto =
    tipo === "disparo"
      ? arma * mult
      : tipo === "armado"
        ? Math.max(a, b) + arma
        : Math.min(a, b);
  return Math.max(0, bruto - rd);
}
