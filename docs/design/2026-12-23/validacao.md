# Interface de jogo · resultado da revisão

[Relatório original](README.md) · [Plano](../../superpowers/plans/2026-12-23-interface-de-jogo.md) · [Testes da ficha](../../../tests/mesa.test.tsx)

A faixa B acompanha a lista na rolagem rápida. A preparação C fica sob a habilidade no modo normal. Em ambos os modos, a pessoa sabe quem recebe a jogada antes de lançar os dados.

| Habilidades · 390 px | Cápsula · 320 px |
| --- | --- |
| ![Faixa de 48 px com Mesa, DT 9 e Rápida](faixa.png) | ![Mobilidade e público em linhas separadas, com Pavor, placar e comandos](capsula.png) |
| A DT abre os valores e os ajustes. O toque na habilidade já rola. | Corpo tirou 4. O 2 de Mobilidade ficou abaixo do Pavor 3. Só o 4 entrou no total. |

| Combate · 390 px | Escudo · 390 px |
| --- | --- |
| ![Ataque da pistola inclui munição d6 e oferece um comando avulso abaixo](combate.png) | ![Comandos de Pavor, traços e itens abaixo do personagem escolhido](escudo.png) |
| A arma equipada leva ao seu ataque. O atalho não gasta munição. | O mestre vê o total de alvos da ativação atual. A busca pelo nome não altera esse total. |

## O que foi medido no Edge

| Caso | Antes | Depois |
| --- | --- | --- |
| Toque sob Amparo | 6 px do seletor avançavam sobre outra habilidade | 0 px nas dez larguras. O toque a 2 px da borda acertou Condução ou Crime, conforme a coluna. |
| Ativar Rápida em 390 px | Apenas início e fim | 12 alturas distintas na abertura e 10 ao fechar. A faixa ocupa 48 px quando recolhida. |
| Abrir Gerenciar em 390 px | O painel ganhava 635 px de uma vez | 18 alturas na abertura e 16 no fechamento. O botão conserva o foco e a posição no documento ao inverter o gesto. |
| Movimento reduzido em 820 px | Preferência existente | Só os dois estados finais de cada transição, sem quadros intermediários. |
| Acesso aos recursos em 820 × 844 | Início a 1.260 px do topo do documento | 315 px após escolher o painel. As habilidades permanecem na coluna da direita. |
| Cápsula em 320 px | Mobilidade quebrava no meio da palavra | Nome inteiro, com público na segunda linha. Fixar e Fechar medem 44 × 44 px. Gastar PA e Rerrolar têm 44 px de altura. |

As dez larguras foram 320, 390, 800, 801, 820, 1.020, 1.021, 1.269, 1.270 e 1.366 px. As alturas intermediárias variam com a carga do aparelho. Para repetir, use [o cenário da revisão](README.md#como-reproduzir). Com o escudo aberto, meça o bloco que contém os dois comandos e o painel. Confira também a posição do botão em relação ao documento durante a expansão.

Em 320, 390 e 1.021 px, selecione os quatro públicos com DT 999 e confira se os botões continuam separados. A rolagem reservada ao mestre não mostrou dados, total ou explicação do Pavor. O atalho da pistola preservou o foco na arma em 320, 390, 820 e 1.366 px.

## Limites da verificação

Foram 175 testes em 16 arquivos e compilação de produção. A revisão independente apontou o salto de Gerenciar e a diferença entre o texto visível e o nome acessível da gaveta. Ambos foram corrigidos. A verificação usou fichas simuladas e o navegador com larguras controladas. Teclado virtual, áudio e áreas seguras em aparelhos físicos continuam para validação em jogo. Nenhuma conta real ou regra do Firebase foi alterada.

**Codex · OpenAI · 23/12/2026**
