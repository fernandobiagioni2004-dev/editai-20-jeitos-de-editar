# 19. Widgets de Vidro

**Objetivo:** mostrar dados com um ar de aplicativo.
**Entrada obrigatória:** uma fala com números ou nomes de produtos. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Cenas `aberta` durante quase todo o vídeo, com `vidro` fixo.
2. Troque o cartão a cada assunto.
3. Os números sobem na hora em que são ditos.
4. Quando dois números se comparam, use dois cartões, um deles com `barras`.
5. Feche com `cta`.

## Regras
- No máximo 2 cartões por vez.
- Número só se foi dito. Diga de onde ele vem na legenda do post.
- Entre um cartão e outro, uma cena `rosto` limpa ajuda.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
