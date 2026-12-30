import { inicioCena, type Campanha, type CenaMesa } from "../campanha";
import type { Ficha } from "./ficha";
import { grau, usados } from "./identidade";
import { inventario, impedimento, modelo, type Item } from "./inventario";
import { armaCurta, municao, recurso, usosMax, degraus } from "./combate";

export function novoVinculo(mesa: string) {
  return {
    mesa,
    pavor: 0,
    pavorAtivo: "",
    cenaVinculo: "",
    usosTracos: [],
    superados: [],
    socialFalhou: false,
  };
}
export const chaveCena = (c: Campanha) =>
  c.id + "/" + (c.cena ?? inicioCena).numero;
export function avancar(c: CenaMesa, tipo: CenaMesa["tipo"]): CenaMesa {
  return {
    numero: c.numero + 1,
    tipo,
    pavor: "",
    ...(c.numeroExibido !== undefined
      ? { numeroExibido: c.numeroExibido + 1 }
      : {}),
  };
}
// A primeira leitura de uma cena nova renova só a projeção. Uma edição posterior a persiste.
export function emCena(f: Ficha, c?: Campanha): Ficha {
  if (!f.mesa) return f.pavorAtivo ? { ...f, pavor: 0, pavorAtivo: "" } : f;
  if (!c || f.mesa !== c.id) return { ...f, pavor: 0 };
  const chave = chaveCena(c),
    cena = c.cena ?? inicioCena;
  const mudou = f.cenaVinculo ? f.cenaVinculo !== chave : cena.numero !== 1;
  const afetado =
    !mudou &&
    cena.pavor &&
    cena.pavor === f.pavorAtivo &&
    f.cenaVinculo === chave;
  return {
    ...f,
    ...(mudou ? { usosTracos: [], superados: [], socialFalhou: false } : {}),
    cenaVinculo: chave,
    pavor: afetado ? (f.pavor ?? 0) : 0,
    pavorAtivo: afetado ? cena.pavor : "",
  };
}
export function gravarCena(f: Ficha, p: Partial<Ficha>): Partial<Ficha> {
  if (!f.mesa || !f.cenaVinculo) return p;
  return {
    usosTracos: f.usosTracos ?? [],
    superados: f.superados ?? [],
    socialFalhou: f.socialFalhou,
    cenaVinculo: f.cenaVinculo,
    pavor: f.pavor ?? 0,
    pavorAtivo: f.pavorAtivo ?? "",
    ...p,
  };
}
export function alterarUsos(f: Ficha, i: number, delta: number) {
  const n = usados(f, i) + delta;
  if (!f.tracos[i] || n < 0 || n > grau(f, i))
    throw Error("Limite de usos deste traço.");
  return { usosTracos: f.tracos.map((_, j) => (j === i ? n : usados(f, j))) };
}
export const niveisPavor = [0, 6, 8, 10, 12, 20];
export function limiteItem(item: Item) {
  const m = modelo(item);
  return m.tipo === "proteção"
    ? usosMax(item.nome)
    : m.nome === "Kit de Reparos" || m.nome === "Kit de Medicina"
      ? 3
      : 0;
}
export function ajusteItem(f: Ficha, i: number, delta: number) {
  const itens = inventario(f),
    item = itens[i];
  if (!item) throw Error("Item indisponível.");
  const max = limiteItem(item);
  if (max) {
    const n = (item.usos ?? max) + delta;
    if (n < 0 || n > max) throw Error("Limite de usos.");
    item.usos = n;
  } else {
    const d = degraus[degraus.indexOf(recurso(item)) + delta];
    if (!d || (armaCurta(item) && d > 8)) throw Error("Limite do dado.");
    if (municao(item)) {
      item.nome = item.modelo = "Munição 1d" + d;
      item.espacos = d / 2 - 1;
      const erro = impedimento(
        f,
        itens.filter((_, j) => i !== j),
        item,
      );
      if (erro) throw Error(erro);
    } else if (armaCurta(item)) item.desgaste = d;
    else if (item.dadoUso) item.dadoUso = d;
    else throw Error("Item sem dado de uso.");
  }
  return { itens, mochila: 0 };
}
