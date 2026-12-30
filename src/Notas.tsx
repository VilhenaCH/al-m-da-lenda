import { Busca } from "./Busca";
import { useState } from "react";
import { LockKeyhole, Pin, Plus, Save, Trash2 } from "./Icones";
import type { Relato, Rede, Campanha } from "./campanha";
import { Campo, Janela, normal } from "./ui";
export function Notas({
  c,
  rede,
  docs,
}: {
  c: Campanha;
  rede: Rede;
  docs: Relato[];
}) {
  const [q, buscar] = useState(""),
    [r, editar] = useState<Relato>(),
    [apagar, confirmar] = useState(false),
    [erro, aviso] = useState(""),
    [ocupado, travar] = useState(false);
  const todas = docs.filter((x) => x.tipo !== "Criatura" && x.tipo !== "Dados");
  const etiqueta = (x: Relato) =>
    x.pasta ?? (x.tipo === "Anotações" ? "" : x.tipo);
  const lista = todas
    .filter((x) =>
      normal([x.titulo, x.texto, etiqueta(x)].join(" ")).includes(normal(q)),
    )
    .sort(
      (a, b) =>
        Number(!!b.fixado) - Number(!!a.fixado) ||
        (b.atualizado || 0) - (a.atualizado || 0),
    );
  function abrir(n?: Relato) {
    editar(n);
    confirmar(false);
    aviso("");
  }
  async function salvar() {
    if (!r || ocupado) return;
    travar(true);
    aviso("");
    try {
      if (apagar) await rede.excluir(c, r.id);
      else
        await rede.registrar(c, {
          ...r,
          titulo: r.titulo.trim(),
          pasta: etiqueta(r).trim(),
          atualizado: Date.now(),
        });

      buscar("");
      abrir();
    } catch {
      aviso("Falha ao salvar. Sua nota continua aqui. Tente novamente.");
    } finally {
      travar(false);
    }
  }
  return (
    <section>
      <div className="row">
        <h3>Anotações</h3>
        <small>
          <LockKeyhole /> Só o mestre
        </small>
      </div>
      <button
        className="wide primary"
        onClick={() =>
          abrir({
            id: crypto.randomUUID(),
            tipo: "Anotações",
            titulo: "",
            texto: "",
            circulo: c.circulo,
            pasta: "",
          })
        }
      >
        <Plus />
        Nova anotação
      </button>
      {todas.length > 0 && (
        <Busca
          nome="Buscar nas anotações"
          dica="Buscar nas anotações"
          valor={q}
          mudar={buscar}
        />
      )}
      {!lista.length && q && <p>Nenhuma anotação encontrada.</p>}
      {lista.map((x) => (
        <button key={x.id} className="nota line" onClick={() => abrir(x)}>
          <span>
            <small>
              {[
                etiqueta(x),
                x.atualizado
                  ? new Date(x.atualizado).toLocaleDateString("pt-BR")
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
            <strong>{x.titulo}</strong>
            <small>{x.texto.slice(0, 100)}</small>
          </span>
          {x.fixado && <Pin aria-label="Fixada" />}
        </button>
      ))}
      {r && (
        <Janela
          titulo={apagar ? "Excluir anotação?" : "Anotação privada"}
          fechar={() => {
            if (!ocupado) abrir();
          }}
        >
          <fieldset className="editar-nota" disabled={ocupado}>
            {apagar ? (
              <>
                <p>A anotação “{r.titulo}” será excluída da campanha.</p>
                <div className="actions">
                  <button onClick={() => confirmar(false)}>Cancelar</button>
                  <button type="button" className="primary" onClick={salvar}>
                    Excluir definitivamente
                  </button>
                </div>
              </>
            ) : (
              <>
                <Campo
                  titulo="Título"
                  valor={r.titulo}
                  set={(titulo) => editar({ ...r, titulo })}
                />
                <Campo
                  titulo="Etiqueta"
                  valor={etiqueta(r)}
                  set={(pasta) => editar({ ...r, pasta })}
                />
                <Campo
                  longo
                  titulo="Conteúdo"
                  valor={r.texto}
                  set={(texto) => editar({ ...r, texto })}
                />
                <label className="fixar-nota">
                  <input
                    type="checkbox"
                    checked={!!r.fixado}
                    onChange={(e) => editar({ ...r, fixado: e.target.checked })}
                  />{" "}
                  Fixar no topo
                </label>
                <button
                  className="wide primary"
                  disabled={!r.titulo.trim()}
                  onClick={salvar}
                >
                  <Save />
                  Salvar anotação
                </button>
                {todas.some((x) => x.id === r.id) && (
                  <button className="wide" onClick={() => confirmar(true)}>
                    <Trash2 />
                    Excluir anotação
                  </button>
                )}
              </>
            )}
          </fieldset>
          {erro && <p role="alert">{erro}</p>}
        </Janela>
      )}
    </section>
  );
}
