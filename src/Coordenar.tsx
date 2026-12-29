import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Remota } from "./campanha";
import type { Ficha } from "./regras/ficha";
import { tem, type Vantagem } from "./regras/vantagens";
import { deslocamento } from "./regras/condicoes";
import { Insignia } from "./Insignia";
import { Janela } from "./ui";
import { Expansao, Presenca } from "./Movimento";

const propostas: Partial<
  Record<Vantagem, (quem: string, alvo: string, f: Ficha) => string>
> = {
  "Eu Pago a Conta": (a, b) =>
    a + " assume a consequência de " + b + " por 1 PA. A falha permanece.",
  "Na Minha Frente": (a, b) =>
    a + " gasta a reação e vira o alvo no lugar de " + b + " antes do ataque.",
  "Segura Minha Mão": (a, b) =>
    a + " gasta a reação. " + b + " marca a ajuda de +2 no teste de Garra.",
  "Deixa Que Eu Aguento": (a, b) =>
    a +
    " recebe o Pavor no lugar de " +
    b +
    ". O mestre ajusta os dados no escudo.",
  "Nós Vamos Viver para Sempre": (a, b) =>
    a + " anula o dano de um acerto. " + b + " marca Sangrando.",
  "Ninguém Fica pra Trás": (a, b, f) =>
    a +
    " gasta ação, movimento e reação para levar " +
    b +
    " até " +
    (deslocamento(f) / 2).toLocaleString("pt-BR") +
    " m.",
  "Eu Descanso Depois": (a, b) =>
    a +
    " oferece a " +
    b +
    " os PV que sobraram da pausa, até o máximo do aliado.",
  Família: (a, b) =>
    a + " pede a " + b + " autorização para gastar 1 PA da reserva.",
};
export function Combinar({ nome, f }: { nome: Vantagem; f: Ficha }) {
  const [aberto, abrir] = useState(false),
    [alvo, escrever] = useState("");
  const proposta = propostas[nome];
  if (!proposta) return null;
  return (
    <div className="combinar">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => abrir(!aberto)}
      >
        Combinar com a mesa
      </button>
      <Presenca>
        {aberto && (
          <Expansao>
            <label>
              Aliado
              <input
                maxLength={90}
                value={alvo}
                onChange={(e) => escrever(e.target.value)}
                placeholder="Nome do personagem"
              />
            </label>
            <p>
              {proposta(
                f.nome || "Meu personagem",
                alvo.trim() || "um aliado",
                f,
              )}
            </p>
            <small>
              Proposta para falar na mesa. Nada é enviado ou aplicado.
            </small>
          </Expansao>
        )}
      </Presenca>
    </div>
  );
}

type Registro = { saldo: number; texto: string };
type Mesa = { grupos: Map<string, Registro[]>; vinculo: string[] };
const Contexto = createContext<Map<string, Mesa> | null>(null);
// A memória pertence à sessão autenticada. A troca de conta desmonta este provedor.
export function MemoriaMesa({ children }: { children: ReactNode }) {
  const mesas = useRef(new Map<string, Mesa>());
  return (
    <Contexto.Provider value={mesas.current}>{children}</Contexto.Provider>
  );
}
export function Reserva({ mesa, fichas }: { mesa: string; fichas: Remota[] }) {
  const local = useRef(new Map<string, Mesa>());
  const mesas = useContext(Contexto) ?? local.current;
  const [aberto, abrir] = useState(false);
  const candidatos = fichas
    .filter((r) => r.f.mesa === mesa && tem(r.f, "Família"))
    .map((r) => ({ id: JSON.stringify([r.dono, r.f.id]), nome: r.f.nome }));
  if (candidatos.length < 2) return null;
  return (
    <>
      <button className="abrir-reserva" onClick={() => abrir(true)}>
        <Insignia nome="Família" />
        Reserva de Família
      </button>
      {aberto && (
        <Janela titulo="Família" fechar={() => abrir(false)}>
          <Contabilidade
            key={JSON.stringify([mesa, candidatos.map((x) => x.id).sort()])}
            {...{ candidatos, mesa, mesas }}
          />
        </Janela>
      )}
    </>
  );
}
function Contabilidade({
  mesa,
  mesas,
  candidatos,
}: {
  mesa: string;
  mesas: Map<string, Mesa>;
  candidatos: { id: string; nome: string }[];
}) {
  const [dados, set] = useState<Mesa>(
    () => mesas.get(mesa) ?? { grupos: new Map(), vinculo: [] },
  );
  const [quem, autor] = useState(""),
    [aceite, confirmar] = useState("");
  const nomes = new Map(candidatos.map((x) => [x.id, x.nome]));
  const vinculo = dados.vinculo.filter((id) => nomes.has(id));
  const chave = JSON.stringify(vinculo.slice().sort());
  const historico = dados.grupos.get(chave) ?? [];
  const saldo = historico.at(-1)?.saldo ?? 0;
  function atualizar(proximo: Mesa) {
    set(proximo);
    mesas.set(mesa, proximo);
    confirmar("");
  }
  function gravar(lista: Registro[]) {
    const grupos = new Map(dados.grupos);
    grupos.set(chave, lista);
    atualizar({ grupos, vinculo });
  }
  function registrar(tipo: "ganho" | "perda" | "gasto") {
    const gasto = tipo === "gasto",
      delta = tipo === "ganho" ? 1 : -1;
    if (
      !vinculo.includes(quem) ||
      saldo + delta < 0 ||
      saldo + delta > 5 ||
      (gasto && (!vinculo.includes(aceite) || quem === aceite))
    )
      return;
    const texto =
      nomes.get(quem) +
      (gasto
        ? " gastou 1 PA com o acordo de " + nomes.get(aceite)
        : delta > 0
          ? " ganhou 1 PA"
          : " perdeu 1 PA");
    gravar([...historico, { saldo: saldo + delta, texto }]);
  }
  return (
    <div className="reserva-familia">
      <small>
        Saldo por vínculo, só nesta janela. Recarregar zera o contador. Os PA
        das fichas ficam intactos.
      </small>
      <div className="vinculo-familia">
        {candidatos.map(({ id, nome }) => (
          <button
            key={id}
            aria-pressed={vinculo.includes(id)}
            onClick={() => {
              autor("");
              atualizar({
                ...dados,
                vinculo: vinculo.includes(id)
                  ? vinculo.filter((x) => id !== x)
                  : [...vinculo, id],
              });
            }}
          >
            {nome}
          </button>
        ))}
      </div>
      {vinculo.length < 2 ? (
        <small>Escolha pelo menos dois personagens do vínculo.</small>
      ) : (
        <>
          <div className="saldo-familia" aria-live="polite">
            <Insignia
              key={saldo}
              nome="Família"
              estado={saldo ? "Ativa" : "Disponível"}
            />
            <strong>{saldo} / 5 PA</strong>
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n} data-cheio={saldo >= n} />
            ))}
          </div>
          <label>
            Personagem
            <select
              value={quem}
              onChange={(e) => {
                autor(e.target.value);
                confirmar("");
              }}
            >
              <option value="">Escolher</option>
              {vinculo.map((id) => (
                <option key={id} value={id}>
                  {nomes.get(id)}
                </option>
              ))}
            </select>
          </label>
          <div className="operar-reserva">
            <button
              disabled={!quem || saldo >= 5}
              onClick={() => registrar("ganho")}
            >
              Ganho +1
            </button>
            <button
              disabled={!quem || !saldo}
              onClick={() => registrar("perda")}
            >
              Perda −1
            </button>
          </div>
          <label>
            Quem concordou com o gasto?
            <select
              disabled={!quem || !saldo}
              value={aceite}
              onChange={(e) => confirmar(e.target.value)}
            >
              <option value="">Escolher aliado</option>
              {vinculo
                .filter((id) => id !== quem)
                .map((id) => (
                  <option key={id} value={id}>
                    {nomes.get(id)}
                  </option>
                ))}
            </select>
          </label>
          <button
            className="primary"
            disabled={!saldo || !quem || !aceite}
            onClick={() => registrar("gasto")}
          >
            Registrar gasto de 1 PA
          </button>
          {!!historico.length && (
            <div className="registro-familia">
              <small role="status">{historico.at(-1)?.texto}</small>
              <button
                aria-label="Desfazer no contador"
                onClick={() => gravar(historico.slice(0, -1))}
              >
                Desfazer
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
