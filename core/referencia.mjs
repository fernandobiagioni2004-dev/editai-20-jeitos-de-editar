// Uso: node core/referencia.mjs <vídeo de exemplo> [--de 0] [--ate 30]
// Olha um vídeo que a pessoa admira e tira só o jeito dele: cores, ritmo dos cortes e uma folha de quadros pequenos. Nada do vídeo entra no projeto.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { medirVideo } from "./midia.mjs";
import { acharArquivo, falhar, r2, rodar } from "./util.mjs";

const args = process.argv.slice(2), op = (k, p) => { const i = args.indexOf("--" + k); return i < 0 ? p : Number(args[i + 1]); };
const arq = acharArquivo(args[0] || "?") ?? falhar("Diga o vídeo de exemplo. Ex.: node core/referencia.mjs entrada/exemplo.mp4");
const m = medirVideo(arq); if (!m.imagem) falhar("Esse arquivo não tem imagem.");
const de = op("de", 0), ate = Math.min(m.duracao, op("ate", de + 60)), dur = ate - de; if (dur <= 0) falhar("Confira --de e --ate.");
const pasta = mkdtempSync(join(tmpdir(), "editai-referencia-")), folha = join(pasta, "folha.jpg");
rodar("ffmpeg", ["-v", "error", "-y", "-ss", String(de), "-t", String(dur), "-i", arq, "-vf", `fps=${24 / dur},scale=-2:320,tile=8x3:padding=6`, "-frames:v", "1", "-q:v", "4", folha]);
const trocas = [...rodar("ffmpeg", ["-hide_banner", "-ss", String(de), "-t", String(dur), "-i", arq, "-an", "-vf", "scale=160:-2,select='gt(scene,0.28)',showinfo", "-f", "null", "-"]).stderr.matchAll(/pts_time:([\d.]+)/g)].length;
// cores: 24 quadros bem pequenos, juntando tons parecidos
const px = rodar("ffmpeg", ["-v", "error", "-ss", String(de), "-t", String(dur), "-i", arq, "-vf", `fps=${24 / dur},scale=48:48:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { encoding: "buffer" }).stdout, g = new Map();
for (let i = 0; i + 2 < px.length; i += 3) { const c = [px[i], px[i + 1], px[i + 2]], k = c.map((v) => v >> 5).join(), x = g.get(k) || [0, 0, 0, 0]; g.set(k, [x[0] + 1, x[1] + c[0], x[2] + c[1], x[3] + c[2]]); }
const cor = ([n, r, v, b]) => { const c = [r, v, b].map((x) => Math.round(x / n)), max = Math.max(...c); return { hex: "#" + c.map((x) => x.toString(16).padStart(2, "0")).join(""), parte: n / (px.length / 3), vivo: max ? (max - Math.min(...c)) / max * (max / 255) : 0 }; }, l = [...g.values()].map(cor);
const mostra = (x) => `${x.hex} (${(x.parte * 100).toFixed(1)}%)`;
console.log(`Folha de quadros: ${folha}`);
console.log(`Cores que mais aparecem: ${l.sort((a, b) => b.parte - a.parte).slice(0, 5).map(mostra).join(", ")}`);
console.log(`Cores vivas: ${l.filter((x) => x.parte > 0.002).sort((a, b) => b.vivo * Math.sqrt(b.parte) - a.vivo * Math.sqrt(a.parte)).slice(0, 5).map(mostra).join(", ")}`);
console.log(`Ritmo: ${trocas} trocas de imagem em ${r2(dur)} s${trocas ? `, uma a cada ${r2(dur / trocas)} s` : ""}. ${m.w > m.h ? "Deitado" : "Em pé"}.`);
