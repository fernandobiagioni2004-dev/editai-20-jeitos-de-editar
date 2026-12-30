# 13. Reels de Negócio

**Objetivo:** transformar uma fala direta para a câmera em um vídeo vertical que explica enquanto a pessoa fala.
**Entrada obrigatória:** vídeo do apresentador, de frente, com som. **Opcional:** foto de perfil e @, música.
**Saída:** MP4 1080×1920, 30 fps, por volta de −15 LUFS.

## Os três layouts

| Layout | O que mostra | Quando usar |
|---|---|---|
| `rosto` | Rosto cheio | Gancho, opinião, virada, aviso. Aceita `atras` (palavra gigante atrás da cabeça) **ou** `etiquetas`, nunca os dois na mesma cena |
| `dividida` | Gráfico em cima, rosto embaixo | Explicação. É o layout principal |
| `grafico` | Só o gráfico | Tempo, comparação e CTA. Use por 1,3 a 4,5 s |

## Ritmo
- Troque de cena a cada 2 a 4,5 s. Uma lista longa pode chegar a 6,5 s, se ganhar um item por vez.
- Rosto sem apoio visual: no máximo 3,5 s. Passou disso, use zoom ou etiqueta.
- Não repita o mesmo gráfico em cenas seguidas.
- Palavra atrás da cabeça: no máximo 2 por vídeo, com até 11 letras.

## Qual gráfico usar

| A fala traz | Gráfico (`tipo`) |
|---|---|
| Pessoas, reunião, equipe | `chamada` |
| 1 a 3 termos curtos, ou uma ideia negada (`riscar`) | `etiquetas` |
| Entregas, requisitos, itens | `lista` (3 ou 4 itens) |
| Prazo, etapas no tempo | `cronograma` |
| Pergunta e resposta | `conversa` (1 ou 2 balões, até 6 palavras cada; o segundo só se a fala trouxer a resposta) |
| Processo, origem e destino | `passos` (3 itens) |
| Antes e agora, duas opções | `comparacao` |
| Pedido para seguir | `cta`, sempre a última cena; comece 1 s antes da palavra do `clique`. Se a pessoa pedir um comentário, use `comente`: `{ "texto": "SKILL", "em": 150 }`, com 2 s de sobra na tela |

Sem um motivo na fala, não coloque gráfico.

## Legenda
- Até 3 palavras por bloco; cada palavra aparece quando é dita.
- `destaques`: uma palavra a cada 1 ou 2 frases, sempre a que carrega o sentido.
- Corrija erros da transcrição em `correcoes`. Nunca mude o que a pessoa disse. Se uma palavra virou várias ("com a mental" → "comenta"), escreva a certa na primeira e deixe as outras vazias (`""`).

## Som
Efeitos baixos, no máximo um a cada 0,8 s. Música desligada por padrão.

## Restrições
- Não invente número, nome, data ou resultado. Textos de exemplo no gráfico precisam ser genéricos.
- Não cubra olhos nem boca.
- Fala médica precisa da revisão de um profissional.

## Personalização
A aparência não faz parte do formato: ela vem de `estilos/<nome>.json`, indicado em `estilo` no `plano.json`. Use `preferencias` só para uma exceção neste vídeo. Todas as opções estão em `estilos/LEIA-ME.md`.

## Igual ao da página
Para vídeo curto com o desenho exato do exemplo, parta de `modelo.json` e siga `docs/modelos.md`.
