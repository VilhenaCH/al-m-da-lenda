import { Menu } from "./Menu";
import { Ellipsis } from "./Icones";
import { Cartao } from "./Movimento";
import { ChevronRight, Pencil, Trash2, Users, Shield, Contact } from "./Icones";
import { imagemSegura } from "./Fotos";
import type { Campanha } from "./campanha";

export const circulos = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
];

function Serra({ id }: { id: string }) {
  const tom = Array.from(id).reduce((a, b) => a + b.charCodeAt(0), 0) % 3;
  return (
    <svg
      viewBox="0 0 360 112"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect
        width="360"
        height="112"
        fill={["#383936", "#4a4b48", "#2c2d2b"][tom]}
      />
      <circle cx={[245, 196, 140][tom]} cy="56" r="44" fill="#FF3B30" />
      <path
        d="M0 68L53 53 118 67 172 46 219 60 279 70 360 39V112H0Z"
        fill="#252722"
      />
      <path d="M0 51L81 70 141 66 238 90 316 59 360 64V112H0Z" fill="#181b18" />
      <path
        d="M170 25q9 0 11 4 3-7 13-7-9 3-12 12ZM199 36q5 0 8 3 2-4 8-5-5 3-7 9Z"
        fill="#111310"
      />
      <g fill="#0e100f">
        <path d="M276 39l21-9 21 9h-6v13h7v4h-44v-4h7V39Z" />
        <path
          d="M284 54l-6 40m32-40 6 40m-32-38 30 26m-4-26-31 26m0-6h36"
          stroke="#0e100f"
          strokeWidth="4"
        />
        <path d="M285 41h7v6h-7zm10 0h7v6h-7z" fill="#ff3b30" />
        {Array.from({ length: 52 }, (_, i) => {
          const x = i * 7.2,
            h = 16 + ((i * 37) % 25) + Math.abs(x - 225) * 0.16;
          return (
            <path
              key={i}
              transform={`translate(${x} 112) scale(${h / 60})`}
              d="M0 -60L-6 -33 -3 -35 -10 -17 -6 -20 -14 0H14L6 -20 10 -17 3 -35 6 -33Z"
            />
          );
        })}
      </g>
    </svg>
  );
}
export function CartaoCampanha({
  c,
  ordem,
  gm,
  abrir,
  editar,
  excluir,
}: {
  c: Campanha;
  ordem: number;
  gm: boolean;
  abrir: () => void;
  editar: () => void;
  excluir: () => void;
}) {
  const Papel = gm ? Shield : Contact;
  return (
    <Cartao campanha ordem={ordem}>
      <button
        className="abrir-mesa"
        onClick={abrir}
        aria-label={"Abrir mesa · " + c.nome}
      >
        <span className="paisagem-card">
          {imagemSegura(c.capa) ? (
            <img alt="" loading="lazy" src={c.capa} />
          ) : (
            <Serra id={c.id} />
          )}
          <span>
            <Papel />
            {gm ? "Mestre" : "Jogador"}
          </span>
        </span>
        <strong>{c.nome}</strong>
        <span className="resumo-card">
          Círculo {circulos[c.circulo - 1]} · Sessão {c.sessao ?? 1} <Users />{" "}
          {c.membros.length}{" "}
          {c.membros.length === 1 ? "participante" : "participantes"}
        </span>
        <span className="abrir-rotulo">
          Abrir mesa <ChevronRight />
        </span>
      </button>
      {gm && (
        <div className="rodape-personagem">
          <Menu titulo={"Ações da campanha · " + c.nome} icone={<Ellipsis />}>
            <button
              className="editar-ficha"
              aria-label={"Editar campanha · " + c.nome}
              onClick={editar}
            >
              <Pencil />
              Editar
            </button>
            <button
              className="perigo"
              aria-label={"Excluir campanha · " + c.nome}
              onClick={excluir}
            >
              <Trash2 />
              Excluir
            </button>
          </Menu>
        </div>
      )}
    </Cartao>
  );
}
