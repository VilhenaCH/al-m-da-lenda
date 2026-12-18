import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Settings } from "lucide-react";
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
  const raiz = useRef<HTMLDivElement>(null),
    botao = useRef<HTMLButtonElement>(null),
    id = useId();
  useEffect(() => {
    if (!aberto) return;
    function fora(e: Event) {
      if (!raiz.current?.contains(e.target as Node)) mudar(false);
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
          mudar(false);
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
        onClick={() => mudar(!aberto)}
      >
        {icone}
      </button>
      {aberto && (
        <div
          className="opcoes-menu"
          role="group"
          aria-label={titulo}
          id={id}
          onClick={(e) => {
            if ((e.target as Element).closest("button")) {
              botao.current?.focus();
              mudar(false);
            }
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
