# 01. Fundo de Notícia

**Objetivo:** comentar uma novidade no mesmo dia, com a notícia atrás da pessoa.
**Entrada obrigatória:** uma fala que comente uma notícia. O ideal é ter também o print da matéria. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Só cenas `fundo`, com a peça `noticia` do começo ao fim.
2. A manchete aparece no primeiro instante; o marca-texto passa quando a pessoa diz o assunto.
3. A página rola até cada trecho um pouco antes de ele ser comentado.
4. Uma cena `dividida` pode entrar para um passo a passo.
5. Se a fala tiver pedido para seguir, feche com `cta`.

## Regras
- De 3 a 6 trechos, com até 14 palavras cada.
- Com print: use a matéria que a pessoa mandou e mostre o nome do veículo.
- Sem print: a página é um resumo da fala. Escreva `resumo da fala` em `fonte`. Nunca invente veículo, autor, data ou frase entre aspas.
- Confira os números da notícia com a pessoa antes de exportar.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
