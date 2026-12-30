import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { RAIZ } from "./apoio.mjs";
const lista = (d) => (existsSync(d) ? readdirSync(d) : []).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? lista(p) : [p]; });
const formatos = readdirSync(join(RAIZ, "formats")).filter((f) => /^\d\d-/.test(f));

test("todo arquivo citado nos guias existe", () => {
  const guias = [join(RAIZ, "AGENTS.md"), ...["docs", "formats", "estilos", ".claude", "distribuir"].flatMap((d) => lista(join(RAIZ, d)).filter((f) => f.endsWith(".md")))], faltam = [];
  for (const g of guias) for (const [, c] of readFileSync(g, "utf8").replaceAll("NN.mjs", "").matchAll(/\b((?:core|components|docs|estilos|painel|assets|distribuir)\/[\w/.-]*[\w-]\.(?:mjs|md|json|js|html|txt|onnx))/g)) if (!existsSync(join(RAIZ, c)) && !existsSync(join(g, "..", c))) faltam.push(`${g.slice(RAIZ.length + 1)}: ${c}`);
  assert.deepEqual(faltam, []);
});
test("os 20 formatos estão completos", () => {
  assert.equal(formatos.length, 20);
  for (const f of formatos) for (const a of ["FORMAT.md", "config.json", "modelo.json", "capa.jpg"]) assert.ok(existsSync(join(RAIZ, "formats", f, a)), `${f}/${a}`);
  assert.deepEqual(formatos.map((f) => +f.slice(0, 2)).sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1));
  for (const f of formatos) assert.ok(existsSync(join(RAIZ, ".claude", "skills", "editai-" + f.slice(3), "SKILL.md")), "skill de " + f);
});
test("todo script carrega", async () => {
  const { spawnSync } = await import("node:child_process");
  for (const f of lista(RAIZ).filter((x) => /[/\\](core|components|painel|testes|distribuir)[/\\].*\.m?js$/.test(x) && !/projetos|node_modules/.test(x))) { const r = spawnSync(process.execPath, ["--check", f], { encoding: "utf8" }); assert.equal(r.status, 0, f + r.stderr); }
});
test("nenhum filtro longo vai direto na linha de comando (limite do Windows)", () => {
  for (const f of readdirSync(join(RAIZ, "core")).filter((x) => x !== "midia.mjs")) assert.ok(!/"-filter_complex"/.test(readFileSync(join(RAIZ, "core", f), "utf8")), f + " usa -filter_complex direto");
});
