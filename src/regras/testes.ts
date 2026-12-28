import { penalidade } from "./condicoes";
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
  visual?: boolean;
  auditivo?: boolean;
  foco?: boolean;
  disparo?: boolean;
  oposto?: boolean;
};
const inteiro = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function faceSimples(d: number, rng: Sorteio) {
  const valor = rng(d);
  if (!escala.includes(d) || !Number.isInteger(valor) || valor < 1 || valor > d)
    throw Error("Face inválida");
  return { d, valor };
}
export const rolarPavor = (f: Ficha, rng: Sorteio) =>
  f.pavor ? faceSimples(f.pavor, rng) : undefined;
export function lancar(
  f: Ficha,
  c: Config,
  rng: Sorteio = rolar,
  puro = false,
) {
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
  const aumento = c.oposto
    ? 0
    : penalidade(f, c.atributo, puro ? undefined : h, c);
  c = { ...c, dt: c.dt + aumento };
  const a = cadeia(dado(f, c.atributo), social, rng);
  const faceHabilidade =
    !puro && !social ? faceSimples(treino(f, h), rng) : undefined;
  const b =
    !puro && social
      ? cadeia(treino(f, h), true, rng)
      : {
          faces: faceHabilidade ? [faceHabilidade] : [],
          total: faceHabilidade?.valor ?? 0,
          explodiu: false,
          natural: false,
        };
  const pavor = puro ? undefined : rolarPavor(f, rng);
  const limite = pavor?.valor ?? 0,
    va = a.total >= limite ? a.total : 0,
    vb = b.total >= limite ? b.total : 0;
  const anulada = !va && !vb;
  const inicialAtributo = a.faces[0];
  const inicialHabilidade = b.faces[0];
  const critico =
    !!va &&
    !!vb &&
    !!inicialHabilidade &&
    inicialAtributo.valor === inicialAtributo.d &&
    inicialHabilidade.d >= 6 &&
    inicialHabilidade.valor > inicialHabilidade.d / 2;
  const natural = (!!va && a.natural) || (!!vb && b.natural);
  const aviso = [
    aumento && "Condição · DT +" + aumento,
    !va && c.atributo + " anulado pelo Pavor",
    !vb && !puro && h + " anulado pelo Pavor",
    anulada && "Falha automática",
    pavor?.valor === 1 && "Pavor encerrado",
  ]
    .filter(Boolean)
    .join(" · ");
  const item = Math.max(0, ...c.itens);
  return {
    a,
    b,
    critico,
    natural,
    h,
    c,
    item,
    puro,
    pavor,
    va,
    vb,
    anulada,
    aumento,
    aviso,
    base: anulada ? 0 : va + vb + c.bonus + item,
    disponivel: f.adv - Number(!!c.bazinga),
  };
}
export type Rolagem = ReturnType<typeof lancar>;
export const linha = (r: Rolagem["a"]) =>
  r.faces.map((x) => "d" + x.d + " [" + x.valor + "]").join(" → ");
export function resolver(f: Ficha, r: Rolagem, gasto: number) {
  if (!inteiro(gasto) || gasto > r.disponivel || (r.anulada && gasto > 0))
    throw Error("Adversidade insuficiente.");
  const { c, h, critico, natural, a, b, item } = r;
  const total = r.base + gasto;
  const sucesso = !r.anulada && (natural || critico || total >= c.dt);
  const primeira = c.social && f.origem === "Patricinha" && !f.socialFalhou;
  const ganho = sucesso
    ? 0
    : primeira || (f.origem === "Enfermeiro" && h === "Medicina")
      ? 2
      : 1;
  const adv = Math.min(5, r.disponivel - gasto + ganho);
  const texto = [
    !r.puro && c.habilidade,
    c.bazinga && "Bazinga! −1 PA",
    c.atributo + " " + linha(a),
    !r.puro && h + " " + linha(b),
    r.pavor && "Pavor d" + r.pavor.d + " [" + r.pavor.valor + "]",
    item && "Item +" + item,
    c.bonus && "Bônus +" + c.bonus,
    gasto && "PA +" + gasto,
    natural && "20 natural",
    critico && !natural && "Crítico",
    total + " / DT " + c.dt,
    sucesso ? "Sucesso" : "Falha",
    r.aviso,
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
