import { Cloud, Minus, Plus } from "./Icones";
import { useAjustes } from "./Ajustes";
export function SinalEnvio() {
  const { suave } = useAjustes();
  return suave ? (
    <span className="pulso-envio" aria-hidden="true">
      <i>..:|:/+:</i>
    </span>
  ) : (
    <Cloud aria-hidden="true" />
  );
}
const ramos = [
  "M-2 -9 6 -24 -13 -39 -6 -23 -12 -7Z",
  "M4 11 -8 25 10 38 0 23 14 8Z",
  "M-14 -2 -36 -13 -38 -32 -30 -17 -21 -15 -30 -25 -6 -10Z",
  "M14 2 36 13 38 32 30 17 21 15 30 25 6 10Z",
  "M7 -8 27 -28 38 -29 19 -11 45 -19 31 -4Z",
  "M-7 8 -27 28 -38 29 -19 11 -45 19 -31 4Z",
];
export function Ruido({
  tipo,
}: {
  tipo: "ritual" | "explosao" | "perigo" | "pavor" | "critico";
}) {
  const { suave } = useAjustes();
  if (!suave) return null;
  return (
    <span aria-hidden="true" className={"ruido " + tipo}>
      <i>
        {tipo === "pavor"
          ? "</!> / : # ! : / </!>"
          : tipo === "critico"
            ? "// + + * + + //"
            : tipo === "ritual"
              ? ".. / : # | : . / : ## / :"
              : "../ . : / | # : / . /.."}
      </i>
      <i>
        {tipo === "perigo"
          ? "//!! : ./! // !! / .///"
          : ":: # / ### / # :: . :: |"}
      </i>
    </span>
  );
}
export function Estigma({
  nivel,
  mudar,
}: {
  nivel: number;
  mudar: (n: number) => void;
}) {
  return (
    <section className="estigma" aria-label="Estigma">
      <div className="tatuagem" key={nivel}>
        <svg viewBox="-50 -46 100 92" aria-hidden="true">
          <path
            fill={nivel ? "currentColor" : "#3c4c48"}
            fillRule="evenodd"
            d="M-30 0 0 -12 30 0 0 14Z M-16 0 0 -6 16 0 0 8Z"
          />
          {ramos.map((d, i) => (
            <path
              key={i}
              data-ramo={i < nivel ? "aceso" : "latente"}
              d={d}
              fill={i < nivel ? "currentColor" : "#303b38"}
            />
          ))}
        </svg>
        {nivel > 0 && <Ruido tipo="ritual" />}
      </div>
      <div className="exposicao">
        <strong>Exposição</strong>
        <span aria-live="polite">{nivel} / 6</span>
        <div aria-hidden="true">
          {ramos.map((_, j) => (
            <i
              key={j}
              data-aceso={j < nivel}
              data-marco={[2, 4, 5].includes(j)}
            />
          ))}
        </div>
        <button
          type="button"
          disabled={!nivel}
          aria-label="Reduzir Exposição"
          onClick={() => mudar(nivel - 1)}
        >
          <Minus />
        </button>
        <button
          type="button"
          disabled={nivel >= 6}
          aria-label="Aumentar Exposição"
          onClick={() => mudar(nivel + 1)}
        >
          <Plus />
        </button>
      </div>
    </section>
  );
}
