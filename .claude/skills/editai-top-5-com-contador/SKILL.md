---
name: editai-top-5-com-contador
description: "Edita um vídeo no formato Top 5 com Contador do EditAI, para segurar a pessoa até o último item da lista. Use quando a pessoa digitar /editai-top-5-com-contador ou pedir um vídeo no formato Top 5 com Contador."
---

# Top 5 com Contador

O formato já está escolhido: **Top 5 com Contador** (`formats/05-top-5-com-contador`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 05-top-5-com-contador`: ele já começa na escolha da gravação.
2. A receita é `formats/05-top-5-com-contador/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala com itens numerados (3 a 5). Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
