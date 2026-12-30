// Uso: node core/montar-horizontal.mjs <nome-do-projeto>
// O mesmo plano do montar.mjs, em 1920x1080. Cenas: "pessoa" (só ela), "lado" (conteúdo à esquerda, ela em um quadro à direita) e "grafico" (tela cheia).
// Serve para gravação deitada (corte com --deitado) e em pé: em pé, a pessoa aparece sempre no quadro.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as pecas from "../components/fixos.mjs";
import * as basicos from "../components/graficos.mjs";
import * as cenasProntas from "../components/cenas.mjs";
import * as novos from "../components/novos.mjs";
import * as pixel from "../components/pixel.mjs";
import { anotar } from "./andamento.mjs";
import { conferirPlano, semSusto, capa, clipe, lerCenas, lerRosto, percurso } from "./cena.mjs";
import { abrirEstilo, montarSons } from "./estilo.mjs";
import { falhar, lerJson, pastaProjeto, r2, s3 } from "./util.mjs";

const { SPRITES, sprite, arena, ...pecasPixel } = pixel; // a arena é só para vídeo em pé
const nome = process.argv[2], W = 1920, H = 1080;
if (!nome) falhar("Informe o nome do projeto. Ex.: node core/montar-horizontal.mjs minha-aula");
const pasta = pastaProjeto(nome);
const proprias = existsSync(pasta) ? await lerCenas(pasta) : {}, graficos = { ...cenasProntas, ...basicos, ...pecas, ...novos, ...pecasPixel, ...proprias };
for (const a of ["palavras.json", "plano.json"]) if (!existsSync(join(pasta, a))) falhar(`Falta o arquivo ${a} em projetos/${nome}/.`);
const corte = lerJson(join(pasta, "palavras.json")), plano = lerJson(join(pasta, "plano.json"));
conferirPlano(plano, corte);
const FPS = corte.fps || 30;
const { cfg, nomeEstilo, FONTES, VARS, FUNDOS, sub, esc } = abrirEstilo(plano, pasta, W, H);
const TOTAL = s3(Math.floor(corte.duracao * FPS) / FPS), quadro = (t) => s3(Math.round(t * FPS) / FPS), preso = (v, a, b) => Math.min(b, Math.max(a, v));
const palavras = corte.palavras.map((p) => ({ ...p, t: plano.correcoes?.[p.i] ?? p.t }));
const fala = (i) => palavras[i] ?? falhar(`O plano cita a palavra ${i}, que não existe (a última é ${palavras.length - 1}).`);
const inicio = (i) => (i === 0 ? 0 : quadro(corte.trechos.map((x) => x.corte).find((c) => c > fala(i - 1).a + 0.05 && c <= fala(i).a + 0.12) ?? fala(i).a - 0.05));
const cenas = plano.cenas.map((c, k) => ({ ...c, id: `cena${String(k + 1).padStart(2, "0")}`, ini: inicio(c.de) }));
cenas.forEach((c, k) => {
  c.fim = cenas[k + 1]?.ini ?? TOTAL;
  if (c.fim - c.ini < 0.7) falhar(`A ${c.id} dura só ${r2(c.fim - c.ini)}s. Junte com a vizinha.`);
  if (!["pessoa", "lado", "grafico", "apoio"].includes(c.tipo)) falhar(`No vídeo deitado a cena é "pessoa", "lado", "grafico" ou "apoio". Veio "${c.tipo}".`);
  if (c.tipo === "apoio" ? c.grafico : c.tipo === "pessoa" ? c.grafico && !c.cartao : !c.grafico) falhar(`A ${c.id} é "${c.tipo}": ${c.grafico ? "não combina com gráfico" : "falta o gráfico"}.`);
});

// ---------- pessoa: uma janela arredondada sobre a gravação, que muda de lugar e de tamanho ----------
const DEITADO = !!corte.deitado, [LV, HV] = DEITADO ? [1920, 1080] : [1080, 1920], ROSTO = lerRosto(pasta, plano) ?? falhar(`Falta medir o rosto. Rode: node core/rosto.mjs ${nome}. Se não achar, anote no plano: topo, queixo e centro.`), { topo, queixo, centro } = ROSTO, AUTO = ROSTO.auto;
for (const c of cenas) c.rosto = ROSTO.cena(c.ini, c.fim);
const raio = Math.round(34 * cfg.cantos);
/** Janela de l x a na posição x,y da tela, com o rosto dentro. */
function janela(x, y, l, a, cabeca, z = 1, R = ROSTO) {
  const { topo, queixo, centro } = R, alt = R.alt ?? queixo - topo, meio = (topo + queixo) / 2;
  const s = Math.max(l / LV, a / HV, (a * cabeca) / alt) * z, vl = l / s, va = a / s;
  const vx = preso(centro - vl / 2, 0, LV - vl), vy = preso(meio - va * 0.46, 0, HV - va);
  return { s, x: x - vx * s, y: y - vy * s, corte: [vy, LV - vx - vl, HV - vy - va, vx], r: raio / s };
}
function camera(c, z = 1, R = c.rosto ?? ROSTO) {
  const tipo = c.tipo === "apoio" ? (c.modo === "lado" ? "lado" : "pessoa") : c.tipo, { topo, queixo, centro } = R, meio = (topo + queixo) / 2;
  if (tipo === "pessoa") return DEITADO ? { s: z, x: preso(W / 2 - centro * z, W - W * z, 0), y: preso(meio - meio * z, H - H * z, 0), corte: [0, 0, 0, 0], r: 0 } : janela(610, 60, 700, 960, 0.42, z, R);
  if (tipo === "lado") return janela(1290, 120, 560, 840, 0.4, z, R);
  return { ...janela(1290, 120, 560, 840, 0.4, 1, R), x: W + 80 };
}
const css = (v) => `x:${r2(v.x)},y:${r2(v.y)},scale:${v.s.toFixed(4)},clipPath:"inset(${v.corte.map((n) => r2(n) + "px").join(" ")} round ${r2(v.r)}px)"`;
const FLUIDA = cfg.animacao === "fluida", CINE = cfg.cinema ?? FLUIDA;
const cam = [], sons = [], T = cfg.transicao === "corte" ? 0 : FLUIDA ? 0.7 : 0.5;
const lugar = (c) => (c.tipo === "apoio" ? (c.modo === "lado" ? "lado" : "pessoa") : c.tipo);
cenas.forEach((c, k) => {
  const ant = cenas[k - 1], v = camera(c, c.zoom ? cfg.zoom : 1, AUTO && c.rosto.anda ? { ...ROSTO.em(c.ini + (k && T && lugar(ant) !== lugar(c) ? T / 2 : 0)), alt: c.rosto.alt } : c.rosto);
  if (!k || !T || lugar(ant) === lugar(c)) cam.push(`tl.set("#cam",{${css(v)}},${c.ini});`);
  else { cam.push(`tl.to("#cam",{${css(v)},duration:${T},ease:"power3.inOut"},${s3(c.ini - T / 2)});`); sons.push({ t: c.ini - 0.1, tipo: "passagem" }); }
  // "cinema": aproxima 3% ao longo da cena, para a imagem nunca parar.
  const a = k && T && lugar(ant) !== lugar(c) ? c.ini + T / 2 : c.ini, b = c.fim - (T && cenas[k + 1] && lugar(cenas[k + 1]) !== lugar(c) ? T / 2 : 0);
  if (AUTO && c.rosto.anda && c.tipo !== "grafico" && b - a > 0.5) {
    const zoom = (t) => (c.zoom ? cfg.zoom : 1) * (c.zooms ? c.zooms.reduce((z, q) => (t >= fala(q.em).a ? 1 + (cfg.zoom - 1) * (q.forca ?? 1) : z), 1) : CINE ? 1 + 0.03 * ((t - a) / (b - a)) : 1), estado = (t) => camera(c, zoom(t), { ...ROSTO.em(t), alt: c.rosto.alt });
    cam.push(`tl.set("#cam",{${css(estado(a))}},${s3(a)});` + percurso("#cam", estado, a, b, css, ROSTO.cortes)); return;
  }
  if (CINE && c.tipo !== "grafico" && !c.zooms && b - a > 0.5) cam.push(`tl.to("#cam",{${css(camera(c, (c.zoom ? cfg.zoom : 1) * 1.03))},duration:${s3(b - a - 0.01)},ease:"none"},${s3(a)});`);
  for (const z of c.zooms || []) cam.push(`tl.to("#cam",{${css(camera(c, 1 + (cfg.zoom - 1) * (z.forca ?? 1)))},duration:.3,ease:"power3.inOut"},${s3(fala(z.em).a - 0.1)});`);
});

// ---------- gráficos ----------
mkdirSync(join(pasta, "compositions"), { recursive: true });
for (const f of readdirSync(join(pasta, "compositions"))) rmSync(join(pasta, "compositions", f));
const hosts = [];
for (const c of cenas.filter((x) => x.tipo === "apoio")) {
  const modo = c.modo ?? "cheia", dur = s3(c.fim - c.ini);
  if (!["cheia", "lado"].includes(modo)) falhar(`No vídeo deitado, o "modo" do clipe é "cheia" ou "lado". Veio "${modo}".`);
  hosts.push(clipe(c, pasta, modo === "cheia" ? "inset:0;z-index:4" : "left:70px;top:150px;width:1160px;height:760px;z-index:4;border-radius:calc(34px*var(--r))", dur));
  if (CINE) cam.push(`tl.fromTo("#${c.id}-v",{scale:1},{scale:1.05,duration:${dur},ease:"none"},${c.ini});`);
}
for (const c of cenas.filter((x) => x.grafico)) {
  const fn = semSusto(graficos[c.grafico.tipo] ?? falhar(`Gráfico "${c.grafico.tipo}" não existe. Use: ${Object.keys(graficos).join(", ")}.`), c);
  // Os gráficos são desenhados para 960 px de largura; aqui a caixa inteira cresce para ocupar a tela.
  const cheia = c.tipo === "grafico", cartao = c.cartao; // cartão pequeno ao lado da pessoa, sem dividir a tela
  if (cartao && !["esquerda", "direita"].includes(cartao)) falhar(`Na ${c.id}, "cartao" é "esquerda" ou "direita".`);
  const e = c.grafico.tamanho ?? (cartao ? 0.7 : cheia ? 1.3 : 1.2), alt = Math.round((cartao ? 560 : cheia ? 800 : 820) / e), dur = s3(c.fim - c.ini);
  const t = (i) => +preso(fala(i).a - c.ini, 0.05, dur - 0.2).toFixed(2), g = fn({ c: c.grafico, id: c.id, t, dur, alt, ...c.rosto, esc });
  const cx = cartao ? (cartao === "esquerda" ? 390 : 1530) : cheia ? 960 : 660;
  writeFileSync(join(pasta, "compositions", c.id + ".html"), sub(c.id, `#${c.id}-cx{position:absolute;left:${cx - 480}px;width:960px;top:${540 - Math.round(alt / 2)}px;height:${alt}px}#${c.id}-es{position:absolute;inset:0;transform:scale(${e});display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px${cartao ? ";background:var(--sup2);border-radius:calc(44px*var(--r));box-shadow:0 24px 80px rgba(0,0,0,.45);padding:60px 50px" : ""}}
.rot{font:500 30px var(--fm);letter-spacing:.14em;text-transform:uppercase;color:var(--rot)}
${g.css}`, `<div id="${c.id}-cx"><div id="${c.id}-es">${g.html}</div></div>`, g.js + (CINE && dur > 1 ? `tl.fromTo("#${c.id}-es",{transformPerspective:1900,rotationY:${hosts.length % 2 ? -7 : 7},rotationX:4},{rotationY:0,rotationX:0,duration:${s3(Math.min(1.6, dur * 0.6))},ease:"power3.out"},0);tl.fromTo("#${c.id}-es",{scale:${s3(e * 0.985)}},{scale:${s3(e * 1.03)},duration:${dur},ease:"none"},0);` : "") + (c.fim < TOTAL && T ? `tl.to("#${c.id}-cx",{opacity:0,duration:.18},${s3(dur - 0.22)});` : "")));
  hosts.push(`<div id="${c.id}" data-composition-id="${c.id}" data-composition-src="compositions/${c.id}.html" data-start="${c.ini}" data-duration="${dur}" data-track-index="2" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:3"></div>`);
  for (const s of g.sons) sons.push({ t: c.ini + s.t, tipo: s.tipo });
}

// ---------- capítulos: linha no alto e nome do capítulo atual ----------
const caps = (plano.capitulos || []).map((c) => ({ ...c, ini: inicio(c.de) }));
caps.forEach((c, k) => { c.fim = caps[k + 1]?.ini ?? TOTAL; });
const linha = caps.length ? `<div id="caps">${caps.map((c, k) => `<div style="flex:${s3(c.fim - c.ini)}"><i id="cp${k}"></i></div>`).join("")}</div>${caps.map((c, k) => (c.titulo ? `<div class="cn" id="cn${k}">${esc(c.titulo)}</div>` : "")).join("")}` : "";
const jsLinha = caps.map((c, k) => `tl.fromTo("#cp${k}",{scaleX:0},{scaleX:1,duration:${s3(c.fim - c.ini)},ease:"none"},${c.ini});` + (c.titulo ? `tl.fromTo("#cn${k}",{opacity:0,x:-20},{opacity:1,x:0,duration:.3},${s3(c.ini + 0.1)});tl.to("#cn${k}",{opacity:0,duration:.15},${s3(c.fim - 0.18)});` : "")).join("");

// ---------- legenda ----------
const forte = new Set(plano.destaques || []), blocos = [], POR = cfg.legenda.palavrasPorBloco + 3;
if (cfg.legenda.mostrar !== false) for (const p of palavras) {
  if (!p.t) { if (blocos.length) blocos.at(-1).p.at(-1).b = p.b; continue; }
  const cena = cenas.findLast((c) => p.i >= c.de) ?? cenas[0], b = blocos.at(-1), u = b?.p.at(-1);
  !b || b.cena !== cena || b.p.length >= POR || /[.!?;:]$/.test(u.t) || p.a - u.b > 0.35 ? blocos.push({ cena, p: [p] }) : b.p.push(p);
}
const FORTE = { etiqueta: "background:var(--cor);color:var(--sobre);border-radius:calc(8px*var(--r));padding:0 10px", cor: "color:var(--corv)", sublinhado: "box-shadow:inset 0 -.13em 0 var(--corv)", amarelo: "color:#ffe14d", nenhum: "" }[cfg.legenda.destaque];
let hl = "", jl = "";
blocos.forEach((b, k) => {
  const a = Math.max(b.p[0].a - 0.03, b.cena.ini, 0.06), prox = blocos[k + 1] ? Math.max(blocos[k + 1].p[0].a - 0.03, blocos[k + 1].cena.ini) : TOTAL;
  hl += `<div class="b" id="b${k}" style="left:${lugar(b.cena) === "lado" ? 60 : 360}px"><span>${b.p.map((p) => (forte.has(p.i) ? `<em>${esc(p.t)}</em>` : esc(p.t))).join(" ")}</span></div>`;
  jl += `tl.set("#b${k}",{opacity:1},${s3(a)});tl.set("#b${k}",{opacity:0},${s3(Math.min(prox, b.p.at(-1).b + 0.5, b.cena.fim))});`;
});
writeFileSync(join(pasta, "compositions", "legendas.html"), sub("legendas", `.b{position:absolute;top:962px;width:1200px;text-align:center;opacity:0;white-space:nowrap;font:600 ${Math.round(cfg.legenda.tamanho * 0.62)}px/1.3 var(--ft);color:#fff}.b span{display:inline-block;padding:8px 24px;border-radius:calc(16px*var(--r));background:rgba(10,10,10,.78)}.b em{font-style:normal;${FORTE}}${cfg.visual === "pixel" ? ".b{font-family:var(--fm);font-weight:800;letter-spacing:.1em;text-transform:uppercase}.b span{border-radius:6px;background:#3a3a3a}" : ""}`, hl, jl));

const audios = montarSons(sons, cfg, pasta, TOTAL, { crescente: plano.crescente == null ? null : fala(plano.crescente).a });
writeFileSync(join(pasta, "index.html"), `<!DOCTYPE html>
<html lang="pt-BR" data-resolution="landscape">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${W}, height=${H}">
<title>${esc(plano.titulo || nome)}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
${FONTES}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${cfg.cores.fundo}}
#root{position:relative;width:100%;height:100%;overflow:hidden;${VARS}}
#fundo{position:absolute;inset:0;background:${FUNDOS[cfg.fundoDoPainel]}}
#cam{position:absolute;left:0;top:0;width:${LV}px;height:${HV}px;transform-origin:0 0;z-index:2}
#cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#caps{position:absolute;left:60px;right:60px;top:34px;height:8px;z-index:8;display:flex;gap:8px}#caps div{background:rgba(140,140,140,.45);border-radius:calc(4px*var(--r));overflow:hidden}#caps i{display:block;height:100%;background:var(--cor);transform-origin:0 50%}
.cn{position:absolute;left:60px;top:58px;z-index:8;padding:6px 20px;border-radius:calc(12px*var(--r));background:var(--sup2);color:var(--papel);font:600 28px/1.4 var(--ft);opacity:0}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
<div id="fundo"></div>
<div id="cam" data-layout-allow-overflow><video id="video" class="clip" src="assets/video.mp4" data-start="0" data-duration="${TOTAL}" data-track-index="0" data-has-audio="true" data-volume="1" playsinline></video></div>
${hosts.join("\n")}
<div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="${TOTAL}" data-track-index="7" data-track-kind="captions" data-width="${W}" data-height="${H}" style="z-index:7"></div>
${linha}
${audios.join("\n")}
${capa(plano, cfg, esc, FPS, W, H)}</div>
<script>
const tl=gsap.timeline({paused:true});
${cam.join("\n")}
${jsLinha}
window.__timelines=window.__timelines||{};
window.__timelines["main"]=tl;
</script>
</body>
</html>
`);
writeFileSync(join(pasta, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
writeFileSync(join(pasta, "meta.json"), JSON.stringify({ id: nome, name: plano.titulo || nome }, null, 2));
console.log(`Montado no estilo ${nomeEstilo}, deitado: ${cenas.length} cenas, ${blocos.length} blocos de legenda, ${audios.length} sons, ${TOTAL}s.`);
anotar(nome, "montagem", { cenas: cenas.length });
