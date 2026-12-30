// Efeitos sonoros: variações para não repetir, volume medido em relação à voz e um timbre próprio para o Pixelado.
// Os sons comuns vêm da skill do HyperFrames instalada no computador. Os do Pixelado são gerados aqui, nota por nota.
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { naSkill, r2, rodar } from "./util.mjs";

// [arquivo, velocidade]: mudar a velocidade muda o tom, e o ouvido não percebe a repetição
const DUR = { pop: 0.6, clique: 0.36, passagem: 0.55, impacto: 1.2, confirmacao: 0.9, ganho: 0.9, crescente: 2.4 };
const COMUM = {
  pop: [["pop", 1], ["pop", 0.92], ["pop", 1.09], ["pop", 0.97]], clique: [["click-soft", 1], ["click", 0.94], ["click-soft", 1.07]], passagem: [["whoosh-short", 1], ["whoosh-short", 0.9], ["whoosh-short", 1.1]],
  impacto: [["impact-bass-1", 1], ["impact-bass-2", 1], ["impact-bass-1", 0.93]], confirmacao: [["chime", 1], ["chime", 1.06], ["chime", 0.94]], ganho: [["sparkle", 1], ["ping", 1], ["sparkle", 1.07]], crescente: [["riser", 1]],
};
const nota = (f, i, d, v = 1) => `${v}*between(t,${i},${i + d})*sgn(sin(2*PI*${f}*t))*exp(-${r2(3 / d)}*(t-${i}))`;
const PIXEL = {
  pop: [520, 590, 470, 660].map((f) => nota(f, 0, 0.05) + "+" + nota(f * 1.5, 0.05, 0.09)), clique: [1150, 980, 1300].map((f) => nota(f, 0, 0.035)), passagem: [900, 760, 1040].map((f) => `sgn(sin(2*PI*(${f}*t-${f * 0.8}*t*t)))*exp(-7*t)*lt(t,0.32)*0.7`),
  impacto: [92, 82, 104].map((f) => `sgn(sin(2*PI*(${f}*t-40*t*t)))*exp(-9*t)*lt(t,0.5)`), confirmacao: [[440, 660], [494, 740], [392, 587]].map(([a, b]) => nota(a, 0, 0.09) + "+" + nota(b, 0.1, 0.28)), ganho: [[523, 784, 1175], [587, 880, 1319], [466, 698, 1047]].map((l) => l.map((f, i) => nota(f, i * 0.07, i === 2 ? 0.3 : 0.07)).join("+")),
  crescente: ["sgn(sin(2*PI*(130*t+70*t*t)))*(0.1+0.9*pow(t/2.4,2))"],
};
// Quantos dB cada efeito fica abaixo do ponto mais alto da voz. Nenhum passa de 15.
const ABAIXO = { impacto: 15, clique: 17, ganho: 17, pop: 18, passagem: 18, confirmacao: 18, crescente: 19 };
export const PESO = { crescente: 4, impacto: 3, passagem: 2, ganho: 2, confirmacao: 1, clique: 1, pop: 1 };
const pico = (arq) => Number(/max_volume: (-?[\d.]+)/.exec(rodar("ffmpeg", ["-hide_banner", "-nostats", "-i", arq, "-af", "volumedetect", "-f", "null", "-"]).stderr)?.[1] ?? 0);

/** Prepara a variação n do efeito em assets/sfx/, com o ponto mais alto sempre em -3 dB. */
export function prepararEfeito(tipo, n, pixel, pasta) {
  const lista = (pixel ? PIXEL : COMUM)[tipo], k = n % lista.length, nome = `${tipo}-${pixel ? "p" : ""}${k + 1}.wav`, alvo = join(pasta, "assets", "sfx", nome), d = DUR[tipo];
  if (!existsSync(alvo)) {
    mkdirSync(join(pasta, "assets", "sfx"), { recursive: true });
    let entrada, filtro;
    if (pixel) { entrada = ["-f", "lavfi", "-i", `aevalsrc='${lista[k]}':s=48000:d=${d}`]; filtro = `lowpass=f=7000,afade=t=out:st=${d - 0.03}:d=0.03`; }
    else {
      const [arq, v] = lista[k], de = naSkill(`media-use/audio/assets/sfx/${arq}.mp3`); if (!de) return null;
      entrada = tipo === "crescente" ? ["-sseof", String(-d / v), "-i", de] : ["-i", de];
      filtro = `aresample=48000,asetrate=${Math.round(48000 * v)},aresample=48000,atrim=0:${d},${tipo === "crescente" ? "afade=t=in:d=1.2," : ""}afade=t=out:st=${d - 0.05}:d=0.05`;
    }
    const cru = alvo.replace(".wav", ".cru.wav");
    rodar("ffmpeg", ["-v", "error", "-y", ...entrada, "-af", filtro, "-ac", "2", cru]);
    rodar("ffmpeg", ["-v", "error", "-y", "-i", cru, "-af", `volume=${r2(-3 - pico(cru))}dB`, alvo]);
    rmSync(cru, { force: true });
  }
  return { nome, dur: d };
}
/** Volume (0 a 1) para o efeito ficar abaixo da voz. "forca" 1 é o normal. */
export function volumeDo(tipo, picoDaVoz, forca = 1) {
  const db = Math.min(picoDaVoz - 15, picoDaVoz - ABAIXO[tipo] + 20 * Math.log10(Math.max(0.01, forca)));
  return +(10 ** ((db + 3) / 20)).toFixed(3);
}
