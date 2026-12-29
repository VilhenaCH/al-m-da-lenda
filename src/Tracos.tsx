import { Insignia } from "./Insignia";
import { AjudaTrauma } from "./Condicoes";
import { Presenca } from "./Movimento";
import { Etiqueta } from "./Etiqueta";
import { alterarUsos } from "./regras/cena";
import { useState } from "react";
import { Plus, Minus, Dices, Flame, Eye, ChevronRight } from "./Icones";
import { ConfirmarAcao } from "./ConfirmarAcao";
import { Janela, type Editor } from "./ui";
import { Catalogo, Graus } from "./EscolhaTracos";
import { Publico, type Controle } from "./Rolagens";
import type { Ficha } from "./regras/ficha";
import type { Pedido } from "./regras/jogada";
import {
  ativar,
  avancarPavor,
  aumentos,
  dadoTraco,
  grau,
  marcas,
  novaCena,
  perder,
  tracos,
  traumas,
  usados,
  chave,
} from "./regras/identidade";

type Alvo =
  | "pavor"
  | "graus"
  | "novo"
  | "trauma"
  | { tipo: "traco" | "marca" | "perdido"; i: number; nome: string };

export function Tracos({
  f,
  alterar,
  leitura,
  ctrl,
}: Editor & { leitura: boolean; ctrl?: Controle }) {
  const [ajuda, ajudar] = useState(false);
  const [alvo, abrir] = useState<Alvo>(),
    [dt, definir] = useState(9);
  const [troca, trocar] = useState(""),
    [graus, ajustar] = useState<number[]>([]);
  const ts = marcas(f),
    perdidos = f.perdidos ?? [],
    pode = !leitura;
  const detalhe = typeof alvo === "object" ? alvo : undefined;
  const i = detalhe?.i ?? -1,
    nome = detalhe?.nome ?? "";
  const m = ts[i],
    superado = f.superados?.includes(i);
  const info = tracos.find((t) => chave(t.nome) === chave(nome));
  const velha = !f.grausDefinidos;
  const atual =
    detalhe?.tipo === "marca"
      ? m?.nome
      : detalhe?.tipo === "perdido"
        ? perdidos[i]
        : f.tracos[i];
  const disponivel = usados(f, i) < grau(f, i);
  function fechar() {
    ajudar(false);
    abrir(undefined);
    trocar("");
  }
  function salvar(p: Partial<Ficha>, resolver = false) {
    if (!pode) return;
    alterar({
      ...p,
      ...(resolver ? { consequencia: (f.consequencia ?? 0) + 1 } : {}),
    });
    fechar();
  }
  function rolar(p: Pedido) {
    if (ctrl?.lancar(p)) fechar();
  }
  function aplicar() {
    salvar(avancarPavor(f), true);
  }
  const publico = ctrl?.dona ? <Publico ctrl={ctrl} /> : null;
  const titulo =
    detalhe?.tipo === "marca"
      ? "Trauma"
      : detalhe?.tipo === "perdido"
        ? "Traço perdido"
        : "Traço ativo";
  const risco = (
    <div className="acoes-marca">
      <p>
        Risco de perda e perigo iminente usam Garra + Sangue-frio. A mesa decide
        as consequências após ajustar PA.
      </p>
      <label>
        DT do mestre
        <input
          type="number"
          min={1}
          value={dt || ""}
          onChange={(e) => definir(Number(e.target.value))}
        />
      </label>
      <button
        disabled={ctrl?.bloqueado || !Number.isSafeInteger(dt) || dt < 1}
        onClick={() => rolar({ tipo: "perigo", dt })}
      >
        <Dices />
        Perigo iminente
      </button>
      <button
        disabled={ctrl?.bloqueado || !Number.isSafeInteger(dt) || dt < 1}
        onClick={() => rolar({ tipo: "resistencia", dt })}
      >
        <Dices />
        Resistir à perda de traço
      </button>
      <small>
        Falhou no perigo? Aplique Pavor. Se falhou ao resistir à perda, abra o
        traço em risco e escolha o trauma.
      </small>
      <button onClick={aplicar}>
        Aplicar Pavor · d{avancarPavor(f).pavor}
      </button>
      {!!f.pavor && (
        <button onClick={() => salvar({ pavor: 0 }, true)}>
          Encerrar Pavor
        </button>
      )}
    </div>
  );
  return (
    <fieldset className="tracos identidade-jogo registro">
      <div className="linha-marca">
        <strong>Traços · {f.tracos.length}/6</strong>
        {ctrl && pode && (
          <button onClick={() => salvar(novaCena(f))}>Nova cena</button>
        )}
      </div>
      {pode && velha && !!f.tracos.length && (
        <button
          onClick={() => {
            ajustar(f.tracos.map((_, k) => grau(f, k)));
            abrir("graus");
          }}
        >
          Distribuir aumentos iniciais
        </button>
      )}
      <div className={ctrl ? "tags-tracos" : "controle-tracos"}>
        <Presenca ativa={!!ctrl}>
          {f.tracos.map((t, k) => {
            const g = grau(f, k),
              u = usados(f, k);
            if (ctrl)
              return (
                <Etiqueta
                  key={t}
                  f={f}
                  i={k}
                  abrir={() => abrir({ tipo: "traco", nome: t, i: k })}
                />
              );
            return (
              <div key={k} className="grupo-traco">
                <button
                  className="uso-traco"
                  aria-label={
                    t +
                    " Ativo · Grau " +
                    g +
                    " · " +
                    (g - u) +
                    " de " +
                    g +
                    " usos restantes"
                  }
                  onClick={() => abrir({ tipo: "traco", nome: t, i: k })}
                >
                  <Insignia nome={t} grau={g} saldo={g - u} />
                  <span>{t}</span>
                </button>
                {!ctrl && pode && (
                  <>
                    <button
                      aria-label={"Gastar uso de " + t}
                      disabled={u >= g}
                      onClick={() => salvar(alterarUsos(f, k, 1))}
                    >
                      <Minus />
                    </button>
                    <button
                      aria-label={"Devolver uso de " + t}
                      disabled={u === 0}
                      onClick={() => salvar(alterarUsos(f, k, -1))}
                    >
                      <Plus />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </Presenca>
        {perdidos.map((t, k) => (
          <button
            key={k}
            className="uso-traco"
            aria-label={t + " Perdido"}
            onClick={() => abrir({ tipo: "perdido", nome: t, i: k })}
          >
            <Insignia nome={t} grau={1} saldo={0} />
            <s>{t}</s>
            <small>Perdido</small>
          </button>
        ))}
      </div>
      {pode && f.tracos.length < 6 && (
        <button onClick={() => abrir("novo")}>
          <Plus />
          Adicionar traço
        </button>
      )}
      <div className="linha-marca">
        <strong>Traumas · {ts.length}/4</strong>
        {pode && ts.length < 4 && (
          <button aria-label="Adicionar trauma" onClick={() => abrir("trauma")}>
            <Plus />
          </button>
        )}
      </div>
      <div>
        {ts.map(({ nome, perdida }, k) => {
          const status = perdida
            ? "Perdido"
            : f.superados?.includes(k)
              ? "Superado na cena"
              : "Ativo";
          return (
            <button
              key={k}
              className="uso-traco"
              aria-label={nome + " " + status}
              onClick={() => abrir({ tipo: "marca", i: k, nome })}
            >
              <span>{nome}</span>
              <small>{status}</small>
            </button>
          );
        })}
      </div>
      {ts.length >= 4 && (
        <strong role="status" className="alerta-pavor">
          Colapso · {ts.length} traumas acumulados. Consulte o mestre.
        </strong>
      )}
      {ctrl && (
        <button
          className={f.pavor ? "alerta-pavor" : ""}
          onClick={() => abrir("pavor")}
        >
          <Eye />
          {f.pavor ? "Apavorado · d" + f.pavor : "Perigo e Pavor"}
          <ChevronRight />
        </button>
      )}

      {(alvo === "novo" || alvo === "trauma") && pode && (
        <Catalogo
          trauma={alvo === "trauma"}
          ocupados={
            alvo === "novo" ? [...f.tracos, ...perdidos] : ts.map((m) => m.nome)
          }
          fechar={fechar}
          escolher={(t) => {
            if (alvo === "novo" && f.tracos.length < 6)
              salvar({
                tracos: [...f.tracos, t],
                graus: [...f.tracos.map((_, j) => grau(f, j)), 1],
              });
            else if (
              alvo === "trauma" &&
              ts.length < 4 &&
              !ts.some((m) => chave(m.nome) === chave(t))
            )
              salvar(
                { marcas: [...ts, { nome: t, perdida: false }], traumas: "" },
                true,
              );
          }}
        />
      )}
      {alvo === "graus" && pode && velha && (
        <Janela titulo="Aumentos iniciais" fechar={fechar}>
          <div className="identidade-jogo">
            <Graus f={{ ...f, graus }} alterar={(p) => ajustar(p.graus!)} />
            <button
              disabled={aumentos({ ...f, graus }) !== 2}
              onClick={() => salvar({ graus, grausDefinidos: true })}
            >
              Confirmar graus
            </button>
          </div>
        </Janela>
      )}
      {alvo === "pavor" && (
        <Janela titulo="Perigo e Pavor" fechar={fechar}>
          <div className="identidade-jogo acoes-marca">
            <p>
              Um Pavor começa em d6 e sobe a cada novo efeito, até d20. Anula
              sequências abaixo dele após explosões. Se sair 1, o Pavor acaba.
            </p>
            {publico}
            {pode && risco}
          </div>
        </Janela>
      )}

      {detalhe && atual === nome && troca === "?" && pode && (
        <Catalogo
          trauma
          ocupados={ts.map((t) => t.nome)}
          fechar={() => trocar("")}
          escolher={trocar}
        />
      )}
      {detalhe && atual === nome && troca !== "?" && (
        <Janela
          titulo={ctrl ? titulo : f.nome + " · " + titulo}
          fechar={fechar}
        >
          <div className="identidade-jogo acoes-marca">
            <strong>{nome}</strong>
            {detalhe.tipo === "marca" ? (
              <>
                <p>{traumas.find((t) => t.nome === nome)?.texto}</p>
                {superado && (
                  <small>Interferência superada até a próxima cena.</small>
                )}
                {pode && (
                  <>
                    {!m.perdida && !superado && (
                      <>
                        {ctrl && (
                          <>
                            <p>
                              A manifestação aplica Pavor sem teste. A mesa
                              decide o ganho de PA.
                            </p>
                            <button onClick={aplicar}>
                              Manifestar trauma · d{avancarPavor(f).pavor}
                            </button>
                            <p>
                              Gaste uma ação principal para superar a
                              interferência nesta cena. Role somente Garra, sem
                              Pavor.
                            </p>
                            <AjudaTrauma ajuda={ajuda} mudar={ajudar} />
                            {publico}
                            <button
                              disabled={ctrl?.bloqueado}
                              onClick={() =>
                                rolar({
                                  tipo: "superar",
                                  nome,
                                  indice: i,
                                  ...(ajuda ? { ajuda } : {}),
                                })
                              }
                            >
                              <Dices />
                              Superar · Garra DT 9
                            </button>
                          </>
                        )}
                        <button
                          onClick={() =>
                            salvar(
                              { superados: [...(f.superados ?? []), i] },
                              true,
                            )
                          }
                        >
                          Registrar superação manual
                        </button>
                      </>
                    )}
                    <small>
                      Traumas perdidos permanecem na contagem acumulada.
                    </small>
                    <ConfirmarAcao
                      titulo={"Marcar " + nome + " como perdido?"}
                      confirmacao="Confirmar perda"
                      direto={m.perdida}
                      disabled={
                        m.perdida &&
                        ts.some(
                          (t) => !t.perdida && chave(t.nome) === chave(m.nome),
                        )
                      }
                      contexto={f}
                      executar={() =>
                        salvar(
                          {
                            marcas: ts.map((t, j) =>
                              j === i ? { ...t, perdida: !t.perdida } : t,
                            ),
                            traumas: "",
                          },
                          true,
                        )
                      }
                    >
                      {m.perdida ? "Marcar como ativo" : "Marcar como perdido"}
                    </ConfirmarAcao>
                  </>
                )}
              </>
            ) : (
              <>
                {info && (
                  <>
                    <small>
                      {info.proposta ? "Habilidade proposta" : "Confirmado"}
                    </small>
                    <div className="arte-escolha">
                      <Insignia
                        nome={nome}
                        grau={detalhe.tipo === "perdido" ? 1 : grau(f, i)}
                        saldo={
                          detalhe.tipo === "perdido"
                            ? 0
                            : grau(f, i) - usados(f, i)
                        }
                      />
                      <p>{info.texto}</p>
                    </div>
                  </>
                )}
                {detalhe.tipo === "perdido" ? (
                  !ctrl && pode && f.tracos.length < 6 ? (
                    <ConfirmarAcao
                      titulo={"Restaurar " + nome + " no grau 1?"}
                      confirmacao="Confirmar restauração"
                      contexto={f}
                      executar={() =>
                        salvar(
                          {
                            perdidos: perdidos.filter((_, j) => j !== i),
                            tracos: [...f.tracos, nome],
                            graus: [...f.tracos.map((_, j) => grau(f, j)), 1],
                            usosTracos: [
                              ...f.tracos.map((_, j) => usados(f, j)),
                              0,
                            ],
                          },
                          true,
                        )
                      }
                    >
                      Forçar restauração
                    </ConfirmarAcao>
                  ) : (
                    <p>A perda deste traço é permanente.</p>
                  )
                ) : (
                  <>
                    <strong>
                      Grau {grau(f, i)} · {grau(f, i) - usados(f, i)}/
                      {grau(f, i)} usos restantes
                    </strong>
                    {pode && (
                      <>
                        {ctrl && (
                          <>
                            {publico}
                            <small>
                              Com o aval do mestre, role o dado à parte ou
                              registre a ativação. A mesa aplica o efeito.
                            </small>
                            <button
                              disabled={!disponivel || ctrl?.bloqueado}
                              onClick={() =>
                                rolar({ tipo: "traco", indice: i, nome })
                              }
                            >
                              <Dices />
                              Rolar traço · d{dadoTraco(f, i)}
                            </button>
                            <button
                              disabled={!disponivel}
                              onClick={() => salvar(ativar(f, i, nome))}
                            >
                              Registrar uso sem rolar
                            </button>
                          </>
                        )}
                        {!ctrl && grau(f, i) > 1 && (
                          <ConfirmarAcao
                            contexto={f}
                            titulo={
                              "Reduzir " +
                              nome +
                              " ao grau " +
                              (grau(f, i) - 1) +
                              "?"
                            }
                            confirmacao="Confirmar redução"
                            executar={() =>
                              salvar({
                                graus: f.tracos.map(
                                  (_, k) => grau(f, k) - Number(i === k),
                                ),
                                usosTracos: f.tracos.map((_, k) =>
                                  k === i
                                    ? Math.min(usados(f, k), grau(f, k) - 1)
                                    : usados(f, k),
                                ),
                              })
                            }
                          >
                            Reduzir grau
                          </ConfirmarAcao>
                        )}
                        {(!velha || !ctrl) && grau(f, i) < 3 && (
                          <details>
                            <summary>Aumento de grau</summary>
                            <p>Somente por decisão do mestre.</p>
                            <button
                              onClick={() =>
                                salvar({
                                  graus: f.tracos.map(
                                    (_, j) => grau(f, j) + Number(i === j),
                                  ),
                                })
                              }
                            >
                              Confirmar grau {grau(f, i) + 1}
                            </button>
                          </details>
                        )}
                        <hr />
                        <strong>Perda permanente</strong>
                        {f.origem === "Teórico da Conspiração" && (
                          <button
                            disabled={f.adv < 2}
                            onClick={() => salvar({ adv: f.adv - 2 }, true)}
                          >
                            <Flame />
                            Eu já sabia! · 2 PA
                          </button>
                        )}
                        <small>
                          Em falha traumática, escolha o trauma antes de
                          confirmar. Outras perdas podem ser registradas sem
                          trauma.
                        </small>
                        {ts.length < 4 && (
                          <button onClick={() => trocar("?")}>
                            {troca || "Escolher trauma"}
                          </button>
                        )}
                        <ConfirmarAcao
                          titulo={
                            "Perder " +
                            nome +
                            " permanentemente" +
                            (troca ? " e adquirir " + troca : "") +
                            "?"
                          }
                          confirmacao="Confirmar perda"
                          contexto={f}
                          executar={() => salvar(perder(f, i, troca), true)}
                        >
                          Perder traço
                          {troca ? " e trauma" : " sem trauma"}
                        </ConfirmarAcao>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </Janela>
      )}
    </fieldset>
  );
}
