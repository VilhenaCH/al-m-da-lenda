import { useEffect, useState } from "react";
import { canais, type Canal, type Campanha } from "./campanha";
import type { Nota, NotasFicha } from "./notasFicha";
import type { Ficha } from "./regras/ficha";
import { NotebookPen } from "./Icones";
import { ConfirmarAcao } from "./ConfirmarAcao";

export function NotaFicha({
  rede,
  f,
  uid,
  dono,
  campanha,
}: {
  rede?: NotasFicha;
  f: Ficha;
  uid: string;
  dono: string;
  campanha?: Campanha;
}) {
  const autora = uid === dono;
  const [nota, receber] = useState<Nota | null>();
  const [rascunho, editar] = useState<Nota>();
  const [erro, avisar] = useState("");
  const [ocupada, aguardar] = useState(false);
  const [aberta, abrir] = useState(false);
  const mesa = campanha?.id ?? "";
  const antiga = !!f.notas;
  useEffect(() => {
    if (!rede || antiga || !aberta) {
      receber(undefined);
      return;
    }
    return rede.observar(
      dono,
      f.id,
      autora,
      (n) => {
        receber(n);
        avisar("");
      },
      () => {
        receber(undefined);
        avisar(
          autora
            ? "Anotação indisponível. Confira sua conexão e o acesso à ficha."
            : "Nenhuma anotação disponível para você.",
        );
      },
    );
  }, [rede, antiga, aberta, autora, dono, f.id]);
  if (!autora && antiga) return null;
  const enviada = nota?.canal === "mestre" && autora;
  const base: Nota = nota ?? { texto: "", canal: "eu", mesa: "", versao: 0 };
  const atual = rascunho ?? base;
  async function salvar() {
    if (!rede || !rascunho || ocupada) return;
    aguardar(true);
    try {
      const n = { ...rascunho, versao: rascunho.versao + 1 };
      await rede.salvar(dono, f.id, n);
      receber(n.canal === "mestre" ? { ...n, texto: "" } : n);
      editar(undefined);
      avisar("");
    } catch (e) {
      avisar(
        e instanceof Error && e.message === "Conflito"
          ? "Outra edição chegou. Copie seu texto antes de recarregar."
          : "Não foi possível salvar. Seu texto continua aqui.",
      );
    } finally {
      aguardar(false);
    }
  }
  const opcoes: Canal[] = ["eu"];
  if (mesa) {
    if (campanha?.mestre !== uid) opcoes.push("dupla", "mestre");
    if (!f.privada) opcoes.push("grupo");
  }
  return (
    <details
      className="notas-ficha"
      onToggle={(e) => abrir(e.currentTarget.open)}
    >
      <summary>
        <NotebookPen />
        Anotações{rascunho ? " · Rascunho" : ""}
      </summary>
      {antiga ? (
        <>
          <small>
            Anotação antiga · transferência para Só eu pendente. Entre novamente
            após a atualização das regras.
          </small>
          <textarea readOnly aria-label="Anotação anterior" value={f.notas} />
        </>
      ) : !autora ? (
        nota?.texto && nota.mesa === mesa ? (
          <>
            <small>{canais[base.canal]}</small>
            <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {base.texto}
            </p>
          </>
        ) : null
      ) : (
        nota !== undefined && (
          <fieldset disabled={ocupada}>
            {enviada && !rascunho ? (
              <>
                <p>Enviada · Só o mestre</p>
                <button
                  onClick={() =>
                    editar({
                      texto: "",
                      versao: base.versao,
                      canal: "eu",
                      mesa: "",
                    })
                  }
                >
                  Substituir anotação
                </button>
              </>
            ) : (
              <>
                <label>
                  Quem vê
                  <select
                    value={atual.canal}
                    onChange={(e) =>
                      editar({
                        ...atual,
                        canal: e.target.value as Canal,
                        mesa: e.target.value === "eu" ? "" : mesa,
                      })
                    }
                  >
                    {!opcoes.includes(atual.canal) && (
                      <option value={atual.canal} disabled>
                        {canais[atual.canal]}
                      </option>
                    )}
                    {opcoes.map((k) => (
                      <option key={k} value={k}>
                        {canais[k]}
                      </option>
                    ))}
                  </select>
                </label>
                {atual.mesa && atual.mesa !== mesa && (
                  <small>
                    Da campanha anterior. Escolha o público desta ficha antes de
                    salvar.
                  </small>
                )}
                <textarea
                  aria-label="Anotações"
                  rows={5}
                  value={atual.texto}
                  onChange={(e) => editar({ ...atual, texto: e.target.value })}
                />
                {rascunho && (
                  <div className="acoes-marca">
                    <button
                      onClick={() => {
                        editar(undefined);
                        avisar("");
                      }}
                    >
                      Cancelar
                    </button>
                    {atual.canal === "mestre" ||
                    enviada ||
                    (!atual.texto && nota?.texto) ? (
                      <ConfirmarAcao
                        disabled={
                          !opcoes.includes(atual.canal) ||
                          (!!atual.mesa && atual.mesa !== mesa)
                        }
                        titulo={
                          atual.canal === "mestre"
                            ? "Enviar só ao mestre? Você não poderá reler."
                            : "Substituir a anotação anterior?"
                        }
                        contexto={atual}
                        confirmacao="Confirmar"
                        executar={salvar}
                      >
                        Salvar anotação
                      </ConfirmarAcao>
                    ) : (
                      <button
                        disabled={
                          !opcoes.includes(atual.canal) ||
                          (!!atual.mesa && atual.mesa !== mesa)
                        }
                        onClick={salvar}
                      >
                        Salvar anotação
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </fieldset>
        )
      )}
      {erro && <p role="alert">{erro}</p>}
    </details>
  );
}
