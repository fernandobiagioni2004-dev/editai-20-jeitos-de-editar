# Estilos

Um estilo é um arquivo `.json` com a aparência da marca. Ele serve para qualquer formato do pack.

Os estilos daqui vêm com o pacote. **Os da pessoa ficam em `.editai/estilos/`, na pasta pessoal do computador** (e as fontes dela em `.editai/fontes/`), para uma versão nova do pacote não apagar nada. É lá que o painel guarda o que for criado em "Minha marca". O motor procura primeiro lá, depois aqui.

| Chave | O que muda | Valores |
|---|---|---|
| `cores.principal` | Destaques, ícones, botões | `#rrggbb` |
| `cores.secundaria` | Rótulos e segunda barra do cronograma | `#rrggbb` |
| `cores.fundo` | Fundo do painel | `#rrggbb` |
| `cores.superficie` | Cartões | `#rrggbb` |
| `cores.texto` | Texto do painel | `#rrggbb` |
| `fontes.titulo`, `.texto`, `.tecnica` | Títulos, textos e rótulos | Arquivo em `assets/fonts/` ou `.editai/fontes/`, ou o nome de uma fonte do HyperFrames |
| `cantos` | Arredondamento | `0` reto, `1` normal, `1.6` bem redondo |
| `legenda.destaque` | Palavra forte da legenda | `etiqueta`, `cor`, `sublinhado`, `amarelo` (branca com contorno e palavra amarela), `nenhum` (só branca) |
| `legenda.tamanho` | Tamanho | 54 a 80 |
| `legenda.palavrasPorBloco` | Palavras por vez | 1 a 4 |
| `legenda.caixaAlta` | Tudo maiúsculo | `true`, `false` |
| `legenda.mostrar` | Vídeo com ou sem legenda | `true`, `false` |
| `animacao` | Entrada dos elementos | `suave` sobe, `pop` pula, `seca` aparece, `fluida` sobe devagar, sem quicar, com a câmera em leve movimento, `degraus` entra em quatro passos |
| `visual` | O desenho das peças | `normal`, `pixel` (videogame antigo; siga `docs/pixelado.md`) |
| `guia` | Instruções de ritmo e de peças só deste estilo | Caminho de um arquivo em `docs/` |
| `cinema` | Câmera viva, cursor que clica, telas em perspectiva e tremida nas batidas | `true`, `false` (o desenho parado, igual ao vídeo da página) |
| `sombra` | Quanto o rosto escurece para o texto aparecer | 0 a 1 |
| `legenda.caixa` | Tarja escura atrás da legenda, para fundo muito claro | `true`, `false` |
| `transicao` | Troca de cena | `painel` desliza, `corte` troca na hora |
| `fundoDoPainel` | Textura | `liso`, `brilho`, `grade`, `papel` (quadriculado fino) |
| `zoom` | Força do zoom no rosto | 1 (sem zoom) a 1.25 |
| `efeitosSonoros` | Volume dos efeitos | 0 a 1 |
| `soPrincipais` | Só os efeitos de troca de cena e de impacto | `true`, `false` |
| `barraDeProgresso` | Barra no topo | `true`, `false` |
| `musica`, `volumeMusica` | Trilha | Caminho do arquivo, 0 a 1 |

A cor do texto sobre a cor principal é escolhida sozinha. O motor recusa um estilo em que o texto não dá para ler.

**Quem vence:** formato, depois estilo, depois o gosto guardado da pessoa (`core/gosto.mjs`), depois `preferencias` do vídeo.
