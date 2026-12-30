# Modelos: o desenho exato da página do EditAI

Cada formato tem um modelo que refaz, elemento por elemento, o vídeo de exemplo da página. O aluno troca os textos, os tempos, o estilo e a pessoa.

## Quando usar
- **Modelo** (`node core/modelo.mjs <nome>`): vídeo curto, até uns 20 s, ou quando a pessoa pede "igual ao da página". A sequência é a do modelo.
- **Montagem livre** (`node core/montar.mjs <nome>`, `docs/pecas.md`): fala longa, com muitas cenas em ordem própria.

## Como fazer
1. Corte a gravação como sempre (`core/cortar.mjs`).
2. Copie `formats/<formato>/modelo.json` para `projetos/<nome>/plano.json`.
3. Troque `dados` pelo que a pessoa disse. Nunca deixe os textos ou números do exemplo.
4. Apague `duracao` e `mudo`. Em `momentos`, use o número da palavra falada. `"3.4s"` (segundos) também vale.
5. Em `legendas`, cada bloco é `{ "texto": "Ela corta *as pausas*", "palavra": 12 }`. `palavra` é o número da primeira; sem ela, continua de onde parou. `[x]` vira a caixa colorida e `*x*` a palavra colorida. Uma palavra escrita para cada palavra falada.
6. Ponha `"pessoa": "gravacao"`. O rosto já foi medido no corte; só escreva `"rosto": { "topo", "queixo", "centro" }`, em pixels do vídeo cortado, se ficar torto. O recorte da pessoa é feito na primeira vez e demora.
7. `node core/modelo.mjs <nome>`, depois a conferência e a prévia de sempre.

Fala com mais de uns 20 s: escolha uma parte com `--remover` no corte, em vez de esticar o modelo. Com gravação, a legenda ganha uma sombra atrás, para dar leitura mesmo com roupa clara.

`"marca": "@fulano"` troca o logo do canto; `"marca": false` tira. `"virada": false` tira a faixa de luz do fim.

## Estilo de fundo claro
Em estilo com fundo claro, a legenda e o logo ganham uma placa clara atrás, para dar leitura em cima da roupa. O motor faz isso sozinho.

## Câmera e cursor
Com `"cinema": true` no estilo, cada modelo ganha câmera que se aproxima do que está sendo dito, cursor que clica, telas em perspectiva e uma tremida nas batidas. A direção de cada formato está em `components/modelos/cine.mjs` e segue os mesmos `momentos` do plano: trocou os tempos, a câmera acompanha. Sem `cinema` e sem `fluida`, o modelo sai igual ao vídeo da página. Para desligar só neste vídeo: `"preferencias": { "cinema": false }`.

## O que cada um pede

### 01 Fundo de notícia: a página da notícia atrás da pessoa, com rolagem, marca-texto e círculo à mão.
dados: { site, abas, abaAtiva, assunto, titulo[], resumo[], autor, data, legendaDaFoto, texto1[], marcadas:[linhas], frase, frasePe, texto2[] }
Momentos: rolar, marca, rolar2, circulo, perto.

### 02 React lado a lado: o vídeo comentado em cima, a pessoa embaixo; ela pausa, aponta o detalhe e solta de novo.
dados: { barras:[7 alturas 0..1], alvo: índice, tempo:[ini,fim,total] }
Momentos: pausa, aponta, solta.

### 03 Mito ou verdade: cartão com a frase; o carimbo bate e o cartão troca.
dados: { rotulo, itens:[{ frase:[linhas], selo:"MITO", falso:true }, ...] }
Momentos: entra, carimbo.

### 04 Antes e depois: duas imagens com o mesmo enquadramento e uma régua que corre entre elas.
dados: { antes, depois } nomes de imagens em assets/ do projeto; sem elas, usa a sala desenhada. rotulos:["ANTES","DEPOIS"]
Momentos: revela, termina, acende, compara, volta.

### 05 Lista com contador: número gigante em contorno atrás da pessoa, que muda de lado a cada item.
dados: { rotulo, itens:[{ n:5, texto:["Áudio","[abafado]"], lado:"d|e|c" }] }
Momentos: itens.

### 06 Linha do tempo: a régua corre e o marco do ano aparece em cima da pessoa.
dados: { marcos:[{ ano, titulo:[linhas], icone, digita? }] } o último vem preenchido
Momentos: marcos.

### 07 Checklist: cada item é marcado quando é dito.
dados: { rotulo, titulo, itens:[...] }
Momentos: marca, fim.

### 08 Formato ranking: cada ficha sai da bandeja, cresce no centro e cai na faixa certa.
dados: { titulo, faixas:["S","A",...], itens:[{ nome, faixa, apaga? }] }
Momentos: pega, solta.

### 09 Podcast multicâmera: plano aberto e câmeras fechadas trocam conforme quem fala.
dados: { cenas:["aberta","1","2","1p","aberta"], inicio:"00:24:13:21" }
Momentos: cortes, noar.

### 10 Reels de carrossel: a capa do carrossel vira vídeo em tela cheia, sem pessoa, e volta a ser carrossel.
dados: { capa:{ n, linhas[] }, arraste, sinal:"SINAL", itens:[{ titulo[], cena:"perfil|destaques|fixado", ... }] }
Momentos: play, abre, itens, detalhe, fecha.

### 11 Cortes de vídeo longo: a IA varre o vídeo, marca os trechos e cada um vira um vertical.
dados: { tituloAntes, tituloDepois (com *cor*), duracao:"1:12:40", trechos:[{ ini, fim (0 a 1), tempo }], escolhido: índice }
Momentos: varre, acaba, voa, troca, destaca, abre.

### 12 YouTube explicativo (deitado): capítulos embaixo, pessoa de um lado e o painel do assunto do outro.
dados: { capitulos[], materia, titulo[] (com *cor*), funil:[{nome}], curva:{ pontos:[3 nomes], alerta }, }
Momentos: capitulos, titulo, funil, curva, circulo.

### 13 Reels de negócio: rosto, painel da jornada, palavra atrás da cabeça e cartão do convite, com barra de capítulos.
dados: { jornada:{ titulo, passos:[3 nomes] }, palavra, convite:{ titulo[], mensagem } }
Momentos: painel, passos, rosto, palavra, convite, mensagem, fim.

### 14 Legenda encaixada: a frase ocupa a largura toda e a palavra forte passa por trás da cabeça.
dados: { quadros:[{ cima, forte, corForte?, baixo, modo:"normal|destaque|final" }] }
Momentos: quadros.

### 15 Zoom na palavra: marcas de foco seguem o rosto; o zoom entra na palavra forte e volta devagar.
dados: { zooms: [[1.4, 1.6]] } fator de cada zoom
Momentos: zoom, volta.

### 16 Resposta a comentário: o comentário vira um adesivo, ganha grifo e um certo, encolhe e descola no fim.
dados: { usuario, linhas[], grifo: linha grifada }
Momentos: entra, grifa, certo, encolhe, descola.

### 17 Tela dividida explicativa: o quadro em cima explica enquanto a pessoa fala embaixo.
dados: { quadros:[3 títulos], passos:[{ nome, sub, icone }], numero, rotulo:[2], pilhas:[até 4], selo }
Momentos: passos, resumo, numero, caixa, monta, pilhas, selo.

### 18 Telas em profundidade: três janelas flutuam atrás; a que está sendo falada vem para a frente.
dados: { agenda:{ titulo, mes, inicio, hoje, marcados:[[dia, hora]] }, conversa:{ titulo, estado, falas:[3], campo }, painel:{ titulo, periodo, rotulo, de, ate, barras:[0 a 1] } }
Momentos: entra, agenda, marca, conversa, falas, painel, conta, sai.

### 19 Widgets de vidro: cartões translúcidos em volta da pessoa mostram os números na hora da fala.
dados: { linha:{ titulo, valor }, barras:{ titulo, antes, valor }, anel:{ titulo[], valor, meta } }
Opcionais: `linha.sufixo` ("%"); `barras.sufixo` ("mil") e `barras.de` (número antes da mudança, com o momento `muda`); `anel.sufixo` ("x"), `anel.nota` (no lugar da meta) e `anel.parte` (0 a 1).
Momentos: linha, barras, anel, destaque, sai.

### 20 Cards em órbita: os posts giram em volta da pessoa, juntam, abrem em leque e um é escolhido.
dados: { cards:[até 6 { tipo:"texto|numero|lista|foto|frase|grafico", selo, numero, linhas[] }], leque: ordem dos cards, escolhido: índice }
Momentos: entra, giros, junta, abre, pega, fecha, volta.
