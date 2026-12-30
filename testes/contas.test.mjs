import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ffmpeg, novaPasta, RAIZ, rodar } from "./apoio.mjs";
const p = novaPasta(); process.env.EDITAI_TRABALHO = p; process.env.EDITAI_PASTA = join(p, "minha");
const { ligar } = await import("../core/remapear.mjs"), { sincronizar } = await import("../core/sincronizar.mjs"), { ffmpegComFiltro, lerSom, soma } = await import("../core/midia.mjs"), { lerRosto } = await import("../core/cena.mjs");

test("depois de um corte novo, cada palavra continua a mesma", () => {
  const W = "eu gosto muito de editar video com a inteligencia artificial todo dia".split(" "), faz = (ids, trechos) => ({ trechos, palavras: ids.map((k, i) => ({ i, t: W[k], a: i * 0.5, b: i * 0.5 + 0.4 })) });
  const antes = faz(W.map((_, i) => i), [{ bruto: [0, 6], corte: 0 }]), depois = faz([0, 1, 4, 5, 6, 7, 8, 9, 10, 11], [{ bruto: [0, 1], corte: 0 }, { bruto: [2, 6], corte: 1 }]), m = ligar(antes, depois);
  const novo = (i) => (m instanceof Map ? m.get(i) : m[i]);
  for (const [a, b] of [[0, 0], [1, 1], [4, 2], [8, 6], [11, 9]]) assert.equal(novo(a)?.i ?? novo(a), b, `palavra ${a}`);
});
test("o microfone é encaixado e o áudio de outra gravação é recusado", () => {
  // fala de mentira: ruído que liga e desliga em tempos irregulares
  const som = (semente, arq, de = 0) => ffmpeg("-f", "lavfi", "-i", `anoisesrc=d=60:c=pink:r=16000:seed=${semente}:a=0.5,volume='if(gt(sin(t*${2 + semente * 0.37})+sin(t*${5 + semente * 0.83})+sin(t*${1 + semente * 0.11})\\,0.3)\\,1\\,0.01)':eval=frame,atrim=start=${de},asetpts=PTS-STARTPTS`, join(p, arq));
  som(3, "a.wav"); som(3, "b.wav", 4.32); som(8, "c.wav");
  const r = sincronizar(join(p, "a.wav"), join(p, "b.wav")), s = Object.values(r).filter((v) => typeof v === "number");
  assert.ok(r.certo); assert.ok(s.some((v) => Math.abs(Math.abs(v) - 4.32) < 0.02), JSON.stringify(r));
  assert.ok(!sincronizar(join(p, "a.wav"), join(p, "c.wav")).certo);
});
test("vídeo com 2.500 cortes: o filtro roda", () => {
  const f = `[0:v]select='${soma(Array.from({ length: 2500 }, (_, i) => `between(t,${i},${i}.5)`))}'[v]`; assert.ok(f.length > 40000);
  ffmpegComFiltro(f, ["-v", "error", "-y", "-f", "lavfi", "-i", "color=red:s=64x64:d=2", "FILTRO", "-map", "[v]", join(p, "x.mp4")]);
});
test("na emenda, a posição do rosto não mistura os dois lados", () => {
  writeFileSync(join(p, "rosto.json"), JSON.stringify({ taxa: 5, cortes: [0, 1.1], geral: {}, desvios: [], pontos: Array.from({ length: 11 }, (_, i) => [i / 5, 400, 1000, i / 5 < 1.1 ? 300 : 800]) }));
  const r = lerRosto(p, {}); assert.equal(r.em(1.08).centro, 300); assert.equal(r.em(1.12).centro, 800);
});
test("preferências: guarda, recusa valor absurdo, apaga", () => {
  assert.ok(rodar(p, "gosto.mjs", "guardar", "legenda.tamanho=80").ok); assert.ok(!rodar(p, "gosto.mjs", "guardar", "zoom=9").ok); assert.ok(!rodar(p, "gosto.mjs", "guardar", "nadaver=1").ok);
  assert.equal(JSON.parse(readFileSync(join(p, "minha", "gosto.json"))).regras.length, 1);
  assert.ok(rodar(p, "gosto.mjs", "apagar", "tudo").ok); assert.match(rodar(p, "gosto.mjs", "ver").texto, /Nenhuma/);
});

test("a limpeza de ruído não atrasa a voz", () => {
  const limpar = /const limpar = [^`\n]*`([^`]+)`/.exec(readFileSync(join(RAIZ, "core", "cortar.mjs"), "utf8"))[1].replace("${nr}", "10").replace("${nf}", "-50");
  ffmpeg("-f", "lavfi", "-i", "sine=1000:r=48000:d=2", "-af", "volume='if(between(t,1,1.1),1,0)':eval=frame", join(p, "bipe.wav")); ffmpeg("-i", join(p, "bipe.wav"), "-af", limpar.replace(/,$/, ""), join(p, "bipe2.wav"));
  const onde = (a) => { const s = lerSom(join(p, a), 48000), m = s.reduce((x, y) => Math.max(x, Math.abs(y)), 0); return s.findIndex((x) => Math.abs(x) > m * 0.4) / 48000; };
  assert.ok(Math.abs(onde("bipe.wav") - onde("bipe2.wav")) < 0.004, `${onde("bipe.wav")} ${onde("bipe2.wav")}`);
});
