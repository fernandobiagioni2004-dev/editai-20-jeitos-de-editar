---
name: editai-tier-list
description: "Edita um vídeo no formato Tier List do EditAI, para dar nota para vários itens e deixar quem assiste com vontade de discordar. Use quando a pessoa digitar /editai-tier-list ou pedir um vídeo no formato Tier List."
---

# Tier List

O formato já está escolhido: **Tier List** (`formats/08-tier-list`).

1. Leia `.claude/skills/editai/SKILL.md` inteiro e siga do começo ao fim, sem perguntar o formato. Abra o painel com `node core/painel.mjs --formato 08-tier-list`: ele já começa na escolha da gravação.
2. A receita é `formats/08-tier-list/FORMAT.md`. Leia antes de cortar.
3. O que a pessoa precisa ter: uma fala que dê a nota de cada item (S, A, B, C, D ou F). Vídeo vertical, de frente, com som. Se faltar, avise antes de começar.
4. Se ela quiser trocar de formato, volte para a skill `editai` e mostre a lista.
