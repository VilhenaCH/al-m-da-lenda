# Traços e Pavor · Plano de implementação

> Para agentes, executar tarefa por tarefa com superpowers:executing-plans ou superpowers:subagent-driven-development. Os passos usam caixas de seleção.

**Objetivo** — Jogar o Playtest 01 com os dois caminhos de criação, usos por cena e anulações explicáveis.

**Arquitetura** — Estender a ficha por campos opcionais. Reutilizar o motor de lançamento e a publicação da cápsula, com funções puras para as mudanças de identidade.

**Tecnologias** — React, TypeScript, Vite e Vitest. [Desenho aprovado](../specs/2026-12-21-tracos-e-pavor-design.md).

## Restrições

Preservar dados antigos e permissões. Não entrar no Firebase. Grafite #0B0C0A, vermelho #FF3B30, IBM Plex Mono, bordas de 1 px, conferir 390 px e desktop. Manter o canal escolhido e a confirmação de perda por 4 segundos.

## Pontos de revisão

- Não invalidar personagens antigos com nomes repetidos.
- Trocar a criação sem descartar um quinto traço inadvertidamente.
- Não repetir o efeito do Pavor ao ajustar PA.
- Não vazar resultado cego por mudança na ficha.
- Não aplicar uma rerrolagem ao traço que ocupou o lugar de outro.

### 1 · Identidade e criação

Arquivos em src/regras/{identidade,ficha,catalogo}.ts, src/{Criar,EscolhaTracos}.tsx, src/identidade.css, src/main.tsx, tests/{identidade,regras}.test.ts e tests/criacao.test.tsx.

- [x] Escrever testes de catálogo, criação e perda. `expect(tracos).toHaveLength(19)`, `expect(traumas).toHaveLength(72)`, `expect(etapas(f)[3]).toBe(false)` antes do segundo aumento. Testar duplicatas antigas por índice, busca e confirmação da troca de caminho.
- [x] Rodar `npm test -- identidade criacao` e verificar a falha por ausência do catálogo.
- [x] Implementar `grau(f: Ficha, i: number): number`, `marcas(f: Ficha)`, `prontaIdentidade(f: Ficha): boolean`, `novaCena(f: Ficha): Partial<Ficha>` e `perder(f: Ficha, i: number, trauma?: string): Partial<Ficha>`. Arrays em paralelo aos nomes. Gravar dois aumentos, graus 1–3 e um trauma apenas no caminho de cinco.
- [x] Criar `EscolhaTracos({f, alterar}: Editor)`, busca e revisão. Ajustar dados dos testes de criação ao catálogo.
- [x] Rodar `npm test -- identidade criacao regras` até passar e registrar o conjunto no Git.

### 2 · Motor de Pavor e ativação

Arquivos em src/regras/{testes,jogada,historico}.ts e tests/pavor.test.ts.

- [x] Testar `expect(r.base).toBe(7)` para sequências 7 e 3 com Pavor 4, 10 com Pavor 3. Verificar d20, cancelamento de dupla, 1, PA sem novo sorteio, canal mestre, consumo, uso esgotado e repetição após troca de traço.
- [x] Rodar `npm test -- pavor` e conferir falhas antes do motor.
- [x] Estender `lancar`, `resolver`, `jogar` e `gastar` com valores efetivos separados dos brutos. Adicionar pedidos de traço, superação, perigo e resistência. Não somar o traço. Preservar dano bruto e o caso sem DT. Anotar Pavor e anulações no evento para leitura após reabrir.
- [x] Rodar `npm test -- pavor historico regras` até passar e registrar o motor no Git.

### 3 · Ficha e cápsula

Arquivos em src/{Mesa,Tracos,Bandeja,Rolagens,App,Painel}.tsx, src/identidade.css, tests/mesa.test.tsx e documentação.

- [x] Escrever testes de clique para usos, nova cena, perda, “Eu já sabia!”, superação, quarto trauma, leitura e segredo. Conferir `expect(patch.adv).toBe(0)` ao proteger com 2 PA e `expect(patch.pavor).toBe(6)` na primeira manifestação.
- [x] Rodar `npm test -- mesa` e confirmar falhas nas ações novas.
- [x] Passar `ctrl: Controle` ao painel de traços. Exibir ações obrigatórias e opcionais, separar risco e perigo, oferecer confirmação posterior na ficha e manter consultas em leitura. Identificar o dado no bowl e os cancelamentos nos detalhes. Atualizar as regras do app.
- [x] Verificar `npm test -- --no-file-parallelism`, `npm run build`, telas estreitas e desktop. Atualizar AGENTS.md, AUDITORIA.md, CHANGELOG.md e README.md. Registrar e conferir no GitHub.

Codex · OpenAI · 21/12/2026
