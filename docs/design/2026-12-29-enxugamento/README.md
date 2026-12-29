# Além da Lenda · O que fica à vista durante a sessão

Parecer de design e diagnóstico, 29/12/2026 · Codex · OpenAI  
[Versão examinada](https://github.com/VilhenaCH/al-m-da-lenda/tree/5fb789c8171f6c3fe0bcb72b84b82f0c440764a0) · Proposta para decisão. Nenhuma alteração na aplicação.

**Minha escolha** é deixar à vista o que muda a próxima ação. Quem joga precisa reconhecer a ação, o custo, o público e o resultado. O texto completo fica no ponto em que a dúvida nasce. O mestre continua podendo intervir. Os cortes de interface preservam os dados existentes.

[Movimento](#1-movimento) · [Defeitos](#2-defeitos) · [Entrada e criação](#3-entrada-e-criação) · [Ficha](#4-ficha) · [Escudo](#5-escudo) · [Vocabulário](#6-vocabulário) · [Testes](#7-entrega-e-testes)

## 1. Movimento

### Onde o piscar acontece

Testei a carta de ameaça com o componente real do escudo e uma campanha em memória, no Edge com CPU limitada em 4×. Medi as posições e os estilos calculados a cada quadro. A largura de 390 px simula uma tela estreita. O ensaio não reproduz o hardware de um celular ou o Opera GX sob carga.

| O que medi | Resultado |
|---|---|
| Abertura da carta | A janela parte de 97,5% do tamanho e 7 px abaixo. O fundo leva 180 ms e a janela 220 ms. O botão de origem ficou parado nas duas larguras. |
| Fechamento em modo completo | O escurecimento some enquanto a janela ainda está visível. No fim da saída, o fundo escuro reaparece e a janela volta ao estado inicial da entrada por um quadro antes de desaparecer. Repetiu nas três rodadas em 390 e 1366 px. |
| Posição do botão em 390 px | Desceu 10 px e voltou nas três repetições. A página permaneceu na mesma posição de rolagem. O conteúdo das abas cresceu de 349 para 354 px em 349 disponíveis. A altura externa da barra passou de 119 para 129 px, com a mesma altura interna. O indicador animado ultrapassou o limite direito. |
| Posição em 1366 px e modo reduzido | Em 1366 px o botão não saiu do lugar. No modo reduzido, nas duas larguras, não medi a ida e volta. Isso vale para a carta examinada. |

**Diagnóstico.** Concordo em tirar deslocamento e mola da navegação. A mola do [menu](../../../src/Movimento.tsx) não explica sozinha os diálogos. O [estilo de entrada](../../../src/hud.css) é reativado quando [a saída remove a marca de fechamento](../../../src/ui.tsx) antes de desmontar a janela. O fundo também inverte uma animação já terminada. O salto estreito envolve o [indicador das abas](../../../src/transicoes.css) e a [rolagem horizontal](../../../src/layout.css). Reservar a barra vertical ajuda em outros navegadores, mas não corrige esse salto.

Em ambas as opções, manter o estado de saída até a janela efetivamente fechar, sincronizar o fundo e a janela, limitar a pintura do indicador à própria aba e reservar a largura da barra vertical quando aplicável. Preservar foco, Escape e posição de leitura. Não esconder transbordamento da página inteira.

| Decisão | A · corte máximo | B · alternativa | Escolheria |
|---|---|---|---|
| M1 · Menus e janelas | Aparecem e somem no ponto final. Menos trabalho por quadro, escurecimento brusco em janelas grandes. | Menu imediato. Janela e fundo mudam juntos só em opacidade por até 100 ms, sem atraso para o clique. Exige testar a reversão rápida. | **B**. Suaviza a mudança de luz sem mover o alvo. |
| M2 · Abas, busca e grades | Troca direta, linha ativa fixa. A leitura começa já. Perde o deslocamento decorativo. | Fade curto no conteúdo que muda. Dá continuidade, pode apagar texto a cada busca. | **A**. Digitar e navegar não devem reacender a tela. |
| M3 · Gaveta e detalhes | Abrir de imediato ou reservar espaço. É previsível, mas dá um corte ou deixa buracos. | Um único ajuste de altura, sem mola, cerca de 140 ms. Sem espaço reservado quando fechado. Exige tratar novos toques durante a expansão. | **B**. Preserva a suavidade que a cápsula já ganhou. |
| M4 · Cenas e feedback | Retirar o movimento de navegação e manter dados 3D, virada de carta, passagem de vez e sinais de recurso. Ainda há trabalho gráfico na cena. | Também silenciar os ciclos decorativos contínuos, preservando eventos pontuais. Poupa processamento em repouso, perde a chama viva e a pulsação. | **A**. Esses efeitos dão identidade ao jogo. Só cortaria os ciclos após medir custo relevante. |

**Reduzido** sempre aplica o estado final de imediato. Nenhuma mola em menu, aba, cartão ou cápsula. Manter a preferência manual e a opção de seguir o aparelho. Não remover bibliotecas só para trocar o efeito. Retirá-las agora ampliaria a revisão de dados, cartas e iniciativa.

## 2. Defeitos

| Decisão | A · pedido | B · alternativa | Escolheria |
|---|---|---|---|
| D1 · Trauma repetido | Tocar no selecionado desfaz a escolha. É rápido, mas em uma ficha salva pode apagar uma consequência da história. | Na criação, segundo toque desmarca. Em ficha salva, mostrar o já adquirido marcado e impedir repetição. Remover pela ação explícita com confirmação. Custa um toque para remover. | **B**. Separar mudar uma escolha de apagar um registro. |
| D2 · Rascunho | Criar no primeiro dado escolhido ou digitado. Abrir, buscar, consultar e sair não cria nada. | Criar ao abrir facilita retomar uma tela vazia e polui a biblioteca. | **A**. Não tenho alternativa melhor. Continuar salvando cada escolha real. |
| D3 · Gerenciar | Agrupar cliques próximos antes de gravar. Menos gravações, mas comandos distintos podem se perder se só o último sobreviver. | Fila por ficha, resposta imediata e gravação em ordem. Juntar só mudanças consecutivas do mesmo contador. Mais testes de conflito. | **B**. Três toques em +1 devem valer três. Se a ficha mudar em outro aparelho, preservar a revisão e sinalizar o conflito. |
| D4 · Busca e Fixar | Resultados no topo, altura conforme o conteúdo, estado vazio curto. Alinhar caixa e rótulo de Fixar com um único alvo de toque. | Altura fixa reduz o movimento da grade, mantém o vazio que motivou a queixa. | **A**. Conferir também a altura imposta pelas colunas vizinhas. |

Se uma marca já foi perdida, conservar seu registro. Evitar reativá-la automaticamente ao editar a ficha.

O [seletor da ficha](../../../src/Tracos.tsx) passa uma lista vazia de traumas já escolhidos e acrescenta a marca. A [troca de traço por trauma](../../../src/regras/identidade.ts) também precisa de proteção. Bloquear repetição ativa antes de consumir o traço. Preservar registros antigos, incluindo perdas e possíveis duplicatas, sem apagamento automático. O [botão de criação](../../../src/App.tsx) inclui a ficha na coleção no próprio clique. O [escudo](../../../src/EscudoCena.tsx) bloqueia o conjunto de controles durante a gravação.

## 3. Entrada e criação

| Decisão | A · pedido | B · alternativa | Escolheria |
|---|---|---|---|
| E1 · Entrada | Tirar a frase comercial. O cenário e o botão bastam, há menos orientação. | Uma frase do mundo, “O corvo voltou.” Dá clima, repete o que a imagem já mostra. | **A**. |
| E2 · Biblioteca e campanhas | Com poucos cartões, só identificação, abrir e criar. Busca e modo de exibição aparecem quando houver volume. | Manter os controles em um menu ajuda quem alterna vistas, mas cria uma escolha sem benefício com um item. | **A**, com uma ressalva. Manter Entrar com convite acessível mesmo com zero campanhas. Proponho busca a partir de seis itens, contados antes do filtro. |
| E3 · Cartão | Retrato, nome, Origem e campanha. Rascunho indica etapa. Perde a leitura de recursos sem abrir. | Manter traços sem PV, como na preferência anterior. Ajuda a distinguir personagens parecidos e alonga o cartão. | **A**. Guardar os traços para a ficha. |
| E4 · Etapas | Bloquear futuras, permitir voltar às alcançadas, avançar por Continuar. Evita telas vazias, perde a consulta adiantada antes aprovada. | Manter a navegação livre e uma prévia informativa. Facilita planejar, adiciona texto. | **A**. Preservar seis etapas, derivados e checklist. |
| E5 · Conteúdo | Tirar busca de 15 Origens, exemplos genéricos, rótulos de desenvolvimento e perguntas longas. Nome, efeito curto e ajuda ao toque. | Manter os exemplos recolhidos ajuda iniciantes, mas alonga a consulta. | **A**. Nenhum exemplo genérico justifica espaço. Narrativa só na criação. Distinguir propostas no documento de playtest, fora da ficha. |
| E6 · Conta | Remover status rotineiro, amostras e promessa de recurso futuro. A conta perde um atalho de diagnóstico. | Exibir a ação de recuperação exclusivamente na falha. Um estado condicional a testar. | **B**. Acesso a tentar de novo e recuperar dados precisa sobreviver ao corte. Instalar passa para a conta quando disponível. |
| E7 · Ajustes | Movimento, som e um volume. Sem amostras nem ajustes individuais. Perde a escolha de desligar só os dados 3D. | Os mesmos controles e uma chave Dados 3D. Uma linha adicional preserva a preferência de desempenho já pedida. | **B**. Manter o comportamento salvo dos usuários. A confirmação de exclusão continua obrigatória. Não criar uma chave para desligá-la. |

**Excluir** mantém quatro segundos exclusivamente para personagem concluído. Rascunhos e demais remoções continuam com confirmação curta. “Em breve” sai de todas as telas, revertendo a orientação antiga de reservar espaço para recursos incompletos.

## 4. Ficha

| Decisão | A · pedido | B · alternativa | Escolheria |
|---|---|---|---|
| F1 · Regras rápidas | Um lugar para consultar regras, sem duplicar parágrafos na ficha. Exige sair do contexto se abrir no início do manual. | Mesma fonte de texto, aberta no assunto tocado. Exige ligar cada ajuda ao trecho certo. | **B**. Toque em Origem abre a regra integral ali mesmo. Substitui a exigência anterior de deixá-la sempre aberta. |
| F2 · Traços, Vantagens e Estigma | Nomes curtos legíveis, grau, usos e estado. Nome integral ao tocar. Menos informação simultânea. | Nome inteiro em duas linhas em todos os losangos. Ajuda no reconhecimento e ocupa mais altura. | **A**. Usar nomes curtos escritos para a ficha, nunca reticências. Manter os seis espaços, ramos e escolha de Interlúdio. |
| F3 · PV e PA | Confirmar cada alteração evita toques acidentais, mas interrompe a ação repetida. | Manter toque direto, realçar o novo total, indicar “Toque para definir” na consulta e deixar o ajuste reversível pelo mesmo controle. Sem janela nova. | **B**. Preservar o último coração e a última chama chegando a zero. |
| F4 · Perigo | Recolher perda, perigo e testes raros sob Perigo. Economiza espaço e custa um toque. | Mostrar a ação relevante quando a condição já está ativa. Exige distinguir os estados. | **B**. Pavor continua visível somente para quem o recebeu. |
| F5 · Habilidades | Rápida, dificuldade e público fixos. Preparo, bônus e troca de atributo no contexto. Menos ruído, opções avançadas menos óbvias. | Deixar o seletor discreto sob a habilidade, como hoje. Ganha um toque nas exceções, ocupa uma linha. | **B**. O atributo informa o que será rolado. Manter o preparo antes da jogada e o público sempre visível. |
| F6 · Combate | Uma superfície com ataque, reação e manobras pelo mesmo gesto. Menos rolagem de página, oito ações competindo. | Arma equipada em destaque, reação ao lado, seis manobras em grade compacta no mesmo painel. Usa um pouco mais de espaço. | **B**. Um gesto por ação. Regra no detalhe, custo ou indisponibilidade visível antes de rolar. |
| F7 · Itens | Categorias não vazias, munição isolada como ação secundária, equipar sinaliza o destino. | Manter a janela após equipar e trocar a ação principal para Atacar. Menos navegação, exige fechar para organizar outros itens. | **B**. Equipar e atacar em dois toques com a arma aberta. Preservar munição automática, desgaste, reparo, kits e mochila condicional. |
| F8 · Cápsula | Resultado, sucesso ou falha, ganho real de PA e gasto quando permitido. Ocultar demais comandos. Mais limpa, mas perde a rerrolagem rápida. | Manter os dados, Rerrolar e Fechar à vista. Mover a posição para o detalhe. Custa um botão adicional. | **B**. Mostrar “Falha · +1 PA” só se houve ganho. Jogada cega não revela resultado nem variação que a denuncie. Preservar registro obrigatório e histórico de cinco. |
| F9 · Celular | Quatro abas de cena. Histórico, Evolução e Identidade pelo retrato. Libera espaço, mas o retrato só existe no Perfil. | Quatro abas e um único comando Mais no lugar de Recursos. Sem subabas. Mantém cinco alvos, acesso de qualquer tela. | **B**. Evita restaurar o cabeçalho que o autor mandou retirar. |

## 5. Escudo

| Decisão | A · pedido | B · alternativa | Escolheria |
|---|---|---|---|
| G1 · Dados | Remover a aba e deixar uma rolagem livre simples. Perde combinações e edição de atalhos. | Calculadora recolhida preserva macros antigas, mas mantém toda a complexidade. | **A**. Preservar os registros existentes. A rolagem livre mantém indicação de público e nasce privada para evitar divulgação acidental. |
| G2 · Escrita | Um espaço com busca, fixar e etiqueta opcional. Sem pastas obrigatórias ou subabas vazias. | Manter duas vistas separadas dá estrutura a arquivos extensos e duplica o caminho de criação. | **A**. Ler as notas antigas e o Caderno juntos, sem migrar nem apagar. Ameaça escrita entra como nota, carta jogável permanece na iniciativa. |
| G3 · Família | Usar uma nota fixada do mestre por vínculo. Persiste sem novas regras, saldo manual e sem visão compartilhada automática. | Saldo compartilhado entre sessões. Exige definir responsáveis, verificar gastos simultâneos e atualizar permissões. | **A**. A decisão anterior foi coordenar sem mudar o Firebase. Retirar o contador temporário e deixar o acordo na regra da Vantagem. |
| G4 · Campanha | Sessão, círculo e capa em Editar campanha. Avatar em Editar perfil. Convite por Copiar convite. Custa um toque para editar. | Deixar sessão editável no painel acelera o início e ocupa espaço o resto da noite. | **A**. Número da sessão e cena continuam visíveis. Manter caminho para colar o convite e alternativa quando a cópia falhar. |
| G5 · Lateral | Histórico lateral só quando couber. Se apertar, recolher. Menos disputa, um toque para ler. | Sempre recolhido. Mais espaço, perde a leitura simultânea em telas largas. | **A**. Recolher primeiro o histórico quando a área útil cortar controles. Cena continua acessível e os detalhes ficam atrás do resultado. |
| G6 · Iniciativa e carta | Nome inteiro com quebra, “Ajustar turnos”, “Deslocamento” e “Sentido”. Ganha clareza, ocupa altura. | Omitir campos vazios durante o jogo e mostrar seus nomes durante a edição. Sem traços soltos, menor indicação de lacunas. | **B** para campos vazios, **A** para nomes e comando. Reservar duas linhas por fileira e permitir leitura integral ao toque. Não alterar ordem livre, reações, revelação, PV ou intervenção do mestre. |

## 6. Vocabulário

| Contexto | Texto proposto | O que proteger |
|---|---|---|
| Público das jogadas | Toda a mesa vê · Eu e o mestre vemos · Só eu vejo · Só o mestre vê | Cada tela oferece apenas os destinos válidos. Quem edita a ficha é uma decisão separada. |
| Salvar | Salvando… · Salvo · Não salvou. Tentar de novo | Sucesso discreto, erro com ação. Nunca informar sucesso antes da confirmação. |
| Cena mudou | A cena mudou. O custo não foi aplicado. | Usar apenas quando o custo realmente não tiver sido aplicado. Preservar o registro da tentativa. |
| Resultados | Falha · +1 PA, Sucesso, Rerrolagem de Pontaria | Identificadores continuam internos para ligar ajustes, evitar duplicatas e preservar o histórico antigo. |
| Primeira leitura | Pontos de Vida (PV), Pontos de Adversidade (PA), Dificuldade (DT), Redução de Dano (RD) | Depois da primeira ocorrência, usar formas curtas. Nenhum parágrafo explicativo permanente. |
| Ajustes | Movimento · Completo / Reduzido / Do aparelho | Sem texto técnico. Preservar escolhas manuais. |
| Vantagens | Disponível · Usada · Bloqueada · Escolher vantagem | Não apagar prazos ou efeitos. Se houver prazo, exibir o momento em que a ação volta. |

**Duas divergências da revisão.** Os atalhos atuais de dificuldade em [Habilidades](../../../src/Mesa.tsx) e [Ataques](../../../src/Ataques.tsx) são 7, 9 e 12. Não trocar a escala nesta rodada. Na [cápsula](../../../src/Rolagens.tsx), “Sincronizando” já tem marcação exclusiva para leitor de tela. Preservar o aviso acessível. Conferir também o detalhe do [histórico](../../../src/EntradaHistorico.tsx) e os dados livres do mestre antes de remover identificadores visíveis.

**Conflitos com decisões anteriores.** Tirar “Em breve”, os traços dos cartões, a prévia livre e a regra de Origem sempre aberta segue o pedido mais recente. A cápsula minimalista entra em conflito com a rerrolagem direta. Retirar os dados 3D dos Ajustes elimina uma preferência de desempenho. Manter atalhos avançados como opção escondida contrariaria o corte da calculadora. Essas decisões ficam para aprovação antes do código.

## 7. Entrega e testes

Na ordem proposta, cada etapa terá uma rota, o resultado esperado e a confirmação da versão publicada quando houver publicação autorizada.

1. **Campanhas → Iniciativa → carta**, menus e gavetas. Medir abertura, fechamento, Escape, reabertura rápida, telas com e sem rolagem, modo completo e reduzido. Repetir no Opera GX sob carga quando disponível. Nenhum quadro de reentrada, indicador fora da largura ou deslocamento do fundo.
2. **Sobreviventes → Criar** e **Ficha → Traumas**. Sair sem editar não cria rascunho. A primeira escolha sobrevive à recarga. Repetir “Medo do escuro” não ocupa duas vagas. Cobrir também a troca de traço. Em **Gerenciar**, três cliques com rede lenta devem sobreviver a uma leitura nova.
3. **Conta, Campanhas e Regras rápidas**. Conferir remoções, convite, acesso a notas antigas, erros de salvamento e controle de exclusão.
4. **Ficha, Combate, Itens e Escudo**. Confirmar uso no celular, rolagem durante gravação, sigilo, ganho de PA quando aplicável, cinco resultados e recuperação de detalhes.
5. **Textos e acessibilidade**. Revisar rótulos em tela estreita, teclado e leitor de tela. Verificar que nenhum canal ganhou permissão por causa da mudança de nome.

### Testes que já protegem decisões anteriores

- [Fluxo](../../../tests/fluxo.test.tsx) espera um rascunho logo após abrir a criação e permite prévia da Revisão. D2 e E4 exigem mudar essas expectativas. Manter a cobertura de retomada, retorno e gravação da última edição.
- [Ajustes](../../../tests/ajustes.test.tsx) exige a regra integral das 15 Origens na ficha. Com F1, abri-la por toque e verificar a mesma regra completa, sem narrativa.
- [Efeitos](../../../tests/efeitos.test.tsx) cobre o contador de Família e sua memória temporária. G3 altera intencionalmente essa interação. Proteger o conteúdo das notas e garantir que nenhum PA de ficha seja alterado.
- [Sons](../../../tests/sons.test.tsx), [movimento](../../../tests/movimento.test.tsx) e [transições](../../../tests/transicoes.test.tsx) cobrem opções individuais, montagem, foco e movimento reduzido. Ajustar só o que depender de controles ou efeitos retirados. Preservar preferências compatíveis, foco e cancelamento.
- [Escudo](../../../tests/escudoCena.test.tsx), [mesa](../../../tests/mesa.test.tsx) e [fluxo](../../../tests/fluxo.test.tsx) consultam rótulos antigos de público. Alterar os nomes esperados sem relaxar os testes dos canais. Preservar os testes de acesso do Firestore.

Nenhum teste foi apagado, alterado ou executado como validação de uma correção. O ensaio acima caracteriza a versão anterior à implementação.
