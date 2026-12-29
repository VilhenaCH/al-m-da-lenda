import { useAjustes } from "./Ajustes";
import { type KeyboardEvent } from "react";

const coracao =
  "M15 25Q16 17 10 10L18 6L23 16Q25 13 28 12L25 5L31 3L34 10L39 10L41 3L47 5L45 12L49 15L55 10L59 16L52 22L60 23L59 30L53 30C60 39 61 61 56 68Q54 72 48 70C30 67 12 58 7 44Q3 30 15 25Z";
const chama =
  "M32 70C13 68 5 53 9 38Q10 32 16 26Q14 38 21 39C17 23 38 17 30 1C50 11 41 28 49 31Q53 26 51 20C66 40 59 67 32 70Z";
export function Coracao() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        fill="currentColor"
        stroke="#ff8975"
        strokeWidth="2.5"
        d={coracao}
      />
      <path
        d="M16 25Q29 23 34 36C38 46 34 52 47 64M35 38Q41 28 52 30M37 50L26 46M23 25Q25 18 31 16"
        fill="none"
        stroke="#721e22"
        strokeWidth="3.4"
      />
      <path
        d="M12 40Q11 31 20 30M40 21L43 16"
        fill="none"
        stroke="#ffad90"
        strokeWidth="3"
      />
    </g>
  );
}
// Cada quadro mantém a raiz do fogo no mesmo lugar. O calor sobe pelo miolo
// e altera o contorno em outro ritmo, sem mover o marcador inteiro.
const borda = [
  "M32 70C11 68 1 50 15 26C14 36 20 42 20 35C19 21 36 20 29 2C48 13 40 27 48 34C52 31 53 26 52 21C67 43 56 68 32 70Z",
  "M32 70C9 68 4 50 12 34C14 42 21 47 21 35C26 24 22 14 39 8C32 23 49 26 44 40C52 38 52 29 55 27C65 46 55 68 32 70Z",
  "M32 70C10 68 2 46 19 20C14 37 25 42 23 29C23 17 40 15 37 1C50 18 36 29 46 34C50 34 54 20 48 15C68 34 56 68 32 70Z",
  "M32 70C10 68 3 48 11 29C16 39 22 40 21 31C21 22 33 21 26 12C43 16 47 24 43 37C52 33 49 25 50 21C69 43 53 68 32 70Z",
  "M32 70C11 68 1 50 17 23C15 34 22 41 23 32C28 20 35 18 24 4C46 12 36 24 47 29C50 25 50 21 48 17C64 36 58 68 32 70Z",
];
const calor = [
  "M32 68C19 67 11 52 19 39Q19 48 26 45Q23 35 36 22Q33 36 46 45Q50 45 51 38C56 55 48 66 32 68Z",
  "M32 68C15 65 16 48 21 34Q21 48 28 43Q32 35 27 20Q46 35 41 49Q45 51 51 44C52 57 47 66 32 68Z",
  "M32 68C19 67 14 54 17 43Q21 52 25 50Q19 39 35 30Q33 38 42 42Q46 42 48 33C58 52 44 67 32 68Z",
];
function Fogo({ animar, i }: { animar: boolean; i: number }) {
  function onda(quadros: string[], cor: string, tempo: number) {
    return (
      <path d={quadros[0]} fill={cor}>
        {animar && (
          <animate
            attributeName="d"
            values={[...quadros, quadros[0]].join(";")}
            begin={-i * 0.27 + "s"}
            dur={tempo + i * 0.041 + "s"}
            repeatCount="indefinite"
          />
        )}
      </path>
    );
  }
  return (
    <g className="labareda">
      {onda(borda, "#ff4a24", 1.03)}
      {onda(calor, "#ff9f28", 0.64)}
      <path
        fill="#ffedab"
        d="M32 67Q19 61 30 49L32 55Q37 49 36 42Q53 61 32 67Z"
      />
      {animar &&
        [14, 49].map((x, j) => (
          <path key={x} d="M0 3Q-4 1 0 -5Q4 1 0 3Z" fill="#ffbc53" opacity="0">
            <animateMotion
              begin={-(i * 0.31 + j * 0.68) + "s"}
              dur={1.3 + j * 0.27 + "s"}
              repeatCount="indefinite"
              path={
                "M" +
                x +
                " 39q" +
                (j ? -12 : 10) +
                " -19 " +
                (j ? 3 : 5) +
                " -37"
              }
            />
            <animate
              attributeName="opacity"
              values="0;1;0;0"
              keyTimes="0;.2;.53;1"
              begin={-(i * 0.31 + j * 0.68) + "s"}
              dur={1.3 + j * 0.27 + "s"}
              repeatCount="indefinite"
            />
          </path>
        ))}
    </g>
  );
}
type Props = {
  tipo: "pv" | "pa";
  nome: string;
  n: number;
  max: number;
  set: (n: number) => void;
};
export function Pontos({ tipo, nome, n, max, set }: Props) {
  const { pontos, som } = useAjustes();
  const vida = tipo === "pv",
    sigla = tipo.toUpperCase();
  function escolher(valor: number) {
    if (valor !== n) som.gesto(tipo);
    set(valor);
  }
  function tecla(e: KeyboardEvent<HTMLButtonElement>) {
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowUp: 1,
      ArrowRight: 1,
      Home: -n,
      End: max - n,
    };
    if (!Object.hasOwn(delta, e.key)) return;
    e.preventDefault();
    const numero = Math.max(0, Math.min(max, n + delta[e.key]));
    escolher(numero);
    const alvo = e.currentTarget.parentElement?.children[
      Math.max(0, numero - 1)
    ] as HTMLButtonElement;
    alvo?.focus();
  }
  return (
    <div
      data-animar={pontos}
      className={"pontos " + tipo}
      role="group"
      aria-label={nome}
    >
      <div className="cabecalho-pontos">
        <span>{nome}</span>

        <output aria-live="polite">
          {n}
          <small>
            {" "}
            / {max} {sigla}
          </small>
        </output>
      </div>
      <div className="marcadores">
        {Array.from({ length: max }, (_, i) => {
          const numero = i + 1;
          const dica =
            numero === n
              ? "Retirar 1 " + sigla
              : "Definir " + numero + " " + sigla;
          return (
            <button
              type="button"
              key={numero}
              aria-label={numero + " " + sigla}
              aria-description={dica}
              title={dica}
              aria-pressed={numero <= n}
              tabIndex={numero === Math.max(n, 1) ? 0 : -1}
              onKeyDown={tecla}
              onClick={() => escolher(numero === n ? n - 1 : numero)}
            >
              <svg viewBox="0 0 66 74" aria-hidden="true">
                {numero <= n ? (
                  vida ? (
                    <Coracao />
                  ) : (
                    <Fogo animar={pontos} i={i} />
                  )
                ) : (
                  <path
                    d={vida ? coracao : chama}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
