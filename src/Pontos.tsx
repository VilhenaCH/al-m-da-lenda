import { useAjustes } from "./Ajustes";
import { type KeyboardEvent } from "react";

const coracao =
  "M15 25Q16 17 10 10L18 6L23 16Q25 13 28 12L25 5L31 3L34 10L39 10L41 3L47 5L45 12L49 15L55 10L59 16L52 22L60 23L59 30L53 30C60 39 61 61 56 68Q54 72 48 70C30 67 12 58 7 44Q3 30 15 25Z";
const chama =
  "M32 70C13 68 5 53 9 38Q10 32 16 26Q14 38 21 39C17 23 38 17 30 1C50 11 41 28 49 31Q53 26 51 20C66 40 59 67 32 70Z";
function Coracao() {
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
function Fogo() {
  return (
    <g className="labareda" strokeLinejoin="round" strokeLinecap="round">
      <path d={chama} fill="currentColor" stroke="#ff9389" strokeWidth="2.5" />
      <path
        d="M27 65Q14 53 21 44L27 49Q26 37 36 27Q36 43 44 46L49 40Q54 54 39 64"
        stroke="#6a1a15"
        strokeWidth="3.5"
        fill="none"
      />
      <path
        d="M29 61Q29 54 34 50M27 31L32 23"
        stroke="#ffbcb6"
        strokeWidth="3"
        fill="none"
      />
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
                    <Fogo />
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
