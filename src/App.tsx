import { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  CloudOff,
  Users,
  Shield,
  Plus,
  LogIn,
  LogOut,
  Cloud,
  ChevronRight,
} from "lucide-react";
import { Criar } from "./Criar";
import { Historico, Mesa } from "./Mesa";
import { nova, maxPV, type Ficha } from "./regras/ficha";
import { Janela, Simbolo, normal } from "./ui";
const ativa = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID &&
  import.meta.env.VITE_FIREBASE_APP_ID &&
  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
);
const nuvem = ativa ? (await import("./nuvem")).conectar() : null;
type Tela = "fichas" | "mestre" | "editor";
export function App() {
  const [dados, set] = useState<Ficha[]>(() => [nova()]);
  const [id, abrir] = useState(dados[0].id),
    [tela, ir] = useState<Tela>("editor"),
    [modal, ver] = useState(""),
    [q, buscar] = useState("");
  const [uid, conta] = useState(""),
    [estado, status] = useState(
      ativa ? "Conectando…" : "Prévia sem salvamento",
    );
  const fila = useRef(new Map<string, Ficha>()),
    salvando = useRef(false);
  const [mudanca, agendar] = useState(0);
  const f = dados.find((x) => x.id === id);
  const mudou = useRef(false);
  useEffect(() => {
    let geracao = 0;
    const parar = nuvem?.observar(async (u) => {
      const atual = ++geracao;
      conta("");
      fila.current.clear();
      mudou.current = false;
      if (!u) {
        const novaFicha = nova();
        set([novaFicha]);
        abrir(novaFicha.id);
        ir("editor");
        status("Prévia sem salvamento");
        return;
      }
      status("Conectando…");
      try {
        const fichas = await nuvem!.ler(u);
        if (atual !== geracao) return;
        set(fichas);
        conta(u);
        ir("fichas");
        status("Na nuvem");
      } catch {
        if (geracao === atual) status("Falha ao carregar");
      }
    });
    return () => {
      geracao++;
      parar?.();
    };
  }, []);
  useEffect(() => {
    const aviso = (e: BeforeUnloadEvent) => {
      if (fila.current.size || (!uid && mudou.current)) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [uid]);
  useEffect(() => {
    if (!uid || !nuvem) return;
    const timer = setTimeout(async () => {
      if (salvando.current) return;
      salvando.current = true;
      try {
        while (fila.current.size) {
          const ficha = fila.current.values().next().value!;
          await nuvem.gravar(uid, ficha);
          if (fila.current.get(ficha.id) === ficha)
            fila.current.delete(ficha.id);
        }
        status("Na nuvem");
      } catch (e) {
        status(
          e instanceof Error && e.message === "Conflito"
            ? "Conflito entre versões"
            : "Falha ao salvar",
        );
      } finally {
        salvando.current = false;
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [mudanca, uid]);
  function navegar(t: Tela) {
    ir(t);
    buscar("");
    window.scrollTo(0, 0);
  }
  function editar(x: Ficha) {
    abrir(x.id);
    navegar("editor");
  }
  function alterar(patch: Partial<Ficha>) {
    if (!f) return;
    const proxima = { ...f, ...patch };
    set(dados.map((x) => (x.id === id ? proxima : x)));
    mudou.current = true;
    if (uid) {
      fila.current.set(id, proxima);
      status("Salvando…");
      agendar((n) => n + 1);
    }
  }
  const prontas = dados.filter((x) => x.pronta);
  const sair = () => navegar("fichas");
  const props = { f: f!, alterar, sair };
  const bloquear = estado === "Conectando…" || estado === "Falha ao carregar";
  return (
    <>
      <header>
        <div className="wrap row">
          <button className="logo" onClick={sair}>
            <img alt="" src="./marca.svg" />
            ALÉM DA LENDA
          </button>
          <nav>
            <button aria-pressed={tela !== "mestre"} onClick={sair}>
              <Users />
              Sobreviventes
            </button>
            <button
              aria-pressed={tela === "mestre"}
              onClick={() => navegar("mestre")}
            >
              <Shield />
              Mestre
            </button>
            <button onClick={() => ver("Regras rápidas")}>
              <BookOpen />
              Regras
            </button>
          </nav>
          <button
            className="cloud"
            onClick={() => ver("Salvamento")}
            title={estado}
          >
            {uid ? <Cloud /> : <CloudOff />}
            {estado}
          </button>
        </div>
      </header>
      {bloquear ? (
        <main className="wrap">
          <h2>{estado}</h2>
          {estado === "Falha ao carregar" && (
            <button onClick={() => location.reload()}>Tentar novamente</button>
          )}
        </main>
      ) : tela === "editor" && f ? (
        f.pronta ? (
          <Mesa key={id} {...props} />
        ) : (
          <Criar key={id} {...props} />
        )
      ) : (
        <main className="wrap library">
          <div className="row">
            <h1>{tela === "mestre" ? "Painel do mestre" : "Sobreviventes"}</h1>
            <button
              className="primary"
              onClick={() => {
                const x = nova();
                set([...dados, x]);
                editar(x);
              }}
            >
              <Plus />
              Criar sobrevivente
            </button>
          </div>
          {tela === "mestre" ? (
            <p>
              Fichas finalizadas desta sessão{uid ? " e da sua conta" : ""}. O
              compartilhamento entre contas ainda não está ativo.
            </p>
          ) : (
            <input
              aria-label="Filtrar fichas"
              placeholder="Buscar por nome ou origem"
              value={q}
              onChange={(e) => buscar(e.target.value)}
            />
          )}
          <div className="grid">
            {(tela === "mestre" ? prontas : dados)
              .filter((x) =>
                normal(x.nome + " " + x.origem).includes(normal(q)),
              )
              .map((x) => (
                <button key={x.id} className="origin" onClick={() => editar(x)}>
                  <Simbolo nome={x.origem} />
                  <span>
                    <strong>{x.nome || "Sem nome"}</strong>
                    <small>{x.origem || "Origem pendente"}</small>
                    {x.pronta ? (
                      <>
                        {x.pv}/{maxPV(x)} PV · {x.adv}/5 PA
                        {tela === "mestre" && (
                          <small>
                            Exposição {x.exposicao}/6 · {x.tracos.join(", ")} ·{" "}
                            {x.traumas || "Sem trauma registrado"}
                          </small>
                        )}
                      </>
                    ) : (
                      <>Rascunho · Etapa {x.etapa + 1}</>
                    )}
                  </span>
                  <ChevronRight />
                </button>
              ))}
          </div>
          {tela === "mestre" && (
            <>
              <h2>Histórico da mesa</h2>
              <Historico dados={prontas} />
            </>
          )}
        </main>
      )}
      {modal && (
        <Janela titulo={modal} fechar={() => ver("")}>
          {modal === "Salvamento" ? (
            <>
              <h3>{estado}</h3>
              {!uid && (
                <p>
                  As alterações da prévia se perdem ao recarregar ou fechar a
                  página{ativa ? " ou ao entrar na conta" : ""}.{" "}
                  {ativa
                    ? "Entre antes de começar para salvar suas fichas."
                    : "O salvamento online aguarda a configuração do Firebase."}
                </p>
              )}
              {estado === "Falha ao salvar" && (
                <button
                  onClick={() => {
                    status("Salvando…");
                    agendar((n) => n + 1);
                  }}
                >
                  Tentar salvar de novo
                </button>
              )}
              {estado === "Conflito entre versões" && (
                <p>
                  Outra sessão modificou a ficha. Copie suas alterações antes de
                  recarregar. A nuvem foi preservada.
                </p>
              )}
              {nuvem && (
                <button
                  disabled={!!fila.current.size || bloquear}
                  onClick={async () => {
                    if (
                      !uid &&
                      mudou.current &&
                      !confirm(
                        "Ao entrar, as fichas da prévia serão descartadas. Continuar?",
                      )
                    )
                      return;
                    try {
                      await (uid ? nuvem.sair() : nuvem.entrar());
                      ver("");
                    } catch {
                      status("Falha de autenticação");
                    }
                  }}
                >
                  {uid ? (
                    <>
                      <LogOut />
                      Sair
                    </>
                  ) : (
                    <>
                      <LogIn />
                      Entrar com Google
                    </>
                  )}
                </button>
              )}
            </>
          ) : (
            <>
              <h3>Testes</h3>
              <p>
                Role atributo e habilidade. Some as duas sequências. Igualar a
                dificuldade já é sucesso. As DTs usuais são 7, 9 e 12.
              </p>
              <h3>Explosões</h3>
              <p>
                No máximo, some outro dado um passo acima. A sequência termina
                no d20. Um 20 natural garante sucesso e efeito máximo. Dois
                dados iniciais de pelo menos d6 que explodem juntos garantem
                sucesso na soma.
              </p>
              <h3>Adversidade</h3>
              <p>
                Comece com zero. Antes de confirmar, cada ponto gasto soma +1.
                Uma falha final rende um ponto, até cinco. Habilidades de origem
                podem mudar esse ganho.
              </p>
              <h3>Na mesa</h3>
              <p>
                O mestre define o que o teste resolve. Efeitos de origem sem
                controle próprio são administrados pela mesa nos contadores e
                anotações.
              </p>
            </>
          )}
        </Janela>
      )}
    </>
  );
}
