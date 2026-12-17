import "./movimento.css";

const marca = "./marca.svg?v=corvo-inteiro";

export function Corvo() {
  return (
    <svg
      className="corvo"
      viewBox="0 0 128 114"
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
