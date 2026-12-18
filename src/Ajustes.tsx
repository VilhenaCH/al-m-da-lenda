import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Dices, Flame, Trees, Settings2, Eye } from "lucide-react";
import { canais, type Canal } from "./campanha";
import { Janela } from "./ui";

type Movimento = "auto" | "reduzido" | "completo";
export type Preferencias = {
  modo: Movimento;
  rapida: boolean;
  cenario: boolean;
  pontos: boolean;
  dados: boolean;
  publico: Canal | "auto";
};
const inicial: Preferencias = {
  modo: "auto",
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
  const [aberto, abrir] = useState(false),
    [falhou, falha] = useState(false);
  const reduzir = useSyncExternalStore(
    observar,
    () => window.matchMedia?.(consulta).matches ?? false,
  );
  const ativos = movimento(p, reduzir);
  function mudar(d: Partial<Preferencias>) {
    const novo = { ...p, ...d };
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
