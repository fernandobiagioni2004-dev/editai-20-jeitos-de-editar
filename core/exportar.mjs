// Uso: node core/exportar.mjs <nome-do-projeto> [--lado 2160|1080|720] [--fps 60|30|24] [--faixas] [--rapido]
// Grava o vídeo pronto em saida/<nome>.mp4, acerta o volume final sem mexer na imagem e confere o arquivo. Junto saem a legenda (.srt), os capítulos e a capa.
// Sem --lado e --fps, vale o que foi pedido no corte. --faixas salva voz, efeitos e música separados em saida/<nome>-faixas/. --rapido grava com menos qualidade, só para teste.
import { existsSync, mkdirSync, readFileSync, rmSync, statfsSync } from "node:fs";
import { basename, join } from "node:path";
import { anotar, relatorio } from "./andamento.mjs";
import { ALVO, conferirVideo, mostrar } from "./conferir-video.mjs";
import { gravarLegenda } from "./legenda-arquivo.mjs";
import { ffmpegComFiltro, medirSom } from "./midia.mjs";
import { falhar, hyperframes, lerJson, pastaProjeto, r2, rodar, TRABALHO, trocar } from "./util.mjs";

const args = process.argv.slice(2), nome = args[0], op = (k) => { const i = args.indexOf("--" + k); return i < 0 ? undefined : Number(args[i + 1]); };
if (!nome) falhar("Diga o nome do projeto: node core/exportar.mjs meu-video");
const pasta = pastaProjeto(nome), html = existsSync(join(pasta, "index.html")) ? readFileSync(join(pasta, "index.html"), "utf8") : falhar(`O projeto "${nome}" ainda não foi montado.`);
const corte = existsSync(join(pasta, "palavras.json")) ? lerJson(join(pasta, "palavras.json")) : {}, plano = lerJson(join(pasta, "plano.json")), lado = op("lado") ?? corte.exportacao?.lado ?? 1080, fps = op("fps") ?? corte.exportacao?.fps ?? 30;
if (![720, 1080, 2160].includes(lado) || ![24, 25, 30, 50, 60].includes(fps)) falhar("Use --lado 720, 1080 ou 2160 e --fps 24, 30 ou 60.");
if (corte.tamanho && lado === 2160 && corte.exportacao?.lado < 2160) console.warn("[EditAI] Aviso: o corte foi feito para Full HD. Para a gravação também sair em 4K, corte de novo com --lado 2160.");
const saida = join(TRABALHO, "saida"), cru = join(pasta, "exportado.mp4"), deitado = html.includes('data-resolution="landscape"');
mkdirSync(saida, { recursive: true });
const livre = statfsSync(saida), gb = (livre.bavail * livre.bsize) / 1e9; if (gb < 3) falhar(`Só há ${gb.toFixed(1)} GB livres no disco. Libere pelo menos 3 GB antes de exportar.`);

console.log(`Exportando em ${lado === 2160 ? "4K" : lado === 1080 ? "Full HD" : "HD"}, ${fps} quadros por segundo...`);
hyperframes(["render", "-q", args.includes("--rapido") ? "draft" : "high", "--sdr", "--fps", String(fps), ...(lado === 2160 ? ["--resolution", deitado ? "landscape-4k" : "portrait-4k"] : []), "-o", cru], { cwd: pasta });
if (!existsSync(cru)) falhar("A gravação terminou, mas o arquivo não apareceu. Tente de novo.");
if (lado === 720) { const m = join(pasta, "exportado-720.mp4"); rodar("ffmpeg", ["-v", "error", "-y", "-i", cru, "-vf", `scale=${deitado ? "1280:720" : "720:1280"}:flags=lanczos`, "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", m]); trocar(m, cru); }

// ---------- volume final: mede, ajusta e mede de novo; a imagem é só copiada ----------
if (!plano.mudo) {
  let s = medirSom(cru);
  if (s.lufs < -50) console.warn("[EditAI] Aviso: o vídeo saiu sem som.");
  else {
    const antes = s.lufs; let ganho = ALVO.lufs - s.lufs, pronto = join(pasta, "exportado-som.mp4");
    for (let i = 0; i < 4; i++) {
      rodar("ffmpeg", ["-v", "error", "-y", "-i", cru, "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af", `volume=${r2(ganho)}dB,aresample=192000,alimiter=limit=${(10 ** ((ALVO.pico - 0.4 - i * 0.2) / 20)).toFixed(4)}:attack=4:release=60:level=false,aresample=48000`, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", pronto]);
      s = medirSom(pronto); if (Math.abs(s.lufs - ALVO.lufs) <= 0.3 && s.pico <= ALVO.pico) break;
      ganho += ALVO.lufs - s.lufs;
    }
    trocar(pronto, cru); console.log(`Volume acertado: de ${antes} para ${s.lufs} LUFS, ponto mais alto em ${s.pico} dBTP.`);
  }
}
let alvo = join(saida, nome + ".mp4");
try { trocar(cru, alvo); } catch (e) { if (!["EPERM", "EBUSY", "EACCES"].includes(e.code)) throw e; alvo = join(saida, `${nome}-novo.mp4`); trocar(cru, alvo); console.warn(`[EditAI] Aviso: o vídeo anterior está aberto em outro programa. Salvei este como ${nome}-novo.mp4.`); }
const feitos = [`saida/${basename(alvo)}`, ...gravarLegenda(nome)];
if (plano.capa) { rodar("ffmpeg", ["-v", "error", "-y", "-i", alvo, "-frames:v", "1", "-q:v", "2", join(saida, nome + "-capa.jpg")]); feitos.push(`saida/${nome}-capa.jpg`); }

// ---------- faixas separadas ----------
if (args.includes("--faixas")) {
  const dir = join(saida, nome + "-faixas"), TOTAL = Number(/data-composition-id="main"[^>]*data-duration="([\d.]+)"/.exec(html)[1]); mkdirSync(dir, { recursive: true });
  const l = [...html.matchAll(/<(audio|video) ([^>]+)>/g)].map(([, tag, a]) => { const v = (k) => new RegExp(`${k}="([^"]*)"`).exec(a)?.[1]; return { id: v(" ?id"), tag, src: v("src"), t: +v("data-start"), d: +v("data-duration"), de: +(v("data-media-start") || 0), vol: +(v("data-volume") ?? 1), some: +(v("data-fade-out") || 0), mudo: tag === "video" && (/\bmuted\b/.test(a) || v("data-has-audio") !== "true") }; }).filter((x) => !x.mudo && x.src);
  for (const [arq, quais] of [["voz", (x) => x.tag === "video"], ["efeitos", (x) => x.tag === "audio" && x.id !== "musica"], ["musica", (x) => x.id === "musica"]]) {
    const f = l.filter(quais); if (!f.length) continue;
    ffmpegComFiltro(f.map((x, i) => `[${i}:a]atrim=${x.de}:${x.de + x.d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=${x.vol}${x.some ? `,afade=t=out:st=${x.d - x.some}:d=${x.some}` : ""},adelay=${Math.round(x.t * 1000)}:all=1[f${i}]`).join(";") + `;${f.map((_, i) => `[f${i}]`).join("")}amix=inputs=${f.length}:normalize=0:duration=longest,apad,atrim=0:${TOTAL}[a]`, ["-v", "error", "-y", ...f.flatMap((x) => ["-i", join(pasta, x.src)]), "FILTRO", "-map", "[a]", "-c:a", "pcm_s16le", join(dir, arq + ".wav")]);
  }
  feitos.push(`saida/${nome}-faixas/`);
}
const r = conferirVideo(nome, alvo, { lado, fps });
anotar(nome, "exportado", { arquivo: alvo, lado, fps, conferido: r.ok }); relatorio(nome);
console.log("\n" + mostrar(r) + "\n\nArquivos: " + feitos.join(", "));
if (!r.ok) { console.log("REPROVADO: corrija e exporte de novo."); process.exit(1); }
console.log("APROVADO na conferência automática. Falta olhar a folha das trocas de cena.");
