import { CorrigirTrauma } from "./CorrigirTrauma";
import { Insignia } from "./Insignia";
import { AjudaTrauma } from "./Condicoes";
import { Presenca } from "./Movimento";
import { Etiqueta } from "./Etiqueta";
import { useState } from "react";
import {
  marcas,
  grau,
  usados,
  chave,
  tracos,
  traumas,
  perder,
} from "./regras/identidade";
import { type Editor, Janela } from "./ui";
import { ConfirmarAcao } from "./ConfirmarAcao";
import { Dices } from "./Icones";
import { Publico, type Controle } from "./Rolagens";
export function PerfilCena({ f, ctrl, alterar }: Editor & { ctrl: Controle }) {
  const [ajuda, ajudar] = useState(false);
  const [det, abrir] = useState<{ trauma: boolean; i: number; nome: string }>();
  const ts = marcas(f);
  const i = det?.i ?? -1;
  const nome = det?.trauma ? ts[i]?.nome : f.tracos[i];
  const info = tracos.find((t) => chave(t.nome) === chave(nome ?? ""));
  function fechar() {
    ajudar(false);
    abrir(undefined);
  }
  return (
    <section
      className="identidade-jogo registro perfil-cena"
      aria-label="Traços e traumas"
    >
      <strong>Traços · {f.tracos.length}/6</strong>
      <div className="tags-tracos">
        <Presenca>
          {f.tracos.map((nome, i) => (
            <Etiqueta
              key={nome}
              f={f}
              i={i}
              abrir={() => abrir({ i, trauma: false, nome })}
            />
          ))}
        </Presenca>
      </div>
      {!!f.perdidos?.length && (
        <details>
          <summary>Traços perdidos · {f.perdidos.length}</summary>
          {f.perdidos.map((t, j) => (
            <small key={j}>{t}</small>
          ))}
        </details>
      )}
      {!!ts.length && (
        <>
          <strong>Traumas · {ts.length}/4</strong>
          {ts.map((m, k) => (
            <button
              key={k}
              className="uso-traco"
              aria-label={
                m.nome +
                " " +
                (m.perdida
                  ? "Perdido"
                  : f.superados?.includes(k)
                    ? "Superado"
                    : "Ativo")
              }
              onClick={() => abrir({ i: k, trauma: true, nome: m.nome })}
            >
              <span>{m.nome}</span>
              <small>
                {m.perdida
                  ? "Perdido"
                  : f.superados?.includes(k)
                    ? "Superado"
                    : "Ativo"}
              </small>
            </button>
          ))}
        </>
      )}
      {ts.length >= 4 && <p role="status">Colapso · Consulte o mestre.</p>}
      {det && nome && det.nome === nome && (
        <Janela titulo={nome} fechar={fechar}>
          <div className="identidade-jogo acoes-marca">
            {det.trauma ? (
              <>
                <p>{traumas.find((t) => t.nome === nome)?.texto ?? nome}</p>
                {ctrl.dona && <CorrigirTrauma {...{ f, alterar, i, fechar }} />}
                {ctrl.dona && !ts[i].perdida && !f.superados?.includes(i) && (
                  <>
                    <small>1 ação principal</small>
                    <AjudaTrauma ajuda={ajuda} mudar={ajudar} />
                    <Publico ctrl={ctrl} />
                    <button
                      disabled={ctrl.bloqueado}
                      onClick={() => {
                        if (
                          ctrl.lancar({
                            tipo: "superar",
                            nome,
                            indice: i,
                            ...(ajuda ? { ajuda } : {}),
                          })
                        )
                          fechar();
                      }}
                    >
                      <Dices />
                      Superar · Garra DT 9
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <strong>
                  Grau {grau(f, i)} · {grau(f, i) - usados(f, i)}/{grau(f, i)}{" "}
                  usos
                </strong>
                {info && (
                  <>
                    <div className="arte-escolha">
                      <Insignia
                        nome={nome}
                        grau={grau(f, i)}
                        saldo={grau(f, i) - usados(f, i)}
                      />
                      <p>{info.texto}</p>
                    </div>
                  </>
                )}
                {ctrl.dona && (
                  <ConfirmarAcao
                    titulo={"Perder " + nome + " permanentemente?"}
                    confirmacao="Confirmar perda"
                    contexto={f}
                    disabled={ctrl.bloqueado}
                    executar={() => {
                      alterar({
                        ...perder(f, i),
                        consequencia: (f.consequencia ?? 0) + 1,
                      });
                      fechar();
                    }}
                  >
                    Perder traço
                  </ConfirmarAcao>
                )}
              </>
            )}
          </div>
        </Janela>
      )}
    </section>
  );
}
