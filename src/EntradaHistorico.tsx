import { motion } from "motion/react";
import { useAjustes } from "./Ajustes";
import { expandir, Expansao, Presenca } from "./Movimento";
import { useId, useState, type Ref } from "react";
import { ArrowRight, ChevronDown, LockKeyhole } from "./Icones";
import { canais, type Evento } from "./campanha";
import { lerRolagem, type Grupo } from "./regras/historico";

type Registro = Pick<Evento, "nome" | "canal" | "texto" | "quando" | "livre">;

function Dados({ g }: { g: Grupo }) {
  return (
    <div className="linha-dados">
      <div className="par-historico">
        <span>{g.nome}</span>
        <b>{g.soma}</b>
      </div>
      <div className="faces-historico">
        {g.faces.map(({ d, valor }, i) => (
          <span className="face-historico" key={i}>
            {i > 0 && <ArrowRight aria-label="Explosão" />}
            <span>
              d{d} <b>{valor}</b>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function EntradaHistorico({
  evento,
  recentes,
  realce,
}: {
  evento: Registro;
  recentes?: string;
  realce?: Ref<HTMLSpanElement>;
}) {
  const { suave } = useAjustes();
  const [aberta, abrir] = useState(false);
  const id = useId();
  const { texto, nome, quando, livre, canal } = evento;
  const r = lerRolagem(texto, livre);
  const data = new Date(quando);
  const hora = data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const pessoa = livre ? "Mestre" : nome;
  const acao = r.tipo ? r.tipo + " · " + r.titulo : r.titulo;
  const canalVisivel = canais[canal];
  return (
    <motion.div
      layout={suave && !!recentes && "position"}
      layoutDependency={recentes}
      transition={expandir}
      className="event entrada-historico"
    >
      <button
        className="resumo-rolagem"
        aria-expanded={aberta}
        aria-controls={aberta ? id : undefined}
        onClick={() => abrir(!aberta)}
      >
        {realce && <span ref={realce} className="realce" aria-hidden="true" />}
        <span className="acao-historico">
          <strong>{acao}</strong>
          <span className="autor-historico">
            <span>{pessoa}</span>
            <time>{hora}</time>
            {canal !== "grupo" && <LockKeyhole aria-label={canalVisivel} />}
          </span>
        </span>
        <span className="resultado-historico" data-resultado={r.resultado}>
          {r.total && (
            <span>
              <b>{r.total}</b>
              {r.dt && <span> / DT {r.dt}</span>}
            </span>
          )}
          <span>
            {r.resultado ||
              (r.total
                ? r.titulo === "Pausa curta"
                  ? "Recuperação"
                  : "Total"
                : "Ver detalhes")}
          </span>
        </span>
        <ChevronDown className="seta-historico" aria-hidden="true" />
      </button>
      <Presenca>
        {aberta && (
          <Expansao>
            <div id={id} className="detalhes-historico">
              {r.notas.map((n, i) => (
                <div key={i} className="nota-historico">
                  {n}
                </div>
              ))}
              {r.dados.map((g, i) => (
                <Dados key={i} g={g} />
              ))}
              {r.ajustes.map(([rotulo, valor], i) => (
                <div key={i} className="par-historico">
                  <span>{rotulo}</span>
                  <b>{valor}</b>
                </div>
              ))}
              {!!r.efeitos.length && (
                <div className="efeitos-historico">
                  {r.efeitos.map(([rotulo, valor], i) => (
                    <div className="par-historico" key={i}>
                      {rotulo && <span>{rotulo}</span>}
                      <b>{valor}</b>
                    </div>
                  ))}
                </div>
              )}
              <div className="rodape-historico">
                <div>
                  {canalVisivel} · {data.toLocaleString("pt-BR")}
                </div>
                {(r.codigo || r.origem) && (
                  <div>
                    {r.codigo && "Jogada " + r.codigo}
                    {r.codigo && r.origem && " · "}
                    {r.origem && "Original " + r.origem}
                  </div>
                )}
              </div>
            </div>
          </Expansao>
        )}
      </Presenca>
    </motion.div>
  );
}
