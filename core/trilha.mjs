// Uso: node core/trilha.mjs calma|eletronica|energetica [segundos] [saida.mp3]
// Compõe uma trilha original, nota por nota, sem usar música de ninguém. As três de 3 minutos ficam em assets/trilhas/.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { falhar, RAIZ, rodar } from "./util.mjs";

const SR = 44100, TAU = Math.PI * 2, hz = (n) => 440 * 2 ** ((n - 69) / 12);
// acordes em notas MIDI; um por compasso
const CLIMAS = {
  calma: { bpm: 76, acordes: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 66]], bumbo: 0, chimbal: 0, dedilhado: .5, tecla: .2, baixo: .16, base: .16 },
  eletronica: { bpm: 110, acordes: [[57, 60, 64, 69], [55, 59, 62, 67], [53, 57, 60, 65], [55, 59, 62, 69]], bumbo: .55, chimbal: .07, dedilhado: .25, tecla: .13, baixo: .2, base: .09 },
  energetica: { bpm: 126, acordes: [[52, 59, 64, 67], [48, 55, 60, 64], [55, 59, 62, 67], [50, 57, 62, 66]], bumbo: .7, chimbal: .12, dedilhado: .25, tecla: .15, baixo: .26, base: .08, palma: .22 },
};
const [nome, seg = "180", saida] = process.argv.slice(2), c = CLIMAS[nome] || falhar("Climas prontos: " + Object.keys(CLIMAS).join(", ") + ".");
const D = +seg > 0 ? +seg : falhar("Diga a duração em segundos."), N = Math.round(D * SR), E = new Float32Array(N), Di = new Float32Array(N), seco = new Float32Array(N);
let semente = 7; const ruido = () => ((semente = (semente * 16807) % 2147483647) / 1073741823.5) - 1;
function nota(t, dur, f, vol, { ataque = .005, queda = 4, som = "sino", lado = 0 } = {}) {
  const a = Math.round(t * SR), n = Math.min(N - a, Math.round(dur * SR)); let filtro = 0;
  for (let i = 0; i < n; i++) {
    const s = i / SR, fase = TAU * f * s, env = Math.min(1, s / ataque) * Math.min(1, (dur - s) / .05) * (queda ? Math.exp(-s * queda) : 1);
    let v = som === "sino" ? Math.sin(fase) + .35 * Math.sin(2 * fase) * Math.exp(-s * 6) + .12 * Math.sin(3 * fase) * Math.exp(-s * 9)
      : som === "base" ? Math.sin(fase) + .5 * Math.sin(fase * 1.004) + .25 * Math.sin(2 * fase * .998) : Math.tanh(1.6 * Math.sin(fase)) + .2 * Math.sin(2 * fase);
    filtro += (v - filtro) * .35; v = filtro * vol * env;
    E[a + i] += v * (1 - Math.max(0, lado)); Di[a + i] += v * (1 + Math.min(0, lado));
  }
}
const bat = 60 / c.bpm, comp = bat * 4;
for (let k = 0; k * comp < D; k++) {
  const t = k * comp, ac = c.acordes[k % 4], fase = k % 16, cheio = fase >= 4 && fase !== 15; // respira a cada 16 compassos
  ac.forEach((m, i) => nota(t, comp + .1, hz(m), c.base, { ataque: .5, queda: 0, som: "base", lado: i % 2 ? .35 : -.35 }));
  for (let p = 0; p * c.dedilhado < 4; p++) { const m = ac[[0, 2, 1, 3, 2, 1, 3, 2][(p + (k % 2) * 3) % 8]] + 12 + (p % 8 === 6 ? 12 : 0); if (cheio || p % 2 === 0) nota(t + p * c.dedilhado * bat, .9, hz(m), c.tecla * (p % 4 ? .75 : 1), { queda: 5, lado: p % 2 ? .4 : -.4 }); }
  if (cheio) for (const b of c.bumbo ? [0, 1.5, 2, 3.5] : [0, 2.5]) nota(t + b * bat, bat * .9, hz(ac[0] - 24 + (ac[0] < 52 ? 12 : 0)), c.baixo, { queda: 2.5, som: "baixo" });
  for (let b = 0; b < 4; b++) {
    const a = Math.round((t + b * bat) * SR);
    if (c.bumbo && fase > 1) for (let i = 0, f = 0; i < SR * .28 && a + i < N; i++) { const s = i / SR; f += TAU * (46 + 110 * Math.exp(-s * 32)) / SR; seco[a + i] += Math.sin(f) * Math.exp(-s * 13) * c.bumbo; }
    if (c.palma && cheio && b % 2) for (let i = 0, h = 0; i < SR * .16 && a + i < N; i++) { const r = ruido(); h += (r - h) * .25; seco[a + i] += (r - h) * Math.exp(-i / SR * 26) * c.palma; }
    if (c.chimbal && cheio) for (const m of [.5, .75]) { const x = a + Math.round(m * bat * SR); for (let i = 0, h = 0; i < SR * .05 && x + i < N; i++) { const r = ruido(); h += (r - h) * .6; seco[x + i] += (r - h) * Math.exp(-i / SR * 90) * c.chimbal * (m === .5 ? 1 : .5); } }
  }
}
// eco em colcheia pontuada, alternando os lados, e começo e fim suaves
const eco = Math.round(bat * .75 * SR);
for (let i = eco; i < N; i++) { const e = E[i - eco]; E[i] += Di[i - eco] * .32; Di[i] += e * .32; }
const pcm = Buffer.alloc(44 + N * 4);
pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const g = Math.min(1, i / SR / .4, (N - i) / SR / 2); [E[i], Di[i]].forEach((v, j) => pcm.writeInt16LE(Math.round(Math.tanh((v + seco[i]) * .8) * g * 32000), 44 + i * 4 + j * 2)); }
const destino = saida || join(RAIZ, "assets", "trilhas", nome + ".mp3"), tmp = destino + ".tmp.wav";
mkdirSync(dirname(destino), { recursive: true }); writeFileSync(tmp, pcm);
rodar("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "112k", destino]); rmSync(tmp);
console.log("Trilha pronta: " + destino);
