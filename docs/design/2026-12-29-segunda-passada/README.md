# Ficha e escudo · segunda passada

**29/12/2026 · Codex · OpenAI** · [Código da revisão](https://github.com/VilhenaCH/al-m-da-lenda/commit/c410a9a8c0043e550fc44ccf39309f2b7d9506fb) · [Regras completas](../../../firestore.rules) · [Medições](medicoes.json)

![Ficha em 1366 × 768](ficha1366historico.png)

## Conferência por fase

| Fase e alteração | Onde conferir após a publicação | Verificação e mudança intencional |
| --- | --- | --- |
| [1 · Altura útil](https://github.com/VilhenaCH/al-m-da-lenda/commit/e9e6e475b70389064a9eafa6aa0443c82eaa5a23) | Em Sobreviventes, abra uma ficha e role cada coluna. Toque no nome para ler o nome inteiro. Em Campanhas, recolha Rolagens ao vivo e reabra a mesa. | Cinco testes puros no cabeçalho. No celular, só Perfil exibe os atributos. A preferência de recolhimento fica por usuário e campanha neste navegador. |
| [2 · Estado da ficha](https://github.com/VilhenaCH/al-m-da-lenda/commit/63e5c807b36f354da87d565433a2883b46ff228e) | Abra Condições para ver Trauma primeiro. No Gerenciar, Consultar Trauma leva à lista do personagem. O dono e o mestre com permissão distinguem correção da contagem e perda em jogo. | Testes de confirmação, superação preservada, edição de grupo e ordem das chaves do inventário. A maior penalidade continua valendo uma vez. Leve, média e grave correspondem a DT +1, +2 e +3 só nos testes afetados. |
| [3 · Cena e iniciativa](https://github.com/VilhenaCH/al-m-da-lenda/commit/c7ec2c80eb8f35e459ed2f91b0833776f5591aab) | No escudo, toque no lápis do número. Troque o tipo no seletor. O botão Próxima cena tem confirmação própria. Em Evolução, veja o comando de Interlúdio, se elegível. | Correção de número preserva a fila de PA e o identificador da cena. A rodada futura só ganha número quando começa. O nome abre detalhes mesmo na escolha do próximo ator. |
| [4 · Rolagens e janelas](https://github.com/VilhenaCH/al-m-da-lenda/commit/37c2c7d487fb84b295323487dfa06ec188a82116) | Em Combate, veja a dupla de dados antes de tocar na manobra. Em Itens, equipe uma arma. Em Iniciativa, edite uma ameaça e pressione Escape. | Manobra aceita PA e rerrolagem quando elegíveis. Equipar mantém a janela na ficha e no escudo. Clique deliberado no fundo do item fecha, arrastar de dentro para fora não fecha. Escape volta à carta, e alterações pendentes pedem confirmação. |
| [5 · Leitura e privacidade](https://github.com/VilhenaCH/al-m-da-lenda/commit/93f46fa66eab2c3e9c2bfac501a3cd9c49dd5f7d) | Confira a origem na criação, os textos recolhidos de Identidade e Anotações sob as ferramentas da ficha. O modo padrão reserva deslocamentos e escalas da interface para Completo. | As expectativas de público usam os quatro nomes curtos. O teste de edição durante gravação pendente usa Jogador porque o texto da nota saiu da fila da ficha. PV extra fica em Ajuste extra de PV. |
| [6 · Revisão independente](https://github.com/VilhenaCH/al-m-da-lenda/commit/c410a9a8c0043e550fc44ccf39309f2b7d9506fb) | Confira a mesma ficha no Gerenciar, na conta do dono e com um leitor. Reabra Anotações ao mudar o público se antes não havia permissão. | Após a revisão, reforçamos as regras de edição e de exclusão, os casos antigos, a fila durante renumeração e o equipamento pelo mestre. A segunda confirmação continua reservada às remoções e envios sensíveis. |

## Altura e rolagem

Opera GX em sessão isolada com dados simulados. Medimos a diferença entre a altura do documento e a da janela, o excesso lateral e o desnível entre a borda inferior da coluna de habilidades e a da grade. O topo da grade mede a altura usada antes de começar o conteúdo. Os números são pixels CSS.

| Janela e captura | Página antes em Histórico ou aba inicial | Página agora | Desnível antes em Combate / com filtro | Desnível agora | Altura recuperada acima do conteúdo |
|---|---:|---:|---:|---:|---:|
| [320 × 640](ficha320perfil.png) | 758 | 0 | uma coluna | uma coluna | 9 no Perfil |
| [390 × 844](ficha390habilidades.png) | 554 | 0 | uma coluna | uma coluna | 9 no Perfil |
| [820 × 844](ficha820tablet.png) | 879 | 0 | 0 na aba inicial | 0 | 83 |
| [1280 × 720](ficha1280historico.png) | 700 | 0 | 624 / 915 | 0 | 70 |
| [1347 × 919](ficha1347historico.png) | 503 | 0 | 636 / 915 | 0 | 70 |
| [1366 × 768](ficha1366historico.png) | 655 | 0 | 636 / 915 | 0 | 70 |

Nos celulares há uma área interna por aba. O topo de Habilidades permanece em 79 px e o de Perfil passou de 263 para 254 px com o mesmo nome curto. No computador, uma [busca por Luta](ficha1366filtro.png) deixa espaço livre **dentro** do painel quando só há uma resposta. A busca não alonga o documento. Antes, o filtro foi medido com Identidade aberta. Depois, a rolagem externa foi conferida nas cinco abas e com filtro.

O [ensaio do escudo](escudo1366.png) usa um cabeçalho simulado de 60 px. Nas quatro abas, em todas as larguras, o excesso do documento foi zero. O teste de nome com 90 caracteres confirmou o truncamento sem transbordar o grupo de atributos. As 44 leituras da ficha e as 24 do escudo constam no JSON. A simulação de largura não substitui um teste em aparelho físico.

## Reprodução e limites

A compilação de produção e os 258 testes da aplicação em 25 arquivos passaram. A execução sequencial seguiu o fluxo da branch no GitHub, que também passou para o código desta revisão. O Vite reportou um pacote principal de 401,79 kB com gzip. Os testes de interface com jsdom emitiram avisos de scrollTo indisponível. A rolagem foi conferida no navegador.

- Cinco reduções com resposta de rede simulada em 290 ms por gravação mostraram 17 → 12 PV simultaneamente no resumo e no painel em 390 e 1366 px. Antes o resumo passava por 15 com o painel em 12. O alerta original de conflito não foi reproduzido. Os conflitos reais continuam protegidos.
- Alterar a ordem das propriedades do Facão manteve o diálogo e a rerrolagem de uma falha com total 2 contra DT 9. Trocar a ordem dos itens ou a quantidade de usos ainda altera o conteúdo.
- No Opera GX em 390 e 1366 px, alternar Interlúdio, Livre e Interlúdio e cancelar o avanço manteve a Cena 1 e o Pavor. Confirmar o avanço produziu Cena 2 sem Pavor. O avanço espontâneo relatado não foi reproduzido. Em seis larguras, Escape deixou uma carta aberta ao sair da edição sem alterações.
- A conta real, a PWA instalada e o console Firebase não foram acessados. O número exibido não reconstrói iniciativa perdida nem desfaz um avanço já confirmado.

## Atualização coordenada

**A publicação das regras cabe ao responsável pelo Firebase.** Use o [arquivo inteiro](../../../firestore.rules) uma única vez, junto da atualização do site e fora de uma sessão ativa. As regras novas restringem as consultas de fichas compartilhadas. Uma versão anterior do site que ainda não filtra o campo de notas pode deixar de listar as fichas até a atualização. Reabra o site e a PWA após as duas etapas.

1. A campanha aceita o campo opcional `cena.numeroExibido` inteiro. O seletor preserva a cena interna e o Pavor. Somente o avanço muda a chave mecânica, renova usos e superações, encerra o Pavor e limpa a iniciativa. As campanhas existentes dispensam conversão.
2. A nota direta usa `usuarios/{uid}/fichas/{id}/anotacoes/atual` e um comprovante sem texto em `destino`. Ambos mudam na mesma transação. O dono salva. Só eu restringe o texto ao dono. Eu e o mestre inclui o mestre da campanha vinculada. Só o mestre pede confirmação e o autor deixa de ler o texto enviado. Toda a mesa depende de ficha compartilhada com o grupo. Ficha solo usa Só eu. As anotações privadas da campanha permanecem separadas.
3. Na entrada do dono, uma transação move a nota anterior para Só eu, apaga o texto incorporado e avança a revisão. Sem o campo antigo, a ficha recebe o valor vazio. A conta do dono precisa carregar a ficha para a transferência. As novas regras ocultam fichas ainda com texto antigo de leitores externos. Elas também restringem correção de traumas e impedem exclusão que deixe notas órfãs.
4. Se o site novo chegar primeiro, a numeração personalizada e o novo armazenamento ainda não gravam. A nota anterior permanece na ficha, em leitura para o dono. As consultas novas omitem fichas com conteúdo antigo. As regras antigas ainda concedem os acessos anteriores a clientes antigos. A migração não revoga textos já lidos. Se falhar, reabra a aplicação depois de publicar as regras.
5. O emulador isolado aprovou 21 testes com as novas regras. Incluem os quatro públicos, negação a visitantes, perda de acesso por privacidade e desvínculo, conta sem o campo, campanha encerrada, edição por terceiros, revisão concorrente, exclusão e correção de número. Com as regras de a11047f, um ensaio separado confirmou a preservação do texto, o bloqueio das duas gravações novas, a troca de tipo e a exclusão compatível.
