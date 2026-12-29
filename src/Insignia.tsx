import type { Vantagem } from "./regras/vantagens";
import "./efeitos.css";
import { arte } from "./arteInsignias";
import "./insignias.css";

const gestos: Record<Vantagem, string> = {
  Família: "brasa",
  "Treino Pesado": "peso",
  "Nós Vamos Viver para Sempre": "pulso",
  "Na Minha Frente": "interceptar",
  "Segura Minha Mão": "aperto",
  "Deixa Que Eu Aguento": "receber",
  "Ninguém Fica pra Trás": "passo",
  "Corta Caminho": "trilha",
  "Jogo de Pernas": "esquiva",
  "Vem pro Chão": "queda",
  "Bolso de Emergência": "encaixe",
  "Até Quebrar": "fratura",
  "Mãos Vazias": "socorro",
  "Eu Descanso Depois": "excedente",
  "Eu Pago a Conta": "espinho",
  "No Braço": "gancho",
};
const luz = ["#F0EDE3", "#FFBC52", "#FF5144", "#74D3C5"];
const sombra = ["#282A25", "#3C2C17", "#421D19", "#193834"];
export const estados = [
  "Disponível",
  "Ativa",
  "Usada",
  "Recarga",
  "Bloqueada",
] as const;
export type Estado = (typeof estados)[number];
export const curto = (nome: string) =>
  Object.hasOwn(arte, nome) ? arte[nome][0] : nome;
export function Insignia({
  nome,
  estado = "Disponível",
  fixa = false,
  grau = 0,
  saldo = grau,
}: {
  nome: string;
  estado?: Estado;
  fixa?: boolean;
  grau?: number;
  saldo?: number;
}) {
  const desenho = Object.hasOwn(arte, nome) ? arte[nome] : undefined;
  const [, i, d, k, l] = desenho ?? [
    nome,
    0,
    "M15 76 35 31 76 5 93 8 72 46 48 49 59 55 20 81 3 95Z",
    "M11 86 76 19 39 65Z",
    "",
  ];
  const usada = estado === "Usada" || (!!grau && !saldo),
    fria = usada || estado === "Bloqueada" || estado === "Recarga";
  const c = fria ? "#999e94" : luz[i],
    bg = fria ? "#1b1c19" : sombra[i];
  const forma = grau
    ? "M-30 -47 28 -47 57 0 31 47 -30 47 -57 0Z"
    : "M0 -60 14 -49 18 -47 40 -24 38 -23 58 -2 61 0 45 14 45 17 2 60 -12 49 -48 12 -50 12 -60 0 -35 -26 -30 -28Z";
  return (
    <svg
      className="insignia"
      data-gesto={
        Object.hasOwn(gestos, nome) ? gestos[nome as Vantagem] : undefined
      }
      aria-hidden="true"
      viewBox="-70 -70 140 140"
      data-estado={!nome ? "Vazia" : usada ? "Usada" : estado}
    >
      <path
        d={forma}
        fill={nome ? bg : "#121310"}
        stroke={nome ? c : "#565950"}
        strokeWidth={estado === "Ativa" ? 4 : 2}
        strokeDasharray={nome ? undefined : "8 5"}
      />
      {nome ? (
        <>
          <path
            fill={c}
            opacity=".56"
            d={
              grau
                ? "M-56 0 -31 -46 -16 -45 -34 -30 -27 -32 -51 7ZM56 -1 31 47 12 47 41 17 33 23Z"
                : "M-60 0 -5 -55 -30 -23 -20 -31 -53 7ZM59 0 6 55 19 37 7 45 52 -6ZM-8 -52 0 -60 34 -27 2 -54 -17 -38Z"
            }
          />
          <path
            d={
              grau
                ? "M-26 -38 27 -38 48 0 24 40 -24 40 -47 0Z"
                : "M1 -51 51 0 -1 52 -51 0Z"
            }
            opacity=".54"
            fill="#0b0c0a"
          />
          <g transform="scale(.72) translate(-50 -50)" key={estado}>
            <g className="gesto-base">
              <path data-figura={nome} d={d} fill={fria ? "#91948c" : luz[0]} />
              <path d={k} fill="#121311" />
            </g>
            {l && <path className="gesto-acento" d={l} fill={c} />}
          </g>
          <path
            d="M-31 -12 -12 -21 -19 -16ZM-4 20 37 0 22 10ZM-26 20 -2 7 -13 15Z"
            fill="#0B0C0A"
            opacity=".33"
          />
          {Array.from({ length: grau }, (_, j) => (
            <g key={j}>
              <path
                data-grau={j + 1}
                fill={luz[1]}
                stroke="#111"
                strokeWidth="2"
                transform={"translate(" + (j - (grau - 1) / 2) * 14 + " -48)"}
                d="M-6 5 -2 -6 6 -6 2 5Z"
              />
              <path
                data-uso={j < saldo ? "livre" : "gasto"}
                transform={"translate(" + (j - (grau - 1) / 2) * 22 + " 46)"}
                strokeWidth="3"
                stroke={j < saldo ? luz[1] : "#aab0a4"}
                fill={j < saldo ? luz[1] : "#111"}
                d="M-9 0 0 -9 9 0 0 9Z"
              />
            </g>
          ))}
          {fixa && (
            <g transform="translate(-39 -33)">
              <path
                d="M-13 0 0 -13 13 0 0 13Z"
                fill={luz[1]}
                stroke="#121311"
                strokeWidth="4"
              />
              <path d="M-6 2 4 -5 6 -1 -4 6Z" fill="#161815" />
            </g>
          )}
          {estado === "Ativa" && (
            <path
              fill={c}
              d="M-69 -10 -69 10 -58 0ZM69 -10 69 10 58 0ZM-38 -32 0 -68 40 -28 0 -62Z"
            />
          )}
          {usada && !grau && (
            <>
              <path fill="#0b0c0a" d="M-46 48 25 -31 51 -47 4 11Z" />
              <path fill={c} d="M-46 51 43 -46 47 -47 4 7Z" />
            </>
          )}
          {estado === "Bloqueada" && (
            <path
              fill={c}
              d="M-13 34H13V51H-13ZM-9 34V25L0 19 9 25V34H4V28L0 25 -4 28V34Z"
            />
          )}
          {estado === "Recarga" && (
            <path
              fill={luz[1]}
              d="M-46 23 0 69 49 21 2 59ZM-13 37H13L4 47 13 58H-13L-4 47Z"
            />
          )}
        </>
      ) : (
        <path
          fill="#41453e"
          d="M-11 -38 0 -49 12 -38 0 -45ZM-11 39 0 49 13 36 0 44Z"
        />
      )}
    </svg>
  );
}
