import { BicepsFlexed, Brain, HeartPulse, Swords, Drama } from "lucide-react";
import type { Atributo } from "./regras/catalogo";
const icones = {
  Corpo: BicepsFlexed,
  Mente: Brain,
  Garra: HeartPulse,
  Conflito: Swords,
  Carisma: Drama,
};
export function IconeAtributo({ a }: { a: Atributo }) {
  const Icon = icones[a];
  return <Icon aria-hidden="true" className="icone-atributo" />;
}
