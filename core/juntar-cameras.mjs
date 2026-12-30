// Uso: node core/juntar-cameras.mjs <nome> bia=entrada/pod-bia.mp4 leo=entrada/pod-leo.mp4 [--vocabulario "..."] [--lado 2160] [--fps 60] [--remover-palavras 40-52]
// Duas câmeras da mesma conversa viram um corte só: 1) sincroniza pelo som; 2) mostra quem está falando;
// 3) nas trocas rápidas divide a tela; 4) tira as pausas, transcreve e anota quem disse cada palavra.
// Câmera deitada: diga onde a pessoa está na largura com bia=arquivo.mp4@0.4
import { ffmpegComFiltro } from "./midia.mjs";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { acharArquivo, falhar, gravarJson, lerJson, pastaProjeto, r2, RAIZ, rodar, s3 } from "./util.mjs";

const args = process.argv.slice(2), nome = args[0], cams = args.filter((a) => /^[\p{L}\d-]+=/u.test(a)).map((a) => { const [quem, r] = [a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1)], [arq, c] = r.split("@"); return { quem, arq, centro: Number(c ?? 0.5) }; });
if (!nome || cams.length !== 2) falhar("Informe o nome e as duas câmeras. Ex.: node core/juntar-cameras.mjs papo ana=entrada/ana.mp4 rui=entrada/rui.mp4");
const op = (k, p) => { const i = args.indexOf("--" + k); return i < 0 ? p : args[i + 1]; }, LADO = Number(op("lado", 1080)), FPS = Number(op("fps", 30)), ALT = Math.round(LADO * 16 / 9), px = (n) => 2 * Math.round(n * LADO / 2160);
if (![720, 1080, 2160].includes(LADO) || ![24, 25, 30, 50, 60].includes(FPS)) falhar("Use --lado 720, 1080 ou 2160 e --fps 24, 25, 30, 50 ou 60.");
const pasta = pastaProjeto(nome), TX = 8000, P = 80; // janelas de 10 ms
mkdirSync(join(pasta, "assets"), { recursive: true });
for (const c of cams) {
  c.arq = acharArquivo(c.arq) ?? falhar(`Não achei o vídeo "${c.arq}".`);
  const b = rodar("ffmpeg", ["-v", "error", "-i", c.arq, "-vn", "-ar", String(TX), "-ac", "1", "-f", "s16le", "-"], { encoding: "buffer" }).stdout;
  const x = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1)));
  c.som = Float32Array.from({ length: Math.floor(x.length / P) }, (_, i) => { let s = 0; for (let k = 0; k < P; k++) s += x[i * P + k] ** 2; return Math.sqrt(s / P); });
  c.dur = x.length / TX;
}
// ---------- sincronia: o deslocamento em que os dois sons mais se parecem ----------
const [A, B] = cams, norma = (v) => { const l = v.map((x) => Math.log(x + 30)); return l.map((x, i) => (i > 1 ? x - l[i - 2] : 0)); }; // só as subidas e descidas do som: conversa parecida não engana
const a = norma(A.som), b = norma(B.som), MAX = Math.min(3000, Math.floor(Math.min(a.length, b.length) / 2));
const parecido = (d, salto) => { let s = 0, qa = 0, qb = 0; for (let i = Math.max(0, d); i < Math.min(a.length, b.length + d); i += salto) { const x = a[i], y = b[i - d]; s += x * y; qa += x * x; qb += y * y; } return s / Math.sqrt(qa * qb || 1); };
let melhor = [-1, 0];
for (let d = -MAX; d <= MAX; d++) { const r = parecido(d, 1); if (r > melhor[0]) melhor = [r, d]; }
const achou = melhor[0] > 0.3, desl = achou ? melhor[1] / 100 : 0; // B começou "desl" segundos depois de A
A.ini = Math.max(0, desl); B.ini = Math.max(0, -desl);
const DUR = Math.floor(Math.min(A.dur - A.ini, B.dur - B.ini) * FPS) / FPS;
console.log(achou ? `Câmeras sincronizadas pelo som (diferença de ${desl.toFixed(2)}s, semelhança ${melhor[0].toFixed(2)}).` : `Cada câmera só tem a voz da própria pessoa: considerei que as duas começaram juntas (semelhança ${melhor[0].toFixed(2)}).`);
// ---------- quem está falando ----------
for (const c of cams) { c.som = c.som.slice(Math.round(c.ini * 100), Math.round((c.ini + DUR) * 100)); c.alto = [...c.som].sort((x, y) => y - x)[Math.floor(c.som.length * 0.05)] || 1; }
const forca = (c, t0, t1) => { let s = 0, n = 0; for (let i = Math.max(0, Math.floor(t0 * 100)); i < Math.min(c.som.length, Math.ceil(t1 * 100)); i++) { s += c.som[i] / c.alto; n++; } return n ? s / n : 0; };
let turnos = [];
for (let t = 0; t < DUR; t += 0.05) {
  const fa = forca(A, t - 0.1, t + 0.15), fb = forca(B, t - 0.1, t + 0.15), u = turnos.at(-1);
  const q = Math.max(fa, fb) < 0.12 ? u?.quem : fa > fb * 1.15 ? A.quem : fb > fa * 1.15 ? B.quem : u?.quem;
  if (!q) continue;
  if (u?.quem === q) u.b = t + 0.05; else { if (u) u.b = t; turnos.push({ quem: q, a: u ? t : 0, b: t + 0.05 }); }
}
if (!turnos.length) falhar("Não encontrei fala nas duas câmeras.");
turnos.at(-1).b = DUR;
// Ruído de menos de 0,25 s não troca a câmera; fala de até 1,6 s vira tela dividida junto com a vizinha curta.
const junta = (l) => l.reduce((o, x) => { o.at(-1)?.quem === x.quem ? (o.at(-1).b = x.b) : o.push({ ...x }); return o; }, []);
turnos = junta(turnos.reduce((o, x) => { x.b - x.a < 0.25 && o.length ? (o.at(-1).b = x.b) : o.push(x); return o; }, []));
turnos = junta(turnos.map((x) => (x.b - x.a < 1.6 && turnos.length > 2 ? { ...x, quem: "juntos" } : x)));
// ---------- monta a troca de câmera ----------
const f3 = (n) => n.toFixed(3), corta = (c, h, y) => `scale=${LADO}:${ALT}:force_original_aspect_ratio=increase:flags=lanczos,crop=${LADO}:${ALT}:min(max(iw*${c.centro}-ow/2\\,0)\\,iw-ow):(ih-oh)/2${h ? `,crop=${LADO}:${h}:0:${y}` : ""},setsar=1`;
const i = (c) => cams.indexOf(c), dela = (q) => cams.find((c) => c.quem === q), tr = (c, x) => `trim=${f3(c.ini + x.a)}:${f3(c.ini + x.b)},setpts=PTS-STARTPTS`;
const fc = turnos.map((x, k) => x.quem === "juntos"
  ? `[0:v]${tr(A, x)},fps=${FPS},${corta(A, px(960), px(430))}[u${k}];[1:v]${tr(B, x)},fps=${FPS},${corta(B, px(954), px(430))},pad=${LADO}:${px(960)}:0:${px(6)}:white[d${k}];[u${k}][d${k}]vstack[v${k}]`
  : `[${i(dela(x.quem))}:v]${tr(dela(x.quem), x)},fps=${FPS},${corta(dela(x.quem))}[v${k}]`).join(";")
  + `;${turnos.map((_, k) => `[v${k}]`).join("")}concat=n=${turnos.length}:v=1[v];[0:a]atrim=${f3(A.ini)}:${f3(A.ini + DUR)},asetpts=PTS-STARTPTS,loudnorm=I=-18[a0];[1:a]atrim=${f3(B.ini)}:${f3(B.ini + DUR)},asetpts=PTS-STARTPTS,loudnorm=I=-18[a1];[a0][a1]amix=inputs=2:normalize=0[a]`;
const mestre = join(pasta, "cameras.mp4");
ffmpegComFiltro(fc, ["-v", "error", "-y", "-i", A.arq, "-i", B.arq, "FILTRO", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p", "-g", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", mestre]);
const resto = ["vocabulario", "remover", "remover-palavras", "pausa", "modelo", "lado", "fps"].flatMap((k) => (args.includes("--" + k) ? ["--" + k, op(k)] : []));
rodar(process.execPath, [join(RAIZ, "core", "cortar.mjs"), mestre, nome, ...resto]);
rmSync(mestre);
// ---------- quem disse cada palavra e em que palavra a câmera troca ----------
const arq = join(pasta, "palavras.json"), corte = lerJson(arq);
const bruto = (t) => { const x = corte.trechos.findLast((y) => y.corte <= t + 0.01) ?? corte.trechos[0]; return x.bruto[0] + t - x.corte; };
for (const p of corte.palavras) { const [t0, t1] = [bruto(p.a), bruto(p.b)]; p.quem = forca(A, t0, t1) >= forca(B, t0, t1) ? A.quem : B.quem; }
const camera = (t) => turnos.findLast((x) => x.a <= t + 0.02)?.quem ?? turnos[0].quem;
corte.cameras = [];
for (const p of corte.palavras) { const q = camera(bruto(p.a) + 0.12); if (corte.cameras.at(-1)?.quem !== q) corte.cameras.push({ de: p.i, quem: q }); }
corte.sincronia = { segundos: r2(desl), semelhanca: r2(melhor[0]), peloSom: achou };
gravarJson(arq, corte);
console.log(turnos.map((x) => `  ${s3(x.a).toFixed(2)}-${x.b.toFixed(2)} ${x.quem}`).join("\n"));
console.log(`Corte pronto: ${r2(DUR)}s -> ${corte.duracao}s.\n` + corte.palavras.map((p) => `${p.i}:${p.quem[0]}:${p.t}`).join(" "));
