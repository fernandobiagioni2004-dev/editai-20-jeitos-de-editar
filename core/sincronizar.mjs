// Descobre a diferença de tempo entre dois sons da mesma cena, pelas subidas e descidas do volume.
// Usado para juntar duas câmeras e para trocar o som da câmera pelo do microfone.
import { lerSom } from "./midia.mjs";

const TX = 8000, P = 80; // janelas de 10 ms
export function envelope(arq) {
  const x = lerSom(arq, TX);
  const som = Float32Array.from({ length: Math.floor(x.length / P) }, (_, i) => { let s = 0; for (let k = 0; k < P; k++) s += x[i * P + k] ** 2; return Math.sqrt(s / P); });
  return { som, duracao: x.length / TX };
}
// Só as subidas e descidas: volume, microfone e conversa parecida não enganam.
const norma = (v) => { const l = Float64Array.from(v, (x) => Math.log(x + 30)); return l.map((x, i) => (i > 1 ? x - l[i - 2] : 0)); };

function fft(re, im, volta) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let t = 2; t <= n; t <<= 1) {
    const an = (volta ? 2 : -2) * Math.PI / t, m = t >> 1, cr = Float64Array.from({ length: m }, (_, k) => Math.cos(an * k)), ci = Float64Array.from({ length: m }, (_, k) => Math.sin(an * k));
    for (let i = 0; i < n; i += t) for (let k = 0; k < m; k++) { const a = i + k, b = a + m, r = re[b] * cr[k] - im[b] * ci[k], q = re[b] * ci[k] + im[b] * cr[k]; re[b] = re[a] - r; im[b] = im[a] - q; re[a] += r; im[a] += q; }
  }
}
const soma = (v) => { const s = new Float64Array(v.length + 1); for (let i = 0; i < v.length; i++) s[i + 1] = s[i] + v[i] ** 2; return s; };

/** B começou "segundos" depois de A. "semelhanca" vai de 0 a 1. Procura em toda a duração, com pelo menos "minimo" segundos em comum. */
export function comparar(somA, somB, { minimo, perto } = {}) {
  const a = norma(somA), b = norma(somB), curto = Math.min(a.length, b.length), junto = Math.max(100, Math.min(curto, Math.round((minimo ?? Math.max(4, Math.min(20, curto / 200))) * 100)));
  let n = 1; while (n < a.length + b.length) n <<= 1;
  const ra = new Float64Array(n), ia = new Float64Array(n), rb = new Float64Array(n), ib = new Float64Array(n);
  ra.set(a); rb.set(b); fft(ra, ia); fft(rb, ib);
  for (let i = 0; i < n; i++) { const r = ra[i] * rb[i] + ia[i] * ib[i], q = ia[i] * rb[i] - ra[i] * ib[i]; ra[i] = r; ia[i] = q; }
  fft(ra, ia, true);
  const qa = soma(a), qb = soma(b), valor = (d) => { const i0 = Math.max(0, d), i1 = Math.min(a.length, b.length + d); return i1 - i0 < junto ? -1 : ra[(d + n) % n] / n / Math.sqrt((qa[i1] - qa[i0]) * (qb[i1 - d] - qb[i0 - d]) || 1); };
  let m = [-1, 0], de = -b.length, ate = a.length;
  if (perto) [de, ate] = [Math.round((perto[0] - perto[1]) * 100), Math.round((perto[0] + perto[1]) * 100)];
  for (let d = de; d <= ate; d++) { const r = valor(d); if (r > m[0]) m = [r, d]; }
  // o melhor ponto fora da vizinhança: um pico verdadeiro se destaca dos outros
  let outro = 0;
  for (let d = de; d <= ate; d++) if (Math.abs(d - m[1]) > 50) outro = Math.max(outro, valor(d));
  const [e, c, f] = [valor(m[1] - 1), m[0], valor(m[1] + 1)], curva = e - 2 * c + f, fino = e > -1 && f > -1 && curva < 0 ? Math.max(-0.5, Math.min(0.5, (e - f) / (2 * curva))) : 0;
  return { segundos: (m[1] + fino) / 100, semelhanca: m[0], outro };
}

/** Compara a gravação com o áudio do microfone, no todo, no começo e no fim. Mede também se um dos aparelhos corre mais rápido. */
export function sincronizar(arqA, arqB) {
  const A = envelope(arqA), B = envelope(arqB), geral = comparar(A.som, B.som), g = geral.segundos;
  // "junto" exige um pico alto ou bem destacado: outra gravação nunca passa
  const certo = geral.semelhanca > 0.3 || (geral.semelhanca > 0.18 && geral.semelhanca > geral.outro * 1.8);
  const a0 = Math.max(0, g), a1 = Math.min(A.duracao, B.duracao + g), trecho = Math.min(40, (a1 - a0) / 2);
  const medir = (t) => { const i = Math.max(0, Math.round((t - g - 1) * 100)), x = comparar(A.som.slice(Math.round(t * 100), Math.round((t + trecho) * 100)), B.som.slice(i, Math.round((t - g + trecho + 1) * 100)), { minimo: trecho * 0.7, perto: [-(t - g - i / 100), 0.9] }); return { t: t + trecho / 2, segundos: t - i / 100 + x.segundos, semelhanca: x.semelhanca }; };
  let ritmo = 1, inicio = g;
  if (certo && a1 - a0 > 20) {
    const c = medir(a0), f = medir(a1 - trecho);
    if (Math.min(c.semelhanca, f.semelhanca) > 0.15 && f.t - c.t > 8) { const r = (f.segundos - c.segundos) / (f.t - c.t); if (Math.abs(r) < 0.005) { ritmo = 1 - r; inicio = c.segundos - r * c.t; } }
  }
  return { ...geral, certo, ritmo, inicio, junto: [a0, a1], A, B };
}
