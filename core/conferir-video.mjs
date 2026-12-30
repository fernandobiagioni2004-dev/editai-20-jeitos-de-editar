// Uso: node core/conferir-video.mjs <nome-do-projeto> [arquivo.mp4] [--lado 1080] [--fps 30]
// Confere o MP4 pronto contra o que foi pedido. Cada linha começa com "ok" ou "FALHOU". Faz também uma folha com um quadro de cada lado de cada troca de cena.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ffmpegComFiltro, medirSom, medirVideo, silencios } from "./midia.mjs";
import { acharArquivo, falhar, gravarJson, lerJson, pastaProjeto, r2, rodar, s3, TRABALHO } from "./util.mjs";

export const ALVO = { lufs: -14, pico: -1 };
export function conferirVideo(nome, arq, { lado = 1080, fps = 30 } = {}) {
  const pasta = pastaProjeto(nome), html = readFileSync(join(pasta, "index.html"), "utf8"), raiz = /data-composition-id="main"[^>]*data-duration="([\d.]+)"[^>]*data-width="(\d+)" data-height="(\d+)"/.exec(html) ?? falhar("Este projeto ainda não foi montado.");
  const TOTAL = +raiz[1], deitado = +raiz[2] > +raiz[3], longo = Math.round(lado * 16 / 9), quer = deitado ? [longo, lado] : [lado, longo], itens = [], diz = (nome, ok, detalhe) => itens.push({ nome, ok, detalhe });
  if (!existsSync(arq)) falhar(`Não achei o vídeo pronto: ${arq}`);
  const m = medirVideo(arq), plano = existsSync(join(pasta, "plano.json")) ? lerJson(join(pasta, "plano.json")) : {}, mudo = !!plano.mudo;
  diz("Tamanho", m.w === quer[0] && m.h === quer[1], `${m.w} x ${m.h}${m.w === quer[0] && m.h === quer[1] ? "" : `, e o pedido era ${quer.join(" x ")}`}`);
  diz("Quadros por segundo", Math.abs(m.fps - fps) < 0.05, `${r2(m.fps)}${Math.abs(m.fps - fps) < 0.05 ? "" : `, e o pedido era ${fps}`}`);
  diz("Duração", Math.abs(m.duracao - TOTAL) < 0.15, `${r2(m.duracao)} s, com ${TOTAL} s na montagem`);
  const log = rodar("ffmpeg", ["-hide_banner", "-nostats", "-i", arq, "-an", "-vf", "scale=-2:360,blackdetect@tudo=d=0.2:pix_th=0.06:pic_th=0.995,blackdetect@quase=d=0.3:pix_th=0.06:pic_th=0.85,freezedetect=n=0.0003:d=1.5", "-f", "null", "-"]).stderr;
  const achados = (l, qual = "") => [...l.matchAll(new RegExp(`${qual}[^\\n]*black_start:([\\d.]+) black_end:([\\d.]+)`, "g"))].map((x) => [+x[1], +x[2]]);
  // em que cena está cada instante: gráfico pode ficar parado ou escuro de propósito; a pessoa falando, não
  const falas = existsSync(join(pasta, "palavras.json")) ? lerJson(join(pasta, "palavras.json")).palavras : [], tipoEm = (t) => plano.cenas?.findLast((c, k) => !k || (falas[c.de]?.a ?? 1e9) - 0.05 <= t)?.tipo;
  const PESSOA = ["rosto", "aberta", "fundo", "inteira", "pessoa", "dividida", "lado", "reacao"], fonte = join(pasta, "assets", "video.mp4");
  const naFonte = ([a, b], filtro, re) => existsSync(fonte) && re.test(rodar("ffmpeg", ["-hide_banner", "-nostats", "-ss", String(a), "-t", String(b - a), "-i", fonte, "-an", "-vf", "scale=-2:360," + filtro, "-f", "null", "-"]).stderr);
  // tela preta com só a legenda por cima: vale na cena da pessoa, se a gravação ali não for escura
  const pretos = [...achados(log, "@tudo"), ...achados(log, "@quase").filter(([a, b]) => PESSOA.includes(tipoEm((a + b) / 2)) && !naFonte([a, b], "blackdetect=d=0.1:pix_th=0.06:pic_th=0.8", /black_start/))].filter(([a, b], i, l) => l.findIndex(([x, y]) => x < b && y > a) === i);
  diz("Tela preta", !pretos.length, pretos.length ? pretos.map(([a, b]) => `${r2(a)} a ${r2(b)} s`).join("; ") : "nenhuma");
  const parados = [...log.matchAll(/freeze_start: ([\d.]+)[\s\S]*?(?:freeze_end: ([\d.]+)|$)/g)].map((x) => [+x[1], +(x[2] ?? TOTAL)]).filter(([a, b]) => { const t = tipoEm((a + b) / 2); return PESSOA.includes(t) ? !naFonte([a, b], "freezedetect=n=0.0003:d=1", /freeze_start/) : !["grafico", "apoio"].includes(t) && b - a >= 3; });
  diz("Imagem congelada", !parados.length, parados.length ? parados.map(([a, b]) => `${r2(a)} a ${r2(b)} s`).join("; ") + " sem nenhum movimento" : "nenhuma");
  if (!mudo) {
    const v = m.som ? medirSom(arq) : { lufs: -70, pico: -99 }; diz("Som", m.som && v.lufs > -50, m.som ? (v.lufs > -50 ? "presente" : "a faixa existe, mas está muda") : "o arquivo está sem som");
    if (m.som && v.lufs > -50) {
      diz("Volume final", Math.abs(v.lufs - ALVO.lufs) <= 0.55, `${v.lufs} LUFS (alvo ${ALVO.lufs})`); diz("Ponto mais alto", v.pico <= ALVO.pico + 0.15, `${v.pico} dBTP (até ${ALVO.pico})`);
      const s = silencios(arq, -48, 1.2, m.duracao).filter(([a, b]) => b < m.duracao - 0.1 || b - a > 2); diz("Buraco no som", !s.length, s.length ? s.map(([a, b]) => `${r2(a)} a ${r2(b)} s`).join("; ") : "nenhum");
    }
  }
  // folha: o último quadro antes e o segundo depois de cada troca de cena (no máximo 24 trocas, espalhadas)
  const cenas = [...new Set([...html.matchAll(/id="cena\d+(?:-v)?"[^>]*data-start="([\d.]+)"/g)].map((x) => +x[1]).concat(existsSync(join(pasta, "palavras.json")) ? lerJson(join(pasta, "palavras.json")).trechos.map((x) => x.corte) : []))].filter((t) => t > 0.2 && t < TOTAL - 0.2).sort((a, b) => a - b).filter((t, i, l) => !i || t - l[i - 1] > 0.15);
  const passo = Math.max(1, cenas.length / 24), alguns = cenas.filter((_, i) => Math.floor(i / passo) !== Math.floor((i - 1) / passo) || !i), q = alguns.length ? alguns.flatMap((t) => [Math.max(0, t - 1.5 / fps), t + 2 / fps]) : [0.1, TOTAL / 2, TOTAL - 0.2], folha = join(pasta, "conferencia.jpg");
  const col = Math.min(8, q.length), l = deitado ? 320 : 180, a = deitado ? 180 : 320;
  if (existsSync(folha)) rmSync(folha);
  const n = q.map((t) => Math.min(Math.floor(m.duracao * m.fps) - 1, Math.round(t * m.fps)));
  ffmpegComFiltro(`[0:v]select='${[...new Set(n)].map((x) => `eq(n,${x})`).join("+")}',scale=${l}:${a},pad=${l + 8}:${a + 8}:4:4:0x222222,tile=${col}x${Math.ceil(new Set(n).size / col)}[f]`, ["-v", "error", "-y", "-i", arq, "FILTRO", "-map", "[f]", "-frames:v", "1", "-q:v", "3", folha]);
  const r = { arquivo: arq, quando: new Date().toISOString(), itens, trocas: alguns.map(s3) };
  gravarJson(join(pasta, "conferencia.json"), r); return { ...r, folha, ok: itens.every((x) => x.ok) };
}
export const mostrar = (r) => [...r.itens.map((x) => `${x.ok ? "ok     " : "FALHOU "} ${x.nome}: ${x.detalhe}`), `Folha das trocas de cena (olhe antes de entregar): ${r.folha}`].join("\n");
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), op = {}; for (const k of ["lado", "fps"]) { const i = a.indexOf("--" + k); if (i >= 0) op[k] = Number(a.splice(i, 2)[1]); }
  const nome = a[0] || falhar("Diga o nome do projeto."), r = conferirVideo(nome, a[1] ? acharArquivo(a[1]) ?? falhar(`Não achei "${a[1]}".`) : join(TRABALHO, "saida", nome + ".mp4"), op);
  console.log(mostrar(r)); process.exit(r.ok ? 0 : 1);
}
