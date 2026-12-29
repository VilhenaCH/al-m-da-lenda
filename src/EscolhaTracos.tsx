import { Insignia } from "./Insignia";
import { useState } from "react";
import { Search, Plus, Minus, Check, ChevronDown } from "./Icones";
import { Janela, type Editor } from "./ui";
import {
  tracos,
  traumas,
  grau,
  aumentos,
  marcas,
  chave,
} from "./regras/identidade";

export function Catalogo({
  trauma,
  ocupados = [],
  selecionado,
  escolher,
  fechar,
}: {
  trauma: boolean;
  ocupados?: string[];
  selecionado?: string;
  escolher: (nome: string) => void;
  fechar: () => void;
}) {
  const [q, buscar] = useState(""),
    [categoria, filtrar] = useState("");
  const lista = trauma ? traumas : tracos;
  const visiveis = lista.filter(
    (t) =>
      (!categoria || ("categoria" in t && t.categoria === categoria)) &&
      chave(t.nome + " " + t.texto).includes(chave(q)),
  );
  const tipo = trauma ? "trauma" : "traço";
  return (
    <Janela titulo={"Escolher " + tipo} fechar={fechar}>
      <div className="identidade-jogo selecao-marcas">
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label={"Buscar " + tipo}
            placeholder={"Buscar " + tipo}
            value={q}
            onChange={(e) => buscar(e.target.value)}
          />
        </label>
        {trauma && (
          <select
            aria-label="Categoria de trauma"
            value={categoria}
            onChange={(e) => filtrar(e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {Array.from(new Set(traumas.map((t) => t.categoria))).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
        <small aria-live="polite">
          {visiveis.length} de {lista.length} {tipo}s
        </small>
        <div className="opcoes-marcas">
          {visiveis.map((t) => {
            const ocupado = ocupados.some((n) => chave(t.nome) === chave(n));
            return (
              <button
                key={t.nome}
                disabled={ocupado}
                aria-pressed={trauma ? t.nome === selecionado : undefined}
                onClick={() => escolher(t.nome)}
              >
                <span>
                  {!trauma && <Insignia nome={t.nome} grau={1} />}
                  <strong>{t.nome}</strong>
                  {ocupado || selecionado === t.nome ? <Check /> : <Plus />}
                </span>
                <small>
                  {"categoria" in t
                    ? t.categoria
                    : t.proposta
                      ? "Habilidade proposta"
                      : "Confirmado"}
                </small>
                <span>{t.texto}</span>
              </button>
            );
          })}
          {!visiveis.length && <p>Nenhum resultado. Tente outro termo.</p>}
        </div>
      </div>
    </Janela>
  );
}

export function Graus({
  f,
  alterar,
  trocar,
}: Editor & { trocar?: (i: number) => void }) {
  const livres = 2 - aumentos(f);
  return (
    <div className="distribuir">
      <strong role="status">Aumentos disponíveis · {livres}/2</strong>
      {f.tracos.map((nome, i) => {
        const g = grau(f, i);
        function mudar(n: number) {
          alterar({
            graus: f.tracos.map((_, j) => (i === j ? n : grau(f, j))),
          });
        }
        return (
          <div className="linha-grau" key={i}>
            {trocar ? (
              <button className="selecionar-traco" onClick={() => trocar(i)}>
                {nome && <Insignia nome={nome} grau={g} />}
                {nome || "Escolher traço " + (i + 1)}
                <ChevronDown />
              </button>
            ) : (
              <strong>{nome}</strong>
            )}
            <button
              aria-label={"Reduzir grau de " + nome}
              disabled={g <= 1}
              onClick={() => mudar(g - 1)}
            >
              <Minus />
            </button>
            <span>
              Grau {g}
              <small>d{g * 2 + 2}</small>
            </span>
            <button
              aria-label={"Aumentar grau de " + nome}
              disabled={!nome || g >= 3 || livres <= 0}
              onClick={() => mudar(g + 1)}
            >
              <Plus />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function EscolhaTracos({ f, alterar }: Editor) {
  const [alvo, abrir] = useState<number | "trauma" | "reduzir">();
  const cinco = f.tracos.length === 5;
  const inicial = marcas(f)[0]?.nome;
  function reduzir() {
    alterar({
      tracos: f.tracos.slice(0, 4),
      graus: f.graus?.slice(0, 4) ?? [],
      marcas: [],
      traumas: "",
    });
    abrir(undefined);
  }
  return (
    <div className="identidade-jogo construir">
      <div className="modos-tracos">
        <button
          aria-pressed={!cinco}
          onClick={() => {
            if (cinco) {
              if (inicial || f.tracos[4]) abrir("reduzir");
              else reduzir();
            }
          }}
        >
          4 traços
        </button>
        <button
          aria-pressed={cinco}
          onClick={() => {
            if (!cinco) alterar({ tracos: [...f.tracos, ""] });
          }}
        >
          5 traços + 1 trauma
        </button>
      </div>
      {cinco && (
        <>
          <p>
            O trauma pode se manifestar na primeira cena e conta para o limite
            de quatro.
          </p>
          <button className="wide" onClick={() => abrir("trauma")}>
            {inicial || "Escolher trauma"}
            <ChevronDown />
          </button>
        </>
      )}
      <Graus {...{ f, alterar }} trocar={abrir} />
      <p>
        O grau indica quantas vezes você pode ativar o traço na cena e qual dado
        pedir ao mestre.
      </p>
      {alvo === "reduzir" ? (
        <Janela
          titulo="Voltar a quatro traços?"
          fechar={() => abrir(undefined)}
        >
          <p>
            O quinto traço e o trauma sairão da seleção. Os aumentos desse traço
            serão devolvidos.
          </p>
          <div className="actions">
            <button onClick={() => abrir(undefined)}>Cancelar</button>
            <button type="button" onClick={reduzir}>
              Remover seleção extra
            </button>
          </div>
        </Janela>
      ) : (
        alvo !== undefined && (
          <Catalogo
            trauma={alvo === "trauma"}
            selecionado={inicial}
            ocupados={
              alvo === "trauma" ? [] : f.tracos.filter((_, j) => j !== alvo)
            }
            escolher={(nome) => {
              alterar(
                alvo === "trauma"
                  ? {
                      marcas:
                        nome === inicial ? [] : [{ nome, perdida: false }],
                      traumas: "",
                    }
                  : { tracos: f.tracos.map((t, j) => (j === alvo ? nome : t)) },
              );
              abrir(undefined);
            }}
            fechar={() => abrir(undefined)}
          />
        )
      )}
    </div>
  );
}
