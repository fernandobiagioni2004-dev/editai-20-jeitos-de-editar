# 11. Cortes de Vídeo Longo

**Objetivo:** tirar vários vídeos curtos de uma gravação longa.
**Entrada obrigatória:** um vídeo longo com fala (aula, live, podcast), deitado ou em pé.
**Saída:** um MP4 1080×1920 para cada corte.

Vale também `docs/pecas.md` e as regras gerais do formato 13.

## Preparo
1. Rode o corte uma vez no vídeo inteiro (projeto `<nome>-inteiro`) só para ler a transcrição.
2. Sugira de 3 a 5 trechos de 10 a 60 segundos. Cada um precisa de gancho no começo, uma ideia só e um final. Mostre à pessoa o começo e o fim de cada um e espere ela escolher.
3. Para cada trecho escolhido: `node core/cortar.mjs entrada/<video> <nome>-1 --trecho 12-48 --centro 0.5`. `--centro` é onde o rosto está na largura do vídeo deitado, de 0 a 1. Se o rosto ficar grande demais, acrescente `--moldura`: a imagem fica no meio, sobre um fundo desfocado.

## Estrutura
1. `gancho` fixo no alto, do começo ao fim: quem chega no meio entende o assunto.
2. Cenas `inteira`, trocando o zoom a cada frase.
3. Sem `cta` montado: termine na última frase forte.

## Regras
- O corte precisa fazer sentido sozinho, sem "como eu disse antes".
- O gancho usa as palavras da pessoa. Nunca prometa o que o trecho não entrega.
- Exporte um por vez ou todos, depois da aprovação.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
