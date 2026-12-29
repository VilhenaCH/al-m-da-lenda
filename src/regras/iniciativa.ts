import type { Remota } from "../campanha";
import { maxPV } from "./ficha";
import type { Condicao } from "./condicoes";
import type { Gravura } from "../SeloAmeaca";
import { revelar, type Carta, type Revelada } from "./ameaca";

export const feridas = [
  "Íntegro",
  "Ferido",
  "Muito ferido",
  "Caído / morrendo",
  "Sem PV",
] as const;
export function ferimento(pv: number, max: number) {
  return !max ? 4 : pv <= 0 ? 3 : pv * 2 <= max ? 2 : pv < max ? 1 : 0;
}
export type Ator = {
  nome: string;
  dono: string;
  origem: string;
  selo: Gravura | null;
  arte?: string;
  vida: number;
  condicoes: Condicao[];
  carta: Revelada | null;
};
export function sobrevivente({ f, dono }: Remota): Ator {
  return {
    nome: f.nome,
    dono,
    origem: f.id,
    selo: null,
    vida: ferimento(f.pv, maxPV(f)),
    condicoes: f.condicoes ?? [],
    carta: null,
  };
}
export function criatura(id: string, a: Carta, gm: string, antes?: Ator): Ator {
  return {
    nome: a.nome || "Ameaça",
    dono: gm,
    origem: id,
    selo: a.selo,
    ...(a.arte ? { arte: a.arte } : {}),
    vida: ferimento(a.pv, a.max),
    condicoes: antes?.condicoes ?? [],
    // O mestre pode escrever outro segredo depois de revelar. Preservar o verso já mostrado.
    carta: antes?.carta
      ? {
          ...revelar(a, false),
          ...(antes.carta.verso ? { verso: antes.carta.verso } : {}),
        }
      : null,
  };
}
export type Campo = {
  cena: number;
  rodada: number;
  vez: string;
  passando: boolean;
  atores: Record<string, Ator>;
  feitos: string[];
  gastas: string[];
  revisao: number;
};
export function novoCampo(cena: number): Campo {
  return {
    cena,
    rodada: 1,
    vez: "",
    passando: false,
    atores: {},
    feitos: [],
    gastas: [],
    revisao: 0,
  };
}
export const ultima = (f: Campo) =>
  !!f.vez && Object.keys(f.atores).length === f.feitos.length + 1;
export function candidatos(f: Campo) {
  return Object.keys(f.atores).filter(
    (k) => k !== f.vez && (ultima(f) || !f.feitos.includes(k)),
  );
}
export type Ordem =
  | { tipo: "entrar"; id: string; ator: Ator }
  | {
      tipo: "agir" | "esperar" | "sair" | "reagir" | "concluir" | "seguir";
      id: string;
    }
  | { tipo: "passar" | "rodada" | "limpar" };
function negar(): never {
  throw Error("A vez mudou. Confira o campo.");
}
export function aplicar(
  f: Campo,
  acao: Ordem,
  uid: string,
  gm: boolean,
): Campo {
  const k = "id" in acao ? acao.id : "";
  const sem = (l: string[]) => l.filter((x) => x !== k);
  const dono = !!f.vez && f.atores[f.vez]?.dono === uid;
  if (
    !gm &&
    !(acao.tipo === "reagir" && f.atores[k]?.dono === uid) &&
    !(dono && (acao.tipo === "passar" || acao.tipo === "seguir"))
  )
    negar();
  if (acao.tipo === "entrar") {
    if (
      !k ||
      k in f.atores ||
      Object.values(f.atores).some(
        (a) =>
          a.origem === acao.ator.origem &&
          a.dono === acao.ator.dono &&
          !!a.selo === !!acao.ator.selo,
      )
    )
      negar();
    return { ...f, atores: { ...f.atores, [k]: acao.ator } };
  }
  if ("id" in acao && !Object.hasOwn(f.atores, k)) negar();
  switch (acao.tipo) {
    case "limpar":
      return { ...novoCampo(f.cena), revisao: f.revisao };
    case "rodada":
      return {
        ...f,
        rodada: f.rodada + 1,
        vez: "",
        feitos: [],
        gastas: [],
        passando: false,
      };
    case "reagir":
      if (!gm && f.gastas.includes(k)) negar();
      return {
        ...f,
        gastas: f.gastas.includes(k) ? sem(f.gastas) : [...f.gastas, k],
      };
    case "passar":
      if (!f.vez) negar();
      return { ...f, passando: !f.passando };
    case "seguir": {
      if ((f.vez && !f.passando) || !candidatos(f).includes(k)) negar();
      if (ultima(f))
        return {
          ...f,
          vez: k,
          passando: false,
          rodada: f.rodada + 1,
          gastas: [],
          feitos: [],
        };
      return {
        ...f,
        vez: k,
        passando: false,
        feitos: f.vez ? [...f.feitos, f.vez] : f.feitos,
      };
    }
    case "agir":
      return { ...f, vez: k, passando: false, feitos: sem(f.feitos) };
    case "esperar":
    case "concluir":
    case "sair": {
      const atores = { ...f.atores };
      if (acao.tipo === "sair") delete atores[k];
      const feitos = sem(f.feitos);
      if (acao.tipo === "concluir") feitos.push(k);
      return {
        ...f,
        atores,
        feitos,
        gastas: acao.tipo === "sair" ? sem(f.gastas) : f.gastas,
        vez: f.vez === k ? "" : f.vez,
        passando: f.vez === k ? false : f.passando,
      };
    }
  }
}
