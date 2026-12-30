---
name: editai-mito-vs-verdade
description: "Edita um vídeo no formato Mito vs Verdade do EditAI, para derrubar ou confirmar uma crença em segundos. Use quando a pessoa digitar /editai-mito-vs-verdade ou pedir um vídeo no formato Mito vs Verdade."
---

# Mito vs Verdade

O formato já está escolhido: **Mito vs Verdade** (`formats/03-mito-vs-verdade`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 03-mito-vs-verdade`: ele já começa na escolha da gravação.
2. A receita é `formats/03-mito-vs-verdade/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala que responda a pelo menos uma afirmação. Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
