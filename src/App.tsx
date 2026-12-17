import { useState, useEffect, useRef } from "react";
import {
  BookOpen,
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
import type { conectar } from "./nuvem";
import { paisagem } from "./Paisagem";
type Nuvem = Awaited<ReturnType<typeof conectar>>;
type Tela = "fichas" | "mestre" | "editor";
export function App({ nuvem }: { nuvem: Nuvem }) {
  const [dados, set] = useState<Ficha[]>([]);
  const [id, abrir] = useState(""),
    [tela, ir] = useState<Tela>("editor"),
    [modal, ver] = useState(""),
    [q, buscar] = useState("");
  const [uid, conta] = useState(""),
    [estado, status] = useState("Conectando…");
  const fila = useRef(new Map<string, Ficha>()),
    salvando = useRef(false);
  const [mudanca, agendar] = useState(0);
  const f = dados.find((x) => x.id === id);
  const sessao = useRef(0);
  const [erroLogin, informar] = useState("");
  useEffect(() => {
    let geracao = 0;
    const parar = nuvem.observar(async (u) => {
      const atual = ++geracao;
      conta("");
      fila.current.clear();
      sessao.current++;
      ver("");
      buscar("");
      informar("");
      set([]);
      abrir("");
      if (!u) {
        status("Entrar com Google");
        return;
      }
      status("Conectando…");
      try {
        const fichas = await nuvem.ler(u);
        if (atual !== geracao) return;
        set(fichas);
        conta(u);
        if (!fichas.length) {
          const ficha = nova();
          set([ficha]);
          abrir(ficha.id);
          ir("editor");
        } else ir("fichas");
        status("Na nuvem");
      } catch {
        if (geracao === atual) status("Falha ao carregar");
      }
    });
    return () => {
      geracao++;
      parar?.();
    };
  }, [nuvem]);
  useEffect(() => {
    const aviso = (e: BeforeUnloadEvent) => {
      if (fila.current.size) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, []);
  useEffect(() => {
    if (!uid) return;
    const atual = sessao.current;
    const timer = setTimeout(async () => {
      if (salvando.current || atual !== sessao.current) return;
      salvando.current = true;
      try {
        while (fila.current.size) {
          const ficha = fila.current.values().next().value!;
          await nuvem.gravar(uid, ficha);
          if (sessao.current !== atual) return;
          if (fila.current.get(ficha.id) === ficha)
            fila.current.delete(ficha.id);
        }
        status("Na nuvem");
      } catch (e) {
        if (sessao.current !== atual) return;
        status(
          e instanceof Error && e.message === "Conflito"
            ? "Conflito entre versões"
            : "Falha ao salvar",
        );
      } finally {
        salvando.current = false;
        if (sessao.current !== atual && fila.current.size)
          agendar((n) => n + 1);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [mudanca, uid, nuvem]);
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
  if (!uid)
    return (
      <main className="access">
        <section className="hero">
          {paisagem}
          <div className="wrap">
            <img src="./marca.svg" width="56" alt="" />
            <h1>Além da Lenda</h1>
            <p>
              Entre para criar sobreviventes e acessar suas fichas em qualquer
              aparelho.
            </p>
            {bloquear ? (
              <>
                <p role="status">{estado}</p>
                {estado === "Falha ao carregar" && (
                  <div className="actions">
                    <button onClick={() => location.reload()}>
                      Tentar novamente
                    </button>
                    <button onClick={() => nuvem.sair()}>Trocar conta</button>
                  </div>
                )}
              </>
            ) : (
              <button
                className="primary"
                disabled={estado === "Entrando…"}
                onClick={async () => {
                  informar("");
                  status("Entrando…");
                  try {
                    await nuvem.entrar();
                  } catch (e) {
                    const code = (e as { code?: string })?.code;
                    status("Entrar com Google");
                    if (code !== "auth/popup-closed-by-user")
                      informar(
                        code === "auth/popup-blocked"
                          ? "Permita a janela de login e tente novamente."
                          : code === "auth/unauthorized-domain"
                            ? "O domínio do site precisa ser autorizado no Firebase."
                            : code === "auth/configuration-not-found" ||
                                code === "auth/operation-not-allowed"
                              ? "O login Google ainda precisa ser ativado no Firebase."
                              : "Não foi possível entrar. Tente novamente.",
                      );
                  }
                }}
              >
                <LogIn />
                {estado}
              </button>
            )}
            {erroLogin && <p role="alert">{erroLogin}</p>}
          </div>
        </section>
      </main>
    );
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
            <Cloud />
            {estado}
          </button>
        </div>
      </header>
      {tela === "editor" && f ? (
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
              Fichas finalizadas da sua conta. O compartilhamento entre contas
              ainda não está ativo.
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
              <button
                disabled={!!fila.current.size}
                onClick={async () => {
                  try {
                    await nuvem.sair();
                    ver("");
                  } catch {
                    status("Falha ao sair");
                  }
                }}
              >
                <LogOut />
                Sair
              </button>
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
