# 15. Zoom na Palavra

**Objetivo:** dar força à fala só com a câmera.
**Entrada obrigatória:** fala com energia, rosto centralizado, gravação em 1080p ou mais. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Só cenas `aberta`, sem gráfico e sem peça fixa.
2. Em cada frase, de 1 a 2 `zooms`: fecha na palavra forte e abre no respiro.
3. O segundo zoom da frase é mais forte (`forca` 2) que o primeiro (`forca` 1).
4. Termine com a câmera aberta. O pedido para seguir fica só na fala.

## Regras
- Um zoom a cada 2 a 4 s. Mais que isso cansa.
- Zoom só em palavra com sentido, nunca em artigo ou conectivo.
- Se o rosto sair do centro durante a fala, corrija `centro`.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
