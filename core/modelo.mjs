// Monta um vídeo no desenho exato do modelo do formato (os 20 vídeos da página do EditAI).
// Uso: node core/modelo.mjs <projeto>   (lê projetos/<projeto>/plano.json)
import { lerRosto } from "./cena.mjs";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { semQuique } from "../components/base.mjs";
import { cinema } from "../components/modelos/cine.mjs";
import { bocas, cenario, CSS, CSS_CLARO, CSS_DESTAQUE, CSS_PIXEL, JS, JS_FLUIDA, pal, papel, pessoa, unidades } from "../components/modelos/kit.mjs";
import { abrirEstilo, montarSons } from "./estilo.mjs";
import { falhar, gravarJson, hyperframes, lerJson, pastaProjeto, r2, RAIZ, rodar, s3 } from "./util.mjs";

const nome = process.argv[2] || falhar("Diga o nome do projeto: node core/modelo.mjs <projeto>");
const pasta = pastaProjeto(nome), plano = lerJson(join(pasta, "plano.json")), num = plano.formato.slice(0, 2);
const arqModelo = join(RAIZ, "components", "modelos", num + ".mjs");
if (!existsSync(arqModelo)) falhar(`O formato ${plano.formato} não tem modelo.`);
const modelo = (await import(arqModelo.startsWith("/") ? arqModelo : "file:///" + arqModelo.replaceAll("\\", "/"))).default;
const deitado = !!modelo.deitado, [W, H] = deitado ? [1280, 720] : [720, 1280];
const { cfg, nomeEstilo, FONTES, VARS, FUNDOS, esc } = abrirEstilo(plano, pasta, W * 1.5, H * 1.5);

// ---------- tempos: número = palavra falada; "3.4s" = segundo ----------
const temFala = existsSync(join(pasta, "palavras.json"));
const palavras = temFala ? lerJson(join(pasta, "palavras.json")) : null, lista = palavras?.palavras || [];
const ini = (p) => p.a;
const seg = (x, onde) => {
  if (Array.isArray(x)) return x.map((y) => seg(y, onde));
  if (typeof x === "string" && /^[\d.]+s$/.test(x)) return parseFloat(x);
  if (Number.isInteger(x) && lista[x]) return s3(ini(lista[x]));
  falhar(`O tempo "${x}" (${onde}) não existe. Use o número de uma palavra da transcrição ou segundos, como "3.4s".`);
};
const D = plano.duracao || palavras?.duracao || falhar("Falta a duração do vídeo.");
const m = Object.fromEntries(Object.entries(plano.momentos || {}).map(([k, v]) => [k, seg(v, k)]));
for (const k of modelo.momentos || []) if (m[k] === undefined) falhar(`Falta o momento "${k}" no plano. Este modelo precisa de: ${modelo.momentos.join(", ")}.`);

// ---------- legenda ----------
let cursor = 0;
const blocos = (plano.legendas || []).map((b, i, todos) => {
  const un = unidades(b.texto); let t;
  if (b.t) { t = [...b.t]; while (t.length < un.length) t.push(s3(t.at(-1) + .13)); }
  else {
    if (b.palavra !== undefined) cursor = b.palavra;
    t = un.map((u) => { const p = lista[cursor] || falhar(`A legenda "${b.texto}" passa do fim da fala.`); cursor += u.x.split(/\s+/).length; return ini(p); });
  }
  return { ...b, un, t };
});
blocos.forEach((b, i) => { b.fim ??= Math.min(blocos[i + 1]?.t[0] ?? D - .62, b.t.at(-1) + 1.4); });
const fala = (quem) => blocos.filter((b) => (b.quem || "ele") === quem && !b.mudo).flatMap((b) => b.t.map((t, i) => ({ t, fim: Math.min(b.t[i + 1] ?? 1e9, b.fim, t + .5) })));

// ---------- pessoa: personagem do EditAI ou a gravação recortada ----------
let video = null;
if (plano.pessoa === "gravacao") {
  const arq = join(pasta, "assets", "recorte.webm");
  const rosto = lerRosto(pasta, plano) ?? falhar('Não achei o rosto na gravação. Rode node core/rosto.mjs ' + nome + ' ou diga onde ele está: "rosto": {"topo": 500, "queixo": 900, "centro": 540}.'), { topo, queixo, centro } = rosto;
  if (!existsSync(arq)) hyperframes(["remove-background", join(pasta, "assets", "video.mp4"), "-o", arq, "--quality", "best"], { cwd: pasta });
  const [w, h] = rodar("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", join(pasta, "assets", "video.mp4")]).stdout.trim().split(",").map(Number), k = plano.rosto ? 1 : 1080 / Math.min(w, h); // a medida automática vem na escala 1080
  video = { arq: "assets/recorte.webm", w: w * k, h: h * k, topo, queixo, centro, dur: D, faixa: 20 };
}
const vivos = [];
const P = (id, o = {}) => { vivos.push([id, o]); return pessoa(id, { W, H, ...o }, video); };

const cena = (id, o) => (cfg.visual === "pixel" ? papel(id, FUNDOS.papel, deitado, num) : cenario(id, o));
const r = modelo({ d: plano.dados || {}, m, D, W, H, P, esc, cenario: cena, blocos, fala, cfg, real: !!video });
// fundo claro: a letra é escura e some na roupa ou no cabelo, então a legenda vai em uma placa
const CLARO = [1, 3, 5].reduce((s, i, k) => s + parseInt(cfg.cores.fundo.slice(i, i + 2), 16) * [.3, .59, .11][k], 0) > 150;
const FLUIDA = cfg.animacao === "fluida", CINE = cfg.cinema ?? FLUIDA;
const cine = CINE ? cinema(num, { m, d: plano.dados || {}, D, W, H, real: !!video, macio: FLUIDA }) : null;
if (cfg.legenda.mostrar === false) r.semLegenda = true;
const L = { y: 1050, x: 0, w: W, tam: 55, ...modelo.legenda, ...r.legenda };
// roupa clara apaga a legenda: com gravação, uma sombra suave entra entre a pessoa e o texto
const sombra = video && !CLARO && blocos.length && !r.semLegenda ? `<div class="abs" style="left:0;top:${L.y - 170}px;width:${W}px;height:${H - L.y + 170}px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--tinta) 62%,transparent) 110px,color-mix(in srgb,var(--tinta) 78%,transparent) 190px,color-mix(in srgb,var(--tinta) 86%,transparent))"></div>` : "";
const PIXEL = cfg.visual === "pixel", DESTAQUE = cfg.legenda.destaque, TAM = plano.preferencias?.legenda?.tamanho, CAIXA = PIXEL || cfg.legenda.caixaAlta;
/** Tamanho da letra da legenda b: o do modelo, menor quando a frase não caberia (maiúsculas, letra larga ou tamanho grande pedido). */
const tamDe = (b, o) => { const n = b.un.map((u) => u.x + (u.r || "")).join(" ").length, x = PIXEL ? 38 : o.tam * (TAM ? Math.min(1.2, Math.max(.84, TAM / 66)) : 1); return PIXEL || CAIXA || TAM ? r2(Math.min(x, (o.w - (CLARO ? 90 : 50)) / (n * (PIXEL ? .69 : CAIXA ? .66 : .53)))) : o.tam; };
const legHtml = (r.semLegenda ? [] : blocos).map((b, i) => { const o = { ...L, ...b.lugar }; return `<div class="leg" id="l${i}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px;margin-top:${r2(-tamDe(b, o) * .575)}px;font-size:${tamDe(b, o)}px;${o.alinha ? `text-align:${o.alinha};` : ""}${b.cor ? `color:var(--${b.cor})` : ""}">${CLARO ? '<span class="pil">' : ""}${b.un.map((u, k) => `<span class="un" id="l${i}u${k}">${pal(u, esc)}</span>`).join("")}${CLARO ? "</span>" : ""}</div>`; }).join("\n");
const legJs = (r.semLegenda ? [] : blocos).map((b, i) => `tl.set("#l${i}",{opacity:1},${s3(b.t[0])});` + b.t.map((t, k) => PIXEL ? (k ? "" : `tl.set("#l${i} .un",{opacity:1},${s3(b.t[0])});`) : FLUIDA ? `tl.fromTo("#l${i}u${k}",{opacity:0,y:${b.un[k].k === "e" ? 6 : 24},scale:${b.un[k].k === "e" ? .86 : 1},filter:"blur(8px)"},{opacity:1,y:0,scale:1,filter:"blur(0px)",duration:.34,ease:"expo.out"},${s3(Math.max(.01, t - .06))});` : `tl.fromTo("#l${i}u${k}",{opacity:0,y:${b.un[k].k === "e" ? 0 : 9},scale:${b.un[k].k === "e" ? .9 : 1}},{opacity:1,y:0,scale:1,duration:.13,ease:"power2.out"},${s3(Math.max(.01, t - .04))});`).join("") + `tl.to("#l${i}",{opacity:0,duration:.05,ease:"none"},${s3(b.fim - .05)});`).join("\n");
const vivoJs = video ? "" : vivos.map(([id, o], k) => `vivo("#${id}",${D},${o.fase ?? 0}${o.quem === "ela" ? ",[590,1060]" : ""});` + (o.muda ? "" : `boca("#${id}",${JSON.stringify(bocas(fala(o.quem || "ele")))});`)).join("\n");

const lm = deitado ? "left:1066px;top:628px;width:134px" : "left:541px;top:1155px;width:126px";
const marca = plano.marca === false ? "" : `<div id="marca" style="${lm}">${plano.marca && plano.marca !== "editai" ? `<b style="float:right">${esc(plano.marca)}</b>` : readFileSync(join(RAIZ, "assets", "marca-editai.svg"), "utf8").replaceAll("#ff6a00", "var(--cor)")}</div>`;
const fundo = cena("fundo", { deitado, ...modelo.cenario, ...r.cenario });
mkdirSync(join(pasta, "assets"), { recursive: true });
const audios = [...(temFala && existsSync(join(pasta, "assets", "video.mp4")) && plano.somDaFala !== false ? [`<video id="voz" class="clip" src="assets/video.mp4" data-start="0" data-duration="${D}" data-track-index="0" data-has-audio="true" playsinline style="position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01"></video>`] : []), ...(plano.mudo ? [] : montarSons((r.sons || []).map(([t, tipo]) => ({ t, tipo, vol: tipo === "impacto" ? .45 : 1 })), cfg, pasta, D))];
const virada = plano.virada !== false;
writeFileSync(join(pasta, "index.html"), `<!DOCTYPE html>
<html lang="pt-BR" data-resolution="${deitado ? "landscape" : "portrait"}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${W * 1.5}, height=${H * 1.5}">
<title>${esc(plano.titulo || nome)}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
${FONTES}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W * 1.5}px;height:${H * 1.5}px;overflow:hidden;background:${cfg.cores.fundo}}
#root{position:relative;width:100%;height:100%;overflow:hidden;${VARS}}
${CSS}#palco{width:${W}px;height:${H}px}
${r.css || ""}${CLARO ? CSS_CLARO : ""}${CAIXA ? ".leg{text-transform:uppercase}" : ""}${CSS_DESTAQUE[DESTAQUE] || ""}${PIXEL ? CSS_PIXEL : ""}${cine?.css || ""}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W * 1.5}" data-height="${H * 1.5}">
${audios.join("\n")}
<div id="palco" data-layout-allow-overflow data-layout-allow-overlap>
${CINE ? `<div id="prof">${fundo}</div>` : fundo}
<div id="cena">
${CINE ? '<div id="treme"><div id="lente">' : ""}
${r.fundoDentro ? cena("fundo2", { deitado, ...modelo.cenario, ...r.cenario }) : ""}
${r.html}
${CINE ? cine.html + '</div></div><div id="fora"></div>' : ""}
${sombra}
${legHtml}
${r.frente || ""}
</div>
${virada ? '<div id="lin"><i></i><b></b><svg width="36" height="46" viewBox="0 0 36 46"><path d="M4 2H32Q35 2 35 5V26L18 44L1 26V5Q1 2 4 2Z" fill="var(--cor)"/><path d="M18 14V24" stroke="var(--sobre)" stroke-width="5" stroke-linecap="round"/></svg></div>' : ""}
${marca}
</div>
</div>
<script>
const tl=gsap.timeline({paused:true});
${FLUIDA ? JS_FLUIDA : JS}
${vivoJs}
${cine?.antes || ""}
${semQuique(r.js)}
${cine?.js || ""}
${legJs}
${virada ? `tl.fromTo("#lin",{x:${W - 2},opacity:.75},{opacity:0,duration:.16,ease:"none"},0);tl.set("#lin",{opacity:1},${s3(D - .485)});tl.fromTo("#lin",{x:0},{x:${W},duration:.48,ease:"none",immediateRender:false},${s3(D - .485)});tl.fromTo("#cena",{clipPath:"inset(0px 0px 0px 0px)"},{clipPath:"inset(0px 0px 0px ${W}px)",duration:.48,ease:"none"},${s3(D - .485)});` : ""}
window.__timelines=window.__timelines||{};
window.__timelines["main"]=tl;
</script>
</body>
</html>
`);
gravarJson(join(pasta, "hyperframes.json"), { $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } });
gravarJson(join(pasta, "meta.json"), { id: nome, name: plano.titulo || nome });
console.log(`Montado no modelo ${plano.formato}, estilo ${nomeEstilo}: ${blocos.length} legendas, ${D}s.`);
