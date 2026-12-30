# 12. YouTube Explicativo

**Objetivo:** explicar um assunto em um vídeo deitado, com capítulos e gráficos.
**Entrada obrigatória:** uma gravação com fala. Deitada é melhor; em pé também serve (a pessoa fica sempre no quadro).
**Saída:** MP4 1920×1080, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md`.

## Preparo
Corte com `--deitado` se a gravação for deitada. Monte com `node core/montar-horizontal.mjs <nome>`.

## Estrutura
1. `pessoa`: a promessa do vídeo, em até 10 segundos.
2. `capitulos`: a linha no alto mostra em que parte o vídeo está.
3. Abra cada capítulo em `grafico`, com a peça `capitulo`.
4. `lado`: o conteúdo ocupa a esquerda e a pessoa fica no quadro da direita.
5. Volte para `pessoa` no resumo e no fechamento.

## Regras
- Não passe de 15 segundos no mesmo desenho de tela.
- De 3 a 6 capítulos, com nome de até 4 palavras.
- Gráfico só com o que foi dito.
- Na exportação saem também a legenda em arquivo (`.srt`) e os capítulos prontos para a descrição (`-capitulos.txt`). O YouTube só aceita capítulos se forem 3 ou mais, o primeiro no zero e cada um com pelo menos 10 segundos.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
