// Acha o rosto sozinho e acompanha o movimento. Uso: node core/rosto.mjs <nome-do-projeto>
// Grava projetos/<nome>/rosto.json: por instante, topo da cabeça, queixo e centro (na escala 1080 da montagem), e os trechos em que a pessoa desvia o rosto da câmera.
// Detector: YuNet, do OpenCV (licença MIT, em assets/rosto/). Roda neste computador, sem mandar nada para a internet.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { medirVideo } from "./midia.mjs";
import { falhar, gravarJson, lerJson, MINHA, pastaProjeto, r2, RAIZ, s3 } from "./util.mjs";

const LADO = 640;
/** O programa que roda o detector: o que o HyperFrames já baixou ou um só do EditAI, na pasta pessoal. */
export function acharMotor(instalar = true) {
  const cache = join(homedir(), ".cache", "hyperframes", "optional"), deles = existsSync(cache) ? readdirSync(cache).filter((p) => p.startsWith("onnxruntime-node@")).map((p) => join(cache, p)) : [];
  for (const p of [join(MINHA, "motor"), ...deles]) if (existsSync(join(p, "node_modules", "onnxruntime-node", "package.json"))) try { return createRequire(join(p, "x.js"))("onnxruntime-node"); } catch { /* veio pela metade: tenta o próximo */ }
  if (!instalar) return null;
  mkdirSync(join(MINHA, "motor"), { recursive: true });
  console.log("[EditAI] Primeira vez: baixando o programa que acha o rosto...");
  const r = spawnSync("npm", ["install", "--prefix", ".", "--no-audit", "--no-fund", "--loglevel=error", "onnxruntime-node@1.21.1"], { cwd: join(MINHA, "motor"), encoding: "utf8", shell: process.platform === "win32" });
  return r.status === 0 ? acharMotor(false) : null;
}

/** Todos os rostos, várias vezes por segundo. "de" e "ate" em segundos do arquivo. Medidas em pixels do vídeo. */
export async function acharRostos(video, { taxa = 5, de = 0, ate, boca = false } = {}) {
  const ort = acharMotor();
  if (!ort) return null;
  const { w, h } = medirVideo(video), k = Math.min(LADO / w, LADO / h), lw = Math.round(w * k / 2) * 2, lh = Math.round(h * k / 2) * 2;
  const rede = await ort.InferenceSession.create(join(RAIZ, "assets", "rosto", "yunet.onnx"), { logSeverityLevel: 3 });
  const p = spawn("ffmpeg", ["-v", "error", ...(de ? ["-ss", String(de)] : []), ...(ate ? ["-t", String(ate - de)] : []), "-i", video, "-an", "-vf", `fps=${taxa}:start_time=0:round=near,scale=${lw}:${lh},pad=${LADO}:${LADO}:0:0`, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], { stdio: ["ignore", "pipe", "inherit"] });
  const TAM = LADO * LADO * 3, entrada = new Float32Array(TAM), P = LADO * LADO, quadros = [];
  let buf = Buffer.alloc(TAM), cheio = 0, antes = null;
  for await (const pedaco of p.stdout) for (let i = 0; i < pedaco.length;) {
    const n = Math.min(TAM - cheio, pedaco.length - i); pedaco.copy(buf, cheio, i, i + n); cheio += n; i += n;
    if (cheio < TAM) continue;
    cheio = 0;
    for (let a = 0, b = 0; a < P; a++, b += 3) { entrada[a] = buf[b]; entrada[a + P] = buf[b + 1]; entrada[a + 2 * P] = buf[b + 2]; }
    const s = await rede.run({ [rede.inputNames[0]]: new ort.Tensor("float32", entrada, [1, 3, LADO, LADO]) });
    let l = [];
    for (const e of [8, 16, 32]) {
      const [c, o, bb, kp] = ["cls", "obj", "bbox", "kps"].map((x) => s[`${x}_${e}`].data), col = LADO / e;
      for (let q = 0; q < c.length; q++) {
        const nota = Math.sqrt(Math.max(0, c[q]) * Math.max(0, o[q])); if (nota < 0.7) continue;
        const x = q % col, y = Math.floor(q / col), lar = Math.exp(bb[q * 4 + 2]) * e, alt = Math.exp(bb[q * 4 + 3]) * e;
        l.push({ nota, x: (x + bb[q * 4]) * e - lar / 2, y: (y + bb[q * 4 + 1]) * e - alt / 2, w: lar, h: alt, p: Array.from({ length: 5 }, (_, m) => [(kp[q * 10 + m * 2] + x) * e, (kp[q * 10 + m * 2 + 1] + y) * e]) });
      }
    }
    l.sort((a, b) => b.nota - a.nota);
    const livres = [];
    for (const f of l) if (livres.every((g) => { const iw = Math.min(f.x + f.w, g.x + g.w) - Math.max(f.x, g.x), ih = Math.min(f.y + f.h, g.y + g.h) - Math.max(f.y, g.y); return iw <= 0 || ih <= 0 || iw * ih < 0.3 * Math.min(f.w * f.h, g.w * g.h); })) livres.push(f);
    // quanto a boca mexeu desde o quadro anterior, em relação ao resto do rosto: serve para saber quem está falando
    if (boca) for (const f of livres) {
      const media = (y0, y1) => { let t = 0, n = 0; if (antes) for (let y = Math.max(0, Math.round(f.y + f.h * y0)); y < Math.min(lh, f.y + f.h * y1); y++) for (let x = Math.max(0, Math.round(f.x + f.w * 0.25)); x < Math.min(lw, f.x + f.w * 0.75); x++) { const i = (y * LADO + x) * 3 + 1; t += Math.abs(buf[i] - antes[i]); n++; } return n ? t / n : 0; };
      f.boca = Math.max(0, media(0.62, 0.98) - 0.6 * media(0.1, 0.5));
    }
    if (boca) antes = Buffer.from(buf);
    quadros.push({ t: s3(de + quadros.length / taxa), rostos: livres.map((f) => ({ nota: r2(f.nota), x: f.x / k, y: f.y / k, w: f.w / k, h: f.h / k, p: f.p.map(([x, y]) => [x / k, y / k]), ...(boca && { boca: f.boca }) })) });
  }
  return { quadros, w, h, taxa };
}

/** A caixa do detector vai da testa ao queixo. O topo da cabeça, com cabelo, fica um pouco acima dela. */
export const medidas = (f) => ({ topo: f.y - 0.24 * f.h, queixo: f.y + f.h, centro: f.x + f.w / 2 });
const meio = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
/** Tira os saltos do detector (mediana) e arredonda o caminho (média em volta), sem atrasar. */
export function suavizar(pontos, taxa, chaves = ["topo", "queixo", "centro"], janela = 0.35) {
  const m = pontos.map((p, i) => ({ ...p, ...Object.fromEntries(chaves.map((c) => [c, meio(pontos.slice(Math.max(0, i - 2), i + 3).map((x) => x[c]))])) })), n = Math.ceil(janela * taxa * 2.5);
  return m.map((p, i) => ({ ...p, ...Object.fromEntries(chaves.map((c) => { let s = 0, q = 0; for (let j = Math.max(0, i - n); j <= Math.min(m.length - 1, i + n); j++) { const g = Math.exp(-(((j - i) / taxa / janela) ** 2) / 2); s += m[j][c] * g; q += g; } return [c, s / q]; })) }));
}
/** Quanto a cabeça está virada: 0 de frente; perto de 1, de lado. */
const virada = ({ p: [a, b, n] }) => { const m = (a[0] + b[0]) / 2, d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return Math.abs(n[0] - m) / d; };

/** Segue a pessoa principal: o rosto maior no conjunto do vídeo e, dali em diante, o mais próximo do quadro anterior. */
export function seguir({ quadros, taxa }, cortes = [0]) {
  const cheios = quadros.filter((q) => q.rostos.length);
  if (cheios.length < quadros.length * 0.2 || !cheios.length) return null;
  let ultimo = null; const pts = [];
  for (const q of quadros) {
    const f = [...q.rostos].sort((a, b) => (ultimo ? Math.hypot(a.x + a.w / 2 - ultimo.x - ultimo.w / 2, a.y - ultimo.y) - Math.hypot(b.x + b.w / 2 - ultimo.x - ultimo.w / 2, b.y - ultimo.y) : b.w * b.h - a.w * a.h))[0];
    if (!f || (ultimo && f.w < ultimo.w * 0.45)) { pts.push({ t: q.t, vazio: true }); continue; }
    ultimo = f; pts.push({ t: q.t, ...medidas(f), virada: virada(f) });
  }
  // quadro sem rosto: liga o anterior ao próximo
  const tem = pts.map((p, i) => (p.vazio ? -1 : i)).filter((i) => i >= 0);
  pts.forEach((p, i) => { if (!p.vazio) return; const a = tem.findLast((x) => x < i), b = tem.find((x) => x > i), A = pts[a ?? b], B = pts[b ?? a], k = a === undefined || b === undefined ? 0 : (i - a) / (b - a); for (const c of ["topo", "queixo", "centro"]) p[c] = A[c] + (B[c] - A[c]) * k; });
  // cada pedaço do corte é suavizado sozinho: na emenda a pessoa pode ter mudado de lugar
  return cortes.flatMap((c, i) => suavizar(pts.filter((p) => p.t >= c - 0.001 && p.t < (cortes[i + 1] ?? Infinity) - 0.001), taxa));
}

/** Trechos de 0,4 s ou mais com a cabeça bem mais virada do que o normal da pessoa, ou sem rosto à vista. */
function desvios(pts, taxa) {
  const base = meio(pts.filter((p) => !p.vazio).map((p) => p.virada)), l = [];
  for (const p of pts) if (p.vazio || p.virada > Math.max(0.3, base + 0.2)) { const u = l.at(-1); u && p.t - u.ate <= 1.5 / taxa ? (u.ate = p.t) : l.push({ de: p.t, ate: p.t }); }
  return l.map((x) => ({ de: s3(x.de), ate: s3(x.ate + 1 / taxa) })).filter((x) => x.ate - x.de >= 0.4);
}

/** Mede o vídeo já cortado de um projeto e grava rosto.json. Devolve null se não houver rosto. */
export async function medirRosto(pasta) {
  const corte = lerJson(join(pasta, "palavras.json")), longo = corte.duracao > 900, r = await acharRostos(join(pasta, "assets", "video.mp4"), { taxa: longo ? 2 : 5 });
  if (!r) { console.warn("[EditAI] Aviso: não consegui preparar o programa que acha o rosto. Meça à mão: plano.rosto."); return null; }
  const cortes = corte.trechos.map((x) => x.corte), pts = seguir(r, cortes); if (!pts) return null;
  const k = 1080 / Math.min(r.w, r.h), saida = { taxa: r.taxa, cortes, pontos: pts.map((p) => [p.t, Math.round(p.topo * k), Math.round(p.queixo * k), Math.round(p.centro * k)]), desvios: desvios(pts, r.taxa) };
  for (const d of saida.desvios) { const ws = corte.palavras.filter((p) => p.b > d.de && p.a < d.ate); if (ws.length) d.palavras = [ws[0].i, ws.at(-1).i]; }
  const m = (i) => meio(saida.pontos.map((p) => p[i]));
  saida.geral = { topo: m(1), queixo: m(2), centro: m(3) };
  gravarJson(join(pasta, "rosto.json"), saida);
  return saida;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const nome = process.argv[2] || falhar("Diga o nome do projeto: node core/rosto.mjs meu-video"), r = await medirRosto(pastaProjeto(nome));
  if (!r) falhar("Não achei um rosto neste vídeo. Se houver, anote no plano: rosto (topo, queixo e centro).");
  console.log(`Rosto: topo ${r.geral.topo}, queixo ${r.geral.queixo}, centro ${r.geral.centro} (de 0 a 1080).`);
  for (const d of r.desvios) console.log(`  Olhou para o lado ou saiu do quadro: ${d.de.toFixed(1)}-${d.ate.toFixed(1)}s${d.palavras ? `, palavras ${d.palavras.join(" a ")}` : ""}`);
}
