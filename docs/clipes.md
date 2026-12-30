# Clipes de apoio

Um clipe cobre a gravação enquanto a voz continua. Use para mostrar a coisa de que a pessoa fala, esconder um corte ou descansar do rosto.

## De onde vem
1. **Da pessoa, sempre primeiro.** Cenas do produto, do lugar, da tela, um vídeo antigo. No painel, elas chegam em `clipes` (`projetos/_clipes/`).
2. **De banco livre**, só se ela concordar: Pexels, Pixabay, Mixkit, Coverr. Abra a página do clipe, leia a licença e guarde o autor. O link precisa ser o do arquivo.
3. **Nunca** de rede social, filme, série, TV ou outro criador, nem que esteja "só três segundos".

## Trazer para o projeto
`node core/clipe.mjs <arquivo ou link> <projeto> [--de 3] [--ate 8] [--nome praia] [--origem "Pexels, de Ana Lima"] [--licenca "Pexels License"]`

Ele corta, tira o som, ajusta o tamanho e anota a origem em `origens.json`. Clipe da internet sem `--origem` é recusado.

## Na cena
`{ "de": 12, "tipo": "apoio", "video": "assets/clipe-praia.mp4", "modo": "cheia" }`

- `modo`: `cheia` cobre a tela; `cima` divide com o rosto embaixo; `janela` flutua sobre a gravação. No vídeo deitado: `cheia` ou `lado`.
- `inicio`: segundo do clipe em que ele começa. O clipe precisa ser tão longo quanto a cena.
- De 1,5 a 4 segundos por clipe, e o rosto volta antes do próximo.
- O clipe mostra o que está sendo dito naquela palavra. Clipe genérico (mãos digitando, cidade à noite) piora o vídeo: prefira ficar no rosto.

## Página da internet
`node core/capturar.mjs <endereço> <projeto> [--nome estudo] [--texto "frase exata"]` fotografa uma página pública e devolve as medidas para `foto` e `marca`, na peça `noticia`. Endereço e data ficam em `origens.json`. Página com senha: peça um print. Confira na foto se o trecho é o certo antes de usar.
