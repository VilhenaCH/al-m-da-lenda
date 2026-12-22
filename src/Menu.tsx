import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Settings } from "./Icones";
import { useAbrirAjustes } from "./Ajustes";

export function Engrenagem() {
  const abrir = useAbrirAjustes();
  return (
    <button
      type="button"
      className="engrenagem"
      title="Ajustes"
      aria-label="Ajustes"
      onClick={abrir}
    >
      <Settings />
    </button>
  );
}
export function Menu({
  titulo,
  icone,
  children,
}: {
  titulo: string;
  icone: ReactNode;
  children: ReactNode;
}) {
  const [aberto, mudar] = useState(false);
  const [saindo, sair] = useState(false);
  function recolher() {
    sair(!!raiz.current?.closest('[data-suave="true"]'));
    mudar(false);
  }
  useEffect(() => {
    if (!saindo) return;
    const timer = setTimeout(() => sair(false), 150);
    return () => clearTimeout(timer);
  }, [saindo]);
  const raiz = useRef<HTMLDivElement>(null),
    botao = useRef<HTMLButtonElement>(null),
    id = useId();
  useEffect(() => {
    if (!aberto) return;
    function fora(e: Event) {
      if (!raiz.current?.contains(e.target as Node)) recolher();
    }
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
    };
  }, [aberto]);
  return (
    <div
      className="menu-acoes"
      ref={raiz}
      onKeyDown={(e) => {
        if (e.key === "Escape" && aberto) {
          e.stopPropagation();
          recolher();
          botao.current?.focus();
        }
      }}
    >
      <button
        type="button"
        className="gatilho"
        ref={botao}
        aria-controls={aberto ? id : undefined}
        aria-label={titulo}
        title={titulo}
        aria-expanded={aberto}
        onClick={() => {
          if (aberto) recolher();
          else {
            sair(false);
            mudar(true);
          }
        }}
      >
        {icone}
      </button>
      {(aberto || saindo) && (
        <div
          className="opcoes-menu"
          data-saindo={saindo}
          inert={saindo}
          aria-hidden={saindo}
          role="group"
          aria-label={titulo}
          id={id}
          onClick={(e) => {
            if ((e.target as Element).closest("button")) {
              botao.current?.focus();
              recolher();
            }
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
