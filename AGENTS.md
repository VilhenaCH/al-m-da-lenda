# Além da Lenda · Guia para agentes

O projeto é um site de fichas de RPG em português brasileiro. O repositório de trabalho é [VilhenaCH/al-m-da-lenda](https://github.com/VilhenaCH/al-m-da-lenda) e o [site público](https://vilhenach.github.io/al-m-da-lenda/) usa GitHub Pages.

## Primeira leitura

1. [AUDITORIA.md](AUDITORIA.md) localiza as fases, os módulos, as regras de acesso, as lacunas e a versão examinada.
2. [CHANGELOG.md](CHANGELOG.md) documenta cada entrega com links para os commits. Compare a revisão auditada com `git log --oneline` para encontrar mudanças posteriores.
3. [README.md](README.md) explica como o jogador e o mestre usam a aplicação. Consulte [src/regras](src/regras/) e [tests](tests/) para conferir o comportamento atual.

## Decisões do autor

- Trabalhe no diretório Git. O produto é a versão publicada no GitHub Pages. Rascunhos e fichas usam a nuvem. Evite criar versões locais paralelas.
- O autor administra o Firebase. Deixe o login, o console e a publicação de regras com ele. Quando mudar [firestore.rules](firestore.rules), forneça o link para o arquivo da revisão testada e indique o que precisa ser publicado. O app usa configuração Web pública. Mantenha tokens e credenciais administrativas fora do Git.
- Preserve a identidade em grafite e vermelho, a silhueta completa do corvo e o uso em celular. As campanhas abrem por escolha do usuário. Fechar uma mesa preserva os dados. Exclusões exigem confirmação e respeitam o proprietário.
- Mostre só as ações disponíveis. Retire avisos de desenvolvimento, exemplos genéricos e identificadores técnicos da interface. Registre propostas de regra na documentação.
- Diante de uma decisão relevante, confronte o pedido com o código, apresente A e B com prós, contras e recomendação curta e aguarde a escolha do autor. Valem as decisões já aprovadas. Explique mudanças intencionais de testes antes de alterar a expectativa.
- [Polimento aprovado em 29/12](docs/design/2026-12-29-polimento/) · Codex · OpenAI. Menus e abas imediatos, janelas e fundo com opacidade sincronizada em 100 ms, expansões em 140 ms. Verifique no Opera GX sob carga, em 320 e 390 px, tablet e desktop, com movimento completo e reduzido.

## Critérios de revisão da interface · Codex · 18/12/2026

- Preserve as 15 Origens. Narrativa só na criação. Treinos na ficha e regra integral em um toque, inclusive exceções e tabelas. Use a mesma fonte em [Regras rápidas](src/Regras.tsx).
- Mostre as condições no momento da decisão. Bazinga! exige internet ou fonte específica útil, custa 1 PA antes de rolar e vale uma vez por turno. O jogador sinaliza o próximo turno. A divulgação para toda a mesa exige escolha explícita em uma ficha privada.
- Revise em 390 px e em desktop. Priorize a ação atual, mantenha a navegação curta e agrupe ações secundárias em menus. Use a engrenagem para preferências, texto legível nas regras e números alinhados.
- Mantenha o corvo inteiro, facetado e voltado para fora do título. Use traços sutis nos corações ativos. Confira os estados de 1 para 0 PV e PA. Respeite movimento reduzido nas transições e nos dados.
- Teste a rolagem rápida com DT e público escolhidos antes do toque, gasto posterior de PA, segredo do mestre e explosões consecutivas até o d20. Reutilize os valores já sorteados.

- Deixe a entrada sem engrenagem. Mantenha o público junto das habilidades, o seletor de atributo discreto em cada linha e a gaveta recolhível. Mantenha os dados em 3D dentro da cápsula, inclusive as faces finais com movimento reduzido. Preserve o sigilo do mestre e o acesso ao restante da ficha e à navegação. Gravar cada tentativa no canal correto independe de fechar a cápsula. Rerrolar cria outro evento. Ajustar PA reaproveita dados e consumo.
- No histórico da ficha e da campanha, mantenha o resumo clicável. Mostre dados, explosões, modificadores, efeitos e códigos nos detalhes. Preserve a leitura das jogadas antigas e o desfecho original.
- Reserve [Segurar](src/Segurar.tsx) para excluir um personagem pronto. Quatro segundos contínuos, progresso visível e interrupção ao soltar. Nas demais remoções, inclusive rascunho e campanha, ofereça uma confirmação simples. Preserve o aviso existente ou use [ConfirmarAcao](src/ConfirmarAcao.tsx) se faltar a segunda etapa. Consumo por regra de jogo continua direto.
- Em novas interações, siga a [prancha das insígnias](docs/design/2026-12-28-insignias/). O símbolo representa o que acontece na cena. Preserve o estilo angular escolhido pelo autor, teste em miniatura sem cor ou rótulo e coloque o texto completo no detalhe. Confira as [capturas da implementação](docs/design/2026-12-28-insignias/#como-conferir-na-ficha) e valide as mudanças em 320 e 390 px. Em Eu Pago a Conta, represente a transferência da consequência de uma falha. Evite símbolos que só ilustrem o título.
- Use gravações de dados reais e instrumentos acústicos coerentes com o cenário. Evite bipes, graves isolados e cliques genéricos. Preserve as abas silenciosas e os sons de PV e PA opcionais. Ouça cada faixa, compare os volumes e confira o sigilo das jogadas antes de publicar. Consulte [os créditos](CREDITOS-SONS.md).

## Playtest assistido · Codex · 21/12/2026

Confira o [desenho aprovado](docs/superpowers/specs/2026-12-21-tracos-e-pavor-design.md). As 18 habilidades propostas ficam identificadas apenas nos dados e na documentação. Preserve os 19 traços e os 72 traumas. O dado de traço é independente. Pavor compara totais após explosões, mantém empates, anula sucessos das sequências excluídas e nunca explode. Não revele o resultado de rolagem cega por mudança automática na ficha. Teste PA, consumo, nova cena, fichas antigas e a perda permanente.

## Escudo e cena · Codex · 21/12/2026

Siga o [desenho do escudo](docs/superpowers/specs/2026-12-21-escudo-cenas-design.md). Em campanha, reserve os ajustes de traços e Pavor ao escudo e mantenha a ficha do jogador compacta. Respeite a permissão do dono até no escudo. Use `emCena` antes de exibir ou rolar. Trocar o tipo mantém tudo. Avançar renova usos, interferências e a primeira falha social. Desligar e religar o Pavor exige selecionar novamente cada alvo. Verifique também a ficha solo, os canais secretos e a entrada tardia. As regras do Firestore ficam a cargo do autor.

## Navegação da ficha · Codex · 22/12/2026

Preserve o filtro e o foco ao voltar de uma ficha. Confira a grade e a lista com nomes longos e rascunhos. No celular, reserve todo o cabeçalho do personagem, a cena, os atributos, PV, PA e traços à aba Perfil. Preserve a entrada em Habilidades. Mantenha combate e itens acessíveis na barra inferior e confira a cápsula 3D com a gaveta aberta e fechada. No computador, teste o modo de duas colunas e o de três. Reutilize [Busca](src/Busca.tsx) e confira os estilos responsivos em [layout.css](src/layout.css).

## HUD, sessão e PWA · Codex · 22/12/2026

Use âmbar para recursos, contexto e traços. Desenhe novos ícones em [Icones.tsx](src/Icones.tsx). Mantenha a leitura em telas de 320 px e o nome acessível nos botões. Confira o último PA, a preferência de movimento e o foco na saída dos menus. A sessão pertence à campanha e aceita zero. Nunca renove a cena ou os recursos ao definir o número da sessão. Preserve o escopo relativo do manifesto e do worker no Pages. Mantenha as fichas e os segredos fora dos caches da PWA.

## Movimento da interface · Codex · 22/12/2026

O autor aprovou Motion para as interações da ficha e GSAP sob demanda para eventos de jogo. Veja [Movimento](src/Movimento.tsx) e [Cinematica](src/Cinematica.tsx). Mantenha a rolagem do navegador, o Canvas dos dados e os marcadores em SVG. Evite animar a mesma propriedade com CSS e JavaScript ao mesmo tempo. Respeite o público da rolagem e a visibilidade do Pavor também nos efeitos. Não retenha o histórico de outra ficha durante transições. Preserve a volta à ficha com o foco, a busca e a posição restaurados. Mantenha os valores de jogo imediatos. Use o efeito de contagem somente no total inicial de participantes. Confira o modo reduzido, a confirmação de 4 segundos e o cancelamento de efeitos ao desmontar componentes.

## Expansões suaves · Codex · 23/12/2026

Quando uma informação surgir ou desaparecer e mudar o tamanho de um painel, anime também o espaço ocupado por ele. Um fade isolado deixa a borda e os controles saltarem. Na cápsula, mantenha o dado 3D proporcional e confira cada etapa com gravação rápida e lenta, no alto e embaixo, também com toques sucessivos. Em movimento reduzido, mostre o estado final de imediato. Remova resultados cancelados e privados assim que o contexto mudar.

## QA de 22/12 · revisão de 23/12/2026 · Codex · OpenAI

Abra Sobreviventes até para contas vazias. Abrir e sair sem escolher não cria rascunho. Libere as abas alcançadas e avance somente por Continuar com os requisitos satisfeitos. Mantenha busca, grade e lista da biblioteca a partir de seis itens.

A entrada usa Web Animations desde a montagem para manter a mesma sequência durante a autenticação. GSAP continua sob demanda nos eventos da mesa. Do aparelho acompanha o sistema, Reduzido desliga os efeitos e Completo é uma escolha explícita do jogador. Não faça a gravação da jogada depender da animação ou do anúncio de resultado.

## Testes da interface de jogo · 23/12/2026 · Codex · OpenAI

Repita [o ensaio de toque e movimento](docs/design/2026-12-23/validacao.md) ao mexer nas habilidades ou no escudo. Em 320 px, teste o público mais longo com DT 999 e a cápsula no alto. Confira a área real do seletor transparente e o foco do botão Gerenciar durante a inversão da animação. Mantenha a preparação normal na linha e os custos da rápida à vista. Em 820 px, preserve o acesso aos recursos sem percorrer a origem.

## Histórico e gravação · 28/12/2026 · Codex · OpenAI

Mostre no máximo cinco resultados por vez, inclusive ao consultar as 40 tentativas anteriores. Confira a altura do documento ao navegar e o detalhe aberto ao receber outra jogada. Em [App](src/App.tsx), teste uma gravação que permanece em espera. O jogador deve conseguir rolar em sequência, trocar de aba e ajustar PA assim que sair o resultado. Não use o estado de sincronização para desativar a ficha. Preserve a ordem por ficha, o identificador, o canal e os custos de cada tentativa. Confira virada de cena, falha de gravação e sigilo de **Só o mestre**.

## Playtest 01 · Codex · OpenAI · 28/12/2026

- A [revisão de 28/12](docs/superpowers/specs/2026-12-28-regras-e-acervo-design.md) orienta a evolução, as condições e a resolução de testes. Mantenha a distinção entre regra atual, proposta e ponto em revisão.
- Preserve as escolhas antigas como vagas a identificar. Separe Vantagens de Exposição. A escolha do Interlúdio e a seleção do Bolso têm controles independentes por ficha, campanha e número de cena. Verifique a cena outra vez ao salvar. Alternar tipo ou sessão mantém os limites.
- Calcule a maior penalidade aplicável uma vez por teste. Verifique a prévia, a execução, o segundo alvo, os canais privados e os ajustes por PA. Na ficha e no escudo use o mesmo catálogo e o mesmo cálculo de capacidade.
- Mantenha Família e efeitos entre fichas sob controle da mesa. Família usa uma anotação privada do mestre por vínculo, sem contador. Uma condição sugerida pelo livro não autoriza retirar o controle do jogador. Para mudar o tipo de cena no servidor, entregue ao autor o link das regras testadas.

## Verificação e publicação

| Comando ou arquivo | Finalidade |
| --- | --- |
| `git status -sb` | Identificar a branch e alterações em andamento. |
| `npm ci` | Preparar dependências pelo arquivo de versões, com Node.js 24. |
| `npm test` | Executar os testes do motor e da interface. |
| `npm run build` | Verificar TypeScript e compilar com Vite para `dist/`. |
| `npm run test:rules` | Testar permissões com Java 21 e Firebase CLI no emulador `demo-alem-da-lenda`. A suíte recusa conexão fora do emulador em loopback. |
| [pages.yml](.github/workflows/pages.yml) | O fluxo da branch `main` testa, compila e publica `dist/`. A suíte do emulador é separada. |

Após uma entrega, registre no changelog a data, o que mudou para o usuário, testes, pendências e autoria. Atualize o mapa quando mudarem módulos, dados, regras ou fases. Preserve a autoria anterior e identifique quem fez cada nova revisão. Uma assinatura textual registra autoria documental.

**Guia elaborado por Codex · OpenAI · 18/12/2026**

## Segunda passada · Codex · OpenAI · 29/12/2026

Leia o [relatório](docs/design/2026-12-29-segunda-passada/README.md) antes de alterar a ficha. Use a chave mecânica de cena para recursos e iniciativa. Preserve a privacidade da nota direta fora do documento da ficha. Teste a transição das regras, a edição simultânea, a ordem das propriedades de mapas e as seis larguras com filtro e sem filtro. Confira a altura do documento separadamente da área da coluna. Evite deslocamento e escala de interface no modo automático.
