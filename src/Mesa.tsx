import { NotaFicha } from "./NotaFicha";
import type { NotasFicha } from "./notasFicha";
import { Estigma, Ruido } from "./Estigma";
import { Insignia } from "./Insignia";
import { Condicoes, MarcasParanormais } from "./Condicoes";
import { ExplicarDT } from "./MarcaCondicao";
import { ativas, impactos, pausa, descanso } from "./regras/condicoes";
import { tem } from "./regras/vantagens";
import { Vantagens } from "./Vantagens";
import { useCena } from "./Cinematica";
import {
  useTelaCurta,
  useTelaMedia,
  ConteudoAba,
  Expansao,
  Presenca,
  Reservas,
} from "./Movimento";
import { Pencil } from "./Icones";
import { useIndicador, useRealce } from "./Transicoes";
import { useState, useMemo, useRef, useEffect } from "react";
import { emCena, gravarCena, novoVinculo } from "./regras/cena";
import { PerfilCena } from "./PerfilCena";
import { inicioCena } from "./campanha";

import { useAjustes } from "./Ajustes";
import { Ajuda } from "./Regras";
import { Poder } from "./Origem";
import { Busca } from "./Busca";
import { normal } from "./ui";
import {
  History,
  Swords,
  Backpack,
  TrendingUp,
  NotebookPen,
  UserRound,
  LayoutGrid,
  Dices,
  Zap,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
} from "./Icones";
import {
  atributos,
  habilidades,
  lista,
  type Habilidade,
  type Atributo,
} from "./regras/catalogo";
import { dado, fixos, maxPV, origem, treino, type Ficha } from "./regras/ficha";
import { Capsula, Publico, useRolagens, type Controle } from "./Rolagens";
import { Ataques } from "./Ataques";
import { IconeDado, SeloHabilidade } from "./Icones";
import { IconeAtributo } from "./IconeAtributo";
import { Campo, Contador, Janela, Perfil, Simbolo, type Editor } from "./ui";

import { imagemSegura } from "./Fotos";
import { AcoesFicha, type Exclusao } from "./Personagem";
import { Pontos } from "./Pontos";
import { Inventario } from "./Inventario";
import { Tracos } from "./Tracos";

import { canais, type Canal, type Campanha, type Evento } from "./campanha";
import { EntradaHistorico } from "./EntradaHistorico";
import "./mesa.css";
type Jogo = {
  f: Ficha;
  alterar: (p: Partial<Ficha>, e?: Evento) => void;
  uid: string;
};
type Opcoes = Omit<import("./regras/testes").Config, "habilidade" | "atributo">;
const opcoesIniciais: Opcoes = {
  dt: 9,
  bonus: 0,
  itens: [0, 0],
  social: false,
  bazinga: "",
};
const dificuldades = [
  [7, "Fácil"],
  [9, "Média"],
  [12, "Difícil"],
] as const;
function Preparar({
  f,
  alterar,
  c,
  config,
}: Pick<Jogo, "f" | "alterar"> & { c: Opcoes; config: (c: Opcoes) => void }) {
  const bonus = c.bonus + Math.max(...c.itens);
  return (
    <div className="rolar-teste">
      <div className="actions valores-dt">
        {dificuldades.map(([d, nome]) => (
          <button
            key={d}
            type="button"
            aria-label={"DT " + d + " " + nome}
            aria-pressed={c.dt === d}
            onClick={() => config({ ...c, dt: d })}
          >
            <b>{d}</b>
            <small>{nome}</small>
          </button>
        ))}
        <label className="dt-livre" title="Dificuldade (DT)">
          <input
            inputMode="numeric"
            onFocus={(e) => e.currentTarget.select()}
            aria-label="DT personalizada"
            type="number"
            required
            min={1}
            max={999}
            value={c.dt || ""}
            onChange={(e) => config({ ...c, dt: +e.target.value })}
          />
          <small>
            <Pencil /> DT
          </small>
        </label>
      </div>
      {(
        [
          [
            "visual",
            "Depende da visão",
            ativas(f).some((x) => x === "Cegado" || x === "Ofuscado"),
          ],
          ["auditivo", "Depende da audição", ativas(f).includes("Surdo")],
          [
            "foco",
            "Ação sobre a fonte do fascínio",
            ativas(f).includes("Fascinado"),
          ],
        ] as const
      ).map(
        ([k, label, ativa]) =>
          ativa && (
            <label key={k} className="contexto-estado">
              <input
                type="checkbox"
                checked={!!c[k]}
                onChange={(e) => config({ ...c, [k]: e.target.checked })}
              />
              {label}
            </label>
          ),
      )}
      <details className="opcoes-teste">
        <summary>
          Opções do teste
          {f.origem === "Nerdola" &&
            (c.bazinga ? " · Bazinga! · " + c.bazinga : " · Bazinga!")}
          {c.social ? " · Social" : ""}
          {bonus ? " · +" + bonus : ""}
        </summary>
        {f.origem === "Nerdola" && (
          <div className="contexto-poder">
            <div className="row">
              <b>Bazinga!</b>
              <small>1 PA por uso</small>
            </div>
            <small>1 PA · Requer internet ou fonte útil</small>
            {f.bazingaUsado ? (
              <div className="row">
                <small>Já usado neste turno</small>
                <button
                  type="button"
                  onClick={() => alterar({ bazingaUsado: false })}
                >
                  Novo turno
                </button>
              </div>
            ) : (
              <label>
                Habilidade do teste
                <select
                  aria-label="Bazinga!"
                  disabled={!f.adv && !c.bazinga}
                  value={c.bazinga}
                  onChange={(e) =>
                    config({
                      ...c,
                      bazinga: e.target.value as Opcoes["bazinga"],
                    })
                  }
                >
                  <option value="">Original (sem custo)</option>
                  {["Tecnologia", "Erudição"].map((t) => (
                    <option key={t} value={t}>
                      {t} (1 PA)
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!f.adv && !f.bazingaUsado && (
              <small>Você precisa de 1 PA para trocar a habilidade.</small>
            )}
          </div>
        )}
        {f.origem === "Patricinha" && (
          <div className="contexto-poder">
            <label>
              <input
                type="checkbox"
                checked={c.social}
                onChange={(e) => config({ ...c, social: e.target.checked })}
              />{" "}
              Teste social
            </label>
          </div>
        )}

        <Ajuda assunto="Testes" />
        {["Equipamento", "Gambiarra", "Outras fontes"].map((t, i) => (
          <label key={t}>
            {t}
            <input
              type="number"
              min="0"
              max="999"
              value={i === 2 ? c.bonus : c.itens[i]}
              onChange={(e) =>
                config(
                  i === 2
                    ? { ...c, bonus: +e.target.value }
                    : {
                        ...c,
                        itens: c.itens.map((v, j) =>
                          j === i ? +e.target.value : v,
                        ),
                      },
                )
              }
            />
          </label>
        ))}
      </details>
    </div>
  );
}
function Habilidades({
  f,
  alterar,
  ctrl,
}: {
  f: Ficha;
  alterar: Jogo["alterar"];
  ctrl: Controle;
}) {
  const { suave, rapida: inicial, guardarRapida } = useAjustes();
  const [rapida, trocar] = useState(inicial),
    [ajustes, mostrarAjustes] = useState(false),
    [h, escolher] = useState<Habilidade>();
  const ajuste = useRef<HTMLDivElement>(null);
  const faixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!rapida || !ajustes) return;
    const painel = areaRolavel(faixa.current);
    if (!painel) return;
    const inicio = painel.scrollTop;
    // A lista volta a ganhar espaço ao deslizar. Não interromper a edição de um campo.
    function acompanhar() {
      const el = faixa.current;
      if (
        !el ||
        (painel?.scrollTop ?? 0) < inicio + 80 ||
        el.querySelector(".rapida :focus")
      )
        return;
      if (
        el.getBoundingClientRect().top <=
        (painel?.getBoundingClientRect().top ?? 0) +
          (parseFloat(getComputedStyle(el).top) || 0) +
          1
      )
        mostrarAjustes(false);
    }
    painel.addEventListener("scroll", acompanhar, { passive: true });
    return () => painel.removeEventListener("scroll", acompanhar);
  }, [rapida, ajustes]);
  useEffect(() => {
    if (!h || !ajuste.current) return;
    const el = ajuste.current;
    const painel = areaRolavel(el);
    if (!painel) return;
    const ret = painel.getBoundingClientRect();
    const delta =
      el.getBoundingClientRect().top +
      el.scrollHeight -
      ret.bottom +
      (painel.classList.contains("mesa") ? 84 : 10);
    const limite =
      (el.parentElement?.getBoundingClientRect().top ?? 0) - ret.top - 60;
    if (delta > 0 && limite > 0)
      painel.scrollBy?.({
        top: Math.min(delta, limite),
        behavior: suave ? "smooth" : "instant",
      });
  }, [h, suave]);
  const [busca, buscar] = useState("");
  const [trocas, mudar] = useState<Partial<Record<Habilidade, Atributo>>>({});
  const visiveis = lista.filter((s) =>
    normal(s + " " + habilidades[s] + " " + (trocas[s] || "")).includes(
      normal(busca.trim()),
    ),
  );
  const [c, config] = useState<Opcoes>(opcoesIniciais);
  const invalido =
    ![c.dt, c.bonus, ...c.itens].every(
      (n) => Number.isInteger(n) && n >= 0 && n <= 999,
    ) ||
    !c.dt ||
    !!(c.bazinga && (!f.adv || f.bazingaUsado));
  function jogar(s: Habilidade) {
    if (invalido || ctrl.bloqueado) return;
    if (
      ctrl.lancar({
        tipo: "teste",
        config: { ...c, habilidade: s, atributo: trocas[s] || habilidades[s] },
      })
    ) {
      mudar({ ...trocas, [s]: undefined });
      mostrarAjustes(false);
      escolher(undefined);
      config({ ...opcoesIniciais, dt: c.dt });
    }
  }
  const preparacao = <Preparar {...{ f, alterar, c, config }} />;
  const bonus = c.bonus + Math.max(0, ...c.itens);
  const resumo = [
    bonus && "Bônus +" + bonus,
    c.social && "Social",
    c.visual && "Visual",
    c.auditivo && "Auditivo",
    c.foco && "Fonte do fascínio",
    c.bazinga && c.bazinga + " · −1 PA",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <h3 className="titulo-habilidades">Habilidades</h3>
      {ctrl.dona && (
        <div ref={faixa} className="controle-testes" data-rapida={rapida}>
          <div className="faixa-teste">
            <div className="faixa-publico">
              <Publico ctrl={ctrl} />
            </div>
            {rapida && (
              <button
                className="dt-rapida"
                title="Dificuldade (DT)"
                aria-label={"DT " + (c.dt || "—") + " · Ajustar teste"}
                aria-expanded={ajustes}
                onClick={() => mostrarAjustes(!ajustes)}
              >
                DT {c.dt || "—"} <ChevronDown />
              </button>
            )}
            <div className="topo-habilidades">
              <button
                aria-label="Rolagem rápida"
                aria-pressed={rapida}
                onClick={() => {
                  escolher(undefined);
                  mostrarAjustes(!rapida);
                  trocar(!rapida);
                  guardarRapida(!rapida);
                }}
              >
                <Zap /> Rápida
              </button>
            </div>
          </div>
          {ctrl.canal === "mestre" && <small>PA de falha manuais</small>}
          <Presenca>
            {rapida && ajustes && (
              <Expansao>
                <div className="rapida">{preparacao}</div>
              </Expansao>
            )}
          </Presenca>
          <Presenca>
            {rapida && resumo && (
              <Expansao>
                <small className="resumo-ajustes">{resumo}</small>
              </Expansao>
            )}
          </Presenca>
          {invalido && (
            <small role="alert">Confira a DT, os bônus e os PA.</small>
          )}
        </div>
      )}
      <Busca
        nome="Filtrar habilidades"
        dica="Habilidade ou atributo"
        valor={busca}
        mudar={(v) => {
          buscar(v);
          escolher(undefined);
        }}
      />
      {!visiveis.length && <p role="status">Nenhuma habilidade encontrada.</p>}
      <div className="lista-habilidades">
        {visiveis.map((s) => {
          const a = trocas[s] || habilidades[s],
            ativo = !rapida && h === s;
          const efeitos = impactos(f, a, c.bazinga || s, c);
          const dados = "d" + dado(f, a) + " + d" + treino(f, c.bazinga || s);
          return (
            <div key={s} className="habilidade">
              <div className="linha-hab" data-ajustada={!!efeitos.length}>
                <button
                  className="line"
                  aria-label={s + " · " + a + " · " + dados}
                  disabled={ctrl.bloqueado || (rapida && invalido)}
                  aria-expanded={rapida ? undefined : ativo}
                  onClick={() =>
                    rapida ? jogar(s) : escolher(ativo ? undefined : s)
                  }
                >
                  <SeloHabilidade nome={s} />
                  <span>{s}</span>
                  <b>{dados}</b>
                  <IconeDado d={dado(f, a)} />
                </button>
                <label
                  className={
                    "troca-atributo" +
                    (a !== habilidades[s] ? " escolhido" : "")
                  }
                >
                  {a}
                  <ChevronDown />
                  <select
                    aria-label={"Atributo de " + s}
                    disabled={!ctrl.dona}
                    value={a}
                    onChange={(e) =>
                      mudar({ ...trocas, [s]: e.target.value as Atributo })
                    }
                  >
                    {atributos.map((t) => (
                      <option key={t} value={t}>
                        {t} · d{dado(f, t)}
                        {t === habilidades[s] ? " · padrão" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <ExplicarDT base={c.dt} teste={s} efeitos={efeitos} />
              </div>
              <Presenca>
                {ativo && (
                  <Expansao key={s} alvo={ajuste}>
                    {preparacao}
                    <small className="destino-teste">
                      Quem vê · {canais[ctrl.canal]}
                    </small>
                    <button
                      className="primary wide"
                      disabled={ctrl.bloqueado || invalido}
                      onClick={() => jogar(s)}
                    >
                      <Dices />
                      Rolar {dados}
                    </button>
                  </Expansao>
                )}
              </Presenca>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Recuperar({ f, alterar, ctrl }: Editor & { ctrl: Controle }) {
  const fixa = pausa(f, 7);
  return (
    <>
      <div className="row">
        <h3>Recuperação</h3>
        <Ajuda assunto="PV e PA" />
      </div>
      <small>{f.pausa ? "Pausa usada" : "Pausa curta"}</small>
      <div className="actions">
        {["+" + fixa.cura + " PV", "+2d6 PV"].map((t, i) => (
          <button
            key={t}
            disabled={
              ctrl.bloqueado ||
              f.pausa ||
              f.pv === 0 ||
              (f.pv === maxPV(f) && !tem(f, "Eu Descanso Depois"))
            }
            onClick={() =>
              i
                ? ctrl.lancar({ tipo: "pausa" })
                : alterar({ pv: fixa.pv, pausa: true })
            }
          >
            {t}
          </button>
        ))}
        <button disabled={!f.pv} onClick={() => alterar(descanso(f))}>
          Descanso completo
        </button>
      </div>
      {ativas(f).includes("Doente") && (
        <small>Doente · metade da cura da pausa, arredondada para baixo.</small>
      )}
      {!f.pausa && fixa.excedente > 0 && (
        <small>
          <Insignia nome="Eu Descanso Depois" />
          Com a pausa fixa, até {fixa.excedente} PV podem ir para um aliado em
          descanso.
        </small>
      )}
    </>
  );
}
export function Historico({
  atalhos,
  dados,
  extras = [],
  visivel = true,
  pendente,
}: {
  atalhos?: (aba: number) => void;
  visivel?: boolean;
  pendente?: string;
  dados: Ficha[];
  extras?: Evento[];
}) {
  const [ancora, ancorar] = useState<string>();
  const eventos = [
    ...dados.flatMap((f) =>
      f.historico
        .filter(
          (x) =>
            x.texto.includes("DT ") ||
            x.texto.startsWith("#") ||
            x.texto.startsWith("Rerrolagem") ||
            x.texto.startsWith("Ajuste #"),
        )
        .map((x) => ({
          ...x,
          nome: f.nome,
          canal: "eu" as Canal,
          chave: JSON.stringify([f.id, x.quando, x.texto]),
        })),
    ),
    ...extras.map((x) => ({ ...x, chave: x.autor + "/" + x.id })),
  ]
    .sort((a, b) => b.quando - a.quando)
    .slice(0, 45);
  // Ancorar a primeira linha ao consultar páginas antigas. Uma nova
  // rolagem no topo não tira de vista o detalhe que está sendo lido.
  const indice = ancora ? eventos.findIndex((e) => e.chave === ancora) : 0;
  const inicio = indice < 0 ? Math.max(0, eventos.length - 5) : indice;
  const lote = eventos.slice(inicio, inicio + 5);
  const atual = inicio === 0 ? eventos[0] : undefined;
  function mostrar(indice: number) {
    ancorar(indice > 0 ? eventos[indice]?.chave : undefined);
  }
  const rolando = (texto: string) => texto === pendente;
  const realce = useRealce<HTMLSpanElement>(
    visivel && atual && !rolando(atual.texto) ? atual.chave : "",
    !!atual && Date.now() - atual.quando < 8000,
    "historico",
  );
  const entrada = (x: (typeof eventos)[number], i: number) =>
    rolando(x.texto) ? (
      <div key={x.chave} className="event entrada-historico em-curso">
        Rolando…
      </div>
    ) : (
      <EntradaHistorico
        recentes={atual?.chave}
        realce={i === 0 ? realce : undefined}
        key={x.chave}
        evento={x}
      />
    );
  return (
    <>
      {!eventos.length && (
        <div className="sem-rolagem">
          <Dices aria-hidden="true" />
          <p>Nenhuma rolagem registrada.</p>
          {atalhos && (
            <div className="actions">
              <button aria-label="Ir para combate" onClick={() => atalhos(1)}>
                <Swords /> Combate
              </button>
              <button aria-label="Ir para itens" onClick={() => atalhos(2)}>
                <Backpack /> Itens
              </button>
            </div>
          )}
        </div>
      )}
      {lote.length > 0 && (
        <ConteudoAba key={ancora ?? "recentes"} className="pagina-historico">
          {lote.map(entrada)}
        </ConteudoAba>
      )}
      {eventos.length > 5 &&
        (inicio === 0 ? (
          <button className="wide ver-anteriores" onClick={() => mostrar(5)}>
            Ver anteriores ({eventos.length - 5}) <ArrowRight />
          </button>
        ) : (
          <div
            className="paginacao-historico"
            role="group"
            aria-label="Navegar pelo histórico"
          >
            <button
              aria-label="Mais recentes"
              title="Mais recentes"
              onClick={() => mostrar(inicio - 5)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Voltar às últimas cinco"
              onClick={() => mostrar(0)}
            >
              <span aria-live="polite">
                {inicio + 1}–{inicio + lote.length} de {eventos.length}
              </span>
              <small>Voltar às últimas cinco</small>
            </button>
            <button
              aria-label="Mais antigas"
              title="Mais antigas"
              disabled={inicio + 5 >= eventos.length}
              onClick={() => mostrar(inicio + 5)}
            >
              <ArrowRight />
            </button>
          </div>
        ))}
    </>
  );
}
export function Mesa({
  f: original,
  notas,
  donoNota,
  alterar: persistir,
  sair,
  dona,
  leitura,
  mesas,
  eventos,
  uid,
  excluir,
  salvando,
  voltarParaMesa = false,
  abrirAcesso = false,
  registrando = false,
  cancelamento = 0,
}: Jogo &
  Exclusao & {
    sair: () => void;
    notas?: NotasFicha;
    donoNota?: string;
    dona: boolean;
    leitura: boolean;
    mesas: Campanha[];
    eventos: Evento[];
    voltarParaMesa?: boolean;
    abrirAcesso?: boolean;
    registrando?: boolean;
    cancelamento?: number;
  }) {
  const [acesso, mostrar] = useState(abrirAcesso),
    [fotoAberta, mostrarFoto] = useState(false);
  const campanha = mesas.find((c) => c.id === original.mesa);
  const f = useMemo(() => emCena(original, campanha), [original, campanha]);
  const cena = campanha?.cena ?? inicioCena;
  const verPavor = dona || uid === campanha?.mestre;
  const palco = useCena<HTMLElement>({
    id: JSON.stringify([f.id, campanha?.id]),
    cena,
    pavor: verPavor ? f.pavor : 0,
    perdas: f.perdidos?.length,
  });
  const alterar: Jogo["alterar"] = (p, evento) =>
    persistir(
      p.mesa !== undefined && p.mesa !== f.mesa
        ? { ...p, ...novoVinculo(p.mesa) }
        : campanha &&
            (evento ||
              "socialFalhou" in p ||
              "usosTracos" in p ||
              "superados" in p ||
              "pavor" in p)
          ? gravarCena(f, p)
          : p,
      evento,
    );

  const [aba, mudar] = useState(0),
    [sec, ir] = useState(1);
  const [mais, abrirMais] = useState(false);
  const o = origem(f)!;
  const recursosRef = useIndicador<HTMLDivElement>(aba + ":" + sec);
  const rodapeRef = useIndicador<HTMLElement>(aba + ":" + sec, true);
  const mobile = useTelaCurta();
  const tablet = useTelaMedia();
  const exibirPerfil = !mobile || sec === 0;
  const [gaveta, abrirGaveta] = useState(false);
  const ctrl = useRolagens(
    f,
    uid,
    alterar,
    dona,
    !!campanha,
    registrando,
    cancelamento,
  );
  const [nomeInteiro, verNome] = useState(false);
  const grupoAtributos = (
    <div className="atributos-rapidos" role="group" aria-label="Rolar atributo">
      {atributos.map((a) => (
        <button
          key={a}
          title={a + " · d" + dado(f, a)}
          className="row attr teste-isolado"
          disabled={ctrl.bloqueado}
          onClick={() => ctrl.lancar({ tipo: "atributo", atributo: a })}
        >
          <IconeAtributo a={a} />
          <span>{a}</span>
          <b>d{dado(f, a)}</b>
        </button>
      ))}
    </div>
  );
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    if (mobile) el.scrollTop = 0;
    const tools = el.querySelector(".tools");
    if (tools) tools.scrollTop = 0;
  }, [mobile, sec, aba, palco]);
  return (
    <main ref={palco} className={"wrap mesa" + (ctrl.j ? " com-rolagem" : "")}>
      {fotoAberta && (
        <Janela titulo={f.nome} fechar={() => mostrarFoto(false)}>
          <img src={f.foto} className="retrato-revisao" alt={f.nome} />
        </Janela>
      )}
      {exibirPerfil && (
        <div className="row topo-personagem">
          <div className="actions identidade">
            {!imagemSegura(f.foto) && <Simbolo nome={o.name} />}
            {imagemSegura(f.foto) && (
              <button
                className="ampliar"
                aria-label="Ampliar retrato"
                onClick={() => mostrarFoto(true)}
              >
                <img alt="" src={f.foto} />
              </button>
            )}
            <div className="nome-personagem">
              <h2>
                <button
                  className="nome-completo"
                  title={f.nome}
                  onClick={() => verNome(true)}
                >
                  {f.nome}
                </button>
              </h2>
              {nomeInteiro && (
                <Janela titulo="Personagem" fechar={() => verNome(false)}>
                  <strong style={{ overflowWrap: "anywhere" }}>{f.nome}</strong>
                </Janela>
              )}
              <small>
                {f.origem}
                {f.idade &&
                  " · " +
                    f.idade +
                    (/^\d+$/.test(f.idade.trim()) ? " anos" : "")}
              </small>
            </div>
          </div>
          {!mobile && grupoAtributos}
          <div className="actions comandos-ficha">
            {!dona && (
              <small>{leitura ? "Somente leitura" : "Edição autorizada"}</small>
            )}
            <button
              className="voltar-fichas"
              aria-label={voltarParaMesa || !dona ? "Campanha" : "Fichas"}
              onClick={sair}
            >
              <ArrowLeft />
              <span>{voltarParaMesa || !dona ? "Campanha" : "Fichas"}</span>
            </button>
            {!leitura && (
              <AcoesFicha
                {...{ f, alterar, excluir, salvando }}
                acesso={dona ? () => mostrar(true) : undefined}
              />
            )}
          </div>
        </div>
      )}
      {dona && acesso && (
        <Janela titulo="Acesso à ficha" fechar={() => mostrar(false)}>
          <label>
            Campanha
            <select
              disabled={registrando || !!f.notas}
              value={f.mesa || ""}
              onChange={(e) =>
                alterar({ mesa: e.target.value, privada: true, edicao: "dono" })
              }
            >
              <option value="">Sem campanha · Só eu</option>
              {f.mesa && !campanha && (
                <option value={f.mesa}>Campanha indisponível</option>
              )}
              {mesas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>
          {f.notas && (
            <p>
              Compartilhamento pausado até transferir a anotação para Só eu.
            </p>
          )}
          {!mesas.length && <p>Crie ou entre em uma mesa em Campanhas.</p>}
          {campanha && (
            <>
              <label>
                <input
                  type="checkbox"
                  disabled={!!f.notas}
                  checked={!!f.privada}
                  onChange={(e) =>
                    alterar({
                      privada: e.target.checked,
                      edicao:
                        e.target.checked && f.edicao === "grupo"
                          ? "mestre"
                          : f.edicao,
                    })
                  }
                />{" "}
                Ficha privada · eu e o mestre vemos
              </label>
              <label>
                Quem pode editar?
                <select
                  value={f.edicao}
                  onChange={(e) =>
                    alterar({ edicao: e.target.value as Ficha["edicao"] })
                  }
                >
                  <option value="dono">Só eu</option>
                  <option value="mestre">Eu e o mestre</option>
                  {!f.privada && <option value="grupo">Toda a mesa</option>}
                </select>
              </label>
              <p>
                {f.notas
                  ? "A anotação antiga precisa ser transferida antes de compartilhar."
                  : "Anotações e rolagens mantêm o público escolhido."}
              </p>
            </>
          )}
          <button className="primary wide" onClick={() => mostrar(false)}>
            Concluir
          </button>
        </Janela>
      )}
      {f.mesa && !campanha && (
        <p>
          Campanha indisponível. Em Acesso, desvincule a ficha para continuar.
        </p>
      )}
      {exibirPerfil && (
        <>
          {campanha && (
            <div className="identidade-jogo cena-leitura" aria-live="polite">
              <span>
                <b className="numero-sessao">Sessão {campanha.sessao ?? 1}</b> ·
                Cena {cena.numeroExibido ?? cena.numero} · {cena.tipo}
              </span>
              {!!f.pavor && verPavor && (
                <strong className="alerta-pavor">Apavorado · d{f.pavor}</strong>
              )}
            </div>
          )}
          {mobile && grupoAtributos}
          <button
            className="resumo-vital"
            aria-controls="pontos-ficha"
            aria-expanded={gaveta}
            aria-label={gaveta ? "Recolher PV e PA" : "Abrir PV e PA"}
            onClick={() => abrirGaveta(!gaveta)}
          >
            {gaveta ? (
              <span>Recolher PV e PA</span>
            ) : (
              <>
                <span>
                  <b>PV</b> {f.pv}/{maxPV(f)}
                </span>
                <span>
                  <b>PA</b> {f.adv}/5
                </span>
              </>
            )}
            <ChevronDown />
          </button>
        </>
      )}
      {tablet && (
        <div
          className="paineis-tablet"
          role="group"
          aria-label="Painel ao lado das habilidades"
        >
          <button aria-pressed={sec !== 2} onClick={() => ir(0)}>
            <UserRound /> Perfil
          </button>
          {["Histórico", "Combate", "Inventário"].map((nome, i) => (
            <button
              key={i}
              aria-label={"Mostrar " + nome}
              aria-pressed={sec === 2 && aba === i}
              onClick={() => {
                ir(2);
                mudar(i);
              }}
            >
              {nome}
            </button>
          ))}
        </div>
      )}
      <div className="cols" data-recursos={sec === 2}>
        {exibirPerfil && (
          <div
            className={
              "perfil-col " +
              (sec === 0 ? "visivel" : "") +
              (gaveta ? " aberta" : "")
            }
          >
            <Reservas aberta={gaveta} leitura={leitura}>
              <Pontos
                tipo="pv"
                nome="Pontos de Vida"
                n={f.pv}
                max={maxPV(f)}
                set={(pv) => alterar({ pv })}
              />
              <Pontos
                tipo="pa"
                nome="Pontos de Adversidade"
                n={f.adv}
                max={5}
                set={(adv) => alterar({ adv })}
              />
            </Reservas>
            <div className="perfil-detalhes">
              {f.mesa ? (
                <PerfilCena {...{ f, alterar, ctrl }} />
              ) : (
                <Tracos {...{ f, alterar, leitura, ctrl }} />
              )}
              <Condicoes {...{ f, alterar, leitura, ctrl, verPavor }} />
              <article className={"identity " + (sec === 0 ? "visible" : "")}>
                <div className="chapa-origem">
                  <div className="actions">
                    <span className="placa-origem">
                      <Simbolo nome={o.name} />
                    </span>
                    <strong>{o.name}</strong>
                  </div>
                  <small className="treinos-origem">
                    {fixos(f)
                      .map((t) => t + " d" + treino(f, t))
                      .join(" · ")}
                  </small>
                  <Poder o={o} />
                </div>
                {!f.pv && (
                  <h3 className="queda-pv">
                    <Ruido tipo="perigo" />0 PV · Role 1d20 para gravidade
                  </h3>
                )}
                {dona && f.origem === "Nerdola" && f.bazingaUsado && (
                  <button onClick={() => alterar({ bazingaUsado: false })}>
                    Novo turno
                  </button>
                )}
              </article>
            </div>
          </div>
        )}
        <article className={"skills " + (sec === 1 ? "visible" : "")}>
          <Habilidades {...{ f, alterar, ctrl }} />
        </article>
        <article className={"tools " + (sec === 2 ? "visible" : "")}>
          {!mobile && (
            <div ref={recursosRef} className="actions abas-recursos">
              {[
                "Histórico",
                "Combate",
                "Inventário",
                "Evolução",
                "Identidade",
              ].map((t, i) => {
                const I = [History, Swords, Backpack, TrendingUp, NotebookPen][
                  i
                ];
                return (
                  <button
                    key={t}
                    title={t}
                    aria-label={t}
                    aria-pressed={i === aba}
                    onClick={() => mudar(i)}
                  >
                    <I />
                    <span>{t}</span>
                  </button>
                );
              })}
            </div>
          )}
          {mobile && ![1, 2].includes(aba) && (
            <h3>{["Histórico", "", "", "Evolução", "Identidade"][aba]}</h3>
          )}
          <div className="conteudo-aba">
            <ConteudoAba key={aba} className="secao-atual">
              {aba === 0 && (
                <Historico
                  key={f.mesa}
                  atalhos={mobile ? undefined : mudar}
                  dados={[f]}
                  extras={eventos}
                  visivel={(!mobile && !tablet) || sec === 2}
                  pendente={ctrl.pendente}
                />
              )}
              {aba === 1 && (
                <fieldset disabled={leitura}>
                  <Ataques {...{ f, alterar, ctrl }} />
                  <Recuperar {...{ f, alterar, ctrl }} />
                </fieldset>
              )}
              {aba === 2 && (
                <Inventario
                  interludio={
                    f.mesa ? cena.tipo === "Interlúdio" : !!f.interludioSolo
                  }
                  key={f.id}
                  {...{ f, alterar, leitura, ctrl }}
                />
              )}
              <div>
                {aba === 3 && (
                  <>
                    <Vantagens
                      dona={dona}
                      sessao={campanha?.sessao}
                      f={verPavor ? f : { ...f, pavor: 0 }}
                      {...{ alterar, leitura }}
                      interludio={
                        f.mesa ? cena.tipo === "Interlúdio" : !!f.interludioSolo
                      }
                    />
                    <fieldset disabled={leitura}>
                      <MarcasParanormais />
                      <Estigma
                        nivel={f.exposicao}
                        mudar={(exposicao) => alterar({ exposicao })}
                      />
                      {[3, 5, 6].includes(f.exposicao) && (
                        <small>Marco de transformação</small>
                      )}
                      <Campo
                        longo
                        titulo="Cartas e Convergência"
                        valor={f.cartas}
                        set={(cartas) => alterar({ cartas })}
                      />
                    </fieldset>
                  </>
                )}
                {aba === 4 && (
                  <fieldset disabled={leitura}>
                    <Perfil {...{ f, alterar }} />
                  </fieldset>
                )}
              </div>
            </ConteudoAba>
            <NotaFicha
              key={JSON.stringify([
                uid,
                donoNota,
                f.id,
                f.mesa,
                campanha?.mestre,
                f.privada,
              ])}
              f={f}
              uid={uid}
              dono={donoNota ?? uid}
              campanha={campanha}
              rede={notas}
            />
          </div>
        </article>
      </div>
      <Capsula {...{ ctrl, f }} />
      {mais && mobile && (
        <Janela titulo="Mais" fechar={() => abrirMais(false)}>
          {(
            [
              ["Histórico", 0, History],
              ["Evolução", 3, TrendingUp],
              ["Identidade", 4, NotebookPen],
            ] as const
          ).map(([nome, index, I]) => (
            <button
              className="line"
              key={nome}
              onClick={() => {
                mudar(index);
                ir(2);
                abrirMais(false);
                window.scrollTo(0, 0);
              }}
            >
              <I />
              {nome}
            </button>
          ))}
        </Janela>
      )}
      <footer ref={rodapeRef} className="mobile">
        {["Perfil", "Habilidades", "Combate", "Itens", "Mais"].map((t, j) => {
          const I = [UserRound, Dices, Swords, Backpack, LayoutGrid][j];
          const ativo = sec === 2 ? (aba === 1 ? 2 : aba === 2 ? 3 : 4) : sec;
          return (
            <button
              key={t}
              aria-label={
                j === 2 ? "Abrir combate" : j === 3 ? "Abrir itens" : t
              }
              aria-pressed={ativo === j}
              onClick={() => {
                if (j === 4) {
                  abrirMais(true);
                  return;
                }
                ir(Math.min(2, j));
                if (j >= 2) mudar(j - 1);
                abrirGaveta(j === 0);
                window.scrollTo(0, 0);
              }}
            >
              <I />
              {t}
            </button>
          );
        })}
      </footer>
    </main>
  );
}

function areaRolavel(el: HTMLElement | null) {
  const coluna = el?.closest<HTMLElement>(".skills");
  return coluna && getComputedStyle(coluna).overflowY === "auto"
    ? coluna
    : el?.closest<HTMLElement>(".mesa");
}
