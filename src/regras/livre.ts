import { escala } from "./ficha";
import { cadeia, rolar, type Sorteio } from "./testes";

function notacao(dados: number[]) {
  const grupos = escala
    .map((d) => [d, dados.filter((l) => l === d).length])
    .filter(([, n]) => n);
  return grupos.map(([d, n]) => n + "d" + d).join(" + ");
}
export function rolagemLivre(
  dados: number[],
  explodir: boolean,
  rng: Sorteio = rolar,
) {
  if (
    !dados.length ||
    dados.length > 12 ||
    !dados.every((d) => escala.includes(d))
  )
    throw Error("Dado inválido");
  const linhas = dados.map((d) => {
    if (explodir) return cadeia(d, false, rng).faces;
    const valor = rng(d);
    if (!Number.isInteger(valor) || valor < 1 || valor > d)
      throw Error("Face inválida");
    return [{ d, valor }];
  });
  const total = linhas.flat().reduce((n, v) => n + v.valor, 0);
  const texto = [
    notacao(dados),
    linhas
      .map((l) => l.map((v) => "d" + v.d + " [" + v.valor + "]").join(" → "))
      .join(" + "),
    "Total " + total,
  ]
    .filter(Boolean)
    .join(" · ");
  return { linhas, total, texto };
}
