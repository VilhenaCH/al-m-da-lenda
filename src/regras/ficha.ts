import { custo } from "./inventario";
import { vantagens } from "./vantagens";
import { prontaIdentidade } from "./identidade";
import {
  atributos,
  lista,
  militar,
  origens,
  type Atributo,
  type Habilidade,
  type Origem,
} from "./catalogo";
export type Ficha = {
  id: string;
  etapa: number;
  pronta: boolean;
  origem: Origem["name"] | "";
  escolha: Habilidade | null;
  dados: Partial<Record<Atributo, number>>;
  livres: Habilidade[];
  promocao: Habilidade | null;
  tracos: string[];
  catalogoInicial?: boolean;
  graus?: number[];
  grausDefinidos?: boolean;
  usosTracos?: number[];
  superados?: number[];
  pavor?: number;
  cenaVinculo?: string;
  pavorAtivo?: string;
  cena?: number;
  consequencia?: number;
  nome: string;
  jogador: string;
  foto?: string;
  idade: string;
  aparencia: string;
  personalidade: string;
  historia: string;
  incidente: string;
  pv: number;
  adv: number;
  bazingaUsado?: boolean;
  exposicao: number;
  evolucao: number;
  vantagens?: string[];
  sinais?: Record<
    string,
    { estado: import("../Insignia").Estado; prazo: string }
  >;
  permanentes?: string[];
  somarTreino?: boolean | null;
  porCansaco?: boolean;
  inconscienteManual?: boolean;
  avancos?: string[];
  bolsos?: string[];
  interludioSolo?: boolean;
  ultimoAvanco?: string;
  ultimoBolso?: string;
  condicoes?: import("./condicoes").Condicao[];
  exausto?: Atributo;
  ferimento?: Atributo | "";
  fimCena?: string;
  pausa: boolean;
  socialFalhou: boolean;
  itens: import("./inventario").Item[];
  perdidos?: string[];
  marcas?: { nome: string; perdida: boolean }[];
  mesa?: string;
  privada?: boolean;
  edicao?: "dono" | "mestre" | "grupo";
  mochila: number;
  cartas: string;
  notas: string;
  traumas: string;
  historico: { texto: string; quando: number }[];
};
export function nova(): Ficha {
  return {
    id: crypto.randomUUID(),
    etapa: 0,
    pronta: false,
    origem: "",
    escolha: null,
    dados: {},
    livres: [],
    promocao: null,
    catalogoInicial: true,
    tracos: ["", "", "", ""],
    nome: "",
    jogador: "",
    idade: "",
    aparencia: "",
    personalidade: "",
    historia: "",
    incidente: "",
    pv: 0,
    adv: 0,
    exposicao: 0,
    evolucao: 0,
    pausa: false,
    socialFalhou: false,
    itens: [],
    mochila: 0,
    cartas: "",
    notas: "",
    traumas: "",
    historico: [],
  };
}
export const escala = [4, 6, 8, 10, 12, 20];
export const iniciais = escala.slice(0, 5).reverse();
export const origem = (f: Ficha) => origens.find((o) => o.name === f.origem);
export function fixos(f: Ficha): Habilidade[] {
  const o = origem(f);
  if (!o) return [];
  const selecao = o.options.find((s) => s === f.escolha);
  return selecao ? [o.fixed, selecao] : [o.fixed];
}
export function escolher(f: Ficha, o: Origem, treino: Habilidade) {
  if (!o.options.some((t) => t === treino)) throw Error("Treino incompatível");
  return {
    ...f,
    origem: o.name,
    escolha: treino,
    livres: f.livres.filter((t) => t !== treino && t !== o.fixed),
    promocao: o.name === "Militar" ? f.promocao : null,
  };
}
export function distribuir(f: Ficha, a: Atributo, d: number) {
  if (!iniciais.includes(d)) throw Error("Dado inválido");
  const dados = { ...f.dados },
    antigo = atributos.find((b) => dados[b] === d);
  if (antigo) {
    if (dados[a]) dados[antigo] = dados[a];
    else delete dados[antigo];
  }
  dados[a] = d;
  return dados;
}
function normal(f: Ficha, a: Atributo) {
  const d = f.dados[a] ?? 0;
  if (!d || d >= 12 || a !== "Corpo") return d;
  const maromba = f.origem === "Marombeiro";
  const treino =
    f.vantagens?.includes("Treino Pesado") && (!maromba || f.somarTreino);
  return Math.min(12, d + 2 * Number(maromba) + 2 * Number(!!treino));
}
export function dado(f: Ficha, a: Atributo) {
  const d = normal(f, a);
  return f.ferimento === a && f.condicoes?.includes("Ferimento temporário")
    ? escala[Math.max(0, escala.indexOf(d) - 1)]
    : d;
}
export const maxPV = (f: Ficha) => 12 + normal(f, "Corpo");
export function treino(f: Ficha, s: Habilidade) {
  const d = fixos(f).includes(s) || f.livres.includes(s) ? 6 : 4;
  return f.origem === "Militar" && f.promocao === s ? d + 2 : d;
}
export function etapas(f: Ficha) {
  const base = fixos(f),
    todos = [...base, ...f.livres];
  const ds = atributos.map((a) => f.dados[a]);
  return [
    base.length === 2,
    new Set(ds).size === 5 && ds.every((d) => d && iniciais.includes(d)),
    base.length === 2 &&
      f.livres.length === 4 &&
      new Set(todos).size === 6 &&
      todos.every((s) => lista.includes(s)) &&
      (f.origem !== "Militar" || militar.some((s) => s === f.promocao)),
    prontaIdentidade(f),
    !!f.nome.trim() &&
      f.vantagens?.length === 1 &&
      !(
        f.origem === "Marombeiro" &&
        f.vantagens[0] === "Treino Pesado" &&
        f.somarTreino == null
      ) &&
      vantagens.some((v) => v.nome === f.vantagens?.[0]),
  ];
}
export function finalizar(f: Ficha) {
  if (f.pronta || !etapas(f).every(Boolean))
    throw Error("Revise as etapas pendentes.");
  return {
    ...f,
    nome: f.nome.trim(),
    evolucao: 1,
    pv: maxPV(f),
    adv: 0,
    pronta: true,
    grausDefinidos: true,
  };
}
export const carga = (f: Ficha) => f.itens.reduce((a, b) => a + custo(b), 0);
export function registrar(f: Ficha, texto: string) {
  return [{ texto, quando: Date.now() }, ...f.historico].slice(0, 45);
}
