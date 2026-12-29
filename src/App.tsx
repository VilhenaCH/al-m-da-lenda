import { reconciliarTraumas } from "./regras/identidade";
import { MemoriaMesa } from "./Coordenar";
import { Cartao } from "./Movimento";
import { Abertura } from "./Cinematica";
import { Grade, useIndicador, useRetrato } from "./Transicoes";
import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import {
  BookOpen,
  Heart,
  LayoutGrid,
  Rows3,
  Users,
  Shield,
  Plus,
  LogIn,
  LogOut,
  Cloud,
} from "./Icones";
import { PreferenciasDoSite, useAjustes } from "./Ajustes";
import { Engrenagem, Menu } from "./Menu";
import { UserRound } from "./Icones";
import { Busca } from "./Busca";
import { Criar } from "./Criar";
import { emCena, novoVinculo } from "./regras/cena";
import { Mesa } from "./Mesa";
import { nova, maxPV, type Ficha } from "./regras/ficha";
import { Janela, Simbolo, normal } from "./ui";
import type { conectar } from "./nuvem";
import { Cena } from "./Paisagem";
import { Corvo } from "./Corvo";
import { Avatar, imagemSegura } from "./Fotos";
import { AcoesFicha } from "./Personagem";
import { Conta } from "./Conta";
import { Painel } from "./Painel";
import { useRede } from "./useRede";
import { podeEditar, type Remota, type Evento } from "./campanha";

import { enfileirar, confirmar, semEfeito, type Pendente } from "./fila";

type Servico = Awaited<ReturnType<typeof conectar>>;
type Nuvem = Omit<
  Servico,
  "rede" | "versao" | "excluirFicha" | "revisaoAtual"
> &
  Partial<Pick<Servico, "rede" | "versao" | "excluirFicha" | "revisaoAtual">>;

type Tela = "fichas" | "mestre" | "editor";
function Marca() {
  const { cenario } = useAjustes();
  return (
    <span className={cenario ? "" : "sem-movimento"}>
      <Corvo />
    </span>
  );
}
export function App({ nuvem }: { nuvem: Nuvem }) {
  const [dados, set] = useState<Ficha[]>([]);
  const [id, abrir] = useState(""),
    [tela, ir] = useState<Tela>("fichas"),
    [modal, ver] = useState(""),
    [q, buscar] = useState("");
  const [uid, conta] = useState(""),
    [estado, status] = useState("Conectando…");
  const [lista, emLista] = useState(false);
  const retorno = useRef<{ id: string; y: number } | null>(null);
  useLayoutEffect(() => {
    if (tela !== "fichas" || !retorno.current) return;
    const { id, y } = retorno.current;
    retorno.current = null;
    const origem = Array.from(
      document.querySelectorAll<HTMLButtonElement>("[data-ficha]"),
    ).find((b) => b.dataset.ficha === id);
    if (origem) {
      origem.focus({ preventScroll: true });
      window.scrollTo(0, y);
    }
  }, [tela]);
  const prepararRetrato = useRetrato(tela, uid);
  const principal = useIndicador<HTMLElement>(uid + tela);
  const fila = useRef(new Map<string, Pendente>()),
    salvando = useRef(false);
  // Somente na memória do autor até a confirmação do canal. Nunca antecipar
  // uma jogada reservada ao mestre na ficha de quem lançou os dados.
  const [recentes, antecipar] = useState<Evento[]>([]);
  const [cancelamentos, cancelar] = useState<Record<string, number>>({});
  const [mudanca, agendar] = useState(0);
  const [autor, selecao] = useState("");
  const revisoes = useRef(new Map<string, number>());
  const persistidas = useRef(new Set<string>());
  const receber = useCallback(
    (lista: Remota[]) => {
      const novas = lista.filter(
        (r) => !fila.current.has(r.dono + "/" + r.f.id),
      );
      for (const r of novas) {
        revisoes.current.set(r.dono + "/" + r.f.id, r.revisao);
        nuvem.versao?.(r.dono, r.f.id, r.revisao);
      }
      const ids = new Set(lista.map((r) => r.f.id));
      const removidas = new Set(
        [...persistidas.current].filter((id) => !ids.has(id)),
      );
      persistidas.current = ids;
      set((antes) => [
        ...antes.filter(
          (f) => !removidas.has(f.id) && !novas.some((r) => r.f.id === f.id),
        ),
        ...novas.map((r) => r.f),
      ]);
    },
    [nuvem],
  );
  const mesaDaFicha =
    tela === "editor" && (!autor || autor === uid)
      ? dados.find((x) => x.id === id)?.mesa
      : undefined;
  const estadoRede = useRede(nuvem.rede, uid, receber, mesaDaFicha);
  // O canal pode entregar o evento antes ou depois de gravar() terminar.
  // A prévia deixa de existir assim que a assinatura traz o mesmo registro.
  const recebidos = new Set(
    estadoRede.eventos.filter((e) => e.autor === uid).map((e) => e.id),
  );
  const aguardando = recentes.filter((e) => !recebidos.has(e.id));
  useEffect(() => {
    if (aguardando.length !== recentes.length)
      antecipar((lista) => lista.filter((e) => !recebidos.has(e.id)));
  }, [aguardando.length, recentes.length, estadoRede.eventos]);
  const dono = autor || uid,
    chave = dono + "/" + id;
  const remota = estadoRede.compartilhadas.find(
    (r) => r.dono === dono && r.f.id === id,
  );
  const [emBranco, iniciar] = useState<Ficha>();
  const minhas = dados
    .map(reconciliarTraumas)
    .map((x) =>
      x.mesa &&
      estadoRede.confirmadas &&
      !estadoRede.mesas.some((c) => c.id === x.mesa)
        ? { ...x, ...novoVinculo(""), privada: true, edicao: "dono" as const }
        : x,
    );
  const f =
    dono === uid
      ? (minhas.find((x) => x.id === id) ??
        (emBranco?.id === id ? emBranco : undefined))
      : remota && (fila.current.get(chave)?.f ?? remota.f);
  const campanha = estadoRede.mesas.find((c) => c.id === f?.mesa);
  const leitura = !!f && !podeEditar(f, dono, uid, campanha);
  useEffect(() => {
    if (remota && !fila.current.has(chave))
      nuvem.versao?.(dono, id, remota.revisao);
  }, [remota, nuvem, chave, dono, id]);

  const sessao = useRef(0);
  const [erroLogin, informar] = useState("");
  useEffect(() => {
    let geracao = 0;
    const parar = nuvem.observar(async (u) => {
      const atual = ++geracao;
      conta("");
      selecao("");
      fila.current.clear();
      antecipar([]);
      revisoes.current.clear();
      persistidas.current.clear();
      sessao.current++;
      ver("");
      buscar("");
      emLista(false);
      retorno.current = null;
      informar("");
      iniciar(undefined);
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
        persistidas.current = new Set(fichas.map((f) => f.id));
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
    const timer = setTimeout(
      async () => {
        if (salvando.current || atual !== sessao.current) return;
        salvando.current = true;
        try {
          let atrasada = false;
          while (fila.current.size) {
            const [k, p] = fila.current.entries().next().value!;
            const passo = p.passos[0];
            const resultado = passo.evento
              ? await nuvem.gravar(p.dono, passo.f, [passo.evento], passo.antes)
              : await nuvem.gravar(p.dono, passo.f);
            if (sessao.current !== atual) return;
            const ainda = fila.current.get(k);
            if (!ainda) continue;
            const { restante, restaurada } = confirmar(
              ainda,
              passo,
              resultado === "atrasada",
            );
            if (restante) fila.current.set(k, restante);
            else fila.current.delete(k);
            if (restaurada) {
              atrasada = true;
              const ids = new Set(ainda.passos.map((p) => p.evento?.id));
              antecipar((lista) =>
                lista.map((e) => (ids.has(e.id) ? semEfeito(e) : e)),
              );
              cancelar((v) => ({ ...v, [k]: (v[k] ?? 0) + 1 }));
              set((lista) =>
                lista.map((x) => (x.id === restaurada.id ? restaurada : x)),
              );
            }
          }
          status(
            atrasada
              ? "Jogada sem efeito · A cena ou o Pavor mudou"
              : "Na nuvem",
          );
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
      },
      [...fila.current.values()].some((p) => p.jogada) ? 0 : 500,
    );
    return () => clearTimeout(timer);
  }, [mudanca, uid, nuvem]);
  function navegar(t: Tela) {
    if (t !== "editor") iniciar(undefined);
    if (t === "fichas" && tela === "editor" && retorno.current?.id === id)
      prepararRetrato(id);
    if (t === "fichas") estadoRede.selecionar("");
    if (t === "mestre") retorno.current = null;
    ir(t);
    window.scrollTo(0, 0);
  }
  const [abrirAcesso, iniciarAcesso] = useState(false);
  function editar(x: Ficha, quem = "", acesso = false) {
    iniciarAcesso(acesso);
    retorno.current =
      tela === "fichas" ? { id: x.id, y: window.scrollY } : null;
    if (tela === "fichas" && x.pronta) prepararRetrato(x.id);
    selecao(quem);
    abrir(x.id);
    navegar("editor");
  }
  function alterar(patch: Partial<Ficha>, evento?: Evento) {
    if (!f || leitura) return;
    salvar(f, dono, patch, evento);
  }
  function salvar(
    f: Ficha,
    dono: string,
    patch: Partial<Ficha>,
    evento?: Evento,
  ) {
    const id = f.id,
      chave = dono + "/" + id;
    const nova = enfileirar(fila.current.get(chave), dono, f, patch, evento);
    if (dono === uid)
      set((antes) =>
        antes.some((x) => x.id === id)
          ? antes.map((x) => (x.id === id ? nova.f : x))
          : [...antes, nova.f],
      );
    if (emBranco?.id === id) iniciar(undefined);
    if (uid) {
      fila.current.set(chave, nova);
      if (evento && evento.autor === uid && evento.canal !== "mestre")
        antecipar((lista) => [evento, ...lista].slice(0, 45));
      status("Salvando…");
      agendar((n) => n + 1);
    }
  }
  function exclusao(x: Ficha) {
    const k = uid + "/" + x.id;
    return {
      salvando: fila.current.has(k),
      excluir: async () => {
        if (fila.current.has(k) || !nuvem.excluirFicha) throw Error("Pendente");
        const inicio = sessao.current;
        await nuvem.excluirFicha(uid, x.id);
        if (inicio !== sessao.current) return;
        persistidas.current.delete(x.id);
        set((lista) => lista.filter((y) => y.id !== x.id));
        if (id === x.id) {
          abrir("");
          selecao("");
          navegar("fichas");
        }
      },
    };
  }
  const filtradas = minhas.filter((x) =>
    normal(x.nome + " " + x.origem).includes(normal(q.trim())),
  );
  const concluidas = filtradas.filter((x) => x.pronta).length;
  const rascunhos = filtradas.length - concluidas;
  const prontas = minhas.filter((x) => x.pronta);
  function vincular(ids: string[], privada: boolean) {
    const mesa = estadoRede.atual;
    if (!mesa || mesa.mestre !== uid || mesa.encerrando) return;
    for (const x of prontas) {
      if (!ids.includes(x.id) || x.mesa || fila.current.has(uid + "/" + x.id))
        continue;
      salvar(x, uid, {
        ...novoVinculo(mesa.id),
        privada,
        edicao: "dono",
      });
    }
  }
  const sair = () => navegar(autor ? "mestre" : "fichas");
  const props = { f: f!, alterar, sair };
  async function desconectar() {
    if (fila.current.size) return;
    try {
      await nuvem.sair();
      ver("");
    } catch {
      status("Falha ao sair");
    }
  }
  const bloquear = estado === "Conectando…" || estado === "Falha ao carregar";
  if (!uid)
    return (
      <PreferenciasDoSite key="visitante" uid="">
        <Abertura pronta={!bloquear}>
          <Cena>
            <div className="wrap">
              <Corvo />
              <h1>
                <span className="linha-titulo">
                  <b>Além da</b>
                </span>{" "}
                <span className="linha-titulo">
                  <b>Lenda</b>
                </span>
              </h1>
              <p>
                Crie sobreviventes e jogue suas campanhas em qualquer
                dispositivo.
              </p>
              {estado === "Falha ao carregar" ? (
                <>
                  <p role="status">{estado}</p>
                  <div className="actions">
                    <button onClick={() => location.reload()}>
                      Tentar novamente
                    </button>
                    <button onClick={() => nuvem.sair()}>Trocar conta</button>
                  </div>
                </>
              ) : (
                <button
                  className="primary"
                  disabled={bloquear || estado === "Entrando…"}
                  aria-busy={bloquear || estado === "Entrando…"}
                  aria-label="Entrar com Google"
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
                  {estado === "Entrando…" ? "Entrando…" : "Entrar com Google"}
                </button>
              )}
              <span className="apenas-leitor" role="status" aria-atomic="true">
                {estado === "Conectando…"
                  ? "Verificando sua sessão…"
                  : estado === "Entrando…"
                    ? estado
                    : ""}
              </span>
              {erroLogin && <p role="alert">{erroLogin}</p>}
            </div>
          </Cena>
        </Abertura>
      </PreferenciasDoSite>
    );
  return (
    <PreferenciasDoSite key={uid} uid={uid}>
      <MemoriaMesa>
        <header>
          <div className="wrap row">
            <button
              aria-label="Além da Lenda"
              className="logo"
              onClick={() => navegar("fichas")}
            >
              <Marca />
              <span className="nome-site">ALÉM DA LENDA</span>
            </button>
            <nav ref={principal}>
              <button
                aria-pressed={tela !== "mestre"}
                onClick={() => navegar("fichas")}
              >
                <Users />
                Sobreviventes
              </button>
              <button
                aria-pressed={tela === "mestre"}
                onClick={() => {
                  estadoRede.selecionar("");
                  navegar("mestre");
                }}
              >
                <Shield />
                Campanhas
              </button>
            </nav>
            <div className="actions conta">
              <Engrenagem />
              <Menu
                titulo="Menu da conta"
                icone={
                  <Avatar
                    src={estadoRede.jogador?.avatar}
                    nome={estadoRede.jogador?.nome}
                  />
                }
              >
                <button onClick={() => ver("Meu perfil")}>
                  <UserRound />
                  Meu perfil
                </button>
                <button onClick={() => ver("Regras rápidas")}>
                  <BookOpen />
                  Regras rápidas
                </button>
                <button onClick={() => ver("Salvamento")}>
                  <Cloud />
                  Salvamento <small>{estado}</small>
                </button>
                <button disabled={!!fila.current.size} onClick={desconectar}>
                  <LogOut />
                  Sair
                </button>
              </Menu>
            </div>
          </div>
        </header>
        {estado !== "Na nuvem" && estado !== "Salvando…" && (
          <button className="aviso-nuvem" onClick={() => ver("Salvamento")}>
            <Cloud />
            {estado}
          </button>
        )}
        {tela === "editor" && f ? (
          f.pronta ? (
            <Mesa
              key={chave}
              voltarParaMesa={!!autor}
              abrirAcesso={abrirAcesso}
              cancelamento={cancelamentos[chave]}
              registrando={!!fila.current.get(chave)?.jogada}
              {...props}
              uid={uid}
              {...(uid === dono ? exclusao(f) : {})}
              dona={uid === dono}
              leitura={leitura}
              mesas={estadoRede.mesas}
              eventos={[
                ...estadoRede.eventos,
                ...aguardando.filter(
                  (e) =>
                    dono === uid &&
                    e.autor === uid &&
                    e.ficha === id &&
                    e.mesa === campanha?.id,
                ),
              ].filter(
                (e) =>
                  e.ficha === id &&
                  (e.mesa === f.mesa || (!e.mesa && e.autor === uid)),
              )}
            />
          ) : (
            <Criar key={id} {...props} />
          )
        ) : (
          <main key={tela} className="wrap library">
            {(tela !== "mestre" || !estadoRede.atual) && (
              <Cena>
                <div className="titulo-acervo">
                  <h1>{tela === "mestre" ? "Campanhas" : "Sobreviventes"}</h1>
                  {tela === "fichas" && (
                    <div
                      className="total-acervo"
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      {concluidas} {concluidas === 1 ? "ficha" : "fichas"} ·{" "}
                      {rascunhos} {rascunhos === 1 ? "rascunho" : "rascunhos"}
                    </div>
                  )}
                </div>
              </Cena>
            )}
            {tela !== "mestre" && (
              <div className="barra-acervo">
                <Busca
                  nome="Filtrar fichas"
                  dica="Nome ou origem"
                  valor={q}
                  mudar={buscar}
                />
                <div className="alternar-lista">
                  <button
                    onClick={() => emLista(false)}
                    aria-label="Ver em grade"
                    title="Ver em grade"
                    aria-pressed={!lista}
                  >
                    <LayoutGrid />
                  </button>
                  <button
                    onClick={() => emLista(true)}
                    aria-label="Ver em lista"
                    title="Ver em lista"
                    aria-pressed={lista}
                  >
                    <Rows3 />
                  </button>
                </div>
                <button
                  className="primary"
                  aria-label="Criar sobrevivente"
                  onClick={() => {
                    buscar("");
                    const x = nova();
                    x.jogador = estadoRede.jogador?.nome || "";
                    iniciar(x);
                    editar(x);
                  }}
                >
                  <Plus />
                  <span>Criar sobrevivente</span>
                </button>
              </div>
            )}
            {tela === "mestre" && (
              <Painel
                estado={estadoRede}
                uid={uid}
                rede={nuvem.rede}
                abrir={(r) => editar(r.f, r.dono)}
                vincular={vincular}
                proprias={prontas.map((f) => ({
                  f,
                  dono: uid,
                  revisao:
                    nuvem.revisaoAtual?.(uid, f.id) ??
                    revisoes.current.get(uid + "/" + f.id) ??
                    0,
                  salvando: fila.current.has(uid + "/" + f.id),
                }))}
              />
            )}
            {tela !== "mestre" && (
              <Grade classe={"grid fichas-acervo" + (lista ? " em-lista" : "")}>
                {!filtradas.length && (
                  <p role="status">
                    {q
                      ? "Nenhuma ficha encontrada."
                      : "Crie um sobrevivente para começar."}
                  </p>
                )}
                {filtradas.map((x, i) => (
                  <Cartao key={x.id}>
                    <button
                      className="origin"
                      data-ficha={x.id}
                      aria-label={[
                        x.nome || "Sem nome",
                        x.origem || "Origem pendente",
                        x.pronta
                          ? x.pv + "/" + maxPV(x) + " PV"
                          : "Rascunho · Etapa " + (x.etapa + 1),
                        x.pronta ? x.tracos.join(", ") : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      onClick={() => editar(x)}
                    >
                      {imagemSegura(x.foto) ? (
                        <span className="moldura-retrato">
                          <img
                            loading="lazy"
                            className="retrato"
                            alt=""
                            src={x.foto}
                          />
                        </span>
                      ) : (
                        <Simbolo nome={x.origem} />
                      )}
                      <span>
                        <strong>{x.nome || "Sem nome"}</strong>
                        <small>{x.origem || "Origem pendente"}</small>
                      </span>

                      {x.pronta && (
                        <span
                          className="lista-tracos"
                          aria-label="Traços ativos"
                        >
                          {x.tracos.length
                            ? x.tracos.map((t, i) => <span key={i}>{t}</span>)
                            : "Sem traços ativos"}
                        </span>
                      )}
                    </button>
                    <div className="rodape-personagem">
                      {x.pronta ? (
                        <span className="pv-acervo">
                          <Heart />
                          {x.pv}/{maxPV(x)} PV
                        </span>
                      ) : (
                        <span className="rascunho">Etapa {x.etapa + 1}/6</span>
                      )}
                      {!x.pronta && (
                        <button onClick={() => editar(x)}>
                          Continuar criação
                        </button>
                      )}
                      <AcoesFicha
                        cartao
                        acesso={
                          x.pronta ? () => editar(x, "", true) : undefined
                        }
                        f={x}
                        alterar={(p) => salvar(x, uid, p)}
                        {...exclusao(x)}
                      />
                    </div>
                  </Cartao>
                ))}
              </Grade>
            )}
          </main>
        )}
        {modal && (
          <Janela titulo={modal} fechar={() => ver("")}>
            {modal === "Meu perfil" ? (
              estadoRede.jogador !== undefined && nuvem.rede ? (
                <Conta
                  uid={uid}
                  rede={nuvem.rede}
                  mesas={estadoRede.mesas}
                  inicial={estadoRede.jogador}
                  fechar={() => ver("")}
                />
              ) : (
                <p>
                  {estadoRede.erroPerfil
                    ? "Perfil indisponível. Confira as regras do Firestore e recarregue a página."
                    : "Carregando perfil…"}
                </p>
              )
            ) : modal === "Salvamento" ? (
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
                    Outra sessão modificou a ficha. Copie suas alterações antes
                    de recarregar. A nuvem foi preservada.
                  </p>
                )}
                <button disabled={!!fila.current.size} onClick={desconectar}>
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
                  Só o atributo explode por padrão. No máximo, some outro dado
                  um passo acima até chegar ao d20. Queridinha também permite
                  explosões da habilidade em testes sociais. O crítico exige o
                  máximo natural do atributo e a metade superior de uma
                  habilidade d6 ou maior. Ambos precisam contar. Um 20 natural
                  válido tem prioridade.
                </p>
                <h3>Adversidade</h3>
                <p>
                  Comece com zero. Antes de confirmar, cada ponto gasto soma +1.
                  Uma falha final rende um ponto, até cinco. Habilidades de
                  origem podem mudar esse ganho.
                </p>
                <h3>Na mesa</h3>
                <p>
                  O mestre define o que o teste resolve. Efeitos de origem sem
                  controle próprio são administrados pela mesa nos contadores e
                  anotações.
                </p>
                <h3>Traços e traumas</h3>
                <p>
                  Escolha quatro traços ou cinco e um trauma. Distribua dois
                  aumentos. Graus 1, 2 e 3 permitem um, dois e três usos por
                  cena com d4, d6 e d8. O dado de traço é separado. A mesa
                  aplica a habilidade proposta.
                </p>
                <p>
                  {(!f?.mesa ||
                    ((dono === uid || campanha?.mestre === uid) &&
                      !!emCena(f, campanha).pavor)) && (
                    <>
                      Com Pavor, ignore sequências abaixo do dado após as
                      explosões. Se nenhuma restar, a falha é automática. Um 1
                      encerra o Pavor.{" "}
                    </>
                  )}
                  Superar um trauma exige uma ação e Garra pura contra DT 9. O
                  quarto trauma causa colapso.
                </p>
                <h3>Vantagens e condições</h3>
                <p>
                  Comece com uma Vantagem. No Interlúdio, adicione uma ou troque
                  uma que não seja permanente. A Exposição segue independente
                  dos seis espaços. Condições leves, médias e graves sobem a DT
                  em 1, 2 e 3. Só vale o maior aumento aplicável.
                </p>
                <h3>Em breve</h3>
                <p>
                  Cartas de Convergência, rituais e comparação automática de
                  testes opostos.
                </p>
              </>
            )}
          </Janela>
        )}
      </MemoriaMesa>
    </PreferenciasDoSite>
  );
}
