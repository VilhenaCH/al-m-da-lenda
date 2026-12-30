import { useState, useEffect, useRef, type ReactNode } from "react";
import { Coracao } from "./Pontos";
import { Foto } from "./Fotos";
import { motion, AnimatePresence } from "motion/react";
import { useAjustes } from "./Ajustes";
import { Janela } from "./ui";
import { circulos } from "./CartaoCampanha";
import { Selo, selos } from "./SeloAmeaca";
import { ConfirmarAcao } from "./ConfirmarAcao";
import {
  Pencil,
  Eye,
  LockKeyhole,
  Swords,
  ArrowRight,
  Ellipsis,
  Shield,
} from "./Icones";
import { escala } from "./regras/ficha";
import {
  sugestao,
  segredos,
  tiposPoder,
  faixas,
  acionar,
  type Carta,
  type Revelada,
  type Acionamento,
} from "./regras/ameaca";
import "./ameaca.css";

export type Controles = {
  privada: Carta;
  nova: boolean;
  cena: number;
  ocupada: boolean;
  salvar: (c: Carta) => Promise<boolean>;
  excluir: () => void;
  rolar: (resistencia: boolean) => void;
  mensagem: string;
  compartilhar?: (verso: boolean) => ReactNode;
};
export function CartaAmeaca({
  publica,
  controle,
  fechar,
  estado,
}: {
  publica?: Revelada;
  controle?: Controles;
  fechar: () => void;
  estado?: string;
}) {
  const [rascunho, editar] = useState<Carta | undefined>(
    controle?.nova ? controle.privada : undefined,
  );
  const [tras, virar] = useState(!!publica?.verso);
  const [menu, opcoes] = useState(-1);
  const original = controle?.privada;
  const [descartar, perguntar] = useState(false);
  function voltar() {
    if (ocupado) return;
    if (!rascunho || controle?.nova) fechar();
    else editar(undefined);
  }
  function sair() {
    if (rascunho && rascunho !== original) perguntar(true);
    else voltar();
  }
  const a = rascunho ?? original ?? publica!;
  const { suave } = useAjustes();
  const area = useRef<HTMLDivElement>(null);
  const permitido = !!a.verso;
  useEffect(() => {
    if (publica) virar(!!publica.verso);
  }, [!!publica?.verso]);
  const verso = tras && permitido;
  const ocupado = controle?.ocupada;
  function mudar(p: Partial<Carta>) {
    if (rascunho) editar({ ...rascunho, ...p });
  }
  function texto(label: string, v: string, set: (s: string) => void, max = 90) {
    return (
      <input
        aria-label={label}
        placeholder={label}
        value={v}
        maxLength={max}
        onChange={(e) => set(e.target.value)}
      />
    );
  }
  function numero(
    label: string,
    v: number,
    set: (n: number) => void,
    min = 0,
    max = 99,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          min={min}
          max={max}
          value={v || ""}
          placeholder="0"
          onChange={(e) =>
            set(Math.min(max, Math.max(min, Math.trunc(+e.target.value))))
          }
        />
      </label>
    );
  }
  function dado(label: string, v: number, set: (n: number) => void) {
    return (
      <select
        aria-label={label}
        value={v}
        onChange={(e) => set(+e.target.value)}
      >
        <option value={0}>—</option>
        {escala.map((d) => (
          <option key={d} value={d}>
            d{d}
          </option>
        ))}
      </select>
    );
  }
  function usar(i: number, acao: Acionamento["acao"]) {
    if (!controle) return;
    const nova = acionar(controle.privada, controle.cena, i, acao);
    if (nova !== controle.privada) void controle.salvar(nova);
    opcoes(-1);
  }
  function girar() {
    opcoes(-1);
    virar(!verso);
    area.current?.closest("dialog")?.scrollTo?.(0, 0);
  }
  const log = original?.registro.filter((e) => e.cena === controle?.cena) ?? [];
  const atual = rascunho ?? original;
  const vida = atual?.max ?? 0;
  return (
    <Janela
      key={rascunho ? "edicao" : "carta"}
      imediata={!!rascunho}
      titulo={rascunho ? "Editar ameaça" : verso ? "Verso" : "Ameaça"}
      fechar={sair}
    >
      {descartar && (
        <Janela titulo="Descartar alterações?" fechar={() => perguntar(false)}>
          <div className="acoes-marca">
            <button onClick={() => perguntar(false)}>Continuar editando</button>
            <button
              onClick={() => {
                perguntar(false);
                voltar();
              }}
            >
              Descartar alterações
            </button>
          </div>
        </Janela>
      )}
      <div className="carta-ameaca" ref={area}>
        {controle?.mensagem && <div role="status">{controle.mensagem}</div>}
        <motion.div
          layout={suave ? "size" : false}
          transition={{ duration: 0.22 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={String(verso)}
              exit={
                suave
                  ? {
                      rotateY: verso ? 90 : -90,
                      opacity: 0.25,
                      transition: { duration: 0.12 },
                    }
                  : {}
              }
              initial={
                suave ? { rotateY: verso ? 90 : -90, opacity: 0.25 } : false
              }
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: suave ? 0.26 : 0, ease: "easeOut" }}
            >
              <div className="titulo-ameaca">
                <Selo arte={a.arte} tipo={a.selo} />
                <div>
                  {rascunho ? (
                    <>
                      <select
                        aria-label="Círculo"
                        value={a.circulo}
                        onChange={(e) => mudar(sugestao(+e.target.value))}
                      >
                        {circulos.map((c, i) => (
                          <option key={c} value={i + 1}>
                            Círculo {c}
                          </option>
                        ))}
                      </select>
                      {texto(
                        "Nome da ameaça",
                        a.nome,
                        (nome) => mudar({ nome }),
                        56,
                      )}
                    </>
                  ) : (
                    <>
                      <small>
                        {verso ? "Segredos" : "Círculo"}　/　
                        {circulos[a.circulo - 1]}
                      </small>
                      <h3>{a.nome || "Sem nome"}</h3>
                    </>
                  )}
                </div>
                {controle && !rascunho && (
                  <button
                    aria-label="Editar ameaça"
                    disabled={ocupado}
                    onClick={() => editar(original)}
                  >
                    <Pencil />
                  </button>
                )}
              </div>
              {rascunho && (
                <>
                  <details>
                    <summary>Insígnia personalizada</summary>
                    <Foto
                      tipo="avatar"
                      src={rascunho.arte}
                      mudar={(arte) => mudar({ arte })}
                    />
                  </details>
                  <div className="gravuras">
                    {selos.map((s) => (
                      <button
                        key={s}
                        aria-pressed={s === a.selo}
                        aria-label={s}
                        onClick={() => mudar({ selo: s, arte: "" })}
                      >
                        <Selo tipo={s} />
                      </button>
                    ))}
                  </div>
                  <small>
                    {faixas[Math.floor((a.circulo - 1) / 2)] ?? faixas[3]}
                  </small>
                </>
              )}
              {verso ? (
                <>
                  {segredos.map((k) =>
                    k === "Custo" ? null : (
                      <div
                        key={k}
                        className={"lei " + (k === "Regra" ? "ouro" : "")}
                      >
                        <small>{k}</small>
                        {rascunho
                          ? texto(
                              k,
                              rascunho.verso[k],
                              (v) =>
                                mudar({ verso: { ...rascunho.verso, [k]: v } }),
                              220,
                            )
                          : a.verso![k] || "—"}
                        {k === "Peculiaridade" && (
                          <div>
                            <b>Custo </b>
                            {rascunho
                              ? texto(
                                  "Custo",
                                  rascunho.verso.Custo,
                                  (Custo) =>
                                    mudar({
                                      verso: { ...rascunho.verso, Custo },
                                    }),
                                  180,
                                )
                              : a.verso!.Custo || "—"}
                          </div>
                        )}
                      </div>
                    ),
                  )}
                </>
              ) : (
                <>
                  <div className="frase-ameaca">
                    {rascunho
                      ? texto(
                          "Frase de presença",
                          a.presenca,
                          (presenca) => mudar({ presenca }),
                          80,
                        )
                      : a.presenca}
                  </div>
                  {a.circulo >= 7 && (
                    <div className="lei ouro">
                      <small>Como se encerra</small>
                      {rascunho
                        ? texto(
                            "Como se encerra",
                            a.encerra,
                            (encerra) => mudar({ encerra }),
                            220,
                          )
                        : a.encerra || "—"}
                    </div>
                  )}
                  <div className="atributos-ameaca">
                    {a.circulo < 7 &&
                      (rascunho ? (
                        numero(
                          "PV máximos",
                          vida,
                          (max) => mudar({ max, pv: max }),
                          0,
                          150,
                        )
                      ) : (
                        <span>
                          {original ? (
                            <>
                              Vida{" "}
                              <b>
                                {original.pv} / {vida}
                              </b>
                            </>
                          ) : (
                            estado
                          )}
                        </span>
                      ))}
                    {rascunho ? (
                      numero("Defesa", a.defesa, (defesa) => mudar({ defesa }))
                    ) : (
                      <span>
                        Defesa <b>{a.defesa ? "DT " + a.defesa : "—"}</b>
                      </span>
                    )}
                  </div>
                  {!rascunho && controle && a.circulo < 7 && (
                    <div className="marcas-vida">
                      {Array.from({ length: vida }, (_, i) => (
                        <button
                          aria-label={`Marcar ${i + 1} PV`}
                          disabled={ocupado}
                          key={i}
                          aria-pressed={i < controle.privada.pv}
                          onClick={() =>
                            void controle.salvar({
                              ...controle.privada,
                              pv: i + 1 === controle.privada.pv ? i : i + 1,
                            })
                          }
                        >
                          <svg aria-hidden="true" viewBox="0 0 66 74">
                            <Coracao />
                          </svg>
                        </button>
                      ))}
                    </div>
                  )}
                  {(rascunho || a.movimento?.trim()) && (
                    <div className="pista">
                      <ArrowRight />
                      {rascunho ? (
                        texto("Deslocamento", a.movimento, (movimento) =>
                          mudar({ movimento }),
                        )
                      ) : (
                        <span>
                          <b>Deslocamento</b> · {a.movimento}
                        </span>
                      )}
                    </div>
                  )}
                  {(rascunho || a.sentido?.trim()) && (
                    <div className="pista">
                      <Eye />
                      {rascunho ? (
                        texto("Sentido", a.sentido, (sentido) =>
                          mudar({ sentido }),
                        )
                      ) : (
                        <span>
                          <b>Sentido</b> · {a.sentido}
                        </span>
                      )}
                    </div>
                  )}
                  {rascunho ? (
                    <div className="preparo-ataque">
                      {texto(
                        "Ataque",
                        a.ataque,
                        (ataque) => mudar({ ataque }),
                        36,
                      )}
                      <div className="atributos-ameaca">
                        {[0, 1].map((i) => (
                          <label key={i}>
                            Dado {i + 1}
                            {dado("Dado " + (i + 1), a.dados[i] || 0, (d) =>
                              mudar({
                                dados: [
                                  i ? a.dados[0] || 0 : d,
                                  i ? d : a.dados[1] || 0,
                                ],
                              }),
                            )}
                          </label>
                        ))}
                        {numero(
                          "Dano +",
                          a.bonus,
                          (bonus) => mudar({ bonus }),
                          -99,
                        )}
                      </div>
                      <label>
                        Resistência opcional
                        {dado(
                          "Resistência opcional",
                          a.resistencia,
                          (resistencia) => mudar({ resistencia }),
                        )}
                      </label>
                    </div>
                  ) : (
                    <>
                      <button
                        className="golpe"
                        disabled={!controle || !a.dados.some(Boolean)}
                        onClick={() => controle?.rolar(false)}
                      >
                        <Swords />
                        {a.ataque || "Ataque"}{" "}
                        <b>{a.dados.map((d) => "d" + d).join(" + ") || "—"}</b>
                        <span>
                          Maior
                          {a.bonus ? (a.bonus > 0 ? " +" : " ") + a.bonus : ""}
                        </span>
                      </button>
                      {!!a.resistencia && (
                        <button
                          className="golpe"
                          disabled={!controle}
                          onClick={() => controle?.rolar(true)}
                        >
                          <Shield /> Resistência <b>d{a.resistencia}</b>
                        </button>
                      )}
                    </>
                  )}
                  {a.poderes.map((p, i) => {
                    const tipo = tiposPoder[i],
                      nome = p.nome || "—";
                    const disponivel = log.some(
                      (e) =>
                        e.poder === tipo &&
                        e.acao !== "Desfazer" &&
                        !log.some((x) => x.desfaz === e.id),
                    );
                    const resumo = (
                      <>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            fillRule="evenodd"
                            d={
                              [
                                "M2 4 12 6 22 4 19 15 12 22 5 15ZM6 9 10 14 11 11ZM18 9 13 11 14 14ZM9 18H15L12 15Z",
                                "M2 14 8 4 21 2 16 7 22 8 20 15 12 22 16 12 11 15 10 9Z",
                                "M11 1 19 12 18 18 12 22 5 19 4 13ZM7 13 8 18 13 20Z",
                              ][i]
                            }
                          />
                        </svg>
                        <span>
                          <small>{tipo}</small> <strong>{nome}</strong>
                          <span className="resumo-poder">
                            {p.gatilho} {p.efeito}
                          </span>
                        </span>
                      </>
                    );
                    return (
                      <div key={tipo} className="acao-poder">
                        {rascunho ? (
                          <>
                            <small>{tipo}</small>
                            {(["nome", "gatilho", "efeito"] as const).map(
                              (k) => (
                                <div key={k}>
                                  {texto(
                                    tipo + " · " + k,
                                    p[k],
                                    (v) =>
                                      mudar({
                                        poderes: a.poderes.map((q, j) =>
                                          i === j ? { ...p, [k]: v } : q,
                                        ),
                                      }),
                                    k === "nome" ? 34 : 96,
                                  )}
                                </div>
                              ),
                            )}
                          </>
                        ) : (
                          <>
                            {controle ? (
                              <>
                                <button
                                  className="poder"
                                  disabled={ocupado}
                                  onClick={() => usar(i, "Ativar")}
                                >
                                  {resumo}
                                </button>
                                <button
                                  aria-label={"Opções de " + tipo}
                                  aria-expanded={menu === i}
                                  onClick={() => opcoes(menu === i ? -1 : i)}
                                >
                                  <Ellipsis />
                                </button>
                              </>
                            ) : (
                              <button
                                className="poder"
                                aria-expanded={menu === i}
                                onClick={() => opcoes(menu === i ? -1 : i)}
                              >
                                {resumo}
                              </button>
                            )}
                            {menu === i && (
                              <div className="extras-poder">
                                <span>
                                  {p.gatilho} {p.efeito}
                                </span>
                                {controle &&
                                  (
                                    ["Forçar", "Ignorar", "Desfazer"] as const
                                  ).map((x) => (
                                    <button
                                      key={x}
                                      disabled={
                                        ocupado ||
                                        (x === "Desfazer" && !disponivel)
                                      }
                                      onClick={() => usar(i, x)}
                                    >
                                      {x}
                                    </button>
                                  ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
        {permitido && (
          <button className="virar" onClick={girar}>
            {verso ? <ArrowRight /> : <LockKeyhole />}
            {verso ? "Voltar à frente" : "Virar carta"}
          </button>
        )}
        {controle && (
          <>
            {rascunho ? (
              <div className="barra-carta">
                <button disabled={ocupado} onClick={sair}>
                  Cancelar
                </button>
                <button
                  className="primary"
                  disabled={ocupado}
                  onClick={async () => {
                    if (
                      await controle.salvar({
                        ...rascunho,
                        dados: rascunho.dados.filter(Boolean),
                      })
                    )
                      editar(undefined);
                  }}
                >
                  Salvar carta
                </button>
              </div>
            ) : (
              <>
                {controle.compartilhar?.(verso)}
                {log.length > 0 && (
                  <details>
                    <summary>Registro da cena · {log.length}</summary>
                    <div className="log-poder">
                      {log.map((e) => (
                        <div key={e.id}>
                          {new Date(e.quando).toLocaleTimeString("pt-BR")} ·{" "}
                          {e.poder} · {e.acao}
                        </div>
                      ))}
                    </div>
                  </details>
                )}
                <ConfirmarAcao
                  titulo={"Excluir " + (a.nome || "ameaça") + "?"}
                  disabled={ocupado}
                  executar={controle.excluir}
                >
                  Excluir ameaça
                </ConfirmarAcao>
              </>
            )}
          </>
        )}
      </div>
    </Janela>
  );
}
