// Uso: node core/cortar.mjs <video> <nome-do-projeto> [--pausa 0.28] [--remover 12.3-14.1,20-22] [--modelo small]
//      [--vocabulario "nomes, marcas e termos que aparecem na fala"]
//      [--voz <áudio do microfone>]  troca o som da câmera, sincronizado sozinho; áudio de outra gravação é recusado
//      [--lado 2160] [--fps 60]      o que vai ser exportado: a gravação é guardada nessa qualidade, se tiver
//      [--remover-palavras 40-52,71]  tira palavras pelo número da transcrição atual e repete as opções do corte anterior
//      [--trecho 12-48]  só este pedaço do bruto (vídeo longo)      [--inteiro]  não tira as pausas (reação)
//      [--reaproveitar <projeto>]  usa a transcrição já feita do mesmo vídeo, em vez de transcrever de novo
//      [--centro 0.5]    prende o recorte de um vídeo deitado que vira em pé. Sem isso, ele segue o rosto sozinho      [--deitado]  sai em 1920x1080
//      [--moldura]       vídeo deitado com o rosto grande: a imagem fica menor, no meio, sobre um fundo desfocado dela mesma
//      [--sem-limpeza]   não tira o ruído de fundo      [--seco]  não adianta o som nas emendas
// Aceita também só o áudio de uma narração.
// 1) tira as pausas e os trechos marcados; 2) transcreve o vídeo JÁ cortado.
// A ordem importa: transcrito com pausas, o Whisper espalha o tempo das palavras por cima do silêncio.
import { existsSync, mkdirSync, realpathSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { anotar } from "./andamento.mjs";
import { enquadrar } from "./enquadrar.mjs";
import { lerGosto } from "./gosto.mjs";
import { ffmpegComFiltro, lerSom, medirSom, medirVideo, silencios, soma } from "./midia.mjs";
import { remapear } from "./remapear.mjs";
import { sincronizar } from "./sincronizar.mjs";
import { medirRosto } from "./rosto.mjs";
import { transcrever } from "./transcrever.mjs";
import { acharArquivo, falhar, gravarJson, lerJson, pastaProjeto, r2, rodar, s3, trocar } from "./util.mjs";

const [pedido, nome, ...resto] = process.argv.slice(2);
if (!pedido || !nome) falhar("Informe o vídeo e o nome do projeto. Ex.: node core/cortar.mjs entrada/meu-video.mp4 meu-video");
const SEM_VALOR = ["inteiro", "deitado", "moldura", "sem-limpeza", "seco"], pasta = pastaProjeto(nome), ARQ = join(pasta, "palavras.json"), antigo = existsSync(ARQ) ? lerJson(ARQ) : null;
let O = {};
for (let i = 0; i < resto.length; i++) { const k = resto[i].replace(/^--/, ""); if (!resto[i].startsWith("--")) falhar(`Não entendi "${resto[i]}".`); O[k] = SEM_VALOR.includes(k) ? true : resto[++i] ?? falhar(`Falta o valor de --${k}.`); }
const video = acharArquivo(pedido) ?? falhar(`Não achei o vídeo "${pedido}". Ele está na pasta que você abriu?`);
if (O["remover-palavras"]) {
  if (!antigo) falhar("Para tirar palavras pelo número, o vídeo precisa já ter sido cortado uma vez.");
  if (resolve(video) !== antigo.bruto) falhar(`Este projeto foi cortado de outro arquivo: ${antigo.bruto}`);
  const bruto = (t) => { const x = antigo.trechos.findLast((y) => y.corte <= t + 0.01) ?? antigo.trechos[0]; return Math.min(x.bruto[1], x.bruto[0] + t - x.corte); }, P = antigo.palavras;
  const novos = O["remover-palavras"].split(",").map((r) => {
    const [a, b = a] = r.split("-").map(Number); if (!P[a] || !P[b] || b < a) falhar(`Não existe o trecho de palavras "${r}". A última é ${P.length - 1}.`);
    // corta no meio do espaço entre as palavras, sem comer a vizinha
    const i = a ? Math.max(P[a - 1].b, Math.min(P[a].a, (P[a - 1].b + P[a].a) / 2)) : 0, f = P[b + 1] ? Math.min(P[b + 1].a - 0.03, Math.max(P[b].b, (P[b].b + P[b + 1].a) / 2)) : antigo.duracao;
    return `${s3(bruto(i + 0.001))}-${s3(P[b + 1] ? bruto(f) : antigo.trechos.at(-1).bruto[1])}`;
  });
  O = { ...antigo.opcoes, ...O, remover: [O.remover ?? antigo.opcoes?.remover, ...novos].filter(Boolean).join(",") };
  delete O["remover-palavras"];
}
const gosto = lerGosto(), PAUSA = Number(O.pausa ?? gosto.pausa ?? 0.28), FOLGA = 0.08, MINIMO = 0.35, ADIANTA = O.seco ? 0 : 0.05;
const REMOVER = (O.remover || "").split(",").filter(Boolean).map((t) => { const [a, b] = t.split("-").map(Number); if (!(b > a)) falhar(`O trecho a remover precisa ser assim: 12.3-14.1. Veio "${t}".`); return [a, b]; });

mkdirSync(join(pasta, "assets"), { recursive: true });
const M = medirVideo(video), duracao = M.duracao, avisos = [], avisar = (t) => { avisos.push(t); console.warn("[EditAI] Aviso: " + t); };
if (!M.som && !O.voz) falhar("Esta gravação não tem som. Se você gravou a voz em outro aparelho, use --voz com esse arquivo.");
if (M.hdr) avisar("a gravação está em HDR e as cores podem sair lavadas. No iPhone, desligue em Ajustes > Câmera > Gravar Vídeo > Vídeo HDR.");
if (O.trecho) { const [a, b] = O.trecho.split("-").map(Number); if (!(b > a)) falhar("O trecho precisa ser assim: --trecho 12-48"); REMOVER.push([-1, a], [b, duracao + 1]); }

// ---------- qualidade: a menor entre o que a gravação tem e o que vai ser exportado ----------
const DEITADO = !!O.deitado, PEDIDO = Number(O.lado ?? 1080), FPS_PEDIDO = Number(O.fps ?? 30);
if (![720, 1080, 1440, 2160].includes(PEDIDO) || ![24, 25, 30, 50, 60].includes(FPS_PEDIDO)) falhar("Use --lado 1080 ou 2160 e --fps 24, 30 ou 60.");
const util = M.imagem ? Math.round(DEITADO ? Math.min(M.h, M.w * 9 / 16) : Math.min(M.w, M.h * 9 / 16)) : 1080, par = (n) => Math.round(n / 2) * 2;
const LADO = Math.max(1080, Math.min(util, PEDIDO)), [LARG, ALT] = DEITADO ? [par(LADO * 16 / 9), par(LADO)] : [par(LADO), par(LADO * 16 / 9)];
const FPS = M.imagem && M.fps < FPS_PEDIDO * 0.9 ? [24, 25, 30, 50, 60].reduce((a, b) => (Math.abs(b - M.fps) < Math.abs(a - M.fps) ? b : a)) : FPS_PEDIDO;
if (M.imagem && PEDIDO > 1080 && util < PEDIDO * 0.95) avisar(`a gravação tem ${util} pontos no lado menor${M.w > M.h !== DEITADO ? " depois do recorte" : ""}. Em ${PEDIDO === 2160 ? "4K" : PEDIDO}, só as letras e os gráficos ficam mais nítidos.`);
if (M.imagem && FPS < FPS_PEDIDO) avisar(`a gravação tem ${r2(M.fps)} quadros por segundo. Em ${FPS_PEDIDO}, só as animações ficam mais fluidas.`);

// ---------- voz: a do microfone, se houver ----------
let som = video, sincronia = null, limparDepois = null;
if (O.voz) {
  const voz = acharArquivo(O.voz) ?? falhar(`Não achei o áudio "${O.voz}".`);
  if (!M.som) falhar("Sem o som da câmera não dá para sincronizar o microfone. Grave o vídeo com o som ligado, mesmo que ruim.");
  const x = sincronizar(video, voz);
  if (!x.certo) falhar(`O áudio "${O.voz}" não parece ser desta gravação (semelhança ${x.semelhanca.toFixed(2)}). Confira se é o arquivo certo. Não segui para não deixar a voz fora do tempo.`);
  sincronia = { arquivo: resolve(voz), segundos: s3(x.inicio), semelhanca: r2(x.semelhanca), ritmo: +x.ritmo.toFixed(6) };
  if (x.junto[0] > 1 || x.junto[1] < duracao - 1) avisar(`o microfone só cobre de ${x.junto[0].toFixed(1)} a ${x.junto[1].toFixed(1)} s do vídeo. O resto fica sem voz e sai no corte.`);
  som = limparDepois = join(pasta, "voz-do-microfone.wav");
  rodar("ffmpeg", ["-v", "error", "-y", "-i", voz, "-vn", "-af", `aresample=48000,${x.inicio < 0 ? `atrim=start=${(-x.inicio).toFixed(4)},asetpts=PTS-STARTPTS,` : ""}asetrate=${(48000 * x.ritmo).toFixed(3)},aresample=48000${x.inicio > 0 ? `,adelay=${Math.round(x.inicio * 48000)}S:all=1` : ""},apad`, "-t", String(duracao), som]);
  console.log(`Microfone sincronizado: diferença de ${x.inicio.toFixed(2)}s, semelhança ${x.semelhanca.toFixed(2)}${Math.abs(1 - x.ritmo) > 1e-5 ? `, aparelhos com ritmo diferente (${((1 - x.ritmo) * 1e6).toFixed(0)} partes por milhão), corrigido` : ""}.`);
}

// ---------- pausas ----------
// O limite de silêncio acompanha o volume da gravação: serve para microfone alto ou baixo.
const volume = medirSom(som).lufs, limite = r2(volume - 13);
// ruído de fundo: só limpa quando atrapalha. O filtro atrasa o som em 25 ms (medido); o recorte logo depois devolve o tempo certo.
const niveis = (() => { const x = lerSom(som, 8000), l = []; for (let i = 0; i + 400 <= x.length; i += 400) { let s = 0; for (let k = 0; k < 400; k++) s += x[i + k] ** 2; const r = Math.sqrt(s / 400); if (r > 0.5) l.push(r); } l.sort((a, b) => a - b); return 20 * Math.log10((l[Math.floor(l.length * 0.08)] || 1) / 32768); })();
const limpar = (nr, nf) => `aresample=48000,apad=pad_len=1200,afftdn=nr=${nr}:nf=${nf}:tn=1,atrim=start_sample=1200,asetpts=PTS-STARTPTS,`;
const LIMPAR = !O["sem-limpeza"] && niveis > -62 && volume - niveis < 32, limpeza = LIMPAR ? limpar(10, Math.round(Math.max(-75, Math.min(-25, niveis)))) : "";
// com chiado, a pausa nunca fica quieta: para achar as pausas, escuta uma cópia bem mais limpa (o som do vídeo não é esse)
const ouvir = volume - niveis < 32 && niveis > -62 ? "highpass=f=80," + limpar(20, -50) : "", pausas = O.inteiro ? [] : silencios(som, limite, PAUSA, duracao, ouvir);
if (!O.inteiro && !pausas.length && duracao > 12) avisar("não achei nenhuma pausa para cortar. Ou a fala é contínua, ou há barulho alto demais no fundo. Ouça antes de seguir.");
let trechos = [], cursor = 0;
for (const [a, b] of [...pausas, [duracao, duracao]]) {
  // o fim da fala ganha mais folga: ali o som da frase seguinte entra antes da imagem
  if (a - cursor >= MINIMO) trechos.push([Math.max(0, cursor - FOLGA), Math.min(duracao, a + FOLGA + (a < duracao ? ADIANTA * 0.6 : 0)), true]);
  cursor = b;
}
for (const [ra, rb] of REMOVER)
  trechos = trechos.flatMap(([a, b, livre]) => (rb <= a || ra >= b ? [[a, b, livre]] : [[a, ra, livre], [rb, b, false]].filter(([x, y]) => y - x >= 0.15)));
// tudo em quadros inteiros: em um corte longo, som e imagem não se afastam
trechos = trechos.map(([a, b, livre]) => [Math.max(0, Math.round(a * FPS)), Math.min(Math.floor(duracao * FPS), Math.round(b * FPS)), livre]).filter(([a, b]) => b - a >= 3);
if (!trechos.length) falhar("Não encontrei fala neste vídeo. Confira se ele tem áudio.");
const seg = trechos.map(([a, b]) => [a / FPS, b / FPS]);

// ---------- para onde o recorte aponta ----------
const VIRA = M.imagem && !DEITADO && M.w > M.h, FIXO = O.centro !== undefined && O.centro !== "auto";
let quadroAuto = null;
if (VIRA && !FIXO && !O.moldura) { quadroAuto = await enquadrar(video, { w: M.w, h: M.h, duracao, trechos: seg }); if (!quadroAuto) avisar("não achei o rosto para enquadrar. Usei o meio da imagem; para mudar, repita com --centro."); }

// ---------- monta ----------
const f4 = (n) => +n.toFixed(4), usar = `select='${soma(trechos.map(([a, b]) => `between(n,${a},${b - 1})`))}'`, tempo = `setpts=N/${FPS}/TB`;
const x = quadroAuto ? `'min(max(iw*(${quadroAuto.x})-ow/2,0),iw-ow)'` : FIXO && +O.centro !== 0.5 ? `'min(max(iw*${+O.centro}-ow/2,0),iw-ow)'` : "(iw-ow)/2", y = "(ih-oh)/2", enche = (l, a) => `scale=${l}:${a}:force_original_aspect_ratio=increase:flags=lanczos,crop=${l}:${a}`;
const base = `[${M.imagem ? 0 : 1}:v]fps=${FPS}:start_time=0,${usar}`;
let fc;
if (O.moldura) { const k = LARG / 1080; fc = `${base},split[f0][m0];[f0]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,gblur=sigma=14,eq=brightness=-0.12,scale=${LARG}:${ALT}[f1];[m0]${enche(LARG, par(1240 * k))}:${x}:${y}[m1];[f1][m1]overlay=0:${par(440 * k)},setsar=1,${tempo}[v]`; }
else if (quadroAuto?.divididas.length) {
  const meia = par(ALT / 2), lado = (c) => `scale=-2:${par(meia * 1.25)}:flags=lanczos,crop=${LARG}:${meia - 4}:'min(max(iw*${f4(c)}-ow/2,0),iw-ow)':(ih-oh)*0.35`;
  fc = `${base},split=3[a][b][c];[a]${enche(LARG, ALT)}:${x}:${y}[a1];[b]${lado(quadroAuto.lados[0])},pad=${LARG}:${meia}:0:0:white[b1];[c]${lado(quadroAuto.lados[1])},pad=${LARG}:${ALT - meia}:0:4:white[c1];[b1][c1]vstack[d];[a1][d]overlay=0:0:enable='${soma(quadroAuto.divididas.map(([a, b]) => `between(t,${f4(a)},${f4(b)})`))}',setsar=1,${tempo}[v]`;
} else fc = `${base},${enche(LARG, ALT)}:${x}:${y}:exact=1,setsar=1,${tempo}[v]`;
// som: cada trecho com entrada e saída de 12 ms; nas pausas, a frase seguinte começa 50 ms antes da imagem
const S = som === video ? 0 : M.imagem ? 1 : 2, puxa = trechos.map(([, , livre], i) => (i && livre && trechos[i - 1][2] ? ADIANTA : 0));
fc += ";" + trechos.map(([a, b], i) => { const i0 = a / FPS - puxa[i], i1 = b / FPS - (puxa[i + 1] || 0); return `[${S}:a]atrim=${f4(i0)}:${f4(i1)},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.012,afade=t=out:st=${f4(i1 - i0 - 0.012)}:d=0.012[a${i}]`; }).join(";")
  + `;${trechos.map((_, i) => `[a${i}]`).join("")}concat=n=${trechos.length}:v=0:a=1,highpass=f=70,${limpeza}loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]`;
const cortado = join(pasta, "assets", "video.mp4"), novo = join(pasta, "assets", "video-novo.mp4");
ffmpegComFiltro(fc, ["-v", "error", "-y", "-i", video, ...(M.imagem ? [] : ["-f", "lavfi", "-i", `color=c=0x0b0b0b:s=${LARG}x${ALT}:r=${FPS}:d=${duracao}`]), ...(S ? ["-i", som] : []), "FILTRO", "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-g", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", novo], { aoFalhar: () => rmSync(novo, { force: true }) });
trocar(novo, cortado); if (limparDepois) rmSync(limparDepois);

let t = 0;
const mapa = trechos.map(([a, b]) => { const m = { bruto: [s3(a / FPS), s3(b / FPS)], corte: s3(t / FPS) }; t += b - a; return m; }), final = medirVideo(cortado).duracaoImagem || t / FPS;
let palavras;
if (O.reaproveitar) {
  const P = lerJson(join(pastaProjeto(O.reaproveitar), "palavras.json"));
  const real = (a) => { try { return realpathSync(a); } catch { return a; } };
  if (real(P.bruto) !== real(resolve(video))) falhar(`O projeto "${O.reaproveitar}" é de outra gravação.`);
  const deBruto = (z) => P.trechos.findLast((q) => q.corte <= z + 0.01) ?? P.trechos[0], aqui = (z) => { const q = mapa.find((k) => z >= k.bruto[0] - 0.02 && z <= k.bruto[1] + 0.02); return q && q.corte + z - q.bruto[0]; };
  palavras = P.palavras.flatMap((p) => { const q = deBruto(p.a), a = aqui(q.bruto[0] + p.a - q.corte); return a === undefined ? [] : [{ t: p.t, a: r2(Math.max(0, a)), b: r2(Math.min(final, a + p.b - p.a)) }]; }).map((p, i) => ({ i, ...p }));
  if (!palavras.length) falhar("A transcrição reaproveitada não tem palavras neste trecho.");
} else palavras = transcrever(cortado, pasta, O.modelo ?? "small", O.vocabulario ?? "");
const dado = { bruto: resolve(video), duracaoBruto: r2(duracao), duracao: r2(final), fps: FPS, tamanho: [LARG, ALT], exportacao: { lado: PEDIDO, fps: FPS_PEDIDO }, trechos: mapa, ...(DEITADO ? { deitado: true } : {}),
  ...(sincronia && { microfone: sincronia }), ...(LIMPAR && { limpeza: true }), ...(quadroAuto?.duas && { pessoas: quadroAuto.trocas }), ...(avisos.length && { avisos }), opcoes: O, palavras };
gravarJson(ARQ, dado);
console.log(`Corte pronto: ${r2(duracao)}s -> ${r2(final)}s, ${trechos.length} trechos, silêncio abaixo de ${limite} dB, ${LARG}x${ALT} a ${FPS} quadros${LIMPAR ? ", ruído de fundo reduzido" : ""}.`);
if (quadroAuto) console.log(quadroAuto.duas ? `Duas pessoas no quadro: ${quadroAuto.trocas.length} trocas de enquadramento.` : "O recorte segue o rosto.");
const R = M.imagem ? await medirRosto(pasta) : null;
if (R) { console.log(`Rosto medido: topo ${R.geral.topo}, queixo ${R.geral.queixo}, centro ${R.geral.centro}.`); for (const d of R.desvios) if (d.palavras) console.log(`  Desviou o rosto da câmera de ${d.de.toFixed(1)} a ${d.ate.toFixed(1)}s (palavras ${d.palavras.join(" a ")}): cubra com uma cena "grafico".`); }
else if (existsSync(join(pasta, "rosto.json"))) rmSync(join(pasta, "rosto.json"));
if (antigo && existsSync(join(pasta, "plano.json"))) { const r = remapear(pasta, antigo, dado); console.log(r.texto); }
anotar(nome, "corte", { fala: palavras.length });
console.log(palavras.map((p, i) => `${i}:${p.t}@${p.a.toFixed(2)}`).join(" "));
