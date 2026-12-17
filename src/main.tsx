import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-700.css";
import "./style.css";
createRoot(document.getElementById("root")!).render(<App />);
