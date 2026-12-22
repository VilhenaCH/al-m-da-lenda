import { useSyncExternalStore } from "react";
import { ArrowDownToLine } from "./Icones";

type Convite = Event & { prompt: () => Promise<{ outcome: string }> };
let convite: Convite | undefined;
const ouvintes = new Set<() => void>();
function observar(fn: () => void) {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
}
function mudar(v?: Convite) {
  convite = v;
  ouvintes.forEach((fn) => fn());
}
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    mudar(e as Convite);
  });
  window.addEventListener("appinstalled", () => mudar());
}
export function Instalar() {
  const atual = useSyncExternalStore(observar, () => convite);
  if (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone
  )
    return null;
  return atual ? (
    <button
      type="button"
      className="wide"
      onClick={async () => {
        mudar();
        try {
          await atual.prompt();
        } catch {
          /* As instruções manuais continuam disponíveis. */
        }
      }}
    >
      <ArrowDownToLine />
      Instalar Além da Lenda
    </button>
  ) : (
    <details className="instalacao">
      <summary>Instalar no dispositivo</summary>
      <p>
        No Android, abra o menu do navegador e escolha “Instalar aplicativo” ou
        “Adicionar à tela inicial”.
      </p>
      <p>
        No iPhone ou iPad, toque em Compartilhar e em “Adicionar à Tela de
        Início”. Ative “Abrir como App” se aparecer.
      </p>
      <p>
        No computador, procure o ícone de instalação na barra de endereço. As
        fichas precisam de internet.
      </p>
    </details>
  );
}
