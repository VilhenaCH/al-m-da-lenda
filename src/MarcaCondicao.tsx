import { grauCondicao } from "./regras/condicoes";
import { useState } from "react";
import { Janela } from "./ui";
import {
  condicoes,
  type Condicao,
  type impactos,
  type marcasParanormais,
} from "./regras/condicoes";
import "./efeitos.css";
type Marca = Condicao | (typeof marcasParanormais)[number]["nome"];
// Silhuetas em dois planos. O segundo traço assinala a causa ou a direção do efeito.
const formas: Record<Marca, [string, string]> = {
  Caído: [
    "M1 20 9 17 13 13 18 15 16 18 22 19 23 22 2 22ZM3 8 8 7 10 11 6 15 2 13Z",
    "M12 1 16 3 15 7 21 5 13 12 9 5 12 6Z",
  ],
  Agarrado: [
    "M11 1H16L15 9 22 7 23 13 18 17 17 23H11L10 15 5 14 3 9 10 11Z",
    "M1 6 8 5 14 10 13 12 8 9 12 14 11 16 6 12 9 17 8 19 1 14Z",
  ],
  Imobilizado: [
    "M6 1 9 2 8 9H15L16 2 19 1 20 15 16 23H8L4 14Z",
    "M1 8 23 14 23 17 1 11ZM2 16 22 6 22 9 2 19Z",
  ],
  Lento: [
    "M4 2H15L14 11 22 15 23 19H6L4 15Z",
    "M1 20H22L19 23H4ZM1 11H8L5 13H1Z",
  ],
  Paralisado: [
    "M9 1H15L16 6 12 9 8 6ZM4 10 12 9 20 10 18 19 15 14 15 23H9V14L6 19Z",
    "M3 1 1 9 6 7 4 15 10 4 5 5ZM21 1 23 8 19 6 21 13 15 4 20 5Z",
  ],
  Cegado: [
    "M1 12Q12 -2 23 12Q12 26 1 12ZM6 12Q12 19 18 12Q12 5 6 12Z",
    "M1 22 20 1 23 2 6 22Z",
  ],
  Surdo: [
    "M5 9Q4 1 13 1Q25 3 18 15L13 22 8 23 6 18 11 19 15 13Q21 4 12 4L8 9ZM10 11 14 8 13 13 8 16Z",
    "M1 20 21 2 23 4 4 22Z",
  ],
  Ofuscado: [
    "M1 15Q11 6 23 15L14 20 7 19ZM7 15L12 17 17 15 12 13Z",
    "M10 1 14 1 12 11ZM1 5 5 4 8 11ZM23 5 16 11 19 4Z",
  ],
  Desprevenido: [
    "M4 2H10L12 7 7 10 3 7ZM1 12 9 10 14 15 12 23H3Z",
    "M22 2 16 6 19 8 11 14 22 10 21 7Z",
  ],
  Apavorado: [
    "M3 7 9 2 17 3 21 8 17 21 10 23 5 17ZM6 9 10 12 10 8ZM18 8 13 10 14 13Z",
    "M8 19 11 14 14 15 16 19ZM1 1 5 4 2 6ZM23 1 21 6 19 4Z",
  ],
  Trauma: [
    "M2 6 8 2 12 6 9 12 13 13 10 21 2 13ZM14 6 18 2 23 6 22 13 13 21 16 11 12 10Z",
    "M15 1 12 9 17 10 10 23 13 12 8 12Z",
  ],
  Enlouquecido: [
    "M2 10 6 2 18 1 22 11 18 9 15 5 8 5 6 12 12 17 18 15 22 13 17 21 9 22 3 17Z",
    "M7 10 11 6 17 7 18 13 12 16 9 12 13 10 13 13 16 11 13 8Z",
  ],
  Atordoado: [
    "M5 12 12 9 19 12 17 20 12 23 6 19Z",
    "M1 4 11 6 14 1 16 6 23 4 18 9 13 7 6 10Z",
  ],
  Confuso: [
    "M6 8 7 3 16 2 20 7 17 12 13 14 13 17H9V12L15 8 14 6 10 6 9 9ZM9 19H14V23H9Z",
    "M1 8 5 12 3 16ZM22 12 19 17 23 19Z",
  ],
  Fascinado: [
    "M1 15 6 10 6 14 11 17 16 13 15 19 9 23Z",
    "M16 1 18 6 23 8 18 10 16 15 14 10 9 8 14 6Z",
  ],
  Morrendo: [
    "M1 7 7 2 12 6 17 2 23 7 21 14 12 22 3 14Z",
    "M0 12H7L10 6 13 16 15 11H24V14H17L13 20 10 12 9 15H0Z",
  ],
  Inconsciente: [
    "M1 15 7 17 12 14 17 17 23 14 20 20 13 21 8 23 2 20Z",
    "M4 2H18L10 9H19L18 12H3L11 5H4Z",
  ],
  "Ferimento temporário": [
    "M2 16 15 2 21 3 23 8 9 22 3 21ZM7 13 12 18 17 12 12 7Z",
    "M11 9 15 12 12 16 9 13Z",
  ],
  Sangrando: [
    "M11 1 13 8 17 13 17 19 12 23 5 22 2 16 5 10ZM5 15 6 20 10 21Z",
    "M20 6 23 12 21 15 18 13Z",
  ],
  "Em chamas": [
    "M5 21 1 15 4 8 7 13 10 7 9 1 17 6 18 12 22 8 21 18 16 23Z",
    "M8 21 8 16 11 18 13 10 17 18 14 23Z",
  ],
  Fatigado: ["M2 6H20V10H23V15H20V19H2ZM5 9V16H17V9Z", "M6 10H9V15H6Z"],
  Exausto: [
    "M1 6H9L6 9H4V16H9L7 19H1ZM15 6H20V10H23V15H20V19H13L16 16H17V9H13Z",
    "M14 1 6 13 11 13 8 23 17 10 12 10Z",
  ],
  Enjoado: [
    "M3 5 8 1 15 3 17 9 22 13 16 14 12 19 9 16 4 17Z",
    "M13 16 22 19 21 22 16 20 12 23Z",
  ],
  Envenenado: [
    "M7 2H17V5H15V10L23 20 21 22H3L1 20 9 10V5H7ZM11 5V11L5 19H19L13 11V5Z",
    "M10 13 16 15 19 19H5Z",
  ],
  Doente: [
    "M9 3Q12 -1 15 3V13Q22 22 12 23Q2 22 9 13ZM11 4V16H13V4Z",
    "M11 9H13V16L16 18 12 21 8 18 11 16ZM17 5H23V7H17ZM17 10H21V12H17Z",
  ],
  Estigma: [
    "M1 12 12 5 23 12 12 18ZM7 12 12 14 17 12 12 9Z",
    "M11 6 7 1 14 4 12 12 17 22 10 19Z",
  ],
  Amálgama: ["M1 2 11 6 10 15 5 20 2 12Z", "M22 3 12 8 11 22 19 17Z"],
  "Face queimada": [
    "M3 6 11 1 9 22 4 17ZM5 9 8 12 8 8Z",
    "M14 1 21 8 18 17 12 22 16 13 12 14 16 7Z",
  ],
  Peculiaridade: [
    "M3 2H18L22 19 7 23ZM6 5 9 19 19 17 16 5Z",
    "M12 6 17 12 12 17 9 12Z",
  ],
};
export function MarcaCondicao({ nome }: { nome: Marca }) {
  const [d, acento] = Object.hasOwn(formas, nome)
    ? formas[nome]
    : formas.Peculiaridade;
  const cor = condicoes.find((c) => c.nome === nome)?.grupo;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="marca-condicao"
      data-condicao={nome}
      width="24"
      height="24"
    >
      <path fillRule="evenodd" fill="currentColor" d={d} />
      <path
        d={acento}
        fill={
          cor === "Mente e Pavor" || !cor
            ? "#74d3c5"
            : cor === "Posição e percepção"
              ? "#ffbc52"
              : "#ff5144"
        }
      />
    </svg>
  );
}
export function ExplicarDT({
  teste,
  base,
  efeitos,
}: {
  teste: string;
  base: number;
  efeitos: ReturnType<typeof impactos>;
}) {
  const [aberto, abrir] = useState(false);
  const maior = efeitos[0]?.valor;
  if (!maior) return null;
  const total = base + maior;
  return (
    <>
      <button
        type="button"
        className="ver-penalidade"
        aria-label={"Explicar DT " + total + " de " + teste}
        onClick={() => abrir(true)}
      >
        <MarcaCondicao nome={efeitos[0].nome} />
        DT {total}
      </button>
      {aberto && (
        <Janela titulo={teste} fechar={() => abrir(false)}>
          <div className="conta-dt">
            <strong aria-label={"DT " + total}>
              {base} + {maior} = {total}
            </strong>
            <small>Vale apenas a maior penalidade.</small>
            {efeitos.map(({ nome, valor }) => (
              <details key={nome}>
                <summary>
                  <MarcaCondicao nome={nome} />
                  <span>{nome}</span>
                  <b>{grauCondicao(valor)}</b>
                </summary>
                <p>{condicoes.find((x) => x.nome === nome)?.texto}</p>
              </details>
            ))}
          </div>
        </Janela>
      )}
    </>
  );
}
