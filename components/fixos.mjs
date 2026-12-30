// Peças que ficam na tela por várias cenas (lista "fixos" do plano) ou que têm cena própria.
// Mesma regra dos gráficos: recebem { c, id, t, dur, alt, esc } e devolvem { css, html, js, sons }.
import { abre, conta, rotulo, surge } from "./base.mjs";
import { icone } from "./icones.mjs";
const n2 = (v) => +v.toFixed(2);

/** Comentário do seguidor, preso no topo enquanto a pessoa responde. */
export function comentario({ c, id, t, esc }) {
  return {
    css: `.co1{position:relative;max-width:860px;padding:30px 38px 34px;border-radius:calc(34px*var(--r));background:var(--papel);color:var(--tinta);rotate:-2deg}
.co1:after{content:"";position:absolute;left:90px;bottom:-34px;border:18px solid transparent;border-top-color:var(--papel);border-left-color:var(--papel)}
.co2{display:flex;align-items:center;gap:16px;font:600 32px var(--ft);margin-bottom:14px}.co2 i{display:flex;width:60px;height:60px;border-radius:50%;align-items:center;justify-content:center;background:var(--cor);color:var(--sobre)}
.co3{font:700 54px/1.15 var(--fd);letter-spacing:-.015em}`,
    html: `<div class="co1" id="${id}-q"><div class="co2"><i>${icone("pessoa", 40)}</i><span>${esc(c.arroba || "@seguidor")}</span></div><div class="co3">${esc(c.texto)}</div></div>`,
    js: `tl.fromTo("#${id}-q",{opacity:0,scale:.7,y:-60},{opacity:1,scale:1,y:0,duration:.5,ease:"back.out(1.5)"},${c.em ? t(c.em) : 0.1});`,
    sons: [{ t: c.em ? t(c.em) : 0.1, tipo: "pop" }],
  };
}

/** Afirmação na tela; o carimbo cai na palavra "em". veredito: "mito" ou "verdade". */
export function carimbo({ c, id, t, esc }) {
  const k = t(c.em), mito = c.veredito !== "verdade";
  return {
    css: `.cb1{position:relative;width:900px;padding:32px 40px 92px;border-radius:calc(28px*var(--r));background:var(--sup2);border:2px solid var(--linha);color:var(--papel)}
.cb2{font:500 28px var(--fm);letter-spacing:.12em;text-transform:uppercase;color:var(--txt2);margin-bottom:16px}.cb3{font:700 58px/1.14 var(--fd);letter-spacing:-.015em}
.cb4{position:absolute;right:30px;bottom:-34px;display:flex;align-items:center;gap:14px;padding:12px 30px;border-radius:calc(18px*var(--r));font:800 74px/1 var(--fd);background:${mito ? "var(--cor)" : "var(--papel)"};color:${mito ? "var(--sobre)" : "var(--tinta)"};rotate:-5deg}`,
    html: `<div class="cb1" id="${id}-q"><div class="cb2">${esc(c.titulo || "Mito ou verdade")}</div><div class="cb3">“${esc(c.texto)}”</div><div class="cb4" id="${id}-k">${icone(mito ? "x" : "check", 64, 3)}${mito ? "MITO" : "VERDADE"}</div></div>`,
    js: surge(`#${id}-q`, 0.08) + `tl.fromTo("#${id}-k",{opacity:0,scale:2.4},{opacity:1,scale:1,duration:.22,ease:"power4.in"},${n2(Math.max(0.1, k - 0.16))});tl.fromTo("#${id}-q",{rotation:0},{rotation:-1.2,duration:.08,yoyo:true,repeat:1,immediateRender:false},${n2(k + 0.06)});`,
    sons: [{ t: k, tipo: "impacto" }],
  };
}

/** Linha do tempo que anda para o lado: o ponto da vez vai para o centro. */
export function trilha({ c, id, t, esc }) {
  const P = 400;
  return {
    css: `.tr0{position:relative;width:1080px;height:330px;overflow:hidden}.tr1{position:absolute;left:540px;top:0;height:330px}
.tr2,.tr3{position:absolute;left:0;top:84px;height:8px;width:${P * (c.itens.length - 1)}px;background:rgba(150,150,150,.55)}.tr3{background:var(--corv);transform-origin:0 50%}
.tr4{position:absolute;top:0;width:370px;margin-left:-185px;text-align:center}.tr4 b{display:block;font:700 40px/1.2 var(--fd);color:#fff;height:56px}
.tr5{width:40px;height:40px;margin:12px auto 26px;border-radius:50%;background:var(--cor);border:7px solid #fff}
.tr6{padding:20px 14px;border-radius:calc(22px*var(--r));background:var(--sup2);border:2px solid var(--linha);color:var(--papel);font:600 36px/1.2 var(--ft)}.tr6 small{display:block;margin-top:8px;font:500 28px var(--ft);color:var(--txt2)}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="tr0" data-layout-allow-overflow><div class="tr1" id="${id}-t" data-layout-allow-overflow><div class="tr2"></div><div class="tr3" id="${id}-l"></div>${c.itens.map((x, i) => `<div class="tr4" id="${id}-i${i}" style="left:${i * P}px" data-layout-allow-overflow><b>${esc(x.quando)}</b><div class="tr5"></div><div class="tr6">${esc(x.texto)}${x.detalhe ? `<small>${esc(x.detalhe)}</small>` : ""}</div></div>`).join("")}</div></div>`,
    js: abre(id, c) + c.itens.map((x, i) => {
      const k = t(x.em), f = (i / Math.max(1, c.itens.length - 1)).toFixed(3);
      return (i ? `tl.to("#${id}-t",{x:${-i * P},duration:.5,ease:"power3.inOut"},${n2(k - 0.15)});tl.to("#${id}-l",{scaleX:${f},duration:.5,ease:"power3.inOut"},${n2(k - 0.15)});tl.to("#${id}-i${i - 1}",{opacity:0,duration:.25},${n2(k - 0.1)});` : `tl.set("#${id}-l",{scaleX:0},0);`)
        + `tl.fromTo("#${id}-i${i}",{opacity:0,scale:.8},{opacity:1,scale:1,duration:.4,ease:"back.out(1.5)"},${n2(k + (i ? 0.1 : 0))});`;
    }).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Checklist que já nasce inteiro na tela e é marcado conforme a fala. */
export function marcador({ c, id, t, alt, esc }) {
  const h = Math.min(84, Math.floor((alt - (c.titulo ? 70 : 0)) / c.itens.length) - 10);
  return {
    css: `.mk{display:flex;flex-direction:column;gap:10px;width:820px}.mk1{position:relative;height:${h}px;border-radius:calc(18px*var(--r));background:var(--sup2);border:2px solid var(--linha);color:var(--papel);font:600 ${Math.min(38, Math.round(h * 0.5))}px var(--ft)}
.mk1 div{position:absolute;inset:0;display:flex;align-items:center;gap:22px;padding:0 24px}.mk1 u{flex:none;width:${h - 30}px;height:${h - 30}px;border-radius:calc(12px*var(--r));border:4px solid var(--txt2)}
.mk1 .on{inset:-2px;border-radius:calc(18px*var(--r));background:var(--cor);color:var(--sobre);padding:0 26px}.mk1 .on span:first-child{display:flex;width:${h - 30}px;justify-content:center}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="mk">${c.itens.map((x, i) => `<div class="mk1" id="${id}-i${i}"><div id="${id}-a${i}"><u></u><span>${esc(x.texto)}</span></div><div class="on" id="${id}-k${i}"><span>${icone("check", h - 34, 3)}</span><span>${esc(x.texto)}</span></div></div>`).join("")}</div>`,
    js: abre(id, c) + c.itens.map((x, i) => surge(`#${id}-i${i}`, n2(0.08 + i * 0.07)) + `tl.fromTo("#${id}-k${i}",{opacity:0,scale:.94},{opacity:1,scale:1,duration:.3,ease:"back.out(2)"},${t(x.em)});tl.set("#${id}-a${i}",{opacity:0},${n2(t(x.em) + 0.3)});`).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "confirmacao" })),
  };
}

/** Placar do Top 5: número da vez, nome e quantos já passaram. */
export function placar({ c, id, t, esc }) {
  const N = c.itens.length;
  return {
    css: `.pl0{position:relative;width:940px;height:300px}.pl1{position:absolute;left:0;right:0;top:0;display:flex;gap:10px}.pl1 div{flex:1;height:10px;border-radius:calc(5px*var(--r));background:rgba(150,150,150,.5);overflow:hidden}.pl1 i{display:block;height:100%;background:var(--corv);transform-origin:0 50%}
.pl2{position:absolute;left:0;right:0;top:40px;display:flex;align-items:center;gap:34px}.pl3{font:800 250px/1 var(--fd);color:var(--corv);letter-spacing:-.04em}.pl4{font:800 72px/1.05 var(--fd);color:var(--sobre);background:var(--cor);display:inline-block;padding:10px 24px 14px;border-radius:calc(16px*var(--r))}.pl5{margin-top:16px;font:600 38px/1.2 var(--ft);color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.7)}`,
    html: `<div class="pl0"><div class="pl1">${c.itens.map((_, i) => `<div><i id="${id}-s${i}"></i></div>`).join("")}</div>${c.itens.map((x, i) => `<div class="pl2" id="${id}-i${i}"><div class="pl3">${esc(x.numero ?? i + 1)}</div><div><div class="pl4">${esc(x.texto)}</div>${x.detalhe ? `<div class="pl5">${esc(x.detalhe)}</div>` : ""}</div></div>`).join("")}</div>`,
    js: c.itens.map((x, i) => `tl.fromTo("#${id}-i${i}",{opacity:0,x:-50},{opacity:1,x:0,duration:.35,ease:"power3.out"},${t(x.em)});tl.fromTo("#${id}-s${i}",{scaleX:0},{scaleX:1,duration:.4,ease:"power2.out"},${t(x.em)});` + (i < N - 1 ? `tl.set("#${id}-i${i}",{opacity:0},${n2(t(c.itens[i + 1].em) - 0.02)});` : "")).join(""),
    sons: [],
  };
}

/** Número gigante com o nome do item. Cena própria, tela cheia. */
export function numero({ c, id, t, esc }) {
  return {
    css: `.nu1{font:800 720px/.86 var(--fd);letter-spacing:-.05em;color:var(--tinta);-webkit-text-stroke:22px var(--cor);paint-order:stroke fill}.nu2{margin-top:-40px;max-width:940px;text-align:center;font:800 110px/1.02 var(--fd);letter-spacing:-.02em;background:var(--cor);color:var(--sobre);padding:16px 40px 24px;border-radius:calc(24px*var(--r));rotate:-3deg}`,
    html: `<div class="nu1" id="${id}-n">${esc(c.numero)}</div><div class="nu2" id="${id}-t" data-layout-allow-overlap>${esc(c.texto)}</div>`,
    js: `tl.fromTo("#${id}-n",{opacity:0,scale:1.5},{opacity:1,scale:1,duration:.32,ease:"power4.out"},.02);` + `tl.fromTo("#${id}-t",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.36,ease:"back.out(1.7)"},${t(c.em)});`,
    sons: [{ t: 0.04, tipo: "impacto" }, { t: t(c.em), tipo: "pop" }],
  };
}

/** Cortina: o "depois" cobre o "antes" na palavra "em". Com foto, "parar" (0 a 1) deixa os dois lados à mostra. */
export function cortina({ c, id, t, alt, esc }) {
  const k = t(c.em), p = Math.round((c.parar ?? 0) * 100), L = c.emPe ? 600 : 940;
  const lado = (x, cl) => `<div class="cn1 ${cl}" id="${id}-${cl}"><b>${esc(x.rotulo)}</b>${x.foto ? `<img src="${x.foto}" alt="">` : `${icone(x.icone, 150)}<strong>${esc(x.texto)}</strong>${x.detalhe ? `<span>${esc(x.detalhe)}</span>` : ""}`}</div>`;
  return {
    css: `.cn0{position:relative;width:${L}px;height:${Math.min(alt, c.emPe ? 1000 : 900)}px;border-radius:calc(34px*var(--r));overflow:hidden}
.cn1{position:absolute;inset:0;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center}.cn1 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cn1 b{position:absolute;top:28px;z-index:2;padding:8px 24px;border-radius:calc(14px*var(--r));font:700 38px var(--ft)}.cn1 strong{font:800 104px/1.02 var(--fd);letter-spacing:-.02em;max-width:860px}.cn1 span{font:600 42px var(--ft);max-width:800px}
.an{background:var(--sup2);color:var(--papel)}.an b{left:28px;background:var(--papel);color:var(--tinta)}.an svg{color:var(--txt2)}
.de{background:var(--cor);color:var(--sobre)}.de b{right:28px;background:var(--sobre);color:var(--cor)}
.cn2{position:absolute;top:0;bottom:0;left:-5px;width:10px;background:#fff}.cn2 i{position:absolute;top:50%;left:-39px;width:88px;height:88px;margin-top:-44px;border-radius:50%;background:#fff;color:#0b0b0b;display:flex;align-items:center;justify-content:center}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="cn0" id="${id}-q" data-layout-allow-overflow>${lado(c.antes, "an")}${lado(c.depois, "de").replace('class="cn1 de"', 'class="cn1 de" data-layout-allow-occlusion data-layout-allow-overlap')}<div class="cn2" id="${id}-h"><i><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></i></div></div>`,
    js: abre(id, c) + surge(`#${id}-q`, 0.05) + `tl.fromTo("#${id}-de",{clipPath:"inset(0% 0% 0% 100%)"},{clipPath:"inset(0% 0% 0% ${p}%)",duration:.9,ease:"power3.inOut"},${k});tl.fromTo("#${id}-h",{x:${L}},{x:${p ? (L * p) / 100 : -70},duration:.9,ease:"power3.inOut"},${k});`,
    sons: [{ t: k + 0.1, tipo: "passagem" }],
  };
}

/** Cartões de vidro com número que sobe. "barras" compara valores ditos na fala. */
export function vidro({ c, id, t, dur, esc }) {
  const max = Math.max(1, ...c.itens.flatMap((x) => (x.barras || []).map((b) => b.valor)));
  const voltas = Math.max(1, 2 * Math.floor(dur / 3.2) + 1);
  return {
    css: `.vi{display:flex;gap:26px;justify-content:center;align-items:stretch}.vi1{min-width:420px;max-width:${c.itens.length > 1 ? 460 : 800}px;padding:30px 36px;border-radius:calc(34px*var(--r));background:color-mix(in srgb,var(--sup2) 62%,transparent);border:2px solid color-mix(in srgb,#fff 34%,transparent);box-shadow:inset 0 2px 0 rgba(255,255,255,.22),0 24px 60px rgba(0,0,0,.35);backdrop-filter:blur(22px);color:var(--papel)}
.vi2{font:600 34px/1.2 var(--ft)}.vi3{display:flex;align-items:baseline;gap:14px;font:800 128px/1.05 var(--fd);letter-spacing:-.03em;margin-top:6px;white-space:nowrap}.vi3 small{font:700 52px var(--fd);letter-spacing:0}.vi4{margin-top:14px;height:16px;border-radius:calc(8px*var(--r));background:color-mix(in srgb,var(--papel) 18%,transparent);overflow:hidden}.vi4 i{display:block;height:100%;background:var(--cor);transform-origin:0 50%}
.vi6{margin-top:8px;font:700 52px/1.14 var(--fd);letter-spacing:-.01em}.vi5{display:flex;align-items:center;gap:18px;margin-top:20px;font:600 32px var(--ft)}.vi5 span{flex:none;width:176px}.vi5 div{flex:none;height:44px;border-radius:calc(10px*var(--r));background:var(--cor);transform-origin:0 50%}.vi5 b{font:700 34px var(--fd);white-space:nowrap}`,
    html: `<div class="vi">${c.itens.map((x, i) => `<div class="vi1" id="${id}-i${i}"><div class="vi2">${esc(x.texto)}</div>${x.frase ? `<div class="vi6">${esc(x.frase)}</div>` : ""}${x.valor != null ? `<div class="vi3">${x.prefixo ? `<small>${esc(x.prefixo)}</small>` : ""}<span id="${id}-v${i}">${x.valor}</span>${x.sufixo ? `<small>${esc(x.sufixo)}</small>` : ""}</div>` : ""}${x.de ? `<div class="vi4"><i id="${id}-p${i}" style="width:${(x.valor / x.de) * 100}%"></i></div>` : ""}${(x.barras || []).map((b, k) => `<div class="vi5"><span>${esc(b.texto)}</span><div id="${id}-b${i}${k}" style="width:${Math.round((b.valor / max) * 130)}px"></div><b>${esc(b.rotulo ?? b.valor)}</b></div>`).join("")}</div>`).join("")}</div>`,
    js: c.itens.map((x, i) => { const k = t(x.em); return surge(`#${id}-i${i}`, k) + (x.valor != null ? conta(`#${id}-v${i}`, x.valor, k) : "") + (x.de ? `tl.fromTo("#${id}-p${i}",{scaleX:0},{scaleX:1,duration:.8,ease:"power2.out"},${k});` : "") + (x.barras || []).map((b, j) => `tl.fromTo("#${id}-b${i}${j}",{scaleX:0},{scaleX:1,duration:.7,ease:"power3.out"},${n2(k + 0.2 + j * 0.15)});`).join(""); }).join("")
      + `tl.fromTo(".vi",{y:0},{y:-12,duration:1.6,ease:"sine.inOut",yoyo:true,repeat:${voltas - 1}},0);`,
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Uma frase curta e grande com ícone, para a tela dividida ou cheia. */
export function aviso({ c, id, t, esc }) {
  const k = t(c.em);
  return {
    css: `.av1{display:flex;width:150px;height:150px;border-radius:calc(34px*var(--r));align-items:center;justify-content:center;background:var(--cor);color:var(--sobre)}.av2{max-width:860px;text-align:center;font:800 88px/1.06 var(--fd);letter-spacing:-.02em;color:var(--papel)}`,
    html: `<div class="av1" id="${id}-q">${icone(c.icone, 92)}</div><div class="av2" id="${id}-x">${esc(c.texto)}</div>`,
    js: surge(`#${id}-q`, k) + surge(`#${id}-x`, n2(k + 0.12)),
    sons: [{ t: k, tipo: "pop" }],
  };
}

/** Um número grande com legenda, para a tela dividida. Só valores ditos na fala. */
export function dado({ c, id, t, esc }) {
  const k = t(c.em);
  return {
    css: `.da1{display:flex;align-items:baseline;gap:20px;font:800 250px/1 var(--fd);letter-spacing:-.04em;color:var(--cor)}.da1 small{font:700 84px var(--fd);letter-spacing:-.01em}.da2{font:600 48px/1.2 var(--ft);color:var(--papel);text-align:center;max-width:820px}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="da1" id="${id}-q">${c.prefixo ? `<small>${esc(c.prefixo)}</small>` : ""}<span id="${id}-v">${String(c.valor).replace(".", ",")}</span>${c.sufixo ? `<small>${esc(c.sufixo)}</small>` : ""}</div><div class="da2" id="${id}-x">${esc(c.texto)}</div>`,
    js: abre(id, c) + surge(`#${id}-q`, k) + conta(`#${id}-v`, c.valor, k, 0.6) + surge(`#${id}-x`, n2(k + 0.2)),
    sons: [{ t: k, tipo: "impacto" }],
  };
}
