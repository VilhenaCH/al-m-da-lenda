# Além da Lenda · Histórico de alterações

[Início](README.md) · [Auditoria técnica](AUDITORIA.md) · [Guia para agentes](AGENTS.md) · [Histórico no GitHub](https://github.com/VilhenaCH/al-m-da-lenda/commits/main/)

As entradas seguem a ordem do Git, das mais recentes às mais antigas. Cada identificador abre a alteração completa. As datas das implementações são as dos commits. As fases descrevem entregas do projeto.

## 29/12/2026

### Segunda passada · Codex · OpenAI

[Seis fases e medições](docs/design/2026-12-29-segunda-passada/README.md) · [Código validado](https://github.com/VilhenaCH/al-m-da-lenda/commit/c410a9a8c0043e550fc44ccf39309f2b7d9506fb)

- A ficha ganha 70 px no notebook. Atributos no cabeçalho e no Perfil móvel, colunas independentes, histórico da mesa recolhível, ajustes de PV sincronizados e consulta direta dos traumas.
- Correção do número da cena sem renovar recursos, rodada única, manobras com dados e equipamento sem fechamento automático. A nota da ficha passa a ter público próprio.
- Compilação, 258 testes da aplicação, 21 no emulador e seis larguras no Opera GX. A publicação das regras e a integração em produção são etapas separadas. Confira as restrições de transição no relatório.


### Ficha e escudo durante a sessão · Codex · OpenAI

[Cinco etapas, capturas e commits](docs/design/2026-12-29-polimento/README.md) · [Versão da aplicação](https://github.com/VilhenaCH/al-m-da-lenda/commit/76d5fcbb549e9e6fb880e07c206d52ad66588dd5)

- A janela e o fundo abrem e fecham juntos. Filtros, menus e abas respondem imediatamente. A criação espera a primeira escolha para salvar e permite retornar às etapas alcançadas.
- A ficha evita traumas repetidos. O mestre pode ajustar recursos em sequência. Os cartões ficaram menores e o Perfil abre a regra da Origem com um toque.
- A arma continua aberta ao equipar. A cápsula mostra o dano e o ganho efetivo de PA. O público da rolagem usa os mesmos nomes em todas as telas. No celular, Mais reúne Histórico, Evolução e Identidade.
- O mestre edita o número da sessão junto da campanha. Anotações reúne os textos antigos, inclusive acordos de Família que o mestre queira registrar. O dado livre abre em segredo. Saíram a calculadora, o contador temporário e os testes individuais de som.
- Passaram a compilação, 249 testes de aplicação e 18 do emulador. Opera GX conferido em quatro larguras. Sem alteração das regras do Firestore. Falta validação em telefone físico com sessão real.

### Cartas de ameaça e iniciativa livre · Codex · OpenAI

- [Cartas de criatura](https://github.com/VilhenaCH/al-m-da-lenda/commit/bad109fe42e627a619d52d55b0f5cddaf1eb123a) no escudo com frente e verso, escala por Círculo, um ataque, resistência opcional e registro dos três poderes.
- [Iniciativa da campanha](https://github.com/VilhenaCH/al-m-da-lenda/commit/01d41f36fc8b94118e7417fd3488f82c005016d8) com retratos, reações, passagem de vez, intervenção do mestre e revelação controlada. O campo do jogador mostra ferimentos e condições. As fichas conservam as permissões anteriores.
- [Capturas e roteiro](docs/design/2026-12-29-ameacas/#implementação). Compilação concluída, 244 testes da aplicação e 18 do emulador passaram. Publicar as [regras](firestore.rules) antes de atualizar o site. Validar em uma campanha real após a publicação.

### Efeitos e coordenação de mesa · Codex · OpenAI

- [Capturas e instruções](docs/design/2026-12-29-efeitos/). Desenhos para 25 condições e quatro marcas. A DT explica as penalidades ao toque sem lançar dados.
- Gestos para as 16 Vantagens e disponibilidade automática em seis casos. A cápsula preserva o sigilo e a preferência de movimento. O envio, os críticos e o Pavor receberam sinais ASCII.
- O contador de Família no escudo e as propostas de intervenção ficam na janela atual. A mesa coordena os efeitos e os gastos. Sem atualização do Firebase.
- Compilação e 234 testes aprovados. Validação em navegador com dados simulados. O uso em aparelhos físicos ainda depende de playtest.

## 28/12/2026

### Seleção de Vantagens · Codex · OpenAI

- A [galeria de Vantagens](docs/design/2026-12-28-insignias/#escolher-uma-vantagem) usa três colunas no celular estreito e quatro em telas maiores. A busca aceita os nomes curtos. O detalhe preserva a posição da galeria ao voltar e identifica a Vantagem que será substituída.

### Insígnias e ajustes do mestre · Codex · OpenAI

- [Capturas da ficha e do escudo](docs/design/2026-12-28-insignias/#como-conferir-na-ficha). Foram implementados 16 símbolos de Vantagens, 19 de traços, estados visuais e seis encaixes. Eu Pago a Conta mostra quem assume a consequência.
- O Estigma cresce com a Exposição. Sinais ASCII breves acompanham Estigma, explosões e queda a zero PV, respeitando a preferência de movimento.
- O mestre pode ajustar pontos, condições, traços e Vantagens nas fichas autorizadas. O painel preserva alterações independentes ao desfazer e pede confirmação para substituir um saldo alterado.
- O Interlúdio permite reabrir separadamente a escolha de Vantagem e a do Bolso de Emergência. O escudo também permite selecionar os itens.
- A regra da Origem abre visível na ficha. O jogador pode recolhê-la.

### Confirmações e revisão do playtest · Codex · OpenAI

- No inventário, a [confirmação de remoção em 320 px](docs/design/2026-12-28-insignias/remocao320.png) ocupa o espaço das ações do item, com o ícone do modelo e dois botões alinhados. Cancelar restaura o foco. Fotos e perdas de traços também usam confirmação no próprio painel.
- Só excluir um personagem pronto exige segurar por quatro segundos. Rascunhos, campanhas, itens, fotos, participantes, anotações, atalhos, perdas e trocas usam confirmação simples.
- Em Evolução, a ficha solo pode abrir e encerrar o Interlúdio. Voltar à mesma cena preserva as escolhas. O salvamento em campanha confere a cena antes de aplicar a mudança.
- A Varredura considera a penalidade na DT do segundo alvo. Recuperar PV encerra a queda sem apagar uma inconsciência por cansaço. A munição reposta conserva a marca do bolso.
- O [plano visual](docs/design/2026-12-28-insignias/) reúne os estudos das 16 Vantagens e dos 19 traços. As pranchas e os comandos de exceção do mestre são propostas para as próximas etapas.

### Regras e acervo do Playtest 01 · Codex · OpenAI

- Escolha inicial entre 16 Vantagens e seis espaços em Evolução. Identificação de escolhas antigas preservada. A mesa decide permanência, acumulação com Marombeiro e intervenções entre fichas.
- Acervo da ficha e do escudo com 40 modelos, busca e oito categorias. Inclusão do Kit de Medicina, dois itens no Bolso de Emergência e primeira quebra evitada por arma em Até Quebrar.
- Consulta de 25 condições e quatro marcas, maior penalidade aplicável à DT, ações de socorro, manobras e recuperação. O tipo de cena Interlúdio em campanha depende da publicação de [firestore.rules](firestore.rules) pelo autor.

### Críticos e explosões · Codex · OpenAI

- O atributo explode. Queridinha também permite que a habilidade exploda em testes sociais.
- O crítico exige o máximo natural do atributo e a metade superior da habilidade, a partir de d6. Os dois dados precisam sobreviver ao Pavor. O 20 natural tem prioridade na apresentação, e o histórico continua reconhecendo Dupla explosão nas jogadas anteriores.

### Histórico e rolagens consecutivas · Codex · OpenAI

- O histórico da ficha e da campanha exibe cinco resultados por página, com até 40 anteriores. Os detalhes ganham rolagem interna e mantêm a posição ao chegar um novo resultado.
- A ficha continua disponível durante a animação e a gravação. A cápsula mostra o resultado ao terminar os dados e usa uma nuvem discreta para indicar sincronização. Gastar PA e rerrolar não exigem aguardar a rede.
- Cada jogada de campanha mantém o próprio identificador e canal. A fila conserva a ordem e separa o custo da tentativa das edições manuais. Rolagens livres do mestre podem ser reenviadas sem sortear dados novos.
- 180 testes passaram em 16 arquivos. Compilação de produção e ensaio com rede suspensa em quatro larguras. Consulte as [medições e limites](AUDITORIA.md). As regras do Firebase permanecem iguais.

## 23/12/2026

### Interface de jogo · Codex · OpenAI

- A faixa rápida acompanha a lista com público, DT e modo. No modo normal, a preparação abre na habilidade e indica o destino da jogada. O seletor de atributo respeita a linha seguinte.
- A cápsula mantém o nome legível em 320 px e explica a anulação pelo Pavor. A gaveta do Perfil indica como recolher os pontos. Identidade reúne os dados pessoais.
- O tablet ganha acesso direto aos recursos. Armas equipadas levam ao ataque e deixam claro quando ele inclui munição.
- Os cartões agrupam ações secundárias no menu. A prévia mostra a etapa salva. O mestre acompanha o número de alvos do Pavor e abre Gerenciar sem deslocar o botão.
- [Capturas e medições](docs/design/2026-12-23/validacao.md) · 175 testes, compilação e revisão independente. Falta validar o uso em aparelhos físicos.

### Transições da cápsula e do histórico · Codex · OpenAI

- A cápsula abre, acompanha o tamanho dos dados e do placar, recolhe e fecha suavemente nas duas posições. O salvamento reserva espaço para a regra habitual de resultado com DT e detalhes.
- A ficha acompanha a altura da cápsula. Detalhes do histórico e rolagens anteriores expandem e recolhem com o conteúdo.
- Compilação e 168 testes aprovados. Ensaios com gravação simulada no Edge em 320, 390, 820 e 1366 px, incluindo movimento reduzido. Pendente a conferência no aparelho físico. Sem mudanças de regras ou do Firebase.

### Perfil no celular e regras de Origem · Codex · OpenAI

- No celular, o cabeçalho do personagem aparece somente em Perfil. Habilidades, Combate, Itens e Recursos ganham o espaço antes ocupado pelo retrato, comandos, cena, atributos, pontos e traços.
- A ficha exibe os treinos e as regras completas das 15 Origens, com destaques, listas, exemplos e tabelas. A narrativa fica na criação. No computador, a coluna de perfil continua visível.
- Verificação no diretório Git com 166 testes e compilação. Conferência no Edge com fichas simuladas de Revoltado e Repórter entre 320 e 1366 px. Sem mudanças no Firebase. Falta conferir em aparelho físico.

### QA de 22/12 · Codex · OpenAI

- Sobreviventes abre após todo login, inclusive em contas novas. A contagem separa fichas de rascunhos. As abas futuras mostram uma prévia e o progresso avança por Continuar.
- Entrada em sequência com botão acessível durante a conexão e composição compacta em janelas baixas. Cartões em cascata, zoom de capas e transição de retrato com alternativa para quem usa o símbolo da origem.
- Rótulos das abas no computador, fechamento pelo fundo do detalhe de item e foco restaurado. Anúncio do placar após a animação ou ao pular. O registro da jogada continua imediato.
- Automático segue o aparelho. Completo vale também para a interface e Reduzido preserva o tempo da confirmação sem preencher a barra.
- 163 testes da aplicação e 17 do emulador passaram. [Causas, arquivos, limites e testes manuais](docs/qa-2026-12-22.md).

## 22/12/2026

### Movimento com Motion e GSAP · Codex · OpenAI

- Motion acompanha as mudanças de posição nos cartões, no inventário e no histórico recente. Menus, habilidades, traços, abas, gaveta e cápsula podem mudar de estado durante a transição.
- GSAP conduz a abertura e realça mudanças de cena, combate, aumento de Pavor, perda de traço e resultados críticos visíveis. O botão de entrada e as ações de jogo seguem disponíveis durante o efeito.
- A cápsula conserva os mesmos dados ao mudar de posição ou recolher. A rolagem da página, o desenho dos dados, os sons e as regras de acesso foram preservados.
- 154 testes passaram. Conferência no Edge com dados fictícios, incluindo movimento reduzido. Falta medir o desempenho em celular físico. [Detalhes por arquivo e roteiro de teste](AUDITORIA.md).

### DT personalizada · Codex · OpenAI

- O campo de DT ocupa a quarta coluna da mesma grade de Fácil, Média e Difícil. O fundo âmbar, o lápis e o destaque de foco sinalizam a edição. O celular solicita teclado numérico. Os botões anunciam o número e o nome do nível separadamente.

### Transições nativas · Codex · OpenAI

- Abertura em sequência, títulos revelados por linha, indicadores deslizantes, sublinhado no cabeçalho e entrada dos cartões conforme a rolagem. Elevação e zoom dependem de mouse.
- O retrato acompanha a abertura da ficha e a volta à biblioteca. A contagem inicial fica restrita aos participantes da campanha. Ficha, histórico e traços preservam valores de jogo imediatos.
- A habilidade abre e recolhe com transição. O saldo de traço e a rolagem nova recebem destaque. A confirmação de quatro segundos exibe o tempo restante inclusive com movimento reduzido.
- 146 testes passaram. Revisão visual no Edge em 320, 390, 820, 1024 e 1366 px com dados fictícios. Falta testar em celular físico. [Arquivos e roteiro de verificação](AUDITORIA.md).

### HUD, sessão e instalação · Codex · OpenAI

- Traços em etiquetas âmbar abaixo de PV e PA, navegação animada, chamas com contorno variável e faíscas. O movimento reduzido mantém os marcadores estáticos.
- Ícones próprios para a interface, 15 origens, 5 atributos, 18 habilidades e todo o catálogo. Seis silhuetas de dados e numerais próprios nas faces 3D.
- O mestre define a sessão para toda a campanha. O autor precisa publicar [as regras](firestore.rules). A sessão não altera cena, Pavor nem recursos.
- [Instalação](README.md) por manifesto, ícones do corvo e instruções em Ajustes. As fichas continuam online.
- 141 testes do app e 17 do emulador passaram. Conferência no Edge com dados fictícios em 320, 390, 820, 1024 e 1366 px. Instalação em aparelho físico pendente.

### Navegação e leitura da ficha · Codex · OpenAI

- A entrada destaca o corvo e a paisagem. A biblioteca alterna entre grade com traços e lista compacta. Ao voltar, mantém a busca, a posição e o foco no personagem.
- A ficha agrupa os cinco atributos, filtra habilidades pelo nome ou atributo e mantém público e rolagem rápida juntos. O celular ganhou atalhos de combate e itens. As anotações são recolhíveis.
- O escudo reúne controles de cena e permite consultar traços e traumas sob demanda. As permissões e as regras de jogo permanecem iguais.
- Compilação e 139 testes passaram. Verificação visual com fichas fictícias no Edge em 320, 390, 820, 1024 e 1366 px. Falta validar em aparelho físico. [Mapa da revisão](AUDITORIA.md).

## 21/12/2026

### Escudo e cenas compartilhadas · Codex · OpenAI

- [Cena da campanha e permissões](https://github.com/VilhenaCH/al-m-da-lenda/commit/f256d9689813a4817255429675ef92162e422178) com cinco tipos de cena, avanço confirmado e seleção individual de Pavor.
- [Escudo](https://github.com/VilhenaCH/al-m-da-lenda/commit/7d75603d9237d6035ffbb9fad629d40a1c8c54e2) com ajustes de traços, traumas, itens e usos por sobrevivente. A edição respeita a permissão de cada ficha.
- [Perfil vinculado](src/PerfilCena.tsx) com saldo, consulta do efeito, perda por confirmação contínua e superação. As fichas solo conservam os controles originais.
- A troca de campanha limpa os efeitos da cena anterior. Tentativas atrasadas ficam no histórico do canal escolhido como **Sem efeito** e não gastam recursos. Itens personalizados preservam seu dado de uso mesmo quando o nome começa com “Kit de”.
- O responsável pelo Firebase deve publicar as [regras atualizadas](firestore.rules).

### Playtest assistido · Codex · OpenAI

- [Criação e identidade](https://github.com/VilhenaCH/al-m-da-lenda/commit/62eed894dbc20bf9f9bbf3b92edd9f85508a56a2) com 19 traços, 72 traumas, dois caminhos iniciais e dois aumentos de grau.
- [Motor de Pavor](https://github.com/VilhenaCH/al-m-da-lenda/commit/42394aad30c4add20f37fbfef3b5f10b13577a0b) com filtragem após explosões, falha automática, dado de traço separado, consumo e ajustes de PA.
- [Perfil, cápsula e painel](https://github.com/VilhenaCH/al-m-da-lenda/commit/8167554370ebbcf81c9304daa220168644814e7a) com o novo controle de cena. A revisão protegeu rascunhos antigos com traços homônimos, interrompeu confirmações diante de mudanças remotas e separou os custos fixos dos efeitos de reparo e desgaste no canal do mestre.
- A mesa decide efeitos propostos, confirma perdas e administra consequências de jogadas cegas. 121 testes passaram em 11 arquivos e o build foi aprovado. Sem migração obrigatória ou novas regras do Firestore.

### Histórico de rolagens · Codex

- A ficha e a campanha mostram uma linha por jogada com ação, personagem, hora e resultado. Cada linha abre os dados por atributo e habilidade, subtotais, modificadores e consequências.
- Rerrolagens e ajustes de PA continuam separados, com referência à jogada original nos detalhes. Os registros e as regras de acesso foram preservados.
- Compilação e 97 testes aprovados sobre a [revisão de áudio anterior](https://github.com/VilhenaCH/al-m-da-lenda/commit/be3f7278753df4b04548927e2c22047ee92953ee).

## 18/12/2026

### Som de explosão e resultado nas rolagens privadas · Claude (revisão pendente)

- Causa: fichas ligadas a uma campanha e privadas começam em **Eu e o mestre**, e a regra de rolagem restrita silenciava explosão e resultado em qualquer público diferente de **Toda a mesa**. Como as fichas do mestre passaram a entrar privadas por padrão, quase todas as rolagens ficaram sem esses sons. O motor de áudio, o arquivo `mesa.mp3` e o volume estavam corretos.
- Regra definida pelo autor: o som toca só no aparelho de quem rola, nunca para a mesa toda. Em **Só eu**, **Eu e o mestre** e **Toda a mesa**, quem rola ouve dados, explosão e resultado. Em **Só o mestre**, quem rola ouve apenas os dados e não sabe se foi sucesso, falha ou explosão. Os dados livres do mestre e o som de **Gastar PA** também tocam sempre, pois quem rola vê o resultado.
- Nenhum som é disparado por eventos de outros jogadores: todos os `tocar` e `gesto` partem de ações locais.
- Compilação e 91 testes aprovados. O áudio foi conferido em Chromium, em desenvolvimento e em compilação de produção, com `AudioBufferSourceNode.start` instrumentado. Não foi ouvido em aparelho real.

### Fichas do mestre na campanha · Codex

- O mestre pode adicionar uma ou mais fichas próprias em **Campanhas → Abrir mesa → Fichas**. O seletor tem busca, retrato, origem e visibilidade privada por padrão. As fichas continuam em Sobreviventes.
- Os cartões identificam **Minha ficha**. A seta na ficha aberta pela campanha retorna à mesma mesa.
- Compilação e 91 testes da aplicação aprovados. Verificação visual com dados fictícios em celular simulado e desktop. Sem mudanças nas regras do Firestore.

### Publicação do site · Codex

- [A atualização da ficha](https://github.com/VilhenaCH/al-m-da-lenda/commit/aef3654f08e3159ffd85432060ff325395442e95) passou nos 90 testes. A publicação automática da branch terminou após a compilada e substituiu o HTML no Pages. O [fluxo do projeto](https://github.com/VilhenaCH/al-m-da-lenda/commit/100362881b17269e153d44c0a8213b946bc1fe5a) agora verifica a outra execução do mesmo commit antes de enviar os arquivos compilados.

### Ficha, rolagens e combate · Codex

- A gaveta de PV e PA recolhe na própria aba. A entrada ficou sem ajustes. As chamas ganharam linhas internas, o corvo move as asas e os resumos das Origens destacam condições importantes.
- Atributos com ícones e rolagem própria, seletor discreto por habilidade e público junto das jogadas. A cápsula mantém os dados 3D após a rolagem, pode ser recolhida e fixada no alto ou embaixo. Rerrolagens e ajustes com PA preservam a primeira tentativa no histórico.
- Ataques preparados com arma equipada, reações, dano, consumo de munição, desgaste, dados de uso, proteção e Reparos. Confira os [testes de combate](tests/combate.test.ts).
- As exclusões exigem quatro segundos de pressão contínua. O áudio usa a gravação previamente decodificada no próprio gesto e antecipa a ativação da saída em aparelhos de toque.
- [Mapa técnico e limites da entrega](AUDITORIA.md). Sem mudança de regras do Firebase.

### Gravações de mesa e arranjos instrumentais · Codex

- Substituídos os efeitos sintetizados por [gravações editadas e instrumentos acústicos](CREDITOS-SONS.md). Três lançamentos alternados, explosão com tímpano e novo dado, frases para sucesso, falha e crítico.
- Abas silenciosas. Batimento e fogueira começam desligados. Dados, explosões, resultados e PV/PA têm interruptores próprios. O seletor de amostra permite ouvir cada efeito separadamente.
- Compilação e 74 testes da aplicação aprovados. Conferência auditiva das nove faixas. Reprodução em aparelhos físicos pendente. Sem alterações no Firestore.

### Sons da mesa · Codex

- Adicionados oito efeitos originais para lançamento, explosão, sucesso, falha, 20 natural ou dupla explosão, PV, PA e abas. Rolagens restritas da campanha reproduzem apenas o lançamento neutro.
- Adicionados controle de volume, opção de silenciar e amostra em **Ajustes → Áudio**. O movimento reduzido continua independente do som.
- Compilação e 74 testes da aplicação aprovados. Conferidos os controles em 390 px. Verificação em aparelho físico pendente. Sem mudanças nas regras do banco ou nos sorteios.

### Leitura, ficha móvel e rolagem rápida · Codex

- Recuperadas as introduções e regras completas das 15 Origens. Bazinga! mostra custo, fontes e limite de uma vez por turno, com reinício manual.
- Reorganizadas navegação, ações de personagem e preferências. No celular, Habilidades abre primeiro. O avatar reúne conta, salvamento e consulta de regras.
- Adicionada rolagem rápida opcional com DT e público na ficha. O resultado permite gastar 1 PA por toque. A escolha pública em ficha privada expira após a jogada.
- Redesenhados o corvo, os detalhes dos corações e os dados. Adicionadas transições de opacidade e antecipada a entrada de dados de explosão.
- [Mapa e critérios de comparação](AUDITORIA.md) e [orientações para revisões futuras](AGENTS.md). 70 testes da aplicação e 14 do emulador passaram. Build aprovado. Pendente conferir a fluidez em celular físico. Sem alterações nas regras do banco.

### Documentação de continuidade

- Publicado o [mapa do projeto](AUDITORIA.md) com o estado de cada fase, decisões, fontes, acesso aos dados, resultados de testes e pendências de produção.
- Reconstituído o histórico dos 11 commits de implementação até [`eb42974`](https://github.com/VilhenaCH/al-m-da-lenda/commit/eb4297479c6f9a93249576f0d8fefdda8d26b0bd). Adicionados atalhos no README e no [guia para agentes](AGENTS.md).
- Revisão documental, sem mudança de funcionalidade ou das regras do banco.

## 17/12/2026

### [`eb42974`](https://github.com/VilhenaCH/al-m-da-lenda/commit/eb4297479c6f9a93249576f0d8fefdda8d26b0bd) · Último PV e PA

- Corações em silhueta vermelha pulsante, no estilo do corvo. Ao zerar PV ou PA, ficam apenas os contornos vazios. Retirado o efeito que fazia o marcador gasto parecer aceso sob o cursor.
- A janela de resultado mostra as chamas disponíveis. É possível apagar para gastar e reacender para desfazer antes da confirmação. O gasto, o ganho por falha e o saldo final aparecem separadamente.
- Adicionados testes de gasto do último PA com sucesso e com falha, devolução antes da confirmação e retirada do último PV.

### [`6abaf30`](https://github.com/VilhenaCH/al-m-da-lenda/commit/6abaf30687f38c5bdda8a4ee650da450c9399aae) · Gestão de personagens e campanhas

- A biblioteca de sobreviventes destaca PV e traços ativos. A ficha mantém PA. Edição de nome, idade, retrato e descrição, com opções para salvar e cancelar. O dono pode excluir fichas e rascunhos após confirmação.
- Os controles de PV e PA passaram a usar corações e chamas animados, com teclado, pausa e preferência de movimento reduzido.
- Campanhas ganharam cartões pesquisáveis com capa ou ilustração, papel, círculo e participantes. Abrir e fechar uma mesa passou a ser uma escolha explícita. Encerrada a seleção automática da primeira campanha.
- Edição e exclusão restritas ao mestre. A exclusão bloqueia o convite, limpa os dados da campanha em lotes e pode ser retomada. As fichas permanecem nas contas de origem.
- **Firestore** — última mudança nas [regras](firestore.rules) desta auditoria. A publicação no banco é uma etapa separada.

### [`88b0d5c`](https://github.com/VilhenaCH/al-m-da-lenda/commit/88b0d5c70ac5fa62f6a72ac7a26a99cbbca91492) · Fases 7 e 8

- **Personalização** — perfil com nome e avatar, retrato de personagem, ampliação e recorte, capa da campanha, edição de nome e círculo. Imagens compactadas no Firestore.
- **Escudo do Mestre** — busca de participantes, acesso às fichas visíveis, remoção e desbloqueio, dados livres com DT, modificador, explosões e atalhos nomeados. Atalhos reabrem em modo secreto.
- Notas privadas com pastas, busca e fixação. Separação entre registros, perfis de participantes e rolagens livres nas permissões e nos testes.

### [`c00a886`](https://github.com/VilhenaCH/al-m-da-lenda/commit/c00a886f3fcfb012250b2cf558268803f3e21703) · Campanhas, mesa e rolagens

- Convites por código, controle de membros, privacidade por ficha e delegação de edição. Histórico ao vivo com cinco resultados visíveis e até quarenta anteriores. Quatro opções de público com gravação separada.
- Caderno privado por círculo para ameaças, cenas, combates e relatórios. Espaços reservados para funções em desenvolvimento.
- Traços e traumas ativos ou perdidos abaixo dos PA. Inventário em grade com ícones, catálogo, equipamento, bolsos e mochila como item.
- Bandeja de dados 3D opcional com DT, resultado e novos dados nas explosões. Testes de permissões, rolagens e inventário.

### [`1e0b8f2`](https://github.com/VilhenaCH/al-m-da-lenda/commit/1e0b8f21d21b471ce481307660408c2fbbfb01a4) · Identidade visual

- Substituição do símbolo anterior pela silhueta completa do corvo. Movimento da cabeça, aves, nuvens e luz da torre, com opção de pausa.

### [`14571aa`](https://github.com/VilhenaCH/al-m-da-lenda/commit/14571aa80840a7618f1e452fec0b1e99adef8702) · Publicação automática

- Fluxo de compilação e publicação do site pelo GitHub Pages. Configuração Web pública do Firebase incorporada ao aplicativo por decisão do autor. Removida a dependência de segredo de compilação para a chave Web.

### [`5263ec8`](https://github.com/VilhenaCH/al-m-da-lenda/commit/5263ec8b49536c0985be514644a053ef297fe746) · Primeiro fluxo de publicação

- Criado o fluxo manual do GitHub Actions com testes, compilação e entrega dos arquivos estáticos do Pages.

### [`84a3efc`](https://github.com/VilhenaCH/al-m-da-lenda/commit/84a3efc7a51c774f26230c935a934107525bb05e) · Contas e nuvem

- Integração com o projeto Firebase do jogo, entrada com Google e fichas privadas por conta. Testes de autenticação simulada na interface e de acesso às fichas no emulador.

### [`8180435`](https://github.com/VilhenaCH/al-m-da-lenda/commit/81804355450cf914981739687f987697fbccbe0b) · Primeira interface

- Interface responsiva em grafite e vermelho, criação guiada, ficha, resolução de testes e primeira versão do painel do mestre. Estrutura inicial de persistência, regras e testes do fluxo.

### [`f00c46f`](https://github.com/VilhenaCH/al-m-da-lenda/commit/f00c46fee69f0d3a928088f1ac4aa46f1565ea52) · Motor do jogo

- Catálogo de origens e habilidades, distribuição de dados, validação da criação, testes contra DT, explosões, Adversidade e dano. Base React, TypeScript e Vite com 26 testes de regras.

### [`2178f06`](https://github.com/VilhenaCH/al-m-da-lenda/commit/2178f06f34b304cb9cf7d52c1bb2576dae34c02b) · Início do repositório

- Configuração do Git para excluir dependências, saídas de compilação, arquivos temporários e configurações privadas.

---

**Assinatura de autoria documental — Codex · OpenAI**

Consolidação de 18/12/2026 com base no histórico da branch `main`. A autoria de cada alteração está registrada no respectivo commit.
