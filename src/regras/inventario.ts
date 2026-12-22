import {
  Florete,
  Marreta,
  Canivete,
  Forcado,
  Bastao,
  Facao,
  Serrote,
  Pa,
  Cassetete,
  Corrente,
  Bengala,
  ChaveRoda,
  Baladeira,
  Arco,
  Besta,
  Pistola,
  Espingarda,
  Submetralhadora,
  Rifle,
  Flashlight,
  Espelho,
  Camera,
  Gravador,
  Radio,
  Binoculars,
  Giz,
  Cable,
  PeCabra,
  Leve,
  Media,
  Pesada,
  Reparos,
  Package,
  Backpack,
  municoes,
  type Icone,
} from "../Icones";
import { dado, type Ficha } from "./ficha";
export type Local = "bolso" | "mochila" | "equipado";
export type Item = {
  nome: string;
  espacos: number;
  local?: Local;
  modelo?: string;
  capacidade?: number;
  usos?: number;
  reparosPendentes?: number;
  desgaste?: number;
  preparada?: boolean;
  dadoUso?: number;
};
export type Modelo = {
  nome: string;
  Icon: Icone;
  info: string;
  custo?: number;
  tipo?: "arma" | "proteção" | "mochila";
  corpo?: number;
};
export const catalogo: Modelo[] = [
  {
    nome: "Mochila",
    Icon: Backpack,
    tipo: "mochila",
    info: "Escolha de 1 a 8 espaços, conforme a mochila.",
  },
  {
    nome: "Lanterna",
    info: "Ilumina até 9 m. Uma vez por cena, teste oposto para cegar.",
    Icon: Flashlight,
    custo: 1,
  },
  {
    nome: "Espelho de bolso",
    info: "Olhe por frestas e esquinas sem sair da cobertura.",
    Icon: Espelho,
    custo: 1,
  },
  {
    nome: "Câmera portátil",
    info: "Visão noturna e registro de imagens.",
    Icon: Camera,
    custo: 1,
  },
  {
    nome: "Gravador",
    info: "Registra vozes e sons para ouvir depois.",
    Icon: Gravador,
    custo: 1,
  },
  {
    nome: "Rádio comunicador",
    info: "Converse no mesmo canal dentro do alcance do sinal.",
    Icon: Radio,
    custo: 1,
  },
  {
    nome: "Binóculo",
    info: "+2 em Investigação para detalhes distantes com linha de visão.",
    Icon: Binoculars,
    custo: 1,
  },
  { nome: "Giz", info: "Marque caminhos e posições.", Icon: Giz, custo: 1 },
  {
    nome: "Corda",
    info: "Ajuda a subir, descer ou puxar algo.",
    Icon: Cable,
    custo: 2,
  },
  {
    nome: "Pé de cabra",
    info: "+2 em Esforço para forçar passagens ou afastar obstáculos.",
    Icon: PeCabra,
    custo: 2,
  },
  {
    nome: "Florete",
    Icon: Florete,
    tipo: "arma",
    info: "Acuidade · Perfuração · +0",
  },
  {
    nome: "Marreta",
    Icon: Marreta,
    tipo: "arma",
    info: "Pesada · Impacto · +3",
    corpo: 8,
  },
  {
    nome: "Canivete",
    Icon: Canivete,
    tipo: "arma",
    info: "Leve · Perfuração · +0",
  },
  {
    nome: "Forcado",
    Icon: Forcado,
    tipo: "arma",
    info: "Alcance Estendido · Perfuração · +0",
  },
  {
    nome: "Bastão reforçado",
    Icon: Bastao,
    tipo: "arma",
    info: "Versátil · Impacto · +1 com uma mão ou +2 com duas",
  },
  { nome: "Facão", Icon: Facao, tipo: "arma", info: "Varredura · Corte · +0" },
  {
    nome: "Serrote",
    Icon: Serrote,
    tipo: "arma",
    info: "Raspão · Corte · +0",
  },
  { nome: "Pá", Icon: Pa, tipo: "arma", info: "Empurrão · Impacto · +0" },
  {
    nome: "Cassetete",
    Icon: Cassetete,
    tipo: "arma",
    info: "Debilitante · Impacto · +0",
  },
  {
    nome: "Corrente",
    Icon: Corrente,
    tipo: "arma",
    info: "Lentidão · Impacto · +0",
  },
  {
    nome: "Bengala curva",
    Icon: Bengala,
    tipo: "arma",
    info: "Derrubada · Impacto · +0",
  },
  {
    nome: "Chave de roda",
    Icon: ChaveRoda,
    tipo: "arma",
    info: "Abertura · Impacto · +0",
  },
  {
    nome: "Baladeira",
    Icon: Baladeira,
    tipo: "arma",
    info: "Impacto · Dano 4 · Curto · Munição improvisada",
  },
  {
    nome: "Arco",
    Icon: Arco,
    tipo: "arma",
    info: "Perfuração · Dano 5 · Longo · Lentidão",
  },
  {
    nome: "Besta",
    Icon: Besta,
    tipo: "arma",
    info: "Perfuração · Dano 6 · Médio · Preparada",
  },
  {
    nome: "Pistola",
    Icon: Pistola,
    tipo: "arma",
    info: "Balístico · Dano 7 · Médio",
  },
  {
    nome: "Espingarda",
    Icon: Espingarda,
    tipo: "arma",
    info: "Balístico · Dano 10 · Curto",
  },
  {
    nome: "Submetralhadora",
    Icon: Submetralhadora,
    tipo: "arma",
    info: "Balístico · Dano 8 · Médio",
  },
  {
    nome: "Rifle de caça",
    Icon: Rifle,
    tipo: "arma",
    info: "Balístico · Dano 9 · Longo",
  },
  ...[4, 6, 8, 10, 12].map((d, i) => ({
    nome: "Munição 1d" + d,
    Icon: municoes[i],
    custo: i + 1,
    info: "Role após cada disparo. Com 1 ou 2, desça um degrau. No d4, acaba.",
  })),
  {
    nome: "Proteção leve",
    tipo: "proteção",
    Icon: Leve,
    corpo: 4,
    info: "2 usos · Deslocamento 9 m",
  },
  {
    nome: "Proteção média",
    tipo: "proteção",
    Icon: Media,
    corpo: 8,
    info: "3 usos · Deslocamento 9 m",
  },
  {
    nome: "Proteção pesada",
    tipo: "proteção",
    Icon: Pesada,
    corpo: 10,
    info: "4 usos · Deslocamento 7,5 m",
  },
  {
    nome: "Kit de Reparos",
    Icon: Reparos,
    info: "3 usos. Gaste um por tentativa de recuperar um uso da proteção entre cenas.",
  },
  {
    nome: "Item personalizado",
    Icon: Package,
    info: "Defina o nome e o volume com a mesa.",
  },
];
export function modelo(i: Item) {
  return (
    catalogo.find((x) => x.nome === (i.modelo || i.nome)) ?? catalogo.at(-1)!
  );
}
export function inventario(f: Ficha): Item[] {
  const itens = f.itens.map((i) => ({ ...i }));
  if (f.mochila && !itens.some((i) => i.capacidade))
    itens.push({
      nome: "Mochila",
      local: "equipado",
      espacos: 0,
      capacidade: f.mochila,
    });
  let livre = 4 - usados(itens, "bolso");
  for (const item of itens)
    if (!item.local) {
      item.local = item.espacos <= livre ? "bolso" : "mochila";
      if (item.local === "bolso") livre -= item.espacos;
    }
  return itens;
}
export const capacidade = (itens: Item[]) =>
  itens.find((i) => i.capacidade)?.capacidade ?? 0;
export const usados = (itens: Item[], l: Local) =>
  itens.reduce((n, i) => n + (i.local === l ? i.espacos : 0), 0);
export function impedimento(f: Ficha, itens: Item[], item: Item) {
  const m = modelo(item);
  if (item.capacidade)
    return capacidade(itens) ? "Já há uma mochila equipada." : "";
  if (item.local === "equipado") {
    if (!m.tipo || m.tipo === "mochila")
      return "Guarde este item nos bolsos ou na mochila.";
    if (m.corpo && dado(f, "Corpo") < m.corpo)
      return "Exige Corpo d" + m.corpo + ".";
    const iguais = itens.filter(
      (x) => x.local === "equipado" && modelo(x).tipo === m.tipo,
    );
    if (
      iguais.length &&
      !(
        m.info.startsWith("Leve ·") &&
        iguais.length === 1 &&
        modelo(iguais[0]).info.startsWith("Leve ·")
      )
    )
      return "Guarde antes o equipamento em uso.";
  } else if (
    item.local &&
    usados(itens, item.local) + item.espacos >
      (item.local === "bolso" ? 4 : capacidade(itens))
  )
    return "Sem espaço neste compartimento.";
  return "";
}
