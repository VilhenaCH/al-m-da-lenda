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
- O catálogo e a automação de regras ainda em desenvolvimento aparecem como **Em breve**. Confira o escopo solicitado antes de transformar uma anotação manual em regra automática.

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
