import { motion } from "motion/react";
import { useAjustes } from "./Ajustes";
import { mola } from "./Movimento";
import {
  recurso,
  regraArma,
  nomeRecurso,
  armaCurta,
  degraus,
  municao,
} from "./regras/combate";
import { Publico, type Controle } from "./Rolagens";
import { Segurar } from "./Segurar";
import { useState } from "react";
import { Plus, Trash2, ChevronLeft } from "./Icones";
import { Janela, Campo, Contador, normal, type Editor } from "./ui";
import {
  inventario,
  catalogo,
  modelo,
  capacidade,
  usados,
  impedimento,
  type Local,
  type Modelo,
  type Item,
} from "./regras/inventario";
const nomes = { equipado: "Equipamento", bolso: "Bolsos", mochila: "Mochila" };
export function Inventario({
  f,
  alterar,
  leitura = false,
  ctrl,
  verAtaque,
}: Editor & {
  leitura?: boolean;
  ctrl?: Controle;
  verAtaque?: (indice: number) => void;
}) {
  const { suave } = useAjustes();
  const itens = inventario(f),
    cap = capacidade(itens);
  const [indice, abrir] = useState<number>(),
    [novo, escolher] = useState<Modelo>(),
    [q, buscar] = useState(""),
    [nome, set] = useState(""),
    [n, num] = useState(1),
    [local, mover] = useState<Local>("bolso");
  const [uso, definirUso] = useState(0);
  const atual = itens[indice ?? -1],
    m = atual ? modelo(atual) : novo,
    resto = itens.filter((_, i) => i !== indice);
  const bolsa = m?.tipo === "mochila" && (!atual || !!atual.capacidade);
  const livre = m === catalogo.at(-1);
  const editavel = !m?.custo || (!!atual && atual.espacos !== m.custo);
  const item: Item = {
    ...atual,
    ...(livre ? { dadoUso: uso } : {}),
    nome: livre ? nome.trim() : (m?.nome ?? ""),
    modelo: m?.nome ?? "",
    local,
    espacos: bolsa ? 0 : editavel ? n : m!.custo!,
    ...(bolsa ? { capacidade: n } : {}),
  };
  const dentro = usados(itens, "mochila");
  const erro =
    bolsa && n < dentro
      ? "Retire itens da mochila primeiro."
      : impedimento(f, resto, item);
  function iniciar(l: Local, i = -1) {
    const x = itens[i];
    abrir(i);
    definirUso(x?.dadoUso ?? 0);
    escolher(undefined);
    buscar("");
    mover(l);
    num(x?.capacidade || x?.espacos || 1);
    set(x?.nome || "");
  }
  function salvar(lista: Item[]) {
    alterar({ itens: lista, mochila: 0 });
    abrir(undefined);
  }
  function grade(l: Local, total?: number) {
    const ocupados = usados(itens, l);
    return (
      <section key={l}>
        <div className="row">
          <h3>{nomes[l]}</h3>
          {total !== undefined && (
            <small>
              {ocupados} / {total} espaços
            </small>
          )}
        </div>
        <div className="slots" style={{ gridAutoFlow: "dense" }}>
          {itens.map((x, i) => {
            if (x.local !== l) return null;
            const { Icon } = modelo(x);
            return (
              <motion.button
                layout={suave && "position"}
                layoutId={suave ? JSON.stringify([f.id, i, x.nome]) : undefined}
                transition={mola}
                className="slot"
                style={{
                  gridColumn:
                    "span " + (l === "equipado" ? 1 : Math.min(x.espacos, 4)),
                }}
                key={i}
                onClick={() => iniciar(l, i)}
              >
                <Icon />
                <span>{x.nome}</span>
                {armaCurta(x) && (
                  <small>{recurso(x) ? "d" + recurso(x) : "Quebrada"}</small>
                )}
                {!!x.dadoUso && <small>d{x.dadoUso}</small>}
                {x.usos !== undefined && <small>{x.usos} usos</small>}
                {l !== "equipado" && <small>{x.espacos} esp.</small>}
              </motion.button>
            );
          })}
          {Array.from(
            { length: total === undefined ? 1 : Math.max(0, total - ocupados) },
            (_, i) => (
              <button
                className="slot vazio"
                key={"v" + i}
                disabled={leitura}
                aria-label={"Adicionar em " + nomes[l]}
                onClick={() => iniciar(l)}
              >
                <Plus />
              </button>
            ),
          )}
        </div>
        {total !== undefined && ocupados > total && (
          <p role="alert">Carga antiga acima do limite. Reorganize os itens.</p>
        )}
      </section>
    );
  }
  return (
    <div className="equip">
      {!leitura && (
        <button className="wide primary" onClick={() => iniciar("bolso")}>
          <Plus />
          {ctrl ? "Adicionar item" : "Entregar item"}
        </button>
      )}
      {ctrl?.dona && ctrl.conectada && <Publico ctrl={ctrl} />}
      {grade("equipado")}
      {grade("bolso", 4)}
      {cap > 0 && grade("mochila", cap)}
      {indice !== undefined && (
        <Janela
          fecharFora={!!atual}
          titulo={
            (ctrl ? "" : f.nome + " · ") +
            (atual?.nome || m?.nome || "Catálogo")
          }
          fechar={() => abrir(undefined)}
        >
          {!m ? (
            <>
              <Campo titulo="Buscar item" valor={q} set={buscar} />
              <div className="catalogo">
                {catalogo
                  .filter(
                    (x) =>
                      normal(x.nome).includes(normal(q)) &&
                      (!cap || x.tipo !== "mochila"),
                  )
                  .map((x) => (
                    <button
                      key={x.nome}
                      onClick={() => {
                        escolher(x);
                        num(x.tipo === "mochila" ? 8 : (x.custo ?? 1));
                        mover(
                          x.tipo === "mochila"
                            ? "equipado"
                            : local === "equipado" && !x.tipo
                              ? "bolso"
                              : local,
                        );
                      }}
                    >
                      <x.Icon />
                      <span>
                        {x.nome}
                        <small>
                          {x.tipo ||
                            (x.custo ? x.custo + " esp." : "Volume livre")}
                        </small>
                      </span>
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <>
              {!atual && (
                <button onClick={() => escolher(undefined)}>
                  <ChevronLeft /> Catálogo
                </button>
              )}
              <p>
                {m.info} {m.corpo && "Corpo mínimo d" + m.corpo + "."}
              </p>
              {m.tipo === "arma" && <p>{regraArma[m.nome]}</p>}
              {verAtaque &&
                m.tipo === "arma" &&
                atual?.local === "equipado" && (
                  <button onClick={() => verAtaque(indice)}>
                    Ver ataque · {m.nome}
                  </button>
                )}
              {atual && armaCurta(atual) && !recurso(atual) && (
                <p>Arma quebrada</p>
              )}
              {!leitura && (
                <>
                  {livre && (
                    <Campo titulo="Nome do item" valor={nome} set={set} />
                  )}
                  {livre && (
                    <label>
                      Dado de uso
                      <select
                        value={uso}
                        onChange={(e) => definirUso(+e.target.value)}
                      >
                        <option value={0}>Sem consumo por dado</option>
                        {degraus.map((v) => (
                          <option key={v} value={v}>
                            d{v}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {ctrl &&
                    atual &&
                    indice !== undefined &&
                    !!recurso(atual) && (
                      <button
                        className="wide"
                        disabled={ctrl.bloqueado}
                        onClick={() => {
                          abrir(undefined);
                          ctrl.lancar({ tipo: "uso", indice });
                        }}
                      >
                        Rolar {nomeRecurso(atual).toLowerCase()} d
                        {recurso(atual)}
                      </button>
                    )}
                  {atual && municao(atual) > 0 && municao(atual) < 12 && (
                    <button
                      className="wide"
                      disabled={
                        !!impedimento(f, resto, {
                          ...atual,
                          espacos: atual.espacos + 1,
                        })
                      }
                      onClick={() => {
                        const nome = "Munição 1d" + (municao(atual) + 2);
                        salvar(
                          itens.map((x, i) =>
                            i === indice
                              ? {
                                  ...x,
                                  nome,
                                  modelo: nome,
                                  espacos: municao(atual) / 2,
                                }
                              : x,
                          ),
                        );
                      }}
                    >
                      Repor um degrau de munição
                    </button>
                  )}
                  {m.tipo === "arma" && atual && atual.local !== "equipado" && (
                    <button
                      disabled={
                        !!impedimento(f, resto, {
                          ...item,
                          local: "equipado",
                        }) ||
                        (armaCurta(item) && !recurso(item))
                      }
                      className="wide"
                      onClick={() =>
                        salvar(
                          itens.map((x, i) =>
                            i === indice ? { ...item, local: "equipado" } : x,
                          ),
                        )
                      }
                    >
                      Equipar arma
                    </button>
                  )}
                  {!bolsa && (
                    <label>
                      Local
                      <select
                        value={local}
                        onChange={(e) => mover(e.target.value as Local)}
                      >
                        {m.tipo && (
                          <option value="equipado">Equipamento</option>
                        )}
                        <option value="bolso">Bolsos</option>
                        {!!cap && <option value="mochila">Mochila</option>}
                      </select>
                    </label>
                  )}
                  {editavel ? (
                    <Contador
                      nome={
                        bolsa
                          ? "Capacidade da mochila"
                          : "Espaços ao guardar · definidos pela mesa"
                      }
                      set={num}
                      n={n}
                      max={Math.max(8, n)}
                      min={1}
                    />
                  ) : (
                    <p>Espaços ao guardar · {m.custo}</p>
                  )}
                  {erro && <p role="alert">{erro}</p>}
                  <button
                    className="wide primary"
                    disabled={!!erro || !item.nome}
                    onClick={() =>
                      salvar(
                        atual
                          ? itens.map((v, i) => (i === indice ? item : v))
                          : [...itens, item],
                      )
                    }
                  >
                    {atual ? "Salvar item" : "Adicionar ao inventário"}
                  </button>
                  {atual && (
                    <>
                      <Segurar
                        contexto={f}
                        className="wide"
                        disabled={!!bolsa && !!dentro}
                        executar={() => salvar(resto)}
                      >
                        <Trash2 />
                        Remover item
                      </Segurar>
                      {bolsa && !!dentro && (
                        <small>Esvazie a mochila para removê-la.</small>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </Janela>
      )}
    </div>
  );
}
