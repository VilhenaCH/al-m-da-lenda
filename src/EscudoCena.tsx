import { SinalEnvio } from "./Estigma";
import { ConfirmarAcao } from "./ConfirmarAcao";
import { Vantagens } from "./Vantagens";
import { maxPV, type Ficha } from "./regras/ficha";
import { chaveIntervalo } from "./regras/vantagens";
import { Condicoes } from "./Condicoes";
import { useAjustes } from "./Ajustes";
import { Expansao, Presenca } from "./Movimento";
import { useSyncExternalStore, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CirclePlus,
  Claquete,
  Eye,
  Minus,
  Plus,
  SlidersHorizontal,
} from "./Icones";
import {
  inicioCena,
  podeEditar,
  tiposCena,
  type Campanha,
  type Rede,
  type CenaMesa,
  type Remota,
} from "./campanha";
import {
  emCena,
  gravarCena,
  avancar,
  niveisPavor,
  limiteItem,
  ajusteItem,
} from "./regras/cena";
import { inventario, modelo } from "./regras/inventario";
import { armaCurta, recurso } from "./regras/combate";
import { Janela, type Editor } from "./ui";
import { Tracos } from "./Tracos";
import { Inventario } from "./Inventario";

function useComando() {
  const trava = useRef(false),
    [ocupado, marcar] = useState(false),
    [erro, avisar] = useState("");
  async function executar(acao: () => Promise<void>) {
    if (trava.current) return;
    trava.current = true;
    marcar(true);
    avisar("");
    try {
      await acao();
      return true;
    } catch (e) {
      avisar(
        e instanceof Error && !("code" in e)
          ? e.message
          : "Não foi possível salvar. Confira a conexão e as permissões da campanha.",
      );
      return false;
    } finally {
      trava.current = false;
      marcar(false);
    }
  }
  return { ocupado, executar, erro };
}

function Tipo({
  valor,
  mudar,
  nome,
}: {
  valor: CenaMesa["tipo"];
  mudar: (v: CenaMesa["tipo"]) => void;
  nome: string;
}) {
  return (
    <select
      aria-label={nome}
      value={valor}
      onChange={(e) => mudar(e.target.value as CenaMesa["tipo"])}
    >
      {tiposCena.map((t) => (
        <option key={t}>{t}</option>
      ))}
    </select>
  );
}

export function Sessao({ c, rede }: { c: Campanha; rede: Rede }) {
  const [edicao, editar] = useState<{ base: Campanha; valor: string }>();
  const { ocupado, executar, erro } = useComando();
  const n = Number(edicao?.valor);
  const valido = !!edicao && /^\d{1,4}$/.test(edicao.valor);
  const mudou = edicao?.base.sessao !== c.sessao;
  return (
    <>
      <button
        className="numero-sessao"
        aria-label={"Definir sessão · Sessão " + (c.sessao ?? 1)}
        onClick={() => editar({ base: c, valor: String(c.sessao ?? 1) })}
      >
        <Claquete /> Sessão {c.sessao ?? 1}
      </button>
      {edicao && (
        <Janela
          titulo="Definir sessão"
          fechar={() => {
            if (!ocupado) editar(undefined);
          }}
        >
          <form
            className="edita-sessao"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                valido &&
                !mudou &&
                (await executar(() => rede.definirSessao(edicao.base, n)))
              )
                editar(undefined);
            }}
          >
            <label>
              Número da sessão
              <input
                inputMode="numeric"
                pattern="[0-9]{1,4}"
                required
                maxLength={4}
                value={edicao.valor}
                disabled={ocupado}
                onFocus={(e) => e.target.select()}
                onChange={(e) => editar({ ...edicao, valor: e.target.value })}
              />
            </label>
            <p>
              Visível para toda a mesa. A cena, o Pavor e os usos dos traços
              continuam como estão.
            </p>
            {mudou ? (
              <p role="alert">
                A sessão mudou. Feche e abra de novo para editar.
              </p>
            ) : erro ? (
              <p role="alert">{erro}</p>
            ) : (
              !valido && <small>Use um número de 0 a 9999.</small>
            )}
            <button
              className="primary wide"
              disabled={ocupado || !valido || mudou}
            >
              {ocupado ? "Salvando…" : "Salvar sessão"}
            </button>
          </form>
        </Janela>
      )}
    </>
  );
}

export function BarraCena({
  c,
  gm,
  rede,
}: {
  c: Campanha;
  gm: boolean;
  rede: Rede;
}) {
  const cena = c.cena ?? inicioCena;
  const [proxima, abrir] = useState<CenaMesa["tipo"]>();
  const { ocupado, executar, erro } = useComando();
  async function mudar(nova: CenaMesa) {
    if (await executar(() => rede.conduzir(c, nova))) abrir(undefined);
  }
  if (!gm)
    return (
      <div className="identidade-jogo cena-leitura" aria-live="polite">
        Cena {cena.numero} · {cena.tipo}
      </div>
    );
  return (
    <div className="identidade-jogo faixa-cena">
      <fieldset
        disabled={ocupado}
        aria-label="Conduzir cena"
        aria-busy={ocupado}
      >
        <strong aria-live="polite">Cena {cena.numero}</strong>
        <Tipo
          nome="Tipo de cena"
          valor={cena.tipo}
          mudar={(tipo) => mudar({ ...cena, tipo })}
        />
        <button
          aria-pressed={!!cena.pavor}
          onClick={() =>
            mudar({ ...cena, pavor: cena.pavor ? "" : crypto.randomUUID() })
          }
        >
          <Eye />
          {cena.pavor ? "Desligar Pavor" : "Habilitar Pavor"}
        </button>
        <button onClick={() => abrir("Livre")}>
          <CirclePlus />
          Próxima cena
        </button>
      </fieldset>
      {ocupado && (
        <small role="status">
          <SinalEnvio /> Salvando cena…
        </small>
      )}
      {erro && !proxima && <p role="alert">{erro}</p>}
      {proxima && (
        <Janela
          titulo={"Iniciar cena " + (cena.numero + 1) + "?"}
          fechar={() => abrir(undefined)}
        >
          <fieldset className="identidade-jogo acoes-marca" disabled={ocupado}>
            <p>
              Renova os usos de traços e encerra as superações da cena e o Pavor
              de todos. Para manter os usos, altere apenas o tipo da cena atual.
            </p>
            <Tipo nome="Tipo da próxima cena" valor={proxima} mudar={abrir} />
            {erro && <p role="alert">{erro}</p>}
            <button onClick={() => mudar(avancar(cena, proxima))}>
              Confirmar avanço
            </button>
            <button onClick={() => abrir(undefined)}>Cancelar</button>
          </fieldset>
        </Janela>
      )}
    </div>
  );
}

function Recursos({ f, alterar }: Editor) {
  return (
    <div>
      {inventario(f).map((item, i) => {
        const max = limiteItem(item),
          d = recurso(item);
        if (!max && !d && !armaCurta(item)) return null;
        function opcao(delta: number) {
          try {
            return ajusteItem(f, i, delta);
          } catch {
            return undefined;
          }
        }
        const { Icon } = modelo(item);
        const menos = opcao(-1),
          mais = opcao(1);
        return (
          <div className="recurso-escudo" key={i}>
            <span>
              <Icon />
              {item.nome}
              <small
                className="saldo-cena"
                aria-live="polite"
                key={d + "/" + item.usos}
              >
                {max
                  ? (item.usos ?? max) + "/" + max + " usos"
                  : d
                    ? "d" + d
                    : "Quebrada"}
              </small>
            </span>
            <button
              disabled={!menos}
              aria-label={"Gastar uso de " + item.nome}
              onClick={() => menos && alterar(menos)}
            >
              <Minus />
            </button>
            <button
              disabled={!mais}
              aria-label={"Repor uso de " + item.nome}
              onClick={() => mais && alterar(mais)}
            >
              <Plus />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// Uma fila por ficha sobrevive à troca de aba. Cada escrita usa a revisão
// que a anterior acabou de confirmar. Em conflito, não reaplicar sobre outro estado.
type EstadoFila = { projecao?: Remota; pendentes: number; erro?: string };
function criarFila(liberar: () => void) {
  let estado: EstadoFila = { pendentes: 0 },
    cauda = Promise.resolve(),
    geracao = 0;
  const ouvintes = new Set<() => void>();
  function mudar(e: EstadoFila) {
    estado = e;
    ouvintes.forEach((fn) => fn());
  }
  return {
    ler: () => estado,
    ouvir: (fn: () => void) => {
      ouvintes.add(fn);
      return () => {
        ouvintes.delete(fn);
        if (!ouvintes.size && !estado.pendentes) liberar();
      };
    },
    gravar(
      rede: Rede,
      c: Campanha,
      base: Remota,
      p: Partial<Ficha>,
      sucesso: () => void,
    ) {
      const lote = geracao;
      mudar({
        projecao: {
          ...base,
          f: { ...base.f, ...p },
          revisao: base.revisao + 1,
        },
        pendentes: estado.pendentes + 1,
      });
      cauda = cauda.then(async () => {
        if (lote !== geracao) return;
        try {
          await rede.gerenciar(c, base, p);
          mudar({ ...estado, pendentes: estado.pendentes - 1 });
          sucesso();
          if (!ouvintes.size && !estado.pendentes) liberar();
        } catch (e) {
          geracao++;
          mudar({
            pendentes: 0,
            erro:
              "Não salvou " +
              estado.pendentes +
              " ajuste(s). " +
              (e instanceof Error && e.message.startsWith("A ficha mudou")
                ? "A ficha mudou. Confira os valores."
                : "Confira a conexão e a permissão."),
          });
        }
      });
      return cauda;
    },
  };
}
const porRede = new WeakMap<Rede, Map<string, ReturnType<typeof criarFila>>>();
function filaFicha(rede: Rede, chave: string) {
  let filas = porRede.get(rede);
  if (!filas) {
    filas = new Map();
    porRede.set(rede, filas);
  }
  if (!filas.has(chave))
    filas.set(
      chave,
      criarFila(() => filas.delete(chave)),
    );
  return filas.get(chave)!;
}
export function Gerenciar({
  r,
  c,
  rede,
  uid,
}: {
  r: Remota & { salvando?: boolean };
  c: Campanha;
  rede: Rede;
  uid: string;
}) {
  const { suave } = useAjustes();
  const [aberto, abrir] = useState(false),
    [modo, mostrar] = useState("Traços"),
    [volta, lembrar] = useState<{
      chave: string;
      revisao: number;
      antes: Partial<Ficha>;
      depois: Partial<Ficha>;
    }>();
  const chave = JSON.stringify([c.id, c.cena, c.sessao, r.dono, r.f.id]);
  const fila = filaFicha(rede, chave);
  const { projecao, pendentes, erro } = useSyncExternalStore(
    fila.ouvir,
    fila.ler,
  );
  const ocupado = pendentes > 0;
  const base = projecao && projecao.revisao > r.revisao ? projecao : r;
  const undo =
    !ocupado && volta?.chave === chave && volta.revisao <= base.revisao
      ? volta
      : null;
  const f = useMemo(() => emCena(base.f, c), [base.f, c]);
  const ativacao = c.cena?.pavor;
  if (uid !== c.mestre || r.f.mesa !== c.id) return null;
  if (!podeEditar(r.f, r.dono, uid, c))
    return (
      <small className="edicao-fechada">
        Somente leitura · O dono precisa liberar a edição para o mestre.
      </small>
    );
  function alterar(p: Partial<typeof f>) {
    if (r.salvando) return;
    const campos = (Object.keys(p) as (keyof Ficha)[]).filter(
      (k) => JSON.stringify(p[k]) !== JSON.stringify(f[k]),
    );
    if (!campos.length) return;
    const antes = Object.fromEntries(campos.map((k) => [k, f[k]]));
    // Usos e graus dependem da ordem dos traços, e as marcas da lista de Vantagens.
    const dependencias: (keyof Ficha)[] = [];
    if ("usosTracos" in p || "graus" in p) dependencias.push("tracos", "graus");
    if ("sinais" in p || "permanentes" in p) dependencias.push("vantagens");
    const depois = Object.fromEntries(
      [...campos, ...dependencias].map((k) => [k, k in p ? p[k] : f[k]]),
    );
    return fila.gravar(rede, c, base, gravarCena(f, p), () =>
      lembrar({ chave, revisao: base.revisao + 1, antes, depois }),
    );
  }
  const campos = undo ? (Object.keys(undo.depois) as (keyof Ficha)[]) : [];
  const conflito =
    undo &&
    campos.some((k) => JSON.stringify(undo.depois[k]) !== JSON.stringify(f[k]));
  const ponto =
    campos.length === 1 &&
    (campos[0] === "adv" || campos[0] === "pv" || campos[0] === "exposicao")
      ? campos[0]
      : null;
  function desfazer() {
    if (!undo || r.salvando) return;
    return fila.gravar(rede, c, base, gravarCena(f, undo.antes), () =>
      lembrar(undefined),
    );
  }
  const medo = f.pavor ?? 0;
  function ajustar(d: number) {
    if (ativacao && niveisPavor.includes(d))
      alterar({
        pavor: d,
        pavorAtivo: d ? ativacao : "",
        consequencia: (f.consequencia ?? 0) + 1,
      });
  }
  return (
    <div className="identidade-jogo controle-escudo">
      <button
        className="gerenciar"
        aria-label={(aberto ? "Recolher" : "Gerenciar") + " · " + f.nome}
        aria-expanded={aberto}
        onClick={(e) => {
          const botao = e.currentTarget;
          abrir(!aberto);
          if (
            !aberto &&
            botao.getBoundingClientRect().bottom > window.innerHeight - 160
          )
            requestAnimationFrame(() => {
              if (
                botao.isConnected &&
                botao.getAttribute("aria-expanded") === "true"
              )
                botao.scrollIntoView?.({
                  block: "center",
                  behavior: suave ? "smooth" : "instant",
                });
            });
        }}
      >
        <SlidersHorizontal />
        {aberto ? "Recolher" : "Gerenciar"}
        {aberto ? <ChevronUp /> : <ChevronDown />}
      </button>
      <Presenca>
        {aberto && (
          <Expansao>
            <div className="edicao-escudo">
              {erro && <p role="alert">{erro}</p>}
              {(ocupado || r.salvando) && (
                <small role="status">
                  <SinalEnvio />
                  <span className="apenas-leitor">Salvando…</span>
                </small>
              )}
              <fieldset
                disabled={r.salvando}
                aria-label={"Recursos de " + f.nome}
              >
                {undo &&
                  (!conflito ? (
                    <button className="voltar-ajuste" onClick={desfazer}>
                      Desfazer último ajuste
                    </button>
                  ) : ponto ? (
                    <ConfirmarAcao
                      contexto={r.revisao}
                      titulo={`${ponto === "pv" ? "PV" : ponto === "adv" ? "PA" : "Exposição"} mudou para ${f[ponto] ?? 0}. Voltar a ${undo.antes[ponto] ?? 0}?`}
                      icone={<SlidersHorizontal />}
                      confirmacao="Confirmar reposição"
                      executar={desfazer}
                    >
                      Revisar ajuste
                    </ConfirmarAcao>
                  ) : (
                    <small role="status">
                      O mesmo recurso mudou depois do ajuste. Corrija
                      manualmente para preservar a edição mais recente.
                    </small>
                  ))}
                <div className="pontos-mestre">
                  {(
                    [
                      ["PV", "pv", maxPV(f)],
                      ["PA", "adv", 5],
                      ["Exposição", "exposicao", 6],
                    ] as const
                  ).map(([label, k, limite]) => {
                    const n = f[k] ?? 0;
                    const ajustarPonto = (delta: number) =>
                      alterar({
                        [k]: n + delta,
                        ...(k === "pv" && n === 0 && delta === 1 && f.condicoes
                          ? {
                              condicoes: f.condicoes.filter(
                                (x) =>
                                  x !== "Morrendo" &&
                                  (x !== "Inconsciente" ||
                                    f.porCansaco ||
                                    f.inconscienteManual),
                              ),
                            }
                          : {}),
                      });
                    return (
                      <div key={k}>
                        <strong>{label}</strong>
                        <span>
                          {n} <small>/ {limite}</small>
                        </span>
                        <button
                          aria-label={"Reduzir " + label}
                          disabled={n <= 0}
                          onClick={() => ajustarPonto(-1)}
                        >
                          <Minus />
                        </button>
                        <button
                          aria-label={"Aumentar " + label}
                          disabled={n >= limite}
                          onClick={() => ajustarPonto(1)}
                        >
                          <Plus />
                        </button>
                        {k === "pv" && n >= limite && n < 32 && (
                          <ConfirmarAcao
                            contexto={r.revisao}
                            titulo={`Forçar ${n + 1} PV acima do máximo de ${limite}?`}
                            icone={<Plus />}
                            confirmacao="Confirmar PV"
                            executar={() => ajustarPonto(1)}
                          >
                            Forçar +1 PV
                          </ConfirmarAcao>
                        )}
                      </div>
                    );
                  })}
                </div>
                {ativacao && (
                  <div className="recurso-escudo">
                    {medo ? (
                      <>
                        <strong
                          className="saldo-cena"
                          aria-live="polite"
                          key={medo}
                        >
                          Pavor · d{medo}
                        </strong>
                        <button
                          aria-label="Reduzir Pavor"
                          disabled={medo === 6}
                          onClick={() =>
                            ajustar(niveisPavor[niveisPavor.indexOf(medo) - 1])
                          }
                        >
                          <Minus />
                        </button>
                        <button
                          aria-label="Aumentar Pavor"
                          disabled={medo === 20}
                          onClick={() =>
                            ajustar(niveisPavor[niveisPavor.indexOf(medo) + 1])
                          }
                        >
                          <Plus />
                        </button>
                        <button onClick={() => ajustar(0)}>Encerrar</button>
                      </>
                    ) : (
                      <button onClick={() => ajustar(6)}>
                        <Eye />
                        Aplicar Pavor · d6
                      </button>
                    )}
                  </div>
                )}
                <Condicoes mestre f={f} alterar={alterar} />
                <div className="modos-tracos modos-escudo">
                  {["Traços", "Vantagens", "Itens"].map((nome) => (
                    <button
                      key={nome}
                      aria-pressed={nome === modo}
                      onClick={() => mostrar(nome)}
                    >
                      {nome}
                    </button>
                  ))}
                </div>
                {modo === "Vantagens" ? (
                  <>
                    <Vantagens
                      key={chave}
                      mestre
                      f={f}
                      alterar={alterar}
                      sessao={c.sessao}
                    />
                    {c.cena?.tipo === "Interlúdio" &&
                      f.avancos?.includes(chaveIntervalo(f)) && (
                        <button
                          onClick={() =>
                            alterar({
                              avancos: f.avancos?.filter(
                                (k) => k !== chaveIntervalo(f),
                              ),
                              ultimoAvanco: "",
                            })
                          }
                        >
                          Reabrir escolha de Vantagem
                        </button>
                      )}
                  </>
                ) : modo === "Itens" ? (
                  <>
                    <Recursos f={f} alterar={alterar} />
                    {c.cena?.tipo === "Interlúdio" &&
                      f.bolsos?.includes(chaveIntervalo(f)) && (
                        <button
                          onClick={() =>
                            alterar({
                              bolsos: f.bolsos?.filter(
                                (k) => k !== chaveIntervalo(f),
                              ),
                              ultimoBolso: "",
                            })
                          }
                        >
                          Reabrir Bolso de Emergência
                        </button>
                      )}
                    <Inventario
                      key={chave}
                      f={f}
                      alterar={alterar}
                      interludio={c.cena?.tipo === "Interlúdio"}
                    />
                  </>
                ) : (
                  <Tracos f={f} alterar={alterar} leitura={false} key={chave} />
                )}
              </fieldset>
            </div>
          </Expansao>
        )}
      </Presenca>
    </div>
  );
}
