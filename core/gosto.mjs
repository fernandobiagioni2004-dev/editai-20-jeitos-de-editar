// O que a pessoa gosta e quer em todos os vídeos. Fica em .editai/gosto.json, na pasta pessoal.
// Uso: node core/gosto.mjs ver
//      node core/gosto.mjs guardar legenda.tamanho=78 [efeitosSonoros=0.2] [--formato 13-reels-de-negocio | --estilo editai]
//      node core/gosto.mjs nota "Prefere cortes rápidos e sem música" [--formato ... | --estilo ...]
//      node core/gosto.mjs apagar <número da lista | tudo>
// Quem vence, do mais fraco ao mais forte: formato, estilo, gosto (geral, do formato, do estilo) e as preferências do vídeo.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { acharEstilo, falhar, gravarJson, lerJson, MINHA, RAIZ } from "./util.mjs";

const ARQ = join(MINHA, "gosto.json");
const num = (a, b) => (v) => typeof v === "number" && v >= a && v <= b, um = (...l) => (v) => l.includes(v), sim = (v) => typeof v === "boolean", cor = (v) => /^#[0-9a-f]{6}$/i.test(v);
// Só o que o motor obedece, com limites que não quebram a tela.
const ACEITA = { pausa: num(0.15, 1), zoom: num(1, 1.5), efeitosSonoros: num(0, 1), soPrincipais: sim, volumeMusica: num(0, 0.6), animacao: um("suave", "pop", "seca", "fluida"), transicao: um("painel", "corte"), cinema: sim, barraDeProgresso: sim, sombra: num(0, 1),
  "legenda.tamanho": num(44, 90), "legenda.palavrasPorBloco": num(1, 6), "legenda.destaque": um("etiqueta", "cor", "sublinhado", "amarelo", "nenhum"), "legenda.mostrar": sim, "legenda.caixa": sim, "legenda.caixaAlta": sim, "cores.principal": cor, "cores.secundaria": cor };
const NOMES = { pausa: "pausa mínima que é cortada (s)", zoom: "força do zoom", efeitosSonoros: "volume dos efeitos", soPrincipais: "só os efeitos principais", volumeMusica: "volume da música", animacao: "movimento", transicao: "troca de cena", cinema: "câmera viva", barraDeProgresso: "barra de progresso", sombra: "sombra sobre a gravação", "legenda.tamanho": "tamanho da legenda", "legenda.palavrasPorBloco": "palavras por vez na legenda", "legenda.destaque": "destaque da legenda", "legenda.mostrar": "mostrar legenda", "legenda.caixa": "legenda com tarja", "legenda.caixaAlta": "legenda em maiúsculas", "cores.principal": "cor principal", "cores.secundaria": "cor secundária" };

export const abrirGosto = () => { try { return { regras: [], ...lerJson(ARQ) }; } catch { return { regras: [] }; } };
/** As regras que valem para este formato e estilo, já juntas. Sem formato nem estilo, só as gerais. */
export function lerGosto(formato, estilo) {
  const r = {};
  if (process.env.EDITAI_SEM_GOSTO) return r;
  const vale = abrirGosto().regras.filter((x) => x.chave && ACEITA[x.chave]?.(x.valor));
  for (const x of [...vale.filter((q) => !q.formato && !q.estilo), ...vale.filter((q) => q.formato && q.formato === formato), ...vale.filter((q) => q.estilo && q.estilo === estilo)]) { const [a, b] = x.chave.split("."); b ? (r[a] = { ...r[a], [b]: x.valor }) : (r[a] = x.valor); }
  return r;
}
export const descrever = (x) => (x.nota ?? `${NOMES[x.chave]}: ${x.valor === true ? "sim" : x.valor === false ? "não" : x.valor}`) + (x.formato ? ` (só no formato ${x.formato})` : x.estilo ? ` (só no estilo ${x.estilo})` : "");
export function apagarGosto(n) {
  const g = abrirGosto();
  if (n === "tudo") g.regras = []; else if (g.regras[n]) g.regras.splice(n, 1); else return false;
  mkdirSync(MINHA, { recursive: true }); gravarJson(ARQ, g); return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), onde = {};
  for (const k of ["formato", "estilo"]) { const i = args.indexOf("--" + k); if (i >= 0) [, onde[k]] = args.splice(i, 2); }
  if (onde.formato && !existsSync(join(RAIZ, "formats", onde.formato, "config.json"))) falhar(`O formato "${onde.formato}" não existe.`);
  if (onde.estilo && !acharEstilo(onde.estilo)) falhar(`O estilo "${onde.estilo}" não existe.`);
  const [acao = "ver", ...r] = args, g = abrirGosto(), igual = (x, y) => (x.formato || "") === (y.formato || "") && (x.estilo || "") === (y.estilo || "");
  if (acao === "guardar") {
    if (!r.length) falhar("Diga o que guardar. Ex.: node core/gosto.mjs guardar legenda.tamanho=78");
    for (const p of r) {
      const i = p.indexOf("="), chave = p.slice(0, i), txt = p.slice(i + 1), valor = txt === "true" ? true : txt === "false" ? false : txt !== "" && !isNaN(txt) ? +txt : txt;
      if (!ACEITA[chave]) falhar(`Não sei guardar "${chave}". Aceito: ${Object.keys(ACEITA).join(", ")}. Para outra coisa, use "nota".`);
      if (!ACEITA[chave](valor)) falhar(`O valor "${txt}" não serve para ${NOMES[chave]}.`);
      g.regras = [...g.regras.filter((x) => !(x.chave === chave && igual(x, onde))), { chave, valor, ...onde }];
    }
  } else if (acao === "nota") { const nota = r.join(" ").trim().slice(0, 300); if (!nota) falhar("Escreva a nota."); if (!g.regras.some((x) => x.nota === nota && igual(x, onde))) g.regras.push({ nota, ...onde }); }
  else if (acao === "apagar") { if (!apagarGosto(r[0] === "tudo" ? "tudo" : Number(r[0]) - 1)) falhar("Esse número não está na lista."); }
  else if (acao !== "ver") falhar("Use ver, guardar, nota ou apagar.");
  if (["guardar", "nota"].includes(acao)) { mkdirSync(MINHA, { recursive: true }); gravarJson(ARQ, g); }
  const l = abrirGosto().regras;
  console.log(l.length ? "Preferências guardadas:\n" + l.map((x, i) => `  ${i + 1}. ${descrever(x)}`).join("\n") : "Nenhuma preferência guardada.");
}
