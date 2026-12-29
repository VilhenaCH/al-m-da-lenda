import type { Ficha } from "./ficha";
export const tracos = [
  {
    nome: "Perspicaz",
    texto:
      "Percebe o que ficou nas entrelinhas de uma conversa. Com o aval do mestre, use o dado do traço para perceber o que uma testemunha evita dizer.",
    proposta: false,
  },
  {
    nome: "Atento",
    texto: "Faça uma pergunta ao mestre sobre a cena. Ele responde a verdade.",
    proposta: true,
  },
  {
    nome: "Pragmático",
    texto:
      "Preserve um recurso que seria gasto, como um uso de kit, munição, desgaste ou um Ponto de Adversidade.",
    proposta: true,
  },
  {
    nome: "Estudioso",
    texto: "Para este teste, trate a habilidade como treinada.",
    proposta: true,
  },
  {
    nome: "Simpático",
    texto:
      "Peça um favor pequeno a alguém que não seja hostil. A pessoa atende sem teste.",
    proposta: true,
  },
  {
    nome: "Dissimulado",
    texto: "Realize uma ação sem que descubram que foi você.",
    proposta: true,
  },
  {
    nome: "Generoso",
    texto: "Dê 2 dos seus Pontos de Adversidade a um aliado.",
    proposta: true,
  },
  {
    nome: "Brincalhão",
    texto: "Um aliado supera a interferência de um trauma sem rolar.",
    proposta: true,
  },
  {
    nome: "Teimoso",
    texto: "Refaça um teste que falhou. O novo resultado resolve o teste.",
    proposta: true,
  },
  {
    nome: "Meticuloso",
    texto: "Uma falha por até 2 abaixo da DT conta como sucesso.",
    proposta: true,
  },
  {
    nome: "Precavido",
    texto:
      "Tire da mochila um item comum que não ocupa espaço e fica com você até o fim da cena.",
    proposta: true,
  },
  {
    nome: "Otimista",
    texto:
      "Ao falhar em um teste, ganhe 1 Ponto de Adversidade adicional, até o limite da reserva.",
    proposta: true,
  },
  {
    nome: "Resiliente",
    texto: "Ao recuperar PV em uma pausa curta, recupere 4 PV adicionais.",
    proposta: true,
  },
  {
    nome: "Inquebrável",
    texto:
      "Um ataque que acerta por uma margem de 0 ou 1 sobre a sua DT não causa dano.",
    proposta: true,
  },
  {
    nome: "Estoico",
    texto:
      "Reduza em 2 a DT de um teste para resistir a uma situação traumática.",
    proposta: true,
  },
  {
    nome: "Determinado",
    texto: "Ignore uma condição ou limitação até o fim da cena.",
    proposta: true,
  },
  {
    nome: "Esquivo",
    texto: "Receba uma reação adicional nesta rodada.",
    proposta: true,
  },
  {
    nome: "Agressivo",
    texto: "Um acerto seu causa +2 de dano.",
    proposta: true,
  },
  {
    nome: "Audacioso",
    texto: "Aja agora, antes de quem seria o próximo.",
    proposta: true,
  },
];
export const traumas = [
  {
    nome: "Medo do escuro",
    texto:
      "Perder a luz torna difícil avançar ou manter a atenção longe do que ficou fora do feixe.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de altura",
    texto:
      "Diante de uma queda, cada passo pede apoio, mesmo com espaço suficiente para passar.",
    categoria: "Fobias",
  },
  {
    nome: "Claustrofobia",
    texto:
      "Num lugar apertado ou fechado, a vontade de sair toma o lugar da tarefa que trouxe você até ali.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de espaços abertos",
    texto:
      "Atravessar um lugar amplo sem abrigo dá a sensação de estar exposto de todos os lados.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de multidões",
    texto:
      "O movimento de muita gente embaralha rostos e saídas. Fica difícil acompanhar quem você veio procurar.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de ficar só",
    texto:
      "Perder os outros de vista faz você interromper o que está fazendo para confirmar onde eles estão.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de água funda",
    texto:
      "A possibilidade de perder o chão sob os pés basta para hesitar, mesmo quando a água parece calma.",
    categoria: "Fobias",
  },
  {
    nome: "Medo do fogo",
    texto:
      "O calor e o movimento das chamas puxam sua atenção, mesmo quando você precisa olhar para outro lugar.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de tempestades",
    texto:
      "Entre um trovão e outro, você espera a próxima pancada e perde parte do que acontece ao redor.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de neblina",
    texto:
      "Quando o caminho desaparece a poucos metros, você começa a desconfiar da direção e da distância.",
    categoria: "Fobias",
  },
  {
    nome: "Medo do silêncio",
    texto:
      "A ausência de som faz você esperar que alguma coisa esteja prestes a romper o silêncio.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de estampidos",
    texto:
      "Um som brusco pode fazer você se abaixar, largar algo ou interromper uma fala no meio.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de espelhos",
    texto:
      "Você evita olhar de frente para o reflexo ou perde tempo conferindo se ele acompanhou seu movimento.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de bonecas",
    texto:
      "É difícil dar as costas a uma figura que parece continuar prestando atenção em você.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de retratos",
    texto:
      "O olhar de um rosto pintado ou fotografado parece acompanhar você pelo cômodo.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de máscaras",
    texto:
      "Um rosto coberto torna difícil confiar na voz, no gesto ou na intenção de quem está por trás dele.",
    categoria: "Fobias",
  },
  {
    nome: "Aracnofobia",
    texto:
      "Uma aranha basta para desviar sua atenção daquilo que você precisava pegar ou examinar.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de enxames",
    texto:
      "Muitos movimentos pequenos ao mesmo tempo fazem você proteger o rosto ou recuar antes de entender o risco.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de cães",
    texto:
      "Um rosnado ou um cão correndo na sua direção pode interromper o que você estava tentando fazer.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de aves",
    texto:
      "Um bater de asas próximo faz você perder o foco ou buscar cobertura por instinto.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de ratos",
    texto:
      "Você hesita em pôr a mão ou o pé onde ouviu algo correr, mesmo que tenha parado de ouvir.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de sangue",
    texto:
      "Quando percebe sangue, manter as mãos firmes ou continuar olhando para a pessoa ferida se torna difícil.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de agulhas",
    texto:
      "A aproximação de uma ponta fina faz você se encolher ou afastar a mão antes de decidir o que fazer.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de dentes",
    texto:
      "Uma boca aberta ou dentes espalhados prendem seu olhar no pior momento possível.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de cadáveres",
    texto: "Você demora a tocar um corpo ou evita ficar de costas para ele.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de contaminação",
    texto:
      "Depois de um contato suspeito, fica difícil tocar no próprio rosto, usar o equipamento ou aceitar ajuda.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de hospitais",
    texto:
      "Luz, cheiro e corredores de hospital fazem você buscar a saída quando precisava encontrar alguém ou esperar atendimento.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de ser enterrado vivo",
    texto:
      "Terra caindo, um espaço sob escombros ou uma tampa pesada fazem você calcular como sair antes de entrar.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de ser imobilizado",
    texto:
      "Quando percebe que pode ficar preso, soltar-se passa a parecer mais urgente que qualquer outro objetivo.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de dormir",
    texto:
      "Entregar a vigília a outra pessoa ou fechar os olhos parece deixar algo importante sem proteção.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de toque inesperado",
    texto:
      "Uma mão no ombro pode parecer uma tentativa de agarrar você, mesmo quando vem de um aliado.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de telefonemas",
    texto:
      "Você hesita em atender ou se desconcentra tentando descobrir quem está do outro lado antes de ouvir o recado.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de livros",
    texto:
      "Abrir um volume desconhecido ou continuar uma leitura que começou a incomodar exige esforço.",
    categoria: "Fobias",
  },
  {
    nome: "Medo da mata fechada",
    texto:
      "Quando a vegetação esconde o caminho, fica difícil confiar na própria direção ou no que se move ao lado.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de fantasmas",
    texto:
      "Um sinal interpretado como presença de um morto pode fazer você hesitar, mesmo diante de uma explicação comum.",
    categoria: "Fobias",
  },
  {
    nome: "Medo de lugares sagrados",
    texto:
      "Entrar ou permanecer num lugar consagrado pode dar a impressão de que você está sendo julgado ou reconhecido.",
    categoria: "Fobias",
  },
  {
    nome: "Contagem compulsiva",
    texto:
      "Você precisa fechar uma contagem. Se alguém interrompe, sente vontade de começar de novo.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Verificação compulsiva",
    texto:
      "Ver uma porta fechada ou um equipamento desligado raramente basta. Você sente que precisa voltar e conferir.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Simetria",
    texto:
      "Algo fora de alinhamento pede correção, mesmo quando arrumar o lugar chama mais atenção que deixá-lo como está.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Purificação",
    texto:
      "Você sente que precisa lavar, limpar ou separar o que tocou antes de voltar a usá-lo.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Acumulação",
    texto:
      "Descartar um objeto parece abrir mão de algo que vai fazer falta justamente quando você mais precisar.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Furto compulsivo",
    texto:
      "Você sente vontade de levar algo consigo, ainda que o objeto tenha pouco valor e pegá-lo traga risco.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Mentira compulsiva",
    texto:
      "Uma invenção sai primeiro. Depois você precisa decidir se corrige a história ou continua sustentando-a.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Confissão compulsiva",
    texto:
      "Guardar algo pesa tanto que você sente vontade de contar, mesmo para quem seria melhor manter no escuro.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Riso involuntário",
    texto:
      "Em momentos de tensão, o riso pode sair antes que você consiga explicar o que está sentindo.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Ímpeto de gritar",
    texto:
      "Você sente que precisa romper o silêncio, mesmo quando ser ouvido põe o grupo em risco.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Repetição de frases",
    texto:
      "Uma palavra ou frase pede para ser dita mais uma vez. Às vezes ela ocupa o lugar do que você pretendia dizer.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Dependência de amuletos",
    texto:
      "Agir sem conferir se o seu objeto de proteção continua ali parece se expor de propósito.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Oferendas",
    texto:
      "Você sente que precisa deixar algo para trás antes de entrar, atravessar ou sair de um lugar.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Registro compulsivo",
    texto:
      "Se algo importante aconteceu, você sente que precisa gravar ou anotar antes que o relato escape.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Preservação de vestígios",
    texto:
      "A ideia de mover, abandonar ou destruir algo que poderia esclarecer o ocorrido faz você hesitar.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Obsessão por justiça",
    texto:
      "A oportunidade de confrontar quem você considera culpado compete com o motivo de você estar ali.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Resgate compulsivo",
    texto:
      "A possibilidade de alguém ter ficado para trás faz você querer voltar, mesmo com o grupo a salvo.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Perseguição obsessiva",
    texto:
      "Perder um alvo de vista parece pior do que se separar dos outros ou abandonar o plano.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Expiação",
    texto:
      "Quando algo dá errado, você procura um preço que possa pagar pessoalmente para reparar a situação.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Busca de padrões",
    texto:
      "Números, repetições e coincidências pedem uma explicação. Quando parecem encaixar, é difícil olhar para outra coisa.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Necessidade de saber",
    texto:
      "Deixar uma pergunta em aberto faz você querer insistir, mesmo quando a resposta pode esperar.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Repetição de percurso",
    texto:
      "Você sente que precisa refazer um trecho ou entrar pela mesma passagem para seguir adiante.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Vigília compulsiva",
    texto:
      "Descansar enquanto alguém monta guarda parece passar adiante uma responsabilidade que é sua.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Recitação de nomes",
    texto:
      "Você sente que precisa nomear quem está presente ou quem se foi, como se esquecer alguém tivesse consequências.",
    categoria: "Manias e compulsões",
  },
  {
    nome: "Lapsos de memória",
    texto:
      "Um pedaço do que acabou de acontecer fica em branco. Você precisa se orientar pelo que vê ou pelo relato dos outros.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Lembranças intrusivas",
    texto:
      "Uma imagem ou sensação antiga volta tão nítida que, por um instante, compete com o que está acontecendo agora.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Vozes familiares",
    texto:
      "Você acha que ouviu alguém conhecido chamar, mesmo quando os outros ouviram só vento, estática ou passos.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Sensação de vigilância",
    texto:
      "Você fica convencido de que alguém acompanha seus movimentos e passa a esconder coisas de um observador que não localiza.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Rostos trocados",
    texto:
      "Por um instante, um desconhecido tem o rosto de alguém importante para você. A reação vem antes da dúvida.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Certeza de substituição",
    texto:
      "Um gesto diferente ou uma resposta fora do esperado faz você suspeitar que a pessoa à sua frente foi substituída.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Reflexo atrasado",
    texto:
      "Você tem a impressão de que sua imagem se moveu depois de você ou ficou olhando quando você virou o rosto.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Lugares repetidos",
    texto:
      "Um lugar novo parece ser outro que você já atravessou. Você pode confiar numa saída de que se lembra, mesmo sem vê-la.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Presságios",
    texto:
      "Um detalhe comum ganha peso de aviso. Quando ele reaparece, você hesita em seguir pelo caminho que escolheu.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Corpo estranho",
    texto:
      "Suas mãos, sua voz ou seus movimentos parecem pertencer a outra pessoa por alguns instantes.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Mundo distante",
    texto:
      "Vozes e ações parecem acontecer atrás de um vidro. Você vê o que se passa, mas demora a entender que precisa responder.",
    categoria: "Alterações de percepção e crença",
  },
  {
    nome: "Presença dos ausentes",
    texto:
      "Você sente que alguém que partiu ainda está por perto. Pode guardar um lugar, esperar uma resposta ou olhar para trás antes de seguir.",
    categoria: "Alterações de percepção e crença",
  },
];
// Corrigir só repetições ativas do catálogo. Perdas e marcas autorais são históricas.

export function reconciliarTraumas(f: Ficha): Ficha {
  if (!f.marcas?.length) return f;
  const vistos = new Map<string, number>();
  const unicas: NonNullable<Ficha["marcas"]> = [];
  const indices = f.marcas.map((m) => {
    const id = chave(m.nome);
    if (!m.perdida && nomesTrauma.has(id)) {
      if (vistos.has(id)) return vistos.get(id)!;
      vistos.set(id, unicas.length);
    }
    return unicas.push(m) - 1;
  });
  if (unicas.length === f.marcas.length) return f;
  return {
    ...f,
    marcas: unicas,
    ...(f.superados
      ? {
          superados: [
            ...new Set(
              f.superados
                .filter((i) => indices[i] !== undefined)
                .map((i) => indices[i]),
            ),
          ],
        }
      : {}),
  };
}
export const marcas = (f: Ficha) =>
  f.marcas ?? (f.traumas.trim() ? [{ nome: f.traumas, perdida: false }] : []);
export const grau = (f: Ficha, i: number) => f.graus?.[i] ?? 1;
export const usados = (f: Ficha, i: number) => f.usosTracos?.[i] ?? 0;
export const dadoTraco = (f: Ficha, i: number) => 2 + grau(f, i) * 2;
export const aumentos = (f: Ficha) =>
  f.tracos.reduce((s, _, i) => s + grau(f, i) - 1, 0);
export const chave = (s: string) =>
  s
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const nomesTrauma = new Set(traumas.map((t) => chave(t.nome)));
export function prontaIdentidade(f: Ficha) {
  const nomes = f.tracos.map(chave),
    ts = marcas(f);
  return (
    ((nomes.length === 4 && ts.length === 0) ||
      (nomes.length === 5 &&
        ts.length === 1 &&
        !ts[0].perdida &&
        traumas.some((t) => t.nome === ts[0].nome))) &&
    (!f.catalogoInicial || new Set(nomes).size === nomes.length) &&
    nomes.every(Boolean) &&
    f.tracos.every(
      (n, i) =>
        (!f.catalogoInicial || tracos.some((t) => t.nome === n)) &&
        [1, 2, 3].includes(grau(f, i)),
    ) &&
    aumentos(f) === 2
  );
}
export function novaCena(f: Ficha): Partial<Ficha> {
  return {
    usosTracos: [],
    superados: [],
    socialFalhou: false,
    cena: (f.cena ?? 0) + 1,
    interludioSolo: false,
  };
}
export const avancarPavor = (f: Ficha) => ({
  pavor: !f.pavor ? 6 : f.pavor >= 12 ? 20 : f.pavor + 2,
});
export function perder(f: Ficha, i: number, trauma?: string): Partial<Ficha> {
  if (!f.tracos[i]) throw Error("Traço indisponível.");
  if (
    trauma &&
    (marcas(f).length >= 4 ||
      marcas(f).some((m) => chave(m.nome) === chave(trauma)))
  )
    throw Error("Trauma indisponível.");
  const manter = (_: unknown, j: number) => j !== i;
  return {
    tracos: f.tracos.filter(manter),
    perdidos: [...(f.perdidos ?? []), f.tracos[i]],
    graus: f.tracos.map((_, j) => grau(f, j)).filter(manter),
    usosTracos: f.tracos.map((_, j) => usados(f, j)).filter(manter),
    ...(trauma
      ? {
          marcas: [...marcas(f), { nome: trauma, perdida: false }],
          traumas: "",
        }
      : {}),
  };
}
export function ativar(f: Ficha, i: number, nome: string): Partial<Ficha> {
  if (!nome || f.tracos[i] !== nome || usados(f, i) >= grau(f, i))
    throw Error("Traço indisponível nesta cena.");
  return { usosTracos: f.tracos.map((_, j) => usados(f, j) + Number(i === j)) };
}
