// Uso: node core/cortar.mjs <video> <nome-do-projeto> [--pausa 0.28] [--remover 12.3-14.1,20-22] [--modelo small]
//      [--vocabulario "nomes, marcas e termos que aparecem na fala"]
//      [--trecho 12-48]  só este pedaço do bruto (vídeo longo)      [--inteiro]  não tira as pausas (reação)
//      [--centro 0.5]    onde a pessoa está na largura, para pôr em pé um vídeo deitado      [--deitado]  sai em 1920x1080
//      [--moldura]       vídeo deitado com o rosto grande: a imagem fica menor, no meio, sobre um fundo desfocado dela mesma
// Aceita também só o áudio de uma narração.
// 1) tira as pausas e os trechos marcados; 2) transcreve o vídeo JÁ cortado.
// A ordem importa: transcrito com pausas, o Whisper espalha o tempo das palavras por cima do silêncio.
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { acharArquivo, falhar, gravarJson, pastaProjeto, r2, rodar } from "./util.mjs";
import { transcrever } from "./transcrever.mjs";

const [pedido, nome, ...resto] = process.argv.slice(2);
if (!pedido || !nome) falhar("Informe o vídeo e o nome do projeto. Ex.: node core/cortar.mjs entrada/meu-video.mp4 meu-video");
const video = acharArquivo(pedido) ?? falhar(`Não achei o vídeo "${pedido}". Ele está na pasta que você abriu?`);
const op = (chave, padrao) => { const i = resto.indexOf("--" + chave); return i < 0 ? padrao : resto[i + 1]; };
const PAUSA = Number(op("pausa", 0.28)), FOLGA = 0.08, MINIMO = 0.35;
const REMOVER = op("remover", "").split(",").filter(Boolean).map((t) => t.split("-").map(Number));

const DEITADO = resto.includes("--deitado"), [LARG, ALT] = DEITADO ? [1920, 1080] : [1080, 1920], CENTRO = Number(op("centro", 0.5));

const pasta = pastaProjeto(nome);
mkdirSync(join(pasta, "assets"), { recursive: true });

const duracao = Number(rodar("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]).stdout);
const temImagem = rodar("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_type", "-of", "csv=p=0", video]).stdout.includes("video");
if (op("trecho")) { const [a, b] = op("trecho").split("-").map(Number); if (!(b > a)) falhar("O trecho precisa ser assim: --trecho 12-48"); REMOVER.push([-1, a], [b, duracao + 1]); }
// O limite de silêncio acompanha o volume da gravação: serve para microfone alto ou baixo.
const medir = rodar("ffmpeg", ["-hide_banner", "-i", video, "-vn", "-af", "ebur128", "-f", "null", "-"]).stderr;
const volume = Number([...medir.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1]);
const limite = r2(volume - 13);
const log = rodar("ffmpeg", ["-hide_banner", "-i", video, "-vn", "-af", `silencedetect=noise=${limite}dB:d=${PAUSA}`, "-f", "null", "-"]).stderr;
const silencios = [];
if (!resto.includes("--inteiro")) for (const [, tipo, t] of log.matchAll(/silence_(start|end): (-?[\d.]+)/g))
  tipo === "start" ? silencios.push([Math.max(0, +t), duracao]) : (silencios.at(-1)[1] = +t);

let trechos = [], cursor = 0;
for (const [a, b] of [...silencios, [duracao, duracao]]) {
  if (a - cursor >= MINIMO) trechos.push([Math.max(0, cursor - FOLGA), Math.min(duracao, a + FOLGA)]);
  cursor = b;
}
for (const [ra, rb] of REMOVER)
  trechos = trechos.flatMap(([a, b]) => (rb <= a || ra >= b ? [[a, b]] : [[a, ra], [rb, b]].filter(([x, y]) => y - x >= 0.15)));
if (!trechos.length) falhar("Não encontrei fala neste vídeo. Confira se ele tem áudio.");

const partes = trechos.map(([a, b], i) =>
  `[${temImagem ? 0 : 1}:v]trim=${a.toFixed(3)}:${b.toFixed(3)},setpts=PTS-STARTPTS[v${i}];` +
  `[0:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st=${(b - a - 0.012).toFixed(3)}:d=0.012[a${i}];`).join("");
const juntar = trechos.map((_, i) => `[v${i}][a${i}]`).join("") + `concat=n=${trechos.length}:v=1:a=1[vc][ac];`;
const recorte = `:${CENTRO === 0.5 ? "(iw-ow)/2" : `min(max(iw*${CENTRO}-ow/2\\,0)\\,iw-ow)`}:(ih-oh)/2`;
const quadro = resto.includes("--moldura") ? `[vc]fps=30,split[f0][m0];[f0]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,gblur=sigma=14,eq=brightness=-0.12,scale=1080:1920[f1];[m0]scale=1080:1240:force_original_aspect_ratio=increase,crop=1080:1240${recorte}[m1];[f1][m1]overlay=0:440,setsar=1[v];[ac]aformat=channel_layouts=stereo,highpass=f=70,loudnorm=I=-15:TP=-1.5:LRA=11[a]`
  : `[vc]fps=30,scale=${LARG}:${ALT}:force_original_aspect_ratio=increase,crop=${LARG}:${ALT}${recorte},setsar=1[v];[ac]aformat=channel_layouts=stereo,highpass=f=70,loudnorm=I=-15:TP=-1.5:LRA=11[a]`;
const cortado = join(pasta, "assets", "video.mp4");
rodar("ffmpeg", ["-v", "error", "-y", "-i", video, ...(temImagem ? [] : ["-f", "lavfi", "-i", `color=c=0x0b0b0b:s=${LARG}x${ALT}:r=30:d=${duracao}`]), "-filter_complex", partes + juntar + quadro, "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", cortado]);

let t = 0;
const mapa = trechos.map(([a, b]) => { const m = { bruto: [r2(a), r2(b)], corte: r2(t) }; t += b - a; return m; });
const final = Number(rodar("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", cortado]).stdout);

const palavras = transcrever(cortado, pasta, op("modelo", "small"), op("vocabulario", ""));
gravarJson(join(pasta, "palavras.json"), { bruto: resolve(video), duracaoBruto: r2(duracao), duracao: r2(final), trechos: mapa,
  ...(DEITADO ? { deitado: true } : {}), palavras });
console.log(`Corte pronto: ${r2(duracao)}s -> ${r2(final)}s, ${trechos.length} trechos, silêncio abaixo de ${limite} dB.`);
console.log(palavras.map((p, i) => `${i}:${p.t}@${p.a.toFixed(2)}`).join(" "));
