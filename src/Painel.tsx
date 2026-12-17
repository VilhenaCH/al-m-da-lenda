import { useState } from "react";
import type { Campanha, Rede, Relato, Remota } from "./campanha";
import { Campo, Janela } from "./ui";
import type { useRede } from "./useRede";
import { Historico } from "./Mesa";
import { marcas } from "./Tracos";
import { maxPV } from "./regras/ficha";
import { Copy, Plus, LockKeyhole, Users } from "lucide-react";
const circulos = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
function Caderno({
  c,
  rede,
  docs,
  executar,
}: {
  c: Campanha;
  rede: Rede;
  docs: Relato[];
  executar: (t: () => Promise<void>) => void;
}) {
  const [tipo, trocar] = useState<Relato["tipo"]>("Ameaças"),
    [r, editar] = useState<Relato>(),
    [filtro, filtrar] = useState(c.circulo);
  const abas = ["Ameaças", "Cenas", "Combates", "Relatórios"] as const;
  const lista = docs.filter(
    (x) => x.tipo === tipo && (!filtro || x.circulo === filtro),
  );
  return (
    <section className="caderno">
      <h3>Caderno do mestre</h3>
      <div className="actions">
        {abas.map((t) => (
          <button key={t} aria-pressed={tipo === t} onClick={() => trocar(t)}>
            {t}
          </button>
        ))}
      </div>
      <label>
        Filtrar por círculo
        <select value={filtro} onChange={(e) => filtrar(+e.target.value)}>
          <option value={0}>Todos</option>
          {circulos.map((v, i) => (
            <option key={v} value={i + 1}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {lista.map((x) => (
        <button className="line" key={x.id} onClick={() => editar(x)}>
          {x.titulo} · {circulos[x.circulo - 1]}
        </button>
      ))}
      {!lista.length && <p>Nenhum registro neste filtro.</p>}
      <button
        className="wide"
        onClick={() =>
          editar({
            tipo,
            id: crypto.randomUUID(),
            titulo: "",
            texto: "",
            circulo: filtro || c.circulo,
          })
        }
      >
        <Plus />
        Novo registro
      </button>
      {r && (
        <Janela titulo={tipo} fechar={() => editar(undefined)}>
          <Campo
            titulo="Título"
            valor={r.titulo}
            set={(titulo) => editar({ ...r, titulo })}
          />
          <label>
            Círculo
            <select
              value={r.circulo}
              onChange={(e) => editar({ ...r, circulo: +e.target.value })}
            >
              {circulos.map((v, i) => (
                <option key={v} value={i + 1}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <Campo
            longo
            titulo={
              tipo === "Ameaças"
                ? "Descrição, atributos e ataques"
                : tipo === "Combates"
                  ? "Iniciativa, rodadas e participantes"
                  : "Anotações privadas"
            }
            valor={r.texto}
            set={(texto) => editar({ ...r, texto })}
          />
          <button
            className="wide primary"
            disabled={!r.titulo.trim()}
            onClick={() =>
              executar(async () => {
                await rede.registrar(c, r);
                filtrar(r.circulo);
                editar(undefined);
              })
            }
          >
            Salvar registro
          </button>
        </Janela>
      )}
    </section>
  );
}
export function Painel({
  estado,
  rede,
  uid,
  abrir,
  proprias,
}: {
  estado: ReturnType<typeof useRede>;
  rede?: Rede;
  uid: string;
  abrir: (r: Remota) => void;
  proprias: Remota[];
}) {
  const {
    mesas,
    atual: c,
    selecionar,
    compartilhadas,
    eventos,
    erro,
    docs,
  } = estado;
  const [nome, set] = useState(""),
    [codigo, digitar] = useState(""),
    [msg, aviso] = useState(""),
    [remover, confirmar] = useState(""),
    [ocupado, travar] = useState(false);
  const gm = c?.mestre === uid;
  const fichas = [...proprias, ...compartilhadas].filter(
    (r) => r.f.mesa === c?.id,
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
  return (
    <div className="painel">
      {erro && <p role="alert">{erro}</p>}
      {rede && (
        <details open={!mesas.length}>
          <summary>Criar campanha ou entrar com código</summary>
          <fieldset disabled={ocupado || !!erro} className="duo">
            <div>
              <Campo titulo="Nome da campanha" valor={nome} set={set} />
              <button
                disabled={!nome.trim()}
                onClick={() =>
                  executar(async () => {
                    selecionar(await rede.criar(nome.trim(), uid));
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
                    selecionar(id);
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
      {rede && c && (
        <>
          <div className="duo">
            <label>
              Campanha
              <select
                value={c.id}
                onChange={(e) => {
                  selecionar(e.target.value);
                  aviso("");
                }}
              >
                {mesas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} · {m.mestre === uid ? "Mestre" : "Jogador"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Círculo atual
              <select
                disabled={!gm}
                value={c.circulo}
                onChange={(e) =>
                  executar(() => rede.circulo(c, +e.target.value))
                }
              >
                {circulos.map((v, i) => (
                  <option key={v} value={i + 1}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {gm && (
            <details>
              <summary>
                <Users /> Participantes · {c.membros.length}
              </summary>
              <p>Compartilhe o convite apenas com quem vai jogar.</p>
              <code>{c.id}</code>
              <button
                className="wide"
                onClick={() =>
                  executar(async () => {
                    await navigator.clipboard.writeText(c.id);
                    aviso("Convite copiado.");
                  })
                }
              >
                <Copy />
                Copiar convite
              </button>
              {c.membros
                .filter((x) => x !== uid)
                .map((x) => (
                  <div className="row attr" key={x}>
                    {fichas.find((r) => r.dono === x)?.f.nome ||
                      "Jogador " + x.slice(0, 6)}
                    <button onClick={() => confirmar(x)}>Remover</button>
                  </div>
                ))}
              {remover && (
                <Janela titulo="Remover jogador?" fechar={() => confirmar("")}>
                  <p>
                    Ele perde o acesso à campanha e não poderá voltar com este
                    convite.
                  </p>
                  <button
                    className="wide"
                    onClick={() =>
                      executar(async () => {
                        await rede.remover(c, remover);
                        confirmar("");
                      })
                    }
                  >
                    Confirmar remoção
                  </button>
                </Janela>
              )}
            </details>
          )}
          <div className="duo">
            <article>
              <h3>Rolagens ao vivo</h3>
              <Historico
                dados={[]}
                extras={eventos.filter((x) => x.mesa === c.id)}
              />
            </article>
            <article>
              <h3>Sobreviventes · {fichas.length}</h3>
              <p>Use Acesso na sua ficha para vinculá-la à campanha.</p>
              {fichas.map((r) => {
                const f = r.f;
                return (
                  <button
                    className="line resumo"
                    key={r.dono + f.id}
                    onClick={() => abrir(r)}
                  >
                    <span>
                      <strong>
                        {f.nome} {f.privada && <LockKeyhole />}
                      </strong>
                      <small>
                        {f.pv}/{maxPV(f)} PV · {f.adv}/5 PA · Exposição{" "}
                        {f.exposicao}/6
                      </small>
                      <small>Traços · {f.tracos.join(", ") || "—"}</small>
                      <small>
                        Traumas ·{" "}
                        {marcas(f)
                          .map((x) => x.nome + (x.perdida ? " (perdido)" : ""))
                          .join(", ") || "—"}
                      </small>
                    </span>
                  </button>
                );
              })}
              {gm && <Caderno key={c.id} {...{ c, rede, docs, executar }} />}
            </article>
          </div>
        </>
      )}
      <details>
        <summary>Em breve</summary>
        <p>
          Mapas de investigação, iniciativa automática, fichas de criaturas com
          ataques roláveis e capas de campanha.
        </p>
      </details>
    </div>
  );
}
