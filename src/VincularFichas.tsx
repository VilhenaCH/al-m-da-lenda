import { canais } from "./campanha";
import { useState } from "react";
import { Check, LockKeyhole, Plus, Users } from "./Icones";
import type { Remota } from "./campanha";
import { Avatar } from "./Fotos";
import { Janela, normal } from "./ui";

export type Propria = Remota & { salvando?: boolean };
export type Vincular = (ids: string[], privada: boolean) => void;

export function VincularFichas({
  nome,
  fichas,
  vincular,
}: {
  nome: string;
  fichas: Propria[];
  vincular: Vincular;
}) {
  const [aberta, abrir] = useState(false);
  const [selecao, selecionar] = useState<string[]>([]);
  const [consulta, buscar] = useState("");
  const [privada, privar] = useState(true);
  const livres = fichas.filter(({ f }) => f.pronta && !f.mesa);
  const visiveis = livres.filter(({ f }) =>
    normal(f.nome + " " + f.origem).includes(normal(consulta.trim())),
  );
  const aptas = livres.filter(
    ({ f, salvando }) => !salvando && !f.notas && selecao.includes(f.id),
  );
  function fechar() {
    abrir(false);
    selecionar([]);
    buscar("");
    privar(true);
  }
  return (
    <>
      <button className="adicionar-ficha" onClick={() => abrir(true)}>
        <Plus /> Adicionar ficha
      </button>
      {aberta && (
        <Janela titulo="Minhas fichas" fechar={fechar}>
          <div className="vincular-fichas">
            <p>
              Campanha · <strong>{nome}</strong>
            </p>
            {!livres.length ? (
              <>
                <p>Você não tem fichas finalizadas sem campanha.</p>
                <p>
                  Em <strong>Sobreviventes</strong>, finalize uma ficha ou abra
                  uma já vinculada e use <strong>⋯ → Acesso</strong> para mudar
                  de campanha.
                </p>
                <button className="wide" onClick={fechar}>
                  Voltar à mesa
                </button>
              </>
            ) : (
              <>
                <input
                  type="search"
                  aria-label="Buscar nas minhas fichas"
                  placeholder="Buscar por nome ou origem"
                  value={consulta}
                  onChange={(e) => buscar(e.target.value)}
                />
                <div className="lista-vinculos">
                  {!visiveis.length && <p>Nenhuma ficha encontrada.</p>}
                  {visiveis.map(({ f, salvando }) => {
                    const marcada = selecao.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        className="opcao-vinculo"
                        disabled={salvando || !!f.notas}
                        aria-pressed={marcada}
                        aria-label={f.nome + " · " + f.origem}
                        onClick={() =>
                          selecionar(
                            marcada
                              ? selecao.filter((id) => id !== f.id)
                              : [...selecao, f.id],
                          )
                        }
                      >
                        <Avatar src={f.foto} nome={f.nome} />
                        <span>
                          <strong>{f.nome}</strong>
                          <small>
                            {f.origem}
                            {f.notas ? " · Transferência da nota pendente" : ""}
                          </small>
                        </span>
                        <span className="marca-vinculo">
                          {marcada && <Check />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div
                  className="acesso-vinculo"
                  role="group"
                  aria-label="Quem pode ver as fichas"
                >
                  <button aria-pressed={privada} onClick={() => privar(true)}>
                    <LockKeyhole />
                    {canais.eu}
                  </button>
                  <button aria-pressed={!privada} onClick={() => privar(false)}>
                    <Users />
                    {canais.grupo}
                  </button>
                </div>
                <small>
                  {privada
                    ? "As fichas ficam privadas."
                    : "Os jogadores verão as fichas, inclusive as anotações."}{" "}
                  Só você pode editar.
                </small>
                <button
                  className="primary wide"
                  disabled={!aptas.length || aptas.length !== selecao.length}
                  onClick={() => {
                    vincular(
                      aptas.map(({ f }) => f.id),
                      privada,
                    );
                    fechar();
                  }}
                >
                  Adicionar à campanha
                  {aptas.length ? " (" + aptas.length + ")" : ""}
                </button>
              </>
            )}
          </div>
        </Janela>
      )}
    </>
  );
}
