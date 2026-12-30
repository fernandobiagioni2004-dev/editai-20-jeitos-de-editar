// Depois de um corte novo, os números das palavras mudam. Isto atualiza o plano.json para cada gráfico continuar na mesma palavra.
// O corte chama sozinho. O plano anterior fica em plano-antes.json.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { gravarJson, lerJson } from "./util.mjs";

const limpo = (t) => t.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** Liga cada palavra antiga à mesma palavra no corte novo, pelo lugar dela na gravação original. */
export function ligar(antes, depois) {
  const lugar = (c, p) => { const x = c.trechos.findLast((y) => y.corte <= p.a + 0.06) ?? c.trechos[0]; return x.bruto[0] + p.a - x.corte; };
  const N = depois.palavras.map((p) => ({ i: p.i, t: limpo(p.t), s: lugar(depois, p) })), mapa = new Map(), usadas = new Set();
  const A = antes.palavras.map((p) => ({ i: p.i, t: limpo(p.t), s: lugar(antes, p) }));
  // primeiro as de texto igual, da mais perto para a mais longe; depois, no lugar exato, as que a nova transcrição escreveu diferente
  for (const [folga, serve] of [[0.45, (a, n) => a.t === n.t], [0.12, () => true]]) {
    const pares = A.filter((a) => !mapa.has(a.i)).flatMap((a) => N.filter((n) => !usadas.has(n.i) && Math.abs(n.s - a.s) < folga && serve(a, n)).map((n) => [Math.abs(n.s - a.s), a.i, n.i])).sort((x, y) => x[0] - y[0]);
    for (const [, a, n] of pares) if (!mapa.has(a) && !usadas.has(n)) { mapa.set(a, n); usadas.add(n); }
  }
  return mapa;
}

/** "inicio": a palavra sumiu, vale a próxima que ficou. "fim": vale a anterior. */
export function remapearPlano(plano, mapa, ultimaAntes, ultimaDepois) {
  const perdidos = [], novo = structuredClone(plano);
  const ir = (i, lado, onde) => {
    if (!Number.isInteger(i)) return i;
    if (mapa.has(i)) return mapa.get(i);
    if (i >= ultimaAntes && lado === "fim") return ultimaDepois;
    for (let d = 1; d <= ultimaAntes + 1; d++) { const k = lado === "fim" ? i - d : i + d; if (mapa.has(k)) { if (onde) perdidos.push(`${onde} (palavra ${i})`); return mapa.get(k); } }
    perdidos.push(`${onde || "plano"} (palavra ${i})`); return lado === "fim" ? ultimaDepois : Math.min(i, ultimaDepois);
  };
  // dentro das peças, estas chaves são sempre palavras; "de" e "ate" só em algumas, porque em outras são valores
  const PALAVRA = ["em", "vai", "muda", "clique", "riscar", "direct", "curte"], ATE = ["digitando", "medidor", "busca"];
  const peca = (o, onde, tipo) => { if (Array.isArray(o)) return o.forEach((x, k) => peca(x, `${onde} ${k + 1}`, tipo)); if (!o || typeof o !== "object") return; for (const [k, v] of Object.entries(o)) { if (PALAVRA.includes(k) && Number.isInteger(v)) o[k] = ir(v, "inicio", `${onde}: ${k}`); else if (k === "ate" && ATE.includes(tipo)) o[k] = ir(v, "fim", `${onde}: ate`); else if (typeof v === "object") peca(v, onde, tipo); } };
  const some = (l, nome) => { if (!l) return l; const r = l.filter((x) => { let vivo = false; for (let i = x.de; i <= (x.ate ?? x.de); i++) vivo ||= mapa.has(i); if (!vivo && x.ate !== undefined) perdidos.push(`${nome} da palavra ${x.de} saiu junto com a fala`); return vivo || x.ate === undefined; }); for (const x of r) { x.de = ir(x.de, "inicio"); if (x.ate !== undefined) x.ate = ir(x.ate, "fim"); } return r; };
  if (novo.cenas) {
    // a cena cuja fala inteira saiu some; as outras começam na primeira palavra que ficou
    novo.cenas = novo.cenas.filter((c, k) => { const fim = (plano.cenas[k + 1]?.de ?? ultimaAntes + 1) - 1; let vivo = false; for (let i = c.de; i <= fim; i++) vivo ||= mapa.has(i); if (!vivo) perdidos.push(`a cena ${k + 1} saiu junto com a fala`); return vivo; });
    novo.cenas.forEach((c, k) => {
      c.de = k ? ir(c.de, "inicio", `começo da cena ${k + 1}`) : 0; if (c.ate !== undefined) c.ate = ir(c.ate, "fim");
      for (const z of c.zooms || []) { z.em = ir(z.em, "inicio", `cena ${k + 1}: zoom`); if (z.ate !== undefined) z.ate = ir(z.ate, "fim"); }
      if (c.atras) peca(c.atras, `cena ${k + 1}: palavra atrás`); if (c.grafico) peca(c.grafico, `cena ${k + 1}: ${c.grafico.tipo}`, c.grafico.tipo);
    });
  }
  novo.fixos = some(novo.fixos, "a peça fixa"); novo.fixos?.forEach((f) => peca(Object.fromEntries(Object.entries(f).filter(([k]) => !["de", "ate"].includes(k)).map(([k, v]) => [k, v])), f.tipo, f.tipo));
  novo.fixos?.forEach((f) => { for (const k of PALAVRA) if (Number.isInteger(f[k])) f[k] = ir(f[k], "inicio", `${f.tipo}: ${k}`); });
  novo.frases = some(novo.frases, "a frase"); novo.frases?.forEach((f) => { f.forte = Math.min(f.ate, Math.max(f.de, ir(f.forte, "inicio", "frase"))); });
  novo.capitulos?.forEach((c, k) => { c.de = k ? ir(c.de, "inicio") : 0; });
  if (novo.destaques) novo.destaques = [...new Set(novo.destaques.filter((i) => mapa.has(i)).map((i) => mapa.get(i)))];
  if (novo.correcoes) novo.correcoes = Object.fromEntries(Object.entries(novo.correcoes).filter(([i]) => mapa.has(+i)).map(([i, t]) => [mapa.get(+i), t]));
  if (Number.isInteger(novo.crescente)) novo.crescente = ir(novo.crescente, "inicio", "som crescente");
  if (novo.momentos) for (const [k, v] of Object.entries(novo.momentos)) novo.momentos[k] = Array.isArray(v) ? v.map((x) => ir(x, "inicio", k)) : ir(v, "inicio", k);
  novo.legendas?.forEach((b) => { if (Number.isInteger(b.palavra)) b.palavra = ir(b.palavra, "inicio", `legenda "${b.texto}"`); });
  novo.comentado?.tocar?.forEach((x) => { x.depois = ir(x.depois, "fim", "vídeo comentado"); });
  for (const k of ["fixos", "frases"]) if (novo[k] === undefined) delete novo[k];
  return { novo, perdidos: [...new Set(perdidos)] };
}

export function remapear(pasta, antes, depois) {
  const arq = join(pasta, "plano.json");
  if (!existsSync(arq)) return { texto: "" };
  const plano = lerJson(arq), mapa = ligar(antes, depois), { novo, perdidos } = remapearPlano(plano, mapa, antes.palavras.length - 1, depois.palavras.length - 1);
  if (JSON.stringify(plano) === JSON.stringify(novo) && !perdidos.length) return { texto: "O plano continua valendo: nenhum número de palavra mudou." };
  gravarJson(join(pasta, "plano-antes.json"), plano); gravarJson(arq, novo);
  const sob = existsSync(join(pasta, "cenas.mjs")) ? "\n  Há cenas sob medida: confira as chaves próprias delas, que não consigo reconhecer." : "";
  return { texto: `Plano atualizado: os gráficos continuam nas mesmas palavras (o anterior ficou em plano-antes.json).${perdidos.length ? "\n  Confira, porque a palavra saiu do corte:\n" + perdidos.map((p) => "    " + p).join("\n") : ""}${sob}` };
}
