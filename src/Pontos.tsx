import { useAjustes } from "./Ajustes";
import { useId, type KeyboardEvent } from "react";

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
function Chama({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id + "fogo"} x1="0" y1="0" x2=".15" y2="1">
        <stop stopColor="#ffd781" />
        <stop offset=".37" stopColor="#ff9529" />
        <stop offset=".78" stopColor="#f44614" />
        <stop offset="1" stopColor="#b1260d" />
      </linearGradient>
      <linearGradient id={id + "brasa"} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#ffd035" />
        <stop offset="1" stopColor="#fff6bd" />
      </linearGradient>
    </defs>
  );
}
function Fogo({ id }: { id: string }) {
  return (
    <>
      <path className="labareda" fill={"url(#" + id + "fogo)"} d={chama} />
      <path
        className="miolo"
        fill={"url(#" + id + "brasa)"}
        d="M32 69C19 67 15 55 22 43Q23 50 27 49C25 39 35 33 34 24C46 35 37 46 45 46L48 39Q56 61 32 69Z"
      />
      <path fill="#fff7d4" d="M33 68Q20 61 33 46Q32 53 38 56Q41 63 33 68Z" />
      <path
        className="faisca"
        fill="#ffbb50"
        d="M19 20Q14 15 22 7Q21 16 19 20Z"
      />
    </>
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
  const id = useId(),
    vida = tipo === "pv",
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
      {!vida && (
        <svg aria-hidden="true" className="tintas">
          <Chama id={id} />
        </svg>
      )}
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
                    <Fogo id={id} />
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
