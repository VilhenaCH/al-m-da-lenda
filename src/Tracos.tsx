import { Segurar } from "./Segurar";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Campo, Janela, type Editor } from "./ui";
import type { Ficha } from "./regras/ficha";
export const marcas = (f: Ficha) =>
  f.marcas ?? (f.traumas.trim() ? [{ nome: f.traumas, perdida: false }] : []);
export function Tracos({ f, alterar, leitura }: Editor & { leitura: boolean }) {
  const [alvo, abrir] = useState<{ trauma: boolean; i: number }>(),
    [nome, set] = useState("");
  const ts = marcas(f),
    perdidos = f.perdidos ?? [];
  function grupo(trauma: boolean) {
    const lista = trauma
      ? ts
      : f.tracos
          .map((nome) => ({ nome, perdida: false }))
          .concat(perdidos.map((nome) => ({ nome, perdida: true })));
    const titulo = trauma ? "Traumas" : "Traços";
    return (
      <div>
        <div className="row">
          <h3>
            {titulo}{" "}
            <small>{trauma ? ts.length + "/4" : f.tracos.length + "/6"}</small>
          </h3>
          {!leitura && (
            <button
              aria-label={"Adicionar " + (trauma ? "trauma" : "traço")}
              disabled={!trauma && f.tracos.length >= 6}
              onClick={() => {
                abrir({ trauma, i: -1 });
                set("");
              }}
            >
              <Plus />
            </button>
          )}
        </div>
        <div className="marcas">
          {lista.map(({ nome, perdida }, i) => (
            <button
              key={i}
              aria-label={nome + (perdida ? " Perdido" : " Ativo")}
              className={perdida ? "perdido" : ""}
              onClick={() => {
                abrir({ trauma, i });
                set(nome);
              }}
            >
              <span>{nome}</span>
              <small>{perdida ? "Perdido" : "Ativo"}</small>
            </button>
          ))}
        </div>
        {!lista.length && <small>Nenhum registro</small>}
      </div>
    );
  }
  const trauma = alvo?.trauma,
    i = alvo?.i ?? -1,
    novo = i < 0;
  const perdido = !novo && (trauma ? ts[i]?.perdida : i >= f.tracos.length);
  function salvar(p: Partial<Ficha>) {
    alterar(p);
    abrir(undefined);
  }
  return (
    <div className="tracos">
      {grupo(false)}
      {grupo(true)}
      {ts.length >= 4 && <p>Quatro traumas acumulados. Consulte o mestre.</p>}
      {alvo && (
        <Janela
          titulo={
            (trauma ? "Trauma" : "Traço") +
            (novo ? "" : perdido ? " perdido" : " ativo")
          }
          fechar={() => abrir(undefined)}
        >
          {!novo && <p>{nome}</p>}
          <p>
            {trauma
              ? "Garra contra DT 9 supera a interferência nesta ação. Traumas perdidos continuam na contagem acumulada."
              : "A perda de um traço é permanente. Em uma falha traumática, registre também o trauma adquirido."}
          </p>
          {!leitura &&
            (novo ? (
              <>
                <Campo
                  titulo={trauma ? "Novo trauma" : "Novo traço"}
                  valor={nome}
                  set={set}
                />
                <button
                  className="primary wide"
                  disabled={
                    !nome.trim() ||
                    (!trauma &&
                      [...f.tracos, ...perdidos].includes(nome.trim()))
                  }
                  onClick={() =>
                    salvar(
                      trauma
                        ? {
                            marcas: [
                              ...ts,
                              { nome: nome.trim(), perdida: false },
                            ],
                            traumas: "",
                          }
                        : { tracos: [...f.tracos, nome.trim()] },
                    )
                  }
                >
                  Adicionar
                </button>
              </>
            ) : trauma ? (
              <button
                className="wide"
                onClick={() =>
                  salvar({
                    marcas: ts.map((x, j) =>
                      j === i ? { ...x, perdida: !perdido } : x,
                    ),
                    traumas: "",
                  })
                }
              >
                {perdido ? "Marcar como ativo" : "Marcar como perdido"}
              </button>
            ) : (
              !perdido && (
                <Segurar
                  className="wide"
                  executar={() =>
                    salvar({
                      tracos: f.tracos.filter((_, j) => j !== i),
                      perdidos: [...perdidos, nome],
                    })
                  }
                >
                  Confirmar perda permanente
                </Segurar>
              )
            ))}
        </Janela>
      )}
    </div>
  );
}
