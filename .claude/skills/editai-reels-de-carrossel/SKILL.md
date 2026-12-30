---
name: editai-reels-de-carrossel
description: "Edita um vídeo no formato Reels de Carrossel do EditAI, para reaproveitar um carrossel pronto como Reels. Use quando a pessoa digitar /editai-reels-de-carrossel ou pedir um vídeo no formato Reels de Carrossel."
---

# Reels de Carrossel

O formato já está escolhido: **Reels de Carrossel** (`formats/10-reels-de-carrossel`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 10-reels-de-carrossel`: ele já começa na escolha da gravação.
2. A receita é `formats/10-reels-de-carrossel/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: as páginas do carrossel em PNG ou JPG, em ordem, e uma narração (áudio ou vídeo). Se vier em PDF, transforme cada página em imagem antes. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
