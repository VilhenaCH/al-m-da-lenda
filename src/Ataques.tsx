import { Ajuda } from "./Regras";
import { ExplicarDT } from "./MarcaCondicao";
import { impactos } from "./regras/condicoes";
import { Insignia } from "./Insignia";
import { semReacao, deslocamento, penalidade } from "./regras/condicoes";
import { tem, vantagens } from "./regras/vantagens";
import { manobras } from "./regras/jogada";
import { useState } from "react";
import { Dices, Shield, Swords } from "./Icones";
import { dado, treino } from "./regras/ficha";
import { inventario, modelo, impedimento } from "./regras/inventario";
import {
  ajusteDT,
  bonusReacao,
  disparos,
  municao,
  padraoAtaque,
  recurso,
  regraArma,
  reparo,
  type Ataque,
  type Multiplicador,
} from "./regras/combate";
import type { Editor } from "./ui";
import { Publico, type Controle } from "./Rolagens";

type Props = Editor & { ctrl: Controle };
function Numero({
  nome,
  n,
  set,
  min = 0,
}: {
  nome: string;
  n: number;
  set: (n: number) => void;
  min?: number;
}) {
  return (
    <label>
      {nome}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={999}
        value={n || ""}
        placeholder="0"
        onChange={(e) =>
          set(Math.min(999, Math.max(min, Math.trunc(+e.target.value))))
        }
      />
    </label>
  );
}
function Multiplicar({
  n,
  set,
}: {
  n: Multiplicador;
  set: (m: Multiplicador) => void;
}) {
  return (
    <div className="actions multiplicador">
      {([1, 2, 3] as const).map((m) => (
        <button key={m} aria-pressed={n === m} onClick={() => set(m)}>
          ×{m}
        </button>
      ))}
    </div>
  );
}
export function Ataques({ f, alterar, ctrl }: Props) {
  const itens = inventario(f);
  const armas = itens.flatMap((i, k) =>
    i.local === "equipado" && modelo(i).tipo === "arma" ? [k] : [],
  );
  const reservas = itens.flatMap((i, k) => (municao(i) ? [k] : []));
  const [pernas, usarPernas] = useState(false),
    [esforco, usarEsforco] = useState(false),
    [semKit, dispensar] = useState(false),
    [queda, contar] = useState(1);
  const estabilizar = (queda === 1 ? 7 : queda * 3 + 3) + (semKit ? 2 : 0);
  const kit = itens.find(
    (i) => modelo(i).nome === "Kit de Medicina" && (i.usos ?? 3) > 0,
  );
  const mov = deslocamento(f);
  const especiais = vantagens.filter(
    (x) =>
      tem(f, x.nome) &&
      [
        "Nós Vamos Viver para Sempre",
        "Na Minha Frente",
        "Segura Minha Mão",
        "Deixa Que Eu Aguento",
        "Ninguém Fica pra Trás",
        "Corta Caminho",
        "No Braço",
      ].includes(x.nome),
  );
  const [dt, definir] = useState(9),
    [mult, multiplicar] = useState<Multiplicador>(1);
  return (
    <section className="combate">
      <div className="row">
        <h3>
          Ataques <Ajuda assunto="Combate" />
        </h3>
        <Publico ctrl={ctrl} />
      </div>
      <small>
        Movimento · {mov.toLocaleString("pt-BR")} m{" "}
        {tem(f, "Ninguém Fica pra Trás") &&
          " · Resgate " + (mov / 2).toLocaleString("pt-BR") + " m"}
      </small>
      {especiais.length > 0 && (
        <details className="defesa">
          <summary>Vantagens em ação</summary>
          {especiais.map((v) => (
            <details key={v.nome}>
              <summary>
                <Insignia nome={v.nome} />
                {v.nome}
              </summary>
              <p>{v.texto}</p>
            </details>
          ))}
        </details>
      )}
      <div className="actions base-combate">
        {[7, 9, 12].map((v) => (
          <button key={v} onClick={() => definir(v)} aria-pressed={v === dt}>
            DT {v}
          </button>
        ))}
      </div>
      {(armas.length ? armas : [-1]).map((i, k) => (
        <Arma
          key={i + ":" + itens[i]?.nome}
          {...{ f, alterar, ctrl, dt, reservas }}
          indice={i}
          segunda={k === 1 && i !== -1}
        />
      ))}
      <section className="defesa reacao">
        <h4>
          <Shield /> Reação defensiva
        </h4>
        <Multiplicar n={mult} set={multiplicar} />
        <small>
          Conflito + Luta · DT{" "}
          {dt + ajusteDT[mult] + penalidade(f, "Conflito", "Luta")} · bônus +
          {bonusReacao[mult]}
        </small>
        <ExplicarDT
          base={dt + ajusteDT[mult]}
          efeitos={impactos(f, "Conflito", "Luta")}
          teste="Defesa"
        />
        {tem(f, "Jogo de Pernas") && (
          <label className="contexto-estado">
            <input
              type="checkbox"
              checked={pernas}
              onChange={(e) => usarPernas(e.target.checked)}
            />{" "}
            <Insignia nome="Jogo de Pernas" />
            Jogo de Pernas · Esquiva com Corpo + Mobilidade · DT{" "}
            {dt + ajusteDT[mult] + penalidade(f, "Corpo", "Mobilidade")}
          </label>
        )}
        {pernas && tem(f, "Jogo de Pernas") && (
          <ExplicarDT
            base={dt + ajusteDT[mult]}
            efeitos={impactos(f, "Corpo", "Mobilidade")}
            teste="Jogo de Pernas"
          />
        )}
        {semReacao(f, true) && (
          <small>
            {semReacao(f) ? "Sem reação" : "Sem Esquiva"} enquanto a condição
            estiver ativa.
          </small>
        )}
        <div className="actions">
          {(["Esquiva", "Bloqueio"] as const).map((acao) => (
            <button
              key={acao}
              disabled={ctrl.bloqueado || semReacao(f, acao === "Esquiva")}
              onClick={() =>
                ctrl.lancar({ tipo: "defesa", dt, mult, acao, pernas })
              }
            >
              {acao}
            </button>
          ))}
        </div>
      </section>
      <section className="defesa">
        <h4>Manobras · 1 ação</h4>
        {tem(f, "Vem pro Chão") && (
          <label className="contexto-estado">
            <input
              type="checkbox"
              checked={esforco}
              onChange={(e) => usarEsforco(e.target.checked)}
            />{" "}
            <Insignia nome="Vem pro Chão" />
            Vem pro Chão · Derrubar com Corpo + Esforço
          </label>
        )}
        <div className="grade-manobras">
          {Object.keys(manobras).map((n) => (
            <div className="acao-regra" key={n}>
              <button
                aria-label={n}
                disabled={ctrl.bloqueado}
                onClick={() =>
                  ctrl.lancar({
                    tipo: "manobra",
                    nome: n as keyof typeof manobras,
                    esforco,
                  })
                }
              >
                <Dices />
                {n}
                <small>
                  {n === "Derrubar" && esforco && tem(f, "Vem pro Chão")
                    ? "d" + dado(f, "Corpo") + " + d" + treino(f, "Esforço")
                    : "d" + dado(f, "Conflito") + " + d" + treino(f, "Luta")}
                </small>
              </button>
            </div>
          ))}
        </div>
      </section>
      {armas.length > 0 && (
        <Arma
          {...{ f, alterar, ctrl, dt, reservas }}
          indice={-1}
          segunda={false}
        />
      )}
      <Receber {...{ f, alterar, ctrl, dt }} />
      <details className="defesa">
        <summary>Estabilizar aliado</summary>
        <p>
          Uma ação principal. Conte as quedas do aliado em Morrendo nesta cena.
        </p>
        <Numero nome="Queda nesta cena" min={1} n={queda} set={contar} />
        {tem(f, "Mãos Vazias") && (
          <label className="contexto-estado">
            <input
              type="checkbox"
              checked={semKit}
              onChange={(e) => dispensar(e.target.checked)}
            />{" "}
            <Insignia nome="Mãos Vazias" />
            Mãos Vazias · sem kit, DT +2
          </label>
        )}
        {!semKit && (
          <small>
            {kit
              ? "Kit de Medicina · " +
                (kit.usos ?? 3) +
                "/3 usos. Gasta um por tentativa."
              : "Adicione um kit de Medicina."}
          </small>
        )}
        <ExplicarDT
          teste="Estabilizar"
          base={estabilizar}
          efeitos={impactos(f, "Mente", "Medicina")}
        />
        <button
          className="wide"
          disabled={ctrl.bloqueado || (!kit && !semKit)}
          onClick={() =>
            ctrl.lancar({
              tipo: "estabilizar",
              dt: queda === 1 ? 7 : queda * 3 + 3,
              semKit,
            })
          }
        >
          <Dices />
          Medicina · DT {estabilizar + penalidade(f, "Mente", "Medicina")}
        </button>
      </details>
    </section>
  );
}
export function AtaqueDoItem({
  f,
  alterar,
  ctrl,
  indice,
  fechar,
}: Props & { indice: number; fechar: () => void }) {
  const [dt, definir] = useState(9);
  const itens = inventario(f);
  const reservas = itens.flatMap((x, i) => (municao(x) ? [i] : []));
  const segunda = itens
    .slice(0, indice)
    .some((x) => x.local === "equipado" && modelo(x).tipo === "arma");
  return (
    <section className="combate ataque-item">
      <div className="row">
        <strong role="status">Equipada</strong>
        <Publico ctrl={ctrl} />
      </div>
      <div className="actions base-combate">
        {[7, 9, 12].map((v) => (
          <button key={v} aria-pressed={dt === v} onClick={() => definir(v)}>
            DT {v}
          </button>
        ))}
      </div>
      <Arma
        {...{ f, alterar, indice, dt, reservas, segunda }}
        ctrl={{
          ...ctrl,
          lancar: (...args) => {
            const ok = ctrl.lancar(...args);
            fechar();
            return ok;
          },
        }}
      />
    </section>
  );
}
function Arma({
  f,
  alterar,
  ctrl,
  dt,
  indice,
  reservas,
  segunda,
}: Props & {
  dt: number;
  indice: number;
  reservas: number[];
  segunda: boolean;
}) {
  const itens = inventario(f),
    item = itens[indice],
    m = item && modelo(item);
  const [op, set] = useState(padraoAtaque),
    [bonus, somar] = useState(0);
  const nome = m?.nome ?? "Desarmado",
    Icon = m?.Icon ?? Swords;
  const tiro = !!disparos[nome],
    h = tiro ? "Pontaria" : "Luta";
  const idx = reservas.includes(op.municao) ? op.municao : (reservas[0] ?? -1);
  const a = { ...op, indice, municao: idx };
  const trocar = (p: Partial<Ataque>) => set({ ...op, ...p });
  const uso = tiro ? idx : indice;
  const d = itens[uso] ? recurso(itens[uso]) : 0;
  const base = dt + ajusteDT[a.mult] + (a.reacao === "esquiva" ? 2 : 0);
  const efeitos = impactos(f, nome === "Florete" ? a.atributo : "Conflito", h, {
    disparo: tiro,
    visual: tiro,
  });
  const alvo = base + (efeitos[0]?.valor ?? 0);
  const pronto = nome === "Besta" && item.preparada;
  function preparar() {
    itens[indice].preparada = !pronto;
    alterar({ itens, mochila: 0 });
  }
  function repor() {
    const k = idx === -1 ? itens.length : idx;
    const n = d === 4 ? 6 : 4;
    const mod = "Munição 1d" + n;
    const nova = {
      ...itens[k],
      nome: mod,
      modelo: mod,
      espacos: n === 6 ? 2 : 1,
      local: itens[k]?.local ?? ("bolso" as const),
    };
    const outros = itens.filter((_, i) => i !== k);
    if (impedimento(f, outros, nova)) nova.local = "mochila";
    if (impedimento(f, outros, nova)) {
      aviso("Libere espaço para a munição.");
      return;
    }
    itens[k] = nova;
    alterar({ itens, mochila: 0 });
    aviso("");
  }
  const [msg, aviso] = useState("");
  return (
    <div className="arma-pronta" data-arma={indice} tabIndex={-1}>
      <div className="row">
        <b>
          <Icon />
          {nome}
        </b>
        {item && <small>{tiro ? "Disparo" : "Corpo a corpo"}</small>}
      </div>

      {segunda && <small>Segundo ataque · gaste a reação.</small>}
      {nome === "Florete" && (
        <label>
          Acuidade
          <select
            value={op.atributo}
            onChange={(e) =>
              trocar({ atributo: e.target.value as Ataque["atributo"] })
            }
          >
            {["Conflito", "Corpo", "Mente"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
      {nome === "Bastão reforçado" && (
        <button aria-pressed={a.duas} onClick={() => trocar({ duas: !a.duas })}>
          {a.duas ? "Duas mãos · +2" : "Uma mão · +1"}
        </button>
      )}
      {nome === "Besta" && (
        <button aria-pressed={!!pronto} onClick={preparar}>
          {pronto ? "Preparada · +2" : "Preparar com movimento"}
        </button>
      )}
      {tiro && (
        <>
          <Multiplicar n={a.mult} set={(mult) => trocar({ mult })} />
          <small>
            DT +{ajusteDT[a.mult]} · reação +{bonusReacao[a.mult]} · dano{" "}
            {disparos[nome] * a.mult}
          </small>
          {reservas.length > 1 && (
            <label>
              Reserva de munição
              <select
                value={idx}
                onChange={(e) => trocar({ municao: +e.target.value })}
              >
                {reservas.map((k) => (
                  <option value={k} key={k}>
                    {itens[k].nome} · {itens[k].local} · reserva{" "}
                    {reservas.indexOf(k) + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          {nome === "Baladeira" && d < 6 && (
            <button onClick={repor}>Repor um degrau entre cenas</button>
          )}
          {msg && <p role="alert">{msg}</p>}
        </>
      )}
      {item && !d && (
        <p role="status">
          {tiro
            ? "Sem munição · adicione uma reserva no inventário."
            : "Arma quebrada"}
        </p>
      )}
      <details>
        <summary>Opções do ataque</summary>
        <p>
          {m
            ? [m.info, regraArma[nome]].join(" ")
            : "Impacto · menor dado após as explosões"}
        </p>
        <label>
          Defesa do alvo
          <select
            value={a.reacao}
            onChange={(e) =>
              trocar({ reacao: e.target.value as Ataque["reacao"] })
            }
          >
            <option value="nenhuma">Sem defesa bem-sucedida</option>
            <option value="esquiva">Esquiva · DT +2</option>
            <option value="bloqueio">Bloqueio</option>
            <option value="esquiva20">Esquiva · 20 natural</option>
            <option value="bloqueio20">Bloqueio · 20 natural</option>
          </select>
        </label>
        {tiro && a.reacao === "bloqueio" && (
          <Numero
            nome="Maior dado da defesa após explosões"
            n={a.bloqueio}
            set={(bloqueio) => trocar({ bloqueio })}
          />
        )}
        <div className="par-ataque">
          <Numero nome="Bônus no teste" n={bonus} set={somar} />
          <Numero nome="RD do alvo" n={a.rd} set={(rd) => trocar({ rd })} />
          {!!item && !tiro && (
            <Numero
              nome="Melhoria de dano"
              n={a.melhoria}
              set={(melhoria) => trocar({ melhoria })}
            />
          )}
          {nome === "Facão" && (
            <>
              <Numero
                nome="DT do 2º alvo"
                n={a.segundo}
                set={(segundo) => trocar({ segundo })}
              />
              {a.segundo > 0 && (
                <ExplicarDT
                  teste="Segundo alvo"
                  base={a.segundo}
                  efeitos={impactos(f, "Conflito", "Luta")}
                />
              )}
              <Numero
                nome="RD do 2º alvo"
                n={a.rdSegundo}
                set={(rdSegundo) => trocar({ rdSegundo })}
              />
            </>
          )}
        </div>
      </details>
      <small>
        {a.atributo} d{dado(f, a.atributo)} + {h} d{treino(f, h)}
        {bonus || pronto ? " + " + (bonus + (pronto ? 2 : 0)) : ""}
      </small>
      {tiro && !!d && (
        <small className="consumo-ataque">Inclui munição d{d}</small>
      )}
      <ExplicarDT base={base} efeitos={efeitos} teste={nome} />
      <button
        className="primary atacar"
        disabled={
          ctrl.bloqueado ||
          !!(item && !d) ||
          !!(tiro && a.reacao === "bloqueio" && !a.bloqueio)
        }
        aria-label={"Atacar · " + nome + " · DT " + alvo}
        onClick={() => ctrl.lancar({ tipo: "ataque", ataque: a, dt, bonus })}
      >
        <Swords />
        Atacar · DT {alvo}
      </button>
      {item && !!d && (
        <button
          className="dado-uso"
          disabled={ctrl.bloqueado}
          onClick={() => ctrl.lancar({ tipo: "uso", indice: uso })}
        >
          <Dices />
          {tiro ? "Rolar só a munição" : "Rolar desgaste"} d{d}
        </button>
      )}
    </div>
  );
}

function Receber({ f, alterar, ctrl, dt }: Props & { dt: number }) {
  const { itens, peca: protecao, kit, max } = reparo(f);
  const [bruto, definir] = useState(0),
    [bloqueio, bloquear] = useState(0),
    [rd, reduzir] = useState(0);
  const usos = protecao?.usos ?? max;
  const pendentes = protecao?.reparosPendentes ?? 0;
  function confirmarReparo(sucesso: boolean) {
    if (!protecao || pendentes < 1 || ctrl.bloqueado) return;
    protecao.reparosPendentes = pendentes - 1;
    if (sucesso) protecao.usos = Math.min(max, usos + 1);
    alterar({ itens, mochila: 0, consequencia: (f.consequencia ?? 0) + 1 });
  }
  const gasto = !!usos && rd > 0 && bruto > bloqueio;
  const perda = Math.max(0, bruto - bloqueio - (gasto ? rd : 0));
  return (
    <details className="defesa">
      <summary>Receber dano e reparar proteção</summary>
      <div className="par-ataque">
        <Numero nome="Dano bruto" n={bruto} set={definir} />
        <Numero nome="Bloqueio" n={bloqueio} set={bloquear} />
      </div>
      {protecao && (
        <>
          <p>
            {protecao.nome} · {usos} usos disponíveis
          </p>
          {usos > 0 && (
            <Numero nome="RD da peça · gasta 1 uso" n={rd} set={reduzir} />
          )}
        </>
      )}
      <button
        disabled={!bruto || (!perda && !gasto)}
        onClick={() => {
          if (gasto && protecao) protecao.usos = usos - 1;
          alterar({
            pv: Math.max(0, f.pv - perda),
            ...(gasto ? { itens, mochila: 0 } : {}),
          });
          definir(0);
          bloquear(0);
          reduzir(0);
        }}
      >
        Aplicar −{perda} PV{gasto ? " · −1 uso" : ""}
      </button>
      {pendentes > 0 && ctrl.dona && (
        <>
          <p>
            Reparos reservados · {pendentes}. Registre o resultado informado
            pelo mestre.
          </p>
          <div className="actions">
            <button
              disabled={ctrl.bloqueado}
              onClick={() => confirmarReparo(true)}
            >
              Confirmar sucesso
            </button>
            <button
              disabled={ctrl.bloqueado}
              onClick={() => confirmarReparo(false)}
            >
              Confirmar falha
            </button>
          </div>
        </>
      )}
      {protecao && usos < max && (
        <>
          <p>
            Entre cenas, recupere um uso da proteção com um teste de Reparos.
            Cada tentativa gasta um uso do kit, mesmo em caso de falha.
          </p>
          <ExplicarDT
            teste="Reparos"
            base={dt}
            efeitos={impactos(f, "Mente", "Reparos")}
          />
          {kit ? (
            <button
              disabled={ctrl.bloqueado}
              onClick={() => ctrl.lancar({ tipo: "reparo", dt })}
            >
              Reparos · DT {dt + penalidade(f, "Mente", "Reparos")} · Kit{" "}
              {kit.usos ?? 3}/3
            </button>
          ) : (
            <small>Adicione um kit de Reparos com usos disponíveis.</small>
          )}
        </>
      )}
    </details>
  );
}
