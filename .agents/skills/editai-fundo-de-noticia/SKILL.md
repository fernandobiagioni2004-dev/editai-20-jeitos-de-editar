---
name: editai-fundo-de-noticia
description: "Edita um vídeo no formato Fundo de Notícia do EditAI, para comentar uma novidade no mesmo dia, com a notícia atrás da pessoa. Use quando a pessoa digitar /editai-fundo-de-noticia ou pedir um vídeo no formato Fundo de Notícia."
---

# Fundo de Notícia

O formato já está escolhido: **Fundo de Notícia** (`formats/01-fundo-de-noticia`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 01-fundo-de-noticia`: ele já começa na escolha da gravação.
2. A receita é `formats/01-fundo-de-noticia/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala que comente uma notícia. O ideal é ter também o print da matéria. Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
