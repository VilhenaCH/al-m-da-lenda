import { SinalEnvio } from "./Estigma";
import { useAjustes } from "./Ajustes";
import { useState, useRef, useEffect } from "react";
import {
  IconeDado,
  Dice5,
  Globe,
  LockKeyhole,
  X,
  Bookmark,
  Trash2,
} from "./Icones";
import type { Campanha, Rede, Relato, Evento } from "./campanha";
import { escala } from "./regras/ficha";
import {
  limiteDados,
  notacao,
  rolagemLivre,
  type Formula,
} from "./regras/livre";
import { passoExplosao, duracaoDado } from "./Bandeja";
import { desenhar } from "./poliedros";
import { Janela } from "./ui";

function Dado({
  d,
  valor,
  passo,
  animar,
}: {
  d: number;
  valor: number;
  passo: number;
  animar: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!animar || !ref.current) return;
    const ctx = ref.current.getContext("2d");
    if (!ctx) return;
    const inicio = performance.now() + passo * passoExplosao;
    let frame = 0;
    const render = (agora: number) => {
      const p = Math.min(1, (agora - inicio) / duracaoDado);
      if (p >= 0) {
        ctx.clearRect(0, 0, 160, 160);
        ctx.save();
        ctx.translate(80, 80 - 18 * (1 - p) * Math.abs(Math.sin(p * 7)));
        ctx.scale(69, 69);
        desenhar(ctx!, d, valor, p, passo > 0);
        ctx.restore();
      }
      if (p < 1) frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [animar, d, valor, passo]);
  return (
    <span>
      {animar && <canvas ref={ref} width={160} height={160} aria-hidden />}
      <small>
        {passo > 0 ? "↳ " : ""}d{d} · {valor}
      </small>
    </span>
  );
}
export function DadosMestre({
  c,
  rede,
  docs,
}: {
  c: Campanha;
  rede: Rede;
  docs: Relato[];
}) {
  const [f, mudar] = useState<Formula>({
    dados: [20],
    bonus: 0,
    dt: null,
    explodir: false,
  });
  const [nome, nomear] = useState(""),
    [secreta, privar] = useState(true),
    [ocupado, travar] = useState(false),
    [msg, exibir] = useState(""),
    [alvo, selecionar] = useState(""),
    [excluir, remover] = useState(false);
  const [envios, contar] = useState(0);
  const [falhas, guardarFalhas] = useState<Evento[]>([]);
  const [resultado, mostrar] = useState<{
    e: Evento;
    r: ReturnType<typeof rolagemLivre>;
    animar: boolean;
  }>();
  const salvas = docs.filter((r) => r.tipo === "Dados" && r.formula);
  const editando = salvas.find((x) => x.id === alvo);
  const { dados: animar, som } = useAjustes();
  useEffect(() => {
    if (!resultado) return;
    const { r } = resultado;
    const cancelar: Array<(() => void) | undefined> = [];
    // O mestre sempre vê o resultado que rolou, então o som não depende do público.
    const extras = Math.max(...r.linhas.map((l) => l.length)) - 1;
    const animado = resultado.animar;
    const passo = animado ? passoExplosao : 90;
    const entradas = animado ? extras : Math.min(1, extras);
    for (let i = 1; i <= entradas; i++)
      cancelar.push(som.tocar("explosao", (i * passo) / 1000));
    if (r.sucesso !== null) {
      const ms = entradas * passo + (animado ? duracaoDado : 85);
      cancelar.push(som.tocar(r.sucesso ? "sucesso" : "falha", ms / 1000));
    }
    return () => cancelar.forEach((parar) => parar?.());
  }, [resultado, som]);
  async function executar(acao: () => Promise<void>) {
    if (ocupado) return;
    travar(true);
    exibir("");
    try {
      await acao();
    } catch {
      exibir("Não foi possível concluir. Confira a conexão e as permissões.");
    } finally {
      travar(false);
    }
  }
  async function enviar(evento: Evento) {
    contar((n) => n + 1);
    try {
      await rede.rolar(c, evento);
    } catch {
      guardarFalhas((lista) => [...lista, evento]);
    } finally {
      contar((n) => n - 1);
    }
  }
  function rolar() {
    if (!f.dados.length || ocupado) return;
    som.gesto("dados");
    try {
      const r = rolagemLivre(f);
      const e: Evento = {
        id: crypto.randomUUID(),
        autor: c.mestre,
        mesa: c.id,
        canal: secreta ? "mestre" : "grupo",
        ficha: "",
        livre: true,
        nome: "Mestre",
        quando: Date.now(),
        texto: (nome.trim() ? nome.trim() + " · " : "") + r.texto,
      };
      mostrar({ e, r, animar });
      void enviar(e);
    } catch {
      exibir("Confira os dados e a dificuldade da rolagem.");
    }
  }
  return (
    <section className="livres">
      <h3>Dados do mestre</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          rolar();
        }}
      >
        <fieldset disabled={ocupado}>
          {!!salvas.length && (
            <div className="linha-salva">
              <label>
                Rolagens salvas
                <select
                  value={editando?.id || ""}
                  onChange={(e) => {
                    const doc = salvas.find((x) => x.id === e.target.value);
                    selecionar(doc?.id || "");
                    nomear(doc?.titulo || "");
                    privar(true);
                    mostrar(undefined);
                    exibir("");
                    mudar(
                      doc?.formula || {
                        dados: [],
                        bonus: 0,
                        dt: null,
                        explodir: false,
                      },
                    );
                  }}
                >
                  <option value="">Nova rolagem</option>
                  {salvas.map((x) => (
                    <option value={x.id} key={x.id}>
                      {x.titulo}
                    </option>
                  ))}
                </select>
              </label>
              {editando && (
                <button
                  type="button"
                  aria-label="Excluir rolagem salva"
                  onClick={() => remover(true)}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          )}
          <label>
            Nome da rolagem
            <input
              placeholder="Ex. Percepção da criatura"
              maxLength={80}
              value={nome}
              onChange={(e) => nomear(e.target.value)}
            />
          </label>
          <div className="row">
            <h4>Adicionar dados</h4>
            <small>
              {f.dados.length} / {limiteDados}
            </small>
          </div>
          <div className="dados-botoes">
            {escala.map((d) => (
              <button
                key={d}
                type="button"
                aria-label={"Adicionar d" + d}
                disabled={f.dados.length >= limiteDados}
                onClick={() => mudar({ ...f, dados: [...f.dados, d] })}
              >
                <IconeDado d={d} />d{d}
              </button>
            ))}
          </div>
          <div className="formula">
            <div className="row">
              <strong>{f.dados.length ? notacao(f) : "Escolha um dado"}</strong>
              <button
                type="button"
                disabled={!f.dados.length}
                onClick={() => mudar({ ...f, dados: [] })}
              >
                Limpar
              </button>
            </div>
            <div className="actions">
              {f.dados.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={"Retirar d" + d + " posição " + (i + 1)}
                  onClick={() =>
                    mudar({ ...f, dados: f.dados.filter((_, j) => i !== j) })
                  }
                >
                  d{d}
                  <X />
                </button>
              ))}
            </div>
          </div>
          <div className="par">
            <label>
              Modificador
              <input
                type="number"
                min={-999}
                max={999}
                value={f.bonus || ""}
                placeholder="0"
                onChange={(e) => mudar({ ...f, bonus: +e.target.value })}
              />
            </label>
            <label>
              DT opcional
              <input
                type="number"
                min={1}
                max={999}
                placeholder="Sem DT"
                value={f.dt ?? ""}
                onChange={(e) =>
                  mudar({ ...f, dt: e.target.value ? +e.target.value : null })
                }
              />
            </label>
          </div>
          <label>
            <input
              type="checkbox"
              checked={f.explodir}
              onChange={(e) => mudar({ ...f, explodir: e.target.checked })}
            />{" "}
            Dados explosivos
          </label>
          <small>
            Na rolagem livre, compare a soma com a DT. Os efeitos dos testes de
            habilidade ficam na ficha.
          </small>

          <div className="par visibilidade">
            <button
              type="button"
              aria-pressed={secreta}
              onClick={() => privar(true)}
            >
              <LockKeyhole />
              Só o mestre
            </button>
            <button
              type="button"
              aria-pressed={!secreta}
              onClick={() => privar(false)}
            >
              <Globe />
              Toda a mesa
            </button>
          </div>
          <button className="wide primary" disabled={!f.dados.length}>
            <Dice5 />
            {secreta ? "Rolar em segredo" : "Rolar para a mesa"}
          </button>
          <button
            type="button"
            className="wide"
            disabled={!nome.trim() || !f.dados.length}
            onClick={(e) => {
              if (!e.currentTarget.form?.reportValidity()) return;
              void executar(async () => {
                const id = editando?.id ?? crypto.randomUUID();
                await rede.registrar(c, {
                  id,
                  tipo: "Dados",
                  titulo: nome.trim(),
                  texto: notacao(f),
                  circulo: c.circulo,
                  formula: f,
                });
                selecionar(id);
                exibir("Rolagem salva para o mestre.");
              });
            }}
          >
            <Bookmark />
            {editando ? "Atualizar rolagem" : "Salvar rolagem"}
          </button>
        </fieldset>
      </form>
      {msg && <p role="status">{msg}</p>}
      {envios > 0 && (
        <small role="status">
          <SinalEnvio /> Sincronizando…
        </small>
      )}
      {falhas.length > 0 && (
        <div role="alert">
          <p>
            Falha ao registrar no histórico. Reenvie antes de sair desta aba.
          </p>
          <button
            type="button"
            onClick={() => {
              guardarFalhas([]);
              for (const e of falhas) void enviar(e);
            }}
          >
            Reenviar {falhas.length}{" "}
            {falhas.length === 1 ? "rolagem" : "rolagens"}
          </button>
        </div>
      )}
      {resultado && (
        <div key={resultado.e.id} className="total-livre" role="status">
          <small>
            {resultado.e.canal === "grupo" ? "Toda a mesa" : "Só o mestre"}
          </small>
          <div className="faces">
            {resultado.r.linhas.map((linha, i) => (
              <div key={i}>
                {linha.map(({ d, valor }, j) => (
                  <Dado
                    key={j}
                    d={d}
                    valor={valor}
                    passo={j}
                    animar={animar && resultado.animar}
                  />
                ))}
              </div>
            ))}
          </div>
          <strong>
            Total {resultado.r.total}
            {resultado.r.sucesso !== null &&
              (resultado.r.sucesso ? " · Sucesso" : " · Falha")}
          </strong>
          <p>{resultado.e.texto}</p>
        </div>
      )}
      {excluir && editando && (
        <Janela titulo="Excluir rolagem salva?" fechar={() => remover(false)}>
          <p>
            {editando.titulo} será removida dos atalhos. Os resultados
            permanecem no histórico.
          </p>
          <button
            type="button"
            className="wide"
            disabled={ocupado}
            onClick={() => {
              remover(false);
              void executar(async () => {
                await rede.excluir(c, editando.id);
                selecionar("");
                exibir("Atalho excluído.");
              });
            }}
          >
            Confirmar exclusão
          </button>
        </Janela>
      )}
    </section>
  );
}
