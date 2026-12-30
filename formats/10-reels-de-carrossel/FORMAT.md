# 10. Reels de Carrossel

**Objetivo:** reaproveitar um carrossel pronto como Reels.
**Entrada obrigatória:** as páginas do carrossel em PNG ou JPG, em ordem, e uma narração (áudio ou vídeo). Se vier em PDF, transforme cada página em imagem antes.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

## Preparo
1. Corte a narração: `node core/cortar.mjs entrada/narracao.wav <nome>`. Sem narração, a pessoa pode gravar com o celular ou usar `core/apresentador.mjs`, que gera a voz no computador.
2. Copie as páginas para `projetos/<nome>/assets/`.

## Estrutura
1. Uma cena `grafico` só, com o `carrossel`: cada página entra na palavra que começa o assunto dela.
2. `foco` aproxima um pedaço da página quando a narração fala dele. No máximo um por página.
3. A legenda fica logo abaixo do post, acima dos botões do Instagram.

## Regras
- Só use carrossel da própria pessoa ou autorizado.
- A narração explica a página; não precisa ler tudo o que está escrito.
- De 4 a 10 páginas, pelo menos 2 segundos em cada.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
