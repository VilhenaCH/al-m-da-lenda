import { useState, useCallback } from "react";
import { Dices, LockKeyhole, ArrowLeft } from "lucide-react";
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
function Teste({
  f,
  alterar,
  h,
  fechar,
  uid,
  conectada,
}: Jogo & { conectada: boolean; h: Habilidade; fechar: () => void }) {
  const [c, config] = useState<Config>({
    habilidade: h,
    atributo: habilidades[h],
    social: false,
    bazinga: "",
    dt: 9,
    bonus: 0,
    itens: [0, 0],
  });
  const [r, setR] = useState<Rolagem>(),
    [g, setG] = useState(0);
  const fim = r && resolver(f, r, g);
  const [canal, selecionar] = useState<Canal>(
    !conectada ? "eu" : f.privada ? "dupla" : "grupo",
  );
  const [animar, preferir] = useState(() => {
    try {
      return (
        (localStorage.getItem("dados3d/" + uid) ??
          (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ===
          false
            ? "sim"
            : "não")) === "sim"
      );
    } catch {
      return false;
    }
  });
  const [animando, rodar] = useState(false);
  const pronto = useCallback(() => rodar(false), []);
  const cego = canal === "mestre";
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
            : { adv: r!.disponivel }),
          historico: f.mesa ? [] : registrar(f, fim.texto),
        },
        f.mesa ? evento : undefined,
      );
    }
    fechar();
  }
  return (
    <Janela titulo={h} fechar={confirmar}>
      {!r ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setR(lancar(f, c));
            rodar(animar && !cego);
          }}
        >
          <label>
            Atributo
            <select
              value={c.atributo}
              onChange={(e) =>
                config({ ...c, atributo: e.target.value as Atributo })
              }
            >
              {atributos.map((a) => (
                <option value={a} key={a}>
                  {a} · d{dado(f, a)}
                </option>
              ))}
            </select>
          </label>
          <h4>Dificuldade</h4>
          <div className="actions">
            {[7, 9, 12].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={c.dt === d}
                onClick={() => config({ ...c, dt: d })}
              >
                {d}
              </button>
            ))}
            <input
              aria-label="DT personalizada"
              type="number"
              required
              min={1}
              max={999}
              value={c.dt || ""}
              onChange={(e) => config({ ...c, dt: +e.target.value })}
            />
          </div>
          {f.origem === "Nerdola" && (
            <label>
              Bazinga! · Exige fonte relevante
              <select
                disabled={!f.adv}
                value={c.bazinga}
                onChange={(e) =>
                  config({ ...c, bazinga: e.target.value as Config["bazinga"] })
                }
              >
                <option value="">Não usar</option>
                {["Tecnologia", "Erudição"].map((t) => (
                  <option key={t} value={t}>
                    {t} (1 PA)
                  </option>
                ))}
              </select>
            </label>
          )}
          {f.origem === "Patricinha" && (
            <label>
              <input
                type="checkbox"
                checked={c.social}
                onChange={(e) => config({ ...c, social: e.target.checked })}
              />{" "}
              Teste social
            </label>
          )}
          <details>
            <summary>Bônus e equipamentos</summary>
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
          {!conectada && (
            <small>Vincule a ficha a uma campanha para compartilhar.</small>
          )}
          {cego ? (
            <p>
              O mestre recebe o resultado. Ajustem os PA de falha manualmente
              para preservar o segredo.
            </p>
          ) : (
            <label>
              <input
                type="checkbox"
                checked={animar}
                onChange={(e) => {
                  preferir(e.target.checked);
                  try {
                    localStorage.setItem(
                      "dados3d/" + uid,
                      e.target.checked ? "sim" : "não",
                    );
                  } catch {}
                }}
              />{" "}
              Animar dados em 3D
            </label>
          )}
          <button className="primary wide">
            <Dices />
            Rolar d{dado(f, c.atributo)} + d{treino(f, c.bazinga || h)}
          </button>
        </form>
      ) : cego ? (
        <>
          <p>Resultado reservado ao mestre.</p>
          <button className="wide primary" onClick={confirmar}>
            Confirmar e enviar
          </button>
        </>
      ) : animando ? (
        <Bandeja r={r} fim={pronto} />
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
            {r.disponivel > 0 && (
              <>
                <Pontos
                  tipo="pa"
                  nome="PA disponíveis"
                  n={r.disponivel - g}
                  max={r.disponivel}
                  set={(saldo) => setG(r.disponivel - saldo)}
                />
                <small>
                  Apague chamas para gastar PA. Reacenda para desfazer.
                </small>
                {g > 0 && (
                  <p>
                    Gasto · {g} PA (+{g} na rolagem)
                  </p>
                )}
              </>
            )}
            {fim.adv > r.disponivel - g && (
              <p>Falha · +{fim.adv - (r.disponivel - g)} PA</p>
            )}
            <p>Saldo final · {fim.adv} / 5 PA</p>
            <small>Fechar também confirma o resultado.</small>
            <button className="primary wide" onClick={confirmar}>
              Confirmar resultado
            </button>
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
  const [animarPontos, animar] = useState(
    () => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [acesso, mostrar] = useState(false),
    [fotoAberta, mostrarFoto] = useState(false);
  const campanha = mesas.find((c) => c.id === f.mesa);
  const [h, abrir] = useState<Habilidade>(),
    [aba, mudar] = useState(0),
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
          {!leitura && <AcoesFicha {...{ f, alterar, excluir, salvando }} />}
          {dona ? (
            <button onClick={() => mostrar(true)}>
              <LockKeyhole />
              Acesso
            </button>
          ) : (
            <small>{leitura ? "Somente leitura" : "Edição autorizada"}</small>
          )}
          <button onClick={sair}>
            <ArrowLeft /> {dona ? "Fichas" : "Campanha"}
          </button>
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
      <div className="cols">
        <div className="perfil-col">
          <fieldset
            disabled={leitura}
            className="stats reservas"
            data-animar={animarPontos}
          >
            <Pontos
              tipo="pv"
              animar={animarPontos}
              alternar={leitura ? undefined : () => animar(!animarPontos)}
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
            <h3>{o.power}</h3>
            <p>{o.effect}</p>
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
          <h3>Habilidades</h3>
          {lista.map((s) => (
            <button
              key={s}
              className="line"
              disabled={!dona || (!!f.mesa && !campanha)}
              onClick={() => abrir(s)}
            >
              <span>
                {s}
                <small>{habilidades[s]}</small>
              </span>
              <b>
                d{dado(f, habilidades[s])} + d{treino(f, s)}
              </b>
              <Dices />
            </button>
          ))}
        </article>
        <article className={"tools " + (sec === 2 ? "visible" : "")}>
          <div className="actions">
            {[
              "Histórico",
              "Combate",
              "Inventário",
              "Evolução",
              "Descrição",
              "Em breve",
            ].map((t, i) => (
              <button key={i} aria-pressed={i === aba} onClick={() => mudar(i)}>
                {t}
              </button>
            ))}
          </div>
          {aba === 0 && <Historico key={f.mesa} dados={[f]} extras={eventos} />}
          {aba === 1 && (
            <fieldset disabled={leitura}>
              <Combate {...{ f, alterar }} />
            </fieldset>
          )}
          {aba === 2 && <Inventario {...{ f, alterar, leitura }} />}
          <fieldset disabled={leitura}>
            {aba === 5 && (
              <>
                <h3>Em breve</h3>
                <p>
                  Catálogo de traumas, cartas de Convergência, rituais, desgaste
                  automático de armas e testes opostos.
                </p>
              </>
            )}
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
        </article>
      </div>
      <footer className="mobile">
        {["Perfil", "Habilidades", "Recursos"].map((t, j) => (
          <button
            key={j}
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
      {h && dona && (
        <Teste
          conectada={!!campanha}
          {...{ f, alterar, h, uid }}
          fechar={() => abrir(undefined)}
        />
      )}
    </main>
  );
}
