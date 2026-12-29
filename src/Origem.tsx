import { BookOpen } from "./Icones";
import type { Origem } from "./regras/catalogo";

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
export function RegraOrigem({
  o,
  criacao = false,
}: {
  o: Origem;
  criacao?: boolean;
}) {
  return (
    <div className="livro">
      {criacao && (
        <div className="abertura">
          <Texto texto={o.abertura} />
        </div>
      )}
      <h4>{o.power}</h4>
      <Texto texto={o.effect} />
    </div>
  );
}
export function Poder({
  o,
  criacao = false,
}: {
  o: Origem;
  criacao?: boolean;
}) {
  return (
    <section className="poder-origem">
      {criacao && (
        <>
          <h3>{o.power}</h3>
          <p className="resumo-poder">
            <Destaques texto={o.resumo} />
          </p>
        </>
      )}
      <details>
        <summary>
          <BookOpen />
          {criacao ? "Ler origem e regra completa" : o.power}
        </summary>
        <RegraOrigem o={o} criacao={criacao} />
      </details>
    </section>
  );
}
export function PoderCriacao({ o }: { o: Origem }) {
  return <Poder o={o} criacao />;
}
