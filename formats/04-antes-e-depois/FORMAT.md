# 04. Antes e Depois

**Objetivo:** mostrar uma mudança de um jeito que se entende sem som.
**Entrada obrigatória:** uma fala com um antes e um depois, ou duas fotos da mesma coisa. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. Abra com o resultado, em cena `rosto`.
2. A `cortina` é a peça central: o depois cobre o antes na palavra em que a pessoa diz a mudança.
3. Com fotos, use `parar` entre 0.4 e 0.6 para os dois lados ficarem à mostra.
4. Depois da cortina, uma cena `rosto` com o ganho em uma etiqueta.
5. Feche com `cta`.

## Regras
- No máximo 2 cortinas por vídeo.
- O antes fica na tela por pelo menos 1,5 s.
- Resultado em número só se foi dito. Foto de pessoa só com autorização dela.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
