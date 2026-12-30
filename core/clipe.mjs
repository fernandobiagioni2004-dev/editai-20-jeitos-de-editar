// Uso: node core/clipe.mjs <arquivo | link direto de um vídeo> <nome-do-projeto> [--de 3] [--ate 8] [--nome praia] [--origem "Pexels, de Fulana"] [--licenca "Pexels License"]
// Traz um clipe de apoio (ou imagem) para o projeto: corta, tira o som, ajusta o tamanho e anota de onde veio em origens.json. Regras em docs/clipes.md.
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { medirVideo } from "./midia.mjs";
import { acharArquivo, falhar, gravarJson, lerJson, pastaProjeto, r2, rodar } from "./util.mjs";

const args = process.argv.slice(2), op = (k) => { const i = args.indexOf("--" + k); return i < 0 ? undefined : args[i + 1]; }, [pedido, nome] = args;
if (!pedido || !nome || nome.startsWith("--")) falhar("Diga o clipe e o projeto. Ex.: node core/clipe.mjs entrada/praia.mp4 meu-video --de 3 --ate 8");
const pasta = pastaProjeto(nome); if (!existsSync(pasta)) falhar(`O projeto "${nome}" não existe. Corte a gravação primeiro.`);
const link = /^https:\/\//.test(pedido); if (link && !op("origem")) falhar("Clipe da internet precisa da origem: --origem \"banco e autor\" e --licenca. Sem isso, não use.");
let de = link ? join(pasta, "clipe-baixado") : acharArquivo(pedido) ?? falhar(`Não achei "${pedido}".`);
if (link) { const r = await fetch(pedido), tipo = r.headers.get("content-type") || ""; if (!r.ok || !/^(video|image)\//.test(tipo)) falhar(`O link não é um vídeo nem uma imagem (${r.status}, ${tipo}). Use o link direto do arquivo.`); writeFileSync(de, Buffer.from(await r.arrayBuffer())); }
mkdirSync(join(pasta, "assets"), { recursive: true });
const m = medirVideo(de); if (!m.imagem) { if (link) rmSync(de); falhar("Esse arquivo não tem imagem."); }
const parada = /\.(png|jpe?g|webp)$/i.test(pedido) || (link && m.duracao < 0.1), id = (op("nome") ?? basename(pedido.split("?")[0], extname(pedido.split("?")[0]))).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "clipe";
const corte = existsSync(join(pasta, "palavras.json")) ? lerJson(join(pasta, "palavras.json")) : {}, lado = corte.tamanho ? Math.min(...corte.tamanho) : 1080, i = Number(op("de") ?? 0), f = Number(op("ate") ?? m.duracao);
let arq = `clipe-${id}${parada ? extname(pedido.split("?")[0]) || ".jpg" : ".mp4"}`;
if (parada) copyFileSync(de, join(pasta, "assets", arq));
else {
  if (!(f > i) || i >= m.duracao) falhar(`O clipe tem ${r2(m.duracao)} s. Confira --de e --ate.`);
  // o lado menor nunca passa do que a gravação tem
  rodar("ffmpeg", ["-v", "error", "-y", "-ss", String(i), "-i", de, "-t", String(Math.min(f, m.duracao) - i), "-an", "-vf", `fps=${corte.fps || 30},scale='if(gt(iw,ih),-2,min(iw,${lado}))':'if(gt(iw,ih),min(ih,${lado}),-2)':flags=lanczos,setsar=1`, "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p", "-g", String(corte.fps || 30), "-movflags", "+faststart", join(pasta, "assets", arq)]);
}
if (link) rmSync(de);
const O = join(pasta, "origens.json"), lista = existsSync(O) ? lerJson(O) : [], d = parada ? 0 : medirVideo(join(pasta, "assets", arq)).duracao;
gravarJson(O, [...lista.filter((x) => x.arquivo !== arq), { arquivo: arq, origem: op("origem") ?? "Arquivo da pessoa", ...(link && { link: pedido }), ...(op("licenca") && { licenca: op("licenca") }), quando: new Date().toISOString() }]);
console.log(parada ? `Imagem pronta: "foto": "assets/${arq}" (altura ÷ largura: ${r2(m.h / m.w)}).` : `Clipe pronto: ${r2(d)} s, ${m.w > m.h ? "deitado" : "em pé"}. Na cena: "tipo": "apoio", "video": "assets/${arq}".`);
