// Uso: node core/conferir.mjs
// Diz, em português, se o computador está pronto para editar e o que falta. Não instala nem muda nada.
import { spawnSync } from "node:child_process";
import { naSkill, RAIZ } from "./util.mjs";

const tem = (p, a) => !spawnSync(p, [a], { encoding: "utf8" }).error, win = process.platform === "win32", mac = process.platform === "darwin";
const [maior, menor] = process.versions.node.split(".").map(Number);
const itens = [
  ["Node.js", maior > 22 || (maior === 22 && menor >= 19), `A versão é ${process.versions.node}; precisa da 22.19 ou mais nova: https://nodejs.org`],
  ["FFmpeg (corta e junta o vídeo)", tem("ffmpeg", "-version") && tem("ffprobe", "-version"), win ? "winget install Gyan.FFmpeg" : mac ? "brew install ffmpeg" : "sudo apt install ffmpeg"],
  ["HyperFrames (desenha e grava o vídeo)", !!naSkill("hyperframes/scripts/plugin-cli.mjs"), "npx -y hyperframes skills"],
  ["Efeitos sonoros", !!naSkill("media-use/audio/assets/sfx/pop.mp3"), "npx -y hyperframes skills"],
  ["Comandos do EditAI em qualquer pasta", !!naSkill("editai/SKILL.md"), `node "${RAIZ}/core/comandos.mjs"`],
  ["Legenda no tempo exato (whisper)", spawnSync("whisper-cli", ["--help"], { encoding: "utf8" }).status === 0, mac ? "brew install whisper-cpp" : win ? "Rode o instalador (instalar.ps1) de novo. Sem ele, a legenda pode ficar até 0,8 s fora do tempo." : "Opcional. Sem ele, a legenda pode ficar até 0,8 s fora do tempo.", true],
];
console.log("\nEditAI: conferindo o computador\n");
for (const [nome, ok, como, opcional] of itens) console.log(`  ${ok ? "ok    " : opcional ? "aviso " : "FALTA "} ${nome}${ok ? "" : `\n          ${como}`}`);
const falta = itens.filter(([, ok, , opcional]) => !ok && !opcional).length;
console.log(falta ? `\nFalta instalar ${falta === 1 ? "1 item" : falta + " itens"}. Rode o instalador de novo ou use os comandos acima.\n` : `\nTudo pronto. Feche e abra o Claude Code ou o Codex. Depois, abra a pasta do seu vídeo e digite /editai (no Codex, $editai).\n`);
process.exit(falta ? 1 : 0);
