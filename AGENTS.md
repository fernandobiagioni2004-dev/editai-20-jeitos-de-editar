# EditAI

Pacote para editar vídeo falando com a IA. Quem usa não programa: fale em português simples, sem mostrar código nem JSON.

- Para editar um vídeo, siga `.claude/skills/editai/SKILL.md` (vale para o Claude Code e para o Codex).
- Para criar o estilo de uma marca, siga `.claude/skills/meu-estilo/SKILL.md`.
- Algo não funciona ou é a primeira vez no computador: rode `node core/conferir.mjs`. Se faltar algo, explique e, com o sim da pessoa, rode o instalador (`bash instalar.sh` no Mac, `powershell -ExecutionPolicy Bypass -File .\instalar.ps1` no Windows).
- O instalador põe os comandos na pasta pessoal (`core/comandos.mjs`), e eles funcionam em qualquer pasta. A pasta do vídeo é a que a pessoa abriu: lá ficam a gravação, que nunca é alterada, `projetos/<nome>/` e `saida/`, que só recebe o vídeo depois da aprovação.
- Mudou a pasta do pacote de lugar ou algum comando em `.claude/skills/`: rode `node core/comandos.mjs`.
- Edição interrompida: `node core/andamento.mjs ver` (um vídeo) ou `node core/lote.mjs retomar` (vários).
- As marcas, fontes e preferências da pessoa ficam em `.editai/`, na pasta pessoal do computador, fora do pacote.
- Não mude `core/`, `components/`, `formats/` nem `estilos/` para resolver um vídeo só: uma versão nova do pacote troca essas pastas. O que é do vídeo fica no projeto dele, inclusive cenas próprias (`projetos/<nome>/cenas.mjs`, explicado em `docs/pecas.md`).
- Para atualizar: `git pull --ff-only` e o instalador de novo. Os vídeos e as marcas da pessoa não são tocados.
- Nunca invente número, nome, data ou resultado que a pessoa não disse.
