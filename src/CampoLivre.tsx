import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAjustes } from "./Ajustes";
import { imagemSegura } from "./Fotos";
import { Janela } from "./ui";
import { Selo } from "./SeloAmeaca";
import { ConfirmarAcao } from "./ConfirmarAcao";
import { MarcaCondicao } from "./MarcaCondicao";
import { condicoes } from "./regras/condicoes";
import { maxPV } from "./regras/ficha";
import {
  candidatos,
  ultima,
  feridas,
  aplicar,
  criatura,
  sobrevivente,
  type Ator,
  type Campo,
  type Ordem,
} from "./regras/iniciativa";
import type { Remota, Relato } from "./campanha";
import { CartaAmeaca } from "./CartaAmeaca";
import { Plus, ArrowRight, Eye, UserRound } from "./Icones";
import "./campo.css";

type Props = {
  gm: boolean;
  uid: string;
  fichas: Remota[];
  cartas: Relato[];
  f: Campo;
  salvar: (f: Campo) => void;
  abrir: (id: string) => void;
};
export function CampoLivre({
  gm,
  uid,
  fichas,
  cartas,
  f,
  salvar,
  abrir,
}: Props) {
  const [adicionar, lista] = useState(false);
  const [alvo, detalhe] = useState("");
  const [ler, ver] = useState("");
  const { suave } = useAjustes();
  const ativos = Object.keys(f.atores);
  const atual = f.atores[f.vez];
  const pode = gm || atual?.dono === uid;
  const escolha = f.passando || !atual;
  const proximos = candidatos(f);
  const nova = ultima(f);
  const renovar = f.passando && nova;
  const a = f.atores[alvo];
  function executar(o: Ordem) {
    salvar(aplicar(f, o, uid, gm));
    detalhe("");
  }
  function entrar(ator: Ator) {
    executar({ tipo: "entrar", id: crypto.randomUUID(), ator });
  }
  function presente(ator: Ator) {
    return ativos.some((k) => {
      const x = f.atores[k];
      return (
        x.origem === ator.origem &&
        x.dono === ator.dono &&
        !!x.selo === !!ator.selo
      );
    });
  }
  const disponiveis = [
    ...fichas.map(sobrevivente),
    ...cartas.flatMap((r) => (r.carta ? [criatura(r.id, r.carta, uid)] : [])),
  ].filter((x) => !presente(x));
  function grupo(monstro: boolean) {
    const ids = ativos.filter((k) => !!f.atores[k].selo === monstro);
    return (
      <div
        className={"lado-campo " + (monstro ? "oponentes" : "sobrevivem")}
        aria-label={monstro ? "Ameaças" : "Sobreviventes"}
        role="group"
      >
        <AnimatePresence initial={false}>
          {ids.map((k) => {
            const x = f.atores[k];
            const ficha = !x.selo
              ? fichas.find((r) => r.f.id === x.origem && r.dono === x.dono)?.f
              : undefined;
            const mon =
              x.selo && gm
                ? cartas.find((r) => r.id === x.origem)?.carta
                : null;
            const pv = mon
              ? mon.max
                ? mon.pv + "/" + mon.max
                : ""
              : ficha
                ? ficha.pv + "/" + maxPV(ficha)
                : "";
            const jogou = f.feitos.includes(k) && !renovar;
            const ativo = k === f.vez;
            const elegivel = escolha && proximos.includes(k);
            const selecionavel = pode && elegivel;
            const gasta = f.gastas.includes(k) && !renovar;
            const detalheVida = feridas[x.vida];
            const rotulo = [
              x.nome,
              ativo ? "Agindo" : jogou ? "Já agiu" : "Espera",
              detalheVida,
              ...x.condicoes,
              gasta ? "Reação gasta" : "Reação disponível",
              gm && pv ? pv + " PV" : "",
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <motion.button
                key={k}
                layout={suave ? "position" : false}
                initial={
                  suave ? { scale: monstro ? 1.24 : 0.7, opacity: 0 } : false
                }
                exit={suave ? { opacity: 0, scale: 0.65 } : {}}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: suave ? 0.21 : 0 }}
                aria-label={(selecionavel ? "Escolher " : "") + rotulo}
                title={rotulo}
                className={
                  "peca-campo " +
                  (ativo ? "na-vez" : jogou ? "ja-foi" : "espera") +
                  (elegivel ? " proxima" : "")
                }
                onClick={() =>
                  selecionavel
                    ? executar({ tipo: "seguir", id: k })
                    : detalhe(k)
                }
              >
                <span className="figura-campo">
                  <span className="borda-campo">
                    <span>
                      {x.selo ? (
                        <Selo arte={x.arte} tipo={x.selo} moldura={false} />
                      ) : imagemSegura(ficha?.foto) ? (
                        <img src={ficha?.foto} alt="" />
                      ) : (
                        <svg
                          className="rosto-sombra"
                          aria-hidden="true"
                          viewBox="0 0 120 108"
                        >
                          <path
                            fill="#151411"
                            d="M2 109 21 82 42 72 31 54 35 24 46 12 78 9 92 26 85 59 73 72 103 85 115 110Z"
                          />
                          <path
                            fill="#c29471"
                            d="M38 44 55 22 82 31 83 57 77 75 62 86 45 73Z"
                          />
                          <path
                            fill="#503027"
                            d="M38 44 55 22 77 31 62 36 55 43 63 55 56 74 64 85 43 74ZM67 48 82 45 70 54 69 63 63 63Z"
                          />
                          <path
                            fill="#201811"
                            d="M40 43 60 49 57 52 45 48ZM68 49 83 43 78 49 68 52ZM47 52 59 54 55 56ZM70 54 78 52 73 55ZM55 69 67 67 73 69ZM28 37 34 16 76 5 94 23 97 50 82 37 75 29 61 34 69 23 42 43 38 56Z"
                          />
                          <path
                            fill="#ffe4ab"
                            d="M67 38 80 34 82 42 69 45ZM67 63 62 60 64 52ZM79 55 75 66 81 61ZM56 74 72 71 63 78Z"
                          />
                          <path
                            fill="#ec6743"
                            d="M30 37 38 14 65 10 42 20ZM84 15 95 25 93 35ZM25 79 43 76 12 94ZM80 75 100 82 108 97Z"
                          />
                        </svg>
                      )}
                    </span>
                  </span>
                  <i className={gasta ? "apagada" : ""} />
                  {x.vida > 0 && x.vida < 4 && (
                    <svg
                      className="talhos"
                      aria-hidden="true"
                      viewBox="0 0 40 40"
                    >
                      <path
                        fill="#ff422d"
                        stroke="#230d08"
                        strokeWidth="1"
                        d={
                          x.vida === 3
                            ? "M0 2 20 14 38 2 25 20 36 38 18 26 3 38 13 19Z"
                            : "M0 36 21 6 28 5Z" +
                              (x.vida === 2 ? "M13 38 31 10 39 8Z" : "")
                        }
                      />
                    </svg>
                  )}
                  <span className="marcas-campo">
                    {x.condicoes.slice(0, 3).map((n) => (
                      <MarcaCondicao key={n} nome={n} />
                    ))}
                    {x.condicoes.length > 3 && "+"}
                  </span>
                </span>
                <b
                  title={x.nome}
                  onClick={
                    selecionavel
                      ? (e) => {
                          e.stopPropagation();
                          detalhe(k);
                        }
                      : undefined
                  }
                >
                  {x.nome}
                </b>
                {gm && pv && <small>{pv} PV</small>}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    );
  }
  const reveladas = ativos.filter((k) => f.atores[k].carta);
  return (
    <div className={"campo-livre" + (suave ? " animado" : "")}>
      <div className="cabecalho-campo">
        <b>Rodada {String(f.rodada).padStart(2, "0")}</b>
        {gm && (
          <button onClick={() => lista(true)}>
            <Plus />
            Participantes
          </button>
        )}
      </div>
      {!!ativos.length ? (
        <>
          <div className="confronto">
            {grupo(true)}
            <div className="eixo-campo" aria-live="polite">
              <small>
                {renovar ? "Próxima rodada" : escolha ? "Escolha" : "Agindo"}
              </small>
              <b>
                {escolha
                  ? pode
                    ? atual
                      ? nova
                        ? "Quem abre?"
                        : "Quem segue?"
                      : "Quem inicia?"
                    : atual
                      ? atual.nome + " escolhe"
                      : "Aguarde"
                  : atual.nome}
              </b>
            </div>
            {grupo(false)}
          </div>
          <div className="acoes-campo">
            <details>
              <summary>◆ Reação</summary>
              <p>
                Losango aceso indica reação disponível. Toque no retrato para
                gastar. O mestre pode restaurar.
              </p>
              <p>
                Um corte indica ferimento. Dois indicam metade da vida ou menos.
                X indica zero PV.
              </p>
            </details>
            {pode && atual && (
              <button
                onClick={() => executar({ tipo: "passar" })}
                disabled={!f.passando && !proximos.length}
              >
                {f.passando
                  ? "Cancelar"
                  : nova
                    ? "Abrir rodada"
                    : "Passar a vez"}
                <ArrowRight />
              </button>
            )}
          </div>
          {gm && (
            <details className="campo-controle">
              <summary>Ajustar turnos</summary>
              {ativos.map((k) => (
                <button key={k} onClick={() => detalhe(k)}>
                  {f.atores[k].nome}
                </button>
              ))}
              <button onClick={() => executar({ tipo: "rodada" })}>
                Nova rodada
              </button>
              <ConfirmarAcao
                titulo="Esvaziar o campo?"
                executar={() => executar({ tipo: "limpar" })}
              >
                Esvaziar campo
              </ConfirmarAcao>
            </details>
          )}
          {!!reveladas.length && (
            <div className="revelacoes" aria-live="polite">
              {reveladas.map((k) => {
                const x = f.atores[k];
                return (
                  <motion.button
                    key={k + !!x.carta?.verso}
                    initial={suave ? { rotateY: 88, opacity: 0 } : false}
                    animate={{ rotateY: 0, opacity: 1 }}
                    transition={{ duration: 0.32 }}
                    onClick={() => ver(k)}
                  >
                    <Eye />
                    {x.nome} ·{" "}
                    {x.carta?.verso ? "Verso revelado" : "Frente revelada"}
                  </motion.button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="vazio-campo">
          {gm
            ? "Escolha os participantes para começar."
            : "O mestre ainda não abriu o campo."}
        </div>
      )}
      {adicionar && gm && (
        <Janela titulo="Entrar na cena" fechar={() => lista(false)}>
          <div className="lista-campo">
            {disponiveis.length ? (
              disponiveis.map((x) => (
                <button
                  key={(x.selo ? "a" : "p") + x.dono + x.origem}
                  onClick={() => entrar(x)}
                >
                  {x.selo ? (
                    <Selo arte={x.arte} tipo={x.selo} />
                  ) : (
                    <UserRound />
                  )}
                  {x.nome}
                  <Plus />
                </button>
              ))
            ) : (
              <p>Nenhum participante disponível.</p>
            )}
            <button onClick={() => lista(false)}>Voltar ao campo</button>
          </div>
        </Janela>
      )}
      {a && (
        <Janela titulo={a.nome} fechar={() => detalhe("")}>
          <div className="lista-campo">
            <strong>{feridas[a.vida]}</strong>
            {a.condicoes.map((n) => (
              <span key={n}>
                <MarcaCondicao nome={n} /> {n}
              </span>
            ))}
            {(gm || (a.dono === uid && !f.gastas.includes(alvo))) && (
              <button onClick={() => executar({ tipo: "reagir", id: alvo })}>
                {f.gastas.includes(alvo) ? "Recuperar reação" : "Gastar reação"}
              </button>
            )}
            {a.carta && !gm && (
              <button
                onClick={() => {
                  ver(alvo);
                  detalhe("");
                }}
              >
                Ver carta
              </button>
            )}
            {gm && (
              <>
                {a.selo && (
                  <>
                    <button
                      onClick={() => {
                        abrir(a.origem);
                        detalhe("");
                      }}
                    >
                      Abrir ameaça
                    </button>
                    <details>
                      <summary>Condições</summary>
                      {condicoes.map(({ nome }) => {
                        const tem = a.condicoes.includes(nome);
                        return (
                          <button
                            key={nome}
                            aria-pressed={tem}
                            onClick={() =>
                              salvar({
                                ...f,
                                atores: {
                                  ...f.atores,
                                  [alvo]: {
                                    ...a,
                                    condicoes: tem
                                      ? a.condicoes.filter((n) => n !== nome)
                                      : [...a.condicoes, nome],
                                  },
                                },
                              })
                            }
                          >
                            <MarcaCondicao nome={nome} />
                            {nome}
                            {tem ? " ✓" : ""}
                          </button>
                        );
                      })}
                    </details>
                  </>
                )}
                <button onClick={() => executar({ tipo: "agir", id: alvo })}>
                  Agir agora
                </button>
                <button onClick={() => executar({ tipo: "esperar", id: alvo })}>
                  Voltar à espera
                </button>
                <button
                  onClick={() => executar({ tipo: "concluir", id: alvo })}
                >
                  Marcar como já agiu
                </button>
                <ConfirmarAcao
                  titulo="Retirar do campo?"
                  executar={() => executar({ tipo: "sair", id: alvo })}
                >
                  Retirar do campo
                </ConfirmarAcao>
              </>
            )}
          </div>
        </Janela>
      )}
      {f.atores[ler]?.carta && (
        <CartaAmeaca
          publica={f.atores[ler].carta!}
          estado={feridas[f.atores[ler].vida]}
          fechar={() => ver("")}
        />
      )}
    </div>
  );
}
