---
name: editai-resposta-a-comentario
description: "Edita um vídeo no formato Resposta a Comentário do EditAI, para responder uma dúvida real e chamar mais comentários. Use quando a pessoa digitar /editai-resposta-a-comentario ou pedir um vídeo no formato Resposta a Comentário."
---

# Resposta a Comentário

O formato já está escolhido: **Resposta a Comentário** (`formats/16-resposta-a-comentario`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 16-resposta-a-comentario`: ele já começa na escolha da gravação.
2. A receita é `formats/16-resposta-a-comentario/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala que responda a uma pergunta, e o texto do comentário. Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
