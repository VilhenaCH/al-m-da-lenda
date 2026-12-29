import { useState } from "react";
import type { Ficha } from "./regras/ficha";
import { type Vantagem } from "./regras/vantagens";
import { deslocamento } from "./regras/condicoes";
import { Expansao, Presenca } from "./Movimento";

const propostas: Partial<
  Record<Vantagem, (quem: string, alvo: string, f: Ficha) => string>
> = {
  "Eu Pago a Conta": (a, b) =>
    a + " assume a consequência de " + b + " por 1 PA. A falha permanece.",
  "Na Minha Frente": (a, b) =>
    a + " gasta a reação e vira o alvo no lugar de " + b + " antes do ataque.",
  "Segura Minha Mão": (a, b) =>
    a + " gasta a reação. " + b + " marca a ajuda de +2 no teste de Garra.",
  "Deixa Que Eu Aguento": (a, b) =>
    a +
    " recebe o Pavor no lugar de " +
    b +
    ". O mestre ajusta os dados no escudo.",
  "Nós Vamos Viver para Sempre": (a, b) =>
    a + " anula o dano de um acerto. " + b + " marca Sangrando.",
  "Ninguém Fica pra Trás": (a, b, f) =>
    a +
    " gasta ação, movimento e reação para levar " +
    b +
    " até " +
    (deslocamento(f) / 2).toLocaleString("pt-BR") +
    " m.",
  "Eu Descanso Depois": (a, b) =>
    a +
    " oferece a " +
    b +
    " os PV que sobraram da pausa, até o máximo do aliado.",
};
export function Combinar({ nome, f }: { nome: Vantagem; f: Ficha }) {
  const [aberto, abrir] = useState(false),
    [alvo, escrever] = useState("");
  const proposta = propostas[nome];
  if (!proposta) return null;
  return (
    <div className="combinar">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => abrir(!aberto)}
      >
        Combinar com a mesa
      </button>
      <Presenca>
        {aberto && (
          <Expansao>
            <label>
              Aliado
              <input
                maxLength={90}
                value={alvo}
                onChange={(e) => escrever(e.target.value)}
                placeholder="Nome do personagem"
              />
            </label>
            <p>
              {proposta(
                f.nome || "Meu personagem",
                alvo.trim() || "um aliado",
                f,
              )}
            </p>
            <small>
              Proposta para falar na mesa. Nada é enviado ou aplicado.
            </small>
          </Expansao>
        )}
      </Presenca>
    </div>
  );
}
