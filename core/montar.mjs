// Uso: node core/montar.mjs <nome-do-projeto>
// Lê palavras.json (corte) + plano.json (decisões da IA) e escreve o projeto do HyperFrames.
// O plano só cita NÚMEROS DE PALAVRA, nunca segundos: mudou o corte, a animação acompanha.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import * as pecas from "../components/fixos.mjs";
import * as fundo from "../components/fundo.mjs";
import * as basicos from "../components/graficos.mjs";
import * as novos from "../components/novos.mjs";
import * as pixel from "../components/pixel.mjs";
import { abrirEstilo, montarSons } from "./estilo.mjs";
import { falhar, hyperframes, lerJson, pastaProjeto, r2, RAIZ, rodar, s3 } from "./util.mjs";

const nome = process.argv[2];
if (!nome) falhar("Informe o nome do projeto. Ex.: node core/montar.mjs meu-video");
const pasta = pastaProjeto(nome), W = 1080, H = 1920, FPS = 30;
for (const a of ["palavras.json", "plano.json"]) if (!existsSync(join(pasta, a))) falhar(`Falta o arquivo ${a} em projetos/${nome}/.`);
// Cenas feitas sob medida para este vídeo: funções iguais às de components/, em projetos/<nome>/cenas.mjs.
// O projeto pode estar em qualquer pasta do computador: "../../components/" sempre aponta para o pacote.
async function lerCenas() {
  const arq = join(pasta, "cenas.mjs"), copia = join(pasta, ".cenas.mjs");
  if (!existsSync(arq)) return {};
  writeFileSync(copia, readFileSync(arq, "utf8").replace(/(["'])(?:\.\.\/)+(components|core)\//g, (_, q, p) => q + pathToFileURL(join(RAIZ, p)).href + "/"));
  try { return await import(pathToFileURL(copia)); } finally { rmSync(copia); }
}
const proprias = await lerCenas();
const { SPRITES, sprite, ...pecasPixel } = pixel;
const { TRAS, ...deFundo } = fundo, graficos = { ...basicos, ...pecas, ...novos, ...pecasPixel, ...deFundo, ...proprias };
const corte = lerJson(join(pasta, "palavras.json")), plano = lerJson(join(pasta, "plano.json"));
const { cfg, nomeEstilo, FONTES, VARS, FUNDOS, sub, esc } = abrirEstilo(plano, pasta, W, H);
const quadro = (t) => Math.round(t * FPS) / FPS;
const TOTAL = s3(Math.floor(corte.duracao * FPS) / FPS);

// ---------- palavras e cenas ----------
if (corte.deitado) falhar("Este corte está deitado. Use: node core/montar-horizontal.mjs " + nome);
const palavras = corte.palavras.map((p) => ({ ...p, t: plano.correcoes?.[p.i] ?? p.t }));
const fala = (i) => palavras[i] ?? falhar(`O plano cita a palavra ${i}, que não existe (a última é ${palavras.length - 1}).`);
function inicioDaCena(i) {
  if (i === 0) return 0;
  const emenda = corte.trechos.map((x) => x.corte).find((c) => c > fala(i - 1).a + 0.05 && c <= fala(i).a + 0.12);
  return s3(quadro(emenda ?? fala(i).a - 0.05));
}
// Duas câmeras: sem "cenas" no plano, a troca de câmera já escolhida vira a lista de cenas.
if (!plano.cenas && corte.cameras) plano.cenas = corte.cameras.map((c, k) => ({ de: c.de, tipo: "inteira", zoom: k % 2 === 1 && c.quem !== "juntos", ...(c.quem === "juntos" ? { alturaLegenda: 905 } : {}) }));
const cenas = plano.cenas.map((c, k) => ({ ...c, id: `cena${String(k + 1).padStart(2, "0")}`, ini: inicioDaCena(c.de) }));
cenas.forEach((c, k) => {
  c.fim = cenas[k + 1]?.ini ?? TOTAL;
  if (c.fim - c.ini < 0.7) falhar(`A ${c.id} dura só ${r2(c.fim - c.ini)}s. Junte com a vizinha.`);
  if (!["rosto", "aberta", "fundo", "dividida", "grafico", "inteira", "reacao"].includes(c.tipo)) falhar(`Tipo de cena desconhecido: "${c.tipo}".`);
});

// ---------- câmera: o enquadramento sai das medidas do rosto, não de um valor fixo ----------
if (!plano.rosto && cenas.some((c) => !["inteira", "grafico"].includes(c.tipo))) falhar("Falta medir o rosto no plano (topo, queixo e centro).");
const { topo, queixo, centro } = plano.rosto ?? { topo: 620, queixo: 1290, centro: 540 }, alt = queixo - topo;
const preso = (v, a, b) => Math.min(b, Math.max(a, v));
/** "noticia" com a pessoa pequena no canto: a página fica quase toda à vista. */
const canto = (lado) => ({ s: 0.62, x: Math.round((lado === "direita" ? 725 : 355) - centro * 0.62), y: Math.round(H - H * 0.62) });
const quadroDaCena = (c) => (c.lado ? canto(c.lado) : camera(c.tipo, c.zoom ? cfg.zoom : 1));
const JANELA = 800; // no "reacao", a pessoa fica em cima e o vídeo comentado começa aqui
function camera(tipo, z = 1) {
  if (tipo === "inteira") return { s: z, x: (W - W * z) / 2, y: (H - H * z) * 0.45 }; // a gravação já vem enquadrada
  if (tipo === "reacao") return { s: 1, x: 0, y: preso(JANELA / 2 + 20 - (topo + queixo) / 2, JANELA - H, 0) };
  // gravação inteira, com espaço acima da cabeça para as peças fixas; o zoom aqui cresce para baixo e não invade esse espaço
  if (tipo === "fundo") { const s = 1 + (z - 1) * 0.6, y = preso(1420 - queixo, 0, 110); return { s, x: preso(W / 2 - centro * s, W - W * s, 0), y: y + topo - topo * s }; } // a pessoa desce um pouco: o cenário é outro
  if (tipo === "aberta") { const s = 1 + (z - 1) * 0.6; return { s, x: preso(W / 2 - centro * s, W - W * s, 0), y: topo - topo * s }; }
  if (tipo === "dividida") {
    const s = preso(640 / alt, 1, 1.5) * (cfg.animacao === "fluida" ? z : 1);
    return { s, x: preso(W / 2 - centro * s, W - W * s, 0), y: preso(1000 - topo * s, H - H * s, 860) };
  }
  // Rosto baixo no quadro: aproxima um pouco para o queixo subir e sobrar lugar para a legenda.
  const s = Math.max(preso(780 / alt, 1, 1.5), preso((H - 1400) / Math.max(1, H - queixo), 1, 1.15)) * z;
  return { s, x: preso(W / 2 - centro * s, W - W * s, 0), y: preso(820 - ((topo + queixo) / 2) * s, H - H * s, 0) };
}
const PAINEL = { rosto: -H - 230, aberta: -H - 230, fundo: -H - 230, dividida: 860 - H, grafico: cfg.visual === "pixel" ? 0 : 6, inteira: -H - 230, reacao: -H - 230 };
const PIXEL = cfg.visual === "pixel", FLUIDA = cfg.animacao === "fluida", CINE = cfg.cinema ?? FLUIDA;
const sons = [], cam = [], pan = [];
const poe = (alvo, v, t) => `tl.set("${alvo}",{x:${r2(v.x)},y:${r2(v.y)},scale:${s3(v.s)}},${s3(t)});`;
const vai = (alvo, v, t, d) => `tl.to("${alvo}",{x:${r2(v.x)},y:${r2(v.y)},scale:${s3(v.s)},duration:${d},ease:"power3.inOut"},${s3(t)});`;
function aplicarZooms(c) {
  for (const z of c.zooms || []) {
    const t = quadro(fala(z.em).a);
    if (z.ate != null) { // fecha na palavra forte e abre de novo no respiro
      const volta = Math.min(fala(z.ate).b + 0.05, c.fim - 0.5);
      cam.push(vai("#cam", camera("rosto", 1 + (cfg.zoom - 1) * (z.forca ?? 1)), Math.max(c.ini, t - 0.08), 0.28));
      if (volta > t + 0.3) cam.push(vai("#cam", camera(c.tipo, c.zoom ? cfg.zoom : 1), volta, 0.45));
      continue;
    }
    cam.push(poe("#cam", camera(c.tipo, z.forca ? 1 + (cfg.zoom - 1) * z.forca : 1), t));
  }
}
cenas.forEach((c, k) => {
  const ant = cenas[k - 1], v = quadroDaCena(c), T = cfg.transicao === "corte" ? 0 : FLUIDA ? 0.56 : 0.36;
  if (!k) { cam.push(poe("#cam", v, 0)); pan.push(`tl.set("#painel",{y:${PAINEL[c.tipo]}},0);`); }
  else if (T && ant.tipo === c.tipo && (ant.lado || c.lado) && ant.lado !== c.lado) { // muda de tamanho ou de canto andando pela página
    cam.push(vai("#cam", v, c.ini - T / 2, 0.45));
    sons.push({ t: c.ini, tipo: "passagem" });
  } else if (T && (ant.tipo === "reacao") !== (c.tipo === "reacao") && PAINEL[ant.tipo] === PAINEL[c.tipo]) { // o vídeo comentado entra e sai por baixo
    cam.push(vai("#cam", v, c.ini - T / 2, T));
    sons.push({ t: c.ini, tipo: "passagem" });
  } else if (ant.tipo === c.tipo || PAINEL[ant.tipo] === PAINEL[c.tipo]) cam.push(poe("#cam", v, c.ini)); // mesmo layout: corte seco com mudança de zoom
  else {
    const t = c.ini - T / 2, luzb = (cfg.sombra ?? 1) * (PAINEL[c.tipo] === PAINEL.rosto);
    if (!T) {
      cam.push(poe("#cam", v, c.ini));
      pan.push(`tl.set("#painel",{y:${PAINEL[c.tipo]}},${c.ini});tl.set("#luzb",{opacity:${luzb}},${c.ini});`);
      sons.push({ t: c.ini, tipo: "passagem" });
      return aplicarZooms(c);
    }
    cam.push(ant.tipo === "grafico" || c.tipo === "grafico" && PAINEL[ant.tipo] === PAINEL.rosto ? poe("#cam", v, c.tipo === "grafico" ? c.ini + T : t) : vai("#cam", v, t, T));
    pan.push(`tl.to("#painel",{y:${PAINEL[c.tipo]},duration:${T},ease:"power3.inOut"},${s3(t)});tl.to("#luzb",{opacity:${luzb},duration:${T}},${s3(t)});`);
    sons.push({ t: t + 0.04, tipo: "passagem" });
  }
  // "cinema": a câmera nunca para de todo; aproxima 3% ao longo da cena, em volta do rosto.
  if (CINE && ["rosto", "dividida", "aberta"].includes(c.tipo) && !c.zooms && !c.lado) {
    const a = k && PAINEL[ant.tipo] !== PAINEL[c.tipo] ? c.ini + T / 2 : c.ini, b = c.fim - (cenas[k + 1] && PAINEL[cenas[k + 1].tipo] !== PAINEL[c.tipo] ? T / 2 : 0), s = v.s * 1.03, cy = (topo + queixo) / 2;
    if (b - a > 0.5) cam.push(`tl.to("#cam",{x:${r2(preso(v.x - centro * (s - v.s), W - W * s, 0))},y:${r2(v.y - (c.tipo === "dividida" ? topo : cy) * (s - v.s))},scale:${s3(s)},duration:${s3(b - a - 0.01)},ease:"none"},${s3(a)});`);
  }
  aplicarZooms(c);
  if (!!c.lado !== !!ant?.lado) pan.push(`tl.set("#frente",{maskImage:"${c.lado ? "linear-gradient(90deg,transparent 1%,#000 13%,#000 87%,transparent 99%)" : "none"}"},${c.ini});tl.set("#luzb",{opacity:${c.lado ? 0 : (cfg.sombra ?? 1) * (PAINEL[c.tipo] === PAINEL.rosto)}},${c.ini});`);
  if (c.tipo === "inteira" && cenas.some((x) => x.alturaLegenda < 1000)) pan.push(`tl.set("#luzb",{opacity:${+!(c.alturaLegenda < 1000)}},${c.ini});`); // tela dividida ao meio: sem sombra em quem está embaixo
});

// ---------- estilo comum ----------
mkdirSync(join(pasta, "assets", "fonts"), { recursive: true });
mkdirSync(join(pasta, "compositions"), { recursive: true });
for (const f of readdirSync(join(pasta, "compositions"))) rmSync(join(pasta, "compositions", f));
// ---------- gráficos ----------
const ALTO = { inteira: [190, 260], rosto: [236, 170], fundo: [190, 400], aberta: [190, Math.max(170, topo - 215)], dividida: [270, 555], grafico: [260, 1000] };
const hosts = [];
// Peça fixa: vale da palavra "de" até a "ate", atravessa cenas "aberta" e some atrás do painel nas outras.
const fixos = (plano.fixos || []).map((f, k) => {
  const ini = inicioDaCena(f.de);
  let fim = f.ate == null || f.ate >= palavras.length - 1 ? TOTAL : inicioDaCena(f.ate + 1);
  if (TOTAL - fim < 1) fim = TOTAL; // não some a um instante do final
  const ruim = cenas.find((c) => c.ini < fim - 0.05 && c.fim > ini + 0.05 && (c.tipo === "rosto" || (c.tipo === "aberta" && c.grafico)));
  if (ruim && !TRAS.includes(f.tipo)) falhar(`A peça fixa "${f.tipo}" passa pela ${ruim.id}. Use cenas "aberta" sem gráfico, "dividida" ou "grafico" enquanto ela estiver na tela.`);
  if (TRAS.includes(f.tipo)) {
    const outra = cenas.find((c) => c.ini < fim - 0.05 && c.fim > ini + 0.05 && (["rosto", "aberta", "fundo"].includes(c.tipo) && (c.grafico || c.atras) || (f.tipo === "noticia" ? ["rosto", "aberta"] : ["rosto", "fundo"]).includes(c.tipo)));
    if (outra) falhar(`"${f.tipo}" fica atrás da pessoa e não combina com a ${outra.id}. Use cenas "${f.tipo === "noticia" ? "fundo" : "aberta"}" sem gráfico enquanto ela estiver na tela.`);
  }
  return { id: `fixo${k + 1}`, tipo: "aberta", ini, fim, grafico: f, fixo: true, tras: TRAS.includes(f.tipo) };
});
for (const c of [...cenas, ...fixos]) {
  if (!c.grafico) continue;
  const fn = graficos[c.grafico.tipo] ?? falhar(`Gráfico "${c.grafico.tipo}" não existe. Use: ${Object.keys(graficos).join(", ")}.`);
  const dur = s3(c.fim - c.ini);
  const t = (i) => +preso(fala(i).a - c.ini, 0.05, dur - 0.2).toFixed(2);
  const [topoCx, alt] = ALTO[c.tipo], desce = c.grafico.tipo === "noticia" ? camera("fundo").y : 0, g = fn({ c: c.grafico, id: c.id, t, dur, alt, topo: topo + desce, queixo: queixo + desce, centro, esc });
  if (g.legenda || PIXEL && c.tipo === "grafico") c.alturaLegenda ??= g.legenda || 1290; // peça de tela cheia que tem um lugar próprio para a legenda
  const [yCx, hCx] = g.area ?? [topoCx, alt];
  const saida = c.fim < TOTAL && cfg.transicao === "painel" ? `tl.to("#${c.id}-cx",{opacity:0,duration:.14,ease:"power2.in"},${s3(dur - 0.17)});` : "";
  // A peça fixa apaga enquanto o painel está por cima dela e volta quando ele sai.
  const coberta = (x) => PAINEL[x?.tipo] !== undefined && PAINEL[x.tipo] !== PAINEL.aberta;
  const pausas = !c.fixo ? "" : cenas.map((x, k) => (!coberta(x) || x.ini < c.ini || x.ini >= c.fim ? "" : (coberta(cenas[k - 1]) ? "" : `tl.set("#${c.id}-cx",{opacity:0},${s3(x.ini - c.ini + (cfg.transicao === "painel" ? 0.45 : 0))});`)
    + (x.fim < c.fim - 0.3 && !coberta(cenas[k + 1]) ? `tl.set("#${c.id}-cx",{opacity:1},${s3(x.fim - c.ini - (cfg.transicao === "painel" ? 0.05 : 0))});` : ""))).join("");
  const cheia = (alvo, x) => `#${alvo}-cx{position:absolute;inset:0}${x}`;
  const css = c.tras ? cheia(c.id, g.css) : `#${c.id}-cx{position:absolute;left:60px;width:960px;top:${yCx}px;height:${hCx}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px}
.rot{font:500 30px var(--fm);letter-spacing:.14em;text-transform:uppercase;color:var(--${c.fixo ? "rotv" : "rot"})}
${g.css}`;
  // "cinema": o gráfico chega levemente inclinado, assenta e continua se aproximando. As cenas sob medida têm a própria câmera.
  const viva = CINE && !c.tras && !proprias[c.grafico.tipo] && dur > 1 ? `tl.fromTo("#${c.id}-cx",{transformPerspective:1700,rotationY:${hosts.length % 2 ? -7 : 7},rotationX:4},{rotationY:0,rotationX:0,duration:${s3(Math.min(1.6, dur * 0.6))},ease:"power3.out"},0);tl.fromTo("#${c.id}-cx",{scale:.985},{scale:1.03,duration:${dur},ease:"none"},0);` : "";
  writeFileSync(join(pasta, "compositions", c.id + ".html"), sub(c.id, css, `<div id="${c.id}-cx">${g.html}</div>`, g.js + viva + pausas + saida));
  hosts.push(`<div id="${c.id}" data-composition-id="${c.id}" data-composition-src="compositions/${c.id}.html" data-start="${c.ini}" data-duration="${dur}" data-track-index="${c.fixo ? 5 : 2}" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:${c.tras ? 3 : c.fixo ? 4 : 6}"></div>`);
  if (g.frente) { // parte que passa na frente da pessoa
    const f = c.id + "f";
    writeFileSync(join(pasta, "compositions", f + ".html"), sub(f, cheia(f, g.frente.css), `<div id="${f}-cx">${g.frente.html}</div>`, g.frente.js + (pausas + saida).replaceAll(`#${c.id}-cx`, `#${f}-cx`)));
    hosts.push(`<div id="${f}" data-composition-id="${f}" data-composition-src="compositions/${f}.html" data-start="${c.ini}" data-duration="${dur}" data-track-index="6" data-track-kind="graphics" data-width="${W}" data-height="${H}" style="z-index:4"></div>`);
  }
  for (const s of g.sons) sons.push({ t: c.ini + s.t, tipo: s.tipo });
}

// ---------- palavra atrás da cabeça ----------
const atras = [], recortes = [], jsAtras = [];
/** Recorta a pessoa no trecho e põe o recorte na frente do que estiver atrás dela. O arquivo é reaproveitado. */
function recortar(c) {
  const dur = s3(c.fim - c.ini), arq = `recorte-${Math.round(c.ini * FPS)}-${Math.round(c.fim * FPS)}.webm`, alvo = join(pasta, "assets", arq);
  if (!existsSync(alvo)) {
    const tmp = join(pasta, "trecho.mp4");
    rodar("ffmpeg", ["-v", "error", "-y", "-ss", String(Math.max(0, c.ini - 0.001)), "-i", join(pasta, "assets", "video.mp4"), "-frames:v", String(Math.round(dur * FPS)), "-an", "-c:v", "libx264", "-crf", "15", "-g", "30", "-pix_fmt", "yuv420p", tmp]);
    hyperframes(["remove-background", tmp, "-o", alvo, "--quality", "best"], { cwd: pasta });
    rmSync(tmp);
  }
  recortes.push(`<video id="${c.id}-re" class="clip" src="assets/${arq}" data-start="${c.ini}" data-duration="${dur}" data-track-index="4" data-layout-allow-occlusion muted playsinline></video>`);
}
/** Cadeira e ombros ficam quase parados e o recorte às vezes os perde. Uma máscara fixa, tirada do próprio recorte, segura esses pedaços sobre a página. */
function segurar(c) {
  const dur = c.fim - c.ini, arq = `mascara-${Math.round(c.ini * FPS)}-${Math.round(c.fim * FPS)}.png`, alvo = join(pasta, "assets", arq), n = Math.min(61, Math.max(3, Math.floor(dur))), raio = Math.floor((n - 1) / 2);
  const L = 215, ate = Math.round(queixo - 40); // fora da área da cabeça, que se mexe
  if (!existsSync(alvo)) rodar("ffmpeg", ["-v", "error", "-y", "-c:v", "libvpx-vp9", "-i", join(pasta, "assets", arq.replace("mascara", "recorte").replace(".png", ".webm")), "-vf", `alphaextract,fps=${(n / dur).toFixed(4)},tmedian=radius=${raio}:percentile=0.6,drawbox=x=${Math.round(centro - L)}:y=0:w=${2 * L}:h=${ate}:color=black:t=fill,gblur=sigma=3,format=gray,lutyuv=y=clip((val-30)*1.25\\,0\\,255),split[a][b];[a]lutyuv=y=255[branco];[branco][b]alphamerge`, "-frames:v", "1", alvo]);
  recortes.unshift(`<div style="position:absolute;inset:0;-webkit-mask:url(assets/${arq}) 0 0/100% 100%;mask:url(assets/${arq}) 0 0/100% 100%"><video id="${c.id}-se" class="clip" src="assets/video.mp4" data-start="${c.ini}" data-duration="${s3(dur)}" data-media-start="${c.ini}" data-track-index="8" data-layout-allow-occlusion muted playsinline></video></div>`);
}
for (const c of fixos) if (c.tras) { recortar(c); if (c.grafico.tipo === "noticia") segurar(c); }
for (const c of cenas) {
  if (!c.atras) continue;
  if (c.grafico) falhar(`A cena ${c.id} tem palavra atrás da cabeça e gráfico: um tampa o outro. Escolha só um.`);
  recortar(c);
  const dur = s3(c.fim - c.ini);
  const txt = c.atras.texto, tam = Math.min(300, Math.round(1000 / (0.64 * txt.length))), t0 = c.ini + (c.atras.em ? Math.max(0, fala(c.atras.em).a - c.ini) : 0);
  const topoCabeca = camera(c.tipo, c.zoom ? cfg.zoom : 1), y = topoCabeca.y + topo * topoCabeca.s - tam * 0.64;
  atras.push(`<div id="${c.id}-at" class="clip at" data-start="${c.ini}" data-duration="${dur}" data-track-index="3" data-layout-allow-occlusion data-layout-allow-overlap style="top:${Math.round(y)}px;font-size:${tam}px"><span id="${c.id}-ap" data-layout-allow-occlusion>${esc(txt)}${c.atras.riscar != null ? `<i id="${c.id}-ar"></i>` : ""}</span></div>`);
  // "repete": a mesma palavra empilhada, uma linha acima e uma abaixo, correndo para lados opostos
  if (c.atras.repete) for (const [n, d] of [[1, -1], [2, 1]]) {
    atras.push(`<div id="${c.id}-r${n}" class="clip at" data-start="${c.ini}" data-duration="${dur}" data-track-index="3" data-layout-allow-occlusion data-layout-allow-overlap data-layout-allow-overflow style="top:${Math.round(y + d * tam * 0.9)}px;font-size:${tam}px;color:#fff"><span id="${c.id}-q${n}" data-layout-allow-occlusion data-layout-allow-overlap data-layout-allow-overflow>${esc(txt)}</span></div>`);
    jsAtras.push(`tl.fromTo("#${c.id}-q${n}",{opacity:0},{opacity:1,duration:.12},${s3(t0 + 0.12 * n)});tl.fromTo("#${c.id}-q${n}",{x:${d * 190}},{x:${d * -60},duration:${s3(Math.max(0.6, c.fim - t0 - 0.1))},ease:"power1.out"},${s3(t0)});`);
  }
  if (c.atras.em) { jsAtras.push(`tl.fromTo("#${c.id}-ap",{opacity:0,y:90},{opacity:1,y:0,duration:${FLUIDA ? 0.9 : 0.4},ease:"expo.out"},${s3(t0)});`); sons.push({ t: t0, tipo: "impacto" }); }
  if (c.atras.riscar != null) { const tr = fala(c.atras.riscar).a; jsAtras.push(`tl.fromTo("#${c.id}-ar",{scaleX:0},{scaleX:1,duration:.22,ease:"power3.out"},${s3(tr)});`); sons.push({ t: tr, tipo: "impacto" }); }
}

// ---------- vídeo comentado (reação): toca nas pausas da pessoa e congela enquanto ela fala ----------
let comentado = "", daOutra = [];
if (plano.comentado) {
  const V = plano.comentado, arq = join(pasta, V.arquivo);
  if (!existsSync(arq)) falhar(`Não achei o vídeo comentado em ${V.arquivo}.`);
  const falas = lerJson(join(pasta, V.palavras)).palavras, partes = V.tocar.map((x) => { const a = s3(quadro(fala(x.depois).b + 0.2)); return { ...x, a, b: s3(quadro(a + x.ate - x.de)) }; });
  partes.forEach((x, k) => { const livre = (palavras[x.depois + 1]?.a ?? TOTAL) - 0.05; if (x.b > livre + 0.02) falhar(`O trecho ${k + 1} do vídeo comentado passa por cima da fala: sobram ${r2(livre - x.a)}s na pausa depois da palavra ${x.depois}.`); });
  const quadroParado = (t, n) => { rodar("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", arq, "-frames:v", "1", "-q:v", "2", join(pasta, "assets", n)]); return n; };
  const pos = `top:${-Math.round(preso((V.centro ?? 900) - 560, 0, 800))}px`, blocosV = [];
  let desde = 0;
  partes.forEach((x, k) => {
    const pausa = (a, b, img, id) => b - a > 0.02 && blocosV.push(`<div id="${id}" class="clip cv" data-start="${s3(a)}" data-duration="${s3(b - a)}" data-track-index="9"><img src="assets/${img}" alt="" style="${pos}">${k || id.endsWith("f") ? `<b><svg width="92" height="92" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.4"/><rect x="14" y="4" width="5" height="16" rx="1.4"/></svg></b>` : ""}</div>`);
    pausa(desde, x.a, quadroParado(k ? partes[k - 1].ate - 0.05 : x.de, `parado-${k}.jpg`), `pv${k}`);
    blocosV.push(`<video id="vc${k}" class="clip" src="assets/${basename(V.arquivo)}" data-start="${x.a}" data-duration="${s3(x.b - x.a)}" data-media-start="${x.de}" data-track-index="9" data-has-audio="true" data-volume="1" playsinline style="${pos}"></video>`);
    if (k === partes.length - 1) pausa(x.b, TOTAL, quadroParado(x.ate - 0.05, "parado-f.jpg"), "pvf");
    desde = x.b;
    for (const p of falas) if (p.a >= x.de - 0.05 && p.b <= x.ate + 0.15) daOutra.push({ ...p, t: V.correcoes?.[p.i] ?? p.t, i: `v${p.i}`, a: s3(x.a + p.a - x.de), b: s3(x.a + p.b - x.de), quem: "outra" });
  });
  comentado = `<div id="comentado">${blocosV.join("\n")}</div>`;
  pan.push(`tl.set("#comentado",{y:${cenas[0].tipo === "reacao" ? 0 : H - JANELA + 10}},0);`);
  cenas.forEach((c, k) => { if (k && (c.tipo === "reacao") !== (cenas[k - 1].tipo === "reacao")) pan.push(`tl.to("#comentado",{y:${c.tipo === "reacao" ? 0 : H - JANELA + 10},duration:.36,ease:"power3.inOut"},${s3(c.ini - 0.18)});`); });
}

// ---------- legenda ----------
const forte = new Set(plano.destaques || []), blocos = [];
const frases = plano.frases || [], naFrase = (i) => frases.some((f) => i >= f.de && i <= f.ate);
if (cfg.legenda.mostrar !== false) for (const p of daOutra.length ? [...palavras, ...daOutra].sort((x, y) => x.a - y.a) : palavras) {
  if (naFrase(p.i) || cenas.findLast((c) => p.i >= c.de)?.semLegenda && p.quem !== "outra") continue; // semLegenda: a cena já escreve a fala
  if (!p.t) { if (blocos.length) blocos.at(-1).p.at(-1).b = p.b; continue; } // correção vazia: a palavra se juntou à anterior
  const cena = cenas.findLast((c) => (p.quem === "outra" ? p.a >= c.ini - 0.05 : p.i >= c.de)) ?? cenas[0], b = blocos.at(-1), u = b?.p.at(-1);
  const novo = !b || b.cena !== cena || p.quem !== u.quem || p.i - u.i > 1 && naFrase(p.i - 1) || b.p.length >= cfg.legenda.palavrasPorBloco || /[.,!?;:]$/.test(u.t) || p.a - u.b > 0.35 || [...b.p, p].map((x) => x.t).join(" ").length > 22;
  novo ? blocos.push({ cena, p: [p] }) : b.p.push(p);
}
// Conta também os zooms: com o rosto maior, o queixo desce.
const queixoEm = (v) => v.y + queixo * v.s;
const maisBaixo = Math.max(queixoEm(camera("rosto")), ...cenas.filter((c) => c.tipo === "rosto").flatMap((c) => [camera("rosto", c.zoom ? cfg.zoom : 1), ...(c.zooms || []).map((z) => camera("rosto", 1 + (cfg.zoom - 1) * (z.forca ?? 1)))]).map(queixoEm));
// A legenda do rosto fica sempre abaixo do queixo, sem descer até os botões do Instagram.
const LEG = { rosto: Math.round(preso(maisBaixo + 30, 1300, 1480)), aberta: Math.round(preso(queixoEm(camera("aberta", cenas.some((c) => c.tipo === "aberta" && c.zoom) ? cfg.zoom : 1)) + 30, 1300, 1480)), fundo: Math.round(preso(queixoEm(camera("fundo", cenas.some((c) => c.tipo === "fundo" && c.zoom) ? cfg.zoom : 1)) + 30, 1300, 1500)), dividida: cfg.legenda.caixa ? 860 - Math.round(cfg.legenda.tamanho * 0.65 + 12) : 890, grafico: 1330, inteira: plano.pessoas ? 1385 : 1330, reacao: JANELA + 28 };
let hl = "", jl = "";
// Mais de uma voz: cada pessoa tem a sua cor na legenda, e o nome aparece em cima.
const gente = Object.keys(plano.pessoas || {});
const corQuem = (q) => (q === "outra" ? "" : plano.comentado ? " q0" : gente.includes(q) ? ` q${gente.indexOf(q) % 2}` : "");
const nomeQuem = (q) => (gente.includes(q) ? `<div class="qn">${esc(plano.pessoas[q])}</div>` : "");
blocos.forEach((b, k) => {
  const a = Math.max(k ? b.p[0].a - 0.03 : 0.06, b.cena.ini), prox = blocos[k + 1] ? Math.max(blocos[k + 1].p[0].a - 0.03, blocos[k + 1].cena.ini) : TOTAL;
  const segue = cenas[cenas.indexOf(b.cena) + 1], troca = segue && cfg.transicao === "painel" && segue.tipo !== b.cena.tipo ? (FLUIDA ? 0.2 : 0.1) : 0; // some antes de o painel passar
  const frase = frases.find((f) => f.de > b.p.at(-1).i); // a frase grande nunca divide a tela com a legenda
  const fim = s3(Math.min(prox, frase ? fala(frase.de).a - 0.03 : TOTAL, b.p.at(-1).b + 0.45, b.cena.fim - troca));
  // Os cartões da órbita passam por baixo da legenda: um fundo escuro mantém a leitura.
  const fundo = b.cena.lado || b.cena.tipo === "aberta" && fixos.some((f) => f.grafico.tipo === "orbita" && a < f.fim && fim > f.ini);
  hl += `<div class="b${b.cena.tipo === "grafico" ? " g" : ""}${corQuem(b.p[0].quem)}" id="b${k}" style="top:${b.cena.alturaLegenda ?? (b.cena.lado ? Math.round(canto().y + topo * 0.62 - 150) : LEG[b.cena.tipo])}px">${nomeQuem(b.p[0].quem)}${cfg.legenda.caixa ? '<div class="cxl">' : ""}${fundo ? '<div style="display:inline-block;padding:4px 26px;border-radius:calc(18px*var(--r));background:rgba(10,10,10,.86)">' : ""}${b.p.map((p) => `<span class="w${forte.has(p.i) ? " f" : ""}" id="w${p.i}">${esc(PIXEL ? p.t.replace(/[.,;:]+$/, "") : p.t)}</span>`).join(" ")}${fundo ? "</div>" : ""}${cfg.legenda.caixa ? "</div>" : ""}</div>\n`;
  jl += `tl.set("#b${k}",{opacity:1},${s3(a)});`;
  // Com caixa, a palavra que ainda vai ser dita já aparece apagada: a caixa nunca fica vazia.
  if (!PIXEL) for (const p of b.p) jl += `tl.fromTo("#w${p.i}",{opacity:${cfg.legenda.caixa ? 0.3 : 0},y:${cfg.legenda.caixa ? 0 : 14}${forte.has(p.i) && cfg.animacao !== "seca" && !cfg.legenda.caixa ? ",scale:.8" : ""}},{opacity:1,y:0${forte.has(p.i) ? ",scale:1" : ""},duration:${cfg.animacao === "seca" ? 0.01 : FLUIDA ? 0.3 : 0.13},ease:"${FLUIDA ? "expo" : "power3"}.out"},${s3(Math.max(a, p.a - 0.03))});`;
  jl += `tl.set("#b${k}",{opacity:0},${fim});\n`;
});
// ---------- frases encaixadas: a palavra forte ocupa a largura e o resto se monta em volta ----------
let cssFrase = "";
frases.forEach((f, k) => {
  const cena = cenas.findLast((c) => f.de >= c.de) ?? cenas[0], ws = palavras.slice(f.de, f.ate + 1).filter((p) => p.t);
  const ini = Math.max(fala(f.de).a - 0.03, cena.ini), seg = palavras[f.ate + 1], fim = s3(Math.min(seg ? seg.a - 0.03 : TOTAL, fala(f.ate).b + 0.6, cena.fim));
  const limpo = (p) => p.t.replace(/[.,!?;:"“”]+$|^["“]/g, "");
  const linha = (l) => (l.length ? `<div class="f1">${l.map((p) => `<span class="w" id="w${p.i}">${esc(limpo(p))}</span>`).join(" ")}</div>` : "");
  const F = fala(f.forte), txt = limpo(F), tam = Math.min(250, Math.round(960 / (0.66 * txt.length)));
  const cx = f.lugar === "baixo" ? `top:${LEG[cena.tipo] - 10}px;justify-content:flex-start` : `top:190px;height:${topo - 215}px;justify-content:flex-end`;
  if (f.lugar !== "baixo" && cena.tipo !== "aberta") falhar(`A frase da palavra ${f.de} fica acima da cabeça: a cena precisa ser "aberta".`);
  hl += `<div class="fr" id="f${k}" style="${cx}">${linha(ws.filter((p) => p.i < f.forte))}<div class="f2" id="w${F.i}" style="font-size:${tam}px">${esc(txt)}</div>${linha(ws.filter((p) => p.i > f.forte))}</div>\n`;
  jl += `tl.set("#f${k}",{opacity:1},${s3(ini)});` + ws.map((p) => p.i === f.forte
    ? `tl.fromTo("#w${p.i}",{opacity:0,scale:${cfg.animacao === "seca" ? 1 : 0.7}},{opacity:1,scale:1,duration:${cfg.animacao === "seca" ? 0.01 : 0.26},ease:"back.out(1.6)"},${s3(Math.max(ini, p.a - 0.03))});`
    : `tl.fromTo("#w${p.i}",{opacity:0,y:18},{opacity:1,y:0,duration:.15,ease:"power3.out"},${s3(Math.max(ini, p.a - 0.03))});`).join("") + `tl.set("#f${k}",{opacity:0},${fim});\n`;
  if (f.som !== false) sons.push({ t: F.a, tipo: "pop" });
  cssFrase = `.fr{position:absolute;left:50px;width:980px;display:flex;flex-direction:column;align-items:center;gap:4px;opacity:0;text-align:center;color:#fff;text-shadow:0 3px 18px rgba(0,0,0,.6)}.f1{font:700 74px/1.12 var(--ft);letter-spacing:-.02em;max-width:980px}.f2{font-family:var(--fd);font-weight:800;line-height:.98;letter-spacing:-.03em;text-transform:uppercase;white-space:nowrap;color:var(--corv);opacity:0}`;
});
// Fontes largas não cabem no tamanho pedido: a página mede e diminui só o que passou da tela.
const caber = (sel, largura, sobe) => `const caber=()=>document.querySelectorAll("${sel}").forEach(e=>{const w=e.firstElementChild&&${sobe ? "e.firstElementChild.offsetWidth" : "e.scrollWidth"},f=parseFloat(getComputedStyle(e).fontSize);if(w>${largura}+1){const n=Math.floor(f*${largura}/w);e.style.fontSize=n+"px";${sobe ? 'e.style.top=parseFloat(e.style.top)+(f-n)*.64+"px";' : ""}}});caber();document.fonts.ready.then(caber);`;
const DESTAQUE = {
  etiqueta: ".f{background:var(--cor);color:var(--sobre);text-shadow:none;padding:0 18px;border-radius:calc(12px*var(--r))}",
  cor: ".f{color:var(--cor)}",
  sublinhado: ".f{box-shadow:inset 0 -.13em 0 var(--cor)}",
  amarelo: `.b,.b.g{color:#fff;${cfg.legenda.caixa ? "" : "-webkit-text-stroke:9px #0b0b0b;paint-order:stroke fill;"}}.f{color:#ffe14d}`,
  nenhum: "",
};
writeFileSync(join(pasta, "compositions", "legendas.html"), sub("legendas",
  `.b{position:absolute;left:60px;width:960px;text-align:center;white-space:nowrap;opacity:0;color:#fff;font:700 ${cfg.legenda.tamanho}px/1.3 var(--ft);letter-spacing:-.015em;text-shadow:0 2px 4px rgba(0,0,0,.65),0 6px 26px rgba(0,0,0,.6);${cfg.legenda.caixaAlta ? "text-transform:uppercase" : ""}}
${cfg.legenda.caixa ? ".cxl{display:inline-block;padding:12px 28px;border-radius:calc(16px*var(--r));background:rgba(20,20,20,.94);box-shadow:inset 0 0 0 2px rgba(255,255,255,.09),0 14px 40px rgba(0,0,0,.4);text-shadow:none}.b.g{color:#fff}" : ""}
.w{display:inline-block;opacity:0}.g{color:var(--papel);text-shadow:none}${cfg.legenda.caixa ? ".b.g{color:#fff}" : ""}${DESTAQUE[cfg.legenda.destaque]}${PIXEL ? ".w{opacity:1}.b,.b.g{font-family:var(--fm);font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#fff}.cxl{padding:9px 24px;border-radius:6px;background:#3a3a3a;box-shadow:none}" : ""}${gente.length || plano.comentado ? ".q0{color:var(--corv)}.q0 .f{background:none;padding:0;color:#fff;box-shadow:none}.q1{color:#fff}.qn{width:max-content;margin:0 auto 6px;padding:5px 22px;border-radius:calc(12px*var(--r));font:700 30px/1.3 var(--ft);letter-spacing:0;text-transform:none;text-shadow:none;background:#fff;color:#0b0b0b}.q0 .qn{background:var(--cor);color:var(--sobre)}" : ""}${cssFrase}`, hl, jl + caber(".b", 960, false)));

const audios = montarSons(sons, cfg, pasta, TOTAL);
// ---------- página principal ----------
const barra = cfg.barraDeProgresso ? `<div id="barra">${cenas.map((c, k) => `<div style="flex:${s3(c.fim - c.ini)}"><i id="p${k}"></i></div>`).join("")}</div>` : "";
const jsBarra = cfg.barraDeProgresso ? cenas.map((c, k) => `tl.fromTo("#p${k}",{scaleX:0},{scaleX:1,duration:${s3(c.fim - c.ini)},ease:"none"},${c.ini});`).join("") : "";
const video = `<video id="video" class="clip" src="assets/video.mp4" data-start="0" data-duration="${TOTAL}" data-track-index="0" data-has-audio="true" data-volume="1" playsinline></video>`;
writeFileSync(join(pasta, "index.html"), `<!DOCTYPE html>
<html lang="pt-BR" data-resolution="portrait">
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
.cam{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
.cam video{position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:cover}
/* a sombra de cima fica atrás do recorte; a de baixo, na frente, para o rosto ter a mesma luz em todas as cenas */
#luz{position:absolute;inset:0;opacity:${cfg.sombra ?? 1};z-index:2;background:linear-gradient(rgba(11,11,11,.72),rgba(11,11,11,.28) 24%,transparent 40%)}
#luzb{position:absolute;left:0;right:0;top:1110px;height:810px;z-index:4;background:linear-gradient(transparent,rgba(11,11,11,.6) 43%,rgba(11,11,11,.82))}
#luzd{opacity:${cfg.sombra ?? 1};position:absolute;left:0;right:0;top:100%;margin-top:4px;height:210px;background:linear-gradient(rgba(11,11,11,.78),rgba(11,11,11,.5) 55%,transparent)}
.at{position:absolute;left:0;width:${W}px;z-index:3;text-align:center;white-space:nowrap;font-family:var(--fd);font-weight:800;line-height:1;letter-spacing:-.03em;color:var(--cor)}
.at span{position:relative;display:inline-block}.at i{position:absolute;left:-2%;right:-2%;top:50%;height:.13em;border-radius:.07em;background:#fff;transform-origin:0 50%}
#frente{z-index:4}
#painel{position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:5;${PIXEL ? "" : `border-bottom:4px solid var(--cor);box-shadow:0 -8px 0 ${cfg.cores.fundo};`}background:${FUNDOS[cfg.fundoDoPainel]}}
#barra{position:absolute;left:60px;right:60px;top:150px;height:8px;z-index:8;display:flex;gap:8px}
${plano.comentado ? `#comentado{position:absolute;left:0;top:${JANELA}px;width:${W}px;height:${H - JANELA}px;z-index:4;overflow:hidden;border-top:6px solid var(--cor);background:#000}#comentado video,#comentado img{position:absolute;left:0;width:${W}px;height:${H}px;object-fit:cover}.cv{position:absolute;inset:0}.cv img{filter:brightness(.55)}.cv b{position:absolute;left:50%;top:330px;width:180px;height:180px;margin-left:-90px;border-radius:50%;background:rgba(10,10,10,.6);color:#fff;display:flex;align-items:center;justify-content:center}` : ""}#barra div{background:rgba(140,140,140,.42);border-radius:calc(4px*var(--r));overflow:hidden}#barra i{display:block;height:100%;background:var(--cor);transform-origin:0 50%}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
<div class="cam" id="cam" style="z-index:1">${video}</div>
<div id="luz"></div>
${atras.join("\n")}
<div class="cam" id="frente">${recortes.join("\n")}</div>
<div id="luzb" style="opacity:${(cfg.sombra ?? 1) * (PAINEL[cenas[0].tipo] === PAINEL.rosto)}"></div>
<div id="painel"><div id="luzd"></div></div>
${comentado}${hosts.join("\n")}
<div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="${TOTAL}" data-track-index="7" data-track-kind="captions" data-width="${W}" data-height="${H}" style="z-index:7"></div>
${barra}
${audios.join("\n")}
</div>
<script>
const tl=gsap.timeline({paused:true});
${cam.join("\n").replaceAll('"#cam"', '["#cam","#frente"]')}
${pan.join("\n")}
${jsAtras.join("\n")}
${jsBarra}
${atras.length ? caber(".at", 1000, true) : ""}
window.__timelines=window.__timelines||{};
window.__timelines["main"]=tl;
</script>
</body>
</html>
`);
writeFileSync(join(pasta, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2));
writeFileSync(join(pasta, "meta.json"), JSON.stringify({ id: nome, name: plano.titulo || nome }, null, 2));
console.log(`Montado no estilo ${nomeEstilo}: ${cenas.length} cenas, ${blocos.length} blocos de legenda, ${audios.length - (cfg.musica ? 1 : 0)} efeitos, ${TOTAL}s.`);
for (const c of cenas) console.log(`  ${c.id} ${c.ini.toFixed(2)}-${c.fim.toFixed(2)} ${c.tipo}${c.grafico ? " + " + c.grafico.tipo : ""}${c.atras ? " + atrás: " + c.atras.texto : ""}`);
