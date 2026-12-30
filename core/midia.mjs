// Medidas e comandos de FFmpeg usados por mais de uma etapa.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { falhar, r2, rodar } from "./util.mjs";

/** Tamanho (já girado), quadros por segundo, duração e o que o arquivo tem. */
export function medirVideo(arq) {
  const d = JSON.parse(rodar("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,avg_frame_rate,r_frame_rate,color_transfer,duration:stream_side_data=rotation:stream_disposition=attached_pic:format=duration", "-of", "json", arq]).stdout);
  const v = d.streams?.find((s) => s.codec_type === "video" && !s.disposition?.attached_pic), som = d.streams?.some((s) => s.codec_type === "audio");
  const conta = (t) => { const [a, b] = String(t || "").split("/").map(Number); return a && b ? a / b : 0; };
  const girado = Math.abs(v?.side_data_list?.find((s) => s.rotation)?.rotation || 0) % 180 === 90;
  const media = conta(v?.avg_frame_rate), base = conta(v?.r_frame_rate);
  return { duracao: Number(d.format?.duration) || 0, imagem: !!v, som, w: girado ? v?.height : v?.width, h: girado ? v?.width : v?.height, fps: media > 5 && media <= 240 ? media : base || 30, hdr: ["smpte2084", "arib-std-b67"].includes(v?.color_transfer), duracaoImagem: Number(v?.duration) || 0 };
}

/** Volume integrado (LUFS) e pico verdadeiro (dBTP). */
export function medirSom(arq, antes = "") {
  const t = rodar("ffmpeg", ["-hide_banner", "-nostats", "-i", arq, "-vn", "-af", antes + "ebur128=peak=true:framelog=quiet", "-f", "null", "-"]).stderr;
  const ler = (re, padrao) => { const m = [...t.matchAll(re)].at(-1)?.[1]; return m === undefined || m === "-inf" ? padrao : Number(m); };
  return { lufs: ler(/I:\s+(-?[\d.]+|-inf) LUFS/g, -70), pico: ler(/Peak:\s+(-?[\d.]+|-inf) dBFS/g, -99) };
}

const versao = () => { const t = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" }).stdout || "", m = /ffmpeg version n?(\d+)\./.exec(t); return m ? +m[1] : 99; };
/** Roda o FFmpeg com o filtro em um arquivo: o comando do Windows só aceita uns 32 mil caracteres. "args" recebe os argumentos do filtro no lugar de FILTRO. */
export function ffmpegComFiltro(filtro, args, { aoFalhar } = {}) {
  const pasta = mkdtempSync(join(tmpdir(), "editai-")), arq = join(pasta, "filtro.txt");
  writeFileSync(arq, filtro);
  try {
    const i = args.indexOf("FILTRO");
    return rodar("ffmpeg", [...args.slice(0, i), versao() >= 7 ? "-/filter_complex" : "-filter_complex_script", arq, ...args.slice(i + 1)], { aoFalhar: () => { rmSync(pasta, { recursive: true, force: true }); aoFalhar?.(); } });
  } finally { rmSync(pasta, { recursive: true, force: true }); }
}

/** Soma em árvore: o FFmpeg recusa mais de 100 partes somadas em fila (um vídeo com mais de 100 pausas). */
export const soma = (l) => (l.length < 2 ? l[0] ?? "0" : `(${soma(l.slice(0, l.length >> 1))}+${soma(l.slice(l.length >> 1))})`);

/** Expressão do FFmpeg que liga os pontos [[tempo, valor], ...] em linha reta. Em árvore, para não aninhar demais. */
export function linhaDoTempo(pontos, v = "t") {
  const f = (n) => +n.toFixed(4);
  if (pontos.length === 1) return String(f(pontos[0][1]));
  const trecho = ([t0, a], [t1, b]) => (Math.abs(b - a) < 1e-4 || t1 <= t0 ? String(f(a)) : `(${f(a)}+(${f((b - a) / (t1 - t0))})*(${v}-${f(t0)}))`);
  const arvore = (i, j) => { if (j - i === 1) return trecho(pontos[i], pontos[j]); const m = (i + j) >> 1; return `if(lt(${v},${f(pontos[m][0])}),${arvore(i, m)},${arvore(m, j)})`; };
  return `if(lt(${v},${f(pontos[0][0])}),${f(pontos[0][1])},if(gte(${v},${f(pontos.at(-1)[0])}),${f(pontos.at(-1)[1])},${arvore(0, pontos.length - 1)}))`;
}

/** Silêncios [início, fim] mais longos que "minimo", com o limite de volume dado em dB. */
export function silencios(arq, limite, minimo, duracao, antes = "") {
  const log = rodar("ffmpeg", ["-hide_banner", "-nostats", "-i", arq, "-vn", "-af", `${antes}silencedetect=noise=${limite}dB:d=${minimo}`, "-f", "null", "-"]).stderr, l = [];
  for (const [, tipo, t] of log.matchAll(/silence_(start|end): (-?[\d.]+)/g)) tipo === "start" ? l.push([Math.max(0, +t), duracao]) : l.length && (l.at(-1)[1] = +t);
  return l;
}

/** Som do arquivo em mono, como números. */
export function lerSom(arq, taxa = 8000) {
  const b = rodar("ffmpeg", ["-v", "error", "-i", arq, "-vn", "-ar", String(taxa), "-ac", "1", "-f", "s16le", "-"], { encoding: "buffer" }).stdout;
  if (!b?.length) falhar(`O arquivo "${arq}" não tem som.`);
  return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1)));
}
export const segundos = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;
export { r2 };
