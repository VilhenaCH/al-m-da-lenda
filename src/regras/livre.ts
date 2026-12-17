import { escala } from "./ficha";
import { cadeia, rolar, type Sorteio } from "./testes";

export type Formula = {
  dados: number[];
  bonus: number;
  dt: number | null;
  explodir: boolean;
};
export const limiteDados = 12;
export function notacao(f: Formula) {
  const grupos = escala
    .map((d) => [d, f.dados.filter((l) => l === d).length])
    .filter(([, n]) => n);
  return (
    grupos.map(([d, n]) => n + "d" + d).join(" + ") +
    (f.bonus ? (f.bonus > 0 ? " + " : " − ") + Math.abs(f.bonus) : "")
  );
}
export function rolagemLivre(f: Formula, rng: Sorteio = rolar) {
  if (
    !f.dados.length ||
    f.dados.length > limiteDados ||
    !f.dados.every((d) => escala.includes(d)) ||
    !Number.isInteger(f.bonus) ||
    Math.abs(f.bonus) > 999 ||
    (f.dt !== null && (!Number.isInteger(f.dt) || f.dt < 1 || f.dt > 999))
  )
    throw Error("Confira os dados, o modificador e a DT.");
  const linhas = f.dados.map((d) => {
    if (f.explodir) return cadeia(d, false, rng).faces;
    const valor = rng(d);
    if (!Number.isInteger(valor) || valor < 1 || valor > d)
      throw Error("Face inválida");
    return [{ d, valor }];
  });
  const total = linhas.flat().reduce((n, v) => n + v.valor, f.bonus);
  const sucesso = f.dt === null ? null : total >= f.dt;
  const texto = [
    notacao(f),
    linhas
      .map((l) => l.map((v) => "d" + v.d + " [" + v.valor + "]").join(" → "))
      .join(" + "),
    "Total " + total,
    f.dt && "DT " + f.dt,
    sucesso === null ? "" : sucesso ? "Sucesso" : "Falha",
  ]
    .filter(Boolean)
    .join(" · ");
  return { linhas, total, sucesso, texto };
}
