import { conteudo } from "./regras/conteudo";
import { Insignia } from "./Insignia";
import { efeitoJogada } from "./regras/jogada";
import { Ruido, SinalEnvio } from "./Estigma";
import { useCritico } from "./Cinematica";
import { motion, useIsPresent } from "motion/react";
import { expandir, Presenca } from "./Movimento";
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useLayoutEffect,
  useRef,
} from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  RotateCw,
  X,
  Flame,
  Dices,
} from "./Icones";
import { useAjustes, publicoInicial } from "./Ajustes";
import { canais, type Canal, type Evento } from "./campanha";
import { registrar, type Ficha } from "./regras/ficha";
import { jogar, gastar, type Pedido, type Jogada } from "./regras/jogada";
import { linha } from "./regras/testes";
import { Bandeja } from "./Bandeja";
import { Menu } from "./Menu";

export function useRolagens(
  f: Ficha,
  uid: string,
  alterar: (patch: Partial<Ficha>, evento?: Evento) => void,
  dona: boolean,
  conectada: boolean,
  registrando: boolean,
  cancelamento = 0,
) {
  const { som, dados } = useAjustes();
  const [emCurso, aguardar] = useState<{ id: string; texto: string }>();
  const [j, mostrar] = useState<Jogada>();
  const idAtual = j?.id;
  const pronto = useCallback(
    () => aguardar((atual) => (atual?.id === idAtual ? undefined : atual)),
    [idAtual],
  );
  useLayoutEffect(() => {
    if (!dados) pronto();
  }, [dados, pronto]);
  const [contexto, renovar] = useState(0);
  const [erro, avisar] = useState("");
  const [escolha, trocar] = useState<{ chave: string; canal: Canal }>();
  const chave = [f.id, f.mesa, f.privada, conectada].join("/");
  const canal =
    escolha?.chave === chave
      ? escolha.canal
      : publicoInicial("auto", conectada, !!f.privada);
  const bloqueado = !dona || !!(f.mesa && !conectada);
  useLayoutEffect(() => {
    renovar((n) => n + 1);
    aguardar(undefined);
    mostrar(undefined);
    avisar("");
  }, [chave, f.cenaVinculo, f.pavorAtivo, cancelamento]);
  useEffect(() => {
    trocar(undefined);
  }, [chave]);
  function publicar(x: Jogada, prefixo: string) {
    const texto = prefixo + x.texto;
    const evento: Evento = {
      nome: f.nome,
      autor: uid,
      mesa: f.mesa || "",
      id: crypto.randomUUID(),
      ficha: f.id,
      quando: Date.now(),
      texto,
      canal: x.canal,
    };
    alterar(
      { ...x.patch, historico: f.mesa ? [] : registrar(f, texto) },
      f.mesa ? evento : undefined,
    );
    aguardar(
      dados && !x.gasto && x.canal !== "mestre" && (x.r || x.isolado)
        ? { id: x.id, texto }
        : undefined,
    );
    mostrar(x);
    avisar("");
  }
  function lancar(p: Pedido, repetir?: Jogada) {
    if (bloqueado) return;
    try {
      const x = jogar(f, p, repetir?.canal ?? canal);
      som.gesto("dados");
      publicar(
        x,
        repetir
          ? "Rerrolagem de #" +
              repetir.id.slice(0, 6) +
              " · #" +
              x.id.slice(0, 6) +
              " · "
          : "#" + x.id.slice(0, 6) + " · ",
      );
      if (f.privada && canal === "grupo") trocar(undefined);
      return true;
    } catch (e) {
      avisar((e as Error).message);
      return false;
    }
  }
  const p = j?.pedido;
  const mudouCena =
    !!j &&
    (j.anterior.cenaVinculo !== f.cenaVinculo ||
      j.anterior.cena !== f.cena ||
      j.anterior.consequencia !== f.consequencia);
  const depende =
    j?.pedido.tipo === "ataque" ||
    j?.pedido.tipo === "reparo" ||
    j?.pedido.tipo === "estabilizar" ||
    j?.pedido.tipo === "uso";
  const mudou =
    !!j &&
    depende &&
    conteudo(j.patch.itens ?? j.anterior.itens) !== conteudo(f.itens);
  const semRepetir =
    bloqueado ||
    mudou ||
    mudouCena ||
    (p?.tipo === "traco" && f.tracos[p.indice] !== p.nome) ||
    j?.esgotado ||
    !!(j?.r?.c.bazinga && (f.bazingaUsado || !f.adv));
  function gastarPA() {
    if (!j || bloqueado || mudou) return;
    try {
      const novo = gastar(j, f);
      som.gesto("pa");
      publicar(novo, "Ajuste #" + j.id.slice(0, 6) + " · ");
    } catch (e) {
      avisar((e as Error).message);
    }
  }
  return {
    j,
    contexto,
    animando: !!j && emCurso?.id === j.id && dados,
    pendente: j && emCurso?.id === j.id && dados ? emCurso.texto : undefined,
    pronto,
    canal,
    bloqueado,
    conectada,
    dona,
    registrando,
    erro,
    lancar,
    gastarPA,
    mudouCena,
    semRepetir: !!semRepetir,
    mudou,
    repetir: () => {
      if (j && !semRepetir) lancar(j.pedido, j);
    },
    fechar: () => {
      mostrar(undefined);
      avisar("");
    },
    selecionar: (c: Canal) => trocar({ chave, canal: c }),
  };
}
export type Controle = ReturnType<typeof useRolagens>;
export function Publico({
  ctrl,
  titulo = "Quem vê",
}: {
  ctrl: Controle;
  titulo?: string;
}) {
  const { canal, conectada, selecionar } = ctrl;
  if (!conectada) return <small className="so-eu">{canais.eu}</small>;
  return (
    <div className="publico-teste">
      <Menu
        titulo={titulo + " · " + canais[canal]}
        icone={
          <>
            {canal === "grupo" ? <Eye /> : <EyeOff />}
            <span>{canais[canal]}</span>
            <ChevronDown />
          </>
        }
      >
        {(Object.keys(canais) as Canal[]).map((k) => (
          <button
            key={k}
            aria-pressed={k === canal}
            onClick={() => selecionar(k)}
          >
            {canais[k]}
          </button>
        ))}
      </Menu>
    </div>
  );
}

export function Capsula({ ctrl, f }: { ctrl: Controle; f: Ficha }) {
  // Trocar a ficha, o acesso ou a cena descarta a presença anterior imediatamente.
  return (
    <Presenca key={ctrl.contexto}>
      {(ctrl.j || ctrl.erro) && <PainelRolagem ctrl={ctrl} f={f} />}
    </Presenca>
  );
}

function PainelRolagem({ ctrl, f }: { ctrl: Controle; f: Ficha }) {
  const presente = useIsPresent();
  const { j, fechar, erro } = ctrl;
  const { posicao, fixar, suave } = useAjustes();
  const [mini, recolher] = useState(false);
  useLayoutEffect(() => recolher(false), [j?.id, erro]);
  const conteudo = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // A janela muda de altura. Medir o conteúdo livre evita realimentar a transição.
    const el = conteudo.current;
    const site = el?.closest<HTMLElement>(".site");
    if (!el || !site || !presente || typeof ResizeObserver === "undefined")
      return;
    const medir = () =>
      site.style.setProperty("--altura-capsula", el.offsetHeight + "px");
    const tamanho = new ResizeObserver(medir);
    // A primeira leitura fixa o quadro de entrada em zero antes de definir o destino.
    medir();
    tamanho.observe(el);
    return () => {
      tamanho.disconnect();
      site.style.removeProperty("--altura-capsula");
    };
  }, [presente]);
  const alto = posicao === "alto";
  const cego = j?.canal === "mestre";
  return (
    <motion.aside
      layout={suave && "position"}
      layoutDependency={posicao}
      initial={suave ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={expandir}
      exit={{ opacity: 0 }}
      inert={!presente}
      aria-hidden={!presente}
      data-mini={mini}
      className={"capsula " + posicao}
      aria-label="Última rolagem"
    >
      <div
        className="janela-capsula"
        data-medir={typeof ResizeObserver !== "undefined"}
      >
        <div ref={conteudo} className="medida-capsula">
          <div className="barra-capsula">
            <button
              className="titulo-jogada"
              onClick={() => recolher(!mini)}
              aria-expanded={!mini}
            >
              {mini ? <ChevronUp /> : <ChevronDown />}
              <strong>{j?.titulo || "Rolagem"}</strong>
              {j && (
                <small aria-live={mini ? "polite" : "off"}>
                  {mini && !cego && !ctrl.animando
                    ? textoPlacar(j)
                    : canais[j.canal]}
                  {!mini && (
                    <span className="sincronizando" role="status">
                      {ctrl.registrando && (
                        <>
                          <SinalEnvio />
                          <span className="apenas-leitor">Sincronizando…</span>
                        </>
                      )}
                    </span>
                  )}
                </small>
              )}
            </button>
            {mini && (
              <button
                aria-label={alto ? "Fixar embaixo" : "Fixar no alto"}
                onClick={() => fixar(alto ? "baixo" : "alto")}
              >
                {alto ? <ArrowDownToLine /> : <ArrowUpToLine />}
              </button>
            )}
            <button aria-label="Fechar rolagem" onClick={fechar}>
              <X />
            </button>
          </div>
          {erro && <p role="alert">{erro}</p>}
          {j && (
            <div className="corpo-capsula" aria-hidden={mini} inert={mini}>
              <Resultado key={j.id} j={j} ctrl={ctrl} f={f} />
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}

// O registro conserva o texto original, inclusive efeitos de ataque e consumo.
function detalheVisivel({ r, detalhe }: Jogada) {
  if (!r?.pavor || (r.va && r.vb)) return detalhe;
  const limite = r.pavor.valor;
  const explicar = (nome: string, total: number) =>
    nome + " " + total + " ficou abaixo de " + limite + " e não soma.";
  return detalhe
    .replace(
      r.c.atributo + " anulado pelo Pavor",
      explicar(r.c.atributo, r.a.total),
    )
    .replace(r.h + " anulado pelo Pavor", explicar(r.h, r.b.total));
}

function textoPlacar(j: Jogada) {
  const ganho =
    j.canal !== "mestre" &&
    j.sucesso === false &&
    j.r &&
    j.patch.adv !== undefined
      ? j.patch.adv - (j.r.disponivel - j.gasto)
      : 0;
  return j.resultado + (ganho > 0 ? " · +" + ganho + " PA" : "");
}
function Resultado({ ctrl, j, f }: { ctrl: Controle; j: Jogada; f: Ficha }) {
  const { som, dados } = useAjustes();
  const { r, canal } = j;
  // Só a rolagem cega esconde o resultado de quem rolou; nas demais, quem rola
  // já vê o placar na tela, então explosão e resultado também podem soar.
  const cego = canal === "mestre",
    restrita = cego;
  const { animando, pronto } = ctrl;
  const gesto = !cego && !animando ? efeitoJogada(j) : null;
  const curta =
    !dados && (r?.a.explodiu || r?.b.explodiu || j.isolado?.explodiu);
  const efeito =
    r?.natural || r?.critico || j.isolado?.natural
      ? "critico"
      : j.sucesso === undefined
        ? null
        : j.sucesso
          ? "sucesso"
          : "falha";
  useEffect(() => {
    if (!restrita && curta) return som.tocar("explosao", 0.09);
  }, [som, restrita, curta]);
  useEffect(() => {
    if (restrita || animando || !efeito) return;
    return som.tocar(efeito, dados || j.gasto ? 0 : curta ? 0.16 : 0.08);
  }, [som, restrita, animando, efeito, dados, curta]);
  const podeGastar =
    r && !r.anulada && r.disponivel > 0 && !cego && !ctrl.mudouCena;
  const placar = useCritico(!cego && !animando && efeito === "critico");
  const valor = useMemo(
    () =>
      r?.puro
        ? { a: r.a, c: r.c }
        : (r ??
          (j.isolado ? { a: j.isolado, b: j.segundo, c: { dt: 0 } } : null)),
    [r, j.isolado, j.segundo],
  );
  return (
    <>
      {!cego && valor && (
        <Bandeja
          r={valor}
          recurso={j.dadoRecurso}
          pavor={j.pavor}
          fim={pronto}
          restrita={restrita}
          final={!animando}
        />
      )}
      <div
        className="informacao-jogada"
        data-etapa={animando ? "dados" : "resultado"}
      >
        {!cego &&
          !animando &&
          (r?.pavor && (!r.va || !r.vb) ? (
            <Ruido tipo="pavor" />
          ) : r?.a.explodiu || r?.b.explodiu || j.isolado?.explodiu ? (
            <Ruido tipo="explosao" />
          ) : efeito === "critico" ? (
            <Ruido tipo="critico" />
          ) : null)}
        <div role="status" aria-live="polite" aria-atomic="true">
          {!animando && !cego && (
            <div
              ref={placar}
              className={
                "placar " +
                (j.sucesso === undefined ? "" : j.sucesso ? "acerto" : "erro")
              }
            >
              {gesto && (
                <span className="gesto-jogada" title={gesto}>
                  <Insignia nome={gesto} />
                </span>
              )}
              {textoPlacar(j)}
            </div>
          )}
        </div>
        {animando ? null : cego ? (
          <p>
            Resultado reservado ao mestre.
            {j.pedido.tipo === "pausa" &&
              " Confirme com o mestre os PV recuperados."}
            {j.pedido.tipo === "reparo" && " Confirme o reparo em Combate."}
            {j.pedido.tipo === "ataque" &&
              " Se o mestre solicitar, role o desgaste em Combate."}
            {(j.pavor || j.pedido.tipo === "superar") &&
              " Confirme efeitos com o mestre."}
          </p>
        ) : (
          <>
            <div className="resumo-efeitos">
              {j.pavor && r && (
                <small className="leitura-pavor">
                  Pavor d{j.pavor.d} · {j.pavor.valor}
                </small>
              )}
              {j.pedido.tipo === "ataque" && j.dano !== undefined && (
                <strong className="dano-direto">Dano {j.dano}</strong>
              )}
            </div>
            {j.detalhe &&
              (!r || !["ataque", "teste"].includes(j.pedido.tipo)) && (
                <div className="detalhe-jogada">{detalheVisivel(j)}</div>
              )}
            {r && (
              <details>
                <summary>
                  {r.natural ? "20 natural · " : r.critico ? "Crítico · " : ""}
                  {r.c.atributo} {r.va} {!r.puro && " + " + r.h + " " + r.vb}
                  {j.gasto > 0 && " · +" + j.gasto + " PA"}
                </summary>
                {j.detalhe && ["ataque", "teste"].includes(j.pedido.tipo) && (
                  <div className="detalhe-jogada">{detalheVisivel(j)}</div>
                )}
                <p>
                  {r.c.atributo} · {linha(r.a)}
                  <br />
                  {!r.puro && (
                    <>
                      {r.h} · {linha(r.b)}
                    </>
                  )}
                </p>
                {!!(r.c.bonus + r.item) && <p>Bônus · +{r.c.bonus + r.item}</p>}
                {r.c.bazinga && <p>Bazinga! · −1 PA</p>}
                <p>Saldo final · {j.patch.adv} / 5 PA</p>
              </details>
            )}
          </>
        )}
      </div>
      {!animando && (
        <div className="comandos-jogada">
          {podeGastar && (
            <button
              disabled={
                ctrl.bloqueado ||
                ctrl.mudou ||
                j.gasto >= r.disponivel ||
                f.adv !== j.patch.adv ||
                f.socialFalhou !== j.patch.socialFalhou
              }
              onClick={ctrl.gastarPA}
            >
              <Flame />
              Gastar 1 PA
            </button>
          )}
          <button disabled={ctrl.semRepetir} onClick={ctrl.repetir}>
            <RotateCw />
            Rerrolar
          </button>
        </div>
      )}
      {ctrl.mudou && (
        <small>
          O equipamento mudou. Confira os itens antes de atacar novamente.
        </small>
      )}
      {j.esgotado && <small>Recurso indisponível para outra jogada.</small>}
    </>
  );
}
