import { useState } from "react";
import { Busca } from "./Busca";
import { Check, ChevronRight, LockKeyhole, Plus, TrendingUp } from "./Icones";
import { Presenca, Expansao } from "./Movimento";
import { Segurar } from "./Segurar";
import { Janela, normal, type Editor } from "./ui";
import { chaveIntervalo, definir, vagas, vantagens } from "./regras/vantagens";
import "./playtest.css";

function Escolher({
  f,
  alterar,
  indice,
  interludio,
  fechar,
}: Editor & { indice: number; interludio: boolean; fechar: () => void }) {
  const [q, buscar] = useState(""),
    [nome, ver] = useState(""),
    [fixa, fixar] = useState(false),
    [somar, acumular] = useState(""),
    [erro, avisar] = useState("");
  const antiga = f.vantagens?.[indice];
  const troca = f.pronta && !!antiga;
  const atual = vantagens.find((v) => v.nome === nome);
  const lista = vantagens.filter(
    (v) =>
      !f.vantagens?.includes(v.nome) &&
      normal(v.nome + " " + v.texto).includes(normal(q.trim())),
  );
  const combinar = nome === "Treino Pesado" && f.origem === "Marombeiro";
  function escolher() {
    try {
      const base = f.pronta
        ? f
        : { ...f, vantagens: [], permanentes: [], somarTreino: false };
      alterar(definir(base, indice, nome, fixa, somar === "sim", interludio));
      fechar();
    } catch (e) {
      avisar((e as Error).message);
    }
  }
  return (
    <Janela
      titulo={troca ? "Trocar " + antiga : "Escolher Vantagem"}
      fechar={fechar}
    >
      <div className="escolher-regra">
        <small>
          Playtest 01 ·{" "}
          {troca
            ? "Uma troca por Interlúdio"
            : "Cada escolha ocupa um dos seis espaços."}
        </small>
        <Presenca>
          {atual && (
            <Expansao key="preview">
              <div className="efeito">
                <strong>{atual.nome}</strong>
                <p>{atual.texto}</p>
                {combinar && (
                  <label>
                    Combinação com Marombeiro · decisão da mesa
                    <select
                      value={somar}
                      onChange={(e) => acumular(e.target.value)}
                    >
                      <option value="">Escolha com o mestre</option>
                      <option value="nao">Só um aumento</option>
                      <option value="sim">Dois aumentos, até d12</option>
                    </select>
                  </label>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={fixa}
                    onChange={(e) => fixar(e.target.checked)}
                  />{" "}
                  Permanente por decisão da mesa
                </label>
                {troca ? (
                  <Segurar
                    className="wide primary"
                    contexto={f}
                    disabled={combinar && !somar}
                    executar={escolher}
                  >
                    Confirmar troca
                  </Segurar>
                ) : (
                  <button
                    className="wide primary"
                    disabled={combinar && !somar}
                    onClick={escolher}
                  >
                    Confirmar Vantagem <Check />
                  </button>
                )}
                {erro && <p role="alert">{erro}</p>}
              </div>
            </Expansao>
          )}
        </Presenca>
        <Busca
          nome="Buscar Vantagem"
          dica="Nome ou efeito"
          valor={q}
          mudar={buscar}
        />
        <div className="lista-regras">
          {lista.map((v) => (
            <button
              key={v.nome}
              aria-pressed={nome === v.nome}
              onClick={() => {
                ver(v.nome);
                fixar(false);
                acumular("");
                avisar("");
              }}
            >
              {v.nome}
              {nome === v.nome ? <Check /> : <ChevronRight />}
            </button>
          ))}
          {!lista.length && <p>Nenhuma Vantagem encontrada.</p>}
        </div>
      </div>
    </Janela>
  );
}

export function Vantagens({
  f,
  alterar,
  interludio = false,
  leitura = false,
}: Editor & { interludio?: boolean; leitura?: boolean }) {
  const [i, abrir] = useState<number>();
  const lista = vagas(f),
    pendente = lista.includes(""),
    usado = f.avancos?.includes(chaveIntervalo(f));
  const pode = !leitura && (!f.pronta || (!usado && interludio && !pendente));
  const blocos = lista.filter(Boolean).length;
  return (
    <section className="vantagens" aria-label="Vantagens">
      <div className="row">
        <h3>
          <TrendingUp /> {f.pronta ? "Vantagens" : "Vantagem inicial"}
        </h3>
        <strong>{blocos} / 6</strong>
      </div>
      <div className="trilha-vantagens" aria-hidden>
        {Array.from({ length: 6 }, (_, j) => (
          <i key={j} data-ativa={j < blocos} />
        ))}
      </div>
      {f.pronta && !f.mesa && !leitura && (
        <button
          aria-pressed={!!f.interludioSolo}
          onClick={() => alterar({ interludioSolo: !f.interludioSolo })}
        >
          {f.interludioSolo ? "Encerrar Interlúdio" : "Abrir Interlúdio"}
        </button>
      )}
      {f.pronta && (
        <small>
          {pendente
            ? "Identifique as escolhas da ficha. Isto preserva o avanço do Interlúdio."
            : usado
              ? "Escolha já feita nesta cena."
              : interludio
                ? "Interlúdio · adicione ou troque uma Vantagem."
                : "Aguarde o Interlúdio para adicionar ou trocar."}
        </small>
      )}
      {lista.map((nome, j) => {
        const v = vantagens.find((x) => x.nome === nome);
        const fixa = f.permanentes?.includes(nome);
        return v ? (
          <div key={j} className="efeito">
            <strong>{nome}</strong>
            {fixa && (
              <small>
                <LockKeyhole /> Permanente
              </small>
            )}
            <p>{v.texto}</p>
            {nome === "Família" && (
              <small>
                Combine o saldo e a autorização com o grupo. Os marcadores de PA
                são individuais.
              </small>
            )}
            {nome === "Treino Pesado" &&
              f.origem === "Marombeiro" &&
              (f.pronta ? (
                <small>
                  {f.somarTreino ? "Dois aumentos" : "Um aumento"} · teto d12
                </small>
              ) : (
                <label>
                  Combinação com Marombeiro · decisão da mesa
                  <select
                    value={
                      f.somarTreino == null ? "" : f.somarTreino ? "sim" : "nao"
                    }
                    onChange={(e) =>
                      alterar({
                        somarTreino: e.target.value
                          ? e.target.value === "sim"
                          : null,
                      })
                    }
                  >
                    <option value="">Escolha com o mestre</option>
                    <option value="nao">Só um aumento</option>
                    <option value="sim">Dois aumentos, até d12</option>
                  </select>
                </label>
              ))}
            {pode && (!fixa || !f.pronta) && (
              <button onClick={() => abrir(j)}>Trocar Vantagem</button>
            )}
          </div>
        ) : (
          !leitura && (
            <button className="wide" key={j} onClick={() => abrir(j)}>
              <Plus />
              {lista.length === 1
                ? "Escolher Vantagem"
                : "Identificar Vantagem " + (j + 1)}
            </button>
          )
        );
      })}
      {pode && !pendente && f.pronta && lista.length < 6 && (
        <button className="wide" onClick={() => abrir(lista.length)}>
          <Plus />
          Adicionar Vantagem
        </button>
      )}
      {i !== undefined && !leitura && (
        <Escolher
          {...{ f, alterar, indice: i, interludio }}
          fechar={() => abrir(undefined)}
        />
      )}
    </section>
  );
}
