# Além da Lenda · A ficha durante a sessão

29/12/2026 · Codex · OpenAI · [Versão do aplicativo examinada](https://github.com/VilhenaCH/al-m-da-lenda/tree/76d5fcbb549e9e6fb880e07c206d52ad66588dd5) · [Guia do projeto](../../../README.md)

## Onde testar as cinco etapas

| Etapa | Caminho e resultado | O que os testes passaram a exigir |
|---|---|---|
| [1 · Movimento](https://github.com/VilhenaCH/al-m-da-lenda/commit/c99e566ea61405b826a2e4cbbc98d4890bf82a81) | Campanhas → Iniciativa → carta. Abrir e fechar no mesmo lugar. Fundo e janela variam só a opacidade em 100 ms. Menu, abas e busca respondem na hora. Expansões duram 140 ms. | [Transições](../../../tests/transicoes.test.tsx) cobre montagem imediata, redução de movimento e cancelamento. O ensaio abaixo mede a janela e o fundo. |
| [2 · Dados da ficha](https://github.com/VilhenaCH/al-m-da-lenda/commit/a7ddec2ed1e70ef6e3ddcebbeba7e68200735103) | Sobreviventes → Criar. Sair sem escolher deixa a biblioteca intacta. Confirmar a Origem cria o rascunho. Continuar libera a próxima aba. O segundo toque desmarca o trauma na criação. Na ficha salva, remover exige confirmação. | [Fluxo](../../../tests/fluxo.test.tsx), [criação](../../../tests/criacao.test.tsx) e [identidade](../../../tests/identidade.test.ts) protegem a retomada e impedem duplicar um trauma ativo. [Gerenciar](../../../tests/escudoCena.test.tsx) aplica três cliques com a primeira gravação em espera. |
| [3 · Conta e campanha](https://github.com/VilhenaCH/al-m-da-lenda/commit/c8da949fdca0fea46ddd967e0454afc148e2f4ca) | Busca e grade/lista aparecem a partir de seis fichas. Ajustes reúne movimento, dados 3D, som e volume. No escudo, use Rolagens ao vivo → Rolar dado. A cada abertura ele começa em segredo. | [Sons](../../../tests/sons.test.tsx) verifica controles globais e preferências anteriores. [Escudo](../../../tests/escudo.test.tsx) cobre o dado livre, o público e reenvio sem sortear de novo. [Efeitos](../../../tests/efeitos.test.tsx) cobre as notas antigas e o acordo de Família. |
| [4 · Jogo](https://github.com/VilhenaCH/al-m-da-lenda/commit/5d956ec9b5155e7ec9810c5dea9b03cb8fceed39) | No Perfil, toque no poder da Origem. Em Itens, equipe e ataque sem sair da arma. Combate mostra as reações e manobras. Mais abre Histórico, Evolução ou Identidade. O mestre edita a sessão em Editar campanha e intervém em Ajustar turnos. | [Origens](../../../tests/ajustes.test.tsx) confere as 15 regras, com narrativa só na criação. [Mesa](../../../tests/mesa.test.tsx) cobre o ataque, a munição, o ganho real de PA e o sigilo. [Histórico](../../../tests/historico.test.tsx) preserva os detalhes sem códigos. [Emulador](../../../tests/firestore.mjs) confere edição e privacidade. |
| [5 · Leitura e acesso](https://github.com/VilhenaCH/al-m-da-lenda/commit/76d5fcbb549e9e6fb880e07c206d52ad66588dd5) | Confira os nomes e usos abaixo das insígnias, o público antes da rolagem e o dano na cápsula. Toque no título para recolher e mudar a posição. Abra Regras rápidas pelo avatar ou pelo livro no assunto da dúvida. | O teste de mudança de cena confere o aviso de custo descartado e a próxima jogada. O de Origem detecta repetição do título. Os canais preservam as mesmas permissões. |

## Como fica no celular

| Teste rápido | Arma equipada | Resultado |
|---|---|---|
| ![Público, DT e teste rápido](dupla320.png) | ![Pistola equipada, ataque e munição](arma320.png) | ![Resultado, ganho de PA, dano e rerrolagem](resultado320.png) |

| Ajustes | Acordo do mestre | Iniciativa do mestre |
|---|---|---|
| ![Movimento, dados e áudio](ajustes320.png) | ![Nota privada fixada](nota320.png) | ![Turno e reações no escudo](escudo320.png) |

**Família.** O mestre pode criar uma anotação por vínculo em Campanhas → Anotações, registrar o acordo e marcar Fixar no topo. Essa nota é privada. A mesa combina o gasto e mantém os PA individuais. O contador temporário foi retirado. Textos do antigo Caderno entram na mesma busca que as anotações. Criaturas continuam na iniciativa e fórmulas antigas permanecem armazenadas.

**Ficha já salva.** A leitura reúne traumas oficiais ativos repetidos e preserva os registros perdidos, as marcas personalizadas e o vínculo com os traumas superados. A próxima gravação normal persiste a correção. Não houve edição em massa no banco. Em um conflito de revisão, o escudo avisa e descarta os ajustes dependentes para evitar sobrepor a mudança de outro aparelho.

## Perfil e busca

[Perfil em 390 px](perfil390.png) · [Busca no computador em 1366 px](busca1366.png)

![A lista filtrada termina após a única habilidade encontrada](busca1366.png)

## Validação

- A compilação terminou e passaram 249 testes da aplicação em 23 arquivos. O emulador isolado passou nos 18 testes de permissões. A execução final da ferramenta encerrou com código zero. As regras do Firestore permanecem iguais.
- Foram verificadas 60 telas e estados no Opera GX com larguras de 320, 390, 820 e 1366 px. As janelas não tiveram excesso horizontal e o controle Fixar no topo manteve a caixa de 20 px em uma linha de toque de 44 px.
- No ensaio da carta, foram abertas sete abas extras com conteúdo simulado e aplicada limitação de CPU de 4×. Em 390 e 1366 px, nos modos completo e reduzido, o botão de origem variou 0 px nos eixos horizontal e vertical. Não houve escala, deslocamento do diálogo nem retorno da opacidade do fundo nos quadros observados. Enter abriu a carta e Escape devolveu o foco ao botão nos quatro cenários.
- Os ensaios usaram dados fictícios e o navegador instalado em sessão isolada. As larguras de celular simulam telas estreitas. Não houve teste em telefone físico, com leitor de tela real ou com conta Google de produção.

**Codex · OpenAI**
