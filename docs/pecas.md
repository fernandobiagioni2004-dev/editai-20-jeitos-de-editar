# Peças que os formatos usam

Tudo é citado pelo **número da palavra**, nunca por segundos. Os gráficos do formato 13 (`lista`, `passos`, `etiquetas`, `conversa`, `comparacao`, `cta`...) funcionam em todos os formatos.

## Cenas

| `tipo` | O que mostra |
|---|---|
| `rosto` | Rosto cheio |
| `aberta` | A gravação inteira, com espaço livre acima da cabeça para uma peça fixa ou uma frase |
| `fundo` | A pessoa recortada na frente de uma página. Só com a peça `noticia` |
| `dividida` | Gráfico em cima, rosto embaixo |
| `grafico` | Só o gráfico |
| `inteira` | A gravação como veio, sem medir o rosto. Para duas câmeras e cortes de vídeo longo |
| `apoio` | Um clipe enquanto a voz continua. `video` e `modo` (`cheia`, `cima`, `janela`). Veja `docs/clipes.md` |
| `reacao` | A pessoa em cima e o vídeo comentado embaixo. Precisa de `comentado` no plano (formato 02) |

Em `fundo`, `"lado": "esquerda"` ou `"direita"` deixa a pessoa pequena no canto. Em qualquer cena, `alturaLegenda` muda a altura da legenda, em pixels a partir do alto.

A cena `aberta` precisa de espaço livre acima da cabeça: grave com pelo menos um quarto da tela livre.

Na `dividida`, `"cabecaNaFrente": true` põe a cabeça por cima da borda do painel, com efeito de profundidade. Demora mais, porque recorta a pessoa.

## Capa e som que cresce (na raiz do plano)
- `"capa": { "texto": "Pare de pagar por isso", "forte": "Pare", "posicao": "baixo" }`: o primeiro quadro vira a capa do vídeo e sai também em imagem. Até 7 palavras. `posicao`: `baixo` ou `alto`, longe do rosto.
- `"crescente": 42`: um som sobe até a palavra 42. Uma vez por vídeo, na virada mais forte.

## Peça fixa (`fixos`, na raiz do plano)
Fica na tela da palavra `de` até a palavra `ate`, passando por várias cenas. Ela aparece nas cenas `aberta` e some sozinha atrás do painel nas outras. Não pode passar por cena `rosto`.

| `tipo` | Campos |
|---|---|
| `carimbo` | `texto` (a afirmação), `em` (palavra em que o carimbo cai), `veredito`: `mito` ou `verdade` |
| `placar` | `itens`: `numero`, `texto`, `detalhe`, `em` |
| `trilha` | `itens`: `quando`, `texto`, `detalhe`, `em` |
| `marcador` | `titulo`, `itens`: `texto`, `em` (quando é marcado). Até 5 itens |
| `comentario` | `arroba`, `texto` |
| `gancho` | `texto`, `forte` (pedaço do texto na cor da marca). Título preso no alto; também funciona em cena `inteira` |
| `vidro` | `itens` (1 ou 2): `texto`, `em` e um destes: `frase`; `valor` com `prefixo`, `sufixo` e `de` (total, mostra uma barra); `barras`: `texto`, `valor`, `rotulo` |

## Peças atrás da pessoa
Também vão em `fixos`, com `de` e `ate`. O motor recorta a pessoa e põe por cima. O recorte é a parte mais demorada da montagem: conte com vários minutos para um vídeo de 45 s. Ele fica salvo e só é refeito se o começo ou o fim da peça mudar.

| `tipo` | Campos | Cena |
|---|---|---|
| `noticia` | `nome`, `fonte`, `chapeu` e `trechos`: `texto`, `marca` (pedaço exato do texto que recebe o marca-texto), `em`. O primeiro trecho é a manchete | `fundo` |
| `noticia` com print | `foto`, `proporcao` (altura ÷ largura), `trechos`: `em`, `x`, `y` (0 a 1, centro do trecho), `escala`, `marca`: [esquerda, topo, largura, altura] de 0 a 1 | `fundo` |
| `telas` | `itens`: `titulo`, `icone`, `em` e um destes: `linhas` (`texto`, `icone`, `em`; até 3), `baloes` (`de`: `pessoa` ou `ia`, `texto`, `em`; até 2), `valor` + `texto` | `aberta` |
| `orbita` | `em`, `volta` (segundos por volta, 8 a 12), `itens` (4 a 7): `foto` ou `icone` + `texto`, e `destaque` | `aberta` |
| `leque` | `itens` (3 a 6), iguais aos da órbita. `em` na peça abre todos juntos; `em` em cada item abre um por vez | `aberta` |

Não misture com palavra atrás da cabeça nem com gráfico na mesma cena.

## Gráficos de cena novos

| `tipo` | Campos | Cena |
|---|---|---|
| `cortina` | `antes` e `depois`: `rotulo` e `icone` + `texto` + `detalhe`, ou `foto` (`assets/...`); `em`; `parar` de 0 a 1 deixa os dois lados à mostra | `dividida` ou `grafico` |
| `numero` | `numero`, `texto`, `em` | `grafico` |
| `dado` | `valor`, `prefixo`, `sufixo`, `texto`, `em` | `dividida` ou `grafico` |
| `aviso` | `icone`, `texto`, `em` | `dividida` ou `grafico` |

| `ranking` | `itens` (4 a 10): `texto`, `icone`, `nota` (S, A, B, C, D ou F), `em` (aparece), `vai` (desce para a linha). Item sem `em` já começa no lugar. `notas` troca as linhas | `dividida` ou `grafico` |
| `carrossel` | `arroba`, `foto` (perfil), `proporcao` (altura ÷ largura da página, padrão 1,25), `paginas`: `foto`, `em`, `foco` (`x`, `y` de 0 a 1, `escala`, `em`) | `grafico` |
| `capitulo` | `numero`, `texto` | `grafico` |

Na `cortina`, `"emPe": true` serve para fotos verticais, como quadros de um vídeo.

## Cenas que mostram a coisa

Funcionam em `dividida` e `grafico`, em qualquer estilo, em pé e deitado. Com números ou textos inventados para ilustrar, ponha `"exemplo": true`: aparece a etiqueta.

| `tipo` | Quando | Campos |
|---|---|---|
| `busca` | "As pessoas procuram...", "eu pesquisei" | `titulo?`, `texto`, `em`, `ate` (palavra em que termina de digitar), `resultados` (até 2): `texto`, `detalhe?`, `em?` |
| `menus` | "Vai em configurações, conectores..." | `titulo?`, `itens` (até 5): `texto`, `icone?`, `em` (o clique) |
| `postagem` | Um post, um comentário, uma curtida | `arroba`, `texto`, `em`, `curte?`, `foto?`, `perfil?`, `curtidas?` |
| `planilha` | Gastos, preços, comparações com números | `titulo?`, `colunas` (até 4), `linhas` (até 5): `celulas`, `em`; `destaque?`: `linha`, `coluna` (contam do 0), `em` |
| `barras` | "O dobro", "caiu de 6 para 1" | `titulo?`, `itens` (2 a 4): `texto`, `valor`, `em`; `prefixo?`, `sufixo?`, `forte?` |
| `agenda` | Datas, prazo, frequência | `titulo?`, `comeca` (dia da semana do dia 1; 0 é domingo), `dias`, `itens`: `dia`, `em`. Em pé, só em `grafico` |
| `avisos` | Mensagens e lembretes chegando | `titulo?`, `itens` (até 4): `nome`, `texto?`, `icone?`, `em` |
| `documento` | Contrato, lei, e-mail, trecho lido | `titulo?`, `trechos`: `texto`, `em?` (marca-texto); `fonte` |

## Peças do estilo Pixelado

Só para estilos com `"visual": "pixel"`. Quando usar cada uma: `docs/pixelado.md`. `sprite` é o nome de um desenho: robo, bicho, moeda, bau, brilho, pasta, monitor, imagem, camera, tomada, aviao, coracao, estrela, trofeu, lampada, relogio, livro, balao, celular, feliz, bravo, cadeado, fogo, foguete, lapis, muro.

| Peça | Chaves | Cena |
|---|---|---|
| `desenho` | `sprite`, `texto`, `em`, `etiqueta?`, `titulo?` | `dividida`, `grafico` |
| `digitando` | `texto`, `em`, `ate` (palavra em que termina), `titulo?`, `sprite?` (ou `false`), `sinal?` (`false` tira o >) | as duas |
| `quadradinhos` | `valor` (até 100), `em`, `titulo?`, `acesos?` | as duas |
| `moedas` | `de`, `para`, `em`, `muda` (palavra da virada), `titulo?`, `prefixo?`, `sufixo?` | as duas |
| `medidor` | `titulo`, `em`, `ate?`, `sprite?` | as duas |
| `tirinha` | `itens` (2 a 5): `sprite`, `texto`, `em`, `riscar?`; `titulo?` | as duas; com 4, melhor em `grafico` |
| `turma` | `texto`, `sub?`, `sprite?`, `itens`: `texto`, `em` | as duas |
| `recorte` | `foto`, `em`, `texto?`, `titulo?`, `sprite?`, `posicao?` | as duas |
| `seguir` | `arroba`, `clique`, `foto?`, `comente?`: `texto`, `em`; `direct?` | `dividida` |
| `arena` | `titulo`, `itens` (2): `texto`, `valor`, `sufixo?`, `em`; `vence?` (0 ou 1), `escala?` | só `grafico`, em pé |

## Palavra repetida
Na palavra atrás da cabeça, `"atras": { "texto": "GRÁTIS", "em": 12, "repete": true }` empilha três linhas.

## Vídeo deitado
`node core/montar-horizontal.mjs <nome>` usa as cenas `pessoa`, `lado` e `grafico`, `apoio` (`modo`: `cheia` ou `lado`), os mesmos gráficos e `capitulos`: `de`, `titulo` (formato 12). Na cena `pessoa`, um `grafico` com `"cartao": "esquerda"` ou `"direita"` aparece pequeno ao lado, sem dividir a tela.

## Zoom que fecha e abre
Na cena: `"zooms": [{ "em": 31, "ate": 36, "forca": 1 }]`. Fecha na palavra `em` e abre depois da palavra `ate`. `forca` 2 é o dobro. Sem `ate`, o zoom é seco e fica.

## Frase encaixada (`frases`, na raiz do plano)
`{ "de": 19, "ate": 26, "forte": 23, "lugar": "cima" }`. A palavra `forte` fica gigante e o resto se monta em volta. `cima` só em cena `aberta`; `baixo` serve em qualquer cena com rosto. A legenda comum some sozinha nesse trecho.

## Regras que valem para todos
- Números, nomes e datas: só os que a pessoa disse.
- Nenhuma cena com menos de 0,8 s.
- `cta` é a última cena, exceto no formato 15.
- Regras de legenda, som e correções: `formats/13-reels-de-negocio/FORMAT.md`.

## Cenas sob medida (qualidade alta)

As peças prontas são genéricas. Para o vídeo parecer feito à mão, desenhe a coisa de que a pessoa está falando, em `projetos/<nome>/cenas.mjs`. O motor carrega esse arquivo sozinho: cada função exportada vira um `grafico.tipo` do `plano.json`. Exemplo pronto para copiar: `docs/cenas-exemplo.mjs`.

1. **Mostre o objeto real.** Falou de um site: a página, na janela. De um estudo: a página do estudo. De um post: o post. De um caminho de menus: a tela, com o cursor clicando.
2. **Cada palavra importante dispara algo.** Use `t(numero)` para casar o movimento com a fala.
3. **Uma cena, uma câmera.** Ações seguidas na mesma tela ficam em um plano só, com a câmera indo ao ponto certo.
4. **Nada parado e nada vazio.** Troca de cena a cada 1,5 a 4 segundos; mais longo só se a cena muda por dentro.
5. **Exemplo inventado leva a etiqueta "exemplo".** Número só com fonte conferida.

Ferramentas em `components/cinema.mjs`: `janela`, `camera` e `foco`, `giro`, `cursor` e `anda`, `digitado` e `digita`, `palavra`, `risca`, `carinha`. No plano, `"semLegenda": true` esconde a legenda na cena que já escreve a fala. No estilo: `legenda.caixa` (tarja escura na emenda) e `sombra` (0 a 1, quanto escurecer o rosto).
