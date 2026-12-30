# Como editar no estilo Pixelado

Vale quando o `estilo` do plano (ou o estilo de onde ele nasceu) tem `"visual": "pixel"`. O roteiro continua sendo o do formato; este guia decide o ritmo e as peças.

## O jeito

Papel claro quadriculado, cartões brancos, desenhos de videogame antigo e **uma cor de destaque só**. Tudo entra seco, em poucos quadros. O rosto fica parado: no máximo um aproximar seco (`"zoom": true`). Sem música, a não ser que a pessoa tenha escolhido. A legenda já sai pronta: etiqueta escura, maiúsculas, 2 a 3 palavras, sem palavra colorida.

## Ritmo

- Troque de tela a cada 1,5 a 3,5 segundos, sempre em corte seco, no começo de uma ideia.
- Alterne quatro telas e não repita a mesma mais de duas vezes seguidas:
  1. **Dividida** (`dividida`): desenho em cima, rosto embaixo. É a mais usada, perto de metade do vídeo.
  2. **Rosto cheio** (`rosto`): gancho, opinião, virada. De 1 a 3 segundos.
  3. **Papel cheio** (`grafico`): um número, uma lista de passos, uma frase digitada.
  4. **Palco** (`grafico` com a peça `arena`): o ponto alto. **Uma por vídeo, no máximo duas**, e só com dois números que a pessoa falou.
- Nada de tela vazia: o primeiro elemento entra em até 0,5 segundo. Se a palavra dele demora, comece a cena mais tarde ou use uma peça que já nasce na tela (`digitando`, `desenho`).
- Um cartão que entra precisa de 1 segundo na tela. Se a cena acaba antes, adiante o `em` dele.

## Qual peça para qual fala

| A pessoa... | Use |
|---|---|
| cita uma coisa, uma ferramenta, uma ideia | `desenho`, com o desenho mais próximo |
| revela um segredo, um presente, um truque | `desenho` com `"sprite": "bau"` (o baú abre na palavra) |
| lê um pedido, uma pergunta, um comando | `digitando` |
| diz um total ("50 perguntas") | `quadradinhos` |
| diz que um número caiu ou subiu | `moedas` |
| compara dois números | `arena` |
| fala de custo, limite ou exagero, sem número | `medidor` |
| lista de 2 a 5 coisas, ou passos | `tirinha` |
| diz "sem isso, sem aquilo" | `tirinha` com `riscar` |
| apresenta uma equipe, um pacote, um conjunto | `turma` |
| cita uma notícia, um estudo ou um post, e existe a imagem | `recorte` |
| pede para seguir e comentar | `seguir`, sempre a última cena |

As chaves de cada peça estão em `docs/pecas.md`, em "Peças do estilo Pixelado". As peças dos outros estilos também funcionam aqui, mas prefira estas.

## Cuidados

- Número na tela é sempre um que a pessoa disse. `medidor` não mostra número de propósito.
- Não copie personagem de jogo, de marca ou de outro criador. Precisa de um desenho que não existe? Acrescente em `SPRITES`, no `components/pixel.mjs`: linhas do mesmo tamanho, contorno `k`, de 8 a 12 quadradinhos de largura.
- Exemplo inteiro: `docs/exemplo-pixelado.json`, um vídeo de 70 segundos com 21 cenas.
