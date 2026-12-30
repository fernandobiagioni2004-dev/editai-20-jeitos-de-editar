// Uso: node core/tomadas.mjs <nome-do-projeto>
// Lista as frases que a pessoa repetiu na gravação e sugere ficar com a última completa. Só sugere: quem edita lê e confirma.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { falhar, lerJson, pastaProjeto } from "./util.mjs";

const limpo = (t) => t.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** Frases: param na pontuação forte, na troca de trecho com pausa ou em 28 palavras. */
export function frases(c) {
  const l = [], emendas = c.trechos.map((x) => x.corte);
  for (const p of c.palavras) { const u = l.at(-1), ant = u?.at(-1), emenda = ant && emendas.some((e) => e > ant.a + 0.05 && e <= p.a + 0.12); if (!u || /[.!?…]$/.test(ant.t) || emenda || u.length >= 28) l.push([p]); else u.push(p); }
  return l;
}
/** Quanto do começo de A reaparece, na ordem, no começo de B (0 a 1). */
function repete(A, B) {
  const a = A.map((p) => limpo(p.t)).filter(Boolean), b = B.map((p) => limpo(p.t)).filter(Boolean).slice(0, a.length + 4), m = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] || (a[i - 1].length > 4 && b[j - 1].length > 4 && a[i - 1].slice(0, 5) === b[j - 1].slice(0, 5)) ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
  return a.length < 2 ? 0 : m[a.length][b.length] / a.length;
}
export function acharTomadas(c) {
  const f = frases(c), sai = [];
  // compara cada frase com o que vem logo depois, juntando pedaços: um recomeço costuma ser cortado no meio
  for (let i = 0; i < f.length - 1; i++) for (let j = i + 1; j <= Math.min(i + 3, f.length - 1); j++) {
    const B = [...f[j], ...(f[j + 1] || [])], n = f[i].filter((p) => limpo(p.t)).length, r = repete(f[i], B), mesmoComeco = limpo(f[i][0].t) === limpo(f[j][0].t);
    if ((n >= 4 && r >= 0.72) || (n >= 2 && n < 4 && r === 1 && mesmoComeco)) { sai.push({ de: f[i][0].i, ate: f[j - 1].at(-1).i, fica: f[j][0].i, certeza: r, texto: f.slice(i, j).flat().map((p) => p.t).join(" "), nova: B.slice(0, n + 3).map((p) => p.t).join(" ") }); i = j - 1; break; }
  }
  return sai;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const nome = process.argv[2] || falhar("Diga o nome do projeto: node core/tomadas.mjs meu-video"), l = acharTomadas(lerJson(join(pastaProjeto(nome), "palavras.json")));
  if (!l.length) console.log("Nenhuma frase repetida.");
  else { for (const x of l) console.log(`Palavras ${x.de}-${x.ate}: "${x.texto}"\n  foi dita de novo a partir da ${x.fica}: "${x.nova}..."`); console.log(`\nSe concordar com todas: --remover-palavras ${l.map((x) => (x.de === x.ate ? x.de : `${x.de}-${x.ate}`)).join(",")}`); }
}
