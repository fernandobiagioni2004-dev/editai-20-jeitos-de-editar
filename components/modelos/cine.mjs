// Direção de cada modelo quando o estilo tem "cinema": câmera que vai ao ponto da fala, cursor que clica, profundidade e tremida no impacto.
// Cada função recebe { m: momentos em segundos, d: dados, D: duração, real: gravação de verdade } e devolve, na tela de 720x1280 (ou 1280x720):
//   camera: [t, x, y, zoom, duração]  o zoom cresce em volta do ponto x,y; duração 0 corta seco
//   cursor: [t, x, y, clica, duração, ease]  chega no ponto em t; { some: t } esconde, { surge: t } mostra
//   fixo: [seletores] do que não anda com a câmera (barra, relógio)
//   gira: [seletor, [rotX, rotY], [rotX, rotY], t, duração]     treme: [t, ...]     js, css, sons: o que for só deste modelo
const C = {
  "01": ({ m, D }) => ({ camera: [[0, 360, 560, 1], [m.rolar, 360, 640, 1.03, .5], [m.perto, 60, 700, 1.03, .4]], gira: [["#pag", [0, -9], [0, 3], 0, m.rolar + .5], ["#pag", [0, 3], [0, 0], m.rolar + .5, D - m.rolar - .5]], treme: [m.perto] }),
  "02": ({ m, d }) => { const x = 135 + d.alvo * 72.6; return { camera: [[0, 360, 400, 1], [m.pausa - .2, 360, 330, 1.05, .7], [m.aponta - .25, 360 + (x - 360) * .25, 800, 1.085, .8], [m.solta - .1, 360, 330, 1.02, .8]], cursor: [[m.pausa - .9, 610, 700], [m.pausa, 368, 330, 1], [m.aponta + .1, x + 34, 424, 0, .5], [m.solta - .02, 368, 330, 1, .6], [m.solta + 1, 640, 620, 0, .7], { some: m.solta + .7 }], gira: [["#vid", [7, -5], [0, 0], 0, m.pausa]] }; },
  "03": ({ m, D }) => ({ camera: [[0, 360, 420, 1], ...m.carimbo.flatMap((t, i) => [[t - .05, 390, 430, 1.09, .22], ...(m.entra[i + 1] ? [[m.entra[i + 1] - .4, 360, 420, 1.01, .7]] : [])])], gira: [["#ca", [5, -7], [-1, 5], 0, D]], treme: m.carimbo.map((t) => t + .05) }),
  "04": ({ m, D, d }) => ({ camera: [[0, 360, 500, 1], [m.termina, 360, 450, 1.03, .9], ...(d.depois ? [] : [[m.acende - .15, 330, 560, 1.055, .8]]), [m.compara - .3, 360, 500, 1.02, .8]],
    cursor: [[m.revela - .15, 46, 520, 1, .6], [m.termina, 684, 520, 0, m.termina - m.revela, "power1.out"], { some: m.termina + .25 }, { surge: m.compara - .35 }, [m.compara - .05, 684, 520, 1, .1], [m.compara + .65, 346, 520, 0, .65, "power2.inOut"], [m.volta + .42, 46, 520, 0, .42, "power2.inOut"], { some: Math.min(D - .6, m.volta + .6) }] }),
  "05": ({ m, d }) => ({ fixo: ["#bar", "#ro"], camera: [[0, 360, 700, 1.02], ...m.itens.map((t, i) => [t - .05, { d: 210, e: 510, c: 360 }[d.itens[i].lado], 640, i === m.itens.length - 1 ? 1.07 : 1.05, .5])], treme: [m.itens.at(-1) + .44],
    js: m.itens.map((t, i) => `tl.fromTo("#nu${i}",{rotationY:${i % 2 ? -55 : 55},transformPerspective:1100,transformOrigin:"${{ d: 65, e: 36, c: 50 }[d.itens[i].lado]}% 50%"},{rotationY:0,duration:.75,ease:"expo.out",immediateRender:false},${(t + .05).toFixed(2)});`).join("") }),
  "06": ({ m, d }) => ({ camera: [[0, 360, 330, 1], ...m.marcos.map((t, i) => [t - .25, 360, 330, 1.03 + .1 * i / Math.max(1, m.marcos.length - 1), .8]), ...(m.volta ? [[m.volta, 360, 330, 1, .6]] : [])],
    js: d.marcos.map((_, i) => { const a = m.marcos[i], f = m.marcos[i + 1], s = `["#on${i}","#off${i}"]`; return `${i ? `gsap.set(${s},{rotationY:42,transformPerspective:900});tl.to(${s},{rotationY:0,duration:.8,ease:"expo.out"},${(a - .2).toFixed(2)});` : `gsap.set(${s},{transformPerspective:900});`}${f ? `tl.to(${s},{rotationY:-42,duration:.55,ease:"power3.inOut"},${(f - .28).toFixed(2)});` : ""}`; }).join("") }),
  "07": ({ m, D }) => { const y = (i) => 366 + i * 77.5, f = m.foco || m.marca.map((t) => t - .35); return { camera: [[0, 360, 420, 1], ...f.map((t, i) => [t - .1, 250, y(i), 1.075, .8]), [m.fim - .1, 360, 420, 1.01, .8]], gira: [["#ca", [5, -6], [-1, 4], 0, D]],
    cursor: [[Math.max(.7, f[0] - .3), 420, 900], ...m.marca.flatMap((t, i) => [[t, 122, y(i) + 4, 1, .5]]), [m.fim + .35, 330, 830, 0, .8], { some: m.fim + .2 }] }; },
  "08": ({ m, d }) => { // o cursor segura a ficha: acompanha os mesmos pontos do modelo
    const w = (n) => Math.round([...n].reduce((s, c) => s + (/[mwMW]/.test(c) ? 20 : /[ iíjltfr.,:;!'I1]/.test(c) ? 7.5 : 13.3), 52)), us = {}, cur = [], cam = [[0, 360, 520, 1]];
    d.itens.forEach((x, i) => { const L = us[x.faixa] ?? 153, W = w(x.nome), Y = 241 + d.faixas.indexOf(x.faixa) * 89.4, a = m.pega[i], b = m.solta[i]; us[x.faixa] = L + W + 12;
      cur.push([a, [294, 472][i % 2] + W * .45, 816 + Math.floor(i / 2) * 57, 1, i ? .4 : .6], [a + .36, 357 + W * .35, 478, 0, .36, "power3.out"], [b + .4, L + W * .62, Y + 10, 1, .4, "sine.inOut", [.3, "power2.out"]]);
      cam.push([a, 360, 470, 1.05, .5], [b, Math.min(360, L + W / 2), Y, 1.05, .6]); });
    const f = m.solta.at(-1); return { camera: [...cam, [f + 1.1, 360, 520, 1, .8]], cursor: [...cur, { some: f + .9 }] }; },
  "09": ({ m, D }) => ({ fixo: ["#tc", ".tg", "#pg"], camera: [[0, 360, 620, 1], ...m.cortes.map((t) => [t, 360, 560, 1, 0])], passo: .05 }),
  10: ({ m, d }) => { const cam = [[0, 360, 640, 1]], cur = [[m.play + .1, 640, 980], [m.abre - .06, 372, 632, 1, .45], { some: m.abre + .15 }];
    d.itens.forEach((it, k) => { const q = m.detalhe[k]; cam.push([m.itens[k] - .1, 330, 560, 1, .6], [q[0] - .1, 360, 330, 1.05, .8]);
      if (it.cena === "destaques") cur.push({ surge: q[0] - .45 }, [q[0] - .5, 420, 1150, 0, .1], ...q.map((t, i) => [t, 172 + i * 200, 906, 1, .32]), { some: q.at(-1) + .45 }); });
    return { fixo: ["#fx"], camera: [...cam, [m.fecha - .1, 360, 640, 1, .5]], cursor: cur, js: `gsap.set("#cv",{transformPerspective:2200,transformOrigin:"50% 40%"});tl.fromTo("#cv",{rotationY:-24,rotationX:9},{rotationY:-12,rotationX:4,duration:${m.abre},ease:"sine.out"},0);tl.to("#cv",{rotationY:0,rotationX:0,duration:.4,ease:"power3.inOut"},${m.abre});tl.to("#cv",{rotationY:14,rotationX:4,duration:.8,ease:"power3.out"},${m.fecha + .1});` }; },
  11: ({ m, d }) => { const x = 147 + d.escolhido * 213; return { camera: [[0, 360, 500, 1], [m.varre - .2, 130, 640, 1.1, .7], [m.acaba, 710, 640, 1.1, m.acaba - m.varre - .5, "none"], [m.voa[0], 360, 820, 1.02, .7], [m.destaca - .1, x, 890, 1.1, .6], [m.abre - .02, 360, 600, 1, .4]], cursor: [[m.destaca - .35, 610, 960], [m.abre - .08, x + 8, 910, 1, .6], { some: m.abre + .12 }] }; },
  12: ({ m, D }) => ({ fixo: ["#bx2"], camera: [[0, 640, 330, 1], [m.titulo, 320, 430, 1.04, .9], [m.capitulos[1] - .3, 920, 260, 1.02, .9], ...m.funil.map((t, i) => [t - .1, 900, 200 + i * 95, 1.05, .6]), [m.curva - .15, 920, 290, 1.03, .7], [m.circulo - .15, 1000, 330, 1.1, .7], ...(m.sai ? [[m.sai - .1, 640, 330, 1, .7]] : [])], gira: [["#pn", [3, -9], [0, 4], m.capitulos[1] - .1, D - m.capitulos[1]]] }),
  13: ({ m }) => ({ fixo: ["#br"], camera: [[0, 360, 640, 1], [m.painel, 360, 384, 1.01, .4], ...m.passos.map((t, i) => [t - .1, 133 + i * 227, 384, 1.07, .55]), [m.rosto, 360, 680, 1, .4], [m.palavra - .05, 360, 420, 1.06, .3], [m.convite, 360, 480, 1, 0], [m.mensagem - .1, 360, 700, 1.08, .6], [m.fim, 360, 680, 1, 0]], cursor: [[m.convite + .15, 640, 1000], [m.mensagem - .06, 392, 400, 1, .6], [m.mensagem + .7, 500, 850, 0, .7], { some: m.fim - .2 }], treme: [m.palavra + .1] }),
  14: ({ m, d }) => ({ camera: [[0, 360, 640, 1], ...m.quadros.flatMap((t, i) => [[t[d.quadros[i].cima.split(" ").length] - .1, 360, 470, 1.05, .3], [t[d.quadros[i].cima.split(" ").length] + .5, 360, 640, 1.015, 1]])], treme: m.quadros.map((t, i) => t[d.quadros[i].cima.split(" ").length] + .02) }),
  15: ({ m }) => ({ fixo: ["#zm"], camera: [[0, 360, 700, 1]], passo: .012, treme: m.zoom.map((t) => t + .08), js: m.zoom.map((t, i) => `tl.to("#cf",{filter:"blur(9px)",duration:.3,ease:"power3.out"},${t});tl.to("#cf",{filter:"blur(0px)",duration:${(m.volta[i] - t - 1.7).toFixed(2)},ease:"sine.inOut"},${t + 1.4});`).join("") }),
  16: ({ m, d }) => ({ camera: [[0, 360, 400, 1], [m.grifa - .1, 330, 330 + d.grifo * 61, 1.08, .8], [m.certo - .05, 560, 220, 1.08, .4], [m.encolhe - .1, 360, 700, 1.02, .6]], gira: [["#ad", [6, -10], [-2, 7], m.entra + .3, m.descola - m.entra - .3]], treme: [m.entra + .28, m.certo + .2] }),
  17: ({ m }) => ({ camera: [[0, 360, 400, 1], ...m.passos.map((t, i) => [t - .05, 280, 273 + i * 120, 1.06, .6]), [m.resumo, 360, 340, 1, .5], [m.caixa - .05, 360, 340, 1.1, .25], [m.monta, 360, 400, 1, .5], ...m.pilhas.map((t, i) => [t - .1, 130 + i * 153, 420, 1.02 + i * .015, .4]), [m.selo - .2, 185, 293, 1.09, .5]], cursor: [[m.selo - .75, 480, 700], [m.selo + .02, 190, 306, 1, .6], { some: m.selo + .7 }], treme: [m.caixa + .1, m.selo + .24] }),
  18: ({ m, d }) => { const c = (n) => { const i = n - d.agenda.inicio; return [198 + (i % 7) * 60.5, 384 + Math.floor(i / 7) * 69]; }, s = d.conversa.falas[1], ini = m.falas[0], fim = m.falas[1];
    return { camera: [[0, 360, 460, 1], [m.agenda, 370, 400, 1.06, .8], [m.conversa, 370, 440, 1.03, .7], [ini - .1, 400, 500, 1.09, .7], [fim + .1, 370, 420, 1.06, .7], [m.painel, 370, 420, 1.06, .7], [m.conta, 330, 410, 1.1, .8], [m.sai - .1, 360, 500, 1, .8]],
      cursor: [[m.agenda + .3, 640, 800], ...m.marca.map((t, i) => [t, ...c(d.agenda.marcados[i][0]), 1, Math.min(.4, t - (m.marca[i - 1] ?? 0) - .05)]), { some: m.conversa - .1 }, { surge: ini - .2 }, [ini - .05, 330, 540, 1, .4], [fim - .02, 583, 536, 1, .32], { some: fim + .5 }],
      css: `#dg0{visibility:hidden}`, js: `{const s=${JSON.stringify(s)},e=document.querySelector("#cpd"),o={v:0};tl.set("#cpt",{opacity:0},${ini + .02});tl.to(o,{v:s.length,duration:${Math.max(.2, fim - ini - .2).toFixed(2)},ease:"none",onUpdate:()=>e.textContent=s.slice(0,Math.round(o.v))},${ini + .04});tl.set("#cpd",{opacity:0},${fim});tl.set("#cpt",{opacity:1},${fim});}` }; },
  19: ({ m, D, real }) => { const g = (s, a, t) => [s, [5, a], [-3, -a * .5], t, D - t]; return { camera: [[0, 360, 640, 1], [m.linha - .1, 240, 290, 1.05, .9], [m.barras - .1, 530, 570, 1.05, .9], [m.anel - .1, 210, real ? 527 : 890, 1.05, .9], [m.destaque - .1, 230, 520, 1.06, .5], [m.sai, 360, 640, 1, .7]], gira: [g("#w1f", -14, m.linha), g("#w2f", 14, m.barras), g("#w3f", -14, m.anel)] }; },
  20: ({ m, d }) => { const n = d.cards.length, r = (d.leque.indexOf(d.escolhido) - (n - 1) / 2) * 60 / Math.max(1, n - 1) * Math.PI / 180; return { camera: [[0, 360, 660, 1], ...m.giros.map((t, i) => [t, i % 2 ? 450 : 270, 690, 1.04 + i * .01, .7]), [m.junta, 360, 420, 1.02, .7], [m.pega - .05, 363, 320, 1.1, .6], [m.fecha, 360, 640, 1, .8]], cursor: [[m.abre + .2, 640, 760], [m.pega - .02, 366 + 460 * Math.sin(r), 380 + 460 * (1 - Math.cos(r)), 1, .7], [m.pega + .36, 372, 330, 0, .38], { some: m.fecha - .1 }] }; },
};

// placas e barras que ficam paradas enquanto a câmera anda: saem de dentro da lente antes de tudo começar
const fixar = (l) => (l ? `document.querySelectorAll(${JSON.stringify(l.join(","))}).forEach((e)=>document.querySelector("#lente").contains(e)&&document.querySelector("#fora").appendChild(e));` : "");
const n2 = (v) => +(+v).toFixed(2), n4 = (v) => +(+v).toFixed(4);
/** Junta tudo: devolve { css, html (dentro da lente), js, sons }. macio: movimentos longos, sem trancos (animacao "fluida"). */
export function cinema(num, { m, d, D, W, H, real, macio, base }) {
  const q = C[num]?.({ m, d, D, real }) || {}, js = [], fim = D - .5;
  // câmera: vai ao ponto e continua aproximando devagar, então nunca fica parada
  const passos = (q.camera || [[0, W / 2, H / 2, 1]]).filter((c) => c[0] < fim).sort((a, b) => a[0] - b[0]), passo = q.passo ?? .02;
  const pos = (x, y, z) => `x:${n2(x - x * z)},y:${n2(y - y * z)},scale:${n4(z)}`;
  const longe = (x, y, z) => { const k = 1.05 + (z - 1) * .35; return `x:${n2(W / 2 - W / 2 * k + (W / 2 - x) * (z - 1) * .3)},y:${n2(H / 2 - H / 2 * k)},scale:${n4(k)}`; };
  passos.forEach(([t0, x, y, z, dur = .7, ease = macio ? "power3.inOut" : "power4.out"], i) => {
    const t = Math.max(0, t0), prox = passos[i + 1] ? Math.max(0, passos[i + 1][0]) : D, dd = i ? Math.min(dur, Math.max(0, prox - t)) : 0, a = t + dd, resto = prox - a;
    if (!dd) js.push(`tl.set("#lente",{${pos(x, y, z)}},${n2(t)});tl.set("#prof",{${longe(x, y, z)}},${n2(t)});`);
    else js.push(`tl.to("#lente",{${pos(x, y, z)},duration:${n2(dd)},ease:"${ease}"},${n2(t)});tl.to("#prof",{${longe(x, y, z)},duration:${n2(dd)},ease:"${ease}"},${n2(t)});`);
    if (resto > .2) { const z2 = z + passo * Math.min(1, resto / 2); js.push(`tl.to("#lente",{${pos(x, y, z2)},duration:${n2(resto)},ease:"none"},${n2(a)});tl.to("#prof",{${longe(x, y, z2)},duration:${n2(resto)},ease:"none"},${n2(a)});`); }
  });
  for (const [s, de, ate, t, dur] of q.gira || []) if (dur > .1) js.push(`tl.fromTo("${s}",{rotationX:${de[0]},rotationY:${de[1]},transformPerspective:1500},{rotationX:${ate[0]},rotationY:${ate[1]},duration:${n2(dur)},ease:"sine.inOut",immediateRender:${t <= .01 || !js.some((l) => l.includes(`fromTo("${s}"`))}},${n2(t)});`);
  for (const t of q.treme || []) if (t < fim) js.push(`tl.to("#treme",{keyframes:{x:[0,-7,5,-3,1,0],y:[0,5,-4,2,0,0]},duration:.34,ease:"none"},${n2(t)});`);
  // cursor
  const temCursor = (q.cursor || []).some(Array.isArray); let visto = false;
  if (temCursor) {
    const pts = q.cursor.map((c) => (Array.isArray(c) ? { t: c[0], x: c[1], y: c[2], clica: c[3], d: c[4] ?? .55, e: c[5] || "power3.inOut", yy: c[6] } : { t: c.some ?? c.surge, ver: c.surge !== undefined }));
    js.push(`gsap.set("#cur0",{opacity:0});gsap.set("#onda",{opacity:0});`);
    const cliques = pts.filter((p) => p.clica).map((p) => p.t); let ant = -1;
    for (const p of pts) {
      if (p.t >= fim) continue;
      if (p.ver !== undefined) { js.push(`tl.to("#cur0",{opacity:${+p.ver},duration:.18},${n2(Math.max(0, p.t))});`); continue; }
      const x = n2(p.x - 5), y = n2(p.y - 3);
      if (!visto) { visto = true; js.push(`tl.set("#cur0",{x:${x},y:${y}},0);tl.to("#cur0",{opacity:1,duration:.2},${n2(Math.max(.02, p.t))});`); ant = p.t; continue; }
      const dd = Math.max(.05, Math.min(p.d, p.t - ant)); ant = p.t;
      js.push(p.yy ? `tl.to("#cur0",{x:${x},duration:${n2(dd)},ease:"${p.e}"},${n2(p.t - dd)});tl.to("#cur0",{y:${y},duration:${p.yy[0]},ease:"${p.yy[1]}"},${n2(p.t - dd)});` : `tl.to("#cur0",{x:${x},y:${y},duration:${n2(dd)},ease:"${p.e}"},${n2(p.t - dd)});`);
      if (p.clica) js.push(`tl.to("#cur0 svg",{scale:.76,duration:.08,yoyo:true,repeat:1,ease:"power1.inOut"},${n2(p.t)});tl.set("#onda",{x:${n2(p.x)},y:${n2(p.y)}},${n2(p.t)});tl.fromTo("#onda",{scale:.2,opacity:.9},{scale:1.25,opacity:0,duration:${n2(Math.min(.5, ...cliques.filter((c) => c > p.t).map((c) => c - p.t - .02)))},ease:"expo.out",immediateRender:false},${n2(p.t)});`);
    }
  }
  return {
    antes: fixar(q.fixo),
    css: `#fora{position:absolute;inset:0;z-index:20;pointer-events:none}#treme,#lente,#prof{position:absolute;inset:0;transform-origin:0 0}#cur0{position:absolute;left:0;top:0;z-index:60;filter:drop-shadow(0 7px 8px rgba(0,0,0,.45))}#cur0 svg{display:block;transform-origin:12% 8%}#onda{position:absolute;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;border:5px solid var(--corv);z-index:59}${q.css || ""}`,
    html: temCursor ? `<i id="onda"></i><div id="cur0"><svg width="44" height="55" viewBox="0 0 24 30"><path d="M3 2v22l5.600-5.200 3.700 8.400 3.700-1.600-3.700-8.300H20z" fill="#0b0b0b" stroke="#fff" stroke-width="1.700" stroke-linejoin="round"/></svg></div>` : "",
    js: js.join("\n") + "\n" + (q.js || ""), sons: q.sons || [],
  };
}
