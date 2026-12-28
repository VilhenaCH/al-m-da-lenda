import { Insignia } from "./Insignia";
import { Vantagens } from "./Vantagens";
import { Grade, useIndicador } from "./Transicoes";
import { EscolhaTracos } from "./EscolhaTracos";
import { grau, marcas } from "./regras/identidade";
import { imagemSegura } from "./Fotos";
import { SeloHabilidade } from "./Icones";
import { IconeAtributo } from "./IconeAtributo";
import { PoderCriacao, Destaques } from "./Origem";
import { Cena } from "./Paisagem";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  LockKeyhole,
  Search,
  X,
} from "./Icones";
import {
  atributos,
  habilidades,
  lista,
  militar,
  origens,
  type Origem,
  type Habilidade,
} from "./regras/catalogo";
import {
  dado,
  distribuir,
  escolher,
  etapas,
  finalizar,
  fixos,
  iniciais,
  maxPV,
  treino,
} from "./regras/ficha";
import {
  campos,
  chaves,
  Janela,
  normal,
  Perfil,
  Simbolo,
  type Editor,
} from "./ui";
const passos = [
  "Origem",
  "Atributos",
  "Habilidades",
  "Traços",
  "Toques finais",
  "Revisão",
];
const titulos = [
  "Escolha sua origem",
  "Distribua os dados",
  "Escolha quatro treinos livres",
  "Traços e trauma inicial",
  "Quem sobreviveu?",
  "Confira a ficha",
];
const dicas = [
  "Escolha uma origem e confirme os treinos.",
  "Use cada dado uma vez.",
  "Complete os treinos e o efeito da origem.",
  "Complete a seleção e distribua dois aumentos.",
  "Informe o nome e escolha uma Vantagem.",
];
function Escolha({ f, alterar }: Editor) {
  const [q, buscar] = useState(""),
    [o, ver] = useState<Origem>(),
    [s, marcar] = useState<Habilidade>();
  const filtradas = origens.filter((x) =>
    normal([x.name, x.power, x.fixed, ...x.options].join(" ")).includes(
      normal(q.trim()),
    ),
  );
  return (
    <>
      <div className="row heading">
        <h2>
          {titulos[0]} <small>{filtradas.length} / 15</small>
        </h2>
        <div className="search">
          <Search />
          <input
            aria-label="Buscar origem"
            placeholder="Buscar origem ou treino"
            value={q}
            onChange={(e) => buscar(e.target.value)}
          />
          {q && (
            <button aria-label="Limpar busca" onClick={() => buscar("")}>
              <X />
            </button>
          )}
        </div>
      </div>
      <Grade classe="grid origens" filtrando={!!q}>
        {filtradas.map((x) => {
          const ativo = f.origem === x.name;
          return (
            <button
              key={x.name}
              aria-pressed={ativo}
              className="origin"
              onClick={() => {
                ver(x);
                marcar(
                  ativo
                    ? (f.escolha ?? undefined)
                    : x.options.length === 1
                      ? x.options[0]
                      : undefined,
                );
              }}
            >
              <Simbolo nome={x.name} />
              <span>
                <strong>{x.name}</strong>
                <small>
                  {x.fixed}
                  {x.options.length === 1 ? " e Crime" : " + 1 escolha"}
                </small>
                <span className="power">{x.power}</span>
                <span className="sinopse">
                  <Destaques texto={x.resumo} />
                </span>
              </span>
              {ativo ? <Check /> : <ChevronRight />}
            </button>
          );
        })}
      </Grade>
      {!filtradas.length && (
        <p>Nenhum resultado. Tente outro nome ou treino.</p>
      )}
      {o && (
        <Janela titulo={o.name} fechar={() => ver(undefined)}>
          <PoderCriacao o={o} />
          <hr />
          <p>
            Treino fixo · <b>{o.fixed} d6</b>
          </p>
          {o.options.length === 1 ? (
            <p>
              Treino fixo · <b>Crime d6</b>
            </p>
          ) : (
            <>
              <h4>Escolha o segundo treino</h4>
              {o.options.map((t) => (
                <button
                  key={t}
                  className="line"
                  aria-pressed={s === t}
                  onClick={() => marcar(t)}
                >
                  {t} d6 {s === t && <Check />}
                </button>
              ))}
            </>
          )}
          {f.livres.some((t) => t === s || t === o.fixed) && (
            <p>
              Um treino livre passa a ser de origem. Escolha a substituição em
              Habilidades.
            </p>
          )}
          <button
            className="primary wide"
            disabled={!s}
            onClick={() => {
              alterar(escolher(f, o, s!));
              ver(undefined);
              buscar("");
            }}
          >
            Confirmar origem <Check />
          </button>
        </Janela>
      )}
    </>
  );
}
export function Criar({ f, alterar, sair }: Editor & { sair: () => void }) {
  const [i, visualizar] = useState(f.etapa);
  const ok = etapas(f),
    pendente = ok.indexOf(false),
    pronto = pendente === -1;
  const etapasRef = useIndicador<HTMLElement>(i);
  const ir = (n: number) => {
    visualizar(n);
    window.scrollTo(0, 0);
  };

  const contagem = [
    f.origem || "Nenhuma origem",
    f.dados.Corpo ? maxPV(f) + " PV" : "Corpo pendente",
    f.livres.length + " / 4 livres",
    f.tracos.filter((t) => t.trim()).length +
      " / " +
      f.tracos.length +
      " traços",
    f.nome || "Sem nome",
    pronto ? "Ficha completa" : "Há pendências",
  ][i];
  return (
    <>
      <Cena>
        <div className="wrap topo-criacao">
          <div className="eyebrow">
            {i > f.etapa
              ? "Prévia · " + passos[i]
              : "Etapa " + (i + 1) + " de 6"}
          </div>
          <h1>Novo sobrevivente</h1>
          <p>
            {i > f.etapa && (
              <strong className="previa">
                Rascunho na etapa {f.etapa + 1} · {passos[f.etapa]}. Use
                Continuar para avançar.{" "}
              </strong>
            )}
            {
              [
                "Escolha uma origem e confirme dois treinos.",
                "Ao escolher um dado já usado, os atributos trocam de dado.",
                "Os treinos de origem estão reservados. As demais habilidades começam em d4.",
                "Escolha quatro traços ou cinco com um trauma. Distribua dois aumentos de grau.",
                "Escolha uma Vantagem e informe o nome do sobrevivente.",
                i > f.etapa
                  ? ""
                  : "Revise as escolhas antes de começar a jogar.",
              ][i]
            }
          </p>
        </div>
      </Cena>
      <div className="wrap wizard">
        <nav ref={etapasRef} className="steps" aria-label="Etapas">
          {passos.map((p, j) => (
            <button
              key={p}
              aria-current={i === j ? "step" : undefined}
              onClick={() => ir(j)}
            >
              <span>{ok[j] ? <Check /> : j + 1}</span>
              {p}
            </button>
          ))}
        </nav>
        {i !== 0 && <h2 className="heading">{titulos[i]}</h2>}
        {i === 0 && <Escolha {...{ f, alterar }} />}
        {i === 1 && (
          <>
            {f.origem === "Marombeiro" && (
              <p>Corpo sobe um passo após a distribuição, até d12.</p>
            )}
            {atributos.map((a, k) => (
              <div key={a} className="row attr">
                <div>
                  <strong>
                    <IconeAtributo a={a} /> {a}{" "}
                    {dado(f, a) > 0 && "· d" + dado(f, a)}
                  </strong>
                  <small>
                    {
                      [
                        "Força e coordenação",
                        "Raciocínio e conhecimento",
                        "Coragem e persistência",
                        "Ataques e defesas",
                        "Influência e apoio",
                      ][k]
                    }
                  </small>
                </div>
                <div className="actions">
                  {iniciais.map((d) => (
                    <button
                      key={d}
                      aria-label={a + " d" + d}
                      aria-pressed={f.dados[a] === d}
                      onClick={() => alterar({ dados: distribuir(f, a, d) })}
                    >
                      d{d}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
        {i === 2 && (
          <>
            {!ok[0] && <button onClick={() => ir(0)}>Definir origem</button>}
            {f.origem === "Militar" && (
              <>
                <h3>Militar</h3>
                <p>
                  Escolha uma habilidade. Sem treino, o dado sobe de d4 para d6.
                  Com treino, de d6 para d8.
                </p>
                <div className="actions">
                  {militar.map((t) => (
                    <button
                      key={t}
                      aria-pressed={f.promocao === t}
                      onClick={() => alterar({ promocao: t })}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="grid">
              {lista.map((t) => {
                const fixo = fixos(f).includes(t),
                  livre = f.livres.includes(t);
                return (
                  <button
                    className="line"
                    key={t}
                    disabled={fixo || (!livre && f.livres.length === 4)}
                    aria-pressed={fixo || livre}
                    onClick={() =>
                      alterar({
                        livres: livre
                          ? f.livres.filter((x) => x !== t)
                          : [...f.livres, t],
                      })
                    }
                  >
                    <SeloHabilidade nome={t} />
                    <span>
                      {t}
                      <small>{habilidades[t]}</small>
                    </span>
                    {fixo ? <LockKeyhole /> : livre ? <Check /> : null} d
                    {treino(f, t)}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {i === 3 && <EscolhaTracos {...{ f, alterar }} />}
        {i === 4 && (
          <>
            <Vantagens {...{ f, alterar }} />
            <Perfil {...{ f, alterar }} />
          </>
        )}
        {i === 5 && (
          <>
            {!pronto && (
              <button onClick={() => ir(pendente)}>
                Corrigir · {passos[pendente]} <ArrowRight />
              </button>
            )}
            <div className="cols">
              <article>
                {imagemSegura(f.foto) && (
                  <img
                    src={f.foto}
                    alt="Foto do sobrevivente"
                    className="retrato-revisao"
                  />
                )}
                <h2>{f.nome || "Sem nome"}</h2>
                <p>
                  {f.origem || "Origem pendente"} ·{" "}
                  {ok[1] ? maxPV(f) + " PV" : "PV a definir"} · 0 PA
                </p>
                {atributos.map((a) => (
                  <p key={a}>
                    <IconeAtributo a={a} /> {a} ·{" "}
                    {dado(f, a) ? "d" + dado(f, a) : "A definir"}
                  </p>
                ))}
                <h3>Vantagem inicial</h3>
                <div className="arte-escolha">
                  <Insignia nome={f.vantagens?.[0] ?? ""} />
                  <p>{f.vantagens?.[0] || "Pendente"}</p>
                </div>
                <h3>Traços</h3>
                {f.tracos.map((t, j) => (
                  <p key={j}>
                    {t || "Pendente"} · Grau {grau(f, j)}
                  </p>
                ))}
                {marcas(f).map((m, j) => (
                  <p key={j}>Trauma · {m.nome}</p>
                ))}
              </article>
              <article>
                <h3>Treinos</h3>
                {lista
                  .filter((s) => treino(f, s) > 4)
                  .map((t) => (
                    <p key={t}>
                      {t} · d{treino(f, t)}
                    </p>
                  ))}
              </article>
              <article>
                {chaves.slice(1).map(
                  (k) =>
                    f[k] && (
                      <p key={k}>
                        <b>{campos[k]}</b>
                        <br />
                        {f[k]}
                      </p>
                    ),
                )}
              </article>
            </div>
          </>
        )}
      </div>
      <footer>
        <div className="wrap row">
          <button onClick={() => (i ? ir(i - 1) : sair())}>
            <ArrowLeft />
            {i ? "Voltar" : "Fichas"}
          </button>
          <div className="status" aria-live="polite">
            {contagem}
            {i < 5 && !ok[i] && <small>{dicas[i]}</small>}
          </div>
          <button
            className="primary"
            disabled={i < 5 ? !ok[i] : !pronto}
            onClick={() => {
              if (i < 5) {
                // Consultar uma etapa futura não permite saltar requisitos pendentes.
                if (i >= f.etapa && ok.slice(0, i + 1).every(Boolean))
                  alterar({ etapa: i + 1 });
                ir(i + 1);
              } else {
                alterar(finalizar(f));
                window.scrollTo(0, 0);
              }
            }}
          >
            {i === 5 ? "Finalizar" : "Continuar"}
            <ArrowRight />
          </button>
        </div>
      </footer>
    </>
  );
}
