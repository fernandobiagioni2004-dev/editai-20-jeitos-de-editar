// Biblioteca de gráficos, compartilhada por todos os formatos.
// Cada função recebe { c: dados do plano, id, t: (palavra) => segundo dentro da cena, dur, esc }
// e devolve { css, html, js, sons }. Toda entrada é ligada a uma palavra da fala pelo campo "em".
import { abre, rotulo, surge } from "./base.mjs";
import { icone } from "./icones.mjs";

/** Grade de participantes de uma chamada; quem tem "destaque" entra depois, com borda acesa. */
export function chamada({ c, id, t, esc }) {
  return {
    css: `.cg{display:grid;grid-template-columns:1fr 1fr;gap:20px;width:760px}
.ct{height:206px;border-radius:calc(22px*var(--r));background:var(--sup2);border:2px solid var(--linha);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--txt2);font:600 32px var(--ft)}
.ct.d{background:var(--cor);border-color:var(--cor);color:var(--sobre)}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="cg">${c.itens.map((x, i) => `<div class="ct${x.destaque ? " d" : ""}" id="${id}-i${i}">${icone(x.icone || "pessoa", 76)}<span>${esc(x.texto)}</span></div>`).join("")}</div>`,
    js: abre(id, c) + c.itens.map((x, i) => x.destaque
      ? `tl.fromTo("#${id}-i${i}",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.5,ease:"back.out(1.5)"},${t(x.em)});`
      : surge(`#${id}-i${i}`, (0.05 + i * 0.07).toFixed(2))).join(""),
    sons: c.itens.filter((x) => x.destaque).map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Etiquetas curtas em linha; "riscar" cruza a etiqueta na palavra indicada. */
export function etiquetas({ c, id, t, esc }) {
  return {
    css: `.et{display:flex;gap:18px;justify-content:center}.ec{position:relative;display:flex;align-items:center;gap:14px;padding:18px 28px;border-radius:calc(18px*var(--r));background:var(--sup2);border:2px solid var(--linha);color:var(--papel);font:600 40px var(--ft)}
.ec svg{color:var(--cor)}.er{position:absolute;left:14px;right:14px;top:50%;height:6px;margin-top:-3px;border-radius:calc(3px*var(--r));background:var(--cor);transform-origin:0 50%}`,
    html: `<div class="et">${c.itens.map((x, i) => `<div class="ec" id="${id}-i${i}">${icone(x.icone, 42)}<span>${esc(x.texto)}</span>${x.riscar != null ? `<div class="er" id="${id}-r${i}"></div>` : ""}</div>`).join("")}</div>`,
    js: c.itens.map((x, i) => surge(`#${id}-i${i}`, t(x.em)) + (x.riscar != null
      ? `tl.fromTo("#${id}-r${i}",{scaleX:0},{scaleX:1,duration:.25,ease:"power3.out"},${t(x.riscar)});tl.to("#${id}-i${i}",{opacity:.62,duration:.25},${Math.max(t(x.riscar), t(x.em) + 0.46).toFixed(2)});` : "")).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Lista que se marca conforme a fala. Serve para checklist, entregas e requisitos. */
export function lista({ c, id, t, esc }) {
  return {
    css: `.li{display:flex;flex-direction:column;gap:16px;width:800px}
.ll{position:relative;display:flex;align-items:center;gap:24px;height:104px;padding:0 28px;border-radius:calc(20px*var(--r));background:var(--sup2);border:2px solid var(--linha);color:var(--papel);font:600 42px var(--ft)}
.ll .ic{color:var(--cor);display:flex}.ll .tx{flex:1}.ok{width:52px;height:52px;border-radius:calc(14px*var(--r));background:var(--cor);color:var(--sobre);display:flex;align-items:center;justify-content:center}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="li">${c.itens.map((x, i) => `<div class="ll" id="${id}-i${i}"><span class="ic">${icone(x.icone, 52)}</span><span class="tx">${esc(x.texto)}</span><span class="ok" id="${id}-k${i}">${icone("check", 38, 2.8)}</span></div>`).join("")}</div>`,
    js: abre(id, c) + c.itens.map((x, i) => surge(`#${id}-i${i}`, t(x.em)) + `tl.fromTo("#${id}-k${i}",{opacity:0,scale:.3},{opacity:1,scale:1,duration:.35,ease:"back.out(2)"},${(t(x.em) + 0.28).toFixed(2)});`).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em) + 0.28, tipo: "clique" })),
  };
}

/** Cronograma: barras crescem da esquerda para a direita. "ini" e "fim" vão de 0 a 1. */
export function cronograma({ c, id, t, esc }) {
  const t0 = t(c.em);
  return {
    css: `.cr{width:860px;border-radius:calc(28px*var(--r));background:var(--sup2);border:2px solid var(--linha);padding:36px}
.ch{display:grid;grid-template-columns:repeat(${c.colunas.length},1fr);margin-left:230px;color:var(--txt2);font:500 28px var(--fm);padding-bottom:20px;border-bottom:2px solid var(--linha)}
.cl{display:flex;align-items:center;height:98px;color:var(--papel);font:600 34px var(--ft)}.cl b{width:230px;font-weight:600}.cp{position:relative;flex:1;height:50px}
.cb{position:absolute;top:0;height:50px;border-radius:calc(14px*var(--r));background:var(--cor);transform-origin:0 50%}.cb.s{background:var(--cor2)}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="cr" id="${id}-q"><div class="ch">${c.colunas.map((x) => `<span>${esc(x)}</span>`).join("")}</div>${c.itens.map((x, i) => `<div class="cl" id="${id}-i${i}"><b>${esc(x.texto)}</b><div class="cp"><div class="cb${i % 2 ? " s" : ""}" id="${id}-b${i}" style="left:${x.ini * 100}%;width:${(x.fim - x.ini) * 100}%"></div></div></div>`).join("")}</div>`,
    js: abre(id, c) + surge(`#${id}-q`, t0) + c.itens.map((x, i) => `tl.fromTo("#${id}-b${i}",{scaleX:0},{scaleX:1,duration:.5,ease:"power4.out"},${(t0 + 0.2 + i * 0.16).toFixed(2)});`).join(""),
    sons: [{ t: t0 + 0.2, tipo: "pop" }],
  };
}

/** Conversa: "pessoa" à esquerda, "ia" à direita na cor principal. */
export function conversa({ c, id, t, esc }) {
  return {
    css: `.cv{display:flex;flex-direction:column;gap:22px;width:820px}.bo{max-width:660px;padding:26px 34px;border-radius:calc(28px*var(--r));font:600 40px/1.25 var(--ft)}
.bo.p{align-self:flex-start;background:var(--papel);color:var(--tinta);border-bottom-left-radius:calc(6px*var(--r))}.bo.a{align-self:flex-end;background:var(--cor);color:var(--sobre);border-bottom-right-radius:calc(6px*var(--r))}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="cv">${c.itens.map((x, i) => `<div class="bo ${x.de === "ia" ? "a" : "p"}" id="${id}-i${i}">${esc(x.texto)}</div>`).join("")}</div>`,
    js: abre(id, c) + c.itens.map((x, i) => `tl.fromTo("#${id}-i${i}",{opacity:0,scale:.85,x:${x.de === "ia" ? 40 : -40}},{opacity:1,scale:1,x:0,duration:.42,ease:"back.out(1.3)"},${t(x.em)});`).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Passos em sequência, ligados por setas; cada um acende na sua palavra. */
export function passos({ c, id, t, esc }) {
  return {
    css: `.pa{display:flex;align-items:flex-start;gap:14px}.pi{width:220px;display:flex;flex-direction:column;align-items:center;gap:20px;color:var(--papel);font:600 36px var(--ft);text-align:center}
.pq{position:relative;width:200px;height:200px;border-radius:calc(26px*var(--r));background:var(--sup2);border:3px solid var(--linha);color:var(--txt2);display:flex;align-items:center;justify-content:center}
.pl{position:absolute;inset:-3px;border-radius:calc(26px*var(--r));background:var(--cor);color:var(--sobre);display:flex;align-items:center;justify-content:center}.ps{width:60px;height:200px;display:flex;align-items:center;color:var(--cor)}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="pa">${c.itens.map((x, i) => (i ? `<div class="ps" id="${id}-s${i}"><svg width="60" height="40" viewBox="0 0 60 40" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20h48M38 6l15 14-15 14"/></svg></div>` : "") + `<div class="pi" id="${id}-i${i}"><div class="pq">${icone(x.icone, 96)}<div class="pl" id="${id}-l${i}">${icone(x.icone, 96)}</div></div><span>${esc(x.texto)}</span></div>`).join("")}</div>`,
    js: abre(id, c) + c.itens.map((x, i) => surge(`#${id}-i${i}`, (0.05 + i * 0.07).toFixed(2)) + `tl.fromTo("#${id}-l${i}",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.35,ease:"back.out(1.6)"},${t(x.em)});` + (i ? `tl.fromTo("#${id}-s${i}",{opacity:0,x:-24},{opacity:1,x:0,duration:.3,ease:"power3.out"},${Math.max(0, t(x.em) - 0.15).toFixed(2)});` : "")).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}

/** Duas linhas do tempo lado a lado para comparar antes e agora. "peso" é a largura do bloco. */
export function comparacao({ c, id, t, esc }) {
  return {
    css: `.cm{display:flex;flex-direction:column;gap:56px;width:880px}.cx h3{margin:0 0 20px;color:var(--papel);font:700 52px var(--fd)}.cx.d h3{color:var(--cor)}
.cy{display:flex;gap:14px}.cz{height:150px;border-radius:calc(22px*var(--r));background:var(--sup2);border:2px solid var(--linha);color:var(--papel);display:flex;align-items:center;justify-content:center;text-align:center;font:600 38px/1.15 var(--ft);transform-origin:0 50%}.cz.d{background:var(--cor);border-color:var(--cor);color:var(--sobre)}`,
    html: `<div class="cm">${c.linhas.map((l, i) => `<div class="cx${l.destaque ? " d" : ""}"><h3 id="${id}-h${i}">${esc(l.texto)}</h3><div class="cy">${l.blocos.map((b, k) => `<div class="cz${b.destaque ? " d" : ""}" id="${id}-b${i}${k}" style="flex:${b.peso || 1}">${esc(b.texto)}</div>`).join("")}</div></div>`).join("")}</div>`,
    js: c.linhas.map((l, i) => surge(`#${id}-h${i}`, t(l.em)) + l.blocos.map((b, k) => `tl.fromTo("#${id}-b${i}${k}",{opacity:0,scaleX:.4},{opacity:1,scaleX:1,duration:.45,ease:"expo.out"},${t(b.em)});`).join("")).join(""),
    sons: c.linhas.flatMap((l) => l.blocos.map((b) => ({ t: t(b.em), tipo: "pop" }))),
  };
}

/** Chamada final: foto, @ e botão que vira "Seguindo" com um clique. */
export function cta({ c, id, t, esc }) {
  const k = t(c.clique);
  return {
    css: `.ca{display:flex;flex-direction:column;align-items:center;gap:30px;color:var(--papel)}.cf{width:260px;height:260px;border-radius:50%;border:8px solid var(--cor);object-fit:cover}
.cn{font:700 72px/1.05 var(--fd);text-align:center;letter-spacing:-.02em}.co{color:var(--txt2);font:500 36px var(--fm)}
.cw{position:relative;width:420px;height:116px}.cs{position:absolute;inset:0;border-radius:calc(24px*var(--r));display:flex;align-items:center;justify-content:center;font:700 46px var(--ft);background:var(--cor);color:var(--sobre)}.cs.v{background:var(--papel);color:var(--tinta)}
.cp{margin-top:6px;padding:20px 36px;border-radius:calc(24px*var(--r));border:3px solid var(--cor);background:var(--sup2);font:600 42px var(--ft)}.cp b{color:var(--cor)}
.cu{position:absolute;left:338px;top:78px;color:var(--papel)}`,
    html: `<div class="ca">${c.foto ? `<img class="cf" id="${id}-f" src="${c.foto}" alt="">` : ""}<div class="cn" id="${id}-n">${esc(c.texto)}</div><div class="co" id="${id}-o">${esc(c.arroba)}</div>
<div class="cw" id="${id}-w"><div class="cs" id="${id}-q">${esc(c.botao || "Seguir")}</div><div class="cs v" id="${id}-v">${esc(c.botaoDepois || "Seguindo")}</div><div class="cu" id="${id}-u"><svg width="76" height="76" viewBox="0 0 24 24" fill="#fff" stroke="#0b0b0b" stroke-width="1.4" stroke-linejoin="round"><path d="M5 3l14 8-6.200 1.600L9.500 19z"/></svg></div></div>${c.comente ? `<div class="cp" id="${id}-p">Comente <b>${esc(c.comente.texto)}</b></div>` : ""}</div>`,
    js: (c.foto ? `tl.fromTo("#${id}-f",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.5,ease:"back.out(1.4)"},.05);` : "") + surge(`#${id}-n`, 0.15) + surge(`#${id}-o`, 0.25) + surge(`#${id}-w`, 0.35)
      + `tl.fromTo("#${id}-u",{opacity:0,x:170,y:190},{opacity:1,x:0,y:0,duration:.55,ease:"power2.inOut"},${(k - 0.6).toFixed(2)});tl.to("#${id}-u",{scale:.82,duration:.08,yoyo:true,repeat:1},${k});tl.set("#${id}-q",{opacity:0},${(k + 0.06).toFixed(2)});tl.fromTo("#${id}-v",{opacity:0},{opacity:1,duration:.05},${(k + 0.06).toFixed(2)});` + (c.comente ? surge(`#${id}-p`, t(c.comente.em)) : ""),
    sons: [{ t: k, tipo: "clique" }],
  };
}
