# 05. Top 5 com Contador

**Objetivo:** segurar a pessoa até o último item da lista.
**Entrada obrigatória:** uma fala com itens numerados (3 a 5). Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Abra com o tema em `atras` (por exemplo, TOP 5).
2. Cada item começa com uma cena `grafico` + `numero`, de 1 a 2 s, na hora em que a pessoa diz o número.
3. O `placar` fica fixo do primeiro ao último item.
4. Dentro do item: uma cena `aberta` e uma `dividida` com o que ele faz.
5. Feche com `cta`.

## Regras
- Siga a ordem da fala: 1 a 5 ou 5 a 1. Em contagem regressiva, `numero` leva o que foi dito e a lista segue a ordem da fala.
- O nome do item só aparece quando é dito.
- Não invente colocação nem nota.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
