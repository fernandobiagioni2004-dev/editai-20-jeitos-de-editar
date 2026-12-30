// Em que passo está cada edição, para outra conversa continuar dali. O corte, a montagem e a exportação anotam sozinhos.
// Uso: node core/andamento.mjs ver [nome]
//      node core/andamento.mjs passo <nome> <corte|plano|montagem|conferencia|previa|aprovado|exportado>
//      node core/andamento.mjs ajuste <nome> "o que a pessoa pediu" [gosto|video]
//      node core/andamento.mjs decisao <nome> "o que foi decidido e por quê"
//      node core/andamento.mjs relatorio <nome>
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { comTrava, falhar, gravarJson, lerJson, pastaProjeto, TRABALHO } from "./util.mjs";

export const PASSOS = ["corte", "plano", "montagem", "conferencia", "previa", "aprovado", "exportado"];
const FALTA = { corte: "escrever o plano", plano: "montar", montagem: "conferir os quadros", conferencia: "abrir a prévia", previa: "receber a aprovação ou os ajustes", aprovado: "exportar", exportado: "nada: está pronto" };
const arq = (nome) => join(pastaProjeto(nome), "andamento.json");
export const lerAndamento = (nome) => { try { return lerJson(arq(nome)); } catch { return { passo: null, ajustes: [], decisoes: [] }; } };
export function anotar(nome, passo, mais = {}) {
  if (!existsSync(pastaProjeto(nome))) return;
  mexer(nome, (a) => ({ ...a, passo, quando: new Date().toISOString(), [passo]: { ...a[passo], ...mais, quando: new Date().toISOString() } }));
}
function mexer(nome, fn) { comTrava(arq(nome) + ".trava", () => { gravarJson(arq(nome), fn(lerAndamento(nome))); relatorio(nome); }); }
/** O que falta, contando com o que já existe na pasta e com pedido feito depois do último passo. */
function falta(n, a) {
  const u = a.ajustes?.at(-1);
  if (u && a.passo && a.passo !== "corte" && u.quando > a.quando) return `aplicar o último pedido e montar de novo`;
  if (a.passo === "corte" && existsSync(join(pastaProjeto(n), "plano.json"))) return "conferir o plano, que já existe, e montar";
  return FALTA[a.passo] || "cortar";
}
const ler = (p) => (existsSync(p) ? lerJson(p) : null);
/** Resumo da edição para guardar junto do projeto. */
export function relatorio(nome) {
  const pasta = pastaProjeto(nome), a = lerAndamento(nome), c = ler(join(pasta, "palavras.json")), p = ler(join(pasta, "plano.json")), o = ler(join(pasta, "origens.json")) || [], q = ler(join(pasta, "conferencia.json")), L = (t, l) => (l.length ? [`\n## ${t}\n`, ...l.map((x) => `- ${x}`)] : []);
  const txt = [`# ${p?.titulo || nome}\n`, `Formato: ${p?.formato || "não definido"}. Estilo: ${p?.estilo || "editai"}. Passo atual: ${a.passo || "não começou"}.`,
    ...(c ? L("Corte", [`De ${c.duracaoBruto} s para ${c.duracao} s, em ${c.trechos.length} trechos, ${c.tamanho?.join(" x ") || ""} a ${c.fps || 30} quadros.`, ...(c.opcoes?.remover ? [`Trechos tirados, em segundos da gravação: ${c.opcoes.remover}.`] : []), ...(c.microfone ? [`Voz do microfone, com diferença de ${c.microfone.segundos} s para a câmera.`] : []), ...(c.limpeza ? ["Ruído de fundo reduzido."] : []), ...(c.avisos || [])]) : []),
    ...L("Decisões", (a.decisoes || []).map((x) => x.texto)), ...L("Ajustes pedidos", (a.ajustes || []).map((x) => `${x.texto}${x.tipo === "gosto" ? " (guardado para os próximos)" : ""}`)),
    ...L("Imagens, clipes e páginas usados", o.map((x) => `${x.arquivo}: ${x.origem}${x.licenca ? ` (${x.licenca})` : ""}${x.quando ? `, em ${x.quando.slice(0, 10)}` : ""}`)), ...(q ? L(a.passo === "exportado" ? "Conferência do vídeo pronto" : "Conferência da última exportação (antes das mudanças)", q.itens.map((x) => `${x.ok ? "ok" : "FALHOU"}: ${x.nome}. ${x.detalhe}`)) : [])].join("\n") + "\n";
  writeFileSync(join(pasta, "relatorio.md"), txt); return txt;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [acao = "ver", nome, texto, tipo] = process.argv.slice(2), dir = join(TRABALHO, "projetos");
  if (nome && !existsSync(pastaProjeto(nome))) falhar(`O projeto "${nome}" não existe.`);
  if (acao === "ver") {
    const l = (nome ? [nome] : existsSync(dir) ? readdirSync(dir).filter((n) => !/^[_.]/.test(n) && existsSync(arq(n))) : []).map((n) => ({ n, a: lerAndamento(n) }));
    console.log(l.length ? l.map(({ n, a }) => `${n}: parou em "${a.passo || "nada feito"}". Falta ${falta(n, a)}.${a.ajustes?.length ? ` Último pedido: ${a.ajustes.at(-1).texto}` : ""}`).join("\n") : "Nenhuma edição em andamento.");
  } else if (!nome) falhar("Diga o nome do projeto.");
  else if (acao === "passo") { if (!PASSOS.includes(texto)) falhar(`O passo precisa ser: ${PASSOS.join(", ")}.`); anotar(nome, texto); }
  else if (["ajuste", "decisao"].includes(acao)) { if (!texto) falhar("Escreva o texto."); const k = acao === "ajuste" ? "ajustes" : "decisoes"; mexer(nome, (a) => ({ ...a, [k]: [...(a[k] || []), { texto: texto.slice(0, 500), ...(acao === "ajuste" && { tipo: tipo === "gosto" ? "gosto" : "video" }), quando: new Date().toISOString() }] })); }
  else if (acao === "relatorio") console.log(relatorio(nome));
  else falhar("Use ver, passo, ajuste, decisao ou relatorio.");
}
