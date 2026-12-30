# 08. Tier List

**Objetivo:** dar nota para vários itens e deixar quem assiste com vontade de discordar.
**Entrada obrigatória:** uma fala que dê a nota de cada item (S, A, B, C, D ou F). Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` e as regras gerais do formato 13.

## Estrutura
1. Gancho em `rosto`: o que vai ser classificado.
2. Uma cena `dividida` só, com o `ranking`, do primeiro ao último item. O cartão aparece grande quando o item é dito (`em`) e vai para a linha quando a nota é dita (`vai`).
3. Ranking completo em `grafico`, com `"pronto": true`, no fim.
4. Feche na pessoa, perguntando o que mudaria de lugar.

## Regras
- A nota é a que a pessoa falou. Nunca dê nota por ela.
- De 4 a 10 itens, até 3 por linha. Nome com até 3 palavras.
- Deixe o melhor item para o final.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
