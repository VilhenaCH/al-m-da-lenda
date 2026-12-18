# Além da Lenda

[Jogar](https://vilhenach.github.io/al-m-da-lenda/) · [Auditoria e mapa do projeto](AUDITORIA.md) · [Changelog](CHANGELOG.md) · [Guia para agentes de IA](AGENTS.md)

Fichas digitais para o RPG investigativo Além da Lenda. Front-end em React e TypeScript, com Vite e testes em Vitest.

## Estado da aplicação

A criação guiada tem seis etapas, 15 Origens e 18 habilidades. É possível buscar por treino ou Origem, distribuir dados, escolher traços, revisar e finalizar várias fichas. A mesa inclui rolagens, histórico, controle de PV e Adversidade, carga, descanso, calculadora de dano e registros de evolução, exposição, cartas e traumas.

O acesso exige login com Google. Cada usuário tem sua própria lista de fichas e rascunhos no Firestore. As fichas não são armazenadas em localStorage. Em **Mestre · Campanhas**, crie uma mesa ou entre com o código do mestre. Abra uma ficha finalizada, clique em **Acesso** e escolha a campanha. Cada ficha pertence a uma campanha por vez. Ela começa privada para dono e mestre, com edição só do dono. As anotações fazem parte da ficha. Em uma ficha visível para o grupo, o dono também pode autorizar edição por todos os participantes.

O mestre pode copiar o convite, remover jogadores, ajustar o círculo e acompanhar as fichas e rolagens em tempo real. O caderno privado guarda ameaças, cenas, combates e relatórios por círculo de I a IX. Os registros são manuais. Automatizações em desenvolvimento aparecem em **Em breve**.

## Personalização e Escudo do Mestre

Publique a versão atual de [firestore.rules](./firestore.rules) no Firestore e recarregue o jogo. As campanhas antigas continuam válidas. A versão nova usa o mesmo banco e dispensa a configuração do Cloud Storage.

- Em **Meu perfil**, no canto superior direito, escolha um nome de exibição e um avatar. Ao salvar, a conta mantém o perfil principal e cada campanha recebe uma cópia de nome e avatar para seus participantes. O jogo não divulga o e-mail do Google.
- Adicione a foto do personagem nos toques finais da criação ou na aba **Descrição**. Ela segue a permissão de leitura da ficha. Toque no retrato para ampliar.
- O mestre pode mudar nome, círculo e imagem em **Editar campanha**. O recorte aceita PNG, JPG e WebP de até 12 MB e 48 megapixels. Só o recorte compactado vai para o banco, em 192 × 192 para avatares, 480 × 480 para retratos e 1280 × 400 para capas.
- Em **Participantes**, procure pelo nome do jogador ou do personagem e abra as fichas visíveis. O mestre pode copiar o convite e remover ou desbloquear jogadores. A remoção apaga a cópia do perfil na mesa. Desbloquear permite entrar de novo com o código.
- Em **Dados**, combine até 12 dados, ajuste o modificador e use DT e explosões se desejar. Escolha entre **Só o mestre** e **Toda a mesa**. Dê um nome para salvar a combinação como atalho privado. Abrir o atalho sempre começa em modo secreto. A rolagem livre compara a soma com a DT sem alterar PA.
- Em **Anotações**, organize notas privadas em pastas, busque pelo conteúdo e fixe as mais importantes. O **Caderno** mantém os registros anteriores por círculo.

## Personagens e campanhas

- Em **Sobreviventes**, os cartões mostram PV e traços ativos. Use **Editar** no cartão ou **Editar personagem** na ficha para alterar nome, foto, idade e descrição. Só o dono pode excluir a ficha ou o rascunho. Rolagens já compartilhadas ficam na mesa.
- Cada coração vale 1 PV e cada chama vale 1 PA. Toque em um marcador para definir o total ou no último aceso para retirar um ponto. Também é possível usar as setas, Home e End. O botão junto a **Pontos de vida** pausa ou retoma as animações, que começam pausadas se o dispositivo preferir movimento reduzido.
- Em **Mestre · Campanhas**, busque a campanha pelo nome e use **Abrir mesa** no cartão. **Fechar mesa** volta à lista sem alterar a participação de ninguém. As fichas, rolagens, anotações e registros da mesa aparecem na campanha selecionada.
- Só o mestre pode editar ou excluir a campanha. Após confirmação, a exclusão invalida o convite e apaga dados da mesa, inclusive rolagens e registros. Fichas e históricos pessoais ficam com os jogadores. Se a conexão cair durante a limpeza, use **Concluir exclusão**.
- Publique o arquivo [firestore.rules](./firestore.rules) atualizado antes de usar as exclusões.

## Inventário e rolagens

- O catálogo traz as 19 armas do sistema, munições, acessórios, proteções, kit de Reparos e mochila. A mesa define o volume ainda pendente no livro. Clique no item para mudar de compartimento. Uma mochila equipada oferece de 1 a 8 espaços e precisa estar vazia para ser retirada.
- Os botões de traços e traumas ficam abaixo de Adversidade. Traços perdidos permanecem no registro. Marcar um trauma como perdido não desfaz o acúmulo. O texto antigo de traumas é preservado em um único registro.
- A animação 3D usa os valores do próprio teste e respeita a preferência do jogador por navegador. As rolagens são calculadas no cliente. Em **Só o mestre**, o aplicativo não exibe o resultado ao jogador e o mestre orienta o ajuste manual de PA. A opção protege o histórico, sem impedir a inspeção do cliente por quem fez o teste.
- Na janela de resultado, apague chamas para gastar PA e reacenda para desfazer antes de confirmar. Uma falha pode devolver PA. O saldo final já considera esse ganho.
- Ao vincular uma ficha, até 45 rolagens solo anteriores identificadas pela DT são transferidas para a coleção pessoal. Na campanha, a ficha nunca armazena o texto das rolagens. Uma transação salva a revisão e os resultados nos destinos selecionados. O histórico exibe cinco testes e permite abrir até quarenta anteriores. A consulta limita a exibição, sem apagar documentos antigos do Firestore.

| Público | Onde o resultado é gravado |
| --- | --- |
| Toda a mesa | `mesas/{id}/publicas` |
| Eu e o mestre | Coleção pessoal e `mesas/{id}/segredos` |
| Só eu | `usuarios/{uid}/rolagens` |
| Só o mestre | `mesas/{id}/segredos` |


## Regras implementadas

- A criação exige cinco dados distintos, dois treinos de Origem e quatro livres. A escolha do Militar e o aumento de Corpo do Marombeiro são aplicados depois da distribuição.
- Cada cadeia de explosões termina no d20. O motor resolve testes de soma contra DT, inclusive 20 natural e dupla explosão. A Adversidade começa em 0 e vai até 5.
- Bazinga! substitui a habilidade uma vez por teste. O custo de 1 PA não aumenta o total. O gasto para bônus acontece após a rolagem e antes de confirmar. Vale o maior bônus de Item.
- A ficha aplica a margem da Patricinha em testes marcados como sociais e o ganho especial da primeira falha social da cena. Use **Nova cena** no perfil para reiniciar esse controle. O Enfermeiro recebe o ganho especial em Medicina.
- Os demais poderes contextuais, novas tentativas, manobras, testes opostos, consequências de chegar a zero PV e rituais são resolvidos pela mesa. A calculadora recebe os totais já rolados.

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
