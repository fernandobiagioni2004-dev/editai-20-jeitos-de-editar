// O estilo e os sons, iguais para o vídeo em pé (montar.mjs) e deitado (montar-horizontal.mjs).
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { animacoes, semQuique, usarAnimacao } from "../components/base.mjs";
import { PESO, prepararEfeito, volumeDo } from "./efeitos.mjs";
import { lerGosto } from "./gosto.mjs";
import { medirSom, medirVideo, segundos } from "./midia.mjs";
import { acharArquivo, acharEstilo, acharFonte, falhar, lerJson, listarEstilos, r2, RAIZ, rodar, s3 } from "./util.mjs";

export function abrirEstilo(plano, pasta, W, H) {
  const formato = lerJson(join(RAIZ, "formats", plano.formato, "config.json"));
  // A de baixo vence: formato (padrão) < estilo (a cara da marca) < gosto (o que a pessoa pediu para repetir sempre) < preferencias (só este vídeo).
  const nomeEstilo = plano.estilo || "editai", arqEstilo = acharEstilo(nomeEstilo);
  if (!arqEstilo) falhar(`O estilo "${nomeEstilo}" não existe. Prontos: ${listarEstilos().map((e) => e.id).join(", ")}.`);
  const cfg = [lerJson(arqEstilo), lerGosto(plano.formato, nomeEstilo), plano.preferencias || {}].reduce((a, b) => ({ ...a, ...b, cores: { ...a.cores, ...b.cores }, fontes: { ...a.fontes, ...b.fontes }, legenda: { ...a.legenda, ...b.legenda } }), formato);
  const opcao = (chave, valor, validas) => validas.includes(valor) || falhar(`No estilo, "${chave}" não pode ser "${valor}". Use: ${validas.join(", ")}.`);
  opcao("animacao", cfg.animacao, animacoes);
  opcao("transicao", cfg.transicao, ["painel", "corte"]);
  opcao("fundoDoPainel", cfg.fundoDoPainel, ["brilho", "liso", "grade", "papel"]);
  opcao("legenda.destaque", cfg.legenda.destaque, ["etiqueta", "cor", "sublinhado", "amarelo", "nenhum"]);
  opcao("visual", cfg.visual ?? "normal", ["normal", "pixel"]);
  for (const [k, v] of Object.entries(cfg.cores)) if (!/^#[0-9a-f]{6}$/i.test(v)) falhar(`A cor "${k}" precisa ter o formato #rrggbb. Veio "${v}".`);
  usarAnimacao(cfg.animacao);
  const luz = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const SOBRE = contraste("#0b0b0b", cfg.cores.principal) >= contraste("#ffffff", cfg.cores.principal) ? "#0b0b0b" : "#ffffff";
  if (contraste(cfg.cores.texto, cfg.cores.superficie) < 4.5 || contraste(cfg.cores.texto, cfg.cores.fundo) < 4.5) falhar("O texto quase não aparece sobre o fundo deste estilo. Escolha um texto mais claro ou um fundo mais escuro (ou o contrário).");
  if (contraste(cfg.cores.principal, cfg.cores.superficie) < 3) console.warn("[EditAI] Aviso: a cor principal aparece pouco sobre os cartões deste estilo.");
  const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  mkdirSync(join(pasta, "assets", "fonts"), { recursive: true });
  const PIXEL = "PressStart2P.woff2";
  const ehArquivo = (f) => /\.(woff2?|ttf|otf)$/i.test(f);
  for (const f of new Set([...Object.values(cfg.fontes).filter(ehArquivo), ...(cfg.visual === "pixel" ? [PIXEL] : [])])) {
    const de = acharFonte(f) || falhar(`Falta a fonte ${f} em assets/fonts/.`);
    copyFileSync(de, join(pasta, "assets", "fonts", f));
  }
  const face = (n, f) => (ehArquivo(f) ? `@font-face{font-family:"${n}";src:url("assets/fonts/${f}");font-weight:300 900}` : "");
  const familia = (n, f, reserva) => `"${ehArquivo(f) ? n : f}",${reserva}`;
  const FONTES = face("EdTitulo", cfg.fontes.titulo) + face("EdTexto", cfg.fontes.texto) + face("EdMono", cfg.fontes.tecnica) + (cfg.visual === "pixel" ? face("EdPixel", PIXEL) : "");
  // Cor da marca solta em cima da gravação: se for escura demais para aparecer, vira branco.
  const solta = (cor) => (contraste(cor, "#0b0b0b") >= 6 ? cor : "#ffffff");
  const VARS = `--corv:${solta(cfg.cores.principal)};--rotv:${solta(cfg.cores.secundaria)};--cor:${cfg.cores.principal};--cor2:${cfg.cores.secundaria};--papel:${cfg.cores.texto};--tinta:${cfg.cores.fundo};--sup2:${cfg.cores.superficie};--txt2:color-mix(in srgb,var(--papel) 74%,var(--tinta));--linha:color-mix(in srgb,var(--papel) 16%,transparent);--fd:${familia("EdTitulo", cfg.fontes.titulo, "sans-serif")};--ft:${familia("EdTexto", cfg.fontes.texto, "sans-serif")};--fm:${familia("EdMono", cfg.fontes.tecnica, "monospace")};--sobre:${SOBRE};--rot:${contraste(cfg.cores.secundaria, cfg.cores.fundo) >= 4.5 ? "var(--cor2)" : "var(--txt2)"};--r:${cfg.cantos}`;
  const sub = (id, css, html, js) => `<template>
<style>
${FONTES}
#root{position:absolute;inset:0;${VARS}}
#root *{box-sizing:border-box}
${css}
</style>
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
${html}
</div>
<script>
const tl=gsap.timeline({paused:true});
${semQuique(js)}
window.__timelines=window.__timelines||{};
window.__timelines["${id}"]=tl;
</script>
</template>
`;

  const FUNDOS = {
    liso: cfg.cores.fundo,
    brilho: `radial-gradient(90% 46% at 50% 100%,color-mix(in srgb,${cfg.cores.principal} 13%,transparent),transparent 70%),${cfg.cores.fundo}`,
    papel: `linear-gradient(color-mix(in srgb,${cfg.cores.texto} 5%,transparent) 1.5px,transparent 1.5px) 0 0/40px 40px,linear-gradient(90deg,color-mix(in srgb,${cfg.cores.texto} 5%,transparent) 1.5px,transparent 1.5px) 0 0/40px 40px,${cfg.cores.fundo}`,
    grade: `linear-gradient(color-mix(in srgb,${cfg.cores.texto} 7%,transparent) 2px,transparent 2px) 0 0/60px 60px,linear-gradient(90deg,color-mix(in srgb,${cfg.cores.texto} 7%,transparent) 2px,transparent 2px) 0 0/60px 60px,${cfg.cores.fundo}`,
  };
  return { cfg, nomeEstilo, FONTES, VARS, FUNDOS, sub, esc };
}

const VOLUME_DA_MUSICA = -15.3; // o das trilhas do pacote: "volumeMusica" passa a significar o mesmo em qualquer música
/** Música no volume de referência e na duração do vídeo. Devolve o nome do arquivo em assets/. */
function prepararMusica(pedida, pasta, TOTAL) {
  const de = acharArquivo(pedida) ?? falhar(`Não achei a música "${pedida}".`), m = medirVideo(de), ajuste = r2(VOLUME_DA_MUSICA - medirSom(de).lufs), curta = m.duracao < TOTAL - 0.05;
  if (!m.som) falhar(`O arquivo "${pedida}" não tem som.`);
  if (Math.abs(ajuste) < 0.5 && !curta) { copyFileSync(de, join(pasta, "assets", basename(de))); return basename(de); }
  const nome = `musica-${createHash("md5").update(de + statSync(de).mtimeMs + TOTAL).digest("hex").slice(0, 8)}.m4a`, alvo = join(pasta, "assets", nome);
  if (curta) console.warn(`[EditAI] Aviso: a música tem ${segundos(m.duracao)} e o vídeo, ${segundos(TOTAL)}. Ela recomeça do início; se a emenda incomodar, escolha uma mais longa.`);
  if (!existsSync(alvo)) rodar("ffmpeg", ["-v", "error", "-y", ...(curta ? ["-stream_loop", "-1"] : []), "-i", de, "-vn", "-t", String(TOTAL), "-af", `aresample=48000,volume=${ajuste}dB,alimiter=limit=0.89:level=false`, "-ac", "2", "-c:a", "aac", "-b:a", "192k", alvo]);
  return nome;
}

export function montarSons(sons, cfg, pasta, TOTAL, { crescente = null } = {}) {
  // ---------- efeitos sonoros: no máximo um a cada 0,8 s ----------
  const usados = [], pixel = cfg.visual === "pixel";
  if (cfg.efeitosSonoros > 0) {
    // o som crescente termina na palavra pedida, no fim do gancho
    if (crescente) { const d = Math.min(2.4, crescente); usados.push({ t: crescente - d, tipo: "crescente", d, pula: 2.4 - d }); }
    for (const s of sons.filter((x) => !cfg.soPrincipais || PESO[x.tipo] > 1).sort((a, b) => PESO[b.tipo] - PESO[a.tipo] || a.t - b.t)) if (usados.every((u) => u.tipo === "crescente" || Math.abs(u.t - s.t) >= 0.8)) usados.push(s);
  }
  usados.sort((a, b) => a.t - b.t);
  const voz = join(pasta, "assets", "video.mp4"), picoDaVoz = usados.length && existsSync(voz) ? Math.max(-12, medirSom(voz).pico) : -1.5, vezes = {};
  const audios = usados.map((s, k) => {
    const e = prepararEfeito(s.tipo, (vezes[s.tipo] = (vezes[s.tipo] ?? -1) + 1), pixel, pasta);
    if (!e) return "";
    return `<audio id="som${k}" class="clip" src="assets/sfx/${e.nome}" data-start="${s3(Math.max(0, s.t))}" data-duration="${s3(Math.min(s.d ?? e.dur, TOTAL - s.t))}"${s.pula ? ` data-media-start="${s3(s.pula)}"` : ""} data-track-index="${s.tipo === "crescente" ? 13 : 10 + (k % 3)}" data-volume="${volumeDo(s.tipo, picoDaVoz, (s.vol ?? 1) * cfg.efeitosSonoros * 2)}"></audio>`;
  });
  if (cfg.musica) audios.push(`<audio id="musica" class="clip" src="assets/${prepararMusica(cfg.musica, pasta, TOTAL)}" data-start="0" data-duration="${TOTAL}" data-track-index="14" data-volume="${cfg.volumeMusica}" data-fade-out="1.2"></audio>`);
  return audios;
}
