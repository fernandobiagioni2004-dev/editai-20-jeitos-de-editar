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

- `videos`: um item por vídeo, cada um com `video` (e `segundo` ou `carrossel`), `formato`, `estilo`, `observacoes` e `exportacao`. Mais de um: edite um por vez, do corte à prévia, e peça a aprovação de cada um antes de exportar.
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
- `exportacao`, só depois da aprovação: acrescente `opcoes` ao comando do passo 10. Se houver `reduzirPara`, exporte normalmente e depois rode `ffmpeg -i <arquivo> -vf scale=<reduzirPara> -c:v libx264 -crf 18 -c:a copy <arquivo final>`.

## Passo a passo

1. **Vídeo.** Olhe a pasta aberta e `entrada/`. Um vídeo só: use. Vários: pergunte qual. Nenhum: peça para colocar a gravação na pasta ou para arrastar no painel. Nunca altere a gravação.
2. **Formato.** Mostre os que estão em `STATUS.md` como "Concluído" ou "Em testes", e diga quais ainda estão em teste. Se ela não souber qual quer, peça para abrir o `CATALOGO.html`, que mostra um vídeo de cada. Pergunte também o @, se ela quer música e se tem foto de perfil (copie para `projetos/<nome>/assets/` depois do corte; sem foto, o CTA sai só com o nome).
3. **Estilo.** Leia `estilos/*.json` e os da pessoa, em `.editai/estilos/` na pasta pessoal, e mostre nome e descrição de cada um. Se ela quiser a própria marca, use a skill `meu-estilo` e depois volte para cá. Grave o nome do arquivo, sem `.json`, em `estilo` no `plano.json`.
4. **Corte.** `node core/cortar.mjs <video> <nome> --vocabulario "<nomes e marcas que ela costuma dizer>"`. Leia a transcrição inteira. Frase repetida ou errada: rode de novo com `--remover inicio-fim`, em segundos do vídeo bruto (`trechos` em `palavras.json` liga o corte ao bruto).
   Os formatos 02, 09, 10, 11 e 12 têm preparo próprio: leia o "Preparo" do `FORMAT.md` antes de cortar.
5. **Rosto.** Extraia três quadros (começo, meio e fim) de `projetos/<nome>/assets/video.mp4`, olhe e anote em `rosto`: topo da cabeça, queixo e centro, em pixels.
6. **Plano.** Vídeo de até uns 20 s, ou pedido "igual ao da página": siga `docs/modelos.md` e pule para a conferência. Senão, leia `formats/<formato>/FORMAT.md`, `docs/pecas.md` e o `guia` do estilo, se houver, e escreva `projetos/<nome>/plano.json`. Cite sempre o número da palavra, nunca segundos. Modelo: `plano-exemplo.json`, na pasta do formato.
   Antes de usar só peças prontas, leia "Cenas sob medida" em `docs/pecas.md` e desenhe as cenas principais para a fala deste vídeo.
7. **Montagem.** `node core/montar.mjs <nome>` (no formato 12, `node core/montar-horizontal.mjs <nome>`).
8. **Conferência.** Na pasta do projeto, rode `check --json --safe-zone reels` e `snapshot` do HyperFrames (skill `hyperframes`) com um quadro por cena. Olhe os quadros: rosto coberto, texto cortado, gráfico vazio. Corrija antes de mostrar.
9. **Prévia.** Rode `preview --background` e entregue o link completo da linha "Studio" (com `hf_key`), para abrir no Chrome: o navegador embutido do app do Claude não carrega a prévia. Pergunte o que ela quer mudar. Mudança só neste vídeo: `preferencias` no `plano.json`. Mudança para todos os vídeos dela: o arquivo do estilo. Monte de novo. Não edite o HTML gerado: a próxima montagem apaga.
10. **Exportação.** Só com aprovação clara: crie `saida/` se não existir e rode, na pasta do projeto, `render -q high -o ../../saida/<nome>.mp4`. Diga onde o vídeo ficou.

Nunca invente dados que a pessoa não disse.
