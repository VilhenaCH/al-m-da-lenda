export const atributos = [
  "Corpo",
  "Mente",
  "Garra",
  "Conflito",
  "Carisma",
] as const;
export type Atributo = (typeof atributos)[number];
export const habilidades = {
  Amparo: "Carisma",
  Condução: "Mente",
  Crime: "Corpo",
  Engano: "Carisma",
  Erudição: "Mente",
  Esforço: "Corpo",
  Furtividade: "Corpo",
  Influência: "Carisma",
  Investigação: "Mente",
  Luta: "Conflito",
  Medicina: "Mente",
  Mobilidade: "Corpo",
  Ocultismo: "Mente",
  Pontaria: "Conflito",
  Reparos: "Mente",
  "Sangue-frio": "Garra",
  Sobrevivência: "Garra",
  Tecnologia: "Mente",
} as const;
export type Habilidade = keyof typeof habilidades;
export const lista = Object.keys(habilidades) as Habilidade[];
export const origens = [
  {
    name: "Nerdola",
    fixed: "Tecnologia",
    options: ["Investigação", "Ocultismo", "Reparos"],
    power: "Bazinga!",
    effect:
      "Com acesso a uma fonte relevante, gaste 1 de Adversidade antes de rolar para substituir a habilidade por Tecnologia ou Erudição. Uma vez por teste.",
  },
  {
    name: "Revoltado",
    fixed: "Sangue-frio",
    options: ["Esforço", "Furtividade", "Luta"],
    power: "Um certo alguém...",
    effect:
      "Recupere 2 PV por ponto de Adversidade no seu turno, consciente, sem gastar ação ou movimento. Na primeira queda da cena em Morrendo, mantenha a consciência. Só pode sair desse estado sozinho uma vez por cena.",
  },
  {
    name: "Patricinha",
    fixed: "Influência",
    options: ["Amparo", "Engano", "Investigação"],
    power: "Queridinha",
    effect:
      "Em testes sociais, os dois dados iniciais também explodem um ponto abaixo do máximo. A primeira falha social da cena rende 2 de Adversidade no total.",
  },
  {
    name: "Atleta",
    fixed: "Mobilidade",
    options: ["Esforço", "Luta", "Pontaria"],
    power: "Concentração",
    effect:
      "Mova-se 12 m. Em iniciativa, gaste um turno e toda a Adversidade. No próximo turno some o gasto a testes e dano antes das reduções. Reduza o bônus em 1 a cada turno seguinte.",
  },
  {
    name: "Enfermeiro",
    fixed: "Medicina",
    options: ["Amparo", "Investigação", "Sangue-frio"],
    power: "Medicina de Campo",
    effect:
      "Em combate, use a ação para curar um aliado adjacente com um dado de Mente ou dois com um uso do kit. O kit é obrigatório para tirá-lo de Morrendo. Falhar em Medicina rende 2 de Adversidade.",
  },
  {
    name: "Caçador",
    fixed: "Sobrevivência",
    options: ["Furtividade", "Investigação", "Pontaria"],
    power: "O negócio da família",
    effect:
      "Identifique uma Caça pelos vestígios. Uma vez por cena, um novo vestígio permite gastar 2 de Adversidade para somar +1 contra ela. O abate consolida o bônus para o tipo ou pessoa. Desistir apaga o progresso e só é possível uma vez por sessão.",
  },
  {
    name: "Mecânico",
    fixed: "Reparos",
    options: ["Condução", "Esforço", "Tecnologia"],
    power: "Gambiarra",
    effect:
      "Uma vez por cena, com materiais, fabrique até três itens por 1 de Adversidade cada. Cada um dá +2 de Item a uma habilidade até o fim da cena do primeiro uso.",
  },
  {
    name: "Repórter",
    fixed: "Investigação",
    options: ["Engano", "Influência", "Tecnologia"],
    power: "Publicar um Artigo",
    effect:
      "Uma vez por sessão, no Interlúdio, publique para receber um traço temporário se houver vaga. Role 1d4. Com 2 ou 3, ganhe +1 em testes. Com 4, suba um atributo um passo. O bônus dura até o fim da sessão.",
  },
  {
    name: "Motorista",
    fixed: "Condução",
    options: ["Investigação", "Reparos", "Sangue-frio"],
    power: "Volante firme",
    effect:
      "Você tem um veículo. Ao dirigir, use a dificuldade normal da manobra, ignorando agravantes externos.",
  },
  {
    name: "Vigilante",
    fixed: "Sangue-frio",
    options: ["Investigação", "Luta", "Tecnologia"],
    power: "Vigília",
    effect:
      "Você pode antecipar seu turno antes ou depois de uma ação declarada se ainda não agiu na rodada. Sua DT base para ser atingido é 9.",
  },
  {
    name: "Teórico da Conspiração",
    fixed: "Investigação",
    options: ["Furtividade", "Ocultismo", "Sangue-frio"],
    power: "Eu já sabia!",
    effect:
      "Gaste 2 de Adversidade para preservar um traço prestes a ser perdido e evitar o trauma associado.",
  },
  {
    name: "Esotérico",
    fixed: "Ocultismo",
    options: ["Amparo", "Investigação", "Sangue-frio"],
    power: "Sussurros do Impossível",
    effect:
      "Uma vez por cena, gaste 1 de Adversidade por uma pergunta de sim ou não sobre uma consequência imediata. O mestre decide em segredo na moeda. Se ele vencer, a resposta é não. Se você vencer, ouça a verdade ou silêncio se for incerta.",
  },
  {
    name: "Marombeiro",
    fixed: "Esforço",
    options: ["Luta", "Medicina", "Mobilidade"],
    power: "Até a falha",
    effect:
      "Corpo sobe um passo na criação, até d12. Ao falhar em Corpo, repita com um dado um passo menor até d4. A segunda tentativa é grátis, as demais custam 1 de Adversidade. Só vale a última.",
  },
  {
    name: "Militar",
    fixed: "Pontaria",
    options: ["Luta", "Sangue-frio", "Sobrevivência"],
    power: "Inspirar",
    effect:
      "Na criação, suba Luta, Pontaria ou Sangue-frio em um grau. Gaste 2 de Adversidade para um aliado a até 9 m refazer um teste que falhou antes das consequências. Vale o novo resultado.",
  },
  {
    name: "Trambiqueiro",
    fixed: "Engano",
    options: ["Crime"],
    power: "Farsante",
    effect:
      "Gaste 2 de Adversidade para copiar uma ativação de uma habilidade de Origem de alguém visto nas últimas 24 h. O gasto cobre a ativação e conta como 2 para custos variáveis.",
  },
] as const satisfies readonly {
  name: string;
  fixed: Habilidade;
  options: readonly Habilidade[];
  power: string;
  effect: string;
}[];
export type Origem = (typeof origens)[number];
export const militar = ["Luta", "Pontaria", "Sangue-frio"] as const;
export const exemplos = [
  "Atento",
  "Teimoso",
  "Generoso",
  "Audacioso",
  "Brincalhão",
];
