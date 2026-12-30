// O que todos os gráficos compartilham: rótulo, jeito de entrar e lugar do título.
export const rotulo = (id, txt) => (txt ? `<div class="rot" id="${id}-rot">${txt}</div>` : "");
// Jeito de os elementos entrarem, escolhido no estilo: "suave" sobe, "pop" cresce com mola, "seca" aparece de uma vez, "fluida" sobe devagar e assenta sem quicar, "degraus" entra em quatro passos, como jogo antigo.
const ENTRADAS = {
  suave: ["opacity:0,y:36", "opacity:1,y:0", 'duration:.45,ease:"expo.out"'],
  pop: ["opacity:0,scale:.6", "opacity:1,scale:1", 'duration:.42,ease:"back.out(1.9)"'],
  fluida: ['opacity:0,y:64,scale:.95,filter:"blur(10px)"', 'opacity:1,y:0,scale:1,filter:"blur(0px)"', 'duration:.85,ease:"expo.out"'],
  degraus: ["opacity:0,scale:.7,y:24", "opacity:1,scale:1,y:0", 'duration:.24,ease:"steps(4)"'],
  seca: ["opacity:0", "opacity:1", 'duration:.01,ease:"none"'],
};
export const animacoes = Object.keys(ENTRADAS);
let modo = "suave";
export const usarAnimacao = (m) => { modo = m; };
export const surge = (sel, t) => { const [de, ate, como] = ENTRADAS[modo]; return `tl.fromTo("${sel}",{${de}},{${ate},${como}},${t});`; };
export const abre = (id, c) => (c.titulo ? `tl.fromTo("#${id}-rot",{opacity:0},{opacity:1,duration:.25,ease:"power2.out"},.1);` : "");
/** Número que conta até o valor. Só use valores ditos na fala. */
export const conta = (sel, valor, t, dur = 0.8) => Number.isInteger(+valor)
  ? `tl.fromTo("${sel}",{textContent:0},{textContent:${valor},duration:${dur},ease:"power2.out",snap:{textContent:1}},${t});`
  : `{const n={v:0},e=document.querySelector("${sel}");tl.to(n,{v:${valor},duration:${dur + 0.4},ease:"power3.out",onUpdate:()=>{e.textContent=n.v.toFixed(1).replace(".",",")}},${t});}`;
/** No modo "fluida" nada quica: as molas viram uma chegada longa e macia. */
export const semQuique = (js) => (modo === "fluida" ? js.replace(/duration:([\d.]+),ease:"back\.out\([^)]*\)"/g, (_, d) => `duration:${(+d * 1.8).toFixed(2)},ease:"expo.out"`) : js);
