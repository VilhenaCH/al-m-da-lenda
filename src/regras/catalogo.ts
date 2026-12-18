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
    resumo:
      "**Uma vez por turno**, antes de rolar, gaste **1 PA** para usar **Tecnologia** ou **Erudição**. É preciso ter acesso à **internet** ou a uma **fonte útil** para a ação, como um manual.",
    abertura:
      "Se o grupo esbarra num aparelho que ninguém reconhece, você já está atrás do manual. Talvez tenha montado o servidor da turma, passado horas num jogo que ninguém mais conhecia ou tentado consertar um videogame nas férias. Na hora de improvisar, você lembra daquele fórum antigo ou de uma anotação que fez só por curiosidade.",
    effect:
      "**Uma vez por turno**, antes de rolar um teste, você pode gastar **1 Ponto de Adversidade** para usar **Tecnologia** ou **Erudição** no lugar da habilidade do teste. Você precisa ter acesso à internet ou a uma fonte específica de conhecimento que ajude na ação. Siga as demais regras do teste.",
  },
  {
    name: "Revoltado",
    fixed: "Sangue-frio",
    options: ["Esforço", "Furtividade", "Luta"],
    power: "Um certo alguém...",
    resumo: "**Recupere vida** e resista à primeira queda em **Morrendo**.",
    abertura:
      "Talvez tenha peitado a direção da escola por um amigo ou seja quem sempre acaba discutindo quando alguém tenta mandar na turma. Você conhece a sensação de continuar de pé quando todo mundo espera que desista. Pode ser a raiva que te mantém ali, a lealdade a alguém ou a certeza de que ainda tem coisa para resolver.",
    effect:
      "Você pode gastar Pontos de Adversidade para recuperar **2 PV por ponto**, até seus PV máximos. Em combate, use a cura no seu turno, enquanto estiver consciente. Você conserva a ação principal e o movimento.\n\nNa **primeira vez de cada cena** em que entraria em **Morrendo** inconsciente, você permanece consciente. **Uma vez por cena**, você pode usar esta cura para recuperar PV e sair de Morrendo por conta própria. Se a rodada seguinte abrir antes da cura, faça o teste de Morrendo normalmente na abertura.",
  },
  {
    name: "Patricinha",
    fixed: "Influência",
    options: ["Amparo", "Engano", "Investigação"],
    power: "Queridinha",
    resumo: "**Exploda os dados** com mais facilidade em **testes sociais**.",
    abertura:
      "Você aprendeu a perceber quando uma conversa mudou de tom. Talvez organizasse as festas da turma, cuidasse das redes do grêmio ou fosse a pessoa a quem todo mundo contava as novidades. Em jogo, esse talento pode aparecer quando você inclui alguém que ficou de fora, percebe uma fofoca tomando forma ou contorna uma conversa que começou mal.",
    effect:
      "Em qualquer teste social, você tem **margem de explosão +1** nos dois dados iniciais. Os dados de atributo e de habilidade explodem no máximo ou um ponto abaixo. Some o valor rolado e use o próximo dado da escala. Os dados extras explodem no máximo, e o **1d20** encerra a sequência.\n\nNa primeira falha social de cada cena, ganhe **2 Pontos de Adversidade no total**, até o limite de 5. São sociais os testes voltados a interagir com alguém, como persuadir, enganar, dar apoio ou conseguir informações numa entrevista.",
  },
  {
    name: "Atleta",
    fixed: "Mobilidade",
    options: ["Esforço", "Luta", "Pontaria"],
    power: "Concentração",
    resumo:
      "Troque um **turno de preparação** por **bônus** nos turnos seguintes.",
    abertura:
      "Seu treino pode ter vindo da pista da escola, da quadra do bairro ou de manhãs na piscina. Você conhece a espera antes da largada e tem um jeito de juntar a atenção quando tudo em volta distrai. Em cena, ajustar os cadarços, contar a respiração ou repetir uma frase de treino pode marcar o momento em que você se prepara para agir.",
    effect:
      "Seu deslocamento padrão é de **12 m por movimento**.\n\nEm iniciativa, gaste **todos os seus Pontos de Adversidade**, com pelo menos 1 na reserva, e dedique **a ação principal e o movimento do turno** para se concentrar. No início do seu próximo turno, receba um bônus igual ao gasto **em todos os seus testes e no dano que causar**. Nos turnos próprios posteriores, reduza o bônus em **1** no início de cada um, até zerar.\n\nSome o bônus ao dano já calculado, depois de aplicar eventuais multiplicadores e antes das reduções do alvo.\n\nSe gastar 3 pontos, o bônus será **+3** a partir do próximo turno, **+2** a partir do seguinte e **+1** a partir do outro.",
  },
  {
    name: "Enfermeiro",
    fixed: "Medicina",
    options: ["Amparo", "Investigação", "Sangue-frio"],
    power: "Medicina de Campo",
    resumo: "Cure aliados com seu dado de **Mente** e um **kit de Medicina**.",
    abertura:
      "Você pode ter vindo de plantões num hospital, de uma unidade de saúde ou de uma equipe que trabalhava longe do socorro. Enquanto os outros ainda contam o que viram, você já pergunta quem consegue andar e quem precisa de ajuda. Talvez fale com a pessoa ferida o tempo todo ou se concentre em dar instruções curtas para quem está por perto.",
    effect:
      "Em combate, gaste sua **ação principal** para curar um aliado adjacente. Ele recupera em PV o valor de **um dado de Mente seu**. Se gastar **1 uso do kit de Medicina**, role **dois dados de Mente** e some os resultados. Role a cura diretamente, sem teste de Medicina.\n\nPara curar um aliado em **Morrendo**, gaste **1 uso do kit**. O aliado recupera os PV da rolagem com dois dados de Mente e sai de Morrendo.\n\nQuando falhar em um **teste de Medicina**, ganhe **2 Pontos de Adversidade no total**, até o limite de 5.",
  },
  {
    name: "Caçador",
    fixed: "Sobrevivência",
    options: ["Furtividade", "Investigação", "Pontaria"],
    power: "O negócio da família",
    resumo: "Siga vestígios para acumular **bônus** contra uma **Caça**.",
    abertura:
      "Talvez tenha aprendido a seguir rastros com alguém da família, trabalhando no campo ou observando animais numa reserva. Você reconhece uma presença pelo que ela deixou para trás e guarda o que cada encontro ensinou. Pode seguir uma Caça para proteger quem mora ali, cumprir uma promessa ou descobrir por que uma caçada antiga terminou mal.",
    effect:
      "Ao encontrar vestígios de uma criatura ou pessoa e deduzir sua natureza ou identidade, você pode marcá-la como **Caça**. Mantenha apenas **uma Caça ativa por vez**. Comece com o bônus que já registrou para aquele tipo de criatura ou para aquela pessoa, ou com **0** se ainda não tiver registro.\n\nAo encontrar um novo vestígio da Caça ativa, gaste **2 Pontos de Adversidade** para aumentar em **+1 o bônus nas rolagens contra ela**. Você pode fazer esse gasto **uma vez por cena**, sem teto fixo para o bônus.\n\n- **Desistir.** Uma vez por sessão, você pode abandonar a Caça ativa para abrir espaço para outra. Se desistir antes do abate, perca os aumentos daquela caçada e conserve o bônus que já tinha registrado.\n- **Abater.** Libere a vaga da Caça ativa e registre o bônus final. Contra criaturas, ele passa a valer permanentemente para exemplares daquele tipo. Contra pessoas, vale apenas para a pessoa que você abateu.",
  },
  {
    name: "Mecânico",
    fixed: "Reparos",
    options: ["Condução", "Esforço", "Tecnologia"],
    power: "Gambiarra",
    resumo: "Improvise **ferramentas** para **habilidades** à sua escolha.",
    abertura:
      "Você pode ter aprendido numa oficina, ajudando em casa ou desmontando aparelhos no quarto. Com o tempo, ficou bom em reconhecer o que uma peça ainda pode fazer. Quando um equipamento faz falta, você costuma pedir que todo mundo esvazie a mochila para descobrir o que dá para improvisar com o que trouxeram.",
    effect:
      "**Uma vez por cena**, se tiver os materiais necessários, gaste **1 a 3 Pontos de Adversidade** para fabricar **uma Gambiarra por ponto gasto**. Na fabricação, escolha uma habilidade para cada item.\n\nQuem usar a Gambiarra ganha **+2 de Item** no total dos testes da habilidade escolhida em que a ferramenta puder ajudar. Ela funciona até o fim da cena em que for usada pela primeira vez.",
  },
  {
    name: "Repórter",
    fixed: "Investigação",
    options: ["Engano", "Influência", "Tecnologia"],
    power: "Publicar um Artigo",
    resumo: "Publique no **Interlúdio** para obter **benefícios temporários**.",
    abertura:
      "Pode ser que você escreva para o jornal da escola, mantenha um blog sobre a cidade ou trabalhe numa redação. Quando senta para contar o que aconteceu, decide que detalhe merece atenção e que pergunta ainda ficou sem resposta. Uma matéria difícil pode te deixar mais desconfiado, mais obstinado ou mais disposto a ouvir quem ficou de fora.",
    effect:
      "**Uma vez por sessão**, durante um **Interlúdio**, você pode publicar um artigo. Encerre o traço temporário do artigo anterior, se houver. Caso tenha uma vaga livre entre seus **seis traços ativos**, escolha um novo traço temporário. Use as regras comuns de traços. Ele dura até ser perdido ou até a próxima publicação.\n\nRole **1d4** a cada publicação, mesmo com todas as vagas ocupadas.\n\n| 1d4 | Efeito adicional |\n|---|---|\n| **1** | Nenhum. |\n| **2 ou 3** | Ganhe **+1 no total de todos os seus testes** até o fim da sessão. |\n| **4** | Escolha um atributo e aumente seu dado em **um passo**, até **1d20**. O aumento dura até o fim da sessão. |",
  },
  {
    name: "Motorista",
    fixed: "Condução",
    options: ["Investigação", "Reparos", "Sangue-frio"],
    power: "Volante firme",
    resumo: "Dirija sem os **agravantes externos** da manobra.",
    abertura:
      "Você conhece aquele momento no carro em que todo mundo espera que você decida se vale seguir ou parar. Talvez dirija uma van, faça entregas ou seja a pessoa da turma que sempre dá carona. Quando a viagem complica, pode conversar com os passageiros para acalmá-los ou pedir uns segundos de silêncio enquanto toma a decisão.\n\n**Você tem um veículo.**",
    effect:
      "Ao dirigir um veículo, ignore aumentos de dificuldade causados por fatores externos, como chuva, baixa visibilidade ou pista escorregadia. Use nos testes de Condução a **DT que a manobra teria em condições normais**.",
  },
  {
    name: "Vigilante",
    fixed: "Sangue-frio",
    options: ["Investigação", "Luta", "Tecnologia"],
    power: "Vigília",
    resumo: "**Interrompa uma ação** antes que seja tarde.",
    abertura:
      "Seus turnos podem ter sido numa portaria de hospital, num galpão ou numa escola depois do expediente. Você se acostumou a notar quando um barulho comum acontece fora de hora. Quando a situação muda, pode ser a pessoa que se adianta para ver o que houve ou quem espera o instante certo para intervir.",
    effect:
      "Na iniciativa livre, se ainda não agiu naquela rodada, você pode **tomar seu turno a qualquer momento**. Se outro personagem já declarou uma ação, você pode encaixar seu turno **antes ou logo depois de ela ser resolvida**.\n\nSe encaixar seu turno durante o de outro personagem, ele retoma a vez do ponto em que parou quando você terminar. Ao agir antes de uma ação declarada, você pode impedi-la com o que fizer no seu turno. Quando retomar a vez, o personagem pode seguir com a intenção original se ela ainda for possível ou escolher livremente outra ação que a situação permita.\n\nSe agir entre turnos, escolha quem segue pela regra normal da iniciativa.\n\nSua **DT base para ser acertado é 9**. Aplique a partir dela os ajustes do ataque e da reação defensiva.",
  },
  {
    name: "Teórico da Conspiração",
    fixed: "Investigação",
    options: ["Furtividade", "Ocultismo", "Sangue-frio"],
    power: "Eu já sabia!",
    resumo: "Preserve um **traço** e evite o **trauma** associado à perda.",
    abertura:
      "Talvez você guarde recortes, grave relatos de rádio ou mantenha um grupo sobre os sumiços no bairro. Uma teoria pode fazer você rever conversas antigas, desconfiar de uma coincidência ou ficar mal de ouvir que era tudo invenção. Quando o Impossível aparece, às vezes você consegue encaixá-lo numa hipótese que já tinha considerado.",
    effect:
      "Quando estiver prestes a perder um traço, gaste **2 Pontos de Adversidade** para preservá-lo. Se a perda também causaria um trauma, o gasto evita o trauma.",
  },
  {
    name: "Esotérico",
    fixed: "Ocultismo",
    options: ["Amparo", "Investigação", "Sangue-frio"],
    power: "Sussurros do Impossível",
    resumo: "Pergunte aos **sussurros** sobre uma **consequência imediata**.",
    abertura:
      "Talvez tenha aprendido a interpretar sonhos com alguém da família ou passado anos anotando relatos de assombração. Quando a situação aperta, você reserva um instante para ouvir o que mais ninguém percebeu. Pense no gesto que faz antes de escutar e no que faria se os sussurros contrariassem aquilo que você queria acreditar.",
    effect:
      "**Uma vez por cena**, antes de tentar uma ação, gaste **1 Ponto de Adversidade** para fazer uma pergunta de **sim ou não** sobre uma consequência imediata dela. Escolha cara ou coroa. O mestre fica com o outro lado e lança a moeda em segredo.\n\n- **Se o mestre ganhar**, os sussurros respondem sempre **não**.\n- **Se você ganhar**, os sussurros respondem **sim** ou **não** conforme a situação. Se a resposta depender de um teste ainda por fazer ou de outro acontecimento incerto, eles se calam.",
  },
  {
    name: "Marombeiro",
    fixed: "Esforço",
    options: ["Luta", "Medicina", "Mobilidade"],
    power: "Até a falha",
    resumo: "Repita **testes de Corpo** com **dados cada vez menores**.",
    abertura:
      "Na academia do bairro ou com equipamento emprestado em casa, você aprendeu a reconhecer a hora em que está cansado e ainda dá para tentar mais uma vez. Talvez tenha começado a treinar para acompanhar um amigo ou porque gostava de ver o próprio progresso. Em cena, a insistência pode aparecer no jeito de recuperar o fôlego e ajustar a postura antes de tentar de novo.",
    effect:
      "Na criação, depois de distribuir os atributos, aumente seu **dado normal de Corpo em um passo**, até **1d12**.\n\nSe falhar num teste que usa **Corpo**, você pode refazer a própria rolagem antes de aplicar as consequências. A **segunda tentativa é gratuita**. Se falhar novamente, pague **1 Ponto de Adversidade por nova tentativa**.\n\nA cada repetição, use Corpo **um passo abaixo** do dado anterior e role de novo o dado de habilidade, se houver. A redução vale para as tentativas daquele teste. Pare quando passar, desistir ou chegar à última tentativa com **1d4**. A última tentativa determina as consequências e o ganho de Adversidade.",
  },
  {
    name: "Militar",
    fixed: "Pontaria",
    options: ["Luta", "Sangue-frio", "Sobrevivência"],
    power: "Inspirar",
    resumo: "Aprimore um **treino** e ajude um aliado a **repetir um teste**.",
    abertura:
      "Uma coisa que você trouxe do quartel foi um jeito próprio de falar com alguém que acabou de errar. Talvez tenha voltado à vida civil faz pouco tempo, ou talvez o treinamento só apareça quando bate a pressão. Na hora de inspirar um aliado, você pode dar uma instrução curta ou ficar ao lado dele enquanto ele tenta de novo.",
    effect:
      "Na criação, depois de definir os treinos iniciais, escolha **Luta, Pontaria ou Sangue-frio** e suba o dado em **um grau de treinamento**. A habilidade passa de **1d4 para 1d6** se estiver sem treino ou de **1d6 para 1d8** se já for treinada.\n\nSe um aliado a até **9 m** acabar de falhar em um teste, gaste **2 Pontos de Adversidade** para que ele refaça a própria rolagem antes de aplicar as consequências. O novo resultado resolve o teste e determina o ganho de Adversidade pela falha.",
  },
  {
    name: "Trambiqueiro",
    fixed: "Engano",
    options: ["Crime"],
    power: "Farsante",
    resumo: "Imite o **efeito ativo** de uma **habilidade de Origem**.",
    abertura:
      "Você pode ter vivido de pequenos golpes, aprendido a interpretar papéis no palco ou sido quem sempre inventava a história quando a turma se metia em encrenca. Repara em como as pessoas falam e agem quando estão fazendo algo que dominam. Ao imitar alguém, pense em qual detalhe você trouxe daquela pessoa e com que facilidade os outros reconhecem a influência.",
    effect:
      "Gaste **2 Pontos de Adversidade** para usar **uma vez** o efeito ativo de uma habilidade de Origem de alguém que você viu nas últimas **24 horas**.\n\nOs 2 pontos cobrem toda a Adversidade da ativação. Se o efeito variar com a quantidade de pontos gastos, conte **2 pontos**. Siga as condições, a frequência, a duração e os demais custos do efeito copiado.",
  },
] as const satisfies readonly {
  name: string;
  fixed: Habilidade;
  options: readonly Habilidade[];
  power: string;
  resumo: string;
  abertura: string;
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
