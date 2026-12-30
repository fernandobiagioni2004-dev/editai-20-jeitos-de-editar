// 05 Lista com contador: número gigante em contorno atrás da pessoa, que muda de lado a cada item.
// dados: { rotulo, itens:[{ n:5, texto:["Áudio","[abafado]"], lado:"d|e|c" }] } | momentos: itens (lista)
import { pal, unidades } from "./kit.mjs";
export default function contador({ d, m, D, P, esc }) {
  const n = d.itens.length, seg = 115, vao = 9.7;
  const px = { d: 480, e: 238, c: 360 };
  // lugar do número e do texto conforme o lado da pessoa
  const LN = { d: [600, 0], e: [500, 90], c: [360, 0] };
  const LUG = { d: [469, 745, 680], e: [260, 749, 680], c: [364, 816, 563], a: [482, 857, 628], u: [258, 808, 812] };
  const cx = (k) => LUG[k === n - 1 ? "u" : d.itens[k].alto ? "a" : d.itens[k].lado][0];
  const num = (it, k) => { const ult = k === n - 1, [x, y, tam] = LUG[ult ? "u" : it.alto ? "a" : it.lado];
    const t = (dx, dy, a) => `<text x="${x + dx}" y="${y + dy}" text-anchor="middle" font-family="var(--fd)" font-weight="700" font-size="${tam}" ${a}>${it.n}</text>`;
    // só o lado de fora do traço: as fontes variáveis têm partes sobrepostas por dentro
    const oco = (id, dx, dy, op) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="1280"><rect width="720" height="1280" fill="#fff"/>${t(dx, dy, 'fill="#000"')}</mask><g mask="url(#${id})" opacity="${op}">${t(dx, dy, 'fill="none" stroke="var(--cor)" stroke-width="10" stroke-linejoin="miter"')}</g>`;
    return `<svg class="tudo" id="nu${k}" width="720" height="1280">${oco("ma" + k, 11, 13, .42)}${oco("mb" + k, 0, 0, 1)}${ult ? `<g id="cheio">${t(0, 0, 'fill="var(--cor)"')}<g id="clar">${t(0, 0, 'fill="#fff"')}</g></g>` : ""}</svg>`; };
  const txt = (it, k) => { const ult = k === n - 1, s = it.lado === "d" ? `left:53px;top:${ult ? 852 : 762}px` : it.lado === "e" ? (it.alto ? "left:53px;top:250px" : "right:53px;top:762px;text-align:right") : "left:0;top:216px;width:720px;text-align:center"; return `<div class="tx" id="tx${k}" style="${s};font-size:${ult ? 68 : 80}px">${it.texto.map((l) => `<div>${unidades(l).map((u) => pal(u, esc)).join(" ")}</div>`).join("")}</div>`; };
  return {
    css: `.tx{position:absolute;font:600 80px/1.07 var(--fd);letter-spacing:-.045em;white-space:nowrap;text-shadow:0 3px 14px rgba(0,0,0,.5)}.tx .et{margin-left:-.06em}#bar{position:absolute;left:53px;top:142px;width:614px;height:10px}#bar i{position:absolute;top:0;height:9px;width:${seg}px;border-radius:5px;background:color-mix(in srgb,var(--papel) 24%,transparent);overflow:hidden}#bar i b{position:absolute;inset:0;background:var(--cor);transform-origin:0 50%}#cur{position:absolute;left:0;top:-9px;width:4px;height:28px;background:var(--cor)}`,
    html: `<div id="bar">${d.itens.map((_, k) => `<i style="left:${k * (seg + vao)}px"><b id="s${k}"></b></i>`).join("")}<div id="cur"></div></div><div class="abs mono" id="ro" style="left:53px;top:171px;font-size:22.500px;letter-spacing:.075em;color:var(--papel);opacity:.8">${esc(d.rotulo)}</div>
${d.itens.map(num).join("")}${P("p", { topo: 500, queixo: 885, corre: true })}${d.itens.map(txt).join("")}`,
    js: `entra("#p");ap("#bar",.15,{y:-10});gsap.set("#ro",{opacity:0});tl.to("#ro",{opacity:.8,duration:.3},${m.itens[0]});gsap.set("#p",{transformOrigin:"360px 1280px"});
${d.itens.map((it, k) => { const t = m.itens[k], f = m.itens[k + 1] ?? D - .5, ult = k === n - 1; return `tl.fromTo("#s${k}",{scaleX:0},{scaleX:1,duration:.4,ease:"power2.out"},${(t + .15).toFixed(2)});tl.fromTo("#cur",{x:${(k * (seg + vao)).toFixed(1)}},{x:${(k * (seg + vao) + seg).toFixed(1)},duration:.4,ease:"power2.out",immediateRender:false},${(t + .15).toFixed(2)});
tl.to("#p",{scale:.725,x:${px[it.lado] - 360},y:${it.lado === "c" ? 24 : -22},duration:.3,ease:"power3.inOut"},${(t - .1).toFixed(2)});
gsap.set("#nu${k}",{opacity:0});tl.fromTo("#nu${k}",{y:-430},{y:0,duration:.32,ease:"back.out(1.1)",immediateRender:false},${(t + .05).toFixed(2)});tl.to("#nu${k}",{opacity:1,duration:.08},${(t + .06).toFixed(2)});gsap.set("#tx${k}",{opacity:0});tl.fromTo("#tx${k}>div",{y:26,opacity:0},{y:0,opacity:1,duration:.3,ease:"power3.out",stagger:${ult ? .25 : .2}},${(t + .5).toFixed(2)});tl.set("#tx${k}",{opacity:1},${(t + .45).toFixed(2)});
${ult ? `gsap.set("#cheio",{opacity:0});tl.set("#cheio",{opacity:1},${(t + .44).toFixed(2)});tl.fromTo("#clar",{opacity:.8},{opacity:0,duration:.3,ease:"power1.out",immediateRender:false},${(t + .44).toFixed(2)});` : `tl.to("#nu${k}",{x:${cx(k + 1) - cx(k)},duration:.14,ease:"power2.inOut"},${(f - .1).toFixed(2)});tl.to("#nu${k}",{y:430,duration:.22,ease:"power2.in"},${(f - .04).toFixed(2)});tl.to("#nu${k}",{opacity:0,duration:.08},${(f + .1).toFixed(2)});tl.to("#tx${k}",{opacity:0,duration:.12},${(f - .1).toFixed(2)});`}`; }).join("\n")}`,
    sons: m.itens.map((t) => [t, "passagem"]),
  };
}
contador.momentos = ["itens"];
contador.cenario = { luz: "b", brilho: .9 };
