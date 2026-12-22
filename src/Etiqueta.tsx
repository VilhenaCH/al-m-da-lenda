import { motion, useIsPresent } from "motion/react";
import { useAjustes } from "./Ajustes";
import { mola } from "./Movimento";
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
  const { suave } = useAjustes(),
    presente = useIsPresent();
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
    <motion.button
      layout={suave && "position"}
      initial={suave ? { opacity: 0, scale: 0.94 } : false}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.91, y: 4, transition: { duration: 0.16 } }}
      transition={mola}
      whileTap={suave ? { scale: 0.96 } : undefined}
      inert={!presente}
      aria-hidden={!presente}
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
    </motion.button>
  );
}
