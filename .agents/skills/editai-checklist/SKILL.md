---
name: editai-checklist
description: "Edita um vídeo no formato Checklist do EditAI, para dar um passo a passo que a pessoa quer salvar. Use quando a pessoa digitar /editai-checklist ou pedir um vídeo no formato Checklist."
---

# Checklist

O formato já está escolhido: **Checklist** (`formats/07-checklist`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 07-checklist`: ele já começa na escolha da gravação.
2. A receita é `formats/07-checklist/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala com 3 a 5 tarefas. Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
