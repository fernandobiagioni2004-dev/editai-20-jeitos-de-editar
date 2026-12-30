---
name: meu-estilo
description: Cria ou ajusta o estilo visual da marca da pessoa (cores, fontes, legenda, animação, transição) para usar em qualquer formato do EditAI. Use quando ela digitar /meu-estilo, quiser os vídeos com a cara da marca dela ou mandar um print, logo ou site como referência visual.
---

# Meu estilo

Fale em português simples. Não mostre JSON nem peça códigos de cor: descubra ou proponha.

Se ela já sabe a cor, o fundo e a letra, é mais rápido no painel: `/editai`, estilo "Minha marca". Esta skill serve para tirar o estilo de um site, logo ou print, e para ajustes finos.

1. **Referência.** Peça uma destas coisas: site, logo, print do Instagram ou só uma descrição ("escuro, elegante, dourado"). Olhe de verdade a imagem ou o site. Copie o clima, nunca o logo ou a arte de outra pessoa.
   Mandou um vídeo que ela admira: `node core/referencia.mjs <vídeo>` devolve as cores, o ritmo dos cortes e uma folha de quadros. Olhe a folha para saber da letra, da legenda e do fundo, e diga o que você viu antes de criar. Tire o jeito, não a identidade: nada do vídeo entra no estilo, e o nome não cita o dono.
2. **Três perguntas**, uma mensagem só. Pergunte apenas o que ela ainda não disse; se o pedido já responde tudo (como o do montador do guia), não pergunte nada:
   - Movimento de cinema, calmo e com câmera viva (`fluida` + `painel` + `"cinema": true`, o recomendado), animado (`pop` + `painel`) ou direto (`seca` ou `pop` + `corte`)? `"cinema": true` serve para os três; `false` deixa a câmera parada.
   - Legenda discreta ou grande?
   - Fundo claro ou escuro?
3. **Arquivo.** Leia `estilos/LEIA-ME.md`, copie o estilo pronto mais próximo para `.editai/estilos/<marca>.json`, na pasta pessoal do computador (crie a pasta se não existir; nunca guarde a marca dentro do pacote), e ajuste. As cinco cores a partir de uma só: `coresDaMarca` em `core/cores.mjs`. Quer desenhos de videogame? Parta do `pixelado`. Se ela não disse o nome da marca, use `minha-marca`. Uma cor principal só. Se `<marca>.json` já existir, pergunte antes de alterar.
4. **Fonte.** Use um nome que o HyperFrames já traz (lista em `references/format.md` da skill `hyperframes`) ou um arquivo que a pessoa tenha o direito de usar, em `.editai/fontes/`.
5. **Teste.** Monte um projeto que já exista com `"estilo": "<marca>"`, em uma cópia da pasta. Se não houver nenhum, siga a skill `editai` primeiro. Tire um quadro de cada tipo de cena com o `snapshot`, olhe e corrija: texto apagado, palavra cortada, cor demais.
6. **Aprovação.** Mostre os quadros e pergunte o que mudar. Depois do sim, avise que o estilo já aparece no `/editai`.

Se ela pedir uma animação que não existe, acrescente em `ENTRADAS`, no `components/base.mjs`, e no `LEIA-ME.md`. Não mude as que já existem: outros estilos dependem delas.
