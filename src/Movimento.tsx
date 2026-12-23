import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useSyncExternalStore, type ReactNode, type Ref } from "react";
import { useAjustes } from "./Ajustes";

export const mola = {
  type: "spring",
  stiffness: 430,
  damping: 37,
  mass: 0.85,
} as const;
const abrir = { duration: 0.21, ease: [0.2, 0.8, 0.22, 1] } as const;
const sair = { duration: 0.13, ease: "easeIn" } as const;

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

// As ações deixam de aceitar foco e toques no primeiro quadro da saída.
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
  const { suave } = useAjustes(),
    presente = useIsPresent();
  return (
    <motion.div
      className="opcoes-menu"
      inert={!presente}
      aria-hidden={!presente}
      role="group"
      aria-label={titulo}
      id={id}
      initial={suave ? { opacity: 0, y: -6, scale: 0.96 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...mola, opacity: { duration: 0.12 } }}
      exit={{ opacity: 0, y: -4, scale: 0.98, transition: sair }}
      onClick={(e) => {
        if ((e.target as Element).closest("button")) concluir();
      }}
    >
      {children}
    </motion.div>
  );
}

export function Expansao({
  longa = false,
  alvo,
  children,
}: {
  longa?: boolean;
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
      transition={longa ? { ...abrir, duration: 0.29 } : abrir}
      exit={{
        height: 0,
        opacity: 0,
        transition: longa ? { ease: "easeInOut", duration: 0.24 } : sair,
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
  const { suave } = useAjustes();
  return (
    <motion.div
      className={className}
      initial={suave ? { opacity: 0, y: 5 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={abrir}
    >
      {children}
    </motion.div>
  );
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
      transition={suave ? (oculta ? sair : abrir) : { duration: 0 }}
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
  ordem,
}: {
  children: ReactNode;
  campanha?: boolean;
  ordem: number;
}) {
  const { suave } = useAjustes();
  return (
    <motion.div
      layout={suave && "position"}
      layoutDependency={ordem}
      transition={mola}
      className={campanha ? "cartao-personagem campanha" : "cartao-personagem"}
    >
      {children}
    </motion.div>
  );
}
