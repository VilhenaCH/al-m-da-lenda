import { useState, useLayoutEffect, useRef } from "react";
import { useAjustes } from "./Ajustes";
import { Busca } from "./Busca";
import { Check, ArrowLeft, TrendingUp } from "./Icones";
import { Janela, normal, type Editor } from "./ui";
import { chaveIntervalo, definir, vagas, vantagens } from "./regras/vantagens";
import "./playtest.css";
import { Insignia, estados, curto, type Estado } from "./Insignia";
import { Combinar } from "./Coordenar";
import { sinal, situacao, prazo, retirarVantagem } from "./regras/vantagens";
import { ConfirmarAcao } from "./ConfirmarAcao";

function Escolher({
  f,
  alterar,
  indice,
  mestre,
  interludio,
  fechar,
}: Editor & {
  indice: number;
  mestre?: boolean;
  interludio: boolean;
  fechar: () => void;
}) {
  const [q, buscar] = useState(""),
    [nome, ver] = useState(""),
    [fixa, fixar] = useState(false),
    [somar, acumular] = useState(""),
    [erro, avisar] = useState("");
  const { suave } = useAjustes();
  const painel = useRef<HTMLDivElement>(null);
  const altura = useRef<number | null>(null);
  function exibir(n: string) {
    altura.current = painel.current?.getBoundingClientRect().height ?? null;
    ver(n);
  }
  const origem = useRef<HTMLButtonElement | null>(null);
  const voltar = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (nome) voltar.current?.focus({ preventScroll: true });
    else origem.current?.focus({ preventScroll: true });
    const el = painel.current;
    const de = altura.current;
    altura.current = null;
    if (!el || !el.animate || !suave || de === null) return;
    const ate = el.getBoundingClientRect().height;
    if (Math.abs(ate - de) < 1) return;
    const anim = el.animate([{ height: de + "px" }, { height: ate + "px" }], {
      duration: 180,
      easing: "cubic-bezier(.2,.75,.22,1)",
    });
    return () => anim.cancel();
  }, [nome, suave]);
  const antiga = f.vantagens?.[indice];
  const troca = f.pronta && !!antiga;
  const atual = vantagens.find((v) => v.nome === nome);
  const lista = vantagens.filter(
    (v) =>
      !f.vantagens?.includes(v.nome) &&
      normal([v.nome, curto(v.nome), v.texto].join(" ")).includes(
        normal(q.trim()),
      ),
  );
  const combinar = nome === "Treino Pesado" && f.origem === "Marombeiro";
  function escolher() {
    try {
      const base = f.pronta
        ? f
        : { ...f, vantagens: [], permanentes: [], somarTreino: false };
      alterar(
        definir(base, indice, nome, fixa, somar === "sim", interludio, mestre),
      );
      fechar();
    } catch (e) {
      avisar((e as Error).message);
    }
  }
  return (
    <Janela titulo={troca ? "Trocar Vantagem" : "Vantagens"} fechar={fechar}>
      <div
        className="seletor-vantagens"
        ref={painel}
        onKeyDown={(e) => {
          if (atual && e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            exibir("");
          }
        }}
      >
        <div className="galeria-vantagens" hidden={!!atual}>
          <Busca
            nome="Buscar Vantagem"
            dica="Nome ou efeito"
            valor={q}
            mudar={buscar}
          />
          <div
            className="grade-insignias mostruario"
            role="group"
            aria-label="Vantagens disponíveis"
          >
            {lista.map((v) => (
              <button
                type="button"
                key={v.nome}
                className="peca"
                aria-label={v.nome}
                title={v.nome + " · " + v.texto}
                onClick={(e) => {
                  origem.current = e.currentTarget;
                  exibir(v.nome);
                  fixar(false);
                  acumular("");
                  avisar("");
                }}
              >
                <Insignia nome={v.nome} />
                <span>{curto(v.nome)}</span>
              </button>
            ))}
            {!lista.length && <p role="status">Nenhuma Vantagem encontrada.</p>}
          </div>
        </div>
        {atual && (
          <div className="prever-vantagem">
            <button
              type="button"
              className="voltar-galeria"
              ref={voltar}
              aria-label="Voltar às Vantagens"
              onClick={() => exibir("")}
            >
              <ArrowLeft />
              Voltar
            </button>
            <div className="arte-escolha">
              <Insignia nome={nome} />
              <h3>{atual.nome}</h3>
            </div>
            {troca && (
              <strong className="substituida">
                Substitui {antiga}
                {f.permanentes?.includes(antiga) ? " · permanente" : ""}
              </strong>
            )}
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
            <label className="fixar-vantagem">
              <input
                type="checkbox"
                checked={fixa}
                onChange={(e) => fixar(e.target.checked)}
              />{" "}
              Permanente por decisão da mesa
            </label>
            <button
              type="button"
              className="wide primary"
              disabled={combinar && !somar}
              onClick={escolher}
            >
              {mestre
                ? troca
                  ? "Forçar troca"
                  : "Confirmar concessão"
                : troca
                  ? "Confirmar troca"
                  : "Confirmar Vantagem"}{" "}
              <Check />
            </button>
            {erro && <p role="alert">{erro}</p>}
          </div>
        )}
      </div>
    </Janela>
  );
}

export function Vantagens({
  f,
  alterar,
  interludio = false,
  leitura = false,
  mestre = false,
  dona = false,
  sessao = 1,
}: Editor & {
  interludio?: boolean;
  leitura?: boolean;
  mestre?: boolean;
  dona?: boolean;
  sessao?: number;
}) {
  const [menu, opcoes] = useState(false);
  const [i, abrir] = useState<number>(),
    [det, ver] = useState<{ j: number; nome: string }>();
  const lista = vagas(f),
    pendente = lista.includes(""),
    usado = f.avancos?.includes(chaveIntervalo(f));
  const pode =
    !leitura && (mestre || !f.pronta || (!usado && interludio && !pendente));
  const v =
    det && lista[det.j] === det.nome
      ? vantagens.find((x) => x.nome === det.nome)
      : undefined;
  const fechar = () => ver(undefined);
  const maromba = f.origem === "Marombeiro" && lista.includes("Treino Pesado");
  return (
    <section className="vantagens" aria-label="Vantagens">
      <div className="row">
        <h3>
          <TrendingUp />
          {f.pronta ? "Vantagens" : "Vantagem inicial"}
        </h3>
        <strong>{lista.filter(Boolean).length} / 6</strong>
      </div>
      <div className="grade-insignias">
        {Array.from({ length: 6 }, (_, j) => {
          const nome = lista[j],
            aIdentificar = nome === "",
            novo = !pendente && j === lista.length && (f.pronta || !j);
          const disponivel = !leitura && (aIdentificar || (novo && pode));
          const fixa = !!f.permanentes?.includes(nome),
            estado = sinal(f, nome, sessao);
          const titulo = nome
            ? [nome, estado, fixa ? "Permanente" : "Trocável"].join(" · ")
            : disponivel
              ? aIdentificar && lista.length > 1
                ? "Identificar Vantagem " + (j + 1)
                : mestre
                  ? "Conceder Vantagem"
                  : f.pronta && !aIdentificar
                    ? "Adicionar Vantagem"
                    : "Escolher Vantagem"
              : "Encaixe vazio " + (j + 1);
          return (
            <button
              type="button"
              key={j}
              className="peca"
              aria-label={titulo}
              title={
                nome
                  ? [titulo, vantagens.find((v) => v.nome === nome)?.texto]
                      .filter(Boolean)
                      .join(" · ")
                  : titulo
              }
              disabled={!nome && !disponivel}
              onClick={() => (nome ? ver({ j, nome }) : abrir(j))}
            >
              <Insignia nome={nome || ""} fixa={fixa} estado={estado} />
              {nome ? (
                <span>{curto(nome)}</span>
              ) : (
                disponivel && <b aria-hidden="true">+</b>
              )}
            </button>
          );
        })}
      </div>
      {maromba && !f.pronta && (
        <label>
          Treino Pesado com Marombeiro
          <select
            value={f.somarTreino == null ? "" : f.somarTreino ? "sim" : "nao"}
            onChange={(e) =>
              alterar({
                somarTreino: e.target.value ? e.target.value === "sim" : null,
              })
            }
          >
            <option value="">Escolha com o mestre</option>
            <option value="nao">Só um aumento</option>
            <option value="sim">Dois aumentos, até d12</option>
          </select>
        </label>
      )}
      {f.pronta && !f.mesa && !leitura && (
        <button
          aria-pressed={!!f.interludioSolo}
          onClick={() => alterar({ interludioSolo: !f.interludioSolo })}
        >
          {f.interludioSolo ? "Encerrar Interlúdio" : "Abrir Interlúdio"}
        </button>
      )}
      {pode && f.pronta && !mestre && interludio && (
        <>
          <button className="wide" onClick={() => opcoes(true)}>
            Interlúdio · Adicionar ou trocar Vantagem
          </button>
          {menu && (
            <Janela
              titulo="Vantagem do Interlúdio"
              fechar={() => opcoes(false)}
            >
              <div className="acoes-marca">
                {lista.length < 6 && (
                  <button
                    onClick={() => {
                      opcoes(false);
                      abrir(lista.length);
                    }}
                  >
                    Adicionar nova Vantagem
                  </button>
                )}
                {lista.map(
                  (n, j) =>
                    !f.permanentes?.includes(n) && (
                      <button
                        key={j}
                        onClick={() => {
                          opcoes(false);
                          abrir(j);
                        }}
                      >
                        Trocar {n}
                      </button>
                    ),
                )}
                {lista.length >= 6 &&
                  lista.every((n) => f.permanentes?.includes(n)) && (
                    <p>Todos os espaços são permanentes.</p>
                  )}
              </div>
            </Janela>
          )}
        </>
      )}
      {f.pronta && !leitura && !mestre && (pendente || usado) && (
        <small>
          {pendente
            ? "Identifique as escolhas antigas nos espaços marcados."
            : "Escolha já feita nesta cena."}
        </small>
      )}
      {det && v && (
        <Janela titulo={v.nome} fechar={fechar}>
          <Detalhe
            {...{ f, alterar, mestre, dona, sessao, leitura, fechar }}
            v={v}
            j={det.j}
            trocar={
              pode && (mestre || !f.pronta || !f.permanentes?.includes(v.nome))
                ? () => {
                    fechar();
                    abrir(det.j);
                  }
                : undefined
            }
          />
        </Janela>
      )}
      {i !== undefined && !leitura && (pode || lista[i] === "") && (
        <Escolher
          {...{ f, alterar, indice: i, interludio, mestre }}
          fechar={() => abrir(undefined)}
        />
      )}
    </section>
  );
}
function Detalhe({
  f,
  alterar,
  mestre,
  dona,
  sessao,
  leitura,
  fechar,
  v,
  j,
  trocar,
}: Editor & {
  mestre: boolean;
  dona: boolean;
  sessao: number;
  leitura: boolean;
  fechar: () => void;
  v: (typeof vantagens)[number];
  j: number;
  trocar?: () => void;
}) {
  const nome = v.nome,
    fixa = f.permanentes?.includes(nome),
    { estado, motivo, manual } = situacao(f, nome, sessao);
  const validade = manual ? f.sinais?.[nome]?.prazo : undefined;
  const [tempo, durar] = useState(
    validade === ""
      ? "Até remover"
      : validade?.includes("#")
        ? "Sessão"
        : "Cena",
  );
  const [novo, marcar] = useState<Estado | "Automático">(
    manual ? estado : "Automático",
  );
  function enviar(p: Parameters<typeof alterar>[0]) {
    alterar(p);
    fechar();
  }
  function ajustar() {
    const sinais = { ...f.sinais };
    if (novo === "Automático") delete sinais[nome];
    else sinais[nome] = { estado: novo, prazo: prazo(f, sessao, tempo) };
    enviar({ sinais });
  }
  return (
    <div className="detalhe-selo">
      <div className="arte-escolha">
        <Insignia {...{ nome, fixa, estado }} />
        <strong>
          {estado} · {fixa ? "Permanente" : "Trocável"}
        </strong>
      </div>
      {motivo && <small className="motivo-insignia">{motivo}</small>}
      <p>{v.texto}</p>{" "}
      {f.pronta && (mestre || dona) && <Combinar nome={v.nome} f={f} />}
      {nome === "Família" && (
        <small>O mestre pode fixar o acordo em Anotações.</small>
      )}
      {nome === "Até Quebrar" &&
        f.itens
          .filter((x) => x.resistiuQuebra)
          .map((x, k) => <small key={k}>{x.nome} · proteção usada</small>)}
      {nome === "Treino Pesado" && f.origem === "Marombeiro" && (
        <small>
          {f.somarTreino ? "Dois aumentos" : "Um aumento"} · teto d12
        </small>
      )}
      {!leitura && (
        <>
          {dona && nome === "Eu Pago a Conta" && (
            <button
              className="primary"
              disabled={f.adv < 1}
              onClick={() => enviar({ adv: f.adv - 1 })}
            >
              Assumir por 1 PA
            </button>
          )}
          {f.pronta && (mestre || !f.mesa) && (
            <details>
              <summary>Ajustar estado</summary>
              <label>
                Marca visual
                <select
                  value={novo}
                  onChange={(e) => marcar(e.target.value as typeof novo)}
                >
                  {["Automático", ...estados].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              {novo !== "Automático" && (
                <label>
                  Duração
                  <select value={tempo} onChange={(e) => durar(e.target.value)}>
                    <option>Cena</option>
                    {f.mesa && <option>Sessão</option>}
                    <option>Até remover</option>
                  </select>
                </label>
              )}
              <button onClick={ajustar}>Aplicar marca</button>
            </details>
          )}
          {mestre && (
            <button
              onClick={() =>
                enviar({
                  permanentes: fixa
                    ? f.permanentes?.filter((n) => n !== nome)
                    : [...(f.permanentes ?? []), nome],
                })
              }
            >
              {fixa ? "Liberar troca" : "Tornar permanente"}
            </button>
          )}
          {trocar && <button onClick={trocar}>Trocar Vantagem</button>}
          {mestre && (
            <ConfirmarAcao
              titulo={"Retirar " + nome + "?"}
              contexto={f}
              icone={<Insignia nome={nome} />}
              executar={() => enviar(retirarVantagem(f, j))}
            >
              Retirar Vantagem
            </ConfirmarAcao>
          )}
        </>
      )}
    </div>
  );
}
