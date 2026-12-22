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
import { Segurar } from "./Segurar";
import { Dices } from "lucide-react";
import { Publico, type Controle } from "./Rolagens";
export function PerfilCena({ f, ctrl, alterar }: Editor & { ctrl: Controle }) {
  const [det, abrir] = useState<{ trauma: boolean; i: number; nome: string }>();
  const ts = marcas(f);
  const i = det?.i ?? -1;
  const nome = det?.trauma ? ts[i]?.nome : f.tracos[i];
  const info = tracos.find((t) => chave(t.nome) === chave(nome ?? ""));
  function fechar() {
    abrir(undefined);
  }
  return (
    <section
      className="identidade-jogo registro perfil-cena"
      aria-label="Traços e traumas"
    >
      <strong>Traços · {f.tracos.length}/6</strong>
      {f.tracos.map((t, k) => (
        <button
          key={k}
          className="uso-traco"
          aria-label={
            t +
            " Ativo · Grau " +
            grau(f, k) +
            " · " +
            (grau(f, k) - usados(f, k)) +
            " de " +
            grau(f, k) +
            " usos restantes"
          }
          onClick={() => abrir({ i: k, trauma: false, nome: t })}
        >
          <span>
            {t}
            <small>Grau {grau(f, k)}</small>
          </span>
          <span
            className="saldo-cena"
            aria-live="polite"
            key={grau(f, k) + "/" + usados(f, k)}
          >
            {grau(f, k) - usados(f, k)}/{grau(f, k)} usos
          </span>
        </button>
      ))}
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
                {ctrl.dona && !ts[i].perdida && !f.superados?.includes(i) && (
                  <>
                    <p>Uma ação principal · Garra pura contra DT 9.</p>
                    <Publico ctrl={ctrl} />
                    <button
                      disabled={ctrl.bloqueado}
                      onClick={() => {
                        if (ctrl.lancar({ tipo: "superar", nome, indice: i }))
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
                    {info.proposta && <small>Habilidade proposta</small>}
                    <p>{info.texto}</p>
                  </>
                )}
                {ctrl.dona && (
                  <Segurar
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
                    Confirmar perda permanente
                  </Segurar>
                )}
              </>
            )}
          </div>
        </Janela>
      )}
    </section>
  );
}
