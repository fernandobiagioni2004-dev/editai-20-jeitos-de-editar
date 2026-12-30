# 11. Cortes de Vídeo Longo

**Objetivo:** tirar vários vídeos curtos de uma gravação longa.
**Entrada obrigatória:** um vídeo longo com fala (aula, live, podcast), deitado ou em pé.
**Saída:** um MP4 1080×1920 para cada corte.

Vale também `docs/pecas.md` e as regras gerais do formato 13.

## Preparo
1. Rode o corte uma vez no vídeo inteiro (projeto `<nome>-inteiro`) só para ler a transcrição.
2. Leia tudo e dê uma nota de 0 a 10 a cada trecho candidato, somando: gancho nos primeiros 3 segundos (0 a 3), faz sentido sozinho (0 a 3), uma ideia só com final (0 a 2), algo concreto: número, exemplo ou história (0 a 2). Guarde em `projetos/<nome>-inteiro/ranking.json`: `inicio`, `fim`, `titulo`, `nota`, `motivo`. Dois trechos não podem repetir a mesma ideia.
   Mostre os melhores à pessoa, do maior para o menor, com a primeira frase, a última e o porquê em uma linha. Espere ela escolher. Abaixo de 6, não sugira: diga que a gravação rendeu menos.
3. Para cada trecho escolhido: `node core/cortar.mjs entrada/<video> <nome>-1 --trecho 12-48 --reaproveitar <nome>-inteiro`. A transcrição é aproveitada e o recorte segue o rosto sozinho; com duas pessoas no quadro, mostra quem fala. Ficou torto: prenda com `--centro 0.5`, o lugar do rosto na largura, de 0 a 1. Se o rosto ficar grande demais, acrescente `--moldura`: a imagem fica no meio, sobre um fundo desfocado.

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
