import { useState, useLayoutEffect, type ReactNode } from "react";
import { Janela } from "./ui";

// Só para ações que ainda não têm uma etapa de confirmação.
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
}) {
  const [aberta, abrir] = useState(false);
  const fechar = () => abrir(false);
  useLayoutEffect(() => {
    abrir(false);
  }, [contexto, titulo, disabled, direto]);
  return (
    <>
      <button
        type="button"
        aria-label={rotulo}
        className={className}
        disabled={disabled}
        onClick={() => (direto ? executar() : abrir(true))}
      >
        {children}
      </button>
      {aberta && (
        <Janela titulo={titulo} fechar={fechar}>
          <div className="actions">
            <button type="button" autoFocus onClick={fechar}>
              Cancelar
            </button>
            <button
              type="button"
              className="primary"
              disabled={disabled}
              onClick={() => {
                fechar();
                executar();
              }}
            >
              {confirmacao}
            </button>
          </div>
        </Janela>
      )}
    </>
  );
}
