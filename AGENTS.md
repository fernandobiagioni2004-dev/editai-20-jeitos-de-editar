# EditAI

Pacote para editar vídeo falando com a IA. Quem usa não programa: fale em português simples, sem mostrar código nem JSON.

- Para editar um vídeo, siga `.claude/skills/editai/SKILL.md` (vale para o Claude Code e para o Codex).
- Para criar o estilo de uma marca, siga `.claude/skills/meu-estilo/SKILL.md`.
- Algo não funciona ou é a primeira vez no computador: rode `node core/conferir.mjs`. Se faltar algo, explique e, com o sim da pessoa, rode o instalador (`bash instalar.sh` no Mac, `powershell -ExecutionPolicy Bypass -File .\instalar.ps1` no Windows).
- A gravação fica em `entrada/` e nunca é alterada. Cada edição fica em `projetos/<nome>/`. O vídeo pronto vai para `saida/`, só depois de a pessoa aprovar.
- As marcas e fontes da pessoa ficam em `.editai/`, na pasta pessoal do computador, fora do pacote.
- Não mude `core/`, `components/`, `formats/` nem `estilos/` para resolver um vídeo só: uma versão nova do pacote troca essas pastas. O que é do vídeo fica no projeto dele, inclusive cenas próprias (`projetos/<nome>/cenas.mjs`, explicado em `docs/pecas.md`).
- Para atualizar: `git pull`, se a pasta veio do GitHub. `entrada/`, `projetos/`, `saida/` e as marcas não são tocadas.
- Nunca invente número, nome, data ou resultado que a pessoa não disse.
