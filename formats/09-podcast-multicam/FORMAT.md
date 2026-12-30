# 09. Podcast Multicam

**Objetivo:** transformar uma conversa gravada com duas câmeras em um corte vertical.
**Entrada obrigatória:** um vídeo de cada pessoa, da mesma conversa, com som.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

Vale também `docs/pecas.md` e as regras gerais do formato 13.

## Preparo
Em vez do corte normal, rode `node core/juntar-cameras.mjs <nome> ana=entrada/ana.mp4 rui=entrada/rui.mp4`. Ele sincroniza as câmeras pelo som, mostra quem está falando, divide a tela nas trocas rápidas e anota quem disse cada palavra. Câmera deitada: `ana=entrada/ana.mp4@0.4` diz onde a pessoa está na largura.

Qualidade: acrescente `--lado` e `--fps`, como no corte comum. Para tirar uma frase, rode o mesmo comando com `--remover-palavras 40-52`, nunca o `cortar.mjs` direto: assim continua anotado quem disse cada palavra.

Leia o que ele responde: se disser que cada câmera só tem a própria voz, confirme com a pessoa que as duas gravações começaram juntas.

## Estrutura
1. No plano, `pessoas` liga cada nome ao que aparece na tela. Sem `cenas`, a troca de câmera pronta é usada, com um enquadramento mais fechado a cada duas trocas.
2. Comece pela pergunta ou pela frase mais forte da conversa.
3. De 30 a 60 segundos: um assunto só.

## Regras
- Mostre sempre quem está falando.
- Nunca junte uma pergunta com a resposta de outra.

## Aparência
Vem de `estilos/<nome>.json`. O formato não define cor, fonte nem jeito de animar.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
