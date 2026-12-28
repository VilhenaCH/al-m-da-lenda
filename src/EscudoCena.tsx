import { Condicoes } from "./Condicoes";
import { useAjustes } from "./Ajustes";
import { Expansao, Presenca } from "./Movimento";
import { useMemo, useRef, useState } from "react";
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
      {ocupado && <small role="status">Salvando cena…</small>}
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
    [itens, mostrar] = useState(false);
  const { ocupado, executar, erro } = useComando();
  const f = useMemo(() => emCena(r.f, c), [r.f, c]);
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
    return executar(() => rede.gerenciar(c, r, gravarCena(f, p)));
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
          <Expansao longa>
            <div className="edicao-escudo">
              {erro && <p role="alert">{erro}</p>}
              {(ocupado || r.salvando) && (
                <small role="status">Salvando…</small>
              )}
              <fieldset
                disabled={ocupado || r.salvando}
                aria-label={"Recursos de " + f.nome}
              >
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
                <Condicoes f={f} alterar={alterar} />
                <div className="modos-tracos">
                  <button aria-pressed={!itens} onClick={() => mostrar(false)}>
                    Traços e traumas
                  </button>
                  <button aria-pressed={itens} onClick={() => mostrar(true)}>
                    Itens
                  </button>
                </div>
                {itens ? (
                  <>
                    <Recursos f={f} alterar={alterar} />
                    <Inventario key={r.revisao} f={f} alterar={alterar} />
                  </>
                ) : (
                  <Tracos
                    f={f}
                    alterar={alterar}
                    leitura={false}
                    key={r.revisao}
                  />
                )}
              </fieldset>
            </div>
          </Expansao>
        )}
      </Presenca>
    </div>
  );
}
