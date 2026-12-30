# 06. Linha do Tempo

**Objetivo:** contar uma sequência no tempo sem a pessoa se perder.
**Entrada obrigatória:** uma fala com etapas em ordem (datas, dias, fases). Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Abra com a promessa e o total de etapas (`dado`).
2. A `trilha` fica fixa da primeira à última etapa e anda na palavra em que cada uma começa.
3. Use cenas `dividida` só nas etapas que pedem detalhe.
4. Feche com `cta`.

## Regras
- De 3 a 8 etapas.
- `quando` é o que a pessoa disse (Dia 1, 2024, Semana 2). Sem data dita, use Passo 1, Passo 2.
- Duração e preço só se foram ditos.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
