import { dado, type Ficha } from "./ficha";
import { inventario, modelo, type Item } from "./inventario";
import { rolar, dano, type Rolagem, type Sorteio } from "./testes";
import type { Atributo } from "./catalogo";

export function usosMax(nome: string) {
  return nome === "Proteção pesada" ? 4 : nome === "Proteção média" ? 3 : 2;
}

export function reparo(f: Ficha) {
  const itens = inventario(f);
  const peca = itens.find(
    (i) => i.local === "equipado" && modelo(i).tipo === "proteção",
  );
  const kit = itens.find(
    (i) => modelo(i).nome === "Kit de Reparos" && (i.usos ?? 3) > 0,
  );
  const max = peca ? usosMax(peca.nome) : 0;
  return { itens, peca, max, kit };
}

export const disparos: Record<string, number> = {
  Baladeira: 4,
  Arco: 5,
  Besta: 6,
  Pistola: 7,
  Espingarda: 10,
  Submetralhadora: 8,
  "Rifle de caça": 9,
};
export const regraArma: Record<string, string> = {
  Florete: "Acuidade · escolha Conflito, Corpo ou Mente com Luta.",
  Marreta: "Pesada · exige Corpo d8 e soma 3 ao dano.",
  Canivete:
    "Leve · com dois canivetes, gaste a reação para atacar com o segundo.",
  Forcado: "Alcance estendido · até 3 m, inclusive em ataques de oportunidade.",
  "Bastão reforçado": "Versátil · escolha uma ou duas mãos antes do ataque.",
  Facão:
    "Varredura · se acertar, compare o mesmo teste com a DT do segundo alvo ao alcance. Use o menor dado para o dano dele.",
  Serrote:
    "Raspão · ao errar, causa o modificador de dano se positivo, exceto contra esquiva natural.",
  Pá: "Empurrão · ao acertar, gaste uma reação para empurrar 3 m.",
  Cassetete:
    "Debilitante · ao acertar, o próximo ataque do alvo sofre −2 até o fim do próximo turno dele.",
  Corrente:
    "Lentidão · ao causar dano, reduza o deslocamento do alvo em 3 m até o fim do próximo turno dele.",
  "Bengala curva":
    "Derrubada · ao acertar, gaste uma reação para derrubar o alvo.",
  "Chave de roda":
    "Abertura · ao acertar e causar dano, o primeiro aliado que atacar o alvo ganha +2 até o fim do turno seguinte de quem abriu a guarda.",
  Baladeira:
    "Até 9 m. Entre cenas e com material disponível, recupere um degrau de munição até d6.",
  Arco: "Até 36 m. Ao causar dano, reduza o deslocamento do alvo em 3 m até o fim do próximo turno dele.",
  Besta:
    "Até 18 m. Gaste o movimento para preparar. O próximo disparo ganha +2, mesmo que erre.",
  Pistola: "Alcance de 18 m.",
  Espingarda: "Alcance de 9 m.",
  Submetralhadora: "Alcance de 18 m.",
  "Rifle de caça": "Alcance de 36 m.",
};
export const degraus = [4, 6, 8, 10, 12];
export const municao = (i: Item) =>
  Number(/^Munição 1d(4|6|8|10|12)$/.exec(modelo(i).nome)?.[1] || 0);
export const armaCurta = (i: Item) =>
  modelo(i).tipo === "arma" && !disparos[modelo(i).nome];
export const recurso = (i: Item) =>
  municao(i) || (armaCurta(i) ? (i.desgaste ?? 8) : (i.dadoUso ?? 0));
export const nomeRecurso = (i: Item) =>
  municao(i) ? "Munição" : armaCurta(i) ? "Desgaste" : "Uso";
export function consumir(
  itens: Item[],
  indice: number,
  rng: Sorteio = rolar,
  ateQuebrar = false,
) {
  const item = itens[indice],
    d = item && recurso(item);
  if (!degraus.includes(d)) throw Error("Recurso indisponível.");
  const valor = rng(d);
  if (!Number.isInteger(valor) || valor < 1 || valor > d)
    throw Error("Face inválida.");
  const novo = valor <= 2 ? (degraus[degraus.indexOf(d) - 1] ?? 0) : d;
  const lista = itens.slice();
  if (!novo && armaCurta(item) && ateQuebrar && !item.resistiuQuebra) {
    lista[indice] = { ...item, desgaste: 4, resistiuQuebra: true };
    return {
      lista,
      d,
      valor,
      novo: 4,
      texto: "Desgaste d4 [" + valor + "] · Até Quebrar mantém d4",
    };
  }
  if (novo !== d) {
    if (municao(item)) {
      if (!novo) lista.splice(indice, 1);
      else
        lista[indice] = {
          ...item,
          nome: "Munição 1d" + novo,
          modelo: "Munição 1d" + novo,
          espacos: degraus.indexOf(novo) + 1,
        };
    } else if (armaCurta(item)) lista[indice] = { ...item, desgaste: novo };
    else if (!novo) lista.splice(indice, 1);
    else lista[indice] = { ...item, dadoUso: novo };
  }
  const estado =
    novo === d
      ? "mantém d" + d
      : novo
        ? "cai para d" + novo
        : armaCurta(item)
          ? "arma quebrada"
          : "esgotado";
  return {
    lista,
    d,
    valor,
    novo,
    texto: nomeRecurso(item) + " d" + d + " [" + valor + "] · " + estado,
  };
}
export type Multiplicador = 1 | 2 | 3;
export const ajusteDT = { 1: 0, 2: 2, 3: 5 },
  bonusReacao = { 1: 0, 2: 2, 3: 4 };
export type Ataque = {
  indice: number;
  municao: number;
  mult: Multiplicador;
  duas: boolean;
  atributo: Atributo;
  reacao: "nenhuma" | "esquiva" | "bloqueio" | "esquiva20" | "bloqueio20";
  bloqueio: number;
  rd: number;
  segundo: number;
  rdSegundo: number;
  melhoria: number;
};
export const padraoAtaque: Ataque = {
  indice: -1,
  municao: -1,
  mult: 1,
  duas: false,
  atributo: "Conflito",
  reacao: "nenhuma",
  bloqueio: 0,
  rd: 0,
  segundo: 0,
  rdSegundo: 0,
  melhoria: 0,
};
export function prepararAtaque(f: Ficha, a: Ataque, base: number) {
  const itens = inventario(f),
    item = itens[a.indice],
    m = item && modelo(item);
  if (
    a.indice !== -1 &&
    (!item || item.local !== "equipado" || m.tipo !== "arma")
  )
    throw Error("Equipe uma arma para atacar.");
  const nome = m?.nome ?? "Desarmado",
    fixo = disparos[nome] ?? 0;
  if (item && !fixo && !recurso(item)) throw Error("Esta arma está quebrada.");
  if (m?.corpo && dado(f, "Corpo") < m.corpo)
    throw Error("Corpo insuficiente para a arma.");
  if (fixo && (!itens[a.municao] || !municao(itens[a.municao])))
    throw Error("Adicione munição ao inventário para disparar.");
  const mult = fixo ? a.mult : 1;
  const atributo =
    nome === "Florete" && ["Corpo", "Mente"].includes(a.atributo)
      ? a.atributo
      : "Conflito";
  const mod =
    nome === "Marreta" ? 3 : nome === "Bastão reforçado" ? (a.duas ? 2 : 1) : 0;
  const dt = base + ajusteDT[mult] + (a.reacao === "esquiva" ? 2 : 0);
  const preparo = nome === "Besta" && item.preparada ? 2 : 0;
  return {
    nome,
    fixo,
    atributo,
    dt,
    preparo,
    mult,
    mod: mod + a.melhoria,
    habilidade: fixo ? ("Pontaria" as const) : ("Luta" as const),
  };
}
export function impacto(
  f: Ficha,
  a: Ataque,
  r: Rolagem,
  sucesso: boolean,
  total: number,
) {
  const { nome, fixo, mult, mod, preparo } = prepararAtaque(f, a, r.c.dt);
  const evita = a.reacao === "esquiva20" || a.reacao === "bloqueio20";
  const menor = Math.min(r.a.total, r.b.total);
  const bloqueio = a.reacao === "bloqueio";
  const tipo = fixo
    ? "disparo"
    : a.indice === -1 || bloqueio
      ? "desarmado"
      : "armado";
  let bruto = sucesso
    ? dano(tipo, r.a.total, r.b.total, fixo || mod, mult, 0)
    : nome === "Serrote"
      ? mod
      : 0;
  if (tipo === "desarmado" && a.indice >= 0 && sucesso) bruto += mod;
  const reducao = bloqueio && fixo ? a.bloqueio : 0;
  const final = evita ? 0 : Math.max(0, bruto - reducao - a.rd);
  const varredura =
    nome === "Facão" && a.segundo > 0 && sucesso && a.reacao !== "esquiva20";
  const dtSegundo = a.segundo + r.aumento;
  const outro =
    varredura && (total >= dtSegundo || r.natural || r.critico)
      ? Math.max(0, menor - a.rdSegundo)
      : 0;
  const texto = [
    fixo && "×" + mult,
    preparo && "Preparada +2",
    a.reacao === "esquiva" && "Esquiva · DT +2",
    evita && "Defesa natural",
    bloqueio && !fixo && "Bloqueio · menor dado",
    reducao && "Bloqueio −" + reducao,
    a.rd && "RD " + a.rd,
    "Dano " + final,
    varredura && "2º alvo · DT " + dtSegundo + " · dano " + outro,
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    texto,
    final,
    outro,
    desgasta: !fixo && a.indice >= 0 && (final > 0 || outro > 0),
  };
}
