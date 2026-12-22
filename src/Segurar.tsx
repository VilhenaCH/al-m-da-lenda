import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Props = {
  contexto?: unknown;
  liberar?: boolean;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
  executar: () => void;
};

export function Segurar({
  contexto,
  liberar,
  executar,
  children,
  disabled,
  className = "",
  "aria-label": nome,
}: Props) {
  const [ativo, marcar] = useState(false);
  const [restante, tempo] = useState(4);
  const contagem = useRef<number | undefined>(undefined);
  const botao = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const origem = useRef<string>("");
  function cancelar() {
    clearTimeout(timer.current);
    clearInterval(contagem.current);
    timer.current = undefined;
    origem.current = "";
    marcar(false);
  }
  // Uma revisão recebida durante os quatro segundos invalida a confirmação.
  useLayoutEffect(() => {
    if (timer.current !== undefined) cancelar();
  }, [contexto]);
  function iniciar(id: string) {
    if (disabled || origem.current || botao.current?.matches(":disabled"))
      return;
    origem.current = id;
    marcar(true);
    tempo(4);
    let segundos = 4;
    contagem.current = window.setInterval(() => {
      if (segundos > 1) tempo(--segundos);
    }, 1000);
    timer.current = window.setTimeout(() => {
      cancelar();
      if (
        botao.current?.isConnected &&
        !botao.current.matches(":disabled") &&
        !document.hidden
      )
        executar();
    }, 4000);
  }
  useEffect(() => {
    if (disabled) cancelar();
    window.addEventListener("blur", cancelar);
    document.addEventListener("visibilitychange", cancelar);
    return () => {
      clearTimeout(timer.current);
      clearInterval(contagem.current);
      window.removeEventListener("blur", cancelar);
      document.removeEventListener("visibilitychange", cancelar);
    };
  }, [disabled]);
  if (liberar)
    return (
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={executar}
      >
        {children}
      </button>
    );
  return (
    <button
      type="button"
      ref={botao}
      disabled={disabled}
      aria-label={nome}
      title="Segure por 4 segundos para confirmar"
      aria-description="Segure por 4 segundos. Solte para cancelar."
      className={"segurar " + className}
      data-ativo={ativo}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button !== 0 || e.isPrimary === false) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        iniciar("p" + e.pointerId);
      }}
      onPointerMove={(e) => {
        if (origem.current !== "p" + e.pointerId) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          cancelar();
      }}
      onPointerUp={cancelar}
      onPointerLeave={cancelar}
      onPointerCancel={cancelar}
      onLostPointerCapture={cancelar}
      onBlur={cancelar}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancelar();
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) iniciar(e.key);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === origem.current) cancelar();
      }}
    >
      <span className="segurar-texto">{children}</span>
      <span className="segurar-tempo" aria-hidden="true">
        {ativo ? "Segure " + restante + " s" : "Segure 4 s"}
      </span>
    </button>
  );
}
