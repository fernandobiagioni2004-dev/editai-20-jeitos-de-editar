// Peças do estilo Pixelado: desenhos de videogame antigo e telas brancas sobre papel quadriculado.
// Funcionam em qualquer estilo com "visual": "pixel". Recebem o mesmo { c, id, t, dur, alt, esc } das outras peças (docs/pecas.md).
import { rotulo, surge } from "./base.mjs";

// ---------- desenhos: cada letra é uma cor, o ponto é vazio, "x" é a cor pedida ----------
const TINTA = { k: "#1c1c1c", w: "#ffffff", g: "#e6e3dc", b: "#4c7be0", p: "#e46fa6", u: "#8b5cf6", y: "#f2c94c", Y: "#fff1a8", n: "#3db65a", c: "#e5634a", o: "#b86b3c", O: "#8a4a26", s: "#9fd3f5", x: "var(--px,#e5634a)" };
export const SPRITES = {
  robo: [".....cc.....", ".....kk.....", "..kkkkkkkk..", ".kggggggggk.", ".kgbbggbbgk.", ".kgbbggbbgk.", ".kggggggggk.", ".kggkkkkggk.", "..kkkkkkkk..", ".kkbbbbbbkk.", "kgkbbbbbbkgk", ".kkbbbbbbkk.", "..kk....kk.."],
  bicho: ["..x.....x..", "...x...x...", "..xxxxxxx..", ".xxkxxxkxx.", "xxxxxxxxxxx", "x.xxxxxxx.x", "x.x.....x.x", "...xx.xx..."],
  moeda: ["..kkkk..", ".kyyyyk.", "kyyYyyyk", "kyyYyyyk", "kyyYyyyk", "kyyyyyyk", ".kyyyyk.", "..kkkk.."],
  bau: [".kkkkkkkkkk.", "kooooooooook", "kOOOOOOOOOOk", "kkkkkyykkkkk", "kooookkooook", "kooooooooook", "kOOOOOOOOOOk", "kkkkkkkkkkkk"],
  bauaberto: ["..kkkkkkkk..", ".kOOOOOOOOk.", "kkkkkkkkkkkk", "kYYYYYYYYYYk", "kyyyyyyyyyyk", "kkkkkkkkkkkk", "kooooyyooook", "kooookkooook", "kooooooooook", "kOOOOOOOOOOk", "kkkkkkkkkkkk"],
  brilho: ["..y..", "..y..", "yyYyy", "..y..", "..y.."],
  pasta: ["kkkk......", "kyyyk.....", "kkkkkkkkkk", "kyyyyyyyyk", "kyyyyyyyyk", "kyyyyyyyyk", "kyyyyyyyyk", "kkkkkkkkkk"],
  monitor: ["kkkkkkkkkkkk", "kssssssssssk", "ksyysssssssk", "ksyysssssssk", "kssssssnnssk", "ksssssnnnnsk", "kssssssssssk", "kkkkkkkkkkkk", ".....kk.....", "...kkkkkk..."],
  imagem: ["kkkkkkkkkk", "ksssssyysk", "ksssssyysk", "kssnsssssk", "ksnnnssnnk", "knnnnnnnnk", "knnnnnnnnk", "kkkkkkkkkk"],
  camera: ["..kkk.....", "kkkkkkkkkk", "kgggkkgggk", "kggkbbkggk", "kggkbbkggk", "kgggkkgggk", "kkkkkkkkkk"],
  tomada: [".k..k.", ".k..k.", "kkkkkk", "kcccck", "kcccck", ".kcck.", "..kk..", "..kk.."],
  aviao: ["........kk", "......kkwk", "....kkwwwk", "..kkwwwwk.", "kkwwwgwk..", "...kggk...", "....kk...."],
  coracao: [".kk...kk.", "kcckkkcck", "kcwccccck", "kccccccck", ".kccccck.", "..kccck..", "...kck...", "....k...."],
  estrela: ["....kk....", "...kyyk...", "...kyyk...", "kkkkyykkkk", "kyyyyyyyyk", ".kyyyyyyk.", "..kyyyyk..", ".kyyyyyyk.", ".kyykkyyk.", ".kkk..kkk."],
  trofeu: ["..kkkkkk..", "kkkyyyykkk", "k.kyYyyk.k", "k.kyYyyk.k", ".kkyyyykk.", "...kyyk...", "....kk....", "....kk....", "...kyyk...", "..kkkkkk.."],
  lampada: ["..kkkk..", ".kyyyyk.", "kyYyyyyk", "kyYyyyyk", "kyyyyyyk", ".kyyyyk.", "..kyyk..", "..kggk..", "..kggk..", "...kk..."],
  relogio: ["..kkkkkk..", ".kwwwwwwk.", "kwwwkwwwwk", "kwwwkwwwwk", "kwwwkkkwwk", "kwwwwwwwwk", "kwwwwwwwwk", ".kwwwwwwk.", "..kkkkkk.."],
  livro: ["kkkkkkkkkk", "kbbbkkbbbk", "kbwwkkwwbk", "kbwwkkwwbk", "kbwwkkwwbk", "kbwwkkwwbk", "kbbbkkbbbk", "kkkkkkkkkk"],
  balao: [".kkkkkkkk.", "kwwwwwwwwk", "kwkwkkwkwk", "kwwwwwwwwk", "kwkkkwkkwk", "kwwwwwwwwk", ".kkwkkkkk.", "..kwk.....", "..kk......"],
  celular: ["kkkkkkk", "kgkkkgk", "ksssssk", "kswswsk", "ksssssk", "kskkksk", "ksssssk", "kgggggk", "kggkggk", "kkkkkkk"],
  feliz: ["..kkkkkk..", ".kyyyyyyk.", "kyykyykyyk", "kyykyykyyk", "kyyyyyyyyk", "kykyyyykyk", "kyykkkkyyk", ".kyyyyyyk.", "..kkkkkk.."],
  bravo: ["..kkkkkk..", ".kcccccck.", "kckcccckck", "kcckcckcck", "kcckcckcck", "kcccccccck", "kcckkkkcck", ".kkcccckk.", "..kkkkkk.."],
  cadeado: ["..kkkk..", ".kk..kk.", ".k....k.", "kkkkkkkk", "kyyyyyyk", "kyykkyyk", "kyykkyyk", "kyyyyyyk", "kkkkkkkk"],
  fogo: ["....k....", "...kck...", "..kcck.k.", ".kccckkck", ".kcccccck", "kccyyccck", "kcyyYycck", ".kcyYyck.", "..kkkkk.."],
  foguete: ["....kk....", "...kwwk...", "..kwwwwk..", "..kwbbwk..", "..kwbbwk..", "..kwwwwk..", ".kkwwwwkk.", "kckwwwwkck", "kkkkkkkkkk", "...cyyc...", "....yy...."],
  muro: ["kkkkkkkkkkkk", "kccckcccckck", "kccckcccckck", "kkkkkkkkkkkk", "kckcccckccck", "kckcccckccck", "kkkkkkkkkkkk", "kccckcccckck", "kccckcccckck", "kkkkkkkkkkkk"],
  lapis: [".......kk.", "......kpck", ".....kyykk", "....kyyyk.", "...kyyyk..", "..kyyyk...", ".kgyyk....", ".kggk.....", "kkkk......"],
};
const CORES = ["#4c7be0", "#e46fa6", "#f2c94c", "#3db65a", "#8b5cf6"];
/** Desenho em pixel com a largura pedida. "cor" pinta os que usam x (o bicho). */
export function sprite(nome, largura, cor) {
  const l = SPRITES[nome] ?? SPRITES.robo, w = l[0].length, h = l.length;
  return `<svg width="${largura}" height="${Math.round(largura * h / w)}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" style="display:block;flex:none${cor ? `;--px:${cor}` : ""}">${l.map((r, y) => [...r].map((q, x) => (q === "." ? "" : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${TINTA[q]}"/>`)).join("")).join("")}</svg>`;
}
const f2 = (v) => +(+v).toFixed(2);
/** Balança em dois quadros, como sprite parado de jogo, até a cena acabar. */
const balanca = (sel, dur, alt = 8, de = 0.05) => `tl.to("${sel}",{y:-${alt},duration:.28,ease:"steps(1)",yoyo:true,repeat:${Math.max(1, Math.floor((dur - de) / 0.28) - 1)},stagger:.07},${f2(de)});`;
const mil = (v) => Number(v).toLocaleString("pt-BR");
const sobe = (sel, de, ate, t, d, passos) => `{const o={v:${de}},e=document.querySelector("${sel}"),f=v=>Math.round(v).toLocaleString("pt-BR");e.textContent=f(${de});tl.to(o,{v:${ate},duration:${f2(d)},ease:"steps(${passos || 14})",onUpdate:()=>{e.textContent=f(o.v)}},${f2(t)});}`;
const CARTA = `.px-c{background:var(--sup2);border:2px solid var(--linha);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.08);color:var(--papel)}.px-t{display:inline-block;font:600 28px/1.1 var(--fm);color:var(--cor2);background:color-mix(in srgb,var(--cor) 18%,var(--sup2));padding:9px 14px;border-radius:7px;white-space:nowrap}.px-n{font:900 220px/1 var(--fd);letter-spacing:-.05em;color:var(--papel);white-space:nowrap}.px-n small{font-size:.5em;letter-spacing:-.03em}.px-h{font:800 50px/1.08 var(--fd);letter-spacing:-.025em}.px-p{font:500 31px/1.3 var(--ft);color:var(--txt2)}`;

/** Um desenho grande com um cartão inclinado ao lado. Com "abre", o baú se abre na palavra "em". */
export function desenho({ c, id, t, dur, alt, esc }) {
  const baixo = alt < 700, k = t(c.em), bau = c.sprite === "bau", L = baixo ? 290 : 400;
  return {
    css: CARTA + `.de{position:relative;display:flex;flex-direction:${baixo ? "row" : "column"};align-items:center;justify-content:center;gap:${baixo ? 44 : 70}px}.dd{position:relative;width:${L}px;flex:none}.dd>div{position:relative}.dd .ab{position:absolute;left:0;bottom:0}.dq{max-width:${baixo ? 560 : 820}px;padding:34px 38px;display:flex;flex-direction:column;align-items:flex-start;gap:18px}.db{position:absolute}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="de"><div class="dd"><div id="${id}-s">${bau ? `<div id="${id}-f">${sprite("bau", L)}</div><div class="ab" id="${id}-a" style="opacity:0">${sprite("bauaberto", L)}</div>` : sprite(c.sprite, L)}</div>${[[-46, -70, 60], [L - 30, -104, 48], [L * 0.4, -120, 38]].map(([x, y, w], i) => `<div class="db" id="${id}-b${i}" style="left:${x}px;top:${y}px;opacity:0">${sprite("brilho", w)}</div>`).join("")}</div>
<div class="px-c dq" id="${id}-q"><div class="px-h">${esc(c.texto)}</div>${c.etiqueta ? `<div class="px-t">${esc(c.etiqueta)}</div>` : ""}</div></div>`,
    js: (c.titulo ? `tl.set("#${id}-rot",{opacity:1},0);` : "") + surge(`#${id}-s`, 0.03) + (bau ? `tl.set("#${id}-f",{opacity:0},${k});tl.set("#${id}-a",{opacity:1},${k});` : balanca(`#${id}-s`, dur, 10, 0.35))
      + [0, 1, 2].map((i) => `tl.fromTo("#${id}-b${i}",{opacity:0,scale:.2},{opacity:1,scale:1,duration:.2,ease:"steps(3)"},${f2(k + i * 0.08)});tl.to("#${id}-b${i}",{opacity:0,duration:.01},${f2(Math.min(dur - 0.05, k + 0.9 + i * 0.1))});`).join("")
      + `tl.fromTo("#${id}-q",{opacity:0,scale:.3,x:${baixo ? -200 : 0},y:${baixo ? 60 : -200},rotation:-10},{opacity:1,scale:1,x:0,y:0,rotation:${baixo ? 4 : -3},duration:.3,ease:"steps(5)"},${k});`,
    sons: [{ t: k, tipo: "pop" }],
  };
}

/** Número gigante e uma pilha de moedas que encolhe ou cresce de "de" para "para" na palavra "muda". */
export function moedas({ c, id, t, dur, alt, esc }) {
  const baixo = alt < 700, N = baixo ? 6 : 10, a = t(c.em), k = t(c.muda), maior = Math.max(c.de, c.para), q = (v) => Math.max(1, Math.round(N * v / maior)), qa = q(c.de), qb = q(c.para), P = baixo ? 52 : 50, desce = qb < qa, un = (x) => (x ? `<small>${esc(x)}</small>` : "");
  return {
    css: CARTA + `.mo{display:flex;flex-direction:${baixo ? "row" : "column"};align-items:center;justify-content:center;gap:${baixo ? 60 : 40}px;width:940px}.mt{text-align:center}.mt i{font:700 30px var(--fm);font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:var(--cor2)}.mt .px-n{font-size:${baixo ? 170 : 250}px;margin-top:10px}.mp{position:relative;width:340px;height:${N * P + 170}px;flex:none}.ml{position:absolute;left:0;width:340px;height:${P - 8}px;border:5px solid #1c1c1c;background:#f2c94c;box-shadow:inset 0 6px 0 #fff1a8}.mr{position:absolute;left:102px;bottom:0}.mg{position:absolute;left:-14px;right:-14px;bottom:0;height:${qa * P + 160}px;border:4px dashed var(--linha);border-radius:8px}`,
    html: `<div class="mo"><div class="mt">${c.titulo ? `<i>${esc(c.titulo)}</i>` : ""}<div class="px-n" id="${id}-n">${un(c.prefixo)}<span id="${id}-v">${mil(c.de)}</span>${un(c.sufixo)}</div></div><div class="mp"><div class="mg" id="${id}-g" style="opacity:0"></div>${Array.from({ length: N }, (_, i) => `<div class="ml" id="${id}-l${i}" style="bottom:${i * P}px;opacity:0"></div>`).join("")}<div class="mr" id="${id}-r">${sprite("robo", 136)}</div></div></div>`,
    js: surge(`#${id}-n`, a) + `tl.set("#${id}-r",{y:${-qa * P}},0);` + Array.from({ length: qa }, (_, i) => `tl.set("#${id}-l${i}",{opacity:1},0);`).join("")
      + Array.from({ length: Math.abs(qa - qb) }, (_, i) => { const n = desce ? qa - 1 - i : qa + i, q = f2(k + i * 0.06); return `tl.set("#${id}-l${n}",{opacity:${+!desce}},${q});tl.set("#${id}-r",{y:${-(desce ? n : n + 1) * P}},${q});`; }).join("")
      + (desce ? `tl.set("#${id}-g",{opacity:1},${f2(k + 0.1)});` : "") + sobe(`#${id}-v`, c.de, c.para, k, 0.6) + `tl.set("#${id}-n",{color:"var(--cor)"},${f2(k + 0.6)});tl.fromTo("#${id}-n",{scale:1.14},{scale:1,duration:.2,ease:"steps(3)",immediateRender:false},${f2(k + 0.6)});`,
    sons: [{ t: k, tipo: "impacto" }],
  };
}

/** Um quadradinho para cada item de um total dito na fala (até 100). "acesos" pinta só uma parte. */
export function quadradinhos({ c, id, t, alt, esc }) {
  const baixo = alt < 700, n = Math.min(100, c.valor), a = t(c.em), col = n > 60 ? 20 : n > 24 ? 13 : Math.min(n, 8), lin = Math.ceil(n / col), G = Math.min(Math.floor(900 / col), Math.floor((baixo ? 260 : 480) / lin), 90), d = Math.min(1.1, 0.03 * n);
  return {
    css: CARTA + `.qt{font:700 32px var(--fm);letter-spacing:.12em;text-transform:uppercase;color:var(--cor2)}.qg{display:grid;grid-template-columns:repeat(${col},${G}px)}.qg div{width:${G - 10}px;height:${G - 10}px;border:4px solid #1c1c1c;background:var(--sup2)}.qg i{display:block;width:100%;height:100%;opacity:0}.qn .px-n{font-size:${baixo ? 170 : 250}px}`,
    html: (c.titulo ? `<div class="qt" id="${id}-t">${esc(c.titulo)}</div>` : "") + `<div class="qn"><div class="px-n" id="${id}-n">0</div></div><div class="qg" id="${id}-g">${Array.from({ length: n }, (_, i) => `<div><i style="background:${[...CORES, "#e5634a"][i % 6]}"></i></div>`).join("")}</div>`,
    js: surge(`#${id}-g`, 0.03) + sobe(`#${id}-n`, 0, c.valor, a, d, n > 30 ? 20 : n) + `tl.to("#${id}-g div:nth-child(-n+${c.acesos ?? n}) i",{opacity:1,duration:.01,stagger:${(d / n).toFixed(4)}},${a});`,
    sons: [{ t: a, tipo: "pop" }],
  };
}

/** A cena de clímax, em tela cheia: um palco de jogo com duas torres de moedas e o placar de cada uma. Uma por vídeo. */
export function arena({ c, id, t, dur, esc }) {
  const max = c.escala ?? Math.max(...c.itens.map((x) => x.valor)), min = c.base ?? 0, B = 1190, T = 560, x0 = [170, 610];
  const alto = c.itens.map((x) => Math.max(60, Math.round(T * (x.valor - min) / (max - min) / 40) * 40)), venc = c.vence ?? 0;
  return {
    area: [0, 1920], legenda: 1270,
    css: `#${id}-cx{left:0;width:1080px;display:block}.ar{position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.2),transparent 62%),#1e1b3a;overflow:hidden}.ag{position:absolute;left:0;right:0;top:0;height:34px;background:repeating-linear-gradient(90deg,#3a3566 0 44px,#2d2950 44px 88px)}.aj{position:absolute;top:0;width:560px;height:1300px;background:linear-gradient(rgba(255,255,255,.16),transparent 90%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%)}.ap{position:absolute;left:0;right:0;top:${B}px;bottom:0;background:repeating-linear-gradient(90deg,#7a4e2c 0 5px,#8a5a34 5px 90px);border-top:8px solid #1c1c1c}.at0{position:absolute;left:0;right:0;top:250px;display:flex;justify-content:center}.at0 b{font:400 40px/1.3 "EdPixel",monospace;color:#fff;background:#0b0b0b;border:6px solid #fff;padding:20px 30px;text-align:center;max-width:880px}.ao{position:absolute;width:300px;bottom:${1920 - B}px;border:8px solid #1c1c1c;border-bottom:0;background:repeating-linear-gradient(0deg,#f2c94c 0 32px,#c99a1e 32px 40px)}.av{position:absolute;z-index:3;width:380px;text-align:center}.av b{display:inline-block;font:400 44px/1 "EdPixel",monospace;background:#0b0b0b;border:6px solid;padding:20px 18px 14px;white-space:nowrap}.an{position:absolute;top:${B - 84}px;width:400px;text-align:center;z-index:2}.an b{display:inline-block;font:400 ${Math.min(31, Math.floor(370 / Math.max(...c.itens.map((x) => x.texto.length))))}px/1.3 "EdPixel",monospace;background:#0b0b0b;color:#fff;padding:14px 14px 10px;white-space:nowrap}.af{position:absolute;width:20px;height:20px;opacity:0}.ab0{position:absolute;top:1450px}`,
    html: `<div class="ar"><div class="ag"></div><div class="aj" style="left:40px"></div><div class="aj" style="left:480px"></div><div class="ap"></div><div class="at0"><b id="${id}-t">${esc(c.titulo)}</b></div>${c.itens.map((x, i) => `<div class="ao" id="${id}-o${i}" style="left:${x0[i]}px;height:${alto[i]}px"></div><div class="av" id="${id}-p${i}" style="left:${x0[i] - 40}px;top:${B - alto[i] - 112}px;color:${i === venc ? "#4fd070" : "#ff7a60"}"><b><span id="${id}-v${i}">0</span>${esc(x.sufixo || "")}</b></div><div class="an" style="left:${x0[i] - 50}px"><b>${esc(x.texto)}</b></div>`).join("")}${Array.from({ length: 14 }, (_, i) => `<i class="af" id="${id}-f${i}" style="left:${x0[venc] + 140}px;top:${B - alto[venc] - 90}px;background:${CORES[i % 5]}"></i>`).join("")}${CORES.map((q, i) => `<div class="ab0" id="${id}-b${i}" style="left:${86 + i * 200}px">${sprite("bicho", 108, q)}</div>`).join("")}</div>`,
    js: `tl.fromTo("#${id}-t",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.24,ease:"steps(4)"},.08);` + c.itens.map((x, i) => {
      const a = t(x.em), n = Math.round(alto[i] / 40), d = 0.75, casas = Number.isInteger(x.valor) ? 0 : 1;
      return `tl.fromTo("#${id}-o${i}",{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0% 0 0 0)",duration:${d},ease:"steps(${n})"},${a});tl.set("#${id}-p${i}",{opacity:0},0);tl.set("#${id}-p${i}",{opacity:1},${a});tl.fromTo("#${id}-p${i}",{y:${alto[i]}},{y:0,duration:${d},ease:"steps(${n})"},${a});{const o={v:0},e=document.querySelector("#${id}-v${i}"),f=v=>v.toLocaleString("pt-BR",{minimumFractionDigits:${casas},maximumFractionDigits:${casas}});tl.to(o,{v:${x.valor},duration:${d},ease:"steps(12)",onUpdate:()=>{e.textContent=f(o.v)}},${a});}`;
    }).join("") + Array.from({ length: 14 }, (_, i) => { const a = t(c.itens[venc].em) + 0.75, g = i / 14 * 6.283, r = 170 + (i % 3) * 60; return `tl.fromTo("#${id}-f${i}",{opacity:1,x:0,y:0},{x:${Math.round(Math.cos(g) * r)},y:${Math.round(Math.sin(g) * r * 0.8)},opacity:0,duration:.8,ease:"steps(9)",immediateRender:false},${f2(Math.min(a, dur - 0.1))});`; }).join("")
      + CORES.map((_, i) => balanca(`#${id}-b${i}`, dur, 22, 0.05 + i * 0.09)).join(""),
    sons: [{ t: 0.05, tipo: "passagem" }, ...c.itens.map((x) => ({ t: t(x.em) + 0.7, tipo: "impacto" }))],
  };
}

/** Cartões com um desenho cada, um por palavra. "riscar" carimba um X em cima do item. */
export function tirinha({ c, id, t, alt, esc }) {
  const n = c.itens.length, baixo = alt < 700, dois = n > 3 && !baixo, L = dois ? 400 : Math.min(n > 3 ? 208 : 280, 880 / n);
  return {
    css: CARTA + `.ti{display:flex;gap:24px;flex-wrap:wrap;justify-content:center;width:940px}.tg{position:relative;width:${L}px;min-height:${baixo ? 330 : 380}px;border:4px dashed var(--linha);border-radius:14px}.tc{position:relative;width:100%;height:100%;min-height:${baixo ? 322 : 372}px;padding:32px 14px 26px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:24px;text-align:center}.tc span{font:700 ${dois ? 42 : n > 3 ? 27 : 33}px/1.12 var(--ft)}.tx{position:absolute;left:50%;top:32px;width:170px;height:170px;margin-left:-85px;color:var(--cor)}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="ti">${c.itens.map((x, i) => `<div class="tg"><div class="px-c tc" id="${id}-i${i}"><div id="${id}-d${i}">${sprite(x.sprite, dois ? 210 : n > 3 ? 130 : 160, CORES[i % 5])}</div><span>${esc(x.texto)}</span>${x.riscar != null ? `<svg class="tx" id="${id}-x${i}" viewBox="0 0 9 9" shape-rendering="crispEdges">${Array.from({ length: 9 }, (_, k) => `<rect x="${Math.max(0, k - 0.5)}" y="${k}" width="1.900" height="1.02" fill="currentColor"/><rect x="${Math.min(7.1, 8 - k - 0.4)}" y="${k}" width="1.900" height="1.02" fill="currentColor"/>`).join("")}</svg>` : ""}</div></div>`).join("")}</div>`,
    js: (c.titulo ? `tl.set("#${id}-rot",{opacity:1},0);` : "") + c.itens.map((x, i) => surge(`#${id}-i${i}`, t(x.em)) + (x.riscar != null ? `tl.fromTo("#${id}-x${i}",{opacity:0,scale:1.8,rotation:-12},{opacity:1,scale:1,rotation:0,duration:.18,ease:"steps(3)"},${Math.max(t(x.riscar), t(x.em) + 0.26).toFixed(2)});tl.set("#${id}-d${i}",{opacity:.45},${Math.max(t(x.riscar), t(x.em) + 0.26).toFixed(2)});` : "")).join(""),
    sons: c.itens.map((x) => ({ t: t(x.riscar ?? x.em), tipo: x.riscar != null ? "clique" : "pop" })),
  };
}

/** Medidor que enche até o vermelho, com moedas jorrando. Só ilustra: não mostra número. */
export function medidor({ c, id, t, dur, alt, esc }) {
  const baixo = alt < 700, H = baixo ? 380 : 620, a = t(c.em), d = Math.max(0.5, Math.min(1.6, (c.ate ? t(c.ate) : a + 1.2) - a)), k = f2(a + d * 0.6);
  return {
    css: CARTA + `.me{position:relative;display:flex;align-items:center;gap:90px}.mh{text-align:center}.mh i{display:block;font:700 28px var(--fm);font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:var(--cor2);margin-bottom:16px}.mb{position:relative;width:120px;height:${H}px;margin:0 auto;border:7px solid #1c1c1c;background:var(--sup2)}.mb div{position:absolute;inset:0;background:repeating-linear-gradient(0deg,var(--cor) 0 20px,color-mix(in srgb,var(--cor) 76%,#000) 20px 26px)}.mm{position:absolute;right:20px;top:60px;opacity:0}`,
    html: `<div class="me"><div id="${id}-s">${sprite(c.sprite || "robo", baixo ? 280 : 380)}</div><div class="mh"><i>${esc(c.titulo)}</i><div class="mb"><div id="${id}-b"></div></div></div>${Array.from({ length: 9 }, (_, i) => `<div class="mm" id="${id}-m${i}">${sprite("moeda", 72)}</div>`).join("")}</div>`,
    js: surge(`#${id}-s`, 0.03) + balanca(`#${id}-s`, dur, 10, 0.3) + `tl.fromTo("#${id}-b",{clipPath:"inset(92% 0 0 0)"},{clipPath:"inset(0% 0 0 0)",duration:${f2(d)},ease:"steps(14)"},${a});`
      + Array.from({ length: 9 }, (_, i) => { const q = f2(Math.min(dur - 0.2, k + i * 0.09)), x = -120 - (i * 137 % 460), y = H * 0.55 + (i * 71 % 210); return `tl.set("#${id}-m${i}",{opacity:1},${q});tl.to("#${id}-m${i}",{keyframes:[{x:${Math.round(x * 0.45)},y:-90,duration:.24,ease:"steps(4)"},{x:${x},y:${Math.round(y)},duration:.4,ease:"steps(7)"}]},${q});`; }).join(""),
    sons: [{ t: a, tipo: "pop" }, { t: k, tipo: "impacto" }],
  };
}

/** Terminal ou campo de texto que digita a frase, com um desenho ao lado que acorda no fim. */
export function digitando({ c, id, t, dur, alt, esc }) {
  const a = t(c.em), fim = c.ate ? t(c.ate) : a + 0.9, L = [...c.texto], d = Math.max(0.3, fim - a), tam = c.texto.length > 44 ? 40 : c.texto.length > 22 ? 48 : 58;
  return {
    css: CARTA + `.dg{width:900px;padding:32px 38px 40px}.dp{display:flex;gap:12px;margin-bottom:28px}.dp i{width:20px;height:20px;border-radius:50%}.dx{font:600 ${tam}px/1.32 var(--fm);letter-spacing:-.02em;min-height:${Math.round(tam * 1.32)}px}.dx u{text-decoration:none;opacity:0}.dx b{color:var(--cor)}.dn{display:flex;align-items:center;gap:36px;justify-content:center}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="px-c dg" id="${id}-q"><div class="dp"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div><div class="dx">${c.sinal === false ? "" : "<b>&gt;</b> "}${L.map((l) => `<u>${l === " " ? " " : esc(l)}</u>`).join("")}</div></div>${c.sprite === false ? "" : `<div class="dn" id="${id}-s">${sprite(c.sprite || "robo", alt < 700 ? 130 : 260)}</div>`}`,
    js: (c.titulo ? `tl.set("#${id}-rot",{opacity:1},0);` : "") + surge(`#${id}-q`, 0.03) + `tl.to("#${id}-q u",{opacity:1,duration:.01,stagger:${(d / L.length).toFixed(4)}},${a});` + (c.sprite === false ? "" : `tl.set("#${id}-s",{opacity:.35},0);tl.set("#${id}-s",{opacity:1},${f2(Math.min(fim, dur - 0.1))});` + (dur - fim > 0.7 ? balanca(`#${id}-s`, dur, 14, fim) : "")),
    sons: [{ t: a, tipo: "clique" }],
  };
}

/** Cartão com etiquetas que entram uma por palavra, e a turma de bichinhos na prateleira. */
export function turma({ c, id, t, dur, alt, esc }) {
  const L = alt < 700 ? 104 : 140;
  return {
    css: CARTA + `.tu{width:900px;padding:38px 42px;display:flex;flex-direction:column;gap:20px;align-items:flex-start}.tl{display:flex;align-items:center;gap:24px}.te{display:flex;flex-wrap:wrap;gap:14px}.tp{display:flex;gap:${alt < 700 ? 60 : 44}px;padding:0 24px 12px;border-bottom:12px solid var(--linha)}`,
    html: `<div class="px-c tu" id="${id}-q"><div class="tl">${c.sprite ? sprite(c.sprite, 84) : ""}<div class="px-h">${esc(c.texto)}</div></div>${c.sub ? `<div class="px-p">${esc(c.sub)}</div>` : ""}<div class="te">${(c.itens || []).map((x, i) => `<div class="px-t" id="${id}-i${i}">${esc(x.texto)}</div>`).join("")}</div></div><div class="tp">${CORES.map((q, i) => `<div id="${id}-b${i}">${sprite("bicho", L, q)}</div>`).join("")}</div>`,
    js: surge(`#${id}-q`, c.em != null ? t(c.em) : 0.03) + (c.itens || []).map((x, i) => surge(`#${id}-i${i}`, t(x.em))).join("") + CORES.map((_, i) => balanca(`#${id}-b${i}`, dur, 16, 0.05 + i * 0.09)).join(""),
    sons: (c.itens || []).map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Uma imagem de verdade (print, notícia, post) em um cartão branco levemente inclinado, com um desenho preso no canto. */
export function recorte({ c, id, t, dur, alt, esc }) {
  const H = c.altura || Math.min(alt - 130, 640);
  return {
    css: CARTA + `.rc{position:relative;width:880px;padding:20px 20px 0}.rc img{display:block;width:100%;height:${H}px;object-fit:cover;object-position:${c.posicao || "50% 0"};border-radius:6px}.rc p{font:600 32px/1 var(--fm);color:var(--txt2);padding:20px 6px 22px}.rs{position:absolute;right:-26px;bottom:-30px}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="px-c rc" id="${id}-q"><img src="${c.foto}" alt=""><p>${esc(c.texto || "")}</p>${c.sprite ? `<div class="rs" id="${id}-s">${sprite(c.sprite, 130)}</div>` : ""}</div>`,
    js: (c.titulo ? `tl.set("#${id}-rot",{opacity:1},0);` : "") + `tl.fromTo("#${id}-q",{opacity:0,scale:1.15,rotation:-7},{opacity:1,scale:1,rotation:-1.5,duration:.26,ease:"steps(4)"},${t(c.em)});` + (c.sprite ? `tl.fromTo("#${id}-s",{opacity:0,scale:.3},{opacity:1,scale:1,duration:.2,ease:"steps(3)"},${f2(t(c.em) + 0.3)});` + (dur > 1.6 ? balanca(`#${id}-s`, dur, 10, t(c.em) + 0.7) : "") : ""),
    sons: [{ t: t(c.em), tipo: "pop" }],
  };
}

/** Chamada final em um cartão só: 1 Seguir, 2 Comente. A palavra é digitada e o aviãozinho sai no Direct. */
export function seguir({ c, id, t, alt, esc }) {
  const k = t(c.clique), m = c.comente, a = m ? t(m.em) : 0, L = m ? [...m.texto] : [];
  return {
    css: CARTA + `.sg{position:relative;width:920px;padding:44px 40px;display:flex;flex-direction:column;gap:40px}.sl{display:flex;align-items:center;gap:24px}.sl>em{flex:none;width:60px;height:60px;border-radius:50%;background:var(--cor);color:var(--sobre);font:800 34px/60px var(--fd);font-style:normal;text-align:center}.sl img{width:104px;height:104px;border-radius:50%;object-fit:cover}.sl .g{flex:1;min-width:0}.sl .px-p{font-size:31px;white-space:nowrap}.sb{position:relative;width:236px;height:80px}.sb div{position:absolute;inset:0;border-radius:10px;background:#1c1c1c;color:#fff;font:700 33px/80px var(--ft);text-align:center}.sb .v{background:var(--linha);color:var(--papel);opacity:0}.sc{flex:1;height:84px;border:3px solid var(--linha);border-radius:10px;padding:0 26px;font:800 40px/80px var(--fm);letter-spacing:.08em;color:var(--papel);white-space:nowrap}.sc u{text-decoration:none;opacity:0}.sm{position:absolute;left:0;top:0;z-index:3}.sa{opacity:0}`,
    html: `<div class="px-c sg" id="${id}-q"><div class="sl"><em>1</em>${c.foto ? `<img src="${c.foto}" alt="">` : ""}<div class="g"><div class="px-h" style="font-size:44px">${esc(c.texto || "Seguir")}</div><div class="px-p">${esc(c.arroba)}</div></div><div class="sb"><div id="${id}-a">Seguir</div><div class="v" id="${id}-d">Seguindo</div></div></div>${m ? `<div class="sl"><em>2</em><div class="px-h" style="font-size:44px">Comente</div><div class="sc" id="${id}-c">${L.map((l) => `<u>${esc(l)}</u>`).join("")}</div></div>` : ""}<div class="sm" id="${id}-m"><svg width="62" height="86" viewBox="0 0 24 34"><path d="M2 2 L2 27 L8 21 L12 31 L16 29 L12 20 L20 20 Z" fill="#1c1c1c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div></div>${c.direct != null ? `<div class="sa" id="${id}-v">${sprite("aviao", alt < 700 ? 120 : 200)}</div>` : ""}`,
    js: surge(`#${id}-q`, 0.03) + `tl.fromTo("#${id}-m",{x:560,y:330},{x:770,y:104,duration:.4,ease:"power2.inOut"},${f2(Math.max(0.1, k - 0.42))});tl.to("#${id}-m",{scale:.85,duration:.08,yoyo:true,repeat:1},${k});tl.set("#${id}-a",{opacity:0},${f2(k + 0.08)});tl.set("#${id}-d",{opacity:1},${f2(k + 0.08)});tl.to("#${id}-m",{opacity:0,duration:.1},${f2(k + 0.5)});`
      + (m ? `tl.to("#${id}-c u",{opacity:1,duration:.01,stagger:.05},${a});` : "") + (c.direct != null ? `tl.set("#${id}-v",{opacity:1},${t(c.direct)});tl.fromTo("#${id}-v",{x:-260,y:40},{x:240,y:-20,duration:.8,ease:"steps(10)"},${t(c.direct)});` : ""),
    sons: [{ t: k, tipo: "clique" }, ...(m ? [{ t: a, tipo: "clique" }] : [])],
  };
}
