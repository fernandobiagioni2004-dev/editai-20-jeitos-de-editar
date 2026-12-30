# 14. Legenda Encaixada

**Objetivo:** fazer a legenda virar o desenho do vídeo.
**Entrada obrigatória:** fala com frases curtas e fortes, e espaço livre acima da cabeça. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Escolha de 8 a 14 `frases` por 40 s. As outras partes usam a legenda comum.
2. Em cada uma, a palavra `forte` é a que carrega o sentido.
3. Alterne `cima` e, de vez em quando, `baixo`.
4. Quase nada de gráfico: a tipografia é o formato.
5. Feche com `cta`.

## Regras
- De 2 a 8 palavras por frase.
- A palavra forte tem até 10 letras; maior que isso ela encolhe.
- Não use frase em cima junto com `atras` ou peça fixa.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
