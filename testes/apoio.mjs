// Pasta de trabalho temporária para os testes: nunca usa os projetos de verdade.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export function novaPasta() {
  const p = mkdtempSync(join(tmpdir(), "editai-teste-"));
  for (const d of ["entrada", "projetos", "saida", "minha"]) mkdirSync(join(p, d));
  process.on("exit", () => rmSync(p, { recursive: true, force: true }));
  return p;
}
export const ambiente = (p) => ({ ...process.env, EDITAI_TRABALHO: p, EDITAI_PASTA: join(p, "minha") });
export const rodar = (p, arq, ...args) => { const r = spawnSync(process.execPath, [join(RAIZ, "core", arq), ...args], { cwd: p, env: ambiente(p), encoding: "utf8" }); return { ok: r.status === 0, texto: r.stdout + r.stderr }; };
export const junto = (p, arq, ...args) => new Promise((ok) => { const c = spawn(process.execPath, [join(RAIZ, "core", arq), ...args], { cwd: p, env: ambiente(p) }); let t = ""; for (const s of [c.stdout, c.stderr]) s.on("data", (d) => { t += d; }); c.on("close", (n) => ok({ ok: n === 0, texto: t })); });
export async function emFila(lista, n, fn) { const l = [...lista]; await Promise.all(Array.from({ length: n }, async () => { while (l.length) await fn(l.shift()); })); }
export function ffmpeg(...args) { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: "utf8" }); if (r.status) throw Error(r.stderr); }
/** Projeto com vídeo liso e fala de mentira: n palavras de 0,3 s, uma a cada 0,4 s. */
export function projeto(p, nome, plano, { n = 200, deitado = false } = {}) {
  const pasta = join(p, "projetos", nome), dur = n * 0.4 + 0.5, [w, h] = deitado ? [1920, 1080] : [1080, 1920]; mkdirSync(join(pasta, "assets"), { recursive: true });
  ffmpeg("-f", "lavfi", "-i", `color=0x555555:s=${w}x${h}:r=30:d=${dur}`, "-f", "lavfi", "-i", `sine=220:d=${dur}`, "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-shortest", join(pasta, "assets", "video.mp4"));
  const palavras = Array.from({ length: n }, (_, i) => ({ i, t: "palavra" + (i % 9 === 8 ? "." : ""), a: +(i * 0.4 + 0.1).toFixed(2), b: +(i * 0.4 + 0.4).toFixed(2) }));
  writeFileSync(join(pasta, "palavras.json"), JSON.stringify({ duracao: dur, duracaoBruto: dur, fps: 30, tamanho: [w, h], trechos: [{ bruto: [0, dur], corte: 0 }], palavras }));
  writeFileSync(join(pasta, "plano.json"), JSON.stringify(plano)); return pasta;
}
