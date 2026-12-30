#!/usr/bin/env bash
# Prepara o computador para o EditAI (Mac e Linux). Instala so o que faltar e nao apaga nada.
# Uso: bash instalar.sh
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1
diz() { printf '\n%s\n' "$1"; }
tem() { command -v "$1" >/dev/null 2>&1; }
node_ok() { tem node && node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=19)?0:1)'; }
brew_instala() { diz "Instalando $2..."; brew install "$1"; }

echo "EditAI: preparando o computador. Pode levar alguns minutos na primeira vez."
if [ "$(uname -s)" = Darwin ]; then
  for b in /opt/homebrew/bin /usr/local/bin; do [ -x "$b/brew" ] && PATH="$b:$PATH"; done
  if ! tem brew && { ! node_ok || ! tem ffmpeg; }; then
    diz "Falta o Homebrew, que instala os outros programas no Mac."
    echo "1. Abra https://brew.sh/pt-br, copie o comando da pagina e cole no Terminal."
    echo "2. Quando terminar, rode este instalador de novo."
    exit 1
  fi
  node_ok || brew_instala node "o Node.js"
  tem ffmpeg || brew_instala ffmpeg "o FFmpeg"
  if ! tem whisper-cli && tem brew; then brew_instala whisper-cpp "o whisper (legenda no tempo exato)" || echo "Sem problema: a legenda funciona sem ele, so menos precisa."; fi
else
  tem ffmpeg || { diz "Falta o FFmpeg. Rode: sudo apt install ffmpeg"; exit 1; }
fi
node_ok || { diz "Falta o Node.js 22.19 ou mais novo. Baixe em https://nodejs.org e rode este instalador de novo."; exit 1; }

# O HyperFrames instala as skills nos agentes que encontrar no computador.
pasta="$PWD"
if ! [ -f "$HOME/.claude/skills/hyperframes/scripts/plugin-cli.mjs" ] && ! [ -f "$HOME/.agents/skills/hyperframes/scripts/plugin-cli.mjs" ]; then
  diz "Instalando o HyperFrames..."
  mkdir -p "$HOME/.claude"
  registro="$(mktemp)"
  (cd "$HOME" && npx -y hyperframes skills </dev/null >"$registro" 2>&1) || { tail -n 15 "$registro"; diz "O HyperFrames nao instalou. Confira a internet e rode de novo."; exit 1; }
fi
cd "$pasta" || exit 1
diz "Colocando os comandos do EditAI no Claude Code e no Codex..."
node core/comandos.mjs || exit 1
diz "Baixando o navegador que grava o video (so na primeira vez)..."
node core/navegador.mjs || echo "Nao baixou agora. Ele baixa sozinho na primeira edicao."
node core/conferir.mjs
