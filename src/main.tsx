import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-700.css";
import "./style.css";
import "./escudo.css";
import "./personagem.css";
import "./leitura.css";
import "./jogo.css";
import "./historico.css";
import "./identidade.css";
import "./cenas.css";
import "./layout.css";
import "./hud.css";
import "./transicoes.css";
import { conectar } from "./nuvem";
const root = createRoot(document.getElementById("root")!);
root.render(<main className="wrap library">Conectando ao Além da Lenda…</main>);
conectar()
  .then((nuvem) => root.render(<App nuvem={nuvem} />))
  .catch(() =>
    root.render(
      <main className="wrap library">
        <h1>Além da Lenda</h1>
        <p>
          Não foi possível conectar ao Firebase. Confira sua conexão e tente
          novamente.
        </p>
        <button className="primary" onClick={() => location.reload()}>
          Tentar novamente
        </button>
      </main>,
    ),
  );

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener(
    "load",
    () => {
      void navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .catch(() => console.warn("Instalação indisponível neste navegador."));
    },
    { once: true },
  );
}
