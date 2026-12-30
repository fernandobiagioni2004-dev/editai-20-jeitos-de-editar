// Transcrição local e gratuita com tempo por palavra.
// O tempo padrão do Whisper escorrega até 0,8 s. O alinhamento DTW marca o FIM de cada som;
// daqui sai o começo de cada palavra (erro mediano medido: 0,04 s).
import { existsSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { falhar, hyperframes, lerJson, r2, rodar } from "./util.mjs";

const limpar = (t) => t.replace(/[^\p{L}\p{N}]/gu, "");

export function transcrever(video, pasta, modelo, vocabulario) {
  const arqModelo = join(homedir(), ".cache", "hyperframes", "whisper", "models", `ggml-${modelo}.bin`);
  const temWhisper = spawnSync("whisper-cli", ["--help"], { encoding: "utf8" }).status === 0; // instalado mas quebrado (falta uma DLL, por exemplo) conta como ausente
  if (!temWhisper || !existsSync(arqModelo)) {
    // Primeira vez no computador: o HyperFrames baixa o modelo e devolve uma transcrição mais simples.
    const fim = JSON.parse(hyperframes(["transcribe", video, "--model", modelo, "--language", "pt", "--json"], { cwd: pasta }).stdout.trim().split("\n").at(-1));
    const simples = lerJson(fim.transcriptPath).map((p, i) => ({ i, t: p.text, a: r2(p.start), b: r2(p.end) }));
    rmSync(fim.transcriptPath);
    if (!temWhisper || !existsSync(arqModelo)) {
      console.warn("[EditAI] Aviso: sem o whisper-cli, a legenda pode ficar até 0,8 s fora do tempo.");
      return simples;
    }
  }
  const wav = join(pasta, "voz.wav"), base = join(pasta, "whisper");
  rodar("ffmpeg", ["-v", "error", "-y", "-i", video, "-ar", "16000", "-ac", "1", wav]);
  const args = ["-m", arqModelo, "-f", wav, "-l", "pt", "--dtw", modelo.replace(/-v(\d)/, ".v$1").replace("-", "."), "-nfa", "-ojf", "-of", base];
  if (vocabulario) args.push("--prompt", `Vocabulário: ${vocabulario}.`);
  rodar("whisper-cli", args);
  const bruto = JSON.parse(readFileSync(base + ".json", "utf8"));
  rmSync(base + ".json"); rmSync(wav);

  const juntas = [];
  for (const s of bruto.transcription) for (const k of s.tokens) {
    if (k.text.startsWith("[_")) continue;
    if (/^\s*[-–—]+$/.test(k.text)) continue; // traço solto não é palavra: "1 - Criar"
    if (k.text.startsWith(" ") || !juntas.length) juntas.push({ t: k.text.trim(), fim: k.t_dtw / 100 });
    else { juntas.at(-1).t += k.text; if (limpar(k.text)) juntas.at(-1).fim = k.t_dtw / 100; }
  }
  if (!juntas.length) falhar("A transcrição voltou vazia. O áudio está audível?");
  let antes = 0;
  return juntas.map(({ t, fim }, i) => {
    const a = Math.max(antes, fim - 0.1 - 0.07 * limpar(t).length);
    antes = Math.max(a, fim - 0.04);
    return { i, t, a: r2(a), b: r2(Math.max(fim, a + 0.08)) };
  });
}
