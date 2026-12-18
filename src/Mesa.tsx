import { useState, useCallback, useEffect } from "react";
import { useAjustes, publicoInicial } from "./Ajustes";
import { Poder, fonteBazinga, exemplosSociais } from "./Origem";
import { Dices, Zap, ChevronDown, ArrowLeft } from "lucide-react";
import {
  atributos,
  habilidades,
  lista,
  type Habilidade,
  type Atributo,
} from "./regras/catalogo";
import {
  dado,
  maxPV,
  origem,
  registrar,
  treino,
  type Ficha,
} from "./regras/ficha";
import {
  lancar,
  resolver,
  linha,
  rolar,
  dano,
  type Rolagem,
  type Config,
} from "./regras/testes";
import { Campo, Contador, Janela, Perfil, Simbolo, type Editor } from "./ui";

import { imagemSegura } from "./Fotos";
import { AcoesFicha, type Exclusao } from "./Personagem";
import { Pontos } from "./Pontos";
import { Inventario } from "./Inventario";
import { Tracos } from "./Tracos";
import { Bandeja } from "./Bandeja";
import { canais, type Canal, type Campanha, type Evento } from "./campanha";
import "./mesa.css";
type Jogo = {
  f: Ficha;
  alterar: (p: Partial<Ficha>, e?: Evento) => void;
  uid: string;
};
type Opcoes = Omit<Config, "habilidade" | "atributo"> & {
  atributo: Atributo | "";
};
const opcoesIniciais: Opcoes = {
  dt: 9,
  atributo: "",
  bonus: 0,
  itens: [0, 0],
  social: false,
  bazinga: "",
};
function Preparar({
  f,
  alterar,
  h,
  conectada,
  c,
  config,
  canal,
  selecionar,
  children,
}: Pick<Jogo, "f" | "alterar"> & {
  h?: Habilidade;
  conectada: boolean;
  c: Opcoes;
  config: (c: Opcoes) => void;
  canal: Canal;
  selecionar: (v: Canal) => void;
  children?: React.ReactNode;
}) {
  const cego = canal === "mestre",
    bonus = c.bonus + Math.max(...c.itens);
  return (
    <div className="rolar-teste">
      <div className="actions valores-dt">
        {[7, 9, 12].map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={c.dt === d}
            onClick={() => config({ ...c, dt: d })}
          >
            {d}
            <small>{d === 7 ? "Fácil" : d === 9 ? "Média" : "Difícil"}</small>
          </button>
        ))}
        <label className="dt-livre">
          DT
          <input
            aria-label="DT personalizada"
            type="number"
            required
            min={1}
            max={999}
            value={c.dt || ""}
            onChange={(e) => config({ ...c, dt: +e.target.value })}
          />
        </label>
      </div>
      <div className="antes-rolar">
        {conectada ? (
          <>
            <label>
              Quem vê o resultado?
              <select
                disabled={!conectada}
                value={canal}
                onChange={(e) => selecionar(e.target.value as Canal)}
              >
                {(Object.keys(canais) as Canal[]).map((k) => (
                  <option value={k} key={k}>
                    {canais[k]}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <small>Rolagem pessoal</small>
        )}
        {cego && (
          <p>
            O mestre recebe o resultado. Ajustem os PA de falha manualmente para
            preservar o segredo.
          </p>
        )}
        {children}
      </div>
      <details className="opcoes-teste">
        <summary>
          Opções do teste
          {f.origem === "Nerdola" &&
            (c.bazinga ? " · Bazinga! · " + c.bazinga : " · Bazinga!")}
          {c.social ? " · Social" : ""}
          {c.atributo ? " · " + c.atributo : ""}
          {bonus ? " · +" + bonus : ""}
        </summary>
        {f.origem === "Nerdola" && (
          <div className="contexto-poder">
            <div className="row">
              <b>Bazinga!</b>
              <small>1 PA por uso</small>
            </div>
            <p>{fonteBazinga} Use uma vez por turno, antes de rolar.</p>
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
                      bazinga: e.target.value as Config["bazinga"],
                    })
                  }
                >
                  <option value="">{h || "Original"} (sem custo)</option>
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
            <p>{exemplosSociais}</p>
          </div>
        )}

        <label>
          Atributo
          <select
            value={c.atributo}
            onChange={(e) =>
              config({ ...c, atributo: e.target.value as Atributo })
            }
          >
            <option value="">{h ? habilidades[h] : "Da habilidade"}</option>
            {atributos.map((a) => (
              <option value={a} key={a}>
                {a} · d{dado(f, a)}
              </option>
            ))}
          </select>
        </label>

        <small>
          Vale o maior bônus de Item. Some as outras fontes distintas.
        </small>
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
  uid,
  dona,
  conectada,
}: Jogo & { dona: boolean; conectada: boolean }) {
  const { som, publico, rapida: inicial, guardarRapida } = useAjustes();
  const [rapida, trocar] = useState(inicial),
    [h, escolher] = useState<Habilidade>(),
    [r, resultado] = useState<Rolagem>();
  const [c, config] = useState<Opcoes>(opcoesIniciais);
  const padrao = publicoInicial(publico, conectada, !!f.privada);
  const [escolha, selecionar] = useState<Canal>();
  const canal = escolha ?? padrao;
  const bloqueado = !dona || !!(f.mesa && !conectada);
  const invalido =
    ![c.dt, c.bonus, ...c.itens].every(
      (n) => Number.isInteger(n) && n >= 0 && n <= 999,
    ) ||
    !c.dt ||
    !!(c.bazinga && (!f.adv || f.bazingaUsado));
  const preparar = { f, alterar, conectada, c, config, canal, selecionar };
  function limpar() {
    escolher(undefined);
    resultado(undefined);
    config({ ...opcoesIniciais, dt: rapida && c.dt > 0 ? c.dt : 9 });
    if (!rapida || (f.privada && canal === "grupo")) selecionar(undefined);
  }
  function rolar(habilidade: Habilidade) {
    if (bloqueado || invalido || r) return;
    som.gesto("dados");
    resultado(
      lancar(f, {
        ...c,
        habilidade,
        atributo: c.atributo || habilidades[habilidade],
      }),
    );
  }
  return (
    <>
      <div className="row topo-habilidades">
        <h3>Habilidades</h3>
        {dona && (
          <button
            type="button"
            aria-pressed={rapida}
            onClick={() => {
              config(opcoesIniciais);
              selecionar(undefined);
              trocar(!rapida);
              guardarRapida(!rapida);
            }}
          >
            <Zap />
            Rolagem rápida
          </button>
        )}
      </div>
      {rapida && dona && (
        <div className="rapida">
          <Preparar {...preparar} />
          {invalido && (
            <small role="alert">Confira DT, bônus e PA antes de rolar.</small>
          )}
        </div>
      )}
      {lista.map((s) => {
        const a = (rapida && c.atributo) || habilidades[s];
        return (
          <button
            key={s}
            className="line"
            disabled={bloqueado || (rapida && invalido)}
            onClick={() => (rapida ? rolar(s) : escolher(s))}
          >
            <span>
              {s}
              <small>{a}</small>
            </span>
            <b>
              d{dado(f, a)} + d{treino(f, (rapida && c.bazinga) || s)}
            </b>
            <Dices />
          </button>
        );
      })}
      {h && !r && (
        <Janela titulo={h} fechar={limpar}>
          <Preparar {...preparar} h={h}>
            <button
              className="primary wide"
              disabled={invalido}
              onClick={() => rolar(h)}
            >
              <Dices />
              Rolar d{dado(f, c.atributo || habilidades[h])} + d
              {treino(f, c.bazinga || h)}
            </button>
          </Preparar>
        </Janela>
      )}
      {r && <Resultado {...{ f, alterar, uid, r, canal }} fechar={limpar} />}
    </>
  );
}
function Resultado({
  f,
  alterar,
  uid,
  r,
  canal,
  fechar,
}: Jogo & { r: Rolagem; canal: Canal; fechar: () => void }) {
  const c = r.c,
    h = c.habilidade,
    cego = canal === "mestre";
  const { dados: animar, som } = useAjustes();
  const restrita = !!f.mesa && canal !== "grupo";
  const [g, setG] = useState(0),
    [animando, rodar] = useState(animar && !cego);
  const pronto = useCallback(() => rodar(false), []);
  const fim = resolver(f, r, g);
  const explosaoCurta = !animar && (r.a.explodiu || r.b.explodiu);
  useEffect(() => {
    if (!restrita && !cego && explosaoCurta) return som.tocar("explosao", 0.12);
  }, [som, restrita, cego, explosaoCurta]);
  useEffect(() => {
    if (restrita || cego || animando) return;
    const efeito =
      r.natural || r.dupla ? "critico" : fim.sucesso ? "sucesso" : "falha";
    return som.tocar(efeito, animar ? 0 : explosaoCurta ? 0.28 : 0.15);
  }, [som, restrita, cego, animando, animar, r, fim.sucesso, explosaoCurta]);
  function confirmar() {
    if (fim) {
      const evento: Evento = {
        nome: f.nome,
        autor: uid,
        mesa: f.mesa || "",
        id: crypto.randomUUID(),
        ficha: f.id,
        quando: Date.now(),
        texto: fim.texto,
        canal,
      };
      alterar(
        {
          ...(!cego
            ? { adv: fim.adv, socialFalhou: fim.socialFalhou }
            : { adv: r.disponivel }),
          ...(r.c.bazinga ? { bazingaUsado: true } : {}),
          historico: f.mesa ? [] : registrar(f, fim.texto),
        },
        f.mesa ? evento : undefined,
      );
    }
    fechar();
  }
  return (
    <Janela titulo={h} fechar={confirmar}>
      {cego ? (
        <>
          <p>Resultado reservado ao mestre.</p>
          <button className="wide primary" onClick={confirmar}>
            Confirmar e enviar
          </button>
        </>
      ) : animando ? (
        <Bandeja r={r} fim={pronto} restrita={restrita} />
      ) : (
        fim && (
          <>
            {animar && <Bandeja r={r} fim={pronto} final />}
            <p>
              {c.atributo} · {linha(r.a)}
            </p>
            <p>
              {r.h} · {linha(r.b)}
            </p>
            {c.bazinga && <p>Bazinga! · −1 PA</p>}
            {!!(c.bonus + r.item) && <p>Bônus · +{c.bonus + r.item}</p>}
            {r.natural && <h3>20 natural</h3>}
            {r.dupla && <h3>Dupla explosão</h3>}
            <h2
              className={"resultado " + (fim.sucesso ? "sucesso" : "falha")}
              aria-live="polite"
            >
              {fim.sucesso ? "Sucesso" : "Falha"} · {fim.total} / DT {c.dt}
            </h2>
            {g > 0 && (
              <p>
                Gasto · {g} PA (+{g} na rolagem)
              </p>
            )}
            {fim.adv > r.disponivel - g && (
              <p>Falha · +{fim.adv - (r.disponivel - g)} PA</p>
            )}
            <p>Saldo final · {fim.adv} / 5 PA</p>
            <div className="acoes-resultado">
              {r.disponivel > 0 && (
                <button
                  className="gastar-pa"
                  disabled={g >= r.disponivel}
                  onClick={() => {
                    if (!restrita) som.gesto("pa");
                    setG((x) => Math.min(r.disponivel, x + 1));
                  }}
                >
                  Gastar 1 PA
                </button>
              )}
              <button className="primary wide" onClick={confirmar}>
                Confirmar resultado
              </button>
            </div>
          </>
        )
      )}
    </Janela>
  );
}

function Combate({ f, alterar }: Editor) {
  const [tipo, trocar] = useState<"armado" | "desarmado" | "disparo">("armado");
  const [v, set] = useState([0, 0, 0, 1, 0]);
  function descansar(pausa: boolean, pv: number) {
    const atual = Math.min(maxPV(f), f.pv + pv);
    alterar({
      pv: atual,
      pausa,
    });
  }
  return (
    <>
      <h3>Recuperação</h3>
      <p>Pausa curta · uma vez entre descansos completos.</p>
      <div className="actions">
        {["+7 PV", "+2d6 PV"].map((t, i) => (
          <button
            key={t}
            disabled={f.pausa || f.pv === 0 || f.pv === maxPV(f)}
            onClick={() => descansar(true, i ? rolar(6) + rolar(6) : 7)}
          >
            {t}
          </button>
        ))}
        <button disabled={!f.pv} onClick={() => descansar(false, maxPV(f))}>
          Descanso completo
        </button>
      </div>
      <h3>Calcular dano</h3>
      <select
        aria-label="Ataque"
        value={tipo}
        onChange={(e) => trocar(e.target.value as typeof tipo)}
      >
        <option value="armado">Corpo a corpo armado</option>
        <option value="desarmado">Desarmado</option>
        <option value="disparo">Disparo</option>
      </select>
      {[
        "Total do atributo",
        "Total da habilidade",
        tipo === "disparo" ? "Dano fixo" : "Modificador da arma",
        "Multiplicador",
        "Redução de dano",
      ].map((t, i) =>
        (i < 2 && tipo === "disparo") ||
        (i === 2 && tipo === "desarmado") ||
        (i === 3 && tipo !== "disparo") ? null : (
          <label key={i}>
            {t}
            <input
              type="number"
              min={i === 3 ? 1 : 0}
              max={i === 3 ? 3 : 999}
              value={v[i]}
              onChange={(e) =>
                set(
                  v.map((x, j) =>
                    j === i
                      ? Math.min(
                          i === 3 ? 3 : 999,
                          Math.max(
                            i === 3 ? 1 : 0,
                            Math.trunc(+e.target.value),
                          ),
                        )
                      : x,
                  ),
                )
              }
            />
          </label>
        ),
      )}
      <h2>Dano · {dano(tipo, v[0], v[1], v[2], v[3] as 1 | 2 | 3, v[4])}</h2>
    </>
  );
}
export function Historico({
  dados,
  extras = [],
}: {
  dados: Ficha[];
  extras?: Evento[];
}) {
  const [aberto, expandir] = useState(false);
  const eventos = [
    ...dados.flatMap((f) =>
      f.historico
        .filter((x) => x.texto.includes("DT "))
        .map((x) => ({ ...x, nome: f.nome, canal: "eu" as Canal })),
    ),
    ...extras,
  ]
    .sort((a, b) => b.quando - a.quando)
    .slice(0, 45);
  return (
    <>
      {!eventos.length && <p>Nenhuma rolagem registrada.</p>}
      {eventos.slice(0, aberto ? 45 : 5).map((x, i) => (
        <div className="event" key={i}>
          <small>
            {new Date(x.quando).toLocaleString("pt-BR")} ·{" "}
            {"livre" in x && x.livre === true ? (
              <b className="livre-mestre">Mestre · Rolagem livre</b>
            ) : (
              x.nome
            )}{" "}
            · {canais[x.canal]}
          </small>
          {x.texto}
        </div>
      ))}
      {eventos.length > 5 && (
        <button
          className="wide"
          aria-expanded={aberto}
          onClick={() => expandir(!aberto)}
        >
          {aberto
            ? "Ocultar anteriores"
            : "Ver anteriores (" + (eventos.length - 5) + ")"}
        </button>
      )}
    </>
  );
}
export function Mesa({
  f,
  alterar,
  sair,
  dona,
  leitura,
  mesas,
  eventos,
  uid,
  excluir,
  salvando,
}: Jogo &
  Exclusao & {
    sair: () => void;
    dona: boolean;
    leitura: boolean;
    mesas: Campanha[];
    eventos: Evento[];
  }) {
  const [acesso, mostrar] = useState(false),
    [fotoAberta, mostrarFoto] = useState(false);
  const campanha = mesas.find((c) => c.id === f.mesa);
  const [aba, mudar] = useState(0),
    [sec, ir] = useState(1);
  const o = origem(f)!;
  return (
    <main className="wrap mesa">
      <div className="row topo-personagem">
        <div className="actions identidade">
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
            <h2>{f.nome}</h2>
            <small>
              {f.origem}
              {f.idade &&
                " · " + f.idade + (/^\d+$/.test(f.idade.trim()) ? " anos" : "")}
            </small>
          </div>
        </div>
        {fotoAberta && (
          <Janela titulo={f.nome} fechar={() => mostrarFoto(false)}>
            <img src={f.foto} className="retrato-revisao" alt={f.nome} />
          </Janela>
        )}
        <div className="actions comandos-ficha">
          {!dona && (
            <small>{leitura ? "Somente leitura" : "Edição autorizada"}</small>
          )}
          <button
            className="voltar-fichas"
            aria-label={dona ? "Fichas" : "Campanha"}
            onClick={sair}
          >
            <ArrowLeft />
            <span>{dona ? "Fichas" : "Campanha"}</span>
          </button>
          {!leitura && (
            <AcoesFicha
              {...{ f, alterar, excluir, salvando }}
              acesso={dona ? () => mostrar(true) : undefined}
            />
          )}
        </div>
      </div>
      {dona && acesso && (
        <Janela titulo="Acesso à ficha" fechar={() => mostrar(false)}>
          <label>
            Campanha
            <select
              value={f.mesa || ""}
              onChange={(e) =>
                alterar({ mesa: e.target.value, privada: true, edicao: "dono" })
              }
            >
              <option value="">Sem campanha · só eu</option>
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
          {!mesas.length && (
            <p>Crie uma campanha ou use um convite em Mestre · Campanhas.</p>
          )}
          {campanha && (
            <>
              <label>
                <input
                  type="checkbox"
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
                Ficha privada · só eu e o mestre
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
                A ficha inclui suas anotações. Cada rolagem tem seu próprio
                público. Alterar o acesso não recolhe resultados já
                compartilhados.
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
      <button
        className="resumo-vital"
        aria-label="Ver pontos de vida e adversidade"
        onClick={() => {
          ir(0);
          window.scrollTo(0, 0);
        }}
      >
        <span>
          <b>PV</b> {f.pv}/{maxPV(f)}
        </span>
        <span>
          <b>PA</b> {f.adv}/5
        </span>
        <ChevronDown />
      </button>
      <div className="cols">
        <div className={"perfil-col " + (sec === 0 ? "visivel" : "")}>
          <fieldset disabled={leitura} className="stats reservas">
            <Pontos
              tipo="pv"
              nome="Pontos de vida"
              n={f.pv}
              max={maxPV(f)}
              set={(pv) => alterar({ pv })}
            />
            <Pontos
              tipo="pa"
              nome="Adversidade"
              n={f.adv}
              max={5}
              set={(adv) => alterar({ adv })}
            />
          </fieldset>
          <Tracos {...{ f, alterar, leitura }} />
          <article className={"identity " + (sec === 0 ? "visible" : "")}>
            <div className="actions">
              <Simbolo nome={o.name} />
              <strong>{o.name}</strong>
            </div>
            {!f.pv && <h3>0 PV · Role 1d20 para gravidade</h3>}
            {atributos.map((a) => (
              <div key={a} className="row attr">
                {a}
                <b>d{dado(f, a)}</b>
              </div>
            ))}
            <Poder o={o} />
            {dona && f.origem === "Nerdola" && f.bazingaUsado && (
              <button onClick={() => alterar({ bazingaUsado: false })}>
                Novo turno
              </button>
            )}
            {f.origem === "Patricinha" && (
              <button
                disabled={leitura || !f.socialFalhou}
                onClick={() => alterar({ socialFalhou: false })}
              >
                Nova cena
              </button>
            )}
          </article>
        </div>
        <article className={"skills " + (sec === 1 ? "visible" : "")}>
          <Habilidades
            key={(f.mesa || "") + "/" + !!f.privada + "/" + !!campanha}
            {...{ f, alterar, uid, dona }}
            conectada={!!campanha}
          />
        </article>
        <article className={"tools " + (sec === 2 ? "visible" : "")}>
          <div className="actions abas-recursos">
            {[
              "Histórico",
              "Combate",
              "Inventário",
              "Evolução",
              "Descrição",
            ].map((t, i) => (
              <button
                key={i}
                data-aba
                aria-pressed={i === aba}
                onClick={() => mudar(i)}
              >
                {t}
              </button>
            ))}
          </div>
          <div key={aba} className="conteudo-aba">
            {aba === 0 && (
              <Historico key={f.mesa} dados={[f]} extras={eventos} />
            )}
            {aba === 1 && (
              <fieldset disabled={leitura}>
                <Combate {...{ f, alterar }} />
              </fieldset>
            )}
            {aba === 2 && <Inventario {...{ f, alterar, leitura }} />}
            <fieldset disabled={leitura}>
              {aba === 3 && (
                <>
                  <Contador
                    nome="Evolução própria"
                    n={f.evolucao}
                    max={6}
                    set={(evolucao) => alterar({ evolucao })}
                  />
                  <Contador
                    nome="Exposição"
                    n={f.exposicao}
                    max={6}
                    set={(exposicao) => alterar({ exposicao })}
                  />
                  {[3, 5, 6].includes(f.exposicao) && (
                    <p>Marco de transformação · registre as mudanças.</p>
                  )}
                  <Campo
                    longo
                    titulo="Cartas e Convergência"
                    valor={f.cartas}
                    set={(cartas) => alterar({ cartas })}
                  />
                </>
              )}
              {aba === 4 && <Perfil {...{ f, alterar }} />}
              <Campo
                longo
                titulo="Anotações"
                valor={f.notas}
                set={(notas) => alterar({ notas })}
              />
            </fieldset>
          </div>
        </article>
      </div>
      <footer className="mobile">
        {["Perfil", "Habilidades", "Recursos"].map((t, j) => (
          <button
            key={j}
            data-aba
            aria-pressed={sec === j}
            onClick={() => {
              ir(j);
              window.scrollTo(0, 0);
            }}
          >
            {t}
          </button>
        ))}
      </footer>
    </main>
  );
}
