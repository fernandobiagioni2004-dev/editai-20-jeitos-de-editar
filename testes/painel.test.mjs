import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import http from "node:http";
import { join } from "node:path";
import { after, test } from "node:test";
import { ambiente, ffmpeg, novaPasta, RAIZ, rodar } from "./apoio.mjs";
const p = novaPasta(); ffmpeg("-f", "lavfi", "-i", "color=red:s=108x192:d=1:r=25", join(p, "entrada", "a.mp4")); ffmpeg("-f", "lavfi", "-i", "color=red:s=108x192:d=1", join(p, "entrada", "b.mp4")); ffmpeg("-f", "lavfi", "-i", "sine=300:d=1", join(p, "entrada", "lapela.wav")); rodar(p, "gosto.mjs", "guardar", "zoom=1.1");
const c = spawn(process.execPath, [join(RAIZ, "core", "painel.mjs"), "--sem-navegador", "--porta", "0"], { cwd: p, env: ambiente(p) }); let dito = ""; after(() => c.kill());
const base = await new Promise((ok) => c.stdout.on("data", (d) => { dito += d; const m = /PAINEL (\S+)/.exec(dito); if (m) ok(m[1]); }));
const pede = (o) => fetch(base + "api/pronto", { method: "POST", body: JSON.stringify(o) }), E = { caminho: "formato", formato: "15-zoom-na-palavra", estilo: "editai", exportacao: { lado: 2160, fps: 60 }, videos: [{ video: "entrada/a.mp4", voz: "entrada/lapela.wav" }, { video: "entrada/b.mp4" }], lote: { aprovacao: "tudo", juntos: 9 } };

test("mostra as gravações, o que elas têm e as preferências", async () => { const d = await (await fetch(base + "api/dados")).json(), a = d.videos.find((v) => v.nome === "a.mp4"); assert.equal(a.lado, 108); assert.equal(a.fps, 25); assert.equal(a.deitado, false); assert.equal(d.gosto.length, 1); assert.equal(d.formatos.length, 20); });
test("não entrega arquivo de fora nem fala com outro site", async () => {
  for (const c of ["package.json", "AGENTS.md", "projetos/x/plano.json", "%2e%2e/%2e%2e/etc/passwd", "core/painel.mjs"]) assert.equal((await fetch(base + c)).status, 404, c);
  const cod = await new Promise((ok) => http.get(base + "api/dados", { headers: { origin: "https://outro.com" } }, (r) => { r.resume(); ok(r.statusCode); })); assert.equal(cod, 403);
});
test("esquece uma preferência", async () => { await fetch(base + "api/gosto?n=0", { method: "POST" }); assert.equal((await (await fetch(base + "api/dados")).json()).gosto.length, 0); });
test("recusa pedido errado", async () => { for (const o of [{}, { ...E, videos: [{ video: "entrada/nao.mp4" }] }, { ...E, videos: [{ video: "entrada/a.mp4", voz: "../x.wav" }] }, { ...E, musica: "entrada/lapela.wav" }, { ...E, estilo: "nao-tem" }]) assert.equal((await pede(o)).status, 400); assert.ok(!existsSync(join(p, "projetos", "escolhas.json"))); });
test("grava as escolhas e sai", async () => {
  assert.equal((await pede(E)).status, 200); await new Promise((ok) => c.on("close", ok)); assert.match(dito, /ESCOLHAS/);
  const r = JSON.parse(readFileSync(join(p, "projetos", "escolhas.json"))); assert.equal(r.videos[0].voz, "entrada/lapela.wav"); assert.equal(r.videos[1].voz, undefined); assert.deepEqual([r.videos[0].exportacao.lado, r.videos[0].exportacao.fps], [2160, 60]); assert.deepEqual(r.lote, { aprovacao: "tudo", juntos: 1 });
});
