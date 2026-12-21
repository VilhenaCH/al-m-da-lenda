import {
  Sword,
  Hammer,
  PocketKnife,
  ForkKnife,
  Club,
  Axe,
  Scissors,
  Shovel,
  Wand,
  Link,
  Spline,
  Wrench,
  Target,
  BowArrow,
  Crosshair,
  ScanLine,
  Focus,
  ScanEye,
  Telescope,
  Flashlight,
  ScanFace,
  Camera,
  Mic,
  Radio,
  Binoculars,
  Pencil,
  Cable,
  Pickaxe,
  Shield,
  ShieldHalf,
  ShieldCheck,
  BriefcaseMedical,
  Package,
  Backpack,
  Cylinder,
  type LucideIcon,
} from "lucide-react";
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
  Icon: LucideIcon;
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
    Icon: ScanFace,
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
    Icon: Mic,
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
  { nome: "Giz", info: "Marque caminhos e posições.", Icon: Pencil, custo: 1 },
  {
    nome: "Corda",
    info: "Ajuda a subir, descer ou puxar algo.",
    Icon: Cable,
    custo: 2,
  },
  {
    nome: "Pé de cabra",
    info: "+2 em Esforço para forçar passagens ou afastar obstáculos.",
    Icon: Pickaxe,
    custo: 2,
  },
  {
    nome: "Florete",
    Icon: Sword,
    tipo: "arma",
    info: "Acuidade · Perfuração · +0",
  },
  {
    nome: "Marreta",
    Icon: Hammer,
    tipo: "arma",
    info: "Pesada · Impacto · +3",
    corpo: 8,
  },
  {
    nome: "Canivete",
    Icon: PocketKnife,
    tipo: "arma",
    info: "Leve · Perfuração · +0",
  },
  {
    nome: "Forcado",
    Icon: ForkKnife,
    tipo: "arma",
    info: "Alcance Estendido · Perfuração · +0",
  },
  {
    nome: "Bastão reforçado",
    Icon: Club,
    tipo: "arma",
    info: "Versátil · Impacto · +1 com uma mão ou +2 com duas",
  },
  { nome: "Facão", Icon: Axe, tipo: "arma", info: "Varredura · Corte · +0" },
  {
    nome: "Serrote",
    Icon: Scissors,
    tipo: "arma",
    info: "Raspão · Corte · +0",
  },
  { nome: "Pá", Icon: Shovel, tipo: "arma", info: "Empurrão · Impacto · +0" },
  {
    nome: "Cassetete",
    Icon: Wand,
    tipo: "arma",
    info: "Debilitante · Impacto · +0",
  },
  {
    nome: "Corrente",
    Icon: Link,
    tipo: "arma",
    info: "Lentidão · Impacto · +0",
  },
  {
    nome: "Bengala curva",
    Icon: Spline,
    tipo: "arma",
    info: "Derrubada · Impacto · +0",
  },
  {
    nome: "Chave de roda",
    Icon: Wrench,
    tipo: "arma",
    info: "Abertura · Impacto · +0",
  },
  {
    nome: "Baladeira",
    Icon: Target,
    tipo: "arma",
    info: "Impacto · Dano 4 · Curto · Munição improvisada",
  },
  {
    nome: "Arco",
    Icon: BowArrow,
    tipo: "arma",
    info: "Perfuração · Dano 5 · Longo · Lentidão",
  },
  {
    nome: "Besta",
    Icon: Crosshair,
    tipo: "arma",
    info: "Perfuração · Dano 6 · Médio · Preparada",
  },
  {
    nome: "Pistola",
    Icon: ScanLine,
    tipo: "arma",
    info: "Balístico · Dano 7 · Médio",
  },
  {
    nome: "Espingarda",
    Icon: Focus,
    tipo: "arma",
    info: "Balístico · Dano 10 · Curto",
  },
  {
    nome: "Submetralhadora",
    Icon: ScanEye,
    tipo: "arma",
    info: "Balístico · Dano 8 · Médio",
  },
  {
    nome: "Rifle de caça",
    Icon: Telescope,
    tipo: "arma",
    info: "Balístico · Dano 9 · Longo",
  },
  ...[4, 6, 8, 10, 12].map((d, i) => ({
    nome: "Munição 1d" + d,
    Icon: Cylinder,
    custo: i + 1,
    info: "Role após cada disparo. Com 1 ou 2, desça um degrau. No d4, acaba.",
  })),
  {
    nome: "Proteção leve",
    tipo: "proteção",
    Icon: Shield,
    corpo: 4,
    info: "2 usos · Deslocamento 9 m",
  },
  {
    nome: "Proteção média",
    tipo: "proteção",
    Icon: ShieldHalf,
    corpo: 8,
    info: "3 usos · Deslocamento 9 m",
  },
  {
    nome: "Proteção pesada",
    tipo: "proteção",
    Icon: ShieldCheck,
    corpo: 10,
    info: "4 usos · Deslocamento 7,5 m",
  },
  {
    nome: "Kit de Reparos",
    Icon: BriefcaseMedical,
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
