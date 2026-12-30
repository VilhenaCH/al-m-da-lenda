import { useEffect } from "react";
import { CampoLivre } from "./CampoLivre";
import {
  novoCampo,
  sobrevivente,
  criatura,
  aplicar,
  type Campo,
} from "./regras/iniciativa";
import { revelar } from "./regras/ameaca";
import { ConfirmarAcao } from "./ConfirmarAcao";
import { Eye } from "./Icones";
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
  ativa: boolean;
  uid: string;
  fichas: Remota[];
};
export function Iniciativa({ c, rede, docs, gm, uid, fichas, ativa }: Props) {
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
  const [remoto, receber] = useState<Campo | null>();
  const [falha, erro] = useState("");
  const [indisponivel, bloquear] = useState(false);
  const [tentativa, tentar] = useState(0);
  useEffect(() => {
    if (!rede.observarCampo) return;
    bloquear(false);
    receber(undefined);
    return rede.observarCampo(c, receber, () => bloquear(true));
  }, [rede, c.id, tentativa]);
  const campo =
    remoto?.cena === cena
      ? remoto
      : { ...novoCampo(cena), revisao: remoto?.revisao ?? 0 };
  const chave = Object.keys(campo.atores).find(
    (k) => campo.atores[k].selo && campo.atores[k].origem === id,
  );
  async function salvar(f: Campo) {
    erro("");
    try {
      await rede.mudarCampo(c, f);
      return true;
    } catch {
      erro("Não foi possível atualizar. Confira o campo e tente de novo.");
      return false;
    }
  }
  // Atualiza somente as marcas e a frente já revelada. Nunca serializa a ficha.
  useEffect(() => {
    if (!gm || !remoto || remoto.cena !== cena) return;
    const atores = { ...remoto.atores };
    let mudou = false;
    for (const [k, x] of Object.entries(atores)) {
      const carta = cartas.find((r) => r.id === x.origem)?.carta;
      const ficha = fichas.find(
        (r) => r.dono === x.dono && r.f.id === x.origem,
      );
      const proximo = x.selo
        ? carta
          ? criatura(x.origem, carta, uid, x)
          : null
        : ficha
          ? sobrevivente(ficha)
          : null;
      if (
        proximo &&
        (proximo.nome !== x.nome ||
          proximo.vida !== x.vida ||
          proximo.selo !== x.selo ||
          proximo.arte !== x.arte ||
          JSON.stringify(proximo.condicoes) !== JSON.stringify(x.condicoes) ||
          !iguais(proximo.carta, x.carta))
      ) {
        atores[k] = proximo;
        mudou = true;
      }
    }
    if (mudou) {
      const timer = setTimeout(() => void salvar({ ...remoto, atores }), 100);
      return () => clearTimeout(timer);
    }
  }, [
    gm,
    remoto,
    cena,
    docs,
    JSON.stringify(fichas.map((r) => sobrevivente(r))),
  ]);
  function compartilhar(verso: boolean) {
    if (!privada || !chave)
      return <small>Inclua a ameaça no campo para revelar.</small>;
    const x = campo.atores[chave];
    async function enviar(ocultar = false) {
      const ok = await salvar({
        ...campo,
        atores: {
          ...campo.atores,
          [chave!]: { ...x, carta: ocultar ? null : revelar(privada!, verso) },
        },
      });
      avisar(
        ok
          ? ocultar
            ? "Carta recolhida."
            : verso
              ? "Verso revelado."
              : "Frente revelada."
          : "Confira o campo e tente de novo.",
      );
    }
    return (
      <>
        <ConfirmarAcao
          titulo={
            verso
              ? "Revelar todos os segredos à mesa?"
              : "Mostrar só a frente à mesa?"
          }
          confirmacao="Confirmar revelação"
          icone={<Eye />}
          executar={() => void enviar()}
        >
          {verso ? "Revelar verso" : "Revelar frente"}
        </ConfirmarAcao>
        {x.carta && (
          <button onClick={() => void enviar(true)}>Recolher carta</button>
        )}
      </>
    );
  }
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
          avisar(
            e.poder +
              " · " +
              e.acao +
              " · Cena " +
              (c.cena?.numeroExibido ?? cena),
          );
      } else {
        if (
          chave &&
          !(await salvar(aplicar(campo, { tipo: "sair", id: chave }, uid, gm)))
        )
          throw Error();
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
  useEffect(() => {
    if (!ativa) escolher("");
  }, [ativa]);
  if (!ativa) return null;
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
                  <Selo arte={r.carta.arte} tipo={r.carta.selo} />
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
                compartilhar,
              }}
            />
          )}
        </>
      )}
      {indisponivel ? (
        <div role="alert">
          Campo indisponível. Confira a conexão e as regras da campanha.{" "}
          <button onClick={() => tentar((t) => t + 1)}>Reconectar</button>
        </div>
      ) : remoto === undefined ? (
        <p>Conectando à cena…</p>
      ) : (
        <CampoLivre
          key={cena}
          {...{ gm, uid, fichas, cartas, salvar }}
          abrir={escolher}
          f={campo}
        />
      )}
      {falha && <p role="alert">{falha}</p>}
    </div>
  );
}
// O Firestore devolve as chaves de mapas em outra ordem.
function iguais(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(
      ([k, v]) =>
        Object.hasOwn(b, k) && iguais(v, (b as Record<string, unknown>)[k]),
    )
  );
}
