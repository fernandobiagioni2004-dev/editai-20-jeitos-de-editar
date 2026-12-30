# EditAI: 20 jeitos de editar vídeo com IA

Você grava falando. O EditAI corta as pausas, põe a legenda, desenha as animações e coloca os sons. Você escolhe em um painel, pede ajustes conversando e só exporta quando gostar.

![Exemplos dos formatos do EditAI](docs/capa.jpg)

## O que você precisa

- **Claude Code ou Codex**, com a sua conta do Claude ou do ChatGPT. Não precisa de outra assinatura nem de chave de API.
- Mac ou Windows, com internet na primeira vez e uns 5 GB livres.

O instalador cuida do resto: Node.js, FFmpeg e HyperFrames.

## Instalar

### Jeito mais fácil: peça para a IA

Abra o Claude Code ou o Codex na pasta Documentos e cole:

```text
Baixe o EditAI para uma pasta chamada EditAI:
https://github.com/fernandobiagioni2004-dev/editai-20-jeitos-de-editar
Depois rode o instalador do meu sistema e me avise quando estiver tudo pronto.
```

Depois, feche o Claude Code ou o Codex, abra de novo e escolha a pasta **EditAI**. Sem reabrir, ele pode não achar o que acabou de ser instalado.

### Pelo terminal

**1. Baixe.** Clique em **Code > Download ZIP** nesta página e extraia tudo, ou use o Git:

```bash
git clone https://github.com/fernandobiagioni2004-dev/editai-20-jeitos-de-editar.git EditAI
```

**2. Rode o instalador dentro da pasta.**

No Mac:

```bash
bash instalar.sh
```

No Windows (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

Ele instala só o que faltar e, no fim, mostra uma lista com **ok** em cada item. Para conferir de novo a qualquer momento: `node core/conferir.mjs`. No Windows, o item da legenda aparece como **aviso**: ela funciona, mas pode ficar um pouco fora do tempo da fala.

## Editar o primeiro vídeo

1. Abra a pasta **EditAI** no Claude Code e digite `/editai`. No Codex, `$editai`. Também funciona pedir: "abra o painel do EditAI".
2. O painel abre no navegador. Arraste a sua gravação, escolha o formato e o estilo e clique em **Começar a edição**.
3. A IA monta e mostra a prévia. Peça o que quiser: "aumenta a legenda", "tira o som desse trecho".
4. Gostou? Diga **pode exportar**. O vídeo aparece na pasta `saida`.

Sem gravação agora? Alguns formatos trazem uma para treinar, em `formats/<formato>/bruto`.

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

## Atualizar

Baixou com o Git? Rode `git pull` na pasta. Baixou o ZIP? Extraia a versão nova em outra pasta e copie para ela as suas pastas `entrada`, `projetos` e `saida`. As suas marcas ficam guardadas fora do pacote e continuam lá.

## Se algo der errado

| O que aconteceu | O que fazer |
|---|---|
| `/editai` não aparece | Você abriu outra pasta. Abra a pasta **EditAI**, a que tem o `CATALOGO.html`, e reinicie o Claude Code |
| "Não encontrei o programa" | Rode o instalador de novo e abra outra janela do Claude Code |
| A primeira edição demora | É normal: ele baixa o que entende a sua fala. Só acontece uma vez |
| Outra coisa | Cole a mensagem na conversa e peça: "confira a instalação do EditAI" |

## Seus vídeos são seus

A edição acontece no seu computador. O texto da sua fala e alguns quadros do vídeo passam pela IA que você usa, para ela planejar as cenas. Nada é publicado.

## Licenças

As fontes são livres (SIL Open Font License), com os textos em `assets/fonts/` e `painel/letras/`. As músicas, os personagens e os desenhos são originais do EditAI. O [HyperFrames](https://hyperframes.heygen.com) e os efeitos sonoros são instalados à parte, com as licenças deles. O pacote faz parte do curso [EditAI](https://editai.shoks-solutions.com.br/).
