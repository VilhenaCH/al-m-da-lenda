# Ameaças e iniciativa livre

Estudo visual de Codex · 29/12/2026. Os retratos, o Galheiro e O Sol Oco são exemplos de composição. A Noiva vem do pedido. Nenhuma dessas fichas nasce no acervo do mestre.

## 1. Ler uma ameaça sem abrir uma ficha de sobrevivente

![A Noiva frente e verso, e um Círculo alto](cartas1200.png)

Em Campanhas → Escudo → Iniciativa, a fileira de insígnias abre as cartas. Em edição, cada campo ocupa o lugar da informação que substitui. Círculos I a VI sugerem valores editáveis, preservando a diferença entre a sugestão +2 e o exemplo ajustado para +3. De VII a IX entra a condição de encerramento. [Frente a 320 px](carta320.png).

A insígnia ganha duas pontas laterais vermelhas. A faixa dourada rola o ataque. Cada poder tem uma ação direta e opções manuais. Virar consulta o verso. Revelar é um segundo gesto explícito que muda a visão da mesa. O custo da Peculiaridade fica colado ao efeito.

## 2. Quem age em seguida?

![Jogador na vez](jogador390.png) ![Destinos válidos](escolha390.png)

No celular, ameaças em cima e sobreviventes embaixo. No computador, lados opostos. A figura ativa cresce e avança para o centro. As que já agiram recuam e perdem cor. As outras conservam a forma e o contraste. Ao passar a vez só os destinos válidos recebem cantos âmbar. A mudança acompanha o mesmo retrato sem bloquear cliques. Com movimento reduzido o estado final aparece direto.

O último escolhe outro participante para abrir a rodada. O losango de reação aceso ou vazado é independente do turno e reacende na nova rodada. O mestre pode intervir inclusive para resolver Vigília e a saída de quem estava agindo.

## 3. A mesma cena em dois níveis de acesso

![Mestre em tela larga](mestre1080.png)

Sem corte, um corte, dois cortes e X comunicam íntegro, ferido, muito ferido e zero PV. O símbolo da condição ocupa outro canto. Só o mestre recebe a vida exata da ameaça. O campo do jogador mostra o estado. As permissões das fichas de sobrevivente continuam iguais.

Validar em 320, 390, 820 e 1080 px, com e sem movimento. Simular uma saída no meio do turno e dois pedidos simultâneos de passagem. Conferir as regras no emulador antes de compartilhar a cena. A publicação das regras do Firestore cabe ao responsável pela mesa.

## Implementação

[Versão testada](https://github.com/VilhenaCH/al-m-da-lenda/commit/01d41f36fc8b94118e7417fd3488f82c005016d8) · Codex · OpenAI. Capturas do componente real em campanha simulada. Dados e nomes de teste são descartáveis.

### Carta no escudo

Em **Campanhas → abrir campanha → Iniciativa → Criar ameaça**, escolha o Círculo e preencha a frente. Ajustar o Círculo reaplica os números sugeridos. Escolha uma das três insígnias ou envie uma imagem própria. Vire para escrever no verso. O botão Salvar carta grava os dois lados. Na carta salva, toque no último coração preenchido para tirar um ponto, inclusive o último PV. Toque no ataque ou na resistência para rolar em segredo.

![Frente com poderes](cartaReal390.png) ![Verso do mestre](versoReal390.png)

[Exemplo de Círculo VIII com campos opcionais vazios](altoReal390.png). Para forçar, ignorar ou desfazer um poder, abra as reticências ao lado dele. O registro marca a decisão. O mestre resolve os efeitos na mesa.

### Ordem livre

Em **Iniciativa → + Participantes**, inclua sobreviventes e ameaças. Volte ao campo e toque em quem inicia. Use **Passar a vez** e toque em um retrato com cantos dourados. No fim da rodada, escolha outra pessoa para abrir a próxima. Se só restar uma peça, o mestre pode abrir uma nova rodada em **Intervir na rodada**. Use esse menu também para resolver Vigília, devolver uma reação ou mudar a ordem.

![Escudo do mestre](escudo1366.png)

### Visão dos jogadores

O campo mostra o estado visual. Com vida cheia, a peça fica intacta. Abaixo do máximo, recebe um corte. Na metade ou menos, recebe dois. A zero, recebe um X. Esse limiar é uma convenção visual. Para gastar a reação, toque na própria peça antes de passar a vez. Abrir uma ficha continua respeitando as permissões existentes.

![Sem números no campo](jogadorReal390.png) ![Passagem em 320 px](escolherReal320.png)

Para compartilhar, o mestre abre a carta de uma ameaça presente no campo e confirma **Revelar frente** ou **Revelar verso**. Um aviso abre a carta para quem o tocar. A edição de um segredo exige nova revelação para chegar aos jogadores. Recolher a carta encerra o acesso pela interface, sem desfazer o que a mesa já viu.

### Validação

A compilação, os 244 testes da aplicação e os 18 testes do emulador passaram. No Edge, em 320, 390, 820 e 1366 px, o ensaio percorreu a ativação de poder, a virada, a revelação confirmada, a troca de ponto de vista, a passagem pelo jogador, a criação de uma ameaça VIII, sua entrada no meio da cena, a intervenção e a saída. Nenhum desses estados excedeu a largura da página ou do diálogo. O ensaio de 820 px usou movimento reduzido.

O Firestore foi exercitado em emulador. O teste visual utilizou dados em memória, sem entrar em contas reais. Para conferir ao vivo, publicar primeiro as [regras completas](../../../firestore.rules) e então abrir a mesma campanha em duas contas.
