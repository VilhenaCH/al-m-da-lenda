import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useSyncExternalStore, type ReactNode, type Ref } from "react";
import { useAjustes } from "./Ajustes";

export const expandir = { duration: 0.14, ease: "easeOut" } as const;

export function Presenca({
  children,
  ativa = true,
}: {
  children: ReactNode;
  ativa?: boolean;
}) {
  const { suave } = useAjustes();
  return suave && ativa ? (
    <AnimatePresence initial={false}>{children}</AnimatePresence>
  ) : (
    <>{children}</>
  );
}
export function Opcoes({
  id,
  titulo,
  concluir,
  children,
}: {
  id: string;
  titulo: string;
  concluir: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="opcoes-menu"
      role="group"
      aria-label={titulo}
      id={id}
      onClick={(e) => {
        if ((e.target as Element).closest("button")) concluir();
      }}
    >
      {children}
    </div>
  );
}

export function Expansao({
  alvo,
  children,
}: {
  alvo?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const { suave } = useAjustes(),
    presente = useIsPresent();
  return (
    <motion.div
      inert={!presente}
      aria-hidden={!presente}
      style={{ overflow: "clip" }}
      initial={suave ? { height: 0, opacity: 0 } : false}
      animate={{ height: "auto", opacity: 1 }}
      transition={expandir}
      exit={{
        height: 0,
        opacity: 0,
        transition: expandir,
      }}
    >
      {alvo ? (
        <div className="ajuste-habilidade" ref={presente ? alvo : null}>
          {children}
        </div>
      ) : (
        children
      )}
    </motion.div>
  );
}

export function ConteudoAba({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  return <div className={className}>{children}</div>;
}

function consultaTela(faixa: string) {
  const tela = () => window.matchMedia?.(faixa);
  function observar(atualizar: () => void) {
    const q = tela();
    q?.addEventListener?.("change", atualizar);
    return () => q?.removeEventListener?.("change", atualizar);
  }
  return function useFaixa() {
    return useSyncExternalStore(observar, () => tela()?.matches ?? false);
  };
}
export const useEscudoEstreito = consultaTela("(max-width: 1100px)");
export const useTelaCurta = consultaTela("(max-width: 800px)");
export const useTelaMedia = consultaTela(
  "(min-width: 801px) and (max-width: 1020px)",
);
export function Reservas({
  aberta,
  leitura,
  children,
}: {
  aberta: boolean;
  leitura?: boolean;
  children: ReactNode;
}) {
  const { suave } = useAjustes();
  const mobile = useTelaCurta();
  const oculta = mobile && !aberta;
  return (
    <motion.div
      className="gaveta-pontos"
      inert={oculta}
      aria-hidden={oculta}
      initial={false}
      animate={
        oculta ? { height: 0, opacity: 0 } : { height: "auto", opacity: 1 }
      }
      transition={suave ? expandir : { duration: 0 }}
    >
      <fieldset id="pontos-ficha" disabled={leitura} className="stats reservas">
        {children}
      </fieldset>
    </motion.div>
  );
}

export function Cartao({
  children,
  campanha = false,
}: {
  children: ReactNode;
  campanha?: boolean;
}) {
  return (
    <div
      className={campanha ? "cartao-personagem campanha" : "cartao-personagem"}
    >
      {children}
    </div>
  );
}
