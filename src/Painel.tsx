import { Iniciativa } from "./Iniciativa";
import { Swords } from "./Icones";

import { Menu } from "./Menu";
import { Ellipsis } from "./Icones";
import { useCena } from "./Cinematica";
import { inicioCena } from "./campanha";
import { ConteudoAba } from "./Movimento";
import { useIndicador, Grade, Contagem } from "./Transicoes";
import { Busca } from "./Busca";
import { BarraCena, Gerenciar, ResumoAtual } from "./EscudoCena";
import { emCena } from "./regras/cena";
import { VincularFichas, type Propria, type Vincular } from "./VincularFichas";
import { useState } from "react";
import type { Campanha, Rede, Relato, Remota } from "./campanha";
import { Trash2, Pencil, ArrowLeft } from "./Icones";
import { ConfirmarExclusao } from "./Personagem";
import { Cena } from "./Paisagem";
import { Foto, Avatar, imagemSegura } from "./Fotos";
import { DadosMestre } from "./DadosMestre";
import { Notas } from "./Notas";
import { Shield, NotebookPen, Contact, Radio } from "./Icones";
import { Campo, Janela, normal } from "./ui";
import type { useRede } from "./useRede";
import { Historico } from "./Mesa";
import { marcas, grau, usados } from "./regras/identidade";
import { maxPV } from "./regras/ficha";
import { Copy, Plus, LockKeyhole, Users } from "./Icones";
import { useEscudoEstreito } from "./Movimento";
import { CartaoCampanha, circulos } from "./CartaoCampanha";
export function Painel({
  estado,
  rede,
  uid,
  abrir,
  vincular,
  proprias,
}: {
  estado: Omit<ReturnType<typeof useRede>, "todas" | "confirmadas"> & {
    todas?: Campanha[];
  };
  rede?: Rede;
  uid: string;
  abrir: (r: Remota) => void;
  vincular: Vincular;
  proprias: Propria[];
}) {
  const {
    mesas,
    atual: c,
    selecionar,
    compartilhadas,
    eventos,
    erro,
    docs,
    jogador,
    perfis,
    erroPerfil,
  } = estado;
  const estreito = useEscudoEstreito();
  const chaveFeed = "adl/rolagens/" + uid + "/" + c?.id;
  const [preferencia, guardarFeed] = useState<Record<string, boolean>>({});
  function lerFeed() {
    try {
      return localStorage.getItem(chaveFeed);
    } catch {
      return null;
    }
  }
  const gravado = lerFeed();
  const feed =
    preferencia[chaveFeed] ?? (gravado === null ? !estreito : gravado === "1");
  function mostrarFeed(v: boolean) {
    guardarFeed({ ...preferencia, [chaveFeed]: v });
    try {
      localStorage.setItem(chaveFeed, v ? "1" : "0");
    } catch {
      /* preferência só nesta visita */
    }
  }
  const [nome, set] = useState(""),
    [codigo, digitar] = useState(""),
    [msg, aviso] = useState(""),
    [aba, trocar] = useState(0),
    [config, editar] = useState<string>(),
    [consulta, pesquisar] = useState(""),
    [excluir, apagar] = useState<Campanha>(),
    [filtro, buscar] = useState(""),
    [ocupado, travar] = useState(false);
  const gm = c?.mestre === uid;
  const palco = useCena<HTMLDivElement>({
    id: c?.id ?? "",
    cena: c?.cena ?? inicioCena,
  });
  const abasRef = useIndicador<HTMLDivElement>(
    (c?.id ?? "") + ":" + aba + ":" + gm,
  );
  const emEdicao = mesas.find((m) => m.id === config && m.mestre === uid);
  const opcoes = mesas.filter(
    (m) => mesas.length < 6 || normal(m.nome).includes(normal(consulta.trim())),
  );
  function mudarMesa(id: string) {
    window.scrollTo(0, 0);
    selecionar(id);
    trocar(0);
    buscar("");
    aviso("");
    editar(undefined);
  }
  const fichas = [...proprias, ...compartilhadas].filter(
    (r) => r.f.mesa === c?.id,
  );
  const alvos =
    gm && c?.cena?.pavor
      ? fichas.filter((r) => emCena(r.f, c).pavor).length
      : 0;
  const visiveis = fichas.filter(
    (r) =>
      fichas.length < 6 ||
      normal(
        r.f.nome +
          " " +
          r.f.jogador +
          " " +
          (perfis.find((p) => p.id === r.dono)?.nome || ""),
      ).includes(normal(filtro)),
  );
  async function executar(t: () => Promise<void>) {
    if (ocupado) return;
    travar(true);
    aviso("");
    try {
      await t();
    } catch {
      aviso(
        "Não foi possível concluir. Confira o código, as permissões e a conexão.",
      );
    } finally {
      travar(false);
    }
  }
  async function ativar(id: string) {
    mudarMesa(id);
    pesquisar("");
    if (jogador) {
      try {
        await rede?.publicarPerfil(id, uid, jogador);
      } catch {
        aviso("Você entrou na campanha. Tente salvar seu perfil de novo.");
      }
    }
  }
  const titulo = c && (
    <div className="titulo-mesa">
      <div className="eyebrow">
        {gm ? "Escudo do mestre" : "Campanha"} · Círculo{" "}
        {circulos[c.circulo - 1]}
      </div>
      <h1>{c.nome}</h1>
      <div className="dados-mesa">
        <b className="numero-sessao">Sessão {c.sessao ?? 1}</b>
        <span>
          <Users /> <Contagem key={c.id} total={c.membros.length} />{" "}
          {c.membros.length === 1 ? "participante" : "participantes"}
        </span>
      </div>
    </div>
  );
  const abas = [
    ["Fichas", Contact],
    ["Participantes", Users],
    ["Iniciativa", Swords],
    ["Anotações", NotebookPen],
  ] as const;
  return (
    <div
      ref={palco}
      className={c ? "painel em-sessao" : "painel acervo-campanhas"}
    >
      {erro && <p role="alert">{erro}</p>}
      {rede && !c && (
        <details className="nova-campanha" open={!mesas.length}>
          <summary>Criar ou entrar em campanha</summary>
          <fieldset disabled={ocupado || !!erro} className="duo">
            <div>
              <Campo titulo="Nome da nova campanha" valor={nome} set={set} />
              <button
                disabled={!nome.trim()}
                onClick={() =>
                  executar(async () => {
                    await ativar(await rede.criar(nome.trim(), uid));
                    set("");
                  })
                }
              >
                Criar como mestre
              </button>
            </div>
            <div>
              <Campo titulo="Código de convite" valor={codigo} set={digitar} />
              <button
                disabled={!codigo.trim()}
                onClick={() =>
                  executar(async () => {
                    const id = codigo.trim();
                    if (!mesas.some((x) => x.id === id))
                      await rede.entrar(id, uid);
                    await ativar(id);
                    digitar("");
                  })
                }
              >
                Entrar na campanha
              </button>
            </div>
          </fieldset>
        </details>
      )}
      {msg && <p role="status">{msg}</p>}
      {rede && !c && mesas.length > 0 && (
        <>
          {mesas.length >= 6 && (
            <Busca
              nome="Buscar campanha"
              dica="Buscar por nome da campanha"
              valor={consulta}
              mudar={pesquisar}
            />
          )}
          <Grade classe="grid campanhas">
            {opcoes.map((m, i) => (
              <CartaoCampanha
                key={m.id}
                c={m}
                gm={m.mestre === uid}
                abrir={() => mudarMesa(m.id)}
                editar={() => editar(m.id)}
                excluir={() => apagar(m)}
              />
            ))}
          </Grade>
          {!opcoes.length && <p>Nenhuma campanha encontrada.</p>}
        </>
      )}
      {rede && emEdicao && (
        <Configuracao
          key={"edicao-" + emEdicao.id}
          c={emEdicao}
          rede={rede}
          fechar={() => editar(undefined)}
        />
      )}

      {rede &&
        estado.todas
          ?.filter((x) => x.encerrando && x.mestre === uid)
          .map((x) => (
            <div className="actions" key={x.id}>
              <p>Exclusão iniciada · {x.nome}</p>
              <button onClick={() => apagar(x)}>Concluir exclusão</button>
            </div>
          ))}
      {rede && excluir && (
        <ConfirmarExclusao
          titulo="Excluir campanha?"
          nome={excluir.nome}
          detalhe="A campanha será encerrada. O convite, a capa, o histórico da mesa, as anotações serão apagados permanentemente. As fichas e os históricos pessoais permanecem nas contas dos jogadores."
          fechar={() => apagar(undefined)}
          excluir={async () => {
            await rede.excluirCampanha(excluir);
            mudarMesa("");
            aviso("Campanha excluída.");
          }}
        />
      )}
      {rede && c && !c.encerrando && (
        <>
          <div className="troca-mesa">
            <button className="fechar-mesa" onClick={() => mudarMesa("")}>
              <ArrowLeft />
              Fechar mesa
            </button>
            {gm && (
              <Menu titulo="Ações da campanha" icone={<Ellipsis />}>
                <button className="editar-ficha" onClick={() => editar(c.id)}>
                  <Pencil />
                  Editar campanha
                </button>
                <button className="perigo" onClick={() => apagar(c)}>
                  <Trash2 />
                  Excluir campanha
                </button>
              </Menu>
            )}
          </div>
          <div className="banner">
            {imagemSegura(c.capa) ? (
              <div className="capa-mesa">
                <img alt="" src={c.capa} />
                {titulo}
              </div>
            ) : (
              <Cena>{titulo}</Cena>
            )}
          </div>

          <BarraCena
            key={c.id + "/" + (c.cena?.numero ?? 1)}
            {...{ c, rede, gm }}
          />
          <div className="escudo" data-feed={feed} key={c.id}>
            <article className="historico">
              <button
                className="wide"
                aria-expanded={feed}
                onClick={() => mostrarFeed(!feed)}
              >
                <Radio />
                {feed ? "Recolher histórico" : "Rolagens ao vivo"}
              </button>

              <div hidden={!feed}>
                {gm && <DadosMestre key={c.id} {...{ c, rede }} />}
                <Historico
                  key={c.id}
                  dados={[]}
                  extras={eventos.filter((x) => x.mesa === c.id)}
                />
              </div>
            </article>
            <article className="operacoes">
              <div ref={abasRef} className="abas-mesa">
                {abas.slice(0, gm ? 4 : 3).map(([t, I], i) => (
                  <button
                    key={t}
                    aria-pressed={i === aba}
                    onClick={() => trocar(i)}
                  >
                    <I />
                    {t}
                  </button>
                ))}
              </div>
              {(gm || aba === 2) && (
                <Iniciativa
                  ativa={aba === 2}
                  {...{ c, rede, gm, docs, uid, fichas }}
                />
              )}
              <ConteudoAba className="conteudo-aba" key={aba}>
                {(aba === 0 || (!gm && aba > 2)) && (
                  <>
                    <div className="topo-vinculos">
                      <div>
                        <h3>Sobreviventes · {fichas.length}</h3>
                        {gm && c.cena?.pavor && (
                          <small className="alvos-pavor">
                            Pavor ativo · {alvos}{" "}
                            {alvos === 1 ? "alvo" : "alvos"}
                          </small>
                        )}
                      </div>
                      {gm && (
                        <VincularFichas
                          nome={c.nome}
                          fichas={proprias.filter((r) => r.dono === uid)}
                          vincular={(ids, privada) => {
                            buscar("");
                            vincular(ids, privada);
                          }}
                        />
                      )}
                    </div>
                    {!fichas.length ? (
                      <p>
                        {gm
                          ? "Adicione suas fichas ou convide os jogadores para a campanha."
                          : "Abra uma ficha finalizada e use Acesso para vinculá-la a esta campanha."}
                      </p>
                    ) : (
                      <>
                        {fichas.length >= 6 && (
                          <Busca
                            nome="Buscar na campanha"
                            dica="Buscar sobrevivente ou jogador"
                            valor={filtro}
                            mudar={buscar}
                          />
                        )}
                        {!visiveis.length && (
                          <p role="status">Nenhum sobrevivente encontrado.</p>
                        )}
                        {visiveis.map((r) => (
                          <ResumoAtual
                            key={r.dono + "/" + r.f.id}
                            {...{ c, r, rede }}
                          >
                            {(f, pendente) => {
                              return (
                                <div
                                  className="sobrevivente-mesa"
                                  key={r.dono + "/" + f.id}
                                >
                                  <button
                                    className="line resumo"
                                    disabled={pendente}
                                    aria-busy={pendente}
                                    key={r.dono + f.id}
                                    onClick={() => abrir(r)}
                                  >
                                    {imagemSegura(f.foto) ? (
                                      <img
                                        className="retrato"
                                        src={f.foto}
                                        alt=""
                                      />
                                    ) : (
                                      <Avatar nome={f.nome} />
                                    )}
                                    <span>
                                      <strong>
                                        {f.nome}{" "}
                                        {f.privada && (
                                          <LockKeyhole aria-label="Ficha privada" />
                                        )}
                                      </strong>
                                      <small>
                                        {perfis.find((p) => p.id === r.dono)
                                          ?.nome ||
                                          f.jogador ||
                                          (r.dono === c.mestre
                                            ? "Mestre"
                                            : "Jogador")}{" "}
                                        · {f.origem}
                                        {r.dono === uid && " · Minha ficha"}
                                      </small>
                                      <span className="sinais">
                                        <b>
                                          {f.pv}/{maxPV(f)} PV
                                        </b>
                                        <b>{f.adv}/5 PA</b>
                                        <b>Exposição {f.exposicao}/6</b>
                                      </span>
                                      {(gm || r.dono === uid) && !!f.pavor && (
                                        <small className="medo-mesa">
                                          Apavorado · d{f.pavor}
                                        </small>
                                      )}
                                    </span>
                                  </button>
                                  <div className="acoes-sobrevivente">
                                    <details className="detalhes-mesa">
                                      <summary>Traços e traumas</summary>
                                      {f.tracos.map((t, i) => (
                                        <div key={i}>
                                          <span>{t}</span>
                                          <small>
                                            Grau {grau(f, i)} ·{" "}
                                            {grau(f, i) - usados(f, i)}/
                                            {grau(f, i)} usos
                                          </small>
                                        </div>
                                      ))}
                                      {marcas(f).map((m, i) => (
                                        <div key={i}>
                                          <span>{m.nome}</span>
                                          <small>
                                            {m.perdida
                                              ? "Perdido"
                                              : f.superados?.includes(i)
                                                ? "Superado"
                                                : "Ativo"}
                                          </small>
                                        </div>
                                      ))}
                                      {!f.tracos.length &&
                                        !marcas(f).length && (
                                          <p>Sem traços ou traumas.</p>
                                        )}
                                    </details>
                                    {gm && (
                                      <Gerenciar {...{ c, rede, uid, r }} />
                                    )}
                                  </div>
                                </div>
                              );
                            }}
                          </ResumoAtual>
                        ))}{" "}
                      </>
                    )}{" "}
                  </>
                )}{" "}
                {aba === 1 && (
                  <Participantes
                    {...{ c, rede, gm, uid, fichas, abrir, perfis, erroPerfil }}
                  />
                )}
                {gm && aba === 3 && <Notas {...{ c, rede, docs }} />}
              </ConteudoAba>
            </article>
          </div>
        </>
      )}
    </div>
  );
}
export function Configuracao({
  c,
  rede,
  fechar,
}: {
  c: Campanha;
  rede: Rede;
  fechar: () => void;
}) {
  const [base] = useState(c);
  const [numero, digitar] = useState(String(c.sessao ?? 1));
  const valido = /^\d{1,4}$/.test(numero);
  const mudou = base.sessao !== c.sessao;
  const [capa, trocar] = useState(c.capa || ""),
    [nome, set] = useState(c.nome),
    [circulo, mudar] = useState(c.circulo),
    [erro, aviso] = useState(""),
    [cortando, cortar] = useState(false),
    [ocupado, salvando] = useState(false);
  return (
    <Janela titulo="Editar campanha" fechar={fechar}>
      <fieldset disabled={ocupado}>
        <Foto tipo="capa" src={capa} mudar={trocar} pendente={cortar} />
        <Campo titulo="Nome da campanha" valor={nome} set={set} />
        <label>
          Número da sessão
          <input
            inputMode="numeric"
            required
            maxLength={4}
            value={numero}
            onFocus={(e) => e.target.select()}
            onChange={(e) => digitar(e.target.value)}
          />
        </label>
        {mudou ? (
          <p role="alert">A sessão mudou. Reabra a campanha para editar.</p>
        ) : (
          !valido && <small>Use um número de 0 a 9999.</small>
        )}
        <label>
          Círculo atual
          <select value={circulo} onChange={(e) => mudar(+e.target.value)}>
            {circulos.map((v, i) => (
              <option key={v} value={i + 1}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {erro && <p role="alert">{erro}</p>}
        <button
          className="wide primary"
          disabled={!nome.trim() || cortando || !valido || mudou}
          onClick={async () => {
            salvando(true);
            try {
              if (Number(numero) !== (base.sessao ?? 1))
                await rede.definirSessao(base, Number(numero), {
                  nome: nome.trim(),
                  capa,
                  circulo,
                });
              else await rede.configurar(c, nome.trim(), capa, circulo);
              fechar();
            } catch {
              aviso("Não salvou. Verifique a conexão e tente de novo.");
            } finally {
              salvando(false);
            }
          }}
        >
          Salvar campanha
        </button>
      </fieldset>
    </Janela>
  );
}
function Participantes({
  c,
  rede,
  gm,
  uid,
  fichas,
  abrir,
  perfis,
  erroPerfil,
}: {
  c: Campanha;
  rede: Rede;
  gm: boolean;
  uid: string;
  fichas: Remota[];
  abrir: (r: Remota) => void;
  perfis: ReturnType<typeof useRede>["perfis"];
  erroPerfil: boolean;
}) {
  const [manual, copiar] = useState(false);
  const [q, buscar] = useState(""),
    [alvo, confirmar] = useState(""),
    [msg, aviso] = useState(""),
    [ocupado, travar] = useState(false);
  const dados = (id: string) => perfis.find((p) => p.id === id);
  const meus = (id: string) => fichas.filter((r) => r.dono === id);
  const nome = (id: string) =>
    dados(id)?.nome ||
    meus(id)[0]?.f.jogador ||
    "Jogador " + (1 + [...c.membros, ...c.bloqueados].indexOf(id));
  const bloqueado = c.bloqueados.includes(alvo);
  const lista = c.membros.filter(
    (id) =>
      c.membros.length < 6 ||
      normal([nome(id), ...meus(id).map((r) => r.f.nome)].join(" ")).includes(
        normal(q),
      ),
  );
  return (
    <section className="participantes">
      <h3>Participantes · {c.membros.length}</h3>
      {gm && (
        <div className="convite">
          {manual && (
            <label>
              Selecione e copie o convite
              <input
                aria-label="Convite"
                readOnly
                autoFocus
                value={c.id}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.currentTarget.select()}
              />
            </label>
          )}
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(c.id);
                copiar(false);
                aviso("Convite copiado.");
              } catch {
                aviso("");
                copiar(true);
              }
            }}
          >
            <Copy />
            Copiar convite
          </button>
        </div>
      )}
      {erroPerfil && (
        <small>Perfis indisponíveis. Tente de novo mais tarde.</small>
      )}
      {msg && <p role="status">{msg}</p>}
      {c.membros.length >= 6 && (
        <Campo
          titulo="Buscar participante ou personagem"
          valor={q}
          set={buscar}
        />
      )}
      {!lista.length && <p>Nenhum participante encontrado.</p>}
      {lista.map((id) => (
        <div className="pessoa" key={id}>
          <Avatar src={dados(id)?.avatar} nome={nome(id)} />
          <div>
            <strong>
              {nome(id)}
              {id === uid ? " (você)" : ""}
            </strong>
            <small>
              {id === c.mestre ? (
                <>
                  <Shield /> Mestre
                </>
              ) : (
                "Jogador"
              )}{" "}
              · {meus(id).length} {meus(id).length === 1 ? "ficha" : "fichas"}
            </small>
            <div className="actions">
              {meus(id).map((r) => (
                <button key={r.f.id} onClick={() => abrir(r)}>
                  {r.f.nome}
                  {r.f.privada && <LockKeyhole />}
                </button>
              ))}
            </div>
          </div>
          {gm && id !== uid && (
            <button onClick={() => confirmar(id)}>Remover</button>
          )}
        </div>
      ))}
      {gm && !!c.bloqueados.length && (
        <details>
          <summary>Bloqueados · {c.bloqueados.length}</summary>
          {c.bloqueados.map((id) => (
            <div key={id} className="row attr">
              {nome(id)}
              <button onClick={() => confirmar(id)}>Desbloquear</button>
            </div>
          ))}
        </details>
      )}
      {gm && alvo && (
        <Janela
          titulo={
            bloqueado ? "Desbloquear participante?" : "Remover participante?"
          }
          fechar={() => confirmar("")}
        >
          <p>
            {nome(alvo)}{" "}
            {bloqueado
              ? "poderá entrar novamente com o convite."
              : "perderá acesso à campanha e não poderá usar o convite até ser desbloqueado. As fichas continuarão na conta do jogador."}
          </p>
          <button
            type="button"
            className="wide primary"
            disabled={ocupado}
            onClick={async () => {
              travar(true);
              try {
                if (bloqueado) await rede.desbloquear(c, alvo);
                else await rede.remover(c, alvo);
                aviso(
                  bloqueado
                    ? "Participante desbloqueado."
                    : "Participante removido.",
                );
              } catch {
                aviso(
                  "Não foi possível concluir. Confira a conexão e as permissões.",
                );
              } finally {
                travar(false);
                confirmar("");
              }
            }}
          >
            {bloqueado ? "Confirmar desbloqueio" : "Confirmar remoção"}
          </button>
        </Janela>
      )}
    </section>
  );
}
