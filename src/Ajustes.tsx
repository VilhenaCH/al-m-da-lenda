import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Dices, Settings2, Volume2 } from "./Icones";
import { canais, type Canal } from "./campanha";
import { Sons } from "./sons";
import { Janela } from "./ui";

type Movimento = "auto" | "reduzido" | "completo";
export type Preferencias = {
  modo: Movimento;
  sons: boolean;
  somDados: boolean;
  somExplosao: boolean;
  somResultado: boolean;
  somPontos: boolean;
  volume: number;
  posicao: "alto" | "baixo";
  rapida: boolean;
  cenario: boolean;
  pontos: boolean;
  dados: boolean;
  publico: Canal | "auto";
};
const inicial: Preferencias = {
  modo: "auto",
  sons: true,
  somDados: true,
  somExplosao: true,
  somResultado: true,
  somPontos: false,
  volume: 45,
  posicao: "baixo",
  rapida: false,
  cenario: true,
  pontos: true,
  dados: true,
  publico: "auto",
};
const chave = (uid: string) => "adl/ajustes/" + (uid || "visitante");
const consulta = "(prefers-reduced-motion: reduce)";
function observar(fn: () => void) {
  const mq = window.matchMedia?.(consulta);
  mq?.addEventListener?.("change", fn);
  return () => mq?.removeEventListener?.("change", fn);
}
export function lerAjustes(uid: string): Preferencias {
  try {
    const conta = localStorage.getItem(chave(uid));
    const p =
      JSON.parse(conta ?? localStorage.getItem(chave("")) ?? "{}") ?? {};
    const antigo =
      uid && !conta ? localStorage.getItem("dados3d/" + uid) : null;
    const dados =
      antigo === "sim" || antigo === "não"
        ? antigo === "sim"
        : p.dados !== false;
    return {
      modo: p.modo === "completo" || p.modo === "reduzido" ? p.modo : "auto",
      sons: p.sons !== false,
      somDados: p.somDados !== false,
      somExplosao: p.somExplosao !== false,
      somResultado: p.somResultado !== false,
      somPontos: p.somPontos === true,
      volume:
        Number.isInteger(p.volume) && p.volume >= 0 && p.volume <= 100
          ? p.volume
          : inicial.volume,
      posicao: p.posicao === "alto" ? "alto" : "baixo",
      rapida: p.rapida === true,
      cenario: p.cenario !== false,
      pontos: p.pontos !== false,
      dados,
      publico:
        conta &&
        uid &&
        typeof p.publico === "string" &&
        Object.hasOwn(canais, p.publico)
          ? p.publico
          : "auto",
    };
  } catch {
    return inicial;
  }
}
export function publicoInicial(
  p: Preferencias["publico"],
  conectada: boolean,
  privada: boolean,
): Canal {
  if (!conectada) return "eu";
  if (p === "auto" || (privada && p === "grupo"))
    return privada ? "dupla" : "grupo";
  return p;
}
const permiteMovimento = (p: Preferencias, reduzir: boolean) =>
  p.modo === "completo" || (p.modo === "auto" && !reduzir);
export function movimento(p: Preferencias, reduzir: boolean) {
  const ativo = permiteMovimento(p, reduzir);
  return {
    cenario: ativo && p.cenario,
    pontos: ativo && p.pontos,
    dados: ativo && p.dados,
  };
}
const Contexto = createContext({
  suave: false,completo:false,
  ...movimento(inicial, true),
  som: new Sons(),
  posicao: "baixo" as "baixo" | "alto",
  fixar: (_posicao: "alto" | "baixo") => {},
  rapida: false,
  guardarRapida: (_rapida: boolean) => {},
});
export const useAjustes = () => useContext(Contexto);

export function PreferenciasDoSite({
  uid,
  children,
}: {
  uid: string;
  children: ReactNode;
}) {
  const [p, set] = useState(() => lerAjustes(uid));
  const [som] = useState(() => new Sons(p.sons ? p.volume : 0, p));
  useEffect(() => {
    function aquecer() {
      if (uid && !document.hidden) som.ativar();
    }
    if (uid) som.preparar();
    document.addEventListener("pointerdown", aquecer, {
      capture: true,
      passive: true,
    });
    document.addEventListener("touchend", aquecer, {
      capture: true,
      passive: true,
    });
    document.addEventListener("keydown", aquecer, true);
    function pausar() {
      if (document.hidden) som.parar();
    }
    document.addEventListener("visibilitychange", pausar);
    return () => {
      document.removeEventListener("visibilitychange", pausar);
      document.removeEventListener("pointerdown", aquecer, true);
      document.removeEventListener("touchend", aquecer, true);
      document.removeEventListener("keydown", aquecer, true);
      som.fechar();
    };
  }, [som, uid]);
  const [aberto, abrir] = useState(false),
    [falhou, falha] = useState(false);
  const reduzir = useSyncExternalStore(
    observar,
    () => window.matchMedia?.(consulta).matches ?? false,
  );
  const ativos = movimento(p, reduzir);
  const suave = permiteMovimento(p, reduzir);
  function mudar(d: Partial<Preferencias>) {
    const novo = { ...p, ...d };
    som.ajustar(novo.sons ? novo.volume : 0, novo);
    if (novo.sons && !p.sons) som.preparar();
    set(novo);
    try {
      localStorage.setItem(chave(uid), JSON.stringify(novo));
      falha(false);
    } catch {
      falha(true);
    }
  }
  return (
    <Contexto.Provider
      value={{
        ...ativos,
        suave,completo:p.modo==="completo",
        som,
        posicao: p.posicao,
        fixar: (posicao) => mudar({ posicao }),
        rapida: p.rapida,
        guardarRapida: (rapida) => mudar({ rapida }),
      }}
    >
      <Abrir.Provider value={() => abrir(true)}>
        <div className="site" data-suave={suave} data-modo={p.modo}>
          {children}
        </div>
      </Abrir.Provider>
      {aberto && (
        <Janela titulo="Ajustes" fechar={() => abrir(false)}>
          <div className="preferencias">
            <h3>
              <Settings2 />
              Movimento
            </h3>
            <div className="modos" role="group" aria-label="Movimento">
              {(
                [
                  ["auto", "Do aparelho"],
                  ["reduzido", "Reduzido"],
                  ["completo", "Completo"],
                ] as const
              ).map(([modo, label]) => (
                <button
                  key={modo}
                  aria-pressed={p.modo === modo}
                  onClick={() => mudar({ modo })}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="preferencia">
              <Dices />
              Dados 3D
              <input
                type="checkbox"
                role="switch"
                aria-label="Dados 3D"
                checked={ativos.dados}
                disabled={!suave}
                onChange={(e) => mudar({ dados: e.target.checked })}
              />
            </label>
            <h3>
              <Volume2 />
              Som
            </h3>
            <label className="preferencia">
              Efeitos sonoros
              <input
                type="checkbox"
                role="switch"
                aria-label="Efeitos sonoros"
                checked={p.sons}
                onChange={(e) =>
                  mudar({
                    sons: e.target.checked,
                    volume: p.volume || inicial.volume,
                  })
                }
              />
            </label>
            <div className="volume-mesa">
              <label>
                Volume · {p.volume}%
                <input
                  type="range"
                  aria-label="Volume dos efeitos"
                  aria-valuetext={p.volume + "%"}
                  min="0"
                  max="100"
                  step="1"
                  disabled={!p.sons}
                  value={p.volume}
                  onChange={(e) => mudar({ volume: +e.target.value })}
                />
              </label>
            </div>
            {falhou && (
              <small role="alert">Não foi possível salvar estes ajustes.</small>
            )}
            <button className="primary wide" onClick={() => abrir(false)}>
              Concluir
            </button>
          </div>
        </Janela>
      )}
    </Contexto.Provider>
  );
}
const Abrir = createContext(() => {});
export const useAbrirAjustes = () => useContext(Abrir);
