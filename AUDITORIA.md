# Além da Lenda · Auditoria técnica e mapa do projeto

[Início](README.md) · [Changelog](CHANGELOG.md) · [Guia para agentes](AGENTS.md) · [Site publicado](https://vilhenach.github.io/al-m-da-lenda/)

## Segunda passada · 29/12/2026 · Codex · OpenAI

[Relatório, medições, revisão independente e transição](docs/design/2026-12-29-segunda-passada/README.md). Para esta versão, esta seção prevalece sobre o histórico anterior.

| Área | Implementação | O que preservar |
|---|---|---|
| Ficha e escudo | [Estilos](src/tela.css), [Mesa](src/Mesa.tsx), [Painel](src/Painel.tsx) | Colunas com rolagem interna, navegação móvel fixa, cinco atributos no cabeçalho ou Perfil e nomes acessíveis ao toque. |
| Regras de jogo | [Escudo](src/EscudoCena.tsx), [Cena](src/regras/cena.ts), [Trauma](src/CorrigirTrauma.tsx), [Conteúdo](src/regras/conteudo.ts) | Número exibido não altera a chave mecânica. Fila compartilhada por cartão e painel. Comparação de mapas preserva a ordem das listas. Correção de trauma reindexa superações. |
| Nota direta | [Interface](src/NotaFicha.tsx), [Transações](src/notasFicha.ts), [Entrada](src/nuvem.ts), [Permissões](firestore.rules) | Não reintroduzir texto na ficha compartilhada. A leitura de terceiros filtra o campo legado vazio. A migração só ocorre ao carregar a conta do dono. O comprovante nunca armazena texto. |

## Polimento da ficha e do escudo · 29/12/2026 · Codex · OpenAI

O [roteiro atual](docs/design/2026-12-29-polimento/README.md) registra as cinco decisões, os commits, as capturas e os limites do ensaio. Em caso de divergência, esta seção substitui as orientações de interface das entregas anteriores.

| Área | Onde conferir | Comportamento atual |
|---|---|---|
| Criação | [App](src/App.tsx), [Criar](src/Criar.tsx), [identidade](src/regras/identidade.ts) | Rascunho só após escolha, etapas futuras bloqueadas e reconciliação de traumas ativos do catálogo. |
| Consulta e movimento | [Regras](src/Regras.tsx), [Origem](src/Origem.tsx), [Movimento](src/Movimento.tsx), [janelas](src/ui.tsx) | Consulta por assunto, narrativa reservada à criação, janelas com opacidade sincronizada e expansões curtas. |
| Jogada | [Inventário](src/Inventario.tsx), [Ataques](src/Ataques.tsx), [Rolagens](src/Rolagens.tsx), [histórico](src/EntradaHistorico.tsx) | Arma equipada reutiliza o ataque da ficha. A cápsula diferencia ganho de PA e jogada cega. Identificadores continuam internos. |
| Mestre | [Painel](src/Painel.tsx), [Gerenciar](src/EscudoCena.tsx), [campanha](src/campanha.ts), [Notas](src/Notas.tsx), [dado livre](src/DadosMestre.tsx) | Fila por ficha e cena, sessão no editor, nota privada de Família e rolagem livre com reenvio. A etiqueta aproveita o campo `pasta`. Não há reserva automática. |

Validação da [revisão do aplicativo](https://github.com/VilhenaCH/al-m-da-lenda/tree/76d5fcbb549e9e6fb880e07c206d52ad66588dd5) com 249 testes da aplicação e 18 do emulador. Nenhuma nova permissão de leitura ou escrita. A publicação do site continua pelo fluxo da main.

## Cartas e iniciativa livre · 29/12/2026 · Codex · OpenAI

- [Carta](src/CartaAmeaca.tsx) e [motor de ameaças](src/regras/ameaca.ts). Cada carta fica em `mesas/{id}/registros` como um registro privado do tipo Criatura. O campo registro na própria carta mantém as últimas 300 decisões de poderes, filtradas pela cena. O Caderno antigo permanece separado. As rolagens de ameaça vão para o histórico secreto do mestre.
- [Iniciativa](src/Iniciativa.tsx), [campo](src/CampoLivre.tsx) e [transições permitidas](src/regras/iniciativa.ts). A tela de campanha aberta pelo mestre propaga estado e condições. O retrato do sobrevivente vem da ficha acessível a cada cliente. Sem acesso ou sem foto, a peça usa uma silhueta. O nome do participante e os estados entram no campo compartilhado quando o mestre o inclui.
- [Rede](src/campanha.ts) e [regras](firestore.rules). O documento `mesas/{id}/iniciativa/atual` carrega a cena, revisão, atores, turno e reações. Só o mestre configura ou revela. O jogador pode gastar a própria reação e passar o próprio turno. A revisão evita escolha duplicada. A passagem de cena limpa o documento. Mudanças no tipo e no número da sessão preservam a ordem. As regras de leitura de fichas continuam iguais.
- [Validação](docs/design/2026-12-29-ameacas/#implementação) com o [motor de cartas](tests/ameaca.test.ts), a [ordem livre](tests/iniciativa.test.ts) e o [emulador](tests/firestore.mjs). A publicação de regras continua a cargo do autor.

## Efeitos e coordenação · 29/12/2026 · Codex · OpenAI

- [Desenhos e cálculo interativo](src/MarcaCondicao.tsx) usam a mesma lista de modificadores que [o motor](src/regras/condicoes.ts). A interface exibe todos os efeitos relevantes e o teste usa somente o maior.
- [Insígnias](src/Insignia.tsx), [movimento](src/efeitos.css) e [estados](src/regras/vantagens.ts) separam marca manual e disponibilidade calculada. A cápsula filtra jogadas cegas antes de exibir o efeito. Uma ficha consultada por outro jogador omite o Pavor ao calcular a insígnia.
- [Coordenação](src/Coordenar.tsx) mantém os saldos na memória da sessão, separados por campanha e conjunto de fichas. Não transmite nomes de aliados, consentimentos ou saldos. O administrador continua responsável pelo Firebase. Esta etapa não altera as regras nem as permissões.
- [Capturas e limites](docs/design/2026-12-29-efeitos/) · [Testes novos](tests/efeitos.test.tsx). Compilação concluída, 234 testes aprovados. Edge com dados simulados em 320, 390, 820 e 1366 px. Sem login ou verificação de contas reais.

## Regras, acervo e confirmações · 28/12/2026 · Codex · OpenAI

[Desenho das regras](docs/superpowers/specs/2026-12-28-regras-e-acervo-design.md) · [Plano técnico](docs/superpowers/plans/2026-12-28-regras-e-acervo.md) · [Capturas da interface e direção visual](docs/design/2026-12-28-insignias/)

| Área | Onde conferir | Comportamento |
|---|---|---|
| Insígnias | [Componente](src/Insignia.tsx), [35 desenhos](src/arteInsignias.ts), [testes](tests/insignias.test.tsx) | Vantagens em losangos, traços com grau e usos. O detalhe contém a regra. Marcas manuais de estado admitem prazo e não executam efeitos em aliados. |
| Movimento | [Estigma](src/Estigma.tsx), [rolagens](src/Rolagens.tsx), [estilos](src/insignias.css) | Seis ramos e efeitos ASCII com preferência de movimento. Sem espera para disparar o comando. |
| Escudo | [Painel](src/EscudoCena.tsx), [testes](tests/escudoCena.test.tsx) | O mestre respeita a edição liberada. A transação confere cena, sessão e revisão. O painel mantém uma intervenção para desfazer. Conflitos no mesmo saldo exigem confirmação. Listas alteradas novamente exigem acerto manual. |
| Criação e evolução | [Vantagens](src/Vantagens.tsx), [efeitos](src/regras/vantagens.ts), [testes](tests/evolucao.test.ts) | Uma escolha inicial, seis espaços separados de Exposição, uma adição ou troca por Interlúdio. Fichas antigas mantêm vagas a identificar. |
| Cena | [Campanha](src/campanha.ts), [nuvem](src/nuvem.ts), [regras](firestore.rules) | Ao gravar escolhas, confirmar número e tipo no servidor. Uma chave por campanha e outra solo preservam o limite ao mudar de vínculo. O autor publica a inclusão de Interlúdio nas regras. |
| Inventário | [Catálogo](src/regras/inventario.ts), [interface](src/Inventario.tsx), [testes](tests/acervo.test.tsx) | Busca e oito filtros no jogador e no escudo. Custo efetivo dos bolsos, uso dos kits e desgaste de armas. |
| Condições | [Catálogo e efeitos](src/regras/condicoes.ts), [ações](src/Condicoes.tsx), [testes](tests/condicoes.test.ts) | Pavor e traumas derivam da ficha. A maior penalidade válida entra uma vez por teste. Ao curar, a fila encerra os efeitos da queda e preserva o cansaço. |
| Exclusões | [Personagem](src/Personagem.tsx), [confirmação](src/ConfirmarAcao.tsx), [teste](tests/fluxo.test.tsx) | Quatro segundos apenas para personagem pronto. Nas outras remoções, a segunda ação é confirmar ou cancelar. Uma alteração do alvo cancela o aviso pendente. |

**Verificação.** A suíte passou nos 224 testes e o build foi concluído. O emulador do Firestore passou nos 17 testes. No Edge com dados simulados, criação de item, escolha em Interlúdio e aplicação de condição foram verificadas em 320, 390, 820 e 1366 px. O fluxo de cancelar e confirmar a remoção da Lanterna foi verificado em 320, 390 e 1366 px. A conta do autor e os dados reais permaneceram fora do teste.

**Limites do playtest.** A mesa coordena Família, efeitos em aliados, consequências, duração narrativa e comparação dos testes opostos com seus PA. Doente arredonda a recuperação fracionária para baixo. A acumulação de Treino Pesado com Marombeiro e a permanência dependem de escolha explícita. O mestre pode exceder o máximo normal de PV com confirmação até o teto de 32 aceito pelas regras. Inconsciência manual permanece até o encerramento explícito. O painel e a ficha foram exercitados em quatro larguras no Edge com dados simulados. A leitura dos símbolos por jogadores em aparelhos físicos ainda precisa de playtest.

## Regras de rolagem · 28/12/2026 · Codex · OpenAI

O [motor de testes](src/regras/testes.ts) separa a explosão do atributo da face simples de habilidade. Queridinha mantém a explosão dos dois dados nos testes sociais. O crítico compara as faces iniciais depois de validar quais dados entram no resultado pelo Pavor. A [leitura do histórico](src/regras/historico.ts) reconhece os rótulos Crítico e Dupla explosão e conserva o resultado registrado.

## Histórico e resposta da ficha · 28/12/2026 · Codex · OpenAI

[Histórico](src/Mesa.tsx) e [estilos](src/historico.css) limitam a montagem a cinco entradas e a altura dos detalhes. A chave da primeira entrada mantém a posição ao consultar páginas anteriores. A campanha usa o mesmo componente.

[App](src/App.tsx) e [fila](src/fila.ts) preservam cada evento de campanha em uma operação separada com a ficha de antes e depois. As edições manuais consecutivas podem ser agrupadas. Se a transação indicar mudança de cena ou de Pavor, as ações que dependiam da tentativa invalidada seguem para o histórico sem efeito. A prévia na ficha fica apenas na memória do autor até o canal receber o evento e exclui o canal reservado ao mestre. O descarte de duplicatas usa autor e identificador. A transação de [nuvem](src/nuvem.ts) continua verificando a revisão.

[Rolagens](src/Rolagens.tsx) mantém os comandos independentes da resposta da nuvem. O término da animação vale para a jogada que a iniciou. [Dados do mestre](src/DadosMestre.tsx) envia as jogadas livres separadamente e permite repetir o envio com os mesmos eventos enquanto a aba estiver aberta.

No ensaio com 45 eventos, abrir as anteriores a 390 px deixou a página com 844 px de altura. Antes, ela crescia para 3.613 px. A 1.366 px, a página permaneceu com 1.456 px em vez de crescer para 3.806 px. Em 320, 390, 820 e 1.366 px, a gravação suspensa permitiu três tentativas consecutivas em ordem. O ensaio usou o Edge e dados simulados, sem acesso ao Firebase. Não há fila persistente fora da sessão ou mudanças nas regras de acesso.

## Interface de jogo · 23/12/2026 · Codex · OpenAI

[Relatório e critérios](docs/design/2026-12-23/README.md) · [Resultado das medições](docs/design/2026-12-23/validacao.md) · [Plano executado](docs/superpowers/plans/2026-12-23-interface-de-jogo.md)

- [Mesa](src/Mesa.tsx), [Movimento](src/Movimento.tsx), [jogo.css](src/jogo.css) e [layout.css](src/layout.css) controlam a faixa rápida, o preparo normal, os pontos e as colunas. A [cápsula](src/Rolagens.tsx) explica o Pavor a partir dos valores já sorteados. O texto gravado continua compatível com o histórico.
- [Inventário](src/Inventario.tsx) seleciona a arma e [Combate](src/Ataques.tsx) separa o disparo do consumo avulso. O atalho só muda a aba e o foco.
- [Sobreviventes](src/App.tsx), [Personagem](src/Personagem.tsx), [Criação](src/Criar.tsx), [Cartões](src/CartaoCampanha.tsx), [Campanhas](src/Painel.tsx) e [Escudo](src/EscudoCena.tsx) concentram os menus e o contexto de cena. O mestre conta os alvos depois de aplicar a cena atual a cada ficha recebida.
- Sem dependências novas, migração de dados ou mudanças no Firestore. A compilação ainda avisa sobre o tamanho do pacote principal. A avaliação física de latência e instalação continua pendente.

## Movimento da cápsula · 23/12/2026 · Codex · OpenAI

[Rolagens](src/Rolagens.tsx) mede o conteúdo interno com ResizeObserver. [Os estilos da ficha](src/jogo.css) usam a mesma altura de destino para a janela e o espaço reservado na página. O placar ocupa o lugar da mensagem de gravação. O registro continua independente da animação. Troca de ficha, acesso, contexto de cena ou cancelamento limpa a cápsula sem manter o resultado em transição.

[Movimento](src/Movimento.tsx) compartilha a expansão da preparação de testes com os detalhes do [histórico](src/EntradaHistorico.tsx) e o grupo de rolagens anteriores em [Mesa](src/Mesa.tsx). [Testes da ficha](tests/mesa.test.tsx) cobrem medição, descarte e registro único.

## Origem e Perfil · 23/12/2026 · Codex · OpenAI

[Mesa](src/Mesa.tsx) usa o mesmo limite de 800 px da navegação móvel. Em telas até esse limite, somente Perfil monta o cabeçalho e a coluna do personagem. A entrada em Habilidades usa a transição da aba, pois o retrato só aparece no Perfil. Em telas maiores a coluna permanece ao trocar de recurso.

[Origem](src/Origem.tsx) compartilha a regra completa do catálogo entre a ficha e a [criação](src/Criar.tsx). Só a criação apresenta o resumo e a narrativa. Os treinos da ficha vêm de `fixos` e `treino`. Os testes de [origens](tests/ajustes.test.tsx) e [navegação](tests/mesa.test.tsx) cobrem a separação. Nenhuma alteração de dados ou permissões.

## Revisão do QA de 22/12 · 23/12/2026 · Codex · OpenAI

O [relatório com os 16 pontos, alterações por arquivo e matriz de teste](docs/qa-2026-12-22.md) atualiza a seção anterior. A abertura passou para Web Animations. GSAP atende aos eventos do jogo e Motion continua nas interações. A revisão preserva o esquema de dados e as regras do Firestore.

## Motion e GSAP · 22/12/2026 · Codex · OpenAI

A integração parte da [versão nativa com a DT alinhada](https://github.com/VilhenaCH/al-m-da-lenda/commit/2279526c021df261ecc750bf023d77bf395aa1fc). A seção de movimento nativo abaixo registra a etapa anterior.

| Arquivos | Alterações e teste manual |
|---|---|
| [package.json](package.json) e [package-lock.json](package-lock.json) | Motion 15.0.3 e GSAP 3.15.1. O pacote Motion inclui Framer Motion. Use `npm ci` e `npm run build` para conferir as versões travadas. |
| [Cinematica.tsx](src/Cinematica.tsx) | GSAP sob demanda com limpeza na saída. Confira sol, corvo e título no login. O botão responde durante a sequência. Se o módulo atrasar mais de 180 ms, o conteúdo aparece sem aguardar a animação. |
| [Movimento.tsx](src/Movimento.tsx) e [Menu.tsx](src/Menu.tsx) | Motion controla entrada, saída e posição. Use Escape e reabra o menu imediatamente. Durante a saída, as ações ficam inativas e fora da navegação por teclado. |
| [App.tsx](src/App.tsx), [CartaoCampanha.tsx](src/CartaoCampanha.tsx) e [Transicoes.tsx](src/Transicoes.tsx) | Filtre campanhas e personagens, mude a visualização e abra uma ficha com foto. Confira a volta do retrato, a preservação do foco e o cancelamento ao rolar. |
| [Mesa.tsx](src/Mesa.tsx) e [Painel.tsx](src/Painel.tsx) | Alterne abas, abra Luta, feche e reabra a gaveta. Troque o tipo da cena para Combate e avance. Atribua Pavor a um alvo. Habilitar a mecânica por si só não deve dar sinal aos jogadores. |
| [PerfilCena.tsx](src/PerfilCena.tsx), [Tracos.tsx](src/Tracos.tsx) e [Etiqueta.tsx](src/Etiqueta.tsx) | Compare a ficha solo com a vinculada. Altere usos e confira a saída da etiqueta após confirmar a perda em uma ficha de teste. |
| [Inventario.tsx](src/Inventario.tsx) | Equipe um facão guardado. A posição acompanha o item por ficha, índice e nome. Nenhum identificador novo é salvo. |
| [EntradaHistorico.tsx](src/EntradaHistorico.tsx) e [Rolagens.tsx](src/Rolagens.tsx) | Confira o reposicionamento das cinco entradas mais recentes. Recolha a cápsula, fixe no alto e reabra. O Canvas permanece montado. Verifique que a rolagem para o mestre oculta faces, resultado e efeito de crítico do jogador. |
| [hud.css](src/hud.css), [jogo.css](src/jogo.css), [leitura.css](src/leitura.css) e [transicoes.css](src/transicoes.css) | Retirada de transições concorrentes. Confira o recorte do título, a gaveta fechada e a troca entre lista e grade sem rolagem horizontal. |
| [movimento.test.tsx](tests/movimento.test.tsx) | Sete testes novos de gatilhos de cena, foco, recolhimento, modo reduzido, atraso de rede e restauração de sessão. |
| [README.md](README.md), [AGENTS.md](AGENTS.md), [CHANGELOG.md](CHANGELOG.md) e esta auditoria | Uso, critérios de manutenção e histórico da integração. |

No build Vite, o JS e o CSS principais passaram de 336,12 para 384,76 kB com gzip. Os arquivos separados de layout e medição somam 13,28 kB e o de GSAP tem 27,70 kB. O pacote de arraste gerado por Motion tem 5,40 kB e a interface não usa gestos de arraste. O Vite ainda avisa sobre o tamanho do JS principal. Esses números medem arquivos comprimidos, sem fontes ou áudio.

A conferência com dados fictícios no Edge cobriu 320, 390, 820, 1024 e 1366 px. Em 820 px, a preferência do sistema reduziu o movimento. A validação de desempenho em aparelho físico segue pendente. Esta mudança preserva os documentos, as regras do Firestore e a PWA.

## Alinhamento da DT · 22/12/2026 · Codex · OpenAI

[Preparar](src/Mesa.tsx) compartilha a mesma grade entre os modos normal e rápido. [leitura.css](src/leitura.css) alinha as quatro colunas e separa o valor do rótulo em duas linhas. [Teste de mesa](tests/mesa.test.tsx) confere a troca entre níveis e o valor manual. No celular, abra Luta, escolha Difícil, digite 123 no bloco âmbar e volte a Fácil. Repita com Rolagem rápida antes de tocar em uma habilidade.

## Movimento nativo · 22/12/2026 · Codex · OpenAI

| Arquivos | O que conferir |
|---|---|
| [Transicoes.tsx](src/Transicoes.tsx), [transicoes.css](src/transicoes.css), [main.tsx](src/main.tsx) | Indicadores medidos por ResizeObserver, revelação da grade com IntersectionObserver, retrato por FLIP, contagem de participantes e realce por mudança. Verifique a limpeza ao trocar de tela durante um efeito. |
| [App.tsx](src/App.tsx) | No login, confira as duas linhas e o botão acessível. Abra e volte de uma ficha com foto. Repita sem foto, filtrando e em lista. |
| [Painel.tsx](src/Painel.tsx), [Criar.tsx](src/Criar.tsx) | Abra uma campanha com vários participantes, alterne abas e percorra as etapas de criação. A contagem é visual e guarda espaço para o valor final. |
| [Mesa.tsx](src/Mesa.tsx), [EntradaHistorico.tsx](src/EntradaHistorico.tsx) | Abra, recolha e reabra uma habilidade, alterne os recursos e role. O destaque deve acompanhar a entrada mais recente e respeitar o canal. |
| [Etiqueta.tsx](src/Etiqueta.tsx), [Tracos.tsx](src/Tracos.tsx), [PerfilCena.tsx](src/PerfilCena.tsx) | Altere um uso e confira o destaque do traço individual. |
| [Ajustes.tsx](src/Ajustes.tsx), [Segurar.tsx](src/Segurar.tsx) | Teste o modo reduzido e interrompa uma exclusão antes de quatro segundos. O texto volta ao início. |
| [cenas.css](src/cenas.css), [hud.css](src/hud.css), [jogo.css](src/jogo.css), [leitura.css](src/leitura.css) | Confira que menus, cápsula, histórico, saldos e gaveta usam os efeitos previstos para a preferência atual, sem duas entradas concorrentes. |
| [transicoes.test.tsx](tests/transicoes.test.tsx), [mesa.test.tsx](tests/mesa.test.tsx) | Exercitam cancelamento de observadores, contagem, redução de movimento, saldo e tempo de confirmação. |

A solução usa APIs do navegador. O ensaio isolado de tamanho com Vite comparou importações mínimas e combinações de pacotes. A medição é de transferência com gzip e não representa uma medição de FPS. Não houve alteração em persistência, Firebase ou dependências.

## HUD, sessão e instalação · 22/12/2026 · Codex · OpenAI

- [Ícones](src/Icones.tsx) substitui a dependência Lucide por matrizes SVG próprias para controles, origens, habilidades, atributos, inventário e dados. [Poliedros](src/poliedros.ts) desenha os numerais nas faces 3D. [Pontos](src/Pontos.tsx) cria as animações SVG apenas para PA ativos com movimento ligado. [Etiqueta](src/Etiqueta.tsx) usa o saldo da ficha. [HUD](src/hud.css), [Menu](src/Menu.tsx) e [Janela](src/ui.tsx) controlam as transições.
- [Escudo](src/EscudoCena.tsx) inicia uma [transação](src/campanha.ts) que confere o número anterior e atualiza apenas `mesas/{id}.sessao`. O campo é opcional. Campanhas antigas exibem 1. Os membros acompanham pela consulta existente. **O autor publica [firestore.rules](firestore.rules) antes de salvar uma sessão.** A mudança não exige migração.
- [Manifesto](public/manifest.webmanifest) e [worker](public/sw.js) usam o diretório do Pages. [Instalar](src/Instalar.tsx) oferece o convite ou instruções do navegador. O worker só trata falhas na navegação para a entrada, sem armazenar dados da mesa.
- [HUD](tests/hud.test.tsx) verifica as matrizes. [Escudo](tests/escudoCena.test.tsx) testa a edição da sessão. [Emulador](tests/firestore.mjs) cobre autorização, intervalo, concorrência e independência da cena.

## Organização da interface · 22/12/2026 · Codex · OpenAI

- [App](src/App.tsx) controla a entrada, a biblioteca e a volta ao sobrevivente selecionado. [Busca](src/Busca.tsx) atende à biblioteca e às habilidades. [Janela](src/ui.tsx) devolve o foco ao fechar. Busca e modo de exibição ficam na sessão da interface.
- [Mesa](src/Mesa.tsx) organiza atributos, marcadores, habilidades, recursos e atalhos móveis. [Painel](src/Painel.tsx) organiza os comandos do mestre e a consulta de traços por personagem. [Layout](src/layout.css) reúne a composição das telas e os ajustes de largura.
- [Fluxo](tests/fluxo.test.tsx) testa o retorno e a limpeza da busca. [Mesa](tests/mesa.test.tsx) testa a busca e a troca entre habilidades, combate e itens. As verificações visuais no Edge usaram dados fictícios. Esta revisão preserva o formato das fichas, as regras de jogo e as permissões do Firestore.

## Escudo e cenas · 21/12/2026 · Codex · OpenAI

[Desenho aprovado](docs/superpowers/specs/2026-12-21-escudo-cenas-design.md) · [Plano](docs/superpowers/plans/2026-12-21-escudo-cenas.md) · [Permissões](firestore.rules) · [Motor](src/regras/cena.ts) · [Painel](src/EscudoCena.tsx) · [Perfil vinculado](src/PerfilCena.tsx)

A campanha tem uma cena opcional com número, tipo e identificador da ativação do Pavor. [Campanha](src/campanha.ts) confere a cena na transação e verifica revisão, vínculo e permissão antes de ajustar recursos. [Mesa](src/Mesa.tsx) e [Painel](src/Painel.tsx) calculam o estado pelo par campanha e número da cena. Fichas antigas mantêm o saldo inicial. O avanço dispensa escritas em lote. Um dado antigo perde efeito se o identificador mudar. A cápsula fecha sem apagar o evento. As ações exclusivas do mestre ficam no escudo. O proprietário conserva a permissão de salvar sua ficha.

Para validar, consulte [cenas](tests/cena.test.ts), [interface](tests/escudoCena.test.tsx), [modo solo](tests/mesa.test.tsx) e [emulador](tests/firestore.mjs). Conferência visual no Edge com dados fictícios em 390 e 1366 px. O autor publica as regras. A validação no emulador não confirma a versão ativa no Firebase.

A revisão independente identificou saldo residual na troca de campanha, consumo após uma virada no servidor e classificação incorreta de kits personalizados. As correções centralizam a troca em `novoVinculo`, conferem a cena na transação de [gravação](src/nuvem.ts) e identificam o kit pelo catálogo. A tentativa atrasada aparece no canal original como **Sem efeito**, sem aplicar custos ou ganhos. O editor de itens fecha quando outra pessoa muda a grade. A suíte passou com 137 testes da aplicação e 16 no emulador.

## Traços e Pavor · 21/12/2026 · Codex

O [desenho](docs/superpowers/specs/2026-12-21-tracos-e-pavor-design.md) registra a versão consolidada do Playtest 01 e as leituras provisórias. O [catálogo e as funções de identidade](src/regras/identidade.ts) preservam os nomes em `tracos`, `perdidos`, `marcas` e o campo antigo `traumas`. Graus e usos acompanham o índice na lista ativa. Ao perder um traço, remova a mesma posição nos três vetores. Não faça migração em lote. [Criação](src/EscolhaTracos.tsx) e [perfil](src/Tracos.tsx) compartilham busca, texto e distribuição. O painel do mestre exibe saldo, Pavor e superação.

[Testes](src/regras/testes.ts) separa totais brutos de valores válidos. [Jogada](src/regras/jogada.ts) preserva faces e consumos ao ajustar PA. A bandeja identifica o Pavor separadamente do uso. Os marcadores de cena e consequência impedem ajustes retroativos. Em canal mestre o estado decorrente da face é manual para preservar o sigilo. Sem mudança de permissões. A progressão depende de decisão do mestre, registrada por quem já pode editar. Consulte [testes de Pavor](tests/pavor.test.ts), [identidade](tests/identidade.test.ts) e [mesa](tests/mesa.test.tsx).

Na revisão independente, os rascunhos anteriores ao catálogo passaram a aceitar nomes repetidos. A identidade mantém o grau por posição. [Segurar](src/Segurar.tsx) cancela a perda e a remoção da seleção extra ao receber outra versão da ficha. Em ataques cegos, o desgaste corpo a corpo é manual. Em reparos cegos o kit é cobrado e a proteção recebe uma pendência em `reparosPendentes` qualquer que seja o resultado. A confirmação em [Combate](src/Ataques.tsx) consome só a pendência. O fluxo [Testar fichas](.github/workflows/testes.yml) verifica as branches codex no GitHub sem publicar o site.

## Histórico de rolagens · 21/12/2026 · Codex

[Histórico](src/Mesa.tsx) organiza as cinco jogadas recentes e até quarenta anteriores na ficha e na campanha. Cada [entrada](src/EntradaHistorico.tsx) mantém sua própria expansão ao receber novas jogadas. O [leitor de registros](src/regras/historico.ts) separa dados, ajustes e efeitos para exibição. Ele preserva o resultado registrado, inclusive em sucessos automáticos. Formatos desconhecidos mantêm o texto original nos detalhes. Ao alterar o formato das rolagens, confira os [testes do histórico](tests/historico.test.tsx) e a leitura de versões anteriores. Sem migração do Firestore.

## Fichas do mestre · 18/12/2026 · Codex

Em [Painel](src/Painel.tsx), o mestre abre [Minhas fichas](src/VincularFichas.tsx) pela aba Fichas da campanha atual. [App](src/App.tsx) confere de novo o mestre, a campanha ativa e as fichas próprias finalizadas sem vínculo ou gravação pendente. Cada ficha usa a fila de salvamento existente com edição do dono e acesso privado por padrão. A seleção em lote gera uma transação por ficha. O histórico solo continua com o dono, conforme [nuvem](src/nuvem.ts). A transferência de outra mesa permanece disponível em Acesso. [Testes de fluxo](tests/fluxo.test.tsx) cobrem seleção múltipla, busca por nome sem acento, permissões, duplicatas e retorno à campanha.

## Publicações concorrentes · 18/12/2026 · Codex

Para [aef3654](https://github.com/VilhenaCH/al-m-da-lenda/commit/aef3654f08e3159ffd85432060ff325395442e95), o [Pages por branch](https://github.com/VilhenaCH/al-m-da-lenda/actions/runs/50339693900) publicou o arquivo de desenvolvimento após o [fluxo compilado](https://github.com/VilhenaCH/al-m-da-lenda/actions/runs/50339696605). O [workflow](.github/workflows/pages.yml) consulta as execuções do próprio commit e aguarda a publicação da branch antes de entregar `dist/`. Para eliminar a janela entre os dois deploys, use apenas **GitHub Actions** em **Settings → Pages → Build and deployment → Source**. Verifique a página pública e os dois arquivos com hash em `assets/` após cada publicação.

## Ficha e combate · 18/12/2026 · Codex

Esta seção atualiza o mapa das versões anteriores. A base desta entrega foi [001ff4f](https://github.com/VilhenaCH/al-m-da-lenda/commit/001ff4fe77f4a3c8f19b583f363eacaa8e323f4d).

| Onde procurar | O que conferir |
| --- | --- |
| [Mesa](src/Mesa.tsx), [Rolagens](src/Rolagens.tsx) e [estilos](src/jogo.css) | Gaveta, atributo temporário por habilidade, canal, cápsula, dados avulsos e histórico. O canal é próprio da ficha aberta. A posição da cápsula é uma preferência por conta no navegador. |
| [Jogada](src/regras/jogada.ts), [App](src/App.tsx) e [nuvem](src/nuvem.ts) | Cada sorteio solicita gravação imediata. Uma nova jogada espera a gravação pendente. O PA recalcula a mesma sequência e gera um ajuste. Na campanha, a revisão da ficha e os eventos são enviados juntos. |
| [Ataques](src/Ataques.tsx), [combate](src/regras/combate.ts) e [inventário](src/Inventario.tsx) | Armas equipadas, reações, dano, RD, munição, desgaste, dados de uso, proteção e kit. Sem alterar a ficha de outro jogador. |
| [Segurar](src/Segurar.tsx) | Confirmação contínua de quatro segundos por ponteiro ou teclado. A interrupção cancela a contagem. |
| [Áudio](src/sons.ts) e [preferências](src/Ajustes.tsx) | O navegador prepara o áudio da sessão e ativa a saída no primeiro gesto. Com a gravação já decodificada o lançamento é agendado no mesmo gesto. |

A [bandeja 3D](src/Bandeja.tsx) fica dentro da cápsula. O movimento é opcional. As faces finais ficam visíveis, exceto em jogadas destinadas apenas ao mestre. A munição ou o desgaste aparece ao lado das cadeias do teste. Uma verificação a 390 px cobriu um disparo com dupla explosão e cinco dados. A compilação e os 90 testes de aplicação passaram.

A aplicação registra as tentativas no canal escolhido, inclusive as rerrolagens. O sorteio ocorre no cliente. Uma interrupção de rede ou alteração do cliente continua fora da garantia de integridade. As regras do Firestore permanecem iguais. A verificação visual usa uma ficha fictícia. A latência física do alto-falante e de fones Bluetooth exige teste no aparelho.

## Áudio da mesa · 18/12/2026 · Codex

A [primeira versão do áudio](https://github.com/VilhenaCH/al-m-da-lenda/commit/e4a972b3f1defa409794094cb5ab27a7f08cdde2) foi revisada após avaliação sonora. [Sons](src/sons.ts) decodifica um único [arquivo de gravações](src/audio/mesa.mp3) reutilizado no navegador. O lançamento alterna três tomadas independentemente do sorteio do jogo. Consulte [créditos e edição](CREDITOS-SONS.md). [Ajustes](src/Ajustes.tsx) preserva o volume e o estado geral. As novas preferências são `somDados`, `somExplosao`, `somResultado` e `somPontos`. PV e PA são opcionais. As abas são silenciosas.

- [Mesa](src/Mesa.tsx), [Bandeja](src/Bandeja.tsx) e [Dados do mestre](src/DadosMestre.tsx) associam o áudio à jogada de quem clicou. Preserve o lançamento neutro nas rolagens restritas, inclusive ao gastar PA. A atualização remota do histórico fica em silêncio.
- [Pontos](src/Pontos.tsx) usa o mesmo efeito para ganho e perda de cada recurso. [Testes de áudio](tests/sons.test.tsx) cobrem decodificação, seleção de faixas, preferências, cancelamento e indisponibilidade. [Testes da mesa](tests/mesa.test.tsx) verificam o sigilo por canal.
- Nove faixas conferidas por escuta. A saída de áudio em aparelhos físicos depende do navegador e do volume do aparelho. Nenhuma nova coleção, regra ou credencial.

## Revisão de interface e regras · 18/12/2026 · Codex

Base [5ee84e8](https://github.com/VilhenaCH/al-m-da-lenda/commit/5ee84e8ca610781c87e15c7aa955dee8c38377f0). A versão para comparação fica em `codex/leitura-e-mesa-mobile`. O Pages acompanha a branch `main`.

| O que comparar | Implementação e critério |
| --- | --- |
| Leitura | [Catálogo](src/regras/catalogo.ts) e [Origem](src/Origem.tsx). Conferidos 15 textos de abertura e 15 poderes com o livro fornecido. Abra a regra na criação e na ficha. Verifique a tabela do Repórter e as condições de Bazinga!. |
| Celular | [Menus](src/Menu.tsx), [estilos](src/leitura.css) e [ficha](src/Mesa.tsx). Em 390 px, abra Habilidades, toque no saldo para acessar Perfil e veja os marcadores até zerar. Confira o [corvo](public/marca.svg) e a transição de 180 ms. |
| Movimento | [Ajustes](src/Ajustes.tsx). Teste Automático, Reduzido e Completo. Preferências por conta e navegador em `adl/ajustes/{uid}`. Compatível com a escolha de dados 3D anterior. |
| Rolagem | [Mesa](src/Mesa.tsx) e [motor](src/regras/testes.ts). Selecione DT e público, role no toque e gaste 1 PA. Bazinga! marca `ficha.bazingaUsado` até o jogador indicar Novo turno. O campo é opcional em fichas antigas. |
| Explosões | [Bandeja](src/Bandeja.tsx), [poliedros](src/poliedros.ts) e [dados do mestre](src/DadosMestre.tsx). Entrada a cada 390 ms, com 590 ms de animação por dado. Os valores vêm do motor. |

**Verificação da revisão** · 70 testes da aplicação, 14 testes no emulador, TypeScript e build aprovados. Em navegador com dados fictícios, conferidos desktop e largura móvel de 390 px, explosões até d20, gasto de PA e último PV. O desempenho em aparelho físico e o login real continuam sem medição nesta revisão. As regras do Firestore permanecem iguais.

## Registro da versão anterior

**Revisão de 18/12/2026** · Código examinado até [`eb42974`](https://github.com/VilhenaCH/al-m-da-lenda/commit/eb4297479c6f9a93249576f0d8fefdda8d26b0bd) · Regras do banco alteradas pela última vez em [`6abaf30`](https://github.com/VilhenaCH/al-m-da-lenda/commit/6abaf30687f38c5bdda8a4ee650da450c9399aae).

### Diagnóstico anterior

A aplicação publicada cobre criação, ficha, campanhas, Escudo do Mestre e persistência na nuvem. A revisão encontrou **63 testes da aplicação e 14 testes do emulador aprovados**. O Pages entregou os arquivos da correção do último PV e PA. As duas verificações que dependem do ambiente real são a versão das regras publicadas pelo administrador e o uso com contas Google distintas.

A análise reúne o histórico do Git, o código, os testes e o plano de fichas fornecido pelo autor. O resumo abaixo preserva as decisões necessárias para continuar o projeto sem depender do arquivo original ou do histórico de conversa. O escopo é uma revisão funcional e técnica. A validação das permissões ocorreu no emulador.

## Estado do plano

O plano inicial tinha seis etapas. As fases 7 e 8 foram extensões posteriores. Os ajustes de usabilidade vieram depois delas.

| Etapa | Situação e critério de entrega | Onde conferir |
| --- | --- | --- |
| 1 · Motor | Implementado. Origens, atributos, treinos, DT, explosões, Adversidade e dano. | [Regras](src/regras/) · [Testes](tests/regras.test.ts) |
| 2 · Criação e ficha | Implementadas com a decisão posterior de usar contas e nuvem. Seis passos, revisão, várias fichas e interface responsiva. A proposta de versão local com importação e exportação JSON foi descartada. | [Criação](src/Criar.tsx) · [Ficha](src/Mesa.tsx) |
| 3 · Contas | Implementada a entrada Google com salvamento e revisão no Firestore. O login real depende da configuração do administrador. | [Conexão](src/nuvem.ts) · [Configuração pública](src/config.ts) |
| 4 · Campanhas | Convite por código, remoção, bloqueio, desbloqueio, vínculo, privacidade e edição por ficha. | [Operações](src/campanha.ts) · [Regras de acesso](firestore.rules) |
| 5 · Mestre | Mesa selecionada por cartão, participantes, fichas resumidas e rolagens em tempo real. | [Painel](src/Painel.tsx) · [Sincronização](src/useRede.ts) |
| 6 · Preparação | Caderno funcional com registros manuais de ameaças, cenas, combates e relatórios por círculo I a IX. O mestre cria as ameaças. O bestiário pré-preenchido ficou fora do escopo. | [Caderno](src/Painel.tsx) |
| 7 · Personalização | Perfil, avatar, retrato, capa, recorte e ampliação. | [Conta](src/Conta.tsx) · [Imagens](src/Fotos.tsx) |
| 8 · Escudo do Mestre | Dados livres, atalhos, notas privadas, pastas, busca, fixação e gestão de participantes. | [Dados](src/DadosMestre.tsx) · [Notas](src/Notas.tsx) · [Painel](src/Painel.tsx) |
| Ajustes posteriores | Cartões de campanha, abertura e fechamento explícitos, edição e exclusão, traços na biblioteca, corações e chamas. | [Campanha](src/CartaoCampanha.tsx) · [Personagem](src/Personagem.tsx) · [Pontos](src/Pontos.tsx) |

## Onde alterar cada comportamento

| Área | Arquivos e pontos de atenção |
| --- | --- |
| Entrada e navegação | [main](src/main.tsx) conecta os serviços. [App](src/App.tsx) controla sessão, biblioteca, ficha selecionada e fila de gravação. [ui](src/ui.tsx) reúne diálogos e campos compartilhados. |
| Criação | [Catálogo](src/regras/catalogo.ts) reúne 15 origens e 18 habilidades. [Ficha](src/regras/ficha.ts) valida cinco dados distintos, dois treinos de origem, quatro livres, quatro traços ou cinco com trauma, dois aumentos e nome. PV máximos são 12 mais os lados de Corpo. PA começam em zero e vão até cinco. |
| Teste e animação | [Motor](src/regras/testes.ts) calcula as explosões até d20, o crítico, o 20 natural, os bônus e a DT. [Bandeja](src/Bandeja.tsx) projeta os [poliedros](src/poliedros.ts) em canvas com os valores já sorteados. A animação é opcional. |
| Adversidade | [Mesa](src/Mesa.tsx) usa o saldo após Bazinga! para habilitar o gasto de PA. Gastar 1 PA acrescenta 1 ao teste. A falha pode conceder PA de volta. O custo de Bazinga! é separado. [Pontos](src/Pontos.tsx) desenha só contornos nos espaços vazios. |
| Inventário e condições | [Grade](src/Inventario.tsx) e [catálogo de itens](src/regras/inventario.ts) separam equipamentos, quatro espaços de bolso e mochila equipada de um a oito espaços. [Traços](src/Tracos.tsx) preserva perdas e o texto legado de traumas. |
| Dados do mestre | [Motor livre](src/regras/livre.ts) permite até 12 dados e modificador. Os atalhos iniciam em segredo. Essas rolagens não alteram PA da ficha. |
| Identidade | [Corvo](src/Corvo.tsx) usa a [silhueta](public/marca.svg). [Paisagem](src/Paisagem.tsx) e [movimento](src/movimento.css) controlam a cena. Estilos de [base](src/style.css), [mesa](src/mesa.css), [escudo](src/escudo.css) e [personagem](src/personagem.css) mantêm grafite, vermelho e controles responsivos. |

## Dados e permissões

O [cliente](src/campanha.ts) determina o destino da gravação. As [regras do Firestore](firestore.rules) autorizam a operação. Ao alterar uma permissão, confira os dois lados e o [teste correspondente](tests/firestore.mjs).

| Caminho no Firestore | Conteúdo e acesso |
| --- | --- |
| `usuarios/{uid}/perfil/principal` | Nome e avatar da própria conta. |
| `usuarios/{uid}/fichas/{id}` | Documento com `ficha` e `revisao`. Só o dono cria e exclui. Uma ficha pronta pode pertencer a uma campanha por vez. |
| `usuarios/{uid}/rolagens/{id}` | Histórico pessoal do autor para “Só eu” e cópia de “Eu e o mestre”. |
| `mesas/{id}` | Nome, mestre, membros, bloqueados, círculo e capa. O código de convite é o identificador da campanha. |
| `mesas/{id}/perfis/{uid}` | Cópia do perfil visível aos participantes da mesa. |
| `mesas/{id}/publicas/{r}` | “Toda a mesa”, com leitura pelos membros. |
| `mesas/{id}/segredos/{r}` | “Só o mestre” e “Eu e o mestre”, com leitura pelo mestre. |
| `mesas/{id}/registros/{r}` | Caderno, notas e fórmulas de dados privados do mestre. |
| `convitesEncerrados/{id}` | Marca permanente que impede reutilizar o código de uma campanha excluída. |

- **Visibilidade e edição** são independentes. A ficha privada fica acessível ao dono e ao mestre. A edição pode ser do dono, delegada ao mestre ou ao grupo com acesso. O editor delegado não pode mudar visibilidade, delegação, vínculo, estado de finalização, identificador, origem ou dados de atributos.
- **Salvamento** passa por uma fila de 500 ms e uma transação que compara a revisão. Um conflito exige preservar o trabalho pendente e conferir a versão da nuvem. A fila em memória não equivale a uma cópia de segurança.
- **Histórico** mostra cinco resultados e até quarenta anteriores. Ao vincular a ficha, os testes solo anteriores identificados por `DT ` são copiados para a coleção pessoal, até 45. A ficha em campanha grava histórico vazio. Os limites de consulta não apagam documentos antigos.
- **Fechar mesa** volta aos cartões. **Excluir campanha** exige confirmação do mestre, marca `encerrando`, restringe os membros, limpa quatro subcoleções em lotes de até 100 e invalida o convite junto com a remoção da mesa. Em caso de interrupção, existe **Concluir exclusão**. Fichas e históricos pessoais permanecem. Excluir uma ficha também preserva rolagens já enviadas à mesa.
- **Imagens** são recortadas e compactadas no navegador e gravadas no Firestore. A solução dispensa Cloud Storage. As fichas ficam na nuvem. A preferência de dados 3D fica no navegador.

## Verificações e limites

| Evidência | Resultado da revisão |
| --- | --- |
| [Motor](tests/regras.test.ts), [fluxos](tests/fluxo.test.tsx), [mesa](tests/mesa.test.tsx), [escudo](tests/escudo.test.tsx) | 26 + 6 + 19 + 12 = **63 aprovados**. A interface utiliza contas simuladas. |
| [Emulador Firestore](tests/firestore.mjs) | **14 aprovados** no projeto fictício `demo-alem-da-lenda`, incluindo negações de acesso, revisão, canais, perfis, exclusão e retomada da limpeza. |
| [Publicação da versão auditada](https://github.com/VilhenaCH/al-m-da-lenda/actions/runs/50123073632) | Testes, TypeScript, Vite e publicação concluídos. HTML, JavaScript e CSS públicos responderam com HTTP 200. Arquivos da aplicação coincidiram com os nomes gerados na compilação testada. |
| Inspeção visual | Conferidos os cartões e o editor em tela pequena e no computador. Na verificação dos marcadores, o último PV e o último PA ficaram vazios mesmo com o cursor sobre eles. |

### O que falta verificar ou implementar

1. **Ambiente real.** A publicação do Pages não instala regras do Firebase. A última versão ativa do banco ainda precisa ser confirmada pelo administrador. Roteiro de aceite com dados descartáveis em três contas — dono, mestre e outro jogador. Conferir convite, ficha privada, delegação, quatro públicos de rolagem, recarga e perda de acesso após remoção. O console fica sob controle do autor.
2. **Limite das rolagens secretas.** O sorteio é feito no navegador. “Só o mestre” restringe a leitura do histórico e oculta o resultado na interface do jogador. O cliente que sorteia ainda pode inspecioná-lo. O mestre orienta o ajuste manual de PA nesse modo.
3. **Regras manuais.** A ficha registra evolução, exposição, cartas e traumas. A mesa decide efeitos contextuais, novas tentativas, manobras e consequências de zero PV. A calculadora de dano recebe totais já rolados.
4. **Em breve.** Cartas de Convergência automatizadas, rituais, testes opostos, mapas de investigação, iniciativa automática e fichas de criaturas com ataques roláveis. A próxima fase continua sem escopo aprovado.
5. **Desempenho.** O JavaScript principal ficou em aproximadamente 903 kB antes de compressão e 280 kB com gzip. O Vite emitiu aviso de tamanho. Avaliar carregamento sob demanda antes de adicionar novos módulos pesados.

Para repetir a verificação, consulte o [guia para agentes](AGENTS.md). O [changelog](CHANGELOG.md) liga cada entrega ao código que a introduziu.

---

**Assinatura de autoria documental — Codex · OpenAI**

Auditoria de 18/12/2026 · Base de código `eb4297479c6f9a93249576f0d8fefdda8d26b0bd`.
