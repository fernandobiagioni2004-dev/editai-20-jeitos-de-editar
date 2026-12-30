// 15 Zoom na palavra: marcas de foco seguem o rosto; o zoom entra na palavra forte e volta devagar.
// dados: { zooms: [[1.4, 1.6]] } fator de cada zoom | momentos: zoom (lista), volta (lista)
export default function zoom({ d, m, P, cenario }) {
  const f = d.zooms, cam = m.zoom.map((t, i) => `tl.to("#cam",{scale:${f[i]},duration:.2,ease:"power4.out"},${t});tl.to(z,{v:${f[i]},duration:.2,ease:"power4.out",onUpdate:mede},${t});tl.to(["#zv",".cq path"],{color:"var(--corv)",stroke:"var(--cor)",duration:.1},${t});
tl.to("#cam",{scale:1,duration:${(m.volta[i] - t - 1.7).toFixed(2)},ease:"sine.inOut"},${t + 1.4});tl.to(z,{v:1,duration:${(m.volta[i] - t - 1.7).toFixed(2)},ease:"sine.inOut",onUpdate:mede},${t + 1.4});tl.to("#zv",{color:"var(--papel)",duration:.2},${m.volta[i] - .2});tl.to(".cq path",{stroke:"var(--papel)",duration:.2},${m.volta[i] - .2});`).join("\n");
  const q = (x, y, a, b) => `<path d="M${x + 24 * a} ${y}H${x}V${y + 24 * b}" stroke="var(--papel)" stroke-width="2.6" fill="none"/>`;
  return {
    css: `#cam{position:absolute;inset:0;transform-origin:360px 820px}#zm{left:53px;top:150px}#zm b{font:600 36px/1 var(--fm);letter-spacing:0}#zm span{font-size:15px;color:var(--medio);margin-right:12px}`,
    html: `<div id="cam">${cenario("cf", { luz: "b", brilho: .9 })}${P("p", { topo: 500, queixo: 883 })}<svg class="abs cq" id="cq" width="720" height="1280" style="left:0;top:0">${q(200, 482, 1, 1)}${q(520, 482, -1, 1)}${q(200, 912, 1, -1)}${q(520, 912, -1, -1)}</svg></div>
<div class="abs mono" id="zm"><span>ZOOM</span><b id="zv">1.00x</b><svg width="230" height="26" style="display:block;margin-top:16px;overflow:visible">${Array.from({ length: 15 }, (_, i) => `<path d="M${i * 16} 24V${i % 7 ? 13 : 4}" stroke="var(--medio)" stroke-width="1.5"/>`).join("")}<path d="M0 24H226" stroke="var(--medio)" stroke-width="1"/><path id="zp" d="M0 25V-2" stroke="var(--cor)" stroke-width="4"/></svg></div>`,
    js: `entra("#p");ap("#cq",.25,{y:0,s:1.12});ap("#zm",.15,{y:0,x:-14});
const z={v:1},mede=()=>{document.querySelector("#zv").textContent=z.v.toFixed(2)+"x";gsap.set("#zp",{x:(z.v-1)*276})};
${cam}`,
    sons: m.zoom.map((t) => [t, "impacto"]),
  };
}
zoom.momentos = ["zoom", "volta"];
zoom.cenario = { luz: "b", brilho: .9 };
