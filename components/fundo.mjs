// Peças que ficam ATRÁS da pessoa (o motor recorta a pessoa e põe por cima). Vão em "fixos" no plano.
// Usam a tela inteira. Recebem também topo (alto da cabeça), queixo e centro. "frente" é a parte que passa na frente dela.
import { conta, surge } from "./base.mjs";
import { icone } from "./icones.mjs";
const n2 = (v) => +v.toFixed(2);
export const TRAS = ["noticia", "telas", "orbita", "leque"];

/** Página de notícia: rola até cada trecho e passa o marca-texto na palavra "em". Com "foto", usa o print da pessoa. */
export function noticia({ c, id, t, topo, esc }) {
  const alvo = Math.round((230 + topo) / 2); // meio do espaço livre acima da cabeça
  if (c.foto) {
    const L = 1000, A = Math.round(L * c.proporcao); // proporcao = altura / largura do print
    const pos = (x) => ({ s: x.escala ?? 1.3, x: Math.round(540 - (x.x ?? 0.5) * L * (x.escala ?? 1.3)), y: Math.round(alvo - x.y * A * (x.escala ?? 1.3)) });
    return {
      css: `.no0{position:absolute;inset:0;overflow:hidden;background:var(--tinta)}.no1{position:absolute;left:0;top:0;width:${L}px;height:${A}px;transform-origin:0 0}.no1 img{width:100%;height:100%;display:block}.no4{position:absolute;background:color-mix(in srgb,var(--cor) 45%,transparent);mix-blend-mode:multiply;transform-origin:0 50%}`,
      html: `<div class="no0" data-layout-allow-overflow><div class="no1" id="${id}-p" data-layout-allow-overflow><img src="${c.foto}" alt="">${c.trechos.map((x, i) => (x.marca ? `<div class="no4" id="${id}-m${i}" style="left:${x.marca[0] * 100}%;top:${x.marca[1] * 100}%;width:${x.marca[2] * 100}%;height:${x.marca[3] * 100}%"></div>` : "")).join("")}</div></div>`,
      js: `tl.set("#${id}-p",{x:40,y:190,scale:1},0);` + c.trechos.map((x, i) => { const p = pos(x), k = t(x.em); return `tl.to("#${id}-p",{x:${p.x},y:${p.y},scale:${p.s},duration:.6,ease:"power3.inOut"},${n2(Math.max(0.05, k - 0.5))});` + (x.marca ? `tl.fromTo("#${id}-m${i}",{scaleX:0},{scaleX:1,duration:.5,ease:"power1.inOut"},${k});` : ""); }).join(""),
      sons: c.trechos.map((x) => ({ t: Math.max(0.05, t(x.em) - 0.4), tipo: "passagem" })),
    };
  }
  // Cada bloco tem altura fixa: assim a rolagem é sempre a mesma em qualquer computador.
  const CAB = 560, BL = 350, blocos = c.trechos, total = CAB + BL * (blocos.length - 1) + 1500;
  const marca = (x, i) => { const s = esc(x.texto), m = esc(x.marca); if (!s.includes(m)) throw new Error(`O trecho "${x.marca}" não está no texto da notícia.`); return s.replace(m, `<mark id="${id}-m${i}" data-layout-allow-occlusion data-layout-allow-overlap>${m}</mark>`); };
  return {
    css: `.no0{position:absolute;inset:0;overflow:hidden;background:color-mix(in srgb,var(--sup2) 70%,var(--tinta))}
.no1{position:absolute;left:30px;top:0;width:1020px;height:${total}px;padding:0 60px;border-radius:calc(30px*var(--r));background:#f6f3ec;color:#141414;transform-origin:50% 0}
.no2{display:flex;align-items:center;justify-content:space-between;height:104px;border-bottom:3px solid #141414;font:700 34px var(--fd)}.no2 span{font:500 25px var(--fm);letter-spacing:.06em;color:#55524b}
.no3{height:${CAB - 104}px;padding-top:44px}.no3 small{display:block;font:600 27px var(--fm);letter-spacing:.12em;text-transform:uppercase;color:#55524b;margin-bottom:20px}.no3 h1{font:800 78px/1.1 var(--fd);letter-spacing:-.025em}
.no5{height:${BL}px;padding-top:26px;border-top:2px solid #d9d4c8;font:600 58px/1.3 var(--ft);letter-spacing:-.01em}
mark{color:inherit;background:linear-gradient(color-mix(in srgb,var(--cor) 48%,#f6f3ec),color-mix(in srgb,var(--cor) 48%,#f6f3ec)) no-repeat 0 60%/0% 88%;padding:0 .08em}`,
    html: `<div class="no0" data-layout-allow-overflow><div class="no1" id="${id}-p" data-layout-allow-overflow data-layout-allow-occlusion><div class="no2">${esc(c.nome || "Notícia")}<span>${esc(c.fonte || "")}</span></div><div class="no3"><small>${esc(c.chapeu || "")}</small><h1 data-layout-allow-occlusion data-layout-allow-overlap>${marca(blocos[0], 0)}</h1></div>${blocos.slice(1).map((x, i) => `<div class="no5" data-layout-allow-occlusion data-layout-allow-overlap>${marca(x, i + 1)}</div>`).join("")}</div></div>`,
    js: `tl.fromTo("#${id}-p",{y:420,rotation:-2.5,scale:.94},{y:180,rotation:-1.5,scale:.94,duration:.6,ease:"power3.out",immediateRender:true},0);` + blocos.map((x, i) => {
      const k = t(x.em), y = Math.round(alvo - (CAB + BL * (i - 1) + 150) * 1.04);
      return (i ? `tl.to("#${id}-p",{y:${y},scale:1.04,rotation:0,duration:.6,ease:"power3.inOut"},${n2(Math.max(0.7, k - 0.75))});` : "") + `tl.fromTo("#${id}-m${i}",{backgroundSize:"0% 88%"},{backgroundSize:"100% 88%",duration:.6,ease:"power1.inOut"},${k});`;
    }).join(""),
    sons: blocos.map((x, i) => ({ t: i ? Math.max(0.7, t(x.em) - 0.7) : 0.05, tipo: "passagem" })),
  };
}

/** Janelas de aplicativo atrás da pessoa: a da vez vem para a frente, as anteriores recuam. */
export function telas({ c, id, t, topo, esc }) {
  const A = Math.min(470, topo - 175), Y = 185, N = c.itens.length;
  const corpo = (x, i) => {
    if (x.baloes) return x.baloes.map((b, k) => `<div class="te5 ${b.de === "ia" ? "eu" : ""}" id="${id}-b${i}${k}">${esc(b.texto)}</div>`).join("");
    if (x.valor != null) return `<div class="te6"><span id="${id}-v${i}">${x.valor}</span></div><div class="te7">${esc(x.texto)}</div>`;
    return x.linhas.map((l, k) => `<div class="te4" id="${id}-b${i}${k}"><i>${icone(l.icone || "check", 40, 2.6)}</i>${esc(l.texto)}</div>`).join("");
  };
  const ESQ = { x: -250, y: -70, scale: 0.62, rotationY: 24, opacity: 0.6 }, DIR = { x: 250, y: -70, scale: 0.62, rotationY: -24, opacity: 0.6 };
  const vai = (i, p, k, d = 0.55) => `tl.to("#${id}-j${i}",${JSON.stringify({ ...p, duration: d, ease: "power3.inOut" })},${k});`;
  return {
    css: `.te0{position:absolute;inset:0;perspective:1500px;background:linear-gradient(color-mix(in srgb,var(--tinta) 82%,transparent),color-mix(in srgb,var(--tinta) 45%,transparent) 45%,transparent 70%)}
.te1{position:absolute;left:150px;top:${Y}px;width:780px;height:${A}px;border-radius:calc(28px*var(--r));background:var(--sup2);border:2px solid var(--linha);border-top:5px solid var(--cor);color:var(--papel);box-shadow:0 30px 70px rgba(0,0,0,.5);overflow:hidden}
.te2{display:flex;align-items:center;gap:16px;height:80px;padding:0 30px;border-bottom:2px solid var(--linha);font:700 36px var(--fd)}.te2 svg{color:var(--cor)}
.te3{display:flex;flex-direction:column;justify-content:center;gap:16px;height:${A - 87}px;padding:0 34px 14px}
.te4{display:flex;align-items:center;gap:18px;font:600 40px/1.15 var(--ft)}.te4 i{display:flex;flex:none;width:58px;height:58px;align-items:center;justify-content:center;border-radius:calc(14px*var(--r));background:var(--cor);color:var(--sobre)}
.te5{align-self:flex-start;max-width:600px;padding:18px 26px;border-radius:calc(24px*var(--r));background:color-mix(in srgb,var(--papel) 14%,var(--sup2));font:600 38px/1.2 var(--ft)}.te5.eu{align-self:flex-end;background:var(--cor);color:var(--sobre)}
.te6{text-align:center;font:800 190px/1 var(--fd);letter-spacing:-.04em;color:var(--cor)}.te7{text-align:center;font:600 40px var(--ft)}`,
    html: `<div class="te0" id="${id}-f">${c.itens.map((x, i) => `<div class="te1" id="${id}-j${i}" style="z-index:${i + 1}" data-layout-allow-occlusion data-layout-allow-overlap data-layout-allow-overflow><div class="te2">${icone(x.icone || "documento", 42)}<span data-layout-allow-occlusion data-layout-allow-overlap>${esc(x.titulo)}</span></div><div class="te3" data-layout-allow-occlusion data-layout-allow-overlap>${corpo(x, i)}</div></div>`).join("")}</div>`,
    js: `tl.fromTo("#${id}-f",{opacity:0},{opacity:1,duration:.4},0);` + c.itens.map((x, i) => {
      const k = Math.max(0.05, n2(t(x.em) - 0.15));
      let js = `tl.fromTo("#${id}-j${i}",{x:0,y:190,scale:.45,rotationX:24,rotationY:${i % 2 ? 34 : -34},opacity:0},{x:0,y:0,scale:1,rotationX:4,rotationY:${i % 2 ? 9 : -9},opacity:1,duration:.7,ease:"power3.out"},${k});`;
      if (i) js += vai(i - 1, i % 2 ? ESQ : DIR, k);
      if (i > 2) js += vai(i - 3, { opacity: 0, y: -160 }, k, 0.35);
      const pe = (b, q) => (b.em != null ? t(b.em) : n2(k + 0.35 + q * 0.3));
      if (x.valor != null) js += conta(`#${id}-v${i}`, x.valor, n2(k + 0.2), 0.7);
      for (const [q, b] of (x.baloes || x.linhas || []).entries()) js += surge(`#${id}-b${i}${q}`, pe(b, q));
      return js;
    }).join(""),
    sons: c.itens.map((x) => ({ t: Math.max(0.05, t(x.em) - 0.1), tipo: "passagem" })),
  };
}

const cartao = (id, pre, L, A, letra = 35) => `.${pre}{position:absolute;left:0;top:0;width:${L}px;height:${A}px;border-radius:calc(22px*var(--r));overflow:hidden;background:var(--sup2);border:3px solid color-mix(in srgb,var(--papel) 40%,transparent);box-shadow:0 18px 44px rgba(0,0,0,.45);color:var(--papel)}
.${pre} img{width:100%;height:100%;object-fit:cover;display:block}.${pre} div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;height:100%;padding:0 12px;text-align:center;font:700 ${letra}px/1.15 var(--ft)}.${pre} svg{color:var(--cor)}.${pre}.d{background:var(--cor);color:var(--sobre)}.${pre}.d svg{color:var(--sobre)}`;
const miolo = (x, esc) => (x.foto ? `<img src="${x.foto}" alt="">` : `<div>${icone(x.icone, 84)}<span data-layout-allow-occlusion data-layout-allow-overlap>${esc(x.texto)}</span></div>`);
const livre = "data-layout-allow-occlusion data-layout-allow-overlap data-layout-allow-overflow";

/** Cartões girando em volta da pessoa: passam por trás da cabeça e pela frente do peito, sem cobrir o rosto. */
export function orbita({ c, id, t, dur, topo, queixo, centro, esc }) {
  const foto = c.itens.some((x) => x.foto), L = foto ? 206 : 216, A = foto ? 366 : 250, N = c.itens.length;
  const alto = topo - 110, baixo = queixo + 90 + A / 2 + 70, cy = (alto + baixo) / 2, ry = (baixo - alto) / 2, rx = 425;
  const k0 = c.em != null ? t(c.em) : 0.1, volta = c.volta || 9, passos = Math.max(4, Math.ceil(((dur - k0) / volta) * 28));
  const lugar = (i, tempo) => { const a = Math.PI / 2 + (i / N) * 2 * Math.PI + (tempo / volta) * 2 * Math.PI, f = Math.sin(a); return { x: Math.round(centro + rx * Math.cos(a) - L / 2), y: Math.round(cy + ry * f - A / 2), s: +(0.86 + 0.2 * f).toFixed(3), g: Math.round(-52 * Math.cos(a)), f }; };
  const camada = (nome, frente) => c.itens.map((x, i) => {
    const q = Array.from({ length: passos + 1 }, (_, n) => lugar(i, (n / passos) * (dur - k0)));
    const op = q.map((p) => (frente ? +(p.f > 0.02) : +(p.f < 0.12)));
    return `tl.set("#${nome}-c${i}",{x:${q[0].x},y:${q[0].y},scale:${q[0].s},rotationY:${q[0].g},opacity:0},0);tl.to("#${nome}-c${i}",{keyframes:{x:${JSON.stringify(q.map((p) => p.x))},y:${JSON.stringify(q.map((p) => p.y))},scale:${JSON.stringify(q.map((p) => p.s))},rotationY:${JSON.stringify(q.map((p) => p.g))},easeEach:"none"},duration:${n2(dur - k0)},ease:"none"},${k0});tl.to("#${nome}-c${i}",{keyframes:{opacity:${JSON.stringify(op)},easeEach:"none"},duration:${n2(dur - k0)},ease:"none"},${k0});`;
  }).join("") + `tl.fromTo("#${nome}-o",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.55,ease:"back.out(1.3)"},${k0});`;
  const html = (nome) => `<div class="or0" id="${nome}-o" ${livre}>${c.itens.map((x, i) => `<div class="or1${x.destaque ? " d" : ""}" id="${nome}-c${i}" ${livre}>${miolo(x, esc)}</div>`).join("")}</div>`;
  const css = `.or0{position:absolute;inset:0;perspective:1100px;transform-origin:${centro}px ${Math.round(cy)}px}${cartao(id, "or1", L, A)}`;
  return { css, html: html(id), js: camada(id, false), frente: { css, html: html(`${id}f`), js: camada(`${id}f`, true) }, sons: [{ t: k0, tipo: "passagem" }] };
}

/** Cartões que se abrem em leque atrás da cabeça. Cada um pode ter sua palavra "em"; sem ela, abrem juntos. */
export function leque({ c, id, t, topo, centro, esc }) {
  const N = c.itens.length, foto = c.itens.some((x) => x.foto), L = foto ? 236 : 196, A = foto ? 420 : 280, abre = Math.min(foto ? 17 : 15, 76 / Math.max(1, N - 1)), giro = A + (foto ? 330 : 450);
  const Y = Math.max(200, topo - A + 20), k0 = c.em != null ? t(c.em) : 0.1;
  return {
    css: `.le0{position:absolute;inset:0;background:linear-gradient(color-mix(in srgb,var(--tinta) 62%,transparent),transparent 48%)}${cartao(id, "le1", L, A, 28)}.le1{left:${centro - L / 2}px;top:${Y}px;transform-origin:50% ${giro}px}`,
    html: `<div class="le0" id="${id}-f" ${livre}>${c.itens.map((x, i) => `<div class="le1${x.destaque ? " d" : ""}" id="${id}-c${i}" ${livre}>${miolo(x, esc)}</div>`).join("")}</div>`,
    js: `tl.fromTo("#${id}-f",{opacity:0},{opacity:1,duration:.3},0);` + c.itens.map((x, i) => `tl.fromTo("#${id}-c${i}",{opacity:0,y:240,rotation:0,scale:.8},{opacity:1,y:0,rotation:${n2((i - (N - 1) / 2) * abre)},scale:1,duration:.55,ease:"back.out(1.25)"},${x.em != null ? t(x.em) : n2(k0 + i * 0.07)});`).join(""),
    sons: c.itens.some((x) => x.em != null) ? c.itens.map((x) => ({ t: t(x.em), tipo: "pop" })) : [{ t: k0, tipo: "passagem" }],
  };
}
