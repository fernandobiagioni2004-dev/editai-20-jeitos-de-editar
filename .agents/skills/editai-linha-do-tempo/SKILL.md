---
name: editai-linha-do-tempo
description: "Edita um vídeo no formato Linha do Tempo do EditAI, para contar uma sequência no tempo sem a pessoa se perder. Use quando a pessoa digitar /editai-linha-do-tempo ou pedir um vídeo no formato Linha do Tempo."
---

# Linha do Tempo

O formato já está escolhido: **Linha do Tempo** (`formats/06-linha-do-tempo`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 06-linha-do-tempo`: ele já começa na escolha da gravação.
2. A receita é `formats/06-linha-do-tempo/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala com etapas em ordem (datas, dias, fases). Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
