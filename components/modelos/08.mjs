// 08 Formato ranking: cada ficha sai da bandeja, cresce no centro e cai na faixa certa.
// dados: { titulo, faixas:["S","A",...], itens:[{ nome, faixa, apaga? }] } | momentos: pega (lista), solta (lista), volta (opcional)
export default function ranking({ d, m, D, P, esc, cenario }) {
  const F = d.faixas, COR = [["var(--cor)", "var(--sobre)"], ["var(--corq)", "var(--sobre)"], ["var(--cor2)", "var(--sobre)"], ["#a09b97", "#1b1a19"], ["#5b5654", "var(--papel)"], ["#373231", "color-mix(in srgb,var(--papel) 72%,var(--tinta))"]];
  const y = (i) => 200 + i * 89.4, w = (n) => Math.round([...n].reduce((s, c) => s + (/[mwMW]/.test(c) ? 20 : /[ iíjltfr.,:;!'I1]/.test(c) ? 7.5 : 13.3), 52)), usado = {};
  const B = d.itens.map((it, i) => ({ x: [294, 472][i % 2], y: 810 + Math.floor(i / 2) * 57 }));
  const it = d.itens.map((x, i) => { const f = F.indexOf(x.faixa), l = usado[x.faixa] ?? 153; usado[x.faixa] = l + w(x.nome) + 12; return { ...x, f, w: w(x.nome), X: l, Y: y(f) + 41 }; });
  return {
    css: `.fx{position:absolute;left:143px;width:524px;height:82px;border:1.5px solid var(--fio);border-radius:calc(10px*var(--r));background:color-mix(in srgb,var(--cartao) 88%,transparent)}.lt{position:absolute;left:53px;width:83px;height:83px;border-radius:calc(10px*var(--r));font:600 45px/83px var(--fd);text-align:center}.fg{position:absolute;inset:-1px;border:3px solid var(--cor);border-radius:calc(10px*var(--r));box-shadow:0 0 22px color-mix(in srgb,var(--cor) 50%,transparent),inset 0 0 22px color-mix(in srgb,var(--cor) 26%,transparent)}
#bd{left:280px;top:767px;width:387px;height:200px}.vg{position:absolute;border:1.5px dashed color-mix(in srgb,var(--papel) 20%,transparent);border-radius:6px;height:43px}.fi{position:absolute;left:0;top:-29px;height:58px;border-radius:8px;background:#f5efeb;color:#151312;font:500 24px/58px var(--fd);letter-spacing:-.02em;padding-left:35px;white-space:nowrap;box-shadow:0 8px 22px rgba(0,0,0,.38);transform-origin:0 50%}.fi:before{content:"";position:absolute;left:12px;top:20px;width:4px;height:4px;border-radius:50%;background:#b3aca7;box-shadow:6px 0 #b3aca7,0 7px #b3aca7,6px 7px #b3aca7,0 14px #b3aca7,6px 14px #b3aca7}
#av{position:absolute;left:47px;top:760px;width:213px;height:213px;border-radius:50%;overflow:hidden;border:3px solid var(--cor)}#av .in{position:absolute;left:-50px;top:-763px;width:720px;height:1280px}`,
    html: `<div class="abs" id="ti" style="left:53px;top:127px;font:600 43px/1.2 var(--fd);letter-spacing:-.045em">${esc(d.titulo)}</div>${F.map((l, i) => `<div class="ln" id="ln${i}"><div class="lt" style="top:${y(i)}px;background:${COR[i][0]};color:${COR[i][1]}">${esc(l)}</div><div class="fx" style="top:${y(i)}px"><i class="fg" id="fg${i}"></i></div></div>`).join("")}
<div class="cartao" id="bd"></div><div id="vagas">${it.map((x, i) => `<i class="vg" style="left:${B[i].x - 2}px;top:${B[i].y - 22}px;width:${(x.w * .7 + 6).toFixed(0)}px"></i>`).join("")}</div>
<div id="av"><div class="in">${cenario("ca", { luz: "b", foco: [170, 860], brilho: .8 })}${P("p", { cx: 153, topo: 787, queixo: 908 })}</div></div>${it.map((x, i) => `<div class="fi" id="fi${i}" style="width:${x.w}px;z-index:${10 + i}">${esc(x.nome)}</div>`).join("")}`,
    js: `cabe(".fi");ap("#ti",.05,{x:-20,y:0});ap(".ln",.12,{x:-40,y:0,g:.06,d:.3});ap(["#bd","#vagas"],.4,{y:20});ap("#av",.35,{y:20,s:.9});gsap.set(".fg",{opacity:0});
${it.map((x, i) => { const a = m.pega[i], b = m.solta[i]; return `gsap.set("#fi${i}",{x:${B[i].x},y:${B[i].y},scale:.7,opacity:0});tl.to("#fi${i}",{opacity:1,duration:.2},${(.45 + i * .06).toFixed(2)});
tl.to("#fi${i}",{x:${(357 - x.w * .86).toFixed(0)},y:462,scale:1.72,rotation:-3,duration:.36,ease:"power3.out"},${a});tl.to("#fi${i}",{y:458,rotation:-2.4,duration:${Math.max(.1, b - a - .36).toFixed(2)},ease:"sine.inOut"},${(a + .36).toFixed(2)});
tl.to("#fi${i}",{x:${x.X},scale:1,rotation:0,duration:.4,ease:"sine.inOut"},${b});tl.to("#fi${i}",{y:${x.Y - 26},duration:.3,ease:"power2.out"},${b});tl.to("#fi${i}",{y:${x.Y},duration:.1,ease:"power2.in"},${(b + .3).toFixed(2)});tl.to("#fi${i}",{y:${x.Y - 5},duration:.08,yoyo:true,repeat:1},${(b + .4).toFixed(2)});
${x.f === 0 ? `tl.to("#fg0",{opacity:1,duration:.12},${(b + .4).toFixed(2)});tl.to("#fg0",{opacity:.35,duration:.8},${(b + .75).toFixed(2)});` : ""}${x.apaga ? `tl.to("#fi${i}",{backgroundColor:"#5a5452",color:"#8d8683",duration:.2},${(b + .55).toFixed(2)});` : ""}${m.volta ? `tl.to("#fi${i}",{x:${B[i].x},y:${B[i].y},scale:.7,duration:.45,ease:"power3.inOut"},${(m.volta + i * .03).toFixed(2)});${x.apaga ? `tl.to("#fi${i}",{backgroundColor:"#f5efeb",color:"#151312",duration:.2},${m.volta + .25});` : ""}` : ""}`; }).join("\n")}
${m.volta ? `tl.to("#fg0",{opacity:0,duration:.2},${m.volta});` : ""}`,
    sons: m.solta.map((t) => [t + .4, "pop"]),
  };
}
ranking.momentos = ["pega", "solta"];
ranking.cenario = { luz: "b", brilho: .8 };
