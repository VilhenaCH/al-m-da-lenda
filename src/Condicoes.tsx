import { Ajuda } from "./Regras";
import { MarcaCondicao } from "./MarcaCondicao";
import { Insignia } from "./Insignia";
import { useState } from "react";
import { Busca } from "./Busca";
import { Janela, normal, type Editor } from "./ui";
import { Presenca, Expansao } from "./Movimento";
import { atributos, type Atributo } from "./regras/catalogo";
import {
  ativas,
  grauCondicao,
  pesos,
  aplicar,
  condicoes,
  derivadas,
  deslocamento,
  encerrar,
  marcasParanormais,
  type Condicao,
} from "./regras/condicoes";
import { ChevronRight, Check, Estado } from "./Icones";
import { type Controle, Publico } from "./Rolagens";

export function Condicoes({
  f,
  alterar,
  leitura = false,
  ctrl,
  verPavor = true,
  mestre = false,
  consultarTrauma,
}: Editor & {
  leitura?: boolean;
  ctrl?: Controle;
  verPavor?: boolean;
  mestre?: boolean;
  consultarTrauma?: (el: HTMLButtonElement) => void;
}) {
  const [aberta, abrir] = useState(false),
    [nome, ver] = useState<Condicao>(),
    [a, mudar] = useState<Atributo | "">(""),
    [q, buscar] = useState("");
  const [cansaco, esgotar] = useState(false);
  const lista = ativas(f)
    .filter((n) => n !== "Apavorado" || verPavor)
    .sort((a, b) => Number(b === "Trauma") - Number(a === "Trauma"));
  const chips = lista.filter((n) => n !== "Trauma" || !!consultarTrauma);
  const atual = condicoes.find((x) => x.nome === nome);
  function selecionar(n?: Condicao) {
    ver(n);
    esgotar(false);
    mudar(
      n === "Exausto"
        ? (f.exausto ?? "")
        : n === "Ferimento temporário"
          ? (f.ferimento ?? "")
          : "",
    );
  }
  function fechar() {
    abrir(false);
    selecionar();
    buscar("");
  }
  const rolar = ctrl?.dona && ctrl;
  const filtradas = condicoes
    .filter((x) => normal(x.nome + " " + x.grupo).includes(normal(q.trim())))
    .sort(
      (a, b) =>
        (lista.includes(b.nome) ? (b.nome === "Trauma" ? 2 : 1) : 0) -
        (lista.includes(a.nome) ? (a.nome === "Trauma" ? 2 : 1) : 0),
    );
  return (
    <section className="condicoes">
      <button
        className="wide abrir-condicoes"
        onClick={() => {
          abrir(true);
          selecionar(lista[0]);
        }}
      >
        <Estado /> Condições {lista.length > 0 && "· " + lista.length}
        <ChevronRight />
      </button>
      {chips.length > 0 && (
        <div className="estados-presentes">
          {chips.map((n) => (
            <button
              type="button"
              key={n}
              aria-label={"Consultar " + n}
              title={n}
              onClick={(e) => {
                if (n === "Trauma" && consultarTrauma)
                  return consultarTrauma(e.currentTarget);
                selecionar(n);
                abrir(true);
              }}
            >
              <MarcaCondicao nome={n} />
              <span>{n}</span>
            </button>
          ))}
        </div>
      )}
      {aberta && (
        <Janela titulo="Condições" fechar={fechar}>
          <div className="escolher-regra">
            <small>
              Deslocamento · {deslocamento(f).toLocaleString("pt-BR")} m por
              movimento
            </small>
            <Presenca>
              {atual && (
                <Expansao key="estado">
                  <div className="efeito">
                    <div className="row">
                      <strong className="nome-condicao">
                        <MarcaCondicao nome={atual.nome} />
                        {atual.nome}
                      </strong>
                      <small>{grauCondicao(pesos[atual.nome])}</small>
                    </div>
                    <small>{atual.inicio}</small>
                    <p>{atual.texto}</p>
                    {derivadas.includes(atual.nome) ? (
                      <small>
                        {atual.nome === "Trauma"
                          ? "Enquanto houver um trauma ativo na ficha, esta condição continua. Superá-lo vale só nesta cena."
                          : "Este estado acompanha a ficha automaticamente."}
                      </small>
                    ) : (
                      !leitura && (
                        <>
                          {["Exausto", "Ferimento temporário"].includes(
                            atual.nome,
                          ) && (
                            <label>
                              Atributo afetado
                              <select
                                value={a}
                                onChange={(e) =>
                                  mudar(e.target.value as Atributo)
                                }
                              >
                                <option value="">
                                  {nome === "Exausto"
                                    ? "Escolha o atributo"
                                    : "Limitação específica"}
                                </option>
                                {atributos.map((x) => (
                                  <option key={x}>{x}</option>
                                ))}
                              </select>
                            </label>
                          )}
                          {nome === "Inconsciente" && !lista.includes(nome) && (
                            <label className="contexto-estado">
                              <input
                                type="checkbox"
                                checked={cansaco}
                                onChange={(e) => esgotar(e.target.checked)}
                              />
                              Por cansaço · encerra ao fim da cena
                            </label>
                          )}
                          {nome === "Inconsciente" &&
                            !cansaco &&
                            !!f.pv &&
                            !lista.includes(nome) && (
                              <small>
                                {mestre
                                  ? "O estado fica ativo até ser encerrado manualmente."
                                  : "Inconsciência por queda exige 0 PV."}
                              </small>
                            )}
                          {lista.includes(atual.nome) ? (
                            <button
                              onClick={() => {
                                alterar(encerrar(f, atual.nome));
                                fechar();
                              }}
                            >
                              Encerrar condição
                            </button>
                          ) : (
                            <button
                              className="primary"
                              disabled={
                                (nome === "Exausto" && !a) ||
                                (!mestre &&
                                  nome === "Inconsciente" &&
                                  !cansaco &&
                                  !!f.pv)
                              }
                              onClick={() => {
                                const patch = aplicar(
                                  f,
                                  atual.nome,
                                  a || undefined,
                                  cansaco,
                                );
                                if (
                                  mestre &&
                                  nome === "Inconsciente" &&
                                  !cansaco &&
                                  f.pv
                                )
                                  patch.inconscienteManual = true;
                                alterar(patch);
                                fechar();
                              }}
                            >
                              {mestre &&
                              nome === "Inconsciente" &&
                              !cansaco &&
                              !!f.pv
                                ? "Forçar inconsciência"
                                : "Aplicar condição"}
                            </button>
                          )}
                        </>
                      )
                    )}
                  </div>
                </Expansao>
              )}
            </Presenca>
            <Busca
              nome="Buscar condição"
              dica="Condição ou grupo"
              valor={q}
              mudar={(v) => {
                buscar(v);
                selecionar();
              }}
            />
            <div className="lista-regras">
              {filtradas.map((x) => (
                <button
                  key={x.nome}
                  aria-pressed={x.nome === nome}
                  onClick={() => selecionar(x.nome)}
                >
                  <MarcaCondicao nome={x.nome} />
                  <span style={{ flex: 1 }}>
                    {x.nome}
                    <small>{x.grupo}</small>
                  </span>
                  {lista.includes(x.nome) ? (
                    <Check aria-label="Ativa" />
                  ) : (
                    <ChevronRight />
                  )}
                </button>
              ))}
              {!filtradas.length && <p>Nenhuma condição encontrada.</p>}
            </div>
            <Ajuda assunto="Vantagens e condições" />
          </div>
        </Janela>
      )}
      {rolar && <AcoesEstado {...{ f, alterar, ctrl: rolar }} />}
    </section>
  );
}
function AcoesEstado({ f, alterar, ctrl }: Editor & { ctrl: Controle }) {
  const lista = ativas(f);
  const [rodada, definir] = useState(1);
  const dt = rodada === 1 ? 7 : 3 + rodada * 3;
  if (
    f.pv &&
    !lista.some((n) =>
      [
        "Morrendo",
        "Em chamas",
        "Confuso",
        "Sangrando",
        "Envenenado",
        "Paralisado",
      ].includes(n),
    )
  )
    return null;
  return (
    <details className="defesa">
      <summary>Resolver efeitos</summary>
      <Publico ctrl={ctrl} titulo="Visibilidade dos efeitos" />
      {!f.pv && !lista.includes("Morrendo") && (
        <button
          onClick={() =>
            ctrl.lancar({ tipo: "estado", nome: "Gravidade", d: 20 })
          }
        >
          Gravidade · d20
        </button>
      )}
      {lista.includes("Morrendo") && (
        <>
          <label>
            Rodada após a queda
            <input
              type="number"
              min="1"
              max="99"
              value={rodada}
              onChange={(e) =>
                definir(Math.max(1, Math.min(99, Math.trunc(+e.target.value))))
              }
            />
          </label>
          <button
            onClick={() =>
              ctrl.lancar({
                tipo: "teste",
                config: {
                  atributo: "Garra",
                  habilidade: "Sobrevivência",
                  dt,
                  social: false,
                  itens: [],
                  bonus: 0,
                  bazinga: "",
                },
              })
            }
          >
            Morrendo · DT {dt}
          </button>
        </>
      )}
      {(["Sangrando", "Envenenado"] as const).map(
        (n) =>
          lista.includes(n) && (
            <button
              key={n}
              disabled={!f.pv}
              onClick={() => alterar({ pv: Math.max(f.pv - 1, 0) })}
            >
              {n} · perder 1 PV
            </button>
          ),
      )}
      {(["Confuso", "Em chamas", "Envenenado"] as const).map(
        (n) =>
          lista.includes(n) &&
          ([4, 6] as const).map(
            (d) =>
              (d === 6 || n === "Envenenado") && (
                <button
                  key={n + d}
                  onClick={() => ctrl.lancar({ tipo: "estado", nome: n, d })}
                >
                  {n} · d{d}
                </button>
              ),
          ),
      )}
      {lista.includes("Paralisado") && (
        <button
          onClick={() =>
            ctrl.lancar({
              tipo: "teste",
              config: {
                atributo: "Garra",
                habilidade: "Sangue-frio",
                dt: 9,
                social: false,
                itens: [],
                bonus: 0,
                bazinga: "",
              },
            })
          }
        >
          Resistir à paralisia · DT 9
        </button>
      )}
      <small>Confirme efeitos e danos com a mesa após a rolagem.</small>
    </details>
  );
}
export function MarcasParanormais() {
  return (
    <details className="defesa">
      <summary>Marcas paranormais</summary>
      {marcasParanormais.map((m) => (
        <p key={m.nome}>
          <b className="nome-condicao">
            <MarcaCondicao nome={m.nome} />
            {m.nome}
          </b>{" "}
          <br />
          {m.texto}
        </p>
      ))}
    </details>
  );
}
export function AjudaTrauma({
  ajuda,
  mudar,
}: {
  ajuda: boolean;
  mudar: (v: boolean) => void;
}) {
  return (
    <label className="contexto-estado">
      <input
        type="checkbox"
        checked={ajuda}
        onChange={(e) => mudar(e.target.checked)}
      />{" "}
      <Insignia nome="Segura Minha Mão" />
      Segura Minha Mão · +2 com a reação de um aliado adjacente
    </label>
  );
}
