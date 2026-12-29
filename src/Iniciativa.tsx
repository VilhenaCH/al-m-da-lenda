import { useState } from "react";
import type { Campanha, Rede, Relato, Remota } from "./campanha";
import { Selo } from "./SeloAmeaca";
import { CartaAmeaca } from "./CartaAmeaca";
import { criarCarta, testeAmeaca, type Carta } from "./regras/ameaca";
import { Plus } from "./Icones";
import { useAjustes } from "./Ajustes";

type Props = {
  c: Campanha;
  rede: Rede;
  docs: Relato[];
  gm: boolean;
  uid: string;
  fichas: Remota[];
};
export function Iniciativa({ c, rede, docs, gm, uid, fichas }: Props) {
  const cartas = docs.filter(
    (r): r is Relato & { carta: Carta } => r.tipo === "Criatura" && !!r.carta,
  );
  const [id, abrir] = useState("");
  const [nova, criar] = useState<Carta>();
  const [mensagem, avisar] = useState("");
  const [ocupada, ocupar] = useState(false);
  const [local, lembrar] = useState<Relato>();
  const { som } = useAjustes();
  const ref = cartas.find((r) => r.id === id);
  const privada =
    nova ?? ref?.carta ?? (id === local?.id ? local.carta : undefined);
  const cena = c.cena?.numero ?? 1;
  function escolher(chave: string) {
    abrir(chave);
    criar(undefined);
    avisar("");
    lembrar(undefined);
  }
  async function gravar(carta?: Carta) {
    if (ocupada) return false;
    ocupar(true);
    avisar("");
    try {
      if (carta) {
        const r: Relato = {
          id,
          tipo: "Criatura",
          titulo: carta.nome || "Sem nome",
          texto: "",
          circulo: carta.circulo,
          carta,
          atualizado: Date.now(),
        };
        await rede.registrar(c, r);
        lembrar(r);
        criar(undefined);
        const e = carta.registro[0];
        if (e && e.id !== privada?.registro[0]?.id)
          avisar(e.poder + " · " + e.acao + " · Cena " + cena);
      } else {
        await rede.excluir(c, id);
        escolher("");
      }
      return true;
    } catch {
      avisar("Não foi possível salvar. Confira sua conexão e tente novamente.");
      return false;
    } finally {
      ocupar(false);
    }
  }
  function rolar(resistencia: boolean) {
    if (!privada) return;
    som.gesto("dados");
    const texto =
      (privada.nome || "Ameaça") + " · " + testeAmeaca(privada, resistencia);
    avisar(texto);
    void rede
      .rolar(c, {
        id: crypto.randomUUID(),
        autor: uid,
        mesa: c.id,
        canal: "mestre",
        ficha: "",
        livre: true,
        nome: "Mestre",
        quando: Date.now(),
        texto,
      })
      .catch(() => avisar(texto + " · Falha ao registrar"));
  }
  return (
    <div className="iniciativa">
      {gm && (
        <>
          <div className="linha-ameacas">
            <h3>Ameaças</h3>
            <button
              onClick={() => {
                escolher(crypto.randomUUID());
                criar(criarCarta(c.circulo));
              }}
            >
              <Plus />
              Criar ameaça
            </button>
          </div>
          {cartas.length > 0 && (
            <div className="selos-mesa">
              {cartas.map((r) => (
                <button key={r.id} onClick={() => escolher(r.id)}>
                  <Selo tipo={r.carta.selo} />
                  <span>{r.titulo}</span>
                </button>
              ))}
            </div>
          )}
          {privada && id && (
            <CartaAmeaca
              key={id}
              fechar={() => escolher("")}
              controle={{
                privada,
                cena,
                nova: !!nova,
                ocupada,
                mensagem,
                salvar: gravar,
                excluir: () => void gravar(),
                rolar,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
