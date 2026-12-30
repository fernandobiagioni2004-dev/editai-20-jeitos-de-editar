// Peças do ranking, do carrossel e do gancho. Mesma regra dos gráficos: recebem { c, id, t, dur, alt, esc } e devolvem { css, html, js, sons }.
import { surge } from "./base.mjs";
import { icone } from "./icones.mjs";
const n2 = (v) => +v.toFixed(2);
// As cores das notas são um código que todo mundo reconhece (do melhor ao pior), não a cor da marca.
const NOTAS = { S: "#ff7b7b", A: "#ffb26b", B: "#ffe07a", C: "#a8e07f", D: "#7fc4ff", F: "#c3b4ff" };

/** Ranking por nota: o cartão aparece grande na palavra "em" e desce para a linha na palavra "vai". */
export function ranking({ c, id, t, alt, esc }) {
  const L = 940, linhas = c.notas || ["S", "A", "B", "C", "D"], h = Math.floor((alt - 10 * (linhas.length - 1)) / linhas.length), rot = Math.min(150, h + 30);
  const cw = Math.min(236, Math.floor((L - rot - 50) / 3)), vaga = {};
  const lugar = c.itens.map((x) => { const l = linhas.indexOf(x.nota); if (l < 0) throw new Error(`A nota "${x.nota}" não está no ranking (${linhas.join(", ")}).`); const n = (vaga[l] = (vaga[l] ?? -1) + 1); return { x: rot + 14 + n * (cw + 10), y: l * (h + 10) + 7 }; });
  const ch = h - 14, meio = { x: Math.round((L - cw) / 2), y: Math.round((alt - ch) / 2), s: 2.1 };
  return {
    css: `.rk{position:relative;width:${L}px;height:${alt}px}.rk1{position:absolute;left:0;width:${L}px;height:${h}px;border-radius:calc(18px*var(--r));background:var(--sup2);border:2px solid var(--linha);overflow:hidden}.rk1 b{display:flex;width:${rot}px;height:100%;align-items:center;justify-content:center;color:#141414;font:800 ${Math.round(h * 0.6)}px/1 var(--fd)}
.rk2{position:absolute;left:0;top:0;width:${cw}px;height:${ch}px;border-radius:calc(14px*var(--r));background:var(--papel);color:var(--tinta);display:flex;${ch > 130 ? "flex-direction:column;" : ""}align-items:center;justify-content:center;gap:${ch > 130 ? 10 : 8}px;padding:0 10px;text-align:center;font:700 ${ch > 130 ? 30 : 28}px/1.02 var(--ft);box-shadow:0 14px 40px rgba(0,0,0,.35)}.rk2 svg{flex:none;color:inherit}.rk3{position:absolute;inset:0;background:var(--tinta);border-radius:calc(18px*var(--r))}`,
    html: `<div class="rk" id="${id}-q">${linhas.map((n, i) => `<div class="rk1" id="${id}-l${i}" style="top:${i * (h + 10)}px"><b data-layout-allow-occlusion data-layout-allow-overlap style="background:${NOTAS[n] || "#ccc"}">${esc(n)}</b></div>`).join("")}<div class="rk3" id="${id}-e" style="opacity:0"></div>${c.itens.map((x, i) => `<div class="rk2" id="${id}-i${i}" data-layout-allow-overlap data-layout-allow-occlusion>${icone(x.icone || "documento", ch > 130 ? 58 : 38)}<span data-layout-allow-overlap data-layout-allow-occlusion>${esc(x.texto)}</span></div>`).join("")}</div>`,
    js: linhas.map((_, i) => (c.pronto ? "" : surge(`#${id}-l${i}`, n2(0.05 + i * 0.08)))).join("") + c.itens.map((x, i) => {
      const p = lugar[i];
      if (c.pronto || x.em == null) return `tl.fromTo("#${id}-i${i}",{x:${p.x},y:${p.y},opacity:0,scale:.8},{opacity:1,scale:1,duration:.3,ease:"back.out(1.6)"},${n2(0.1 + i * 0.07)});`;
      const a = t(x.em), v = Math.max(n2(a + 0.45), n2(t(x.vai) - 0.05));
      return `tl.set("#${id}-i${i}",{zIndex:${10 + i}},${a});tl.fromTo("#${id}-i${i}",{x:${meio.x},y:${meio.y + 60},scale:${meio.s * 0.7},opacity:0},{y:${meio.y},scale:${meio.s},opacity:1,duration:.35,ease:"back.out(1.5)"},${a});tl.to("#${id}-e",{opacity:.62,duration:.25},${a});tl.to("#${id}-i${i}",{x:${p.x},y:${p.y},scale:1,duration:.5,ease:"power3.inOut"},${v});tl.to("#${id}-e",{opacity:0,duration:.3},${n2(v + 0.15)});`;
    }).join(""),
    sons: c.pronto ? [{ t: 0.1, tipo: "impacto" }] : c.itens.filter((x) => x.em != null).flatMap((x) => [{ t: t(x.em), tipo: "pop" }, { t: Math.max(n2(t(x.em) + 0.45), t(x.vai) - 0.05) + 0.4, tipo: "clique" }]),
  };
}

/** Páginas de um carrossel, uma por vez, em um cartão de post. "foco" aproxima um pedaço da página na palavra dita. */
export function carrossel({ c, id, t, esc }) {
  const L = 730, A = Math.round(L * (c.proporcao ?? 1.25)), N = c.paginas.length, tot = A + 160;
  return {
    area: [185, tot],
    css: `.cs0{position:relative;width:${L}px;height:${tot}px;border-radius:calc(34px*var(--r));background:#fff;color:#141414;overflow:hidden;box-shadow:0 40px 110px rgba(0,0,0,.45)}.cs1{display:flex;align-items:center;gap:18px;height:92px;padding:0 28px;font:700 32px var(--ft)}.cs1 img,.cs1 i{width:60px;height:60px;border-radius:50%;object-fit:cover;background:var(--cor);color:var(--sobre);display:flex;align-items:center;justify-content:center}.cs1 span{flex:1}.cs1 b{padding:6px 18px;border-radius:20px;background:#141414;color:#fff;font:600 26px var(--fm)}
.cs2{position:absolute;left:0;top:92px;width:${L}px;height:${A}px;overflow:hidden}.cs3{position:absolute;left:0;top:0;width:${L}px;height:${A}px}.cs3 img{width:100%;height:100%;display:block;object-fit:cover}
.cs4{position:absolute;left:0;right:0;bottom:0;height:68px;display:flex;align-items:center;justify-content:center;gap:14px}.cs4 u{position:relative;width:16px;height:16px;border-radius:50%;background:#cfcfcf}.cs4 u i{position:absolute;inset:-3px;border-radius:50%;background:color-mix(in srgb,var(--cor) 88%,#000)}`,
    html: `<div class="cs0" id="${id}-q"><div class="cs1">${c.foto ? `<img src="${c.foto}" alt="">` : `<i>${icone("pessoa", 38)}</i>`}<span>${esc(c.arroba || "@seuperfil")}</span><b><em id="${id}-n" style="font-style:normal">1</em>/${N}</b></div><div class="cs2" data-layout-allow-overflow>${c.paginas.map((x, i) => `<div class="cs3" id="${id}-p${i}" data-layout-allow-overflow><img id="${id}-g${i}" src="${x.foto}" alt="${esc(x.texto || `Página ${i + 1}`)}"></div>`).join("")}</div><div class="cs4">${c.paginas.map((_, i) => `<u><i id="${id}-d${i}"></i></u>`).join("")}</div></div>`,
    js: `tl.fromTo("#${id}-q",{opacity:0,y:120,rotation:-3},{opacity:1,y:0,rotation:0,duration:.6,ease:"power3.out"},.05);` + c.paginas.map((x, i) => {
      const k = i ? Math.max(0.3, n2(t(x.em) - 0.3)) : 0, prox = c.paginas[i + 1] ? n2(t(c.paginas[i + 1].em) - 0.3) : null;
      let js = i ? `tl.fromTo("#${id}-p${i}",{x:${L}},{x:0,duration:.5,ease:"power3.inOut"},${k});tl.to("#${id}-p${i - 1}",{x:${-L},duration:.5,ease:"power3.inOut"},${k});tl.to("#${id}-q",{rotation:${i % 2 ? 1.2 : -1.2},duration:.22,ease:"power2.out",yoyo:true,repeat:1},${k});` : "";
      js += `tl.set("#${id}-n",{textContent:"${i + 1}"},${n2(k + 0.25)});tl.fromTo("#${id}-d${i}",{opacity:${i ? 0 : 1}},{opacity:1,duration:.15},${n2(k + 0.2)});` + (prox != null ? `tl.to("#${id}-d${i}",{opacity:0,duration:.15},${n2(prox + 0.2)});` : "");
      if (x.foco) { const s = x.foco.escala ?? 1.35, px = Math.round(Math.max(L - L * s, Math.min(0, L / 2 - x.foco.x * L * s))), py = Math.round(Math.max(A - A * s, Math.min(0, A / 2 - x.foco.y * A * s))); js += `tl.set("#${id}-g${i}",{transformOrigin:"0 0"},0);tl.to("#${id}-g${i}",{scale:${s},x:${px},y:${py},duration:.7,ease:"power3.inOut"},${t(x.foco.em)});`; }
      return js;
    }).join(""),
    sons: c.paginas.map((x, i) => ({ t: i ? Math.max(0.3, t(x.em) - 0.2) : 0.1, tipo: "passagem" })),
  };
}

/** Título do corte, preso no alto do começo ao fim: quem chega no meio entende o assunto. */
export function gancho({ c, id, t, esc }) {
  return {
    css: `.ga{max-width:920px;padding:20px 34px 24px;border-radius:calc(26px*var(--r));background:var(--papel);color:var(--tinta);text-align:center;text-wrap:balance;font:800 ${c.texto.length > 34 ? 52 : 62}px/1.12 var(--fd);letter-spacing:-.02em;box-shadow:0 18px 50px rgba(0,0,0,.4)}.ga b{font-weight:inherit;padding:0 .18em;border-radius:calc(12px*var(--r));background:var(--cor);color:var(--sobre);box-decoration-break:clone;-webkit-box-decoration-break:clone}`,
    html: `<div class="ga" id="${id}-q">${c.forte && c.texto.includes(c.forte) ? esc(c.texto).replace(esc(c.forte), `<b>${esc(c.forte)}</b>`) : esc(c.texto)}</div>`,
    js: `tl.fromTo("#${id}-q",{opacity:0,y:-50,scale:.92},{opacity:1,y:0,scale:1,duration:.45,ease:"back.out(1.5)"},.05);`,
    sons: [{ t: 0.05, tipo: "pop" }],
  };
}

/** Abertura de um capítulo: número grande e nome. Cena própria. */
export function capitulo({ c, id, t, esc }) {
  return {
    css: `.cap{display:flex;align-items:center;gap:44px;color:var(--papel)}.cap b{font:800 300px/.9 var(--fd);letter-spacing:-.05em;color:var(--cor)}.cap span{display:block;font:800 92px/1.04 var(--fd);letter-spacing:-.02em;max-width:640px}.cap i{display:block;height:10px;margin-top:26px;border-radius:5px;background:var(--cor);transform-origin:0 50%}`,
    html: `<div class="cap"><b id="${id}-n">${esc(c.numero)}</b><div><span id="${id}-x">${esc(c.texto)}</span><i id="${id}-b"></i></div></div>`,
    js: surge(`#${id}-n`, 0.08) + surge(`#${id}-x`, 0.2) + `tl.fromTo("#${id}-b",{scaleX:0},{scaleX:1,duration:.6,ease:"power3.out"},.35);`,
    sons: [{ t: 0.1, tipo: "impacto" }],
  };
}
