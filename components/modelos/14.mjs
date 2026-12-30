// 14 Legenda encaixada: a frase ocupa a largura toda e a palavra forte passa por trás da cabeça.
// dados: { quadros:[{ cima, forte, corForte?, baixo, modo:"normal|destaque|final" }] } | momentos: quadros:[[cima..., forte, baixo..., sai]]
export default function encaixada({ d, m, P, esc }) {
  const pal = (t, id, j) => `<div class="${j ? "jus" : "esq"}">${t.split(" ").map((x) => `<span class="${id}">${esc(x)}</span>`).join(" ")}</div>`;
  return {
    css: `#es{position:absolute;inset:0;filter:brightness(.7)}.ls{position:absolute;left:53px;width:614px;font:600 84px/1.15 var(--fd);letter-spacing:-.035em;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.45)}.ls span{display:inline-block}.jus{width:max-content;word-spacing:.14em}.gr{position:absolute;left:53px;top:350px;font:700 140px/1.15 var(--fd);letter-spacing:-.035em;white-space:nowrap;width:max-content}.dq{position:absolute;right:53px;top:922px;font:700 176px/1.15 var(--fd);letter-spacing:-.055em;color:var(--corv);text-shadow:0 4px 16px rgba(0,0,0,.4)}.fn{position:absolute;left:53px;top:985px;font:600 104px/1.15 var(--fd);letter-spacing:-.045em;white-space:nowrap;display:flex;align-items:center}.fn .et{margin-left:.2em;padding:0 .2em .06em}.cs{width:6px;height:118px;background:var(--cor);margin-left:10px}`,
    html: `${d.quadros.map((q, i) => `<div class="gr" id="g${i}" style="${q.corForte ? "color:var(--corv)" : ""}">${esc(q.forte)}</div>`).join("")}<div id="es">${P("p", { topo: 435, queixo: 850 })}</div>
${d.quadros.map((q, i) => `<div class="ls" id="c${i}" style="top:259px">${pal(q.cima, "c" + i + "w", q.modo === "normal")}</div>${q.modo === "normal" ? `<div class="ls" id="b${i}" style="top:987px">${pal(q.baixo, "b" + i + "w", true)}</div>` : q.modo === "destaque" ? `<div class="dq" id="b${i}">${esc(q.baixo)}</div>` : `<div class="fn" id="b${i}"><span class="b${i}w">${esc(q.baixo[0])}</span><b class="et b${i}w"><s></s><span>${esc(q.baixo[1])}</span></b><i class="cs" id="cs${i}"></i></div>`}`).join("")}`,
    js: `entra("#p");ajusta(".gr",612);ajusta(".jus",612);
${d.quadros.map((q, i) => { const t = m.quadros[i], nc = q.cima.split(" ").length, f = t[nc], sai = t.at(-1), nb = q.modo === "normal" ? q.baixo.split(" ").length : q.modo === "destaque" ? 0 : 2; return `gsap.set([".c${i}w",".b${i}w","#g${i}"],{opacity:0});${q.modo === "destaque" ? `gsap.set("#b${i}",{opacity:0});` : ""}
${Array.from({ length: nc }, (_, k) => `pl(document.querySelectorAll(".c${i}w")[${k}],${(t[k] - .04).toFixed(2)});`).join("")}
tl.fromTo("#g${i}",{scale:1.35,filter:"blur(12px)"},{scale:1,filter:"blur(0px)",opacity:1,duration:.28,ease:"power3.out"},${(f - .08).toFixed(2)});
${q.modo === "destaque" ? `tl.fromTo("#b${i}",{x:40,scale:1.1,filter:"blur(8px)"},{x:0,scale:1,filter:"blur(0px)",opacity:1,duration:.28,ease:"power3.out"},${(t[nc + 1] - .08).toFixed(2)});` : Array.from({ length: nb }, (_, k) => `pl(document.querySelectorAll(".b${i}w")[${k}],${(t[nc + 1 + k] - .04).toFixed(2)});`).join("")}
${q.modo === "final" ? `gsap.set("#cs${i}",{opacity:0});for(let k=0;k<4;k++)tl.set("#cs${i}",{opacity:1},${t[nc + 2]}+k*.5).set("#cs${i}",{opacity:k<3?.15:1},${t[nc + 2]}+k*.5+.32);` : ""}
${i < d.quadros.length - 1 ? `tl.to(["#c${i}","#g${i}","#b${i}"],{opacity:0,duration:.1},${sai});` : ""}`; }).join("\n")}`,
    sons: m.quadros.map((t, i) => [t[d.quadros[i].cima.split(" ").length], "impacto"]), semLegenda: true,
  };
}
encaixada.momentos = ["quadros"];
encaixada.cenario = { luz: "c", brilho: .95, foco: [350, 420] };
