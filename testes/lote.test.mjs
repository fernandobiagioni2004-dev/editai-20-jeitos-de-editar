import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ffmpeg, junto, novaPasta, rodar } from "./apoio.mjs";
const p = novaPasta(), L = (...a) => rodar(p, "lote.mjs", ...a), arq = () => JSON.parse(readFileSync(join(p, "projetos", "lote.json"))), estado = (n) => arq().videos.find((v) => v.projeto === n).estado;
const escolhas = (o = {}) => writeFileSync(join(p, "projetos", "escolhas.json"), JSON.stringify({ videos: ["um.mp4", "ruim.mp4", "dois.mp4"].map((v) => ({ video: "entrada/" + v, formato: "15-zoom-na-palavra", estilo: "editai" })), preferencias: { musica: "x" }, painel: {}, ...o }));
for (const f of ["um", "dois"]) ffmpeg("-f", "lavfi", "-i", "color=red:s=64x64:d=1", join(p, "entrada", f + ".mp4"));
writeFileSync(join(p, "entrada", "ruim.mp4"), "não é um vídeo");

test("um arquivo quebrado não para os outros, e nada passa por cima de projeto existente", () => {
  mkdirSync(join(p, "projetos", "um")); escolhas(); assert.ok(L("preparar").ok);
  assert.deepEqual(arq().videos.map((v) => [v.projeto, v.estado]), [["um-2", "na fila"], ["ruim", "falhou"], ["dois", "na fila"]]); assert.deepEqual(arq().comum.preferencias, { musica: "x" });
});
test("caiu no meio: retoma do passo certo", () => {
  L("marcar", "um-2", "exportando"); L("marcar", "dois", "editando"); const r = L("retomar");
  assert.equal(estado("um-2"), "aprovado"); assert.equal(estado("dois"), "na fila"); assert.match(r.texto, /PROXIMO um-2 exportar/);
});
test("dois ao mesmo tempo não se apagam", async () => {
  for (let i = 0; i < 4; i++) { await Promise.all([junto(p, "lote.mjs", "marcar", "um-2", "exportado"), junto(p, "lote.mjs", "marcar", "dois", "editando")]); assert.equal(estado("um-2"), "exportado"); assert.equal(estado("dois"), "editando"); L("marcar", "um-2", "aprovado"); L("marcar", "dois", "na fila"); }
  assert.ok(!existsSync(join(p, "projetos", "lote.trava")));
});
test("lote pela metade não é apagado por um novo", () => {
  escolhas({ videos: [{ video: "entrada/dois.mp4", formato: "15-zoom-na-palavra" }] }); const r = L("preparar");
  assert.ok(!r.ok); assert.match(r.texto, /pela metade/); assert.equal(arq().videos.length, 3);
});
test("estado que não existe e falha sem motivo são recusados", () => { assert.ok(!L("marcar", "dois", "pronto").ok); assert.ok(!L("marcar", "dois", "falhou").ok); assert.ok(!L("marcar", "outro", "editando").ok); assert.ok(L("marcar", "dois", "editando").ok, "a trava ficou presa"); });
