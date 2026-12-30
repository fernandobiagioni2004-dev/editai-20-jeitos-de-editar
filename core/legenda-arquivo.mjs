// Uso: node core/legenda-arquivo.mjs <nome-do-projeto>
// Grava saida/<nome>.srt (a legenda em arquivo, para YouTube, LinkedIn e afins) e, se o plano tiver capítulos, saida/<nome>-capitulos.txt, pronto para a descrição.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { segundos } from "./midia.mjs";
import { falhar, lerJson, pastaProjeto, TRABALHO } from "./util.mjs";

const hora = (t) => { const ms = Math.round(Math.max(0, t) * 1000), z = (n, k = 2) => String(n).padStart(k, "0"); return `${z(Math.floor(ms / 3600000))}:${z(Math.floor(ms / 60000) % 60)}:${z(Math.floor(ms / 1000) % 60)},${z(ms % 1000, 3)}`; };
/** Até duas linhas de 42 letras e 6 segundos por bloco; quebra na pontuação e nas pausas. */
export function srt(palavras, total) {
  const b = [];
  for (const p of palavras) {
    if (!p.t) { if (b.length) b.at(-1).b = p.b; continue; }
    const u = b.at(-1), txt = u && `${u.t} ${p.t}`;
    if (!u || p.quem !== u.quem || txt.length > 80 || p.b - u.a > 6 || p.a - u.b > 0.7 || (/[.!?…]$/.test(u.t) && u.t.length > 12) || (/[,;:]$/.test(u.t) && u.t.length > 48)) b.push({ t: p.t, a: p.a, b: p.b, quem: p.quem }); else { u.t = txt; u.b = p.b; }
  }
  const linhas = (t) => { if (t.length <= 42) return t; const ps = t.split(" "); let m = [Infinity, 1]; for (let i = 1; i < ps.length; i++) { const d = Math.max(ps.slice(0, i).join(" ").length, ps.slice(i).join(" ").length); if (d < m[0]) m = [d, i]; } return ps.slice(0, m[1]).join(" ") + "\n" + ps.slice(m[1]).join(" "); };
  return b.map((x, i) => `${i + 1}\n${hora(x.a)} --> ${hora(Math.min(b[i + 1]?.a ?? total, Math.max(x.b + 0.25, x.a + 0.8), total))}\n${linhas(x.t)}\n`).join("\n");
}
export function gravarLegenda(nome) {
  const pasta = pastaProjeto(nome), arq = join(pasta, "palavras.json"); if (!existsSync(arq)) return [];
  const c = lerJson(arq), p = existsSync(join(pasta, "plano.json")) ? lerJson(join(pasta, "plano.json")) : {}, saida = join(TRABALHO, "saida"), feitos = [];
  mkdirSync(saida, { recursive: true });
  writeFileSync(join(saida, nome + ".srt"), srt(c.palavras.map((w) => ({ ...w, t: p.correcoes?.[w.i] ?? w.t })), c.duracao)); feitos.push(`saida/${nome}.srt`);
  if (p.capitulos?.length) {
    const l = p.capitulos.map((x, k) => ({ t: k ? c.palavras[x.de]?.a ?? falhar(`O capítulo ${k + 1} cita a palavra ${x.de}, que não existe.`) : 0, titulo: x.titulo || `Parte ${k + 1}` }));
    writeFileSync(join(saida, nome + "-capitulos.txt"), l.map((x) => `${segundos(x.t).padStart(5, "0")} ${x.titulo}`).join("\n") + "\n"); feitos.push(`saida/${nome}-capitulos.txt`);
    if (l.length < 3 || l.some((x, k) => (l[k + 1]?.t ?? c.duracao) - x.t < 10)) console.warn("[EditAI] Aviso: o YouTube só mostra capítulos com 3 ou mais, cada um com pelo menos 10 segundos.");
  }
  return feitos;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log((gravarLegenda(process.argv[2] || falhar("Diga o nome do projeto."))).join("\n") || falhar("Este projeto não tem transcrição."));
