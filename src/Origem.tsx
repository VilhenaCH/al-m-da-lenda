import { BookOpen } from "./Icones";
import type { Origem } from "./regras/catalogo";

export const fonteBazinga =
  "Você precisa de acesso à internet ou a uma fonte específica que ajude na ação, como um livro ou manual que possa consultar.";
export const exemplosSociais =
  "Persuadir, enganar, dar apoio ou conseguir informações numa entrevista.";

export function Destaques({ texto }: { texto: string }) {
  return (
    <>
      {texto
        .split("**")
        .map((trecho, i) =>
          i % 2 ? <strong key={i}>{trecho}</strong> : trecho,
        )}
    </>
  );
}
function Texto({ texto }: { texto: string }) {
  return (
    <>
      {texto.split("\n\n").map((bloco, i) => {
        if (bloco.startsWith("|")) {
          const [cabeca, , ...linhas] = bloco.split("\n").map((l) =>
            l
              .split("|")
              .slice(1, -1)
              .map((v) => v.trim()),
          );
          return (
            <table key={i}>
              <thead>
                <tr>
                  {cabeca.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {linhas.map(([d, efeito]) => (
                  <tr key={d}>
                    <th scope="row">
                      <Destaques texto={d} />
                    </th>
                    <td>
                      <Destaques texto={efeito} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (bloco.startsWith("- "))
          return (
            <ul key={i}>
              {bloco.split("\n").map((l) => (
                <li key={l}>
                  <Destaques texto={l.slice(2)} />
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            <Destaques texto={bloco} />
          </p>
        );
      })}
    </>
  );
}
function Regra({ o }: { o: Origem }) {
  return (
    <>
      <Texto texto={o.effect} />
      {o.name === "Nerdola" && (
        <aside>
          Por exemplo, um manual de manutenção em mãos pode ajudar a consertar
          um motor.
        </aside>
      )}
    </>
  );
}

export function Poder({ o }: { o: Origem }) {
  return (
    <section className="poder-origem">
      <h3>{o.power}</h3>
      <div className="livro">
        <Regra o={o} />
      </div>
    </section>
  );
}

export function PoderCriacao({ o }: { o: Origem }) {
  return (
    <section className="poder-origem">
      <h3>{o.power}</h3>
      <p className="resumo-poder">
        <Destaques texto={o.resumo} />
      </p>
      <details>
        <summary>
          <BookOpen />
          Ler origem e regra completa
        </summary>
        <div className="livro">
          <div className="abertura">
            <Texto texto={o.abertura} />
          </div>
          <h4>{o.power}</h4>
          <Regra o={o} />
        </div>
      </details>
    </section>
  );
}
