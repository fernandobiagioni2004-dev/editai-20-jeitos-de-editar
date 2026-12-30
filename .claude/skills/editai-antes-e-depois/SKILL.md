---
name: editai-antes-e-depois
description: "Edita um vídeo no formato Antes e Depois do EditAI, para mostrar uma mudança de um jeito que se entende sem som. Use quando a pessoa digitar /editai-antes-e-depois ou pedir um vídeo no formato Antes e Depois."
---

# Antes e Depois

O formato já está escolhido: **Antes e Depois** (`formats/04-antes-e-depois`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 04-antes-e-depois`: ele já começa na escolha da gravação.
2. A receita é `formats/04-antes-e-depois/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala com um antes e um depois, ou duas fotos da mesma coisa. Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
