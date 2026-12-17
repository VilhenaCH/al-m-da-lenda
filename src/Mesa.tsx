import { useState } from "react";
import { Dices, Plus, Trash2, ArrowLeft } from "lucide-react";
import {
  atributos,
  habilidades,
  lista,
  type Habilidade,
  type Atributo,
} from "./regras/catalogo";
import {
  carga,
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

function Teste({
  f,
  alterar,
  h,
  fechar,
}: Editor & { h: Habilidade; fechar: () => void }) {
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
  function confirmar() {
    if (fim)
      alterar({
        adv: fim.adv,
        socialFalhou: fim.socialFalhou,
        historico: registrar(f, fim.texto),
      });
    fechar();
  }
  return (
    <Janela titulo={h} fechar={confirmar}>
      {!r ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setR(lancar(f, c));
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
          <button className="primary wide">
            <Dices />
            Rolar d{dado(f, c.atributo)} + d{treino(f, c.bazinga || h)}
          </button>
        </form>
      ) : (
        fim && (
          <>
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
            <h2 aria-live="polite">
              {fim.sucesso ? "Sucesso" : "Falha"} · {fim.total} / DT {c.dt}
            </h2>
            <Contador
              nome="Gastar Adversidade"
              n={g}
              max={r.disponivel}
              set={setG}
            />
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

function Inventario({ f, alterar }: Editor) {
  const [nome, set] = useState(""),
    [n, num] = useState(1),
    usados = carga(f),
    cap = 4 + f.mochila;
  return (
    <>
      <h3>
        Carga · {usados} / {cap}
      </h3>
      <p>4 espaços nos bolsos. Itens equipados ficam fora da carga.</p>
      <Contador
        nome="Capacidade da mochila"
        n={f.mochila}
        min={Math.max(0, usados - 4)}
        max={8}
        set={(mochila) => alterar({ mochila })}
      />
      {f.itens.map((item, i) => (
        <div className="row attr" key={i}>
          {item.nome} ({item.espacos})
          <button
            aria-label={"Remover " + item.nome}
            onClick={() =>
              alterar({ itens: f.itens.filter((_, j) => i !== j) })
            }
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <Campo titulo="Item guardado" valor={nome} set={set} />
      <Contador nome="Espaços" n={n} min={1} max={12} set={num} />
      <button
        className="wide"
        disabled={!nome.trim() || usados + n > cap}
        onClick={() => {
          alterar({ itens: [...f.itens, { nome: nome.trim(), espacos: n }] });
          set("");
          num(1);
        }}
      >
        <Plus />
        {usados + n > cap ? "Sem espaço" : "Adicionar item"}
      </button>
    </>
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
      historico: registrar(
        f,
        (pausa ? "Pausa curta" : "Descanso completo") +
          " · +" +
          (atual - f.pv) +
          " PV",
      ),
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
export function Historico({ dados }: { dados: Ficha[] }) {
  const eventos = dados
    .flatMap((f) => f.historico.map((x) => ({ ...x, nome: f.nome })))
    .sort((a, b) => b.quando - a.quando);
  return (
    <>
      {!eventos.length && <p>Nenhuma rolagem registrada.</p>}
      {eventos.map((x, i) => (
        <div className="event" key={i}>
          <small>
            {new Date(x.quando).toLocaleString("pt-BR")} · {x.nome}
          </small>
          {x.texto}
        </div>
      ))}
    </>
  );
}
export function Mesa({ f, alterar, sair }: Editor & { sair: () => void }) {
  const [h, abrir] = useState<Habilidade>(),
    [aba, mudar] = useState(0),
    [sec, ir] = useState(1);
  const o = origem(f)!;
  return (
    <main className="wrap mesa">
      <div className="row">
        <h2>{f.nome}</h2>
        <button onClick={sair}>
          <ArrowLeft /> Fichas
        </button>
      </div>
      <div className="cols">
        <div className="stats">
          <Contador
            nome="Pontos de vida"
            n={f.pv}
            max={maxPV(f)}
            set={(pv) => alterar({ pv })}
          />
          <Contador
            nome="Adversidade"
            n={f.adv}
            max={5}
            set={(adv) => alterar({ adv })}
          />
        </div>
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
              disabled={!f.socialFalhou}
              onClick={() => alterar({ socialFalhou: false })}
            >
              Nova cena
            </button>
          )}
          <h3>Traços</h3>
          <p>{f.tracos.join(" · ")}</p>
          <Campo
            longo
            titulo="Traumas"
            valor={f.traumas}
            set={(traumas) => alterar({ traumas })}
          />
        </article>
        <article className={"skills " + (sec === 1 ? "visible" : "")}>
          <h3>Habilidades</h3>
          {lista.map((s) => (
            <button key={s} className="line" onClick={() => abrir(s)}>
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
            ].map((t, i) => (
              <button key={i} aria-pressed={i === aba} onClick={() => mudar(i)}>
                {t}
              </button>
            ))}
          </div>
          {aba === 0 && <Historico dados={[f]} />}
          {aba === 1 && <Combate {...{ f, alterar }} />}
          {aba === 2 && <Inventario {...{ f, alterar }} />}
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
      {h && <Teste {...{ f, alterar, h }} fechar={() => abrir(undefined)} />}
    </main>
  );
}
