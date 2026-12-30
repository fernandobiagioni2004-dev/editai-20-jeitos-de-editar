---
name: editai-podcast-multicam
description: "Edita um vídeo no formato Podcast Multicam do EditAI, para transformar uma conversa gravada com duas câmeras em um corte vertical. Use quando a pessoa digitar /editai-podcast-multicam ou pedir um vídeo no formato Podcast Multicam."
---

# Podcast Multicam

O formato já está escolhido: **Podcast Multicam** (`formats/09-podcast-multicam`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 09-podcast-multicam`: ele já começa na escolha da gravação.
2. A receita é `formats/09-podcast-multicam/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: um vídeo de cada pessoa, da mesma conversa, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
