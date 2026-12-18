import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  Dices,
  Flame,
  Trees,
  Settings2,
  Eye,
  Volume2,
  Play,
} from "lucide-react";
import { canais, type Canal } from "./campanha";
import { Sons, grupos, opcoesSom, type Efeito } from "./sons";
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
export function movimento(p: Preferencias, reduzir: boolean) {
  const ativo = p.modo === "completo" || (p.modo === "auto" && !reduzir);
  return {
    cenario: ativo && p.cenario,
    pontos: ativo && p.pontos,
    dados: ativo && p.dados,
  };
}
const Contexto = createContext({
  ...movimento(inicial, true),
  som: new Sons(),
  publico: inicial.publico,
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
  const [amostra, escolherAmostra] = useState<Efeito>("dados");
  const [indisponivel, avisoSom] = useState(false);
  useEffect(() => {
    som.preparar();
    function pausar() {
      if (document.hidden) som.parar();
    }
    document.addEventListener("visibilitychange", pausar);
    return () => {
      document.removeEventListener("visibilitychange", pausar);
      som.fechar();
    };
  }, [som]);
  const [aberto, abrir] = useState(false),
    [falhou, falha] = useState(false);
  const reduzir = useSyncExternalStore(
    observar,
    () => window.matchMedia?.(consulta).matches ?? false,
  );
  const ativos = movimento(p, reduzir);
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
        som,
        publico: p.publico,
        rapida: p.rapida,
        guardarRapida: (rapida) => mudar({ rapida }),
      }}
    >
      <Abrir.Provider value={() => abrir(true)}>
        <div
          className="site"
          data-suave={p.modo === "completo" || (p.modo === "auto" && !reduzir)}
        >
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
                  ["auto", "Automático"],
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
            <p>
              {p.modo === "auto"
                ? "Segue o aparelho. " +
                  (reduzir
                    ? "O sistema pediu movimento reduzido."
                    : "As animações selecionadas estão ativas.")
                : p.modo === "reduzido"
                  ? "As animações estão pausadas. Suas escolhas serão mantidas."
                  : "Usa as animações selecionadas mesmo se o aparelho reduzir movimento."}
            </p>
            {(
              [
                ["cenario", "Cenário animado", Trees],
                ["pontos", "Corações e chamas", Flame],
                ["dados", "Dados 3D", Dices],
              ] as const
            ).map(([key, label, Icon]) => (
              <label key={key} className="preferencia">
                <Icon />
                {label}
                <input
                  type="checkbox"
                  role="switch"
                  aria-label={label}
                  checked={ativos[key]}
                  disabled={
                    p.modo === "reduzido" || (p.modo === "auto" && reduzir)
                  }
                  onChange={(e) => mudar({ [key]: e.target.checked })}
                />
              </label>
            ))}
            <h3>
              <Volume2 />
              Áudio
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
            <div className="grupos-som">
              {(Object.keys(grupos) as Array<keyof typeof grupos>).map(
                (chave) => (
                  <label key={chave} className="preferencia">
                    {grupos[chave]}
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label={grupos[chave]}
                      disabled={!p.sons}
                      checked={p[chave]}
                      onChange={(e) => mudar({ [chave]: e.target.checked })}
                    />
                  </label>
                ),
              )}
            </div>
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
            <div className="volume-mesa">
              <label>
                Amostra
                <select
                  aria-label="Amostra de som"
                  value={amostra}
                  disabled={!p.sons}
                  onChange={(e) => {
                    som.parar();
                    escolherAmostra(e.target.value as Efeito);
                  }}
                >
                  {Object.entries(opcoesSom).map(([k, nome]) => (
                    <option key={k} value={k}>
                      {nome}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={!p.sons || !p.volume}
                onClick={() => {
                  const ok = som.ativar();
                  avisoSom(!ok);
                  if (ok) {
                    som.parar();
                    som.tocar(amostra, 0, () => avisoSom(true));
                  }
                }}
              >
                <Play />
                Testar
              </button>
            </div>
            {indisponivel && (
              <p role="alert">O áudio não está disponível neste navegador.</p>
            )}
            <p>
              Teste cada som antes de ativar. Rolagens restritas da campanha
              tocam só os dados, sem revelar o resultado.
            </p>
            {uid && (
              <>
                <h3>
                  <Eye />
                  Rolagens de personagem
                </h3>
                <label>
                  Quem vê por padrão?
                  <select
                    value={p.publico}
                    onChange={(e) =>
                      mudar({
                        publico: e.target.value as Preferencias["publico"],
                      })
                    }
                  >
                    <option value="auto">Seguir privacidade da ficha</option>
                    {Object.entries(canais).map(([k, v]) => (
                      <option value={k} key={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <p>
                  Você pode mudar o público antes de rolar. Fichas privadas
                  nunca começam em “Toda a mesa”.
                </p>
              </>
            )}
            <small role="status">
              {falhou
                ? "O navegador bloqueou o armazenamento. Os ajustes valem nesta sessão."
                : uid
                  ? "Preferências desta conta neste navegador."
                  : "Preferências deste navegador para a entrada e contas sem ajustes."}
            </small>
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
