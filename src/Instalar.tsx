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
          /* O navegador mantém o menu nativo. */
        }
      }}
    >
      <ArrowDownToLine />
      Instalar Além da Lenda
    </button>
  ) : null;
}
