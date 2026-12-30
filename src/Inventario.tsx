import { conteudo } from "./regras/conteudo";
import { AtaqueDoItem } from "./Ataques";
import { Insignia } from "./Insignia";
import { Busca } from "./Busca";
import { tem, chaveIntervalo } from "./regras/vantagens";
import { motion } from "motion/react";
import { useAjustes } from "./Ajustes";
import { expandir } from "./Movimento";
import {
  recurso,
  regraArma,
  nomeRecurso,
  armaCurta,
  degraus,
  municao,
} from "./regras/combate";
import { Publico, type Controle } from "./Rolagens";
import { ConfirmarAcao } from "./ConfirmarAcao";
import { useState } from "react";
import { Plus, Trash2, ChevronLeft } from "./Icones";
import { Janela, Campo, Contador, normal, type Editor } from "./ui";
import {
  inventario,
  catalogo,
  categorias,
  categoria,
  custo,
  escolherBolso,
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
  interludio = false,
}: Editor & {
  leitura?: boolean;
  interludio?: boolean;
  ctrl?: Controle;
}) {
  const { suave } = useAjustes();
  const itens = inventario(f),
    cap = capacidade(itens);
  const versao = conteudo(itens);
  const [esperada, esperar] = useState(versao);
  const [selecao, abrir] = useState<number>();
  // Uma alteração de outra pessoa pode mudar o item que ocupa o mesmo índice.
  if (selecao !== undefined && esperada !== versao) abrir(undefined);
  const indice = esperada === versao ? selecao : undefined;
  function atualizarArma(p: Partial<typeof f>) {
    esperar(conteudo(inventario({ ...f, ...p })));
    alterar(p);
  }
  const [novo, escolher] = useState<Modelo>(),
    [q, buscar] = useState(""),
    [nome, set] = useState(""),
    [n, num] = useState(1),
    [local, mover] = useState<Local>("bolso");
  const [grupo, filtrar] = useState("");
  const opcoes = catalogo.filter((x) => !cap || x.tipo !== "mochila");
  const lista = opcoes.filter(
    (x) =>
      (!grupo || grupo === categoria(x)) &&
      normal(x.nome + " " + categoria(x)).includes(normal(q.trim())),
  );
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
    esperar(versao);
    abrir(i);
    definirUso(x?.dadoUso ?? 0);
    escolher(undefined);
    buscar("");
    filtrar("");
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
                layoutId={suave ? conteudo([f.id, i, x.nome]) : undefined}
                transition={expandir}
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
                {l !== "equipado" && (
                  <small>
                    {custo(x)} esp.
                    {x.emergencia && custo(x) === 0 ? " · Livre" : ""}
                  </small>
                )}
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
      {tem(f, "Bolso de Emergência") && (
        <Bolso
          key={chaveIntervalo(f) + conteudo(itens)}
          {...{ f, alterar }}
          pode={
            interludio && !leitura && !f.bolsos?.includes(chaveIntervalo(f))
          }
        />
      )}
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
              <div className="filtro-acervo">
                <Busca
                  nome="Buscar item"
                  dica="Buscar item"
                  valor={q}
                  mudar={buscar}
                />
                <label>
                  Categoria
                  <select
                    aria-label="Categoria"
                    value={grupo}
                    onChange={(e) => filtrar(e.target.value)}
                  >
                    <option value="">Todas ({opcoes.length})</option>
                    {categorias.map((g) => {
                      const n = opcoes.filter((x) => categoria(x) === g).length;
                      return (
                        n > 0 && (
                          <option value={g} key={g}>
                            {g} ({n})
                          </option>
                        )
                      );
                    })}
                  </select>
                </label>
              </div>
              <div className="catalogo" key={grupo + ":" + q}>
                {!lista.length && (
                  <p role="status">
                    Nenhum item encontrado.{" "}
                    <button
                      onClick={() => {
                        buscar("");
                        filtrar("");
                      }}
                    >
                      Limpar filtros
                    </button>
                  </p>
                )}
                {lista.map((x) => (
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
                        {categoria(x)}
                        {x.custo ? " · " + x.custo + " esp." : ""}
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
              {ctrl &&
              !leitura &&
              m.tipo === "arma" &&
              atual?.local === "equipado" ? (
                <AtaqueDoItem
                  {...{ f, ctrl, indice }}
                  alterar={atualizarArma}
                  fechar={() => abrir(undefined)}
                />
              ) : (
                <>
                  <p>
                    {m.info} {m.corpo && "Corpo mínimo d" + m.corpo + "."}
                  </p>
                  {m.tipo === "arma" && (
                    <details>
                      <summary>Regra da arma</summary>
                      <p>{regraArma[m.nome]}</p>
                    </details>
                  )}
                </>
              )}
              {atual?.resistiuQuebra && (
                <p>Até Quebrar já protegeu esta arma.</p>
              )}
              {atual && m.nome === "Kit de Medicina" && (
                <div className="row">
                  <b>{atual.usos ?? 3}/3 usos</b>
                  {!leitura && (
                    <button
                      disabled={atual.usos === 0}
                      onClick={() =>
                        salvar(
                          itens.map((v, i) =>
                            i === indice
                              ? { ...v, usos: (v.usos ?? 3) - 1 }
                              : v,
                          ),
                        )
                      }
                    >
                      Gastar um uso
                    </button>
                  )}
                </div>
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
                    !(m.tipo === "arma" && atual.local === "equipado") &&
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
                      className="wide primary"
                      onClick={() => {
                        const lista = itens.map((x, i) =>
                          i === indice
                            ? { ...item, local: "equipado" as const }
                            : x,
                        );
                        if (!ctrl) {
                          salvar(lista);
                          return;
                        }
                        mover("equipado");
                        atualizarArma({ itens: lista, mochila: 0 });
                      }}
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
                  {atual ? (
                    <>
                      <ConfirmarAcao
                        icone={<m.Icon />}
                        antes={
                          <button
                            className="wide primary"
                            disabled={!!erro || !item.nome}
                            onClick={() =>
                              salvar(
                                itens.map((v, i) => (i === indice ? item : v)),
                              )
                            }
                          >
                            Salvar item
                          </button>
                        }

                        titulo={"Remover " + atual.nome + "?"}
                        contexto={f}
                        className="wide"
                        disabled={!!bolsa && !!dentro}
                        executar={() => salvar(resto)}
                      >
                        <Trash2 />
                        Remover item
                      </ConfirmarAcao>
                      {bolsa && !!dentro && (
                        <small>Esvazie a mochila para removê-la.</small>
                      )}
                    </>
                  ) : (
                    <button
                      className="wide primary"
                      disabled={!!erro || !item.nome}
                      onClick={() => salvar([...itens, item])}
                    >
                      Adicionar ao inventário
                    </button>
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
function Bolso({ f, alterar, pode }: Editor & { pode: boolean }) {
  const [indices, marcar] = useState<number[]>([]);
  const itens = inventario(f);
  let escolha: Partial<typeof f> | undefined,
    erro = "";
  if (indices.length === 2)
    try {
      escolha = escolherBolso(f, indices, pode);
    } catch (e) {
      erro = (e as Error).message;
    }
  return (
    <div className="efeito">
      <strong>
        <Insignia nome="Bolso de Emergência" /> Bolso de Emergência
      </strong>
      <small>
        {pode
          ? "Escolha dois itens diferentes de 1 espaço nos bolsos."
          : "A escolha fica disponível no próximo Interlúdio."}
      </small>
      {pode && (
        <>
          {itens.map(
            (x, i) =>
              x.local === "bolso" &&
              x.espacos === 1 && (
                <button
                  key={i}
                  aria-pressed={indices.includes(i)}
                  disabled={indices.length === 2 && !indices.includes(i)}
                  onClick={() =>
                    marcar(
                      indices.includes(i)
                        ? indices.filter((j) => j !== i)
                        : [...indices, i],
                    )
                  }
                >
                  {x.nome}
                </button>
              ),
          )}
          {erro && <small role="alert">{erro}</small>}
          <button
            className="primary"
            disabled={!escolha}
            onClick={() => escolha && alterar(escolha)}
          >
            Confirmar · {indices.length}/2
          </button>
        </>
      )}
    </div>
  );
}
