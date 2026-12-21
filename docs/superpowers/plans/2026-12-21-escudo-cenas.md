# Escudo e cenas · Plano de implementação

> Para agentes, usar superpowers:executing-plans. Marcar as etapas por tarefa.

**Objetivo** — Conduzir a campanha pelo escudo e simplificar o perfil vinculado.

**Arquitetura** — Uma cena opcional na campanha. A leitura combina ficha e cena sem escrever em massa. Usar transações com versão para o escudo e preservar a fila da ficha.

**Tecnologias** — React, TypeScript, Firestore, Vitest, GitHub Actions. [Desenho](../specs/2026-12-21-escudo-cenas-design.md).

## Restrições

Somente o mestre muda a cena. Edição de recursos segue a permissão atual. Preservar sigilo e fichas solo. Segurar por 4 segundos nas perdas. IBM Plex Mono, #0B0C0A, #FF3B30, 1 px. Testar 390 e 1366 px. Só o autor publica as regras.

## Pontos de revisão

- Ficha privada sem edição liberada e tentativa de gravação obsoleta.
- Troca de tipo mantendo saldo e alvos.
- Desligar e religar sem reaplicar o dado.
- Atualização durante uma confirmação longa.
- Abertura tardia de ficha e retorno a outra mesa.

### 1 · Cena e permissões

Arquivos em src/campanha.ts, src/regras/{cena,ficha}.ts, firestore.rules, tests/{firestore.mjs,cena.test.ts}.

- [x] Escrever testes de cena, escopo do Pavor e permissão. Conferir falhas com `npm test -- cena` e `npm run test:rules`. Exigir `assertFails` para mudança de cena pelo jogador, tipo inválido e recurso sem edição.
- [x] Implementar `CenaMesa` com numero, tipo e pavor (identificador de ativação). `emCena(f: Ficha, c?: Campanha): Ficha` conserva saldos da primeira cena, zera usos apenas na virada, filtra Pavor por campanha e ativação. Testar `expect(emCena(f,desligada).pavor).toBe(0)`.
- [x] Adicionar comandos transacionais de cena e recursos, conferir a cena e a revisão antes do ajuste, rodar os testes e registrar no GitHub.

### 2 · Escudo e ficha

Arquivos em src/{App,Painel,Mesa,Tracos,Inventario,Rolagens,EscudoCena}.tsx, src/{useRede,nuvem}.ts, src/cenas.css, src/main.tsx e tests/{mesa,escudo,escudoCena}.test.tsx.

- [x] Testar o perfil vinculado sem ações administrativas, consulta e perda, escudo, bloqueios, Pavor seletivo, troca de cena e inventário. Conferir as falhas com `npm test -- escudo mesa`.
- [x] Integrar a barra de cena e o gerenciamento individual às fichas no painel. Compartilhar catálogo e inventário com a ficha. Filtrar os botões por contexto e preservar a leitura. Atualizar a ficha efetiva de cada cena inclusive em rolagens e histórico.
- [x] Verificar o fluxo em navegador sem dados reais. Rodar `npm test -- --no-file-parallelism`, `npm run build` e o emulador. Atualizar README, auditoria, guia e changelog. Conferir o GitHub e fazer a revisão independente.

Codex · OpenAI
