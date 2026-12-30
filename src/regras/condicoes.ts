import type { Atributo, Habilidade } from "./catalogo";
import { marcas } from "./identidade";
import { maxPV, type Ficha } from "./ficha";
import { chaveIntervalo, tem } from "./vantagens";
export const condicoes = [
  {
    nome: "Caído",
    inicio: "O personagem sofre Derrubar ou outro efeito que o deixe Caído.",
    texto:
      "O mestre considera a posição na DT de ataques. Rastejar custa o dobro. Levantar custa metade de um movimento e encerra a condição.",
    situacao: "Regra atual",
    grupo: "Posição e percepção",
  },
  {
    nome: "Agarrado",
    inicio: "Perde a disputa da manobra Agarrar.",
    texto:
      "Perde o deslocamento. Quem o segurou pode levá-lo junto usando metade do próprio deslocamento. Para escapar, gaste uma ação principal e vença um teste oposto de Conflito + Luta.",
    situacao: "Regra atual",
    grupo: "Posição e percepção",
  },
  {
    nome: "Imobilizado",
    inicio: "Algo prende o corpo do personagem.",
    texto:
      "Deslocamento zero e sem Esquiva. Ainda pode realizar ações que a prisão permita. Para sair, gaste uma ação principal e vença Esforço ou Mobilidade contra DT 7, 9 ou 12, ou seja solto por um aliado que gaste uma ação principal.",
    situacao: "Proposta",
    grupo: "Posição e percepção",
  },
  {
    nome: "Lento",
    inicio: "Uma lesão, um terreno ou um efeito reduz a mobilidade.",
    texto: "Deslocamento pela metade até o fim da causa ou da cena.",
    situacao: "Proposta",
    grupo: "Posição e percepção",
  },
  {
    nome: "Paralisado",
    inicio: "Um efeito trava o corpo do personagem.",
    texto:
      "Permanece consciente, sem ação, movimento ou reação. Ataques contra ele usam DT base 7. Termina ao passar em Garra + Sangue-frio, DT 9, no início de um turno próprio, ou ao fim da cena.",
    situacao: "Proposta",
    grupo: "Posição e percepção",
  },
  {
    nome: "Cegado",
    inicio:
      "A Lanterna vence o teste oposto de Conflito + Pontaria contra Corpo + Mobilidade, dentro de 9 m.",
    texto:
      "O deslocamento cai pela metade e os testes visuais que ainda forem possíveis têm DT +3. Termina no fim do próximo turno do alvo ou se ele gastar uma ação principal para recuperar a vista.",
    situacao: "Em revisão",
    grupo: "Posição e percepção",
  },
  {
    nome: "Surdo",
    inicio: "Um estrondo, uma lesão ou outro efeito impede a audição.",
    texto:
      "Sem avisos por voz ou rádio e DT +1 em testes que dependam da audição. Termina ao fim da cena. Se veio de lesão, a remoção pode exigir Medicina ou descanso completo.",
    situacao: "Proposta",
    grupo: "Posição e percepção",
  },
  {
    nome: "Ofuscado",
    inicio: "Um clarão ou outro efeito atrapalha a visão.",
    texto:
      "DT +1 em testes dependentes de visão e ataques à distância até o fim do próximo turno do personagem. Se também estiver Cegado, vale Cegado.",
    situacao: "Proposta",
    grupo: "Posição e percepção",
  },
  {
    nome: "Desprevenido",
    inicio: "A ameaça pega o personagem distraído.",
    texto:
      "Sem reação e com DT base 7 para ataques contra ele até o fim do primeiro turno dele no combate.",
    situacao: "Proposta",
    grupo: "Posição e percepção",
  },
  {
    nome: "Apavorado",
    inicio:
      "Falha em Garra + Sangue-frio diante de perigo iminente. A manifestação de um trauma relevante causa falha automática.",
    texto: "Recebe o Dado de Pavor. Tirar 1 nesse dado encerra o Pavor atual.",
    situacao: "Regra atual",
    grupo: "Mente e Pavor",
  },
  {
    nome: "Trauma",
    inicio:
      "Falha no teste para resistir a uma situação traumática ou escolhe começar com um trauma.",
    texto:
      "Permanece na ficha. Para superar a interferência durante a cena, gaste uma ação principal e teste Garra pura, DT 9. O quarto trauma provoca o colapso.",
    situacao: "Regra atual",
    grupo: "Mente e Pavor",
  },
  {
    nome: "Enlouquecido",
    inicio: "Acumula o quarto trauma.",
    texto:
      "O personagem entra em colapso. A mesa decide se o personagem passa ao mestre.",
    situacao: "Em revisão",
    grupo: "Mente e Pavor",
  },
  {
    nome: "Atordoado",
    inicio: "Um golpe ou choque compromete a ação do personagem.",
    texto:
      "A cada turno, escolha ação principal ou movimento. Sem reação. Termina no fim do próximo turno do personagem.",
    situacao: "Proposta",
    grupo: "Mente e Pavor",
  },
  {
    nome: "Confuso",
    inicio: "Um efeito compromete a noção do que está acontecendo.",
    texto:
      "No início do turno, role 1d6. Em 1 ou 2 perde a ação, em 3 ou 4 usa a ação principal contra o alvo mais próximo e em 5 ou 6 age normalmente. Termina com Amparo DT 9 feito por um aliado como ação principal, ou no fim da cena.",
    situacao: "Proposta",
    grupo: "Mente e Pavor",
  },
  {
    nome: "Fascinado",
    inicio:
      "Uma presença ou objeto prende a atenção do personagem. Quando houver resistência, teste Garra + Sangue-frio.",
    texto:
      "Sua atenção se volta para a fonte e os outros testes têm DT +1. Termina quando sofre dano ou um aliado gasta uma ação principal para chamar sua atenção.",
    situacao: "Proposta",
    grupo: "Mente e Pavor",
  },
  {
    nome: "Morrendo",
    inicio:
      "Resultado de 8 a 20 na tabela de 0 PV, com as sequelas de cada faixa.",
    texto:
      "Garra + Sobrevivência nas aberturas das rodadas seguintes, em DT 7, 9, 12, 15… Se falhar, morre. Estabilizar encerra Morrendo no sucesso e recupera 1 PV. Ao registrar a recuperação de PV, a ficha encerra os estados ligados à queda.",
    situacao: "Regra atual",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Inconsciente",
    inicio:
      "Ao entrar em Morrendo, salvo se uma regra mantiver a consciência, ou ao sofrer novo cansaço estando Exausto.",
    texto:
      "Sem ação, reação ou percepção da cena. Os testes de Morrendo continuam. Recuperar pelo menos 1 PV encerra o efeito ligado à queda. Se veio de cansaço, acorda ao fim da cena.",
    situacao: "Em revisão",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Ferimento temporário",
    inicio: "Resultado de 13 a 17 na tabela de 0 PV.",
    texto:
      "O mestre escolhe uma redução de um passo num atributo afetado ou uma limitação específica. Medicina remove a limitação. O atributo volta após descanso completo.",
    situacao: "Regra atual. Acúmulo em revisão",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Sangrando",
    inicio: "Uma ferida aberta causa sangramento contínuo.",
    texto:
      "Perde 1 PV na abertura de cada rodada, ou 1 PV por cena fora do combate. Termina com Medicina DT 7 como ação principal, sem gastar uso do kit, ou com descanso completo.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Em chamas",
    inicio: "O personagem pega fogo.",
    texto:
      "Sofre 1d6 de dano na abertura de cada rodada. Termina ao gastar uma ação principal para apagar as chamas ou entrar na água. A mesa decide se vale redução de dano.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Fatigado",
    inicio: "Esforço prolongado ou falta de descanso, a critério do mestre.",
    texto:
      "DT +1 em Esforço e Mobilidade até um descanso completo. Uma nova ocorrência pode levar a Exausto.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Exausto",
    inicio: "Sofre novo cansaço estando Fatigado.",
    texto:
      "Os testes com o atributo ligado à causa têm DT +2 até um descanso completo. Um novo cansaço pode deixar Inconsciente.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Enjoado",
    inicio:
      "Uma exposição compromete o equilíbrio ou a disposição do personagem.",
    texto:
      "Escolha ação principal ou movimento a cada turno. Mantenha a reação. Termina com Medicina DT 7 ou ao fim da cena.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Envenenado",
    inicio: "Falha em Corpo + Esforço contra a DT do veneno.",
    texto:
      "Perde PV na abertura de cada rodada, ou a cada cena fora de combate. Dano de 1 PV, 1d4 ou 1d6 conforme o veneno. Termina com Medicina contra a DT do veneno, como ação principal, ou ao fim da cena. Use só o veneno mais forte.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
  {
    nome: "Doente",
    inicio:
      "Uma doença, infecção ou exposição prolongada, a critério do mestre.",
    texto:
      "Os testes de Corpo têm DT +2 e a pausa curta cura metade. Termina com Medicina DT 9 seguida de descanso completo.",
    situacao: "Proposta",
    grupo: "Corpo e recuperação",
  },
] as const;
export const marcasParanormais = [
  {
    nome: "Estigma",
    texto:
      "A tatuagem ganha uma marca a cada Ritual de Convergência e fica completa no nível 6 de Exposição.",
    situacao: "Regra atual",
  },
  {
    nome: "Amálgama",
    texto:
      "Nos marcos 3, 5 e 6 o personagem adquire características das criaturas com que convergiu.",
    situacao: "Regra atual",
  },
  {
    nome: "Face queimada",
    texto:
      "Uma face usada para definir a criatura predominante fica queimada. Rolar essa face num marco posterior exige Garra + Sangue-frio e pode custar um traço.",
    situacao: "Regra atual",
  },
  {
    nome: "Peculiaridade",
    texto:
      "Uma carta ligada ao vínculo ritual deixa uma capacidade, uma limitação ou ambas. Combine com o mestre quantas cartas manter e o custo de romper o vínculo.",
    situacao: "Em revisão",
  },
] as const;
export type Condicao = (typeof condicoes)[number]["nome"];
export const derivadas: Condicao[] = ["Apavorado", "Trauma", "Enlouquecido"];
const deCena: Condicao[] = [
  "Lento",
  "Paralisado",
  "Surdo",
  "Confuso",
  "Enjoado",
  "Envenenado",
];
function persistidas(f: Ficha) {
  return (f.condicoes ?? []).filter(
    (n) =>
      !derivadas.includes(n) &&
      (n !== "Inconsciente" ||
        f.inconscienteManual ||
        (f.porCansaco ? f.fimCena === chaveIntervalo(f) : !f.pv)) &&
      (!deCena.includes(n) || !f.fimCena || f.fimCena === chaveIntervalo(f)),
  );
}
export function ativas(f: Ficha): Condicao[] {
  const nomes = persistidas(f);
  if (f.pavor) nomes.push("Apavorado");
  const total = marcas(f).filter((m) => !m.perdida).length;
  if (total) nomes.push("Trauma");
  if (total >= 4) nomes.push("Enlouquecido");
  return nomes;
}
export function aplicar(
  f: Ficha,
  nome: Condicao,
  atributo?: Atributo,
  porCansaco = false,
): Partial<Ficha> {
  if (derivadas.includes(nome) || !condicoes.some((c) => c.nome === nome))
    throw Error("Condição controlada pela ficha.");
  const antigas = persistidas(f);
  const cansaco: Condicao[] = ["Fatigado", "Exausto"];
  if (f.porCansaco) cansaco.push("Inconsciente");
  const muda = nome === "Inconsciente" ? porCansaco : cansaco.includes(nome);
  const lista = antigas.filter(
    (x) => x !== nome && (!muda || !cansaco.includes(x)),
  );
  const patch: Partial<Ficha> = {
    condicoes: [...lista, nome],
    fimCena: chaveIntervalo(f),
  };
  if (nome === "Inconsciente") {
    patch.porCansaco = porCansaco;
    if (f.inconscienteManual) patch.inconscienteManual = false;
  }
  if (nome === "Exausto") {
    if (!atributo) throw Error("Indique a causa da exaustão.");
    patch.exausto = atributo;
  }
  if (nome === "Ferimento temporário") patch.ferimento = atributo ?? "";
  return patch;
}
export function encerrar(f: Ficha, nome: Condicao): Partial<Ficha> {
  return {
    condicoes: persistidas(f).filter((x) => x !== nome),
    ...(nome === "Inconsciente" && f.inconscienteManual
      ? { inconscienteManual: false }
      : {}),
    ...(nome === "Ferimento temporário" ? { ferimento: "" as const } : {}),
  };
}
export const pesos: Partial<Record<Condicao, number>> = {
  Cegado: 3,
  Ofuscado: 1,
  Surdo: 1,
  Fatigado: 1,
  Doente: 2,
  Exausto: 2,
  Fascinado: 1,
};
export const grauCondicao = (p?: number) =>
  p ? ["", "Leve", "Média", "Grave"][p] + " · DT +" + p : "";
export function impactos(
  f: Ficha,
  a: Atributo,
  h: Habilidade | undefined,
  ctx: {
    visual?: boolean;
    auditivo?: boolean;
    foco?: boolean;
    disparo?: boolean;
  } = {},
) {
  const lista = persistidas(f);
  function calcular(n: Condicao) {
    switch (n) {
      case "Cegado":
        return ctx.visual ? pesos[n]! : 0;
      case "Ofuscado":
        return ctx.visual || ctx.disparo ? pesos[n]! : 0;
      case "Surdo":
        return ctx.auditivo ? pesos[n]! : 0;
      case "Fatigado":
        return h === "Mobilidade" || h === "Esforço" ? pesos[n]! : 0;
      case "Doente":
        return a === "Corpo" ? pesos[n]! : 0;
      case "Exausto":
        return a === f.exausto ? pesos[n]! : 0;
      case "Fascinado":
        return ctx.foco ? 0 : pesos[n]!;
      default:
        return 0;
    }
  }
  return lista
    .map((nome) => ({ nome, valor: calcular(nome) }))
    .filter((x) => x.valor > 0)
    .sort((a, b) => b.valor - a.valor);
}
export function penalidade(...args: Parameters<typeof impactos>) {
  return impactos(...args)[0]?.valor ?? 0;
}
export function semReacao(f: Ficha, esquiva = false) {
  const lista = persistidas(f);
  return (
    lista.some((x) =>
      ["Inconsciente", "Paralisado", "Desprevenido", "Atordoado"].includes(x),
    ) ||
    (esquiva && lista.includes("Imobilizado"))
  );
}
export function deslocamento(f: Ficha) {
  const lista = persistidas(f);
  if (
    lista.some((x) =>
      ["Inconsciente", "Agarrado", "Imobilizado", "Paralisado"].includes(x),
    )
  )
    return 0;
  const pesada = f.itens.some(
    (i) => i.local === "equipado" && (i.modelo || i.nome) === "Proteção pesada",
  );
  const base = pesada ? 7.5 : f.origem === "Atleta" ? 12 : 9;
  return lista.some((x) => x === "Lento" || x === "Cegado") ? base / 2 : base;
}
export function descanso(f: Ficha): Partial<Ficha> {
  const curar: Condicao[] = ["Sangrando", "Fatigado", "Exausto"];
  if (f.ferimento) curar.push("Ferimento temporário");
  return {
    pv: Math.max(f.pv, maxPV(f)),
    pausa: false,
    ferimento: "",
    condicoes: persistidas(f).filter((x) => !curar.includes(x)),
  };
}
export function pausa(f: Ficha, valor: number) {
  const cura = persistidas(f).includes("Doente")
    ? Math.floor(valor / 2)
    : valor;
  const pv = Math.max(f.pv, Math.min(maxPV(f), f.pv + cura));
  const excedente = tem(f, "Eu Descanso Depois")
    ? Math.max(0, f.pv + cura - pv)
    : 0;
  return { cura, pv, excedente };
}
