import { useRealce } from "./Transicoes";
import { grau, usados, dadoTraco } from "./regras/identidade";
import type { Ficha } from "./regras/ficha";

export function Etiqueta({
  f,
  i,
  abrir,
}: {
  f: Ficha;
  i: number;
  abrir: () => void;
}) {
  const g = grau(f, i),
    saldo = g - usados(f, i);
  const realce = useRealce<HTMLSpanElement>(saldo + "/" + g);
  const titulo =
    f.tracos[i] +
    " Ativo · Grau " +
    g +
    " · " +
    saldo +
    " de " +
    g +
    " usos restantes";
  return (
    <button
      type="button"
      className="tag-traco"
      data-gasto={saldo <= 0}
      aria-label={titulo}
      title={titulo + " · d" + dadoTraco(f, i)}
      onClick={abrir}
    >
      <span ref={realce} aria-hidden="true" className="realce" />
      <span>{f.tracos[i]}</span>
      <b aria-live="polite">
        {saldo}/{g}
      </b>
    </button>
  );
}
