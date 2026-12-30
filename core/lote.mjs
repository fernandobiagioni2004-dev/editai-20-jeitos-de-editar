// Vários vídeos de uma vez, com retomada. O estado fica em projetos/lote.json.
// Uso: node core/lote.mjs preparar                      cria a fila com projetos/escolhas.json (um lote pela metade não é apagado)
//      node core/lote.mjs estado                        mostra a fila
//      node core/lote.mjs retomar                       volta um passo no que parou no meio e diz qual é o próximo
//      node core/lote.mjs marcar <projeto> <estado> [motivo]
//      node core/lote.mjs resumo                        o que ficou pronto e o que falhou
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statfsSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { acharArquivo, comTrava, falhar, gravarJson, lerJson, TRABALHO } from "./util.mjs";

const DIR = join(TRABALHO, "projetos"), ARQ = join(DIR, "lote.json"), TRAVA = join(DIR, "lote.trava");
export const ESTADOS = ["na fila", "editando", "pronto para ver", "aprovado", "exportando", "exportado", "falhou"];
const VOLTA = { editando: "na fila", exportando: "aprovado" }, FIM = ["exportado", "falhou"];
const ler = () => (existsSync(ARQ) ? lerJson(ARQ) : null);
/** Uma gravação por vez: dois agentes mudando a fila ao mesmo tempo não se apagam. */
const mudar = (fn) => comTrava(TRAVA, () => { const l = ler() ?? falhar("Não há lote. Rode: node core/lote.mjs preparar"); fn(l); gravarJson(ARQ, l); return l; });
const linha = (v) => `${String(v.n).padStart(2)}. ${v.projeto}: ${v.estado}${v.motivo ? ` (${v.motivo})` : ""}`;
const proximo = (l) => l.videos.find((v) => v.estado === "aprovado") ?? l.videos.find((v) => v.estado === "na fila");
function diz(l) {
  const p = proximo(l), ver = l.videos.filter((v) => v.estado === "pronto para ver");
  return l.videos.map(linha).join("\n") + "\n" + (p ? `PROXIMO ${p.projeto} ${p.estado === "aprovado" ? "exportar" : "editar"}` : ver.length ? `ESPERANDO aprovação: ${ver.map((v) => v.projeto).join(", ")}` : "FIM");
}

function preparar() {
  const e = existsSync(join(DIR, "escolhas.json")) ? lerJson(join(DIR, "escolhas.json")) : falhar("Falta projetos/escolhas.json. Abra o painel primeiro."), velho = ler();
  if (velho?.videos.some((v) => !FIM.includes(v.estado))) {
    if (velho.escolhas === JSON.stringify(e.videos)) return console.log("Este lote já está em andamento.\n" + diz(velho));
    if (!process.argv.includes("--substituir")) falhar(`Já existe um lote pela metade:\n${velho.videos.map(linha).join("\n")}\nPara continuar: node core/lote.mjs retomar. Para deixar de lado (os projetos ficam): node core/lote.mjs preparar --substituir`);
  }
  if (!e.videos?.length) falhar("As escolhas do painel são de um vídeo só. O lote é para vários: abra o painel e escolha todos.");
  const usados = new Set(), videos = e.videos.map((v, i) => {
    const base = basename(v.video || v.carrossel, extname(v.video || "")).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "video"; let p = base;
    for (let k = 2; usados.has(p) || existsSync(join(DIR, p)); k++) p = `${base}-${k}`; // nunca por cima de um projeto que já existe
    usados.add(p); const arq = acharArquivo(v.video); let motivo;
    if (!arq) motivo = "a gravação sumiu da pasta"; else { let m; try { m = medirLeve(arq); } catch { m = null; } if (!m?.duracao) motivo = "o arquivo está quebrado ou não é um vídeo"; }
    return { n: i + 1, projeto: p, ...v, estado: motivo ? "falhou" : "na fila", ...(motivo && { motivo }) };
  });
  const bytes = videos.filter((v) => v.estado !== "falhou").reduce((s, v) => s + statSync(acharArquivo(v.video)).size, 0), quatro = videos.some((v) => /4k/.test(v.exportacao?.opcoes || "")), precisa = Math.max(3, (bytes * (quatro ? 6 : 4)) / 1e9 + 2), d = statfsSync(DIR), livre = (d.bavail * d.bsize) / 1e9;
  if (livre < precisa) falhar(`O lote precisa de uns ${precisa.toFixed(0)} GB livres e há ${livre.toFixed(0)} GB. Libere espaço ou marque menos vídeos.`);
  const l = { criado: new Date().toISOString(), aprovacao: e.lote?.aprovacao || "cada", juntos: e.lote?.juntos || 1, escolhas: JSON.stringify(e.videos), comum: Object.fromEntries(Object.entries(e).filter(([k]) => !["videos", "painel", "lote"].includes(k))), videos };
  mkdirSync(DIR, { recursive: true }); gravarJson(ARQ, l);
  console.log(`Lote com ${videos.length} vídeos. ${l.aprovacao === "tudo" ? "Exportar tudo direto, sem esperar aprovação" : "Aprovar um por um"}; ${l.juntos > 1 ? `até ${l.juntos} edições ao mesmo tempo` : "um por vez"}.\n${diz(l)}`);
}
/** Não encerra tudo por causa de um arquivo quebrado. */
const medirLeve = (arq) => { const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width:format=duration", "-of", "json", arq], { encoding: "utf8" }), d = JSON.parse(r.stdout || "{}"); return { duracao: d.streams?.length ? Number(d.format?.duration) || 0 : 0 }; };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [acao, projeto, estado, ...motivo] = process.argv.slice(2);
  if (acao === "preparar") { mkdirSync(DIR, { recursive: true }); comTrava(TRAVA, preparar); }
  else if (acao === "estado") console.log(diz(ler() ?? falhar("Não há lote.")));
  else if (acao === "retomar") console.log(diz(mudar((l) => { for (const v of l.videos) if (VOLTA[v.estado]) { v.estado = VOLTA[v.estado]; v.retomado = (v.retomado || 0) + 1; } })));
  else if (acao === "marcar") {
    if (!ESTADOS.includes(estado)) falhar(`O estado precisa ser: ${ESTADOS.join(", ")}.`);
    if (estado === "falhou" && !motivo.length) falhar("Diga o motivo da falha.");
    console.log(diz(mudar((l) => { const v = l.videos.find((x) => x.projeto === projeto) ?? falhar(`"${projeto}" não está no lote.`); v.estado = estado; v.quando = new Date().toISOString(); if (motivo.length) v.motivo = motivo.join(" ").slice(0, 300); else delete v.motivo; })));
  } else if (acao === "resumo") { const l = ler() ?? falhar("Não há lote."), q = (e) => l.videos.filter((v) => v.estado === e); console.log(`${q("exportado").length} de ${l.videos.length} exportados.${q("falhou").length ? `\nFalharam:\n${q("falhou").map(linha).join("\n")}` : ""}${l.videos.some((v) => !FIM.includes(v.estado)) ? `\nFaltam:\n${l.videos.filter((v) => !FIM.includes(v.estado)).map(linha).join("\n")}` : ""}`); }
  else falhar("Use preparar, estado, retomar, marcar ou resumo.");
}
