import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { emFila, ffmpeg, junto, novaPasta, projeto, RAIZ, rodar } from "./apoio.mjs";
const p = novaPasta(), formatos = readdirSync(join(RAIZ, "formats")).filter((f) => /^\d\d-/.test(f)), estilos = readdirSync(join(RAIZ, "estilos")).filter((f) => f.endsWith(".json") && !f.startsWith("teste-")).map((f) => f.slice(0, -5)), ler = (f) => JSON.parse(readFileSync(f, "utf8"));
const html = (n) => readdirSync(join(p, "projetos", n), { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => readFileSync(join(p, "projetos", n, f), "utf8")).join("\n");
const saudavel = (n) => { const h = html(n); assert.ok(!/\bNaN\b|\bundefined\b|\[object Object\]/.test(h), `${n}: conta quebrada no HTML`); return h; };

test("os 20 modelos montam em todos os estilos", async () => {
  const erros = [];
  await emFila(formatos.flatMap((f) => estilos.map((e) => [f, e])), 4, async ([f, e]) => {
    const n = `m-${f.slice(0, 2)}-${e}`, d = join(p, "projetos", n); mkdirSync(d, { recursive: true }); writeFileSync(join(d, "plano.json"), JSON.stringify({ ...ler(join(RAIZ, "formats", f, "modelo.json")), estilo: e, mudo: true }));
    const r = await junto(p, "modelo.mjs", n); if (!r.ok) erros.push(`${n}: ${r.texto.trim().split("\n").pop()}`); else try { saudavel(n); } catch (x) { erros.push(x.message); }
  }); assert.deepEqual(erros, []);
});
test("os planos de exemplo montam com qualquer fala", async () => {
  const erros = []; let feitos = 0;
  await emFila(formatos.filter((f) => existsSync(join(RAIZ, "formats", f, "plano-exemplo.json"))), 3, async (f) => {
    const plano = ler(join(RAIZ, "formats", f, "plano-exemplo.json")), t = JSON.stringify(plano);
    if (!plano.cenas) return; // duas câmeras: as cenas vêm do corte
    if (/"atras"|"noticia"|"telas"|"orbita"|"leque"|"cabecaNaFrente"|"foto"|"comentado"|"carrossel"/.test(t)) return; // recorte da pessoa ou imagens que não vêm no pacote
    delete plano.correcoes; const deitado = f.startsWith("12"), n = "x-" + f.slice(0, 2); projeto(p, n, { ...plano, preferencias: { ...plano.preferencias, musica: "" } }, { deitado, n: Math.max(60, ...[...t.matchAll(/"(?:de|em|ate|muda|vai|forte)":(\d+)/g)].map((m) => +m[1] + 8)) });
    const r = await junto(p, deitado ? "montar-horizontal.mjs" : "montar.mjs", n); feitos++; if (!r.ok) erros.push(`${n}: ${r.texto.trim().split("\n").slice(-3).join(" ")}`); else saudavel(n);
  }); assert.deepEqual(erros, []); assert.ok(feitos >= 4, `só ${feitos}`);
});
const ROSTO = { topo: 600, queixo: 1200, centro: 540 }, BASE = { titulo: "t", formato: "13-reels-de-negocio", estilo: "editai", rosto: ROSTO };
test("cenas novas: clipe, capa, som crescente e as oito prontas", () => {
  const g = [{ tipo: "busca", texto: "abc", em: 1, ate: 4, resultados: [{ texto: "x" }] }, { tipo: "menus", itens: [{ texto: "a", em: 11 }, { texto: "b", em: 14 }] }, { tipo: "postagem", arroba: "@a", texto: "b", em: 21, curte: 25, curtidas: 40 }, { tipo: "planilha", colunas: ["a", "b"], linhas: [{ celulas: ["1", "2"], em: 31 }], destaque: { linha: 0, coluna: 1, em: 35 } }, { tipo: "barras", itens: [{ texto: "a", valor: 3, em: 41 }, { texto: "b", valor: 1.5, em: 44 }] }, { tipo: "agenda", itens: [{ dia: 3, em: 51 }] }, { tipo: "avisos", itens: [{ nome: "a", em: 61 }] }, { tipo: "documento", trechos: [{ texto: "a", em: 71 }], fonte: "f" }];
  const cenas = [...g.map((grafico, i) => ({ de: i * 10, tipo: i % 2 ? "grafico" : "dividida", grafico })), { de: 80, tipo: "apoio", video: "assets/c.mp4" }, { de: 86, tipo: "rosto" }];
  const d = projeto(p, "cenas", { ...BASE, capa: { texto: "Oi gente", forte: "gente" }, crescente: 60, cenas }, { n: 95 }); ffmpeg("-f", "lavfi", "-i", "testsrc=s=320x180:d=9", join(p, "entrada", "c.mp4"));
  assert.ok(rodar(p, "clipe.mjs", "entrada/c.mp4", "cenas", "--nome", "c").ok); assert.ok(ler(join(d, "origens.json"))[0].arquivo); cpSync(join(d, "assets", "clipe-c.mp4"), join(d, "assets", "c.mp4"));
  const r = rodar(p, "montar.mjs", "cenas"); assert.ok(r.ok, r.texto); assert.match(saudavel("cenas"), /id="capa"/);
  assert.ok(!rodar(p, "clipe.mjs", "https://exemplo.com/a.mp4", "cenas").ok, "clipe da internet sem origem");
});
test("cena sob medida funciona em pé e deitado", () => {
  for (const [n, deitado] of [["pe", false], ["deit", true]]) {
    const d = projeto(p, n, { ...BASE, formato: deitado ? "12-youtube-explicativo" : BASE.formato, cenas: [{ de: 0, tipo: deitado ? "pessoa" : "rosto" }, { de: 10, tipo: "grafico", grafico: { tipo: "minha", em: 12 } }] }, { n: 25, deitado });
    writeFileSync(join(d, "cenas.mjs"), 'import { surge } from "../../components/base.mjs";\nexport function minha({ c, id, t }) { return { css: "", html: `<b id="${id}-z">FEITOAMAO</b>`, js: surge(`#${id}-z`, t(c.em)), sons: [] }; }\n');
    const r = rodar(p, deitado ? "montar-horizontal.mjs" : "montar.mjs", n); assert.ok(r.ok, r.texto); assert.match(html(n), /FEITOAMAO/);
  }
});
test("nenhuma legenda fica presa na tela", () => {
  const d = projeto(p, "presa", { ...BASE, cenas: [{ de: 0, tipo: "rosto" }, { de: 10, tipo: "dividida", grafico: { tipo: "busca", texto: "a", em: 11 } }] }, { n: 25 }), c = ler(join(d, "palavras.json")); c.palavras[9] = { ...c.palavras[9], a: 4.09, b: 4.1 }; writeFileSync(join(d, "palavras.json"), JSON.stringify(c));
  assert.ok(rodar(p, "montar.mjs", "presa").ok); const m = {}; for (const [, i, o, t] of html("presa").matchAll(/tl\.set\("#(b\d+)",\{opacity:([01])\},(-?[\d.]+)\)/g)) (m[i] ??= {})[o] = +t;
  assert.ok(Object.keys(m).length > 5); for (const [i, v] of Object.entries(m)) assert.ok(v[0] > v[1], i);
});
test("corte com 130 pausas a 60 quadros: todas saem e nenhuma palavra se perde", () => {
  const fala = 0.5, vazio = 0.5, n = 130; // bipe e clarão juntos, em cada meio segundo
  ffmpeg("-f", "lavfi", "-i", `color=black:s=216x384:r=60:d=${n}`, "-f", "lavfi", "-i", `sine=300:r=16000:d=${n}`, "-filter_complex", `[0:v]drawbox=c=white:t=fill:enable='lt(mod(t,1),${fala})'[v];[1:a]volume='if(lt(mod(t,1),${fala}),1,0)':eval=frame[a]`, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", join(p, "entrada", "pausas.mp4"));
  const pal = Array.from({ length: n }, (_, i) => ({ i, t: "oi", a: i + 0.05, b: i + 0.45 })), base = join(p, "projetos", "base"); mkdirSync(base, { recursive: true });
  writeFileSync(join(base, "palavras.json"), JSON.stringify({ bruto: join(p, "entrada", "pausas.mp4"), duracaoBruto: n, duracao: n, fps: 60, tamanho: [216, 384], trechos: [{ bruto: [0, n], corte: 0 }], palavras: pal }));
  const r = rodar(p, "cortar.mjs", "entrada/pausas.mp4", "corte", "--reaproveitar", "base", "--fps", "60", "--lado", "720"); assert.ok(r.ok, r.texto.slice(-600));
  const c = ler(join(p, "projetos", "corte", "palavras.json")); assert.ok(c.trechos.length > 100, `${c.trechos.length} trechos`); assert.equal(c.fps, 60); assert.ok(c.duracao < n * 0.85, `${c.duracao} s`); assert.equal(c.palavras.length, n);
});

test("plano com erro: a mensagem é clara, sem rastro do Node", () => {
  const pasta = join(p, "projetos", "erro"); mkdirSync(pasta, { recursive: true }); cpSync(join(p, "projetos", "corte", "palavras.json"), join(pasta, "palavras.json"));
  const F = { formato: "13-reels-de-negocio" }, casos = [[{}, /Falta o formato/], [F, /nenhuma cena/], [{ ...F, cenas: [{ de: 0, tipo: "rosto" }, { de: 9999, tipo: "rosto" }] }, /palavra 9999/], [{ ...F, cenas: [{ de: 0, tipo: "rosto" }, { de: 9, tipo: "rosto" }, { de: 4, tipo: "rosto" }] }, /em ordem/], [{ ...F, cenas: [{ de: 0, tipo: "grafico", grafico: { tipo: "lista" } }] }, /sem uma informação/]];
  for (const [plano, diz] of casos) { writeFileSync(join(pasta, "plano.json"), JSON.stringify(plano)); const r = rodar(p, "montar.mjs", "erro"); assert.ok(!r.ok); assert.match(r.texto, diz); assert.doesNotMatch(r.texto, /at .*\.mjs:\d+:\d+/); }
});
