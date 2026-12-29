# Efeitos na ficha e no escudo

29/12/2026 · Codex · OpenAI

Estas capturas mostram o aplicativo no Edge com fichas simuladas. O ensaio cobriu larguras de 320, 390, 820 e 1366 px. O contador foi exercitado no componente do mestre com três personagens de exemplo.

| Perfil | Habilidades | Detalhe de Mobilidade |
| --- | --- | --- |
| ![Condições ativas](condicoes320.png) | ![Atalho de DT](previaDT390.png) | ![DT efetiva](calculo320.png) |

## Conferir uma penalidade

No **Perfil**, cada condição ativa tem um desenho. Toque para consultar a regra. Em **Habilidades**, toque na DT ao lado do atributo para ver os modificadores. Em um teste de Corpo e Mobilidade com DT 9, Doente dá +2 e Fatigado dá +1. Só o maior vale. O resultado é 11 e tocar no cálculo preserva a jogada. O mesmo cálculo atende ataques, defesa, socorro e reparos.

## Coordenar efeitos entre personagens

| Ficha → Evolução | Campanhas → Sobreviventes |
| --- | --- |
| ![Proposta de intervenção](apoiar390.png) | ![Contador de Família](familia320.png) |

- Na ficha ou em **Gerenciar → Vantagens**, abra uma das oito Vantagens que envolvem aliados e toque em **Combinar com a mesa**. Informe o aliado e leia a proposta ao grupo. Só uma ação explícita, como **Assumir por 1 PA**, altera a ficha.
- O mestre vê **Reserva de Família** quando há pelo menos dois personagens com a Vantagem na mesma campanha. Selecione os integrantes do vínculo. Cada combinação tem seu contador de 0 a 5 PA, iniciado em zero. Registre o saldo combinado com o grupo em **Ganho +1**.
- Para lançar um gasto, escolha o personagem e o outro integrante que concordou verbalmente. O mestre anota o acordo. A seleção se limpa após o lançamento. **Perda** registra uma redução imposta pelo jogo. **Desfazer** reverte a última anotação do contador.
- O saldo permanece ao sair do painel e voltar na mesma janela. Recarregar, fechar a janela ou sair da conta encerra essa memória. A ficha e o banco de dados permanecem independentes do contador.

## O que se move

As 16 Vantagens têm gestos próprios. Em **Eu Pago a Conta**, o espinho passa de um personagem ao outro. Em **Deixa Que Eu Aguento**, o dado se aproxima do rosto. Em **Mãos Vazias**, a cruz se ergue entre as mãos. No modo reduzido os símbolos permanecem estáticos. Na cápsula, jogadas exclusivas do mestre ocultam os sinais ligados ao resultado.

A ficha acompanha automaticamente Treino Pesado, Bolso de Emergência, Eu Pago a Conta, Deixa Que Eu Aguento, Até Quebrar e Eu Descanso Depois. As marcas definidas pelo mestre têm prioridade enquanto vigentes. A mesa decide os efeitos que dependem de turnos, distância ou acordo entre personagens. Não foram criadas recargas por analogia.

Sem novas regras de Firebase. [Testes de interface e de regras](../../../tests/efeitos.test.tsx).
