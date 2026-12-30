---
name: editai
description: Edita um vídeo bruto em um dos formatos do EditAI (corte, legenda, gráficos, som), abre a prévia e só exporta depois da aprovação. Use quando a pessoa digitar /editai ou pedir para editar um vídeo com o EditAI, em qualquer pasta.
---

# EditAI

Fale sempre em português simples. A pessoa não programa: não mostre código nem JSON.

## Primeiro, o painel

Primeira vez neste computador, ou algum programa não foi encontrado: rode `node core/conferir.mjs` e, se faltar algo, ofereça rodar o instalador do pacote (`instalar.sh` no Mac, `instalar.ps1` no Windows).

A pasta do vídeo é a que a pessoa abriu: a gravação fica solta nela ou em `entrada/`, a edição vai para `projetos/` e o vídeo pronto para `saida/`. Se a pasta aberta for a pessoal, a Mesa, Documentos ou Downloads, não espalhe arquivos ali: proponha criar uma pasta para o vídeo, copie a gravação para ela e rode todos os comandos de dentro dela.

Rode em segundo plano `node core/painel.mjs` (se o formato já foi pedido, acrescente `--formato <pasta em formats/>`). Ele abre o navegador e imprime `PAINEL <link>`. Diga: "Abri o painel do EditAI no seu navegador. Escolha lá e clique em Começar a edição", e mande o link. Espere o comando terminar e leia a última linha:

- `ESCOLHAS projetos/escolhas.json`: leia o arquivo, resuma as escolhas em uma linha, pule os passos 1 a 3 e comece pelo corte.
- `CONVERSA` ou `SEM_RESPOSTA`: siga os passos 1 a 3 aqui na conversa.

Se a pessoa já disse tudo no pedido (vídeo, formato e estilo), não abra o painel. Se ele não abrir, faça as perguntas aqui.

### Como usar as escolhas

- `videos`: um item por vídeo, cada um com `video` (e `segundo` ou `carrossel`), `formato`, `estilo`, `observacoes` e `exportacao`. Mais de um: siga "Vários de uma vez".
- `preferencias` vai inteira para o `plano.json`, sem mudar nada. Vale para todos os vídeos.
- `caminho` igual a `zero`: o `formato` já é a base certa. `nivel` diz até onde ir: `basico` só tem a pessoa na tela, com zoom e legenda; `graficos` usa tela dividida; `completo` alterna os três layouts do formato 13.
- `estilo` é o nome de um estilo do pacote ou de uma marca da pessoa (o painel já guardou o arquivo em `.editai/estilos/`, na pasta pessoal). Só quando for `minha-marca` ela quer mandar o site ou o logo: peça, faça a skill `meu-estilo` e use o nome do estilo criado.
- Se o arquivo do estilo tiver `guia`, leia esse guia antes de escrever o plano: ele decide o ritmo e as peças. O formato continua decidindo o roteiro.
- `arroba` entra na chamada final e em `marca`, nos modelos da página. Vazio: não invente um @.
- `observacoes` (geral e de cada vídeo) é pedido da pessoa e vale mais que a receita do formato. O que for só deste vídeo não muda o estilo.
- `imagens`: copie para `projetos/<nome>/assets/` e use nas peças que aceitam `foto` (`docs/pecas.md`). Se o formato não tiver nenhuma, avise em vez de forçar.
- `cortes` (formato 11): sugira essa quantidade de trechos, com essa duração. Se a gravação não render tantos bons, diga quantos rendeu.
- `conferirNaInternet`: pesquise os números, datas e notícias citados e avise o que não bater, com a fonte. Nunca mude a fala.
- Música de `assets/trilhas/` tem 3 minutos. Vídeo mais longo: `node core/trilha.mjs <clima> <segundos> projetos/<nome>/trilha.mp3` e use esse arquivo em `musica`.
- `exportacao`: `lado` e `fps` vão para o corte. A exportação usa os mesmos, sozinha.
- `voz`: o áudio do microfone separado. Vai em `--voz`, no corte.
- `clipes`: vídeos que ela mandou para cobrir a fala. Veja `docs/clipes.md`.

## Antes de começar

- **Continuar de onde parou.** Rode `node core/andamento.mjs ver`. Se houver edição aberta deste vídeo, leia `projetos/<nome>/relatorio.md`, diga em uma linha onde parou e continue dali, sem refazer o que está pronto.
- **O que ela já gosta.** Rode `node core/gosto.mjs ver`. As regras entram sozinhas na montagem; as notas em texto são suas para seguir. O pedido deste vídeo vale mais.
- **Vários vídeos** (`lote` nas escolhas): siga "Vários de uma vez", no fim.

## Passo a passo

1. **Vídeo.** Olhe a pasta aberta e `entrada/`. Um vídeo só: use. Vários: pergunte qual. Nenhum: peça para colocar a gravação na pasta ou para arrastar no painel. Nunca altere a gravação.
2. **Formato.** Mostre os que estão em `STATUS.md` como "Concluído" ou "Em testes", e diga quais ainda estão em teste. Se ela não souber qual quer, peça para abrir o `CATALOGO.html`, que mostra um vídeo de cada. Pergunte também o @, se ela quer música e se tem foto de perfil (copie para `projetos/<nome>/assets/` depois do corte; sem foto, o CTA sai só com o nome).
3. **Estilo.** Leia `estilos/*.json` e os da pessoa, em `.editai/estilos/` na pasta pessoal, e mostre nome e descrição de cada um. Se ela quiser a própria marca, use a skill `meu-estilo` e depois volte para cá. Grave o nome do arquivo, sem `.json`, em `estilo` no `plano.json`.
4. **Corte.** `node core/cortar.mjs <video> <nome> --vocabulario "<nomes e marcas que ela costuma dizer>" --lado <lado> --fps <fps>`, com `lado` e `fps` de `exportacao` (sem painel: 1080 e 30). É aqui que a qualidade da gravação é guardada: não deixe para depois.
   - `voz` nas escolhas, ou um áudio de lapela na pasta: acrescente `--voz <áudio>`. Ele acha o encaixe sozinho. Se recusar, o áudio é de outra gravação: mostre a mensagem e pergunte qual é o certo.
   - Leia a transcrição inteira e rode `node core/tomadas.mjs <nome>`, que aponta frases repetidas. Fique com a melhor tomada: completa, sem tropeço e, na dúvida, a última. Tire o resto pelo número: `node core/cortar.mjs <video> <nome> --remover-palavras 40-52,71`. Ele repete as opções do corte e acerta o plano. Os números mudam a cada corte: leia de novo.
   - Repita em voz alta, na cabeça, cada emenda. Frase que perdeu o sentido ou a respiração: tire menos.
   - Os formatos 02, 09, 10, 11 e 12 têm preparo próprio: leia o "Preparo" do `FORMAT.md` antes de cortar.
5. **Rosto.** O corte mede o rosto sozinho, centraliza e acompanha a pessoa que anda. Não escreva `rosto` no plano. Só se a saída disser que não achou, ou se ficar torto na conferência: extraia três quadros, olhe e anote em `rosto` o topo da cabeça, o queixo e o centro, na escala de 1080 pontos de largura (1920 no deitado).
   Se avisar que ela desvia o rosto da câmera em um trecho (lendo, por exemplo), cubra com gráfico ou clipe. Não prometa corrigir o olhar.
6. **Plano.** Vídeo de até uns 20 s, ou pedido "igual ao da página": siga `docs/modelos.md` e pule para a conferência. Senão, leia `formats/<formato>/FORMAT.md`, `docs/pecas.md` e o `guia` do estilo, se houver, e escreva `projetos/<nome>/plano.json`. Cite sempre o número da palavra, nunca segundos. Modelo: `plano-exemplo.json`, na pasta do formato.
   - Antes de usar só gráficos, leia "Cenas que mostram a coisa" e "Cenas sob medida" em `docs/pecas.md`.
   - `clipes` nas escolhas, ou fala que pede imagem real: `docs/clipes.md`.
   - Decisão que não é óbvia (por que tirou um trecho, por que este gráfico): `node core/andamento.mjs decisao <nome> "..."`.
7. **Montagem.** `node core/montar.mjs <nome>` (no formato 12, `node core/montar-horizontal.mjs <nome>`). Leia os avisos.
8. **Conferência.** Na pasta do projeto, rode `check --json --safe-zone reels` e `snapshot` do HyperFrames (skill `hyperframes`) com um quadro por cena. Olhe os quadros: rosto coberto, texto cortado, gráfico vazio. Corrija antes de mostrar. Aviso `outside_safe_zone` só da legenda (`#b...`) é esperado: ela fica logo abaixo do queixo, acima dos botões do Instagram. Tudo certo: `node core/andamento.mjs passo <nome> conferencia`.
9. **Prévia.** Rode `preview --background` e entregue o link completo da linha "Studio" (com `hf_key`), para abrir no Chrome: o navegador embutido do app do Claude não carrega a prévia. Anote `node core/andamento.mjs passo <nome> previa`. Diga: "Quer mudar algo? Escreva, ou clique no que quer mudar na prévia e me diga aqui".
   - Ela clicou e escreveu "isso", "esse texto": rode `preview --context --json --context-fields selection` na pasta do projeto para saber o que é. Se vier `no-selection`, peça para clicar de novo; `preview-not-running`: abra a prévia outra vez. `cena03` é a terceira cena do plano; `b12` é um bloco da legenda.
   - Anote cada pedido: `node core/andamento.mjs ajuste <nome> "o que ela pediu" video` (só este vídeo) ou `gosto` (vale sempre).
   - Mudança só neste vídeo: `preferencias` ou a cena, no `plano.json`. Parece gosto ("sempre", "não gosto de", ou o mesmo pedido em dois vídeos): pergunte "Quer que eu faça assim em todos?". Só com o sim: `node core/gosto.mjs guardar legenda.tamanho=78`, ou `nota "..."` para o que não é um número.
   - Monte de novo. Não edite o HTML gerado: a próxima montagem apaga.
10. **Exportação.** Só com aprovação clara: `node core/andamento.mjs passo <nome> aprovado` e depois `node core/exportar.mjs <nome>`. Ele grava, acerta o volume, confere o arquivo e entrega em `saida/` o vídeo, a legenda em arquivo e a capa.
   - Linha com `FALHOU`: corrija e exporte de novo. Nunca entregue com falha sem contar.
   - Abra `projetos/<nome>/conferencia.jpg`: um quadro de cada lado de cada troca de cena. Procure painel vazio, rosto cortado e quadro errado.
   - Ela vai mexer no som em outro programa: acrescente `--faixas`.
   - Feche a prévia deste projeto: `preview --stop`, na pasta dele. Diga onde ficou cada arquivo, em uma linha.

## Vários de uma vez

1. `node core/lote.mjs preparar`. Se houver um lote pela metade, pergunte se ela quer terminar aquele antes. O que é igual para todos fica em `comum`, dentro de `projetos/lote.json`.
2. Siga a linha `PROXIMO`. Ao começar: `node core/lote.mjs marcar <projeto> editando`. Prévia pronta: `marcar <projeto> "pronto para ver"`. Aprovado: `aprovado`. Exportando: `exportando`. Fim: `exportado`.
3. Um vídeo deu erro: `marcar <projeto> falhou "<motivo em português>"` e siga para o próximo. Um problema não para os outros.
4. `aprovacao` igual a `tudo`: não espere resposta: faça a conferência (passo 8), marque `aprovado` e exporte, olhando a folha. Dúvida de verdade: deixe esse em "pronto para ver" e continue.
5. `juntos` maior que 1: se você puder abrir ajudantes, dê um projeto para cada um, até esse número. Só exporte um por vez.
6. A conversa caiu ou o computador desligou: `node core/lote.mjs retomar` e continue.
7. No fim, `node core/lote.mjs resumo` e conte o que ficou pronto e o que falhou.

Nunca invente dados que a pessoa não disse.
