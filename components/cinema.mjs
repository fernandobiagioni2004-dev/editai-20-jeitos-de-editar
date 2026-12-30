// Ferramentas para cenas feitas sob medida (projetos/<nome>/cenas.mjs): janela com câmera, cursor, digitação na voz, marca-texto e carinhas.
// Tudo devolve texto (HTML ou JS do GSAP). Os tempos são segundos dentro da cena, os mesmos que t(palavra) devolve.
export const n2 = (v) => +(+v).toFixed(2);
/** Tela inteira para a cena: tira a margem padrão do motor. "alt" é a altura útil (860 na tela dividida). */
export const palco = (id, css = "") => `#${id}-cx{left:0;width:1080px;display:block;gap:0}#${id}-cx *{box-sizing:border-box}${css}`;
export const entra = (sel, t, { y = 80, d = 0.75, blur = 12, s = 0.96, r = 0 } = {}) => `tl.fromTo("${sel}",{opacity:0,y:${y},scale:${s},rotation:${r ? r * 2.2 : 0},filter:"blur(${blur}px)"},{opacity:1,y:0,scale:1,rotation:${r},filter:"blur(0px)",duration:${d},ease:"expo.out"},${n2(t)});`;
export const sai = (sel, t, { y = -60, d = 0.35 } = {}) => `tl.to("${sel}",{opacity:0,y:${y},filter:"blur(10px)",duration:${d},ease:"power3.in"},${n2(t)});`;

// ---------- câmera ----------
/** Leva o ponto (fx,fy) do elemento para o ponto (sx,sy) da tela, com zoom z. */
export const foco = (fx, fy, z, sx = 540, sy = 430) => `x:${n2(sx - fx * z)},y:${n2(sy - fy * z)},scale:${z}`;
export const camera = (sel, ini, passos) => `tl.set("${sel}",{transformOrigin:"0 0",${ini}},0);` + passos.map(([t, v, d = 0.9, ease = "power3.inOut"]) => `tl.to("${sel}",{${v},duration:${d},ease:"${ease}"},${n2(Math.max(0, t))});`).join("");
/** Embrulho em perspectiva; "giro" anima a inclinação da cena inteira. */
export const mesa = (id, html) => `<div class="mesa"><div class="mesa1" id="${id}-m">${html}</div></div>`;
export const CSS_MESA = `.mesa{position:absolute;inset:0;perspective:2200px;overflow:hidden}.mesa1{position:absolute;inset:0;transform-origin:50% 50%}`;
export const giro = (id, de, ate, dur, ease = "power2.out") => `tl.fromTo("#${id}-m",{rotationX:${de[0]},rotationY:${de[1]},rotationZ:${de[2] || 0}},{rotationX:${ate[0]},rotationY:${ate[1]},rotationZ:${ate[2] || 0},duration:${n2(dur)},ease:"${ease}"},0);`;

// ---------- cursor ----------
export const cursor = (id, k = "c") => `<div class="cur" id="${id}-${k}"><svg width="62" height="76" viewBox="0 0 24 30"><path d="M3 2v22l5.600-5.200 3.700 8.400 3.700-1.600-3.700-8.300H20z" fill="#0b0b0b" stroke="#fff" stroke-width="1.700" stroke-linejoin="round"/></svg></div>`;
export const CSS_CURSOR = `.cur{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35));transform-origin:12% 8%}`;
/** Caminho do cursor: [t, x, y, clica?]. Chega no ponto em t e, se pedir, aperta. */
export const anda = (sel, ini, pts) => `tl.set("${sel}",{x:${ini[0]},y:${ini[1]}},0);` + pts.map(([t, x, y, clica, d = 0.55]) => `tl.to("${sel}",{x:${x},y:${y},duration:${d},ease:"power3.inOut"},${n2(Math.max(0, t - d))});` + (clica ? `tl.to("${sel}",{scale:.78,duration:.09,yoyo:true,repeat:1,ease:"power1.inOut"},${n2(t)});` : "")).join("");

// ---------- texto ----------
/** Digitação no ritmo da voz. partes: [segundo, "palavra "]. */
export const digitado = (id, partes, esc) => partes.map(([, txt, cls], i) => `<span class="${cls || ""}" id="${id}-d${i}">${[...txt].map((l) => (l === " " ? " " : `<i>${esc(l)}</i>`)).join("")}</span>`).join("");
export const digita = (id, partes, dur = 0.24) => `tl.set("[id^='${id}-d'] i",{opacity:0},0);` + partes.map(([t, txt], i) => `tl.to("#${id}-d${i} i",{opacity:1,duration:.02,stagger:${n2(Math.max(0.008, Math.min(0.045, dur / txt.length)) * 1000) / 1000}},${n2(t)});`).join("");
/** Palavra que chega com desfoque, na hora em que é dita. */
export const palavra = (sel, t, y = 46) => `tl.fromTo("${sel}",{opacity:0,y:${y},filter:"blur(14px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.55,ease:"expo.out"},${n2(t)});`;
/** Marca-texto ou risco: cresce da esquerda. */
export const risca = (sel, t, d = 0.38) => `tl.fromTo("${sel}",{scaleX:0},{scaleX:1,duration:${d},ease:"power3.inOut"},${n2(t)});`;

// ---------- carinha: humor 0 (educada) a 1 (brava) ----------
export const carinha = (id, tam, humor, cor, tinta = "#0b0b0b") => `<svg id="${id}" width="${tam}" height="${tam}" viewBox="-100 -100 200 200" style="flex:none;overflow:visible"><circle class="cf" r="94" fill="${cor}"/><circle cx="-34" cy="-12" r="11" fill="${tinta}"/><circle cx="34" cy="-12" r="11" fill="${tinta}"/><g stroke="${tinta}" stroke-width="10" stroke-linecap="round" fill="none"><path class="se" d="${testa(humor)[0]}"/><path class="sd" d="${testa(humor)[1]}"/><path class="bo" d="${boca(humor)}"/></g></svg>`;
export const testa = (h) => { const k = h - 0.5, d = n2(-44 + k * (k < 0 ? 12 : 28)), f = n2(-44 - k * (k < 0 ? 12 : 14)); return [`M-56 ${f} L-16 ${d}`, `M16 ${d} L56 ${f}`]; };
export const boca = (h) => `M-36 ${n2(30 + 22 * h)} Q0 ${n2(66 - 58 * h)} 36 ${n2(30 + 22 * h)}`;
export const humor = (id, h, t, d, ease = "power2.inOut") => [["se", testa(h)[0]], ["sd", testa(h)[1]], ["bo", boca(h)]].map(([c, v]) => `tl.to("#${id} .${c}",{attr:{d:"${v}"},duration:${n2(d)},ease:"${ease}"},${n2(t)});`).join("");

// ---------- janela do navegador ----------
export const CSS_JANELA = `.jan{position:absolute;left:0;top:0;border-radius:26px;overflow:hidden;background:#fff;color:#0d0d0d;font-family:Inter,sans-serif;box-shadow:0 60px 140px rgba(0,0,0,.65),0 0 0 2px rgba(255,255,255,.1)}
.jbar{position:relative;height:64px;background:#e9eaed;display:flex;align-items:center;gap:13px;padding-left:26px}.jbar b{width:20px;height:20px;border-radius:50%}.jbar span{position:absolute;left:50%;width:560px;margin-left:-280px;height:42px;border-radius:21px;background:#fff;display:flex;align-items:center;justify-content:center;font:500 23px/1 Inter;color:#444a57}.jcor{position:relative}`;
export const janela = (id, end, L, A, corpo) => `<div class="jan" id="${id}" style="width:${L}px;height:${A + 64}px"><div class="jbar"><b style="background:#ff5f57"></b><b style="background:#febc2e"></b><b style="background:#28c840"></b><span>${end}</span></div><div class="jcor" style="width:${L}px;height:${A}px">${corpo}</div></div>`;
