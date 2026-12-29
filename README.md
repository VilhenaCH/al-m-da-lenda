# Além da Lenda

[Jogar](https://vilhenach.github.io/al-m-da-lenda/) · [Auditoria e mapa do projeto](AUDITORIA.md) · [Changelog](CHANGELOG.md) · [Guia para agentes de IA](AGENTS.md)

Fichas digitais para o RPG investigativo Além da Lenda. Front-end em React e TypeScript, com Vite e testes em Vitest.

## Condições e apoio entre personagens

[Veja exemplos no celular](docs/design/2026-12-29-efeitos/). Toque na DT alterada para conferir as penalidades antes de rolar. Em Evolução, **Combinar com a mesa** prepara a intervenção para discutir com o grupo. O mestre encontra **Reserva de Família** na lista da campanha quando duas fichas têm essa Vantagem. Esse contador serve para anotar acordos verbais na janela atual. Recarregar zera o saldo.

## Playtest 01 · Regras de 28/12

[Ver a ficha no celular, no PC e no escudo](docs/design/2026-12-28-insignias/#como-conferir-na-ficha)

- **Perfil** — Os entalhes no topo dos traços mostram o grau. Na base, cada losango preenchido é um uso restante. Toque no símbolo para consultar a regra.
- **Evolução** — Os seis losangos são as vagas de Vantagens. No celular, abra **Recursos → Evolução**. O Estigma ganha um ramo a cada ponto de Exposição.
- **Escudo → Gerenciar** — Com edição liberada, o mestre ajusta os recursos e pode desfazer o último ajuste. Em **Vantagens**, toque na peça para marcar um estado por cena, por sessão ou até remover. Em **Itens**, configure o Bolso de Emergência no Interlúdio.

- **Criação** — Em **Toques finais**, escolha uma das 16 Vantagens. Quem já tinha uma ficha pode identificar as escolhas antigas em **Evolução**. Preencher essas vagas preserva o avanço da cena.
- **Interlúdio** — O mestre muda o tipo de cena no escudo. Cada personagem pode adicionar ou trocar uma Vantagem, até seis espaços. Escolha a nova Vantagem e confirme a troca. Alterar a sessão ou reabrir o mesmo Interlúdio mantém a escolha feita. Na ficha solo, use **Evolução → Abrir Interlúdio**. Avance a cena para renovar a escolha.
- **Condições** — Abra **Condições** no Perfil ou no escudo. Quando o teste depender da visão, da audição ou do foco, indique o contexto. A ficha mostra a DT com a maior penalidade aplicável. Por exemplo, com Doente e Fatigado, um teste de Corpo + Mobilidade com DT 9 passa a DT 11.
- **Inventário** — Em **Adicionar item**, combine a busca com uma das oito categorias. No escudo, o mestre usa o mesmo acervo para entregar itens. Quem tem **Bolso de Emergência** pode escolher no Interlúdio dois itens distintos de um espaço que já estejam nos bolsos.

A mesa decide quais Vantagens são permanentes e como combinar Treino Pesado com Marombeiro. Em **Família**, o grupo controla o saldo compartilhado de até 5 PA e confirma cada gasto com outro integrante. Os marcadores no site continuam individuais. Efeitos em aliados e consequências narrativas também dependem da confirmação do grupo.

**Configuração da campanha** — Para salvar o tipo de cena Interlúdio, o administrador precisa publicar o conteúdo de [firestore.rules](firestore.rules) no Firestore. O Interlúdio solo funciona independentemente dessa atualização.

## Histórico e jogadas seguidas

O histórico da ficha e do escudo mostra **cinco resultados por vez**. Use **Ver anteriores** e as setas para consultar até 40 registros adicionais. Toque no centro do navegador do histórico para voltar às últimas cinco. Abrir detalhes e consultar outras páginas mantém a lista dentro do painel.

Você pode usar a ficha ou fazer outro teste enquanto os dados rolam. A cápsula passa a mostrar a nova tentativa. A anterior continua no histórico do público escolhido. **Gastar 1 PA** e **Rerrolar** ficam disponíveis assim que o resultado aparece, quando a regra permitir. A pequena nuvem âmbar indica gravação pendente. Aguarde o fim da sincronização antes de sair do site.

Se a cena ou o Pavor mudar antes da confirmação, a tentativa e os testes que dependiam daquele saldo podem aparecer como **Sem efeito**. No escudo, se falhar o envio dos dados livres, use **Reenviar** antes de sair da aba para manter o resultado e o público originais.

## Como jogar com a nova interface

[Capturas e verificação da interface](docs/design/2026-12-23/validacao.md)

- Em **Habilidades**, ligue **Rápida** e toque na **DT** para ajustar a dificuldade e as opções. Ao descer a lista, a faixa mantém o público, a DT e o modo à vista. Bônus e custos ativos aparecem antes da jogada. Desligue **Rápida** para preparar o teste na linha da habilidade e confirmar em **Rolar**.
- No tablet, escolha **Perfil**, **Histórico**, **Combate** ou **Inventário** ao lado das habilidades. Em **Itens**, abra uma arma equipada e toque em **Ver ataque**. O disparo inclui a munição. **Rolar só a munição** consome o recurso separadamente.
- Em **Campanhas**, escolha **Abrir mesa**. As opções de edição e exclusão ficam em **⋯**. O escudo mostra ao mestre quantas fichas visíveis estão sob o Pavor da cena.

## Movimento da interface

A entrada revela o título em duas linhas. Ao abrir uma ficha pela grade, o retrato acompanha a troca de tela. Ao voltar, a busca e a posição são preservadas. Nas abas, a linha vermelha indica a opção ativa. O destaque âmbar sinaliza mudança de usos ou uma nova rolagem no histórico visível. Os valores das jogadas aparecem sem contagem intermediária.

No celular, toque em PV e PA para abrir ou recolher a gaveta. Ao equipar um item, acompanhe a mudança entre os bolsos, a mochila e o equipamento. Na cápsula, toque no título para recolher os dados e na seta para mudar de posição. A jogada permanece a mesma.

Mudanças de cena recebem um destaque breve. O aviso de Pavor reage quando o dado aparece ou aumenta para um personagem afetado. A abertura mantém a mesma sequência durante a verificação da conta. O botão do Google fica disponível assim que a verificação termina.

Em **Ajustes → Movimento**, **Automático** acompanha o aparelho, **Reduzido** desativa o movimento e **Completo** prioriza a escolha manual, inclusive se o aparelho pedir menos movimento. Só a exclusão de um personagem pronto exige quatro segundos contínuos, com o tempo restante em texto.

## Instalar no celular

Abra o [site](https://vilhenach.github.io/al-m-da-lenda/) no navegador. Em **Ajustes**, procure **Instalar Além da Lenda**. Quando o navegador não oferece instalação direta, a seção **Instalar no dispositivo** mostra as instruções. No Android, procure a opção de instalação no menu do navegador. No iPhone, use **Compartilhar → Adicionar à Tela de Início**.

A aplicação abre em janela própria quando instalada em um navegador compatível. É preciso internet para acessar as fichas e a mesa. O modo sem conexão mostra uma tela para tentar novamente.

## Sessão e traços

Abra uma campanha como mestre e toque em **Sessão** ao lado do número de participantes. Informe um inteiro entre 0 e 9999. A sessão aparece para toda a mesa, inclusive na ficha vinculada. O valor inicial é 1. Alterar a sessão conserva a cena, o Pavor e os usos. Para salvar, o administrador precisa publicar as [regras do Firestore](firestore.rules) com o campo opcional `sessao`.

Abaixo dos PV e PA, cada etiqueta mostra o nome do traço e os usos restantes sobre o total. Toque para consultar grau e efeito. Uma etiqueta esgotada continua acessível. Em **Ajustes → Movimento**, escolha o modo reduzido para deixar as chamas estáticas e desligar as transições.

## Como encontrar os comandos da ficha

- Em **Sobreviventes**, use a grade para comparar traços ou a lista para ver mais personagens. Filtre pelo nome ou pela origem, mesmo sem acentos. Ao voltar de uma ficha, a busca e o modo de exibição continuam como estavam.
- Toque no dado de um atributo para testá-lo sozinho. Em **Habilidades**, busque pelo nome ou pelo atributo. Escolha o público e a rolagem rápida acima da busca. Para trocar o atributo, toque no nome dele abaixo da habilidade.
- No celular, toque no resumo de PV e PA para abrir ou recolher os marcadores. A barra inferior dá acesso a **Perfil**, **Habilidades**, **Combate**, **Itens** e **Recursos**. Em Recursos, consulte o histórico, a evolução e a identidade. No computador, essas abas ficam junto da ficha.
- Em **Campanhas**, abra uma mesa para ver os controles de cena. No escudo, expanda **Traços e traumas** para consultar um personagem ou use **Gerenciar** para ajustar os recursos permitidos.

## Escudo e cenas compartilhadas

Abra uma campanha em **Campanhas**. A primeira cena começa em **Livre**. O mestre pode alternar entre Livre, Investigação, Combate, Perseguição e Furtividade sem mudar os usos nem os alvos. **Próxima cena** pede confirmação, renova os usos e as interferências de trauma, reinicia a primeira falha social e desliga o Pavor. Quem entrar depois verá a mesma cena.

- **Mestre** — Em **Fichas**, procure o sobrevivente e abra **Gerenciar**. Use − e + para gastar e devolver usos. Toque no traço para subir o grau ou registrar a perda. Em **Itens**, entregue pelo catálogo, ajuste os recursos ou abra o item para retirá-lo. Confira o alvo e confirme a perda ou remoção.
- **Pavor** — Clique em **Habilitar Pavor** e depois em **Aplicar Pavor** em cada ficha afetada. Começa em d6 e chega a d20. É possível ajustar ou encerrar individualmente. Desligar e religar começa sem alvos. Um resultado 1 encerra o dado automaticamente, exceto na rolagem só para o mestre, que exige ajuste manual.
- **Jogador** — Abaixo dos PA, toque no traço para consultar o efeito, grau e saldo ou escolha **Perder traço** e confirme. O trauma permite testar **Superar**. Só quem receber o Pavor verá o dado na ficha e o incluirá nos testes. O público das rolagens continua sendo escolhido na ficha.
- **Permissões** — O mestre só ajusta recursos de fichas próprias ou com edição liberada para ele ou o grupo. A opção de edição exclusiva do dono também bloqueia a aplicação de Pavor pelo escudo.

Para habilitar a gravação da cena, o responsável pelo Firebase precisa publicar [firestore.rules](firestore.rules) em **Firestore Database → Regras**.

## Criação e playtest em ficha solo

1. Na criação, escolha **4 traços** ou **5 e um trauma**. Distribua dois aumentos. Perspicaz está confirmado. As outras 18 habilidades estão em teste. Há 72 traumas com busca por nome ou descrição.
2. Sem campanha, abra **Perfil**, abaixo dos PA. Cada traço mostra grau, dado e usos restantes na cena. Com o aval do mestre, role o dado em separado ou registre o uso sem rolar. A mesa aplica o efeito. Rerrolar o traço gasta outro uso. Em fichas anteriores, use **Distribuir aumentos iniciais** uma vez.
3. Em **Perigo e Pavor**, indique a DT. Se falhar em **Perigo iminente**, ajuste os PA antes de aplicar Pavor. Se falhar em **Resistir à perda de traço**, abra o traço escolhido pela mesa, escolha o trauma e confirme a perda. O Teórico pode evitar os dois efeitos gastando 2 PA. O quarto trauma causa colapso.
4. Para uma manifestação, abra o trauma. O Pavor começa em d6 e cresce até d20. Em testes, anula sequências abaixo do valor sorteado e termina ao sair 1. Use **Superar** para gastar uma ação e testar apenas Garra contra DT 9 sem Pavor. **Nova cena** renova usos e interferências e preserva o Pavor.
5. O canal escolhido também vale nesses testes. Em rolagem só para o mestre, confirme com ele as mudanças de estado e os PA. O resultado fica no histórico do mestre. No canal só do mestre, **Combate → Receber dano e reparar proteção** permite registrar o resultado que ele informar, sem gastar outro uso do kit. Para um golpe corpo a corpo nesse canal, use **Rolar desgaste** quando o mestre solicitar. O dano usa os dados originais se o ataque acertar. Essas escolhas estão no [desenho aprovado](docs/superpowers/specs/2026-12-21-tracos-e-pavor-design.md).

## Estado da aplicação

Após entrar, você sempre começa em **Sobreviventes**. Fichas e rascunhos têm contagens separadas que acompanham a busca. Use **Criar sobrevivente** para começar. Na criação, abra qualquer aba para consultar os requisitos. Alterações de campos e escolhas são salvas. A etapa do cartão só avança por **Continuar**, com os requisitos anteriores atendidos. Voltar ou consultar a revisão preserva o progresso.

A criação guiada tem seis etapas, 15 Origens e 18 habilidades. É possível buscar por treino ou Origem, distribuir dados, escolher traços, revisar e finalizar várias fichas. A mesa inclui rolagens, histórico, controle de PV e Adversidade, carga, descanso, calculadora de dano e registros de evolução, exposição, cartas e traumas.

O acesso exige login com Google. Cada usuário tem sua própria lista de fichas e rascunhos no Firestore. As fichas não são armazenadas em localStorage. Em **Campanhas**, crie uma mesa ou entre com o código do mestre. Abra uma ficha finalizada, abra **⋯ → Acesso** e escolha a campanha. Cada ficha pertence a uma campanha por vez. Ela começa privada para dono e mestre, com edição só do dono. As anotações fazem parte da ficha. Em uma ficha visível para o grupo, o dono também pode autorizar edição por todos os participantes.

O mestre pode copiar o convite, remover jogadores, ajustar o círculo e acompanhar as fichas e rolagens em tempo real. O caderno privado guarda ameaças, cenas, combates e relatórios por círculo de I a IX. Os registros são manuais. Automatizações em desenvolvimento aparecem em **Em breve**.

## Personalização e Escudo do Mestre

Publique a versão atual de [firestore.rules](./firestore.rules) no Firestore e recarregue o jogo. As campanhas antigas continuam válidas. A versão nova usa o mesmo banco e dispensa a configuração do Cloud Storage.

- No menu do avatar, em **Meu perfil**, escolha um nome de exibição e um avatar. Ao salvar, a conta mantém o perfil principal e cada campanha recebe uma cópia de nome e avatar para seus participantes. O jogo não divulga o e-mail do Google.
- Adicione a foto do personagem nos toques finais da criação ou na aba **Identidade**. Ela segue a permissão de leitura da ficha. Toque no retrato para ampliar.
- O mestre pode mudar nome, círculo e imagem em **⋯ → Editar campanha**. O recorte aceita PNG, JPG e WebP de até 12 MB e 48 megapixels. Só o recorte compactado vai para o banco, em 192 × 192 para avatares, 480 × 480 para retratos e 1280 × 400 para capas.
- Em **Participantes**, procure pelo nome do jogador ou do personagem e abra as fichas visíveis. O mestre pode copiar o convite e remover ou desbloquear jogadores. A remoção apaga a cópia do perfil na mesa. Desbloquear permite entrar de novo com o código.
- Em **Dados**, combine até 12 dados, ajuste o modificador e use DT e explosões se desejar. Escolha entre **Só o mestre** e **Toda a mesa**. Dê um nome para salvar a combinação como atalho privado. Abrir o atalho sempre começa em modo secreto. A rolagem livre compara a soma com a DT sem alterar PA.
- Em **Anotações**, organize notas privadas em pastas, busque pelo conteúdo e fixe as mais importantes. O **Caderno** mantém os registros anteriores por círculo.

## Personagens e campanhas

- Em **Sobreviventes**, os cartões mostram PV e traços ativos. Use **⋯ → Editar** no cartão ou **⋯ → Editar personagem** na ficha para alterar nome, foto, idade e descrição. Só o dono pode excluir a ficha ou o rascunho. Rolagens já compartilhadas ficam na mesa.
- Cada coração vale 1 PV e cada chama vale 1 PA. Toque em um marcador para definir o total ou no último aceso para retirar um ponto. Também é possível usar as setas, Home e End. Abra a engrenagem **Ajustes** para controlar cenário, corações e chamas, dados 3D e áudio após entrar. O modo Automático acompanha as preferências do aparelho.
- No celular, a ficha abre em **Habilidades**. Toque em **Perfil** para ver o cabeçalho do personagem, voltar à lista ou campanha, abrir o menu da ficha, consultar a cena, rolar atributos e ver traços e traumas. Toque no resumo de PV e PA para abrir ou recolher os pontos.
- No **Perfil** do celular e na coluna da esquerda do computador, a Origem mostra os treinos e as regras completas do poder, incluindo exemplos e tabelas. A narrativa fica na criação, em **Ler origem e regra completa**.
- Em **Campanhas**, busque a campanha pelo nome e use **Abrir mesa** no cartão. **Fechar mesa** volta à lista sem alterar a participação de ninguém. As fichas, rolagens, anotações e registros da mesa aparecem na campanha selecionada.
- Para excluir um personagem pronto, mantenha o botão pressionado durante quatro segundos até a barra encher. Soltar antes, tirar o dedo do botão ou mudar de janela cancela a exclusão. No teclado, segure Espaço ou Enter. Para rascunhos, campanhas e outras remoções, confira o alvo e confirme com um toque.
- Para levar seus próprios personagens à mesa como mestre, use **Campanhas → Abrir mesa → Fichas → Adicionar ficha**. Marque uma ou várias fichas finalizadas sem campanha. **Só eu** mantém as fichas privadas. **Toda a mesa** permite aos jogadores ler também as anotações. Nos dois casos, a edição começa restrita a você. Para transferir uma ficha já vinculada, abra-a em **Sobreviventes → ⋯ → Acesso**.
- Só o mestre pode editar ou excluir a campanha. Após confirmação, a exclusão invalida o convite e apaga dados da mesa, inclusive rolagens e registros. Fichas e históricos pessoais ficam com os jogadores. Se a conexão cair durante a limpeza, use **Concluir exclusão**.
- Publique o arquivo [firestore.rules](./firestore.rules) atualizado antes de usar as exclusões.

## Sons da mesa

Em **Ajustes → Áudio**, escolha uma amostra e toque em **Testar**. É possível ouvir cada efeito antes de ativá-lo. O volume inicial é 45%. Dados, explosões e resultados têm controles independentes. Os efeitos de PV e PA começam desligados. Trocar de aba é silencioso. Cada navegador guarda as preferências por conta.

Nos testes solo e públicos, os dados alternam três lançamentos reais. Sucesso, falha e crítico têm frases instrumentais distintas. Nas rolagens restritas da campanha, inclusive as secretas do mestre, só pode tocar o lançamento. O áudio só toca no aparelho de quem fez a ação. [Gravações e créditos](CREDITOS-SONS.md).

## Inventário e rolagens

- O catálogo traz as 19 armas do sistema, munições, acessórios, proteções, kit de Reparos e mochila. A mesa define o volume ainda pendente no livro. Clique no item para mudar de compartimento. Uma mochila equipada oferece de 1 a 8 espaços e precisa estar vazia para ser retirada.
- Os botões de traços e traumas ficam abaixo de Adversidade. Traços perdidos permanecem no registro. Marcar um trauma como perdido não desfaz o acúmulo. O texto antigo de traumas é preservado em um único registro.
- A animação 3D usa os valores do próprio teste e respeita a preferência do jogador por navegador. As rolagens são calculadas no cliente. Em **Só o mestre**, o aplicativo não exibe o resultado ao jogador e o mestre orienta o ajuste manual de PA. A opção protege o histórico, sem impedir a inspeção do cliente por quem fez o teste.
- Ative **Rápida** em Habilidades. Escolha a DT e quem pode ver o resultado. Toque no nome discreto do atributo sob a habilidade para trocá-lo só nessa jogada. Em **Opções do teste**, ajuste os bônus e os poderes. Toque na habilidade ou no ícone de dados para rolar. Os ajustes do teste são limpos após a jogada. A DT e o público permanecem, salvo a escolha de divulgar uma ficha privada à mesa, que precisa ser repetida.
- A cápsula mostra a rolagem em 3D e mantém as faces finais ao lado do resultado, inclusive quando a animação está desligada. Em **Só o mestre**, as faces ficam ocultas para o jogador. Toque no título para recolher ou na seta para fixar no topo ou embaixo. A posição é salva neste navegador. A rolagem entra no histórico do público escolhido assim que é feita. Fechar a cápsula preserva o registro.
- **Rerrolar** faz outra tentativa com a mesma configuração e o mesmo público. **Gastar 1 PA** soma um ponto aos dados anteriores e recalcula as consequências. Ambos criam uma nova entrada com referência à primeira. Aguarde a gravação de cada jogada antes de fazer outra.
- Em **Histórico** na ficha ou **Rolagens ao vivo** na campanha, toque em uma jogada para ver os dados, explosões, bônus, PA e efeitos de combate. Toque de novo para recolher. O cadeado indica público restrito. Os detalhes mostram quem pode ver a jogada e a referência da tentativa original, quando houver.
- Ao vincular uma ficha, até 45 rolagens solo anteriores identificadas pela DT ou pelo código da jogada são transferidas para a coleção pessoal. Na campanha, a ficha nunca armazena o texto das rolagens. Uma transação salva a revisão e os resultados nos destinos selecionados. O histórico exibe cinco testes e permite abrir até quarenta anteriores. A consulta limita a exibição, sem apagar documentos antigos do Firestore.

| Público | Onde o resultado é gravado |
| --- | --- |
| Toda a mesa | `mesas/{id}/publicas` |
| Eu e o mestre | Coleção pessoal e `mesas/{id}/segredos` |
| Só eu | `usuarios/{uid}/rolagens` |
| Só o mestre | `mesas/{id}/segredos` |


## Combate na ficha

1. Em **Recursos → Inventário**, escolha uma arma e equipe-a. Em **Recursos → Combate**, escolha a DT e abra as opções da arma para indicar defesa, RD do alvo e modificadores. O ataque já inclui os dados, propriedades e multiplicadores aplicáveis. A mesa resolve os efeitos narrativos e aplica o dano no alvo.
2. Disparos rolam a munição mesmo no erro. Armas de corpo a corpo rolam desgaste ao causar dano. Em 1 ou 2 o dado desce um degrau. No d4 o recurso acaba ou a arma quebra. Também há rolagens avulsas de munição, desgaste e dados de uso de itens personalizados.
3. Em **Receber dano e reparar proteção**, indique o dano, o bloqueio e a RD que deseja aplicar. Confira a perda de PV e o uso da peça antes de aplicar. Entre cenas, uma tentativa de Reparos gasta um uso do kit e um sucesso restaura um uso da proteção.

## Regras implementadas

- A criação exige cinco dados distintos, dois treinos de Origem e quatro livres. A escolha do Militar e o aumento de Corpo do Marombeiro são aplicados depois da distribuição.
- O atributo explode até o d20. A habilidade só explode com Queridinha em testes sociais. O máximo natural no atributo e a metade superior em uma habilidade de pelo menos d6 dão crítico quando os dois dados entram no resultado. Um 20 natural válido também garante sucesso. A Adversidade começa em 0 e vai até 5.
- **Bazinga!** permite usar Tecnologia ou Erudição uma vez por turno, antes de rolar. É preciso ter acesso à internet ou a uma fonte específica que ajude na ação, como um livro ou manual. Use **Novo turno** quando começar o próximo turno. O custo de 1 PA não aumenta o total. O gasto para bônus acontece na cápsula após a rolagem. Vale o maior bônus de Item.
- A ficha aplica a margem da Patricinha em testes marcados como sociais e o ganho especial da primeira falha social da cena. Use **Nova cena** no perfil para reiniciar esse controle. O Enfermeiro recebe o ganho especial em Medicina.
- Os demais poderes contextuais, novas tentativas, manobras, testes opostos, consequências de chegar a zero PV e rituais são resolvidos pela mesa.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `src/regras/` | Catálogo, validação da ficha, dados, testes e dano |
| `src/Criar.tsx` | Fluxo de criação e revisão |
| `src/Mesa.tsx` | Ficha, rolagens e recursos |
| `src/App.tsx` | Navegação, lista, painel e fila de salvamento |
| `src/nuvem.ts` | Login Google e transações no Firestore |
| `src/campanha.ts`, `src/useRede.ts`, `src/Painel.tsx` | Campanhas, sincronização e painel |
| `src/Bandeja.tsx`, `src/poliedros.ts` | Projeção e animação dos dados |
| `tests/` | Casos de regras e fluxo da interface |

## Verificação e hospedagem

Use Node.js 24 e npm. A sequência de verificação é `npm ci`, `npm test` e `npm run build`. O Vite gera os arquivos estáticos em `dist/` com caminhos relativos para hospedagem em subdiretório. O código TypeScript da raiz precisa passar pelo build antes de ser servido no GitHub Pages.

## Firebase

O app Web está vinculado ao projeto `adl-sistema-f989b` no código. O administrador do projeto controla as configurações da nuvem no console. A autenticação e o banco de produção dependem das etapas abaixo.

1. Em Authentication, ative Google em Método de login, escolha o e-mail de suporte e salve.
2. Em Authentication → Configurações → Domínios autorizados, adicione `vilhenach.github.io` para o GitHub Pages.
3. Em Cloud Firestore, crie o banco `(default)` em modo de produção, edição Standard, com a localização escolhida para os dados.
4. No banco padrão, abra Regras, confira o conteúdo de [firestore.rules](./firestore.rules) e publique essas regras para o banco dedicado ao jogo. Preserve eventuais regras existentes se o banco já atender outro app.

A configuração pública do app Web está em `src/config.ts`. O build não depende de segredos no GitHub. Não adicione chaves administrativas ou tokens de usuário ao repositório.

A rotina [Publicar no GitHub Pages](.github/workflows/pages.yml) testa a aplicação, compila o site e publica somente a pasta `dist/`. Ela roda em alterações da branch `main` e por acionamento manual. Para evitar que uma publicação direta da branch substitua o site compilado, use **GitHub Actions** como origem em **Settings → Pages**. A rotina não altera as regras nem os serviços do Firebase.

Cada documento em `usuarios/{uid}/fichas/{id}` contém uma ficha e um número de revisão. O salvamento verifica a revisão para evitar sobrescrever alterações feitas em outra sessão. Um conflito exige preservar o texto alterado e recarregar a versão da nuvem.

## Testes de permissões

Com Node.js 24, Java 21 e Firebase CLI disponíveis, execute `npm run test:rules`. A suíte utiliza o emulador do Firestore no projeto fictício `demo-alem-da-lenda`. Ela testa criação, leitura e alteração pelo dono, negação a visitantes e a outros jogadores, limites de recursos, exclusão, revisão inválida, visibilidade e edição de fichas compartilhadas, remoção de membros e isolamento das rolagens. Os testes de interface simulam a conta conectada. O teste com login Google em produção é separado.
