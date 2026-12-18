import "./movimento.css";

const marca = "./marca.svg?v=corvo-facetado";

export function Corvo() {
  return (
    <svg
      className="corvo"
      viewBox="0 0 144 120"
      fill="currentColor"
      aria-hidden="true"
    >
      <use href={marca + "#corpo"} />
      <g className="cabeca">
        <use href={marca + "#cabeca"} />
      </g>
    </svg>
  );
}
