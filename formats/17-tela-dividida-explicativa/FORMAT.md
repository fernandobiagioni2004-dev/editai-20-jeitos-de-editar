# 17. Tela Dividida Explicativa

**Objetivo:** explicar algo sem tirar o rosto da tela.
**Entrada obrigatória:** uma explicação com passos, números ou comparação. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Só cenas `dividida`, do começo ao fim, e `cta` na última.
2. Cada frase importante ganha um gráfico; varie entre `passos`, `lista`, `conversa`, `dado` e `aviso`.
3. A barra de progresso fica ligada.

## Regras
- Troque de gráfico a cada 3 a 6 s.
- Nunca deixe a parte de cima vazia por mais de 1 s.
- Não repita o mesmo tipo em cenas seguidas.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
