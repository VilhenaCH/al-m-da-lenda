import { useState } from "react";
import { canais, type Campanha, type Rede, type Evento } from "./campanha";
import { escala } from "./regras/ficha";
import { rolagemLivre } from "./regras/livre";
import { Dices, IconeDado } from "./Icones";
import { useAjustes } from "./Ajustes";
import { Janela } from "./ui";
export function DadosMestre({ c, rede }: { c: Campanha; rede: Rede }) {
  const [aberto, abrir] = useState(false);
  const [publico, mudar] = useState(false);
  const [resultado, mostrar] = useState("");
  const [falhas, guardar] = useState<Evento[]>([]);
  const { som } = useAjustes();
  async function enviar(e: Evento) {
    try {
      await rede.rolar(c, e);
    } catch {
      guardar((v) => [...v, e]);
    }
  }
  function lancar(d: number) {
    som.gesto("dados");
    const { texto, total } = rolagemLivre([d], false);
    mostrar("Total " + total + " · d" + d);
    void enviar({
      livre: true,
      texto,
      quando: Date.now(),
      nome: "Mestre",
      ficha: "",
      autor: c.mestre,
      mesa: c.id,
      canal: publico ? "grupo" : "mestre",
      id: crypto.randomUUID(),
    });
  }
  const repetir = !!falhas.length && (
    <button
      onClick={() => {
        guardar([]);
        falhas.forEach(enviar);
      }}
    >
      Não salvou. Tentar de novo
    </button>
  );
  return (
    <>
      <button
        className="rolar-livre"
        onClick={() => {
          mudar(false);
          abrir(true);
          mostrar("");
        }}
      >
        <Dices /> Rolar dado
      </button>
      {aberto ? (
        <Janela titulo="Rolar dado" fechar={() => abrir(false)}>
          <div className="actions destino-livre">
            {(["mestre", "grupo"] as const).map((k) => (
              <button
                key={k}
                aria-pressed={publico === (k === "grupo")}
                onClick={() => mudar(k === "grupo")}
              >
                {canais[k]}
              </button>
            ))}
          </div>
          <div className="dados-livres">
            {escala.map((d) => (
              <button key={d} onClick={() => lancar(d)}>
                <IconeDado d={d} />d{d}
              </button>
            ))}
          </div>
          <output>{resultado}</output>
          {repetir}
        </Janela>
      ) : (
        repetir
      )}
    </>
  );
}
