# EditAI: 20 jeitos de editar vídeo com IA

Você grava falando. O EditAI corta as pausas, põe a legenda, desenha as animações e coloca os sons. Você escolhe em um painel, pede ajustes conversando e só exporta quando gostar.

![Exemplos dos formatos do EditAI](docs/capa.jpg)

## O que você precisa

- **Claude Code ou Codex**, com a sua conta do Claude ou do ChatGPT. Não precisa de outra assinatura nem de chave de API.
- Mac ou Windows, com internet na primeira vez e uns 5 GB livres.

O instalador cuida do resto: Node.js, FFmpeg e HyperFrames.

## Instalar

### Jeito mais fácil: peça para a IA

1. Abra o Claude Code ou o Codex em qualquer pasta.
2. Copie o pedido abaixo inteiro, cole na conversa e envie.
3. Aceite as permissões que ele pedir. A primeira vez leva alguns minutos, porque baixa os programas de vídeo.
4. Quando terminar, **feche o Claude Code ou o Codex e abra de novo**. Sem isso, o comando não aparece.

```text
Quero instalar o EditAI neste computador, ou atualizar se ele já estiver aqui. Cuide de tudo e só me chame quando precisar da minha senha ou de um "sim".

1. Veja qual é o meu sistema e se tenho o Git. Se faltar, instale: no Windows, com o winget; no Mac, com as ferramentas de linha de comando da Apple.
2. Na minha pasta pessoal, procure a pasta EditAI.
   - Se ela não existir, baixe com: git clone https://github.com/fernandobiagioni2004-dev/editai-20-jeitos-de-editar.git EditAI
   - Se ela já existir, entre nela e rode: git pull --ff-only
   - Não apague nada meu. Se o git pull reclamar de arquivos alterados, pare e me explique.
3. Dentro da pasta EditAI, rode o instalador e espere até o fim. Ele pode levar vários minutos.
   - Mac: bash instalar.sh
   - Windows: powershell -ExecutionPolicy Bypass -File .\instalar.ps1
4. Se o instalador parar, leia o que ele pediu, resolva e rode de novo. Se for algo que só eu posso fazer, como instalar o Homebrew no Mac, me diga o passo exato.
5. No fim, rode node core/conferir.mjs dentro da pasta EditAI e me mostre a lista. Tudo precisa estar "ok"; só a legenda pode aparecer como "aviso".
6. Termine me lembrando de fechar e abrir este programa antes de usar o /editai.
```

### Pelo terminal

**1. Baixe** para a sua pasta pessoal. Use o Git, ou clique em **Code > Download ZIP** nesta página e extraia tudo:

```bash
git clone https://github.com/fernandobiagioni2004-dev/editai-20-jeitos-de-editar.git EditAI
```

**2. Rode o instalador dentro da pasta EditAI.**

No Mac:

```bash
bash instalar.sh
```

No Windows (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

Ele instala só o que faltar, coloca os comandos no Claude Code e no Codex e, no fim, mostra uma lista com **ok** em cada item. Para conferir de novo, rode `node core/conferir.mjs` na pasta EditAI. Se o item da legenda aparecer como **aviso**, a edição funciona, mas a legenda pode ficar um pouco fora do tempo da fala: rode o instalador de novo.

Não mude a pasta EditAI de lugar depois de instalar. Se mudar, rode o instalador de novo.

## Editar um vídeo

1. Crie uma pasta para o vídeo, em qualquer lugar do computador, e coloque a gravação dentro.
2. Abra essa pasta no Claude Code ou no Codex e chame o EditAI:

| Onde | O que digitar | Já sabe o formato? |
|---|---|---|
| Claude Code | `/editai` | `/editai-checklist` |
| Codex | `$editai` | `$editai-checklist` |

Nos dois também funciona escrever: "edita este vídeo com o EditAI".

3. O painel abre no navegador. Escolha a gravação, o formato e o estilo e clique em **Começar a edição**.
4. A IA monta e mostra a prévia. Peça o que quiser: "aumenta a legenda", "tira o som desse trecho".
5. Gostou? Diga **pode exportar**. O vídeo aparece em `saida`, na pasta do vídeo.

Sem gravação agora? Alguns formatos trazem uma para treinar, em `formats/<formato>/bruto`, na pasta EditAI.

## Os 20 formatos

Abra o `CATALOGO.html` com dois cliques para ver um vídeo de cada.

| Nº | Formato | Serve para | Comando direto |
|---|---|---|---|
| 01 | Fundo de Notícia | Comentar uma novidade no mesmo dia, com a notícia atrás da pessoa. | `/editai-fundo-de-noticia` |
| 02 | React | Comentar um vídeo mostrando o original e a reação ao mesmo tempo. | `/editai-react` |
| 03 | Mito vs Verdade | Derrubar ou confirmar uma crença em segundos. | `/editai-mito-vs-verdade` |
| 04 | Antes e Depois | Mostrar uma mudança de um jeito que se entende sem som. | `/editai-antes-e-depois` |
| 05 | Top 5 com Contador | Segurar a pessoa até o último item da lista. | `/editai-top-5-com-contador` |
| 06 | Linha do Tempo | Contar uma sequência no tempo sem a pessoa se perder. | `/editai-linha-do-tempo` |
| 07 | Checklist | Dar um passo a passo que a pessoa quer salvar. | `/editai-checklist` |
| 08 | Tier List | Dar nota para vários itens e deixar quem assiste com vontade de discordar. | `/editai-tier-list` |
| 09 | Podcast Multicam | Transformar uma conversa gravada com duas câmeras em um corte vertical. | `/editai-podcast-multicam` |
| 10 | Reels de Carrossel | Reaproveitar um carrossel pronto como Reels. | `/editai-reels-de-carrossel` |
| 11 | Cortes de Vídeo Longo | Tirar vários vídeos curtos de uma gravação longa. | `/editai-cortes-de-video-longo` |
| 12 | YouTube Explicativo | Explicar um assunto em um vídeo deitado, com capítulos e gráficos. | `/editai-youtube-explicativo` |
| 13 | Reels de Negócio | Transformar uma fala direta para a câmera em um vídeo vertical que explica enquanto a pessoa fala. | `/editai-reels-de-negocio` |
| 14 | Legenda Encaixada | Fazer a legenda virar o desenho do vídeo. | `/editai-legenda-encaixada` |
| 15 | Zoom na Palavra | Dar força à fala só com a câmera. | `/editai-zoom-na-palavra` |
| 16 | Resposta a Comentário | Responder uma dúvida real e chamar mais comentários. | `/editai-resposta-a-comentario` |
| 17 | Tela Dividida Explicativa | Explicar algo sem tirar o rosto da tela. | `/editai-tela-dividida-explicativa` |
| 18 | Telas em Profundidade | Mostrar um sistema funcionando enquanto a pessoa explica. | `/editai-telas-em-profundidade` |
| 19 | Widgets de Vidro | Mostrar dados com um ar de aplicativo. | `/editai-widgets-de-vidro` |
| 20 | Cards em Órbita | Mostrar vários exemplos ao redor da pessoa. | `/editai-cards-em-orbita` |

## Deixe com a sua cara

Todo formato funciona em qualquer estilo: Claro, EditAI, Grafite, Impacto e Pixelado. No painel você troca cor, fundo, letra, legenda e movimento, e vê o resultado na hora. Em **Minha marca**, você cria e guarda a sua. Para tirar o estilo do seu site ou logo, digite `/meu-estilo`.

## O que ele faz sozinho

- Tira as pausas e aponta as frases repetidas, sem comer o fim das palavras.
- Acha o seu rosto, centraliza e acompanha se você andar.
- Encaixa o áudio do microfone de lapela no vídeo.
- Guarda 4K e 60 quadros por segundo, se a gravação tiver.
- Acerta o volume, confere o vídeo pronto e entrega também a legenda em arquivo.
- Edita vários vídeos em fila e continua de onde parou.
- Lembra do que você gosta. Diga "faça sempre assim"; para esquecer, use a lista no painel.

Ele não corrige o olhar de quem lê um texto fora da câmera: avisa o trecho, para cobrir com imagem.

## Atualizar

Cole o mesmo pedido de instalação. Ele baixa a versão nova e atualiza os comandos. Os seus vídeos, as suas marcas e as suas preferências ficam fora da pasta EditAI e não são tocados.

Baixou o ZIP? Troque a pasta EditAI pela nova, no mesmo lugar, e rode o instalador.

## Desinstalar

Rode `node core/comandos.mjs --remover` na pasta EditAI e depois apague a pasta.

## Se algo der errado

| O que aconteceu | O que fazer |
|---|---|
| `/editai` não aparece | Feche o Claude Code ou o Codex e abra de novo. Se continuar, rode o instalador outra vez |
| "Não encontrei o programa" | Rode o instalador de novo e abra outra janela do Claude Code |
| A primeira edição demora | É normal: ele baixa o que entende a sua fala. Só acontece uma vez |
| Outra coisa | Cole a mensagem na conversa e peça: "confira a instalação do EditAI" |

## Seus vídeos são seus

A edição acontece no seu computador. O texto da sua fala e alguns quadros do vídeo passam pela IA que você usa, para ela planejar as cenas. Nada é publicado.

## Licenças

O detector de rosto é o YuNet, do OpenCV (licença MIT, em `assets/rosto/`). As fontes são livres (SIL Open Font License), com os textos em `assets/fonts/` e `painel/letras/`. As músicas, os personagens e os desenhos são originais do EditAI. O [HyperFrames](https://hyperframes.heygen.com) e os efeitos sonoros são instalados à parte, com as licenças deles. O pacote faz parte do curso [EditAI](https://editai.shoks-solutions.com.br/).
