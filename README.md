# Além da Lenda

Fichas digitais para o RPG investigativo Além da Lenda. Front-end em React e TypeScript, com Vite e testes em Vitest.

## Estado da aplicação

A criação guiada tem seis etapas, 15 Origens e 18 habilidades. É possível buscar por treino ou Origem, distribuir dados, escolher traços, revisar e finalizar várias fichas. A mesa inclui rolagens, histórico, controle de PV e Adversidade, carga, descanso, calculadora de dano e registros de evolução, exposição, cartas e traumas.

Sem configuração do Firebase, o site funciona como prévia sem salvamento. Recarregar a página ou entrar em uma conta descarta as fichas temporárias. As fichas não são gravadas em localStorage. O painel do mestre reúne as fichas finalizadas da sessão ou da própria conta. Campanhas compartilhadas, convites, fotos e sincronização ao vivo entre contas seguem pendentes.

## Regras implementadas

- A criação exige cinco dados distintos, dois treinos de Origem e quatro livres. A escolha do Militar e o aumento de Corpo do Marombeiro são aplicados depois da distribuição.
- Cada cadeia de explosões termina no d20. O motor resolve testes de soma contra DT, inclusive 20 natural e dupla explosão. A Adversidade começa em 0 e vai até 5.
- Bazinga! substitui a habilidade uma vez por teste. O custo de 1 PA não aumenta o total. O gasto para bônus acontece após a rolagem e antes de confirmar. Vale o maior bônus de Item.
- A ficha aplica a margem da Patricinha em testes marcados como sociais e o ganho especial da primeira falha social da cena. Use **Nova cena** no perfil para reiniciar esse controle. O Enfermeiro recebe o ganho especial em Medicina.
- Os demais poderes contextuais, novas tentativas, manobras, testes opostos, consequências de chegar a zero PV e rituais são resolvidos pela mesa. A calculadora recebe os totais já rolados. O histórico guarda os últimos 60 eventos por ficha.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `src/regras/` | Catálogo, validação da ficha, dados, testes e dano |
| `src/Criar.tsx` | Fluxo de criação e revisão |
| `src/Mesa.tsx` | Ficha, rolagens e recursos |
| `src/App.tsx` | Navegação, lista, painel e fila de salvamento |
| `src/nuvem.ts` | Login Google e transações no Firestore |
| `tests/` | Casos de regras e fluxo da interface |

## Verificação e hospedagem

Use Node.js 24 e npm. A sequência de verificação é `npm ci`, `npm test` e `npm run build`. O Vite gera os arquivos estáticos em `dist/` com caminhos relativos para hospedagem em subdiretório. O código TypeScript da raiz precisa passar pelo build antes de ser servido no GitHub Pages.

## Integração prevista com Firebase

Ainda não foi ativada nem testada com um projeto real. Para conectar, registre um app Web no projeto dedicado, habilite o provedor Google no Authentication, autorize o domínio do site e crie o banco padrão do Cloud Firestore. Valide e publique as regras de `firestore.rules` antes de usar dados reais.

O build espera os quatro campos públicos do app Web mapeados em `.env.example`. Nunca inclua uma chave de conta de serviço, token pessoal ou senha. Cada documento em `usuarios/{uid}/fichas/{id}` contém uma ficha e um número de revisão. Apenas o dono tem acesso pelas regras propostas. O salvamento verifica a revisão para evitar sobrescrever alterações feitas em outra sessão. Um conflito exige preservar o texto alterado e recarregar a versão da nuvem.
