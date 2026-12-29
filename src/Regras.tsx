import { useState } from "react";
import { BookOpen } from "./Icones";
import { Janela } from "./ui";
import { manobras } from "./regras/jogada";
import { origens } from "./regras/catalogo";
import { RegraOrigem } from "./Origem";
const assuntos = {
  Atributos: (
    <p>
      Distribua d4, d6, d8, d10 e d12, um por atributo. Ao escolher um dado já
      usado, você troca a distribuição.
    </p>
  ),
  Testes: (
    <>
      <p>
        Some o atributo e a habilidade. Igualar a Dificuldade (DT) já é sucesso.
        As dificuldades usuais são 7, 9 e 12. Vale o maior bônus de item. Some
        as outras fontes distintas.
      </p>
      <p>
        Quando o atributo atinge o máximo, role também o dado seguinte e some. A
        sequência vai até d20. Queridinha também permite explosões da habilidade
        em testes sociais.
      </p>
      <p>
        Para um crítico, tire o máximo natural no atributo e a metade superior
        da habilidade d6 ou maior. Ambos precisam contar. Um 20 natural válido
        tem prioridade.
      </p>
    </>
  ),
  "PV e PA": (
    <p>
      Toque para definir os Pontos de Vida (PV) e os Pontos de Adversidade (PA).
      Toque no último símbolo aceso para gastar um. Cada PA gasto após a rolagem
      soma +1. A falha final rende um PA, até cinco. A origem pode mudar o
      ganho. Uma pausa curta é permitida entre descansos completos.
    </p>
  ),
  "Traços e traumas": (
    <p>
      Escolha quatro traços ou cinco e um trauma. Distribua dois aumentos. Graus
      1, 2 e 3 permitem um, dois e três usos por cena com d4, d6 e d8. O dado de
      traço é separado. Superar um trauma exige uma ação e Garra pura contra DT
      9. O trauma inicial pode se manifestar desde a primeira cena. O quarto
      trauma causa colapso.
    </p>
  ),
  "Vantagens e condições": (
    <p>
      Comece com uma Vantagem. No Interlúdio, adicione uma ou troque uma que não
      seja permanente. Exposição é independente dos seis espaços. Condições
      leves, médias e graves sobem a DT em 1, 2 e 3. Só vale o maior aumento
      aplicável.
    </p>
  ),
  Combate: (
    <>
      <p>
        Na reação, escolha o multiplicador do atacante. Use ×1 para corpo a
        corpo. RD significa Redução de Dano.
      </p>
      <p>
        Manobras custam a ação principal. Compare os totais. Um 20 natural tem
        prioridade sobre o crítico. Em empate, ambos repetem. Registre o PA da
        falha após comparar.
      </p>
      {Object.entries(manobras).map(([n, t]) => (
        <p key={n}>
          <b>{n}</b> · {t}
        </p>
      ))}
    </>
  ),
  Pavor: (
    <p>
      Comece em d6 e suba um passo a cada novo efeito até d20. Após as
      explosões, ignore sequências abaixo do dado de Pavor. Sem sequências
      válidas, a falha é automática. Um 1 encerra o Pavor.
    </p>
  ),
};
type Assunto = keyof typeof assuntos;
export function Ajuda({ assunto }: { assunto: Assunto }) {
  const [aberta, abrir] = useState(false);
  return (
    <>
      <button
        type="button"
        className="ajuda-regra"
        aria-label={"Regras rápidas · " + assunto}
        onClick={() => abrir(true)}
      >
        <BookOpen />
      </button>
      {aberta && (
        <Janela titulo={assunto} fechar={() => abrir(false)}>
          {assuntos[assunto]}
        </Janela>
      )}
    </>
  );
}
export function Regras({ pavor }: { pavor: boolean }) {
  return (
    <div className="consulta-regras">
      {(Object.keys(assuntos) as Assunto[])
        .filter((n) => n !== "Pavor" || pavor)
        .map((n) => (
          <details key={n}>
            <summary>{n}</summary>
            {assuntos[n]}
          </details>
        ))}
      <details>
        <summary>Origens</summary>
        {origens.map((o) => (
          <details key={o.name}>
            <summary>
              {o.name} · {o.power}
            </summary>
            <RegraOrigem o={o} />
          </details>
        ))}
      </details>
    </div>
  );
}
