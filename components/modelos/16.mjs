// 16 Resposta a comentário: o comentário vira um adesivo, ganha grifo e um certo, encolhe e descola no fim.
// dados: { usuario, linhas[], grifo: linha grifada } | momentos: entra, grifa, certo, encolhe, descola
export default function resposta({ d, m, P, esc }) {
  const poli = (s) => `"polygon(-40px -60px,760px -60px,760px ${493 - s}px,648px ${493 - s}px,${648 - s}px 493px,${648 - s}px 700px,-40px 700px)"`;
  const yl = d.linhas.map((_, i) => 262 + i * 61 + (i > d.grifo ? 14 : 0)), yg = yl[d.grifo] + 72;
  return {
    css: `#ad{position:absolute;inset:0;transform-origin:360px 318px;filter:drop-shadow(0 14px 22px rgba(0,0,0,.45))}#ac{position:absolute;inset:0}.ln{position:absolute;left:112px;font:600 57px/76px var(--fd);letter-spacing:-.05em;white-space:nowrap}`,
    html: `<div id="zo" class="tudo">${P("p", { topo: 577, queixo: 922 })}</div><div id="ad"><div id="ac"><svg class="abs" style="left:0;top:0;overflow:visible" width="720" height="600"><path d="M120 149H600Q642 149 642 191V446Q642 487 600 487H262L152 545L182 487H120Q78 487 78 446V191Q78 149 120 149Z" fill="var(--cartao)" stroke="var(--papel)" stroke-width="13" stroke-linejoin="round"/><circle cx="145" cy="217" r="33" fill="#2b2320" stroke="var(--cor)" stroke-width="3"/><circle cx="145" cy="210" r="11.500" fill="#d6ccc4"/><path d="M123 242Q123 225 145 225T167 242Q158 249 145 249T123 242Z" fill="#d6ccc4"/></svg>
<div class="abs" style="left:193px;top:177px;font:600 32px/40px var(--fd);letter-spacing:-.035em">${esc(d.usuario)}</div><div class="abs mono" style="left:195px;top:221px;font-size:18px;letter-spacing:.02em;color:var(--fraco)">comentou</div>
${d.linhas.map((l, i) => `<div class="ln" style="top:${yl[i]}px">${esc(l)}</div>`).join("")}<svg class="abs" style="left:0;top:0" width="720" height="600"><path id="gr" pathLength="1" d="M105 ${yg}Q330 ${yg - 12} 537 ${yg - 6}Q360 ${yg + 2} 191 ${yg + 11}" fill="none" stroke="var(--cor)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
<svg class="abs" id="ok" style="left:540px;top:152px;overflow:visible" width="88" height="88"><circle cx="44" cy="44" r="39" fill="var(--cor)" stroke="var(--papel)" stroke-width="7"/><path id="ck" pathLength="1" d="M26 45L39 58L63 32" fill="none" stroke="var(--sobre)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<svg class="abs" id="do" style="left:548px;top:393px;overflow:visible" width="100" height="100"><defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d8782"/><stop offset=".55" stop-color="#d8d1ca"/></linearGradient></defs><path d="M100 0Q60 4 30 8Q6 12 4 40L0 100Z" fill="url(#dg)"/></svg></div>`,
    js: `entra("#p");gsap.set("#zo",{transformOrigin:"357px 580px"});gsap.set("#do",{scale:0,transformOrigin:"100% 100%"});gsap.set("#ac",{clipPath:${poli(0)}});
tl.fromTo("#ad",{y:-120,scale:1.33,rotation:-13,opacity:0},{y:0,scale:1,rotation:-2.3,duration:.3,ease:"power3.in"},${m.entra});tl.to("#ad",{opacity:1,duration:.08},${m.entra});
tl.set("#ac",{clipPath:${poli(62)}},${m.entra + .2});tl.set("#do",{scale:.62},${m.entra + .2});tl.to("#ac",{clipPath:${poli(0)},duration:.22,ease:"power2.out"},${m.entra + .32});tl.to("#do",{scale:0,duration:.22,ease:"power2.out"},${m.entra + .32});
risca("#gr",${m.grifa},.75);tl.fromTo("#ok",{scale:2.4,rotation:-25},{scale:1,rotation:0,duration:.2,ease:"power3.in"},${m.certo});gsap.set("#ok",{opacity:0});tl.to("#ok",{opacity:1,duration:.06},${m.certo});risca("#ck",${m.certo + .2},.2);tl.to("#ad",{rotation:-3.2,duration:.06,yoyo:true,repeat:1},${m.certo + .2});
tl.to("#ad",{x:-132,y:-80,scale:.553,duration:.22,ease:"power3.inOut"},${m.encolhe});tl.to("#zo",{scale:1.155,duration:.3,ease:"power3.inOut"},${m.encolhe});
tl.to("#ac",{clipPath:${poli(100)},duration:.4,ease:"power1.in"},${m.descola});tl.to("#do",{scale:1,duration:.4,ease:"power1.in"},${m.descola});tl.to("#ad",{rotation:-7,duration:.4,ease:"power1.in"},${m.descola});tl.to("#ad",{x:-420,y:-420,rotation:-24,duration:.2,ease:"power2.in"},${m.descola + .4});tl.to("#ad",{opacity:0,duration:.05},${m.descola + .57});`,
    sons: [[m.entra + .25, "impacto"], [m.certo + .15, "pop"], [m.encolhe, "passagem"], [m.descola + .3, "passagem"]],
  };
}
resposta.momentos = ["entra", "grifa", "certo", "encolhe", "descola"];
resposta.cenario = { luz: "b", brilho: .8 };
