import { Play, Pause } from "lucide-react";
import { useId, type KeyboardEvent } from "react";

function Anatomia({ id }: { id: string }) {
  const tinta = (parte: string) => "url(#" + id + parte + ")";
  return (
    <defs>
      <radialGradient id={id + "musculo"} cx=".35" cy=".31" r=".76">
        <stop stopColor="#ff8b75" />
        <stop offset=".3" stopColor="#f8423a" />
        <stop offset=".64" stopColor="#bd101e" />
        <stop offset=".9" stopColor="#740e1b" />
        <stop offset="1" stopColor="#400f18" />
      </radialGradient>
      <linearGradient id={id + "aorta"} x1="0" y1="0" x2=".8" y2=".5">
        <stop stopColor="#ffb39a" />
        <stop offset=".5" stopColor="#ed5644" />
        <stop offset="1" stopColor="#8b1e24" />
      </linearGradient>
      <linearGradient id={id + "veia"} x1="0" y1="0" x2="1" y2=".7">
        <stop stopColor="#c7dadd" />
        <stop offset=".38" stopColor="#7199ae" />
        <stop offset=".82" stopColor="#304754" />
        <stop offset="1" stopColor="#152738" />
      </linearGradient>
      <g id={id + "orgao"} strokeLinecap="round" strokeLinejoin="round">
        <path
          fill={tinta("veia")}
          stroke="#b5d7e2"
          strokeWidth=".8"
          d="M15 31Q16 18 11 9L19 6Q24 14 24 23L28 27Z"
        />
        <path
          fill={tinta("aorta")}
          stroke="#ff9079"
          strokeWidth="1.1"
          d="M22 29C19 20 20 16 25 11L22 5L27 3L30 8L34 7L34 1L40 2L39 8L43 10L47 5L51 9L47 14Q53 22 49 31L40 30C43 19 38 16 34 17C29 18 30 24 33 29Z"
        />
        <path
          fill="#561220"
          d="M25 12Q32 7 41 11Q31 10 25 16ZM32 23C37 22 39 19 35 17Q42 17 41 26Z"
        />
        <path
          fill={tinta("musculo")}
          stroke="#eb7463"
          strokeWidth="1.2"
          d="M18 22C9 21 4 30 6 43C8 57 26 67 45 70C54 72 58 69 58 61C59 47 57 31 48 25C39 19 27 28 18 22Z"
        />
        <path
          fill="#6a0a1e"
          d="M6 41Q19 43 25 32Q26 33 28 35C39 35 42 57 54 67C40 60 42 46 26 40Q16 46 6 41Z"
        />
        <path
          fill={tinta("musculo")}
          d="M9 40Q19 38 22 32C28 19 11 17 8 30Q6 35 9 40ZM33 34Q40 32 47 27Q55 35 54 48Q51 38 44 35Z"
        />
        <path
          fill={tinta("veia")}
          stroke="#c1d5da"
          strokeWidth=".85"
          d="M21 34C30 30 25 19 45 17L55 14L58 20L46 23L55 24L55 29L42 27C35 27 36 36 28 40Z"
        />
        <path
          fill="none"
          stroke="#fff2d9"
          strokeWidth="1.5"
          opacity=".76"
          d="M29 29Q32 22 42 21M12 29L15 26M29 13L34 11M20 48Q22 52 29 56"
        />
        <path
          fill="none"
          stroke="#5a0b1c"
          strokeWidth="2.3"
          d="M29 37Q39 40 42 50Q44 60 52 66M39 46Q39 53 35 58M39 44Q47 41 51 46M17 42Q20 44 20 51"
        />
        <path
          fill="none"
          stroke="#ff9471"
          strokeWidth="1.35"
          d="M23 36Q34 34 42 47T54 63M35 40Q31 44 32 51M40 44Q44 40 51 43M46 55L52 52L54 48M40 51L37 57L40 63M17 41Q25 42 27 49"
        />
        <path
          fill="#ffb39a"
          opacity=".48"
          d="M10 44C14 53 22 57 30 60Q16 52 15 44ZM47 30Q55 34 55 47Q52 37 47 30Z"
        />
      </g>
    </defs>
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
      <path
        className="labareda"
        fill={"url(#" + id + "fogo)"}
        d="M32 70C13 68 5 53 9 38Q10 32 16 26Q14 38 21 39C17 23 38 17 30 1C50 11 41 28 49 31Q53 26 51 20C66 40 59 67 32 70Z"
      />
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
  animar?: boolean;
  alternar?: () => void;
  tipo: "pv" | "pa";
  nome: string;
  n: number;
  max: number;
  set: (n: number) => void;
};
export function Pontos({ tipo, nome, n, max, set, animar, alternar }: Props) {
  const id = useId(),
    vida = tipo === "pv",
    sigla = tipo.toUpperCase();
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
    set(numero);
    const alvo = e.currentTarget.parentElement?.children[
      Math.max(0, numero - 1)
    ] as HTMLButtonElement;
    alvo?.focus();
  }
  return (
    <div className={"pontos " + tipo} role="group" aria-label={nome}>
      <svg aria-hidden="true" className="tintas">
        {vida ? <Anatomia id={id} /> : <Chama id={id} />}
      </svg>
      <div className="cabecalho-pontos">
        <span>{nome}</span>
        {alternar && (
          <button
            className="mover-pontos"
            type="button"
            aria-label={animar ? "Pausar animação dos pontos" : "Animar pontos"}
            title={animar ? "Pausar animação dos pontos" : "Animar pontos"}
            onClick={alternar}
          >
            {animar ? <Pause /> : <Play />}
          </button>
        )}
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
              onClick={() => set(numero === n ? n - 1 : numero)}
            >
              <svg viewBox="0 0 66 74" aria-hidden="true">
                {vida ? <use href={"#" + id + "orgao"} /> : <Fogo id={id} />}
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
