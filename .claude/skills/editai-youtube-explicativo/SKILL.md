---
name: editai-youtube-explicativo
description: "Edita um vídeo no formato YouTube Explicativo do EditAI, para explicar um assunto em um vídeo deitado, com capítulos e gráficos. Use quando a pessoa digitar /editai-youtube-explicativo ou pedir um vídeo no formato YouTube Explicativo."
---

# YouTube Explicativo

O formato já está escolhido: **YouTube Explicativo** (`formats/12-youtube-explicativo`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 12-youtube-explicativo`: ele já começa na escolha da gravação.
2. A receita é `formats/12-youtube-explicativo/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma gravação com fala. Deitada é melhor; em pé também serve (a pessoa fica sempre no quadro). Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
