# Além da Lenda · Revisão de design

[Relatório visual em PDF](revisao.pdf) · [Relatório interativo em HTML](revisao.html) · [Versão examinada](https://github.com/VilhenaCH/al-m-da-lenda/tree/f863d3f29d6f24c8cb25955d3dd70dad86e7090b)

[Ver a implementação, as capturas e as medições posteriores](validacao.md)

**Minha recomendação é manter a direção de arte e melhorar a precisão das ações.** No modo rápido, eu testaria uma faixa de 48 px com público, DT e modo. Na preparação normal, manteria a abertura sob a habilidade. O cabeçalho do personagem continua exclusivo do Perfil no celular. As páginas 4 e 5 comparam as opções.

Para ver o relatório com movimento, baixe o HTML e abra no navegador. A página 7 permite comparar a abertura imediata com a expansão suave. A demonstração funciona sem conta e não grava dados.

## O que investigar primeiro

| Onde | Evidência no ensaio | Critério de aceitação |
| --- | --- | --- |
| [Habilidades](../../../src/Mesa.tsx) | A área do seletor de Amparo avança 6 px sobre a linha seguinte. | O primeiro toque da linha seguinte sempre pertence à habilidade certa. |
| [Rolagem rápida](../../../src/Mesa.tsx) | A área passa de 1.160 para 1.298 px sem alturas intermediárias a 390 px. | Abrir e recolher sem deslocamento instantâneo, com movimento ligado. |
| [Escudo](../../../src/EscudoCena.tsx) | Gerenciar passa de 44 para 679 px no caso testado. O [efeito atual](../../../src/hud.css) altera posição e opacidade. | Animar também o espaço ocupado e manter a ficha selecionada em vista. |
| [Cápsula](../../../src/Rolagens.tsx) | Em 320 px, Mobilidade quebra no meio da palavra. | Título e público legíveis, bandeja presente e controles acessíveis. |
| [Tablet](../../../src/layout.css) | A 820 × 844, as ferramentas iniciam em y = 1.260 na ficha examinada. | Acesso a combate, itens e histórico antes de percorrer a origem. |
| [Combate](../../../src/Ataques.tsx) | O controle de munição aparece antes do ataque que já a inclui. | Distinguir o consumo automático da jogada avulsa antes do toque. |

## Como reproduzir

1. Use uma ficha de campanha fictícia com origem Nerdola, cinco traços, um trauma e Pavor d6 ativo. Abra Habilidades em 390 × 844. Mantenha a lista sem filtro e o movimento completo.
2. Compare a borda inferior do seletor de Amparo com o início de Condução. Na grade de duas colunas, compare com Crime. Consulte o alvo sob o ponteiro ao longo da faixa de sobreposição.
3. Alterne Rolagem rápida e observe a altura do painel em cada quadro durante 450 ms. No escudo, repita para Gerenciar. Confira também o estado final no modo reduzido.
4. Role Mobilidade em 320 × 640 e verifique a cápsula. Em 820 × 844, retorne à ficha no topo e localize as abas de ferramentas. As alturas dependem da ficha, das fontes e da largura.

As capturas mostram ensaios no Edge com dados simulados. As observações são específicas dessas condições. As propostas ainda precisam de comparação com pessoas jogando em aparelhos físicos. O relatório não altera o aplicativo, a publicação ou o Firebase.

As referências e seus limites estão nas páginas 15 e 17. Os desenhos usam símbolos do próprio projeto. A fonte IBM Plex Mono segue a [SIL Open Font License](OFL.txt).

**Codex · OpenAI · 23/12/2026**
