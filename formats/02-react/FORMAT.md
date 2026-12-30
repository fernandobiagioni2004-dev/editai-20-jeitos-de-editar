# 02. React

**Objetivo:** comentar um vídeo mostrando o original e a reação ao mesmo tempo.
**Entrada obrigatória:** (1) a gravação da pessoa assistindo e comentando, de fone de ouvido; (2) o vídeo comentado, que ela tem autorização para usar.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` e as regras gerais do formato 13.

## Preparo
1. Corte a gravação da pessoa com `--inteiro`: as pausas são o lugar em que o vídeo comentado toca.
2. Transcreva o vídeo comentado (corte com `--inteiro` em um projeto à parte) e copie para o projeto: `assets/comentado.mp4` e `palavras-comentado.json`.
3. No plano, `comentado.tocar` diz depois de qual palavra cada trecho toca e quais segundos do vídeo comentado são. O trecho precisa caber na pausa: o motor avisa quando não cabe.

## Estrutura
1. Cena `reacao`: pessoa em cima, vídeo comentado embaixo. O original toca nas pausas e congela, com o símbolo de pausa, quando ela fala.
2. Cena `rosto` ou `aberta` nos comentários mais fortes: a pessoa ocupa a tela.
3. Volte para `reacao` antes de o próximo trecho tocar.
4. Feche na pessoa, com uma pergunta.

## Regras
- Só use vídeo com autorização do dono ou da própria pessoa. Pergunte antes de começar.
- Nunca corte o original de um jeito que mude o que ele disse.
- A legenda da pessoa sai na cor da marca; a do original, em branco.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
