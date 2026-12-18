import { Segurar } from "./Segurar";
import { useState } from "react";
import { LockKeyhole, Pin, Plus, Save, Trash2 } from "lucide-react";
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
    [pasta, filtrar] = useState(""),
    [r, editar] = useState<Relato>(),
    [apagar, confirmar] = useState(false),
    [erro, aviso] = useState(""),
    [ocupado, travar] = useState(false);
  const todas = docs.filter((x) => x.tipo === "Anotações");
  const pastas = Array.from(new Set(todas.map((x) => x.pasta || "Geral"))).sort(
    (a, b) => a.localeCompare(b),
  );
  const lista = todas
    .filter(
      (x) =>
        (!pasta || pasta === (x.pasta || "Geral")) &&
        normal(x.titulo + " " + x.texto + " " + x.pasta).includes(normal(q)),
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
          pasta: r.pasta?.trim() || "Geral",
          atualizado: Date.now(),
        });
      filtrar("");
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
            pasta,
          })
        }
      >
        <Plus />
        Nova anotação
      </button>
      {todas.length > 0 && (
        <>
          <Campo titulo="Buscar nas anotações" valor={q} set={buscar} />
          <label>
            Filtrar por pasta
            <select value={pasta} onChange={(e) => filtrar(e.target.value)}>
              <option value="">Todas as pastas</option>
              {pastas.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </>
      )}
      {!lista.length && (
        <p>
          {todas.length
            ? "Nenhuma anotação encontrada."
            : "Guarde pistas, segredos e planos da próxima sessão."}
        </p>
      )}
      {lista.map((x) => (
        <button key={x.id} className="nota line" onClick={() => abrir(x)}>
          <span>
            <small>
              {x.pasta || "Geral"} ·{" "}
              {new Date(x.atualizado || 0).toLocaleDateString("pt-BR")}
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
          <fieldset disabled={ocupado}>
            {apagar ? (
              <>
                <p>A anotação “{r.titulo}” será excluída da campanha.</p>
                <div className="actions">
                  <button onClick={() => confirmar(false)}>Cancelar</button>
                  <Segurar className="primary" executar={salvar}>
                    Excluir definitivamente
                  </Segurar>
                </div>
              </>
            ) : (
              <>
                <Campo
                  titulo="Título"
                  valor={r.titulo}
                  set={(titulo) => editar({ ...r, titulo })}
                />
                <label>
                  Pasta
                  <input
                    maxLength={60}
                    list="pastas"
                    value={r.pasta || ""}
                    placeholder="Geral"
                    onChange={(e) => editar({ ...r, pasta: e.target.value })}
                  />
                </label>
                <datalist id="pastas">
                  {pastas.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
                <Campo
                  longo
                  titulo="Conteúdo"
                  valor={r.texto}
                  set={(texto) => editar({ ...r, texto })}
                />
                <label>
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
