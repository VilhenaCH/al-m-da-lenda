import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useAjustes } from "./Ajustes";
import { Trash2 } from "./Icones";
import "./confirmar.css";

export function ConfirmarAcao({
  titulo,
  confirmacao = "Confirmar remoção",
  contexto,
  disabled,
  children,
  className,
  executar,
  direto = false,
  "aria-label": rotulo,
  icone,
  antes,
}: {
  titulo: string;
  confirmacao?: string;
  contexto?: unknown;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  executar: () => void;
  direto?: boolean;
  "aria-label"?: string;
  icone?: ReactNode;
  antes?: ReactNode;
}) {
  const [aberta, abrir] = useState(false);
  const area = useRef<HTMLDivElement>(null),
    acao = useRef<HTMLButtonElement>(null),
    cancelar = useRef<HTMLButtonElement>(null);
  const altura = useRef<number | null>(null);
  const { suave } = useAjustes();
  function alternar(proxima: boolean) {
    altura.current = area.current?.getBoundingClientRect().height ?? null;
    abrir(proxima);
  }
  useLayoutEffect(() => {
    abrir(false);
  }, [contexto, titulo, disabled, direto]);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el || altura.current === null) return;
    const de = altura.current;
    altura.current = null;
    const ate = el.scrollHeight;
    const alvo = aberta ? cancelar.current : acao.current;
    alvo?.focus({ preventScroll: true });
    if (aberta) el.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    if (!suave || !el.animate) return;
    const anim = el.animate(
      [
        { height: de + "px", opacity: 0.4 },
        { height: ate + "px", opacity: 1 },
      ],
      { duration: 155, easing: "cubic-bezier(.2,.75,.22,1)" },
    );
    return () => anim.cancel();
  }, [aberta, suave]);
  return (
    <div
      ref={area}
      className={"acao-reversivel" + (antes ? " rodape-item" : "")}
      data-aberta={aberta}
      onKeyDown={(e) => {
        if (aberta && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          alternar(false);
        }
      }}
    >
      {aberta ? (
        <div className="confirmacao-curta" role="group" aria-label={titulo}>
          <div className="confirmacao-titulo">
            <span aria-hidden="true">{icone ?? <Trash2 />}</span>
            <strong>{titulo}</strong>
          </div>
          <div className="confirmacao-botoes">
            <button
              type="button"
              ref={cancelar}
              onClick={() => alternar(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="aceitar-remocao"
              disabled={disabled}
              aria-label={confirmacao}
              onClick={() => {
                abrir(false);
                executar();
              }}
            >
              Confirmar
            </button>
          </div>
        </div>
      ) : (
        <>
          {antes}
          <button
            type="button"
            ref={acao}
            aria-label={rotulo}
            className={className}
            disabled={disabled}
            onClick={() => (direto ? executar() : alternar(true))}
          >
            {children}
          </button>
        </>
      )}
    </div>
  );
}
