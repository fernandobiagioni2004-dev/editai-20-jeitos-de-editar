// Vídeo deitado que vira em pé: decide para onde o recorte aponta em cada instante. Segue o rosto e, com duas pessoas, troca para quem está falando.
import { acharRostos, seguir, suavizar } from "./rosto.mjs";
import { linhaDoTempo } from "./midia.mjs";
import { s3 } from "./util.mjs";

const meio = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
/** Duas pessoas fixas, longe uma da outra: devolve o caminho de cada uma e quanto a boca mexeu. */
function dupla({ quadros, w }, larg) {
  const dois = quadros.filter((q) => q.rostos.length >= 2);
  if (dois.length < quadros.length * 0.5) return null;
  const maiores = (q) => [...q.rostos].sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 2).sort((a, b) => a.x - b.x), cx = (f) => f.x + f.w / 2;
  const E = meio(dois.map((q) => cx(maiores(q)[0]))), D = meio(dois.map((q) => cx(maiores(q)[1])));
  if (D - E < larg * 0.55) return null;
  return [E, D].map((c) => { let u = null; return quadros.map((q) => { const f = q.rostos.filter((x) => Math.abs(cx(x) - c) < (D - E) / 2).sort((a, b) => b.w - a.w)[0]; u = f ? cx(f) : u ?? c; return { t: q.t, centro: u, boca: f?.boca ?? 0 }; }); });
}
/** Quem fala em cada momento, pelo movimento da boca. As duas ao mesmo tempo, ou trocas rápidas demais, viram "juntos". */
export function turnos([A, B], taxa) {
  const n = Math.round(taxa * 0.5), media = (P) => { const alto = [...P.map((p) => p.boca)].sort((a, b) => b - a)[Math.floor(P.length * 0.1)] || 1; return P.map((_, i) => { const j = P.slice(Math.max(0, i - n), i + n + 1); return j.reduce((s, p) => s + Math.min(1.5, p.boca / alto), 0) / j.length; }); };
  const a = media(A), b = media(B); let l = [], quem = a.reduce((s, x) => s + x, 0) >= b.reduce((s, x) => s + x, 0) ? 0 : 1;
  A.forEach((p, i) => { if (a[i] > b[i] * 1.5 && a[i] > 0.12) quem = 0; else if (b[i] > a[i] * 1.5 && b[i] > 0.12) quem = 1; const u = l.at(-1); u?.quem === quem ? (u.b = p.t + 1 / taxa) : l.push({ quem, a: u ? p.t : 0, b: p.t + 1 / taxa }); });
  const junta = (x) => x.reduce((o, y) => { o.at(-1)?.quem === y.quem ? (o.at(-1).b = y.b) : o.push({ ...y }); return o; }, []);
  l = junta(l.reduce((o, x) => { x.b - x.a < 0.5 && o.length ? (o.at(-1).b = x.b) : o.push(x); return o; }, []));
  // três trocas em menos de 4 s: os dois na tela
  for (let i = 1; i < l.length - 1; i++) if (l[i].b - l[i].a < 1.6 && l[i + 1].b - l[i + 1].a < 1.6) l[i].quem = l[i + 1].quem = 2;
  l = junta(l); l.at(-1).b = Infinity;
  return l;
}

/** Devolve { x: expressão do FFmpeg com o centro do recorte, de 0 a 1 da largura; trocas; divididas; lados } ou null se não houver rosto. */
export async function enquadrar(video, { w, h, duracao, trechos }) {
  const larg = h * 9 / 16, taxa = duracao > 1200 ? 4 : 8, de = Math.max(0, trechos[0][0] - 0.5), ate = Math.min(duracao, trechos.at(-1)[1] + 0.5);
  const r = await acharRostos(video, { taxa, de, ate, boca: true });
  if (!r) return null;
  const par = dupla(r, larg), pessoas = par ? par.map((p) => suavizar(p, taxa, ["centro"])) : [seguir(r)];
  if (!pessoas[0]) return null;
  const vez = par ? turnos(par, taxa) : [{ quem: 0, a: 0, b: Infinity }], pontos = [], prende = (c) => Math.min(1 - larg / w / 2, Math.max(larg / w / 2, c / w));
  // parada: posição fixa. Andando: acompanha. Só muda de vez na emenda ou na troca de pessoa.
  const por = (P, a, b) => { const l = P.filter((p) => p.t >= a - 0.2 && p.t <= b + 0.2); if (!l.length) return []; const c = l.map((p) => p.centro), m = meio(c), v = Math.max(...c) - Math.min(...c); return v < larg * 0.07 ? [[a, prende(m)], [b, prende(m)]] : [[a, prende(c[0])], ...l.filter((p, i) => p.t > a && p.t < b && i % Math.ceil(taxa / 4) === 0).map((p) => [p.t, prende(p.centro)]), [b, prende(c.at(-1))]]; };
  for (const [a, b] of trechos) for (const v of vez) { const i = Math.max(a, v.a), f = Math.min(b, v.b); if (f - i > 0.02) pontos.push(...por(pessoas[v.quem === 2 ? 0 : v.quem], i, f)); }
  if (!pontos.length) return null;
  const divididas = vez.filter((v) => v.quem === 2).map((v) => [v.a, Math.min(v.b, duracao)]);
  return { x: linhaDoTempo(pontos.map(([t, c]) => [s3(t), c])), pontos, duas: !!par, trocas: vez.map((v) => ({ quem: ["esquerda", "direita", "juntos"][v.quem], a: s3(v.a), b: s3(Math.min(v.b, duracao)) })), divididas, lados: par ? pessoas.map((P) => meio(P.map((p) => p.centro)) / w) : [] };
}
