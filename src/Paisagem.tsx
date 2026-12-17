import { useEffect, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

function Ave({ x, y, tamanho }: { x: number; y: number; tamanho: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${tamanho})`}>
      <g className="ave">
        <path
          className="asa distante"
          d="M-2 0Q1-6 6-8L16-9 13-7 16-7 11-5Q5-4 2 1Z"
        />
        <path d="M-10 1l4-1.5 4-.8Q1-3 4-1L7 0 3 1Q0 3-5 1L-10 3Z" />
        <path
          className="asa proxima"
          d="M2 1Q-1-7-7-8L-17-9 -13-7 -16-7 -12-5 -14-5Q-7-4-2 1Z"
        />
      </g>
    </g>
  );
}

// Silhuetas determinísticas. A paisagem não consome os sorteios da mesa.
function bosque(camada: number) {
  let s = 79 + camada;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const y = (x: number) =>
    130 +
    camada * 35 +
    Math.sin(x / 77 + camada * 3) * 18 +
    Math.sin(x / 39) * 7 -
    Math.max(0, x - 790) * 0.36;
  let linha = "M0 270";
  const arvores = [];
  for (let x = 0; x < 1130; x += 3 + Math.round(rnd() * 5)) {
    const base = y(x),
      alto =
        (0.21 + rnd() ** 2) * (20 + camada * 14 + Math.max(0, x - 765) * 0.42);
    linha += " L" + x + " " + Math.round(base);
    arvores.push(
      <use
        key={x}
        href="#pinho"
        transform={
          "translate(" +
          x +
          " " +
          Math.round(base + 3) +
          ") scale(" +
          (alto / 100).toFixed(2) +
          ")"
        }
      />,
    );
  }
  return (
    <g key={camada} fill={["#444642", "#30312e", "#1c1e1b", "#0b0c0a"][camada]}>
      <path d={linha + " V270Z"} />
      {arvores}
    </g>
  );
}
const paisagem = (
  <svg
    className="land"
    viewBox="0 0 1060 250"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="nevoa" x2="0" y2="1">
        <stop stopColor="#131410" />
        <stop offset=".68" stopColor="#71736a" />
        <stop offset="1" stopColor="#252621" />
      </linearGradient>
      <radialGradient id="bruma">
        <stop stopColor="#c1c4bd" stopOpacity=".2" />
        <stop offset="1" stopColor="#c1c4bd" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sombra">
        <stop stopColor="#0b0c0a" />
        <stop offset=".46" stopColor="#0b0c0a" stopOpacity=".63" />
        <stop offset=".7" stopColor="#0b0c0a" stopOpacity="0" />
      </linearGradient>
      <path
        id="pinho"
        d="M-1 1v-12l-19 2 8-8-5 1 10-9-12 3 10-10-5 2 9-11-10 5 6-9-4 1 8-10-8 4 7-10-4 2 7-11-5 2 6-13-3 3 5-23 4 21-2-1 6 15-5-3 6 12-5-2 8 11-8-3 8 10-5-1 8 10-11-5 12 15-7-3 9 11-6-1 8 8-12-4 11 8-19-1V1Z"
      />
    </defs>
    <path fill="url(#nevoa)" d="M0 0H1060V250H0Z" />
    <circle cx="698" cy="104" r="79" fill="#ff3b30" />
    <g className="nuvens" fill="#0b0c0a" opacity=".32">
      <path d="m515 66 103-6 40 4 110 2-113 4-23-2ZM710 90l76-4 48 2 120 2-199 3ZM551 109l81-6 35 4 55 1-85 3Z" />
    </g>
    <path
      fill="#555750"
      d="M0 154 299 90 420 115 502 70 551 77 570 72 651 117 766 135 829 93 882 104 961 32 1060 49V250H0Z"
    />
    <g className="bando" fill="#0b0c0a">
      <Ave x={0} y={58} tamanho={0.66} />
      <Ave x={32} y={43} tamanho={0.85} />
      <Ave x={69} y={60} tamanho={0.75} />
    </g>
    {bosque(0)}
    <ellipse
      className="neblina alta"
      fill="url(#bruma)"
      cx="651"
      cy="127"
      rx="170"
      ry="19"
    />
    {bosque(1)}
    <g className="neblina baixa" fill="url(#bruma)">
      <ellipse cx="535" cy="170" rx="145" ry="24" />
      <ellipse cx="705" cy="155" rx="106" ry="15" />
      <ellipse cx="872" cy="125" rx="72" ry="12" />
    </g>
    <g stroke="#10110e" fill="#10110e">
      <path
        d="M752 201 766 81h43l12 110M770 81l-12 116m45-116 12 116m-52-93 48 39-53 43m51-84-47 42 51 36M762 107h51M757 144h59"
        fill="none"
        strokeWidth="4"
      />
      <path d="M748 79h79v6h-79zM761 78V53h52v25M752 55l36-15 35 15Z" />
      <path
        d="M805 50V9m-5 12h10m-8-6h7m-43 36V26M750 80V68h74v11m-68 0V68m62 0v10M809 83l32 56h-25M804 83l32 56"
        strokeWidth="2"
        fill="none"
      />
      <path
        className="janelas"
        fill="#ff3b30"
        d="M766 58h9v9h-9zM777 58h9v9h-9zM788 58h9v9h-9z"
      />
      <path
        fill="none"
        d="M808 74q75 56 165-4M808 74q75 64 165-4M767 72q-97 93-252 73"
      />
    </g>
    {bosque(2)}
    {bosque(3)}
    <path fill="url(#sombra)" d="M0 0H1060V250H0Z" />
  </svg>
);

export function Cena({ children }: { children: ReactNode }) {
  const [preferencia] = useState(() =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)"),
  );
  const [pausada, pausar] = useState(preferencia?.matches ?? false);
  useEffect(() => {
    const atualizar = () => pausar(preferencia?.matches ?? false);
    preferencia?.addEventListener("change", atualizar);
    return () => preferencia?.removeEventListener("change", atualizar);
  }, [preferencia]);
  const acao = pausada ? "Retomar animações" : "Pausar animações";
  return (
    <section className={pausada ? "hero pausada" : "hero"}>
      {paisagem}
      {children}
      <button
        type="button"
        className="controle-cena"
        aria-label={acao}
        title={acao}
        onClick={() => pausar(!pausada)}
      >
        {pausada ? <Play /> : <Pause />}
      </button>
    </section>
  );
}
