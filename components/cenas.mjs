// Cenas prontas que mostram o objeto de que a pessoa fala: busca, menus, post, planilha, barras, agenda, avisos e documento.
// Desenhos nossos, sem marca de ninguém. Seguem as cores e a letra do estilo. Campos em docs/pecas.md.
import { abre, conta, rotulo, surge } from "./base.mjs";
import { icone } from "./icones.mjs";
import { anda, CSS_CURSOR, cursor, digita, digitado, n2, risca } from "./cinema.mjs";

const CARTAO = "background:var(--sup2);color:var(--papel);border:2px solid var(--linha);border-radius:calc(28px*var(--r));font-family:var(--ft)";
const etiqueta = (c) => (c.exemplo ? `<div class="exe">exemplo</div>` : ""), CSS_EXE = `.exe{flex:none;font:500 30px/1 var(--fm);color:var(--txt2);padding:11px 20px;border:2px solid var(--linha);border-radius:99px;background:var(--tinta)}`;

/** Alguém digita na busca e os resultados aparecem. */
export function busca({ c, id, t, esc }) {
  const a = t(c.em), partes = [[a, c.texto]], b = c.ate != null ? t(c.ate) : a + 1, r = c.resultados || [];
  return {
    css: CSS_EXE + `.bx{${CARTAO};flex:none;width:900px;height:116px;display:flex;align-items:center;gap:28px;padding:0 40px;font-size:46px;line-height:1.15}.bx i{font-style:normal}.bx>svg{flex:none;color:var(--cor)}.res{${CARTAO};flex:none;width:900px;padding:22px 40px;font-size:38px;line-height:1.25}.res small{display:block;font-size:30px;color:var(--txt2);margin-top:8px}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="bx" id="${id}-b"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="7"/><path d="M16 16l5.500 5.500"/></svg><span>${digitado(id, partes, esc)}</span></div>` + r.map((x, i) => `<div class="res" id="${id}-r${i}">${esc(x.texto)}${x.detalhe ? `<small>${esc(x.detalhe)}</small>` : ""}</div>`).join("") + etiqueta(c),
    js: abre(id, c) + surge(`#${id}-b`, n2(Math.max(0, a - 0.3))) + digita(id, partes, Math.max(0.4, b - a)) + r.map((x, i) => surge(`#${id}-r${i}`, x.em != null ? t(x.em) : n2(b + 0.15 + i * 0.12))).join(""),
    sons: [{ t: a, tipo: "clique" }, ...r.filter((x) => x.em != null).map((x) => ({ t: t(x.em), tipo: "pop" }))],
  };
}
/** Um caminho de menus: o cursor clica em cada opção na hora em que ela é dita. Até 5. */
export function menus({ c, id, t, esc }) {
  const l = c.itens, h = 118, topo = 24, m = l.length * h + topo * 2;
  return {
    css: CSS_CURSOR + `.mn{${CARTAO};position:relative;width:880px;height:${m}px;padding:${topo}px}.mn .li{position:relative;height:${h}px;display:flex;align-items:center;gap:28px;padding:0 32px;font-size:44px;border-radius:calc(18px*var(--r));overflow:hidden}.mn .li>*{position:relative}.mn .fu{position:absolute;inset:6px 0;background:var(--cor);opacity:0;border-radius:inherit}.mn .li b{margin-left:auto;color:var(--txt2);font-weight:400}.mn .tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="mn" id="${id}-m">${l.map((x, i) => `<div class="li" id="${id}-l${i}"><div class="fu"></div>${x.icone ? icone(x.icone, 48) : ""}<span class="tx">${esc(x.texto)}</span><b>›</b></div>`).join("")}${cursor(id)}</div>`,
    js: abre(id, c) + surge(`#${id}-m`, 0.05) + anda(`#${id}-c`, [820, m + 40], l.map((x, i) => [t(x.em), 640 - i * 30, topo + h * i + 62, true, 0.4]))
      + l.map((x, i) => `tl.to("#${id}-l${i} .fu",{opacity:1,duration:.12},${t(x.em)});tl.to("#${id}-l${i}",{color:"var(--sobre)",duration:.12},${t(x.em)});tl.to("#${id}-l${i} b",{color:"var(--sobre)",duration:.12},${t(x.em)});` + (i < l.length - 1 ? `tl.to("#${id}-l${i} .fu",{opacity:.0,duration:.25},${t(l[i + 1].em)});tl.to(["#${id}-l${i}","#${id}-l${i} b"],{color:"var(--papel)",duration:.25},${t(l[i + 1].em)});` : "")).join(""),
    sons: l.map((x) => ({ t: t(x.em), tipo: "clique" })),
  };
}
/** Um post: o coração acende na palavra "curte". Números só com "curtidas" dito na fala. */
export function postagem({ c, id, t, esc }) {
  const k = c.curte != null ? t(c.curte) : null;
  return {
    css: CSS_EXE + `.po{${CARTAO};width:860px;padding:40px}.po .ca{display:flex;align-items:center;gap:24px;font-size:38px;font-weight:600}.po .av{width:84px;height:84px;border-radius:50%;background:var(--cor);color:var(--sobre);display:grid;place-items:center;font:700 40px/1 var(--fd);overflow:hidden}.po .av img{width:100%;height:100%;object-fit:cover}.po p{margin:32px 0;font-size:46px;line-height:1.3}.po .fo{width:100%;height:340px;object-fit:cover;border-radius:calc(18px*var(--r));display:block;margin-bottom:28px}.po .pe{display:flex;align-items:center;gap:20px;font-size:36px;color:var(--txt2)}`,
    html: `<div class="po" id="${id}-p"><div class="ca"><div class="av">${c.perfil ? `<img src="${esc(c.perfil)}">` : esc((c.arroba || "@v").replace("@", "")[0].toUpperCase())}</div>${esc(c.arroba || "")}</div><p>${esc(c.texto)}</p>${c.foto ? `<img class="fo" src="${esc(c.foto)}">` : ""}<div class="pe"><svg id="${id}-h" width="62" height="62" viewBox="0 0 24 24" fill="transparent" stroke="currentColor" stroke-width="2"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.200-8.500 11.200-8.500 11.200z"/></svg>${c.curtidas ? `<span id="${id}-n">0</span> curtidas` : ""}</div></div>` + etiqueta(c),
    js: surge(`#${id}-p`, t(c.em)) + (k == null ? "" : `tl.to("#${id}-h",{attr:{fill:"var(--cor)"},color:"var(--cor)",duration:.05},${k});tl.fromTo("#${id}-h",{scale:.6},{scale:1,duration:.45,ease:"back.out(3)",transformOrigin:"50% 50%"},${k});` + (c.curtidas ? conta(`#${id}-n`, c.curtidas, k) : "")),
    sons: [{ t: t(c.em), tipo: "pop" }, ...(k == null ? [] : [{ t: k, tipo: "confirmacao" }])],
  };
}
/** Tabela: cada linha entra na sua palavra e uma célula pode ganhar destaque. */
export function planilha({ c, id, t, esc }) {
  const cols = c.colunas.length;
  return {
    css: CSS_EXE + `.pl{${CARTAO};width:940px;overflow:hidden}.pl .ln{display:grid;grid-template-columns:1.4fr repeat(${cols - 1},1fr);font-size:38px;line-height:1.2}.pl .ln>div{padding:26px 28px;border-top:2px solid var(--linha);border-left:2px solid var(--linha);position:relative;overflow-wrap:anywhere}.pl .ln>div:first-child{border-left:0}.pl .cb{font:600 30px/1.2 var(--fm);color:var(--txt2)}.pl .cb>div{border-top:0}.pl .ds{position:absolute;inset:0;background:var(--cor);transform-origin:0 50%}.pl .ds+span{position:relative}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="pl" id="${id}-t"><div class="ln cb">${c.colunas.map((x) => `<div>${esc(x)}</div>`).join("")}</div>${c.linhas.map((l, i) => `<div class="ln" id="${id}-l${i}">${l.celulas.map((x, j) => `<div>${c.destaque?.linha === i && c.destaque?.coluna === j ? `<div class="ds" id="${id}-d"></div><span id="${id}-e">${esc(x)}</span>` : esc(x)}</div>`).join("")}</div>`).join("")}</div>` + etiqueta(c),
    js: abre(id, c) + surge(`#${id}-t`, 0.05) + c.linhas.map((l, i) => surge(`#${id}-l${i}`, t(l.em))).join("") + (c.destaque ? risca(`#${id}-d`, t(c.destaque.em)) + `tl.to("#${id}-e",{color:"var(--sobre)",duration:.15},${t(c.destaque.em)});` : ""),
    sons: [...c.linhas.map((l) => ({ t: t(l.em), tipo: "pop" })), ...(c.destaque ? [{ t: t(c.destaque.em), tipo: "confirmacao" }] : [])],
  };
}
/** Barras que crescem na palavra. A maior ocupa a largura; "forte" pinta uma delas. Valores ditos na fala. */
export function barras({ c, id, t, esc }) {
  const max = Math.max(...c.itens.map((x) => x.valor)), forte = c.forte ?? c.itens.findIndex((x) => x.valor === max);
  return {
    css: CSS_EXE + `.br{width:920px;color:var(--papel);font-family:var(--ft)}.br .no{display:flex;justify-content:space-between;gap:20px;font-size:40px;line-height:1.2;margin-bottom:14px}.br .no b{font:700 46px/1 var(--fd);white-space:nowrap}.br .tr{height:54px;background:var(--sup2);border-radius:calc(14px*var(--r));overflow:hidden}.br .tr>div{height:100%;border-radius:inherit;transform-origin:0 50%}`,
    html: rotulo(id, esc(c.titulo)) + c.itens.map((x, i) => `<div class="br" id="${id}-b${i}"><div class="no"><span>${esc(x.texto)}</span><b>${esc(c.prefixo || "")}<span id="${id}-n${i}">0</span>${esc(c.sufixo || "")}</b></div><div class="tr"><div id="${id}-f${i}" style="width:${n2((x.valor / max) * 100)}%;background:${i === forte ? "var(--cor)" : "var(--txt2)"}"></div></div></div>`).join("") + etiqueta(c),
    js: abre(id, c) + c.itens.map((x, i) => surge(`#${id}-b${i}`, t(x.em)) + `tl.fromTo("#${id}-f${i}",{scaleX:0},{scaleX:1,duration:.8,ease:"power3.out"},${t(x.em)});` + conta(`#${id}-n${i}`, x.valor, t(x.em))).join(""),
    sons: c.itens.map((x, i) => ({ t: t(x.em), tipo: i === forte ? "ganho" : "pop" })),
  };
}
/** Um mês: os dias citados acendem. "comeca" é o dia da semana do dia 1 (0 = domingo). */
export function agenda({ c, id, t, esc }) {
  const dias = c.dias || 30, com = c.comeca || 0, L = 116;
  return {
    css: `.ag{${CARTAO};width:${L * 7 + 64}px;padding:32px}.ag .gr{display:grid;grid-template-columns:repeat(7,${L - 4}px);gap:0 4px}.ag .gr>div{height:88px;display:grid;place-items:center;font-size:36px;position:relative}.ag .se{color:var(--txt2);font:500 28px/1 var(--fm)}.ag .bo{position:absolute;width:78px;height:78px;border-radius:calc(24px*var(--r));background:var(--cor)}.ag .bo+span{position:relative}`,
    html: rotulo(id, esc(c.titulo)) + `<div class="ag" id="${id}-a"><div class="gr">${[..."DSTQQSS"].map((x) => `<div class="se">${x}</div>`).join("")}${"<div></div>".repeat(com)}${Array.from({ length: dias }, (_, i) => { const k = c.itens.findIndex((x) => x.dia === i + 1); return `<div>${k >= 0 ? `<div class="bo" id="${id}-m${k}"></div><span id="${id}-d${k}">${i + 1}</span>` : i + 1}</div>`; }).join("")}</div></div>`,
    js: abre(id, c) + surge(`#${id}-a`, 0.05) + c.itens.map((x, k) => `tl.fromTo("#${id}-m${k}",{scale:0},{scale:1,duration:.42,ease:"back.out(1.9)"},${t(x.em)});tl.to("#${id}-d${k}",{color:"var(--sobre)",fontWeight:700,duration:.1},${t(x.em)});`).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "confirmacao" })),
  };
}
/** Avisos do celular chegando um por um. Até 4. */
export function avisos({ c, id, t, esc }) {
  return {
    css: CSS_EXE + `.nt{${CARTAO};width:880px;padding:32px 36px;display:flex;align-items:center;gap:30px}.nt .ic{flex:none;width:92px;height:92px;border-radius:calc(24px*var(--r));background:var(--cor);color:var(--sobre);display:grid;place-items:center}.nt b{display:block;font:700 40px/1.2 var(--fd)}.nt span{display:block;font-size:36px;line-height:1.3;color:var(--txt2);margin-top:6px}`,
    html: rotulo(id, esc(c.titulo)) + c.itens.map((x, i) => `<div class="nt" id="${id}-n${i}"><div class="ic">${icone(x.icone || "chat", 54)}</div><div><b>${esc(x.nome)}</b>${x.texto ? `<span>${esc(x.texto)}</span>` : ""}</div></div>`).join("") + etiqueta(c),
    js: abre(id, c) + c.itens.map((x, i) => surge(`#${id}-n${i}`, t(x.em))).join(""),
    sons: c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })),
  };
}
/** Uma página de texto: cada trecho ganha marca-texto na sua palavra. Texto de verdade, com a fonte embaixo. */
export function documento({ c, id, t, esc }) {
  return {
    css: `.dc{width:880px;padding:60px 64px;background:#fdfdfb;color:#17171a;border-radius:calc(14px*var(--r));font:400 42px/1.5 var(--ft)}.dc h4{margin:0 0 30px;font:700 56px/1.15 var(--fd)}.dc .li{margin:0 0 20px}.dc .mk{position:relative;display:inline-block}.dc .mk i{position:absolute;inset:4px -8px;background:color-mix(in srgb,var(--cor) 42%,#fff);transform-origin:0 50%;border-radius:6px}.dc .mk span{position:relative}.dc small{display:block;margin-top:30px;font:400 28px/1.3 var(--fm);color:#5b5b63}`,
    html: `<div class="dc" id="${id}-p">${c.titulo ? `<h4>${esc(c.titulo)}</h4>` : ""}${c.trechos.map((x, i) => `<div class="li">${x.em != null ? `<span class="mk"><i id="${id}-m${i}"></i><span>${esc(x.texto)}</span></span>` : esc(x.texto)}</div>`).join("")}${c.fonte ? `<small>${esc(c.fonte)}</small>` : ""}</div>`,
    js: surge(`#${id}-p`, 0.05) + c.trechos.map((x, i) => (x.em != null ? risca(`#${id}-m${i}`, t(x.em)) : "")).join(""),
    sons: c.trechos.filter((x) => x.em != null).map((x) => ({ t: t(x.em), tipo: "clique" })),
  };
}
