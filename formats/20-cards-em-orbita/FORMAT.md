# 20. Cards em Órbita

**Objetivo:** mostrar vários exemplos ao redor da pessoa.
**Entrada obrigatória:** uma fala que cite exemplos, posts ou ferramentas. O ideal é ter as imagens deles. Vídeo vertical, de frente, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` (como preencher cada peça) e as regras gerais do formato 13.

## Estrutura
1. A `orbita` entra quando a pessoa diz algo como “todos esses”.
2. O `leque` serve para uma lista curta, um cartão por palavra.
3. Entre um e outro, use cenas `dividida` ou `rosto`, para o efeito não cansar.
4. Feche com `cta`.

## Regras
- Órbita: de 4 a 7 cartões, por pelo menos 4 s.
- No máximo 5 peças por vídeo, sem repetir a mesma em seguida.
- Imagens só da própria pessoa ou com autorização, na pasta `assets/` do projeto.
- Os cartões passam pelo peito, nunca pelo rosto: confira `queixo` e os quadros.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
