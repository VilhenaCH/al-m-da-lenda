# Plano de implementação · Regras e acervo

> Para execução com Superpowers, usar executing-plans e verificar as tarefas abaixo.

**Objetivo** — Levar a revisão de 28/12 para o playtest sem interromper campanhas em andamento.

**Arquitetura** — Campos opcionais na ficha e funções de regra compartilhadas entre ficha, criação e escudo. Reutilizar a fila de jogadas e a navegação atual.

**Tecnologias** — React, TypeScript, Motion, Vitest, Firestore e Edge.

**Desenho** — [Regras e acervo](../specs/2026-12-28-regras-e-acervo-design.md)

## Restrições globais

Trabalhar na branch codex/regras-e-acervo no mesmo diretório Git. Preservar as alterações existentes, os canais, a edição autorizada e os dados antigos. Nenhum acesso ao Firebase real. A publicação das regras é do autor.

## Foco da revisão

- Rascunho em revisão ainda precisa escolher a Vantagem.
- Alternar a cena e voltar ao mesmo Interlúdio não libera outra escolha.
- Trocar Bolso de Emergência com bolsos lotados não perde objetos.
- Uma condição contextual não altera um teste sem relação com ela.
- Ajustar PA não repete o consumo ou a proteção contra quebra.

### Task 1 · Criação, Evolução e Interlúdio

- [x] Em tests/evolucao.test.ts, exigir 16 opções, uma escolha inicial, até seis espaços e permanência, limites da ficha antiga, corpo d12 e uma escolha por chave de cena. Exercitar a mudança de tipo e o rascunho. Executar npm test -- evolucao e conferir falha.
- [x] Implementar vantagens em src/regras/vantagens.ts e campos em src/regras/ficha.ts. Usar o seletor em src/Criar.tsx e src/Vantagens.tsx, junto de Toques finais e na aba Evolução de src/Mesa.tsx. Manter a trilha de Exposição separada.
- [x] Adicionar Interlúdio em src/campanha.ts e firestore.rules. Testar com tests/firestore.mjs no emulador, inclusive rejeição a jogador. Verificar criação e regressões do motor com npm test -- evolucao regras criacao. Registrar a etapa em Git.

### Task 2 · Acervo e recursos

- [x] Testar em tests/acervo.test.tsx categorias sem duplicatas, busca com acentos, kit de Medicina, dois itens distintos, capacidade, primeira e segunda quebras e PA. Executar npm test -- acervo antes e depois.
- [x] Em src/regras/inventario.ts e src/Inventario.tsx combinar catálogo por categoria com busca. Manter a identidade do item, calcular custo efetivo para usados, impedimento e carga. Usar o mesmo acervo no escudo. Integrar desgaste em src/regras/combate.ts e src/regras/jogada.ts. Testar a grade e registrar a etapa.

### Task 3 · Condições e ações

- [x] Em tests/condicoes.test.ts testar a maior DT entre efeitos simultâneos, sentido, cena, recuperação, PA, crítico e canais. Rodar npm test -- condicoes e verificar a ausência das regras.
- [x] Criar src/regras/condicoes.ts e src/Condicoes.tsx. Ligar efeitos a src/regras/testes.ts, src/regras/jogada.ts, src/Mesa.tsx, src/EscudoCena.tsx e src/Ataques.tsx. Expor condições, consulta de marcas e ações de jogo com efeitos sobre a própria ficha. Mostrar orientações e custos das intervenções com aliados.
- [x] Repetir npm test -- condicoes combate pavor e registrar a etapa.

### Task 4 · Verificação

- [x] Verificar troca de aba e estado com testes de interface, incluindo o escudo e a ficha solo. Conferir no Edge em 320, 390, 820 e 1366 px com dados simulados.
- [x] Executar npm test, npm run build, npm run test:rules no emulador e git diff --check. Conferir os resultados e revisar a entrega.
- [x] Atualizar README, AUDITORIA, CHANGELOG e AGENTS. Conferir a árvore enviada ao GitHub e o resultado das verificações antes de propor a publicação.

A revisão visual posterior tem um [plano separado](../../design/2026-12-28-insignias/). A confirmação de quatro segundos fica só para personagem pronto. As demais ações destrutivas pedem confirmação simples.

Codex · OpenAI
