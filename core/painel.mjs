// Uso: node core/painel.mjs [--formato 15-zoom-na-palavra] [--sem-navegador] [--porta 4620]
// Abre a tela de escolha do EditAI no navegador, só neste computador, e espera a pessoa clicar em "Começar a edição".
// A última linha impressa diz o que houve: ESCOLHAS <arquivo> | CONVERSA (quer responder por escrito) | SEM_RESPOSTA (1 hora parada).
import { spawn, spawnSync } from "node:child_process";
import { createReadStream, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import http from "node:http";
import { basename, extname, join, relative } from "node:path";
import { contraste, coresDaMarca, LETRAS } from "./cores.mjs";
import { abrirGosto, apagarGosto, descrever } from "./gosto.mjs";
import { GRUPOS, lerFormatos } from "./formatos.mjs";
import { acharEstilo, falhar, gravarJson, lerJson, listarEstilos, MINHA, naSkill, RAIZ, TRABALHO } from "./util.mjs";

const opcao = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1] ?? ""; };
const PROJETOS = join(TRABALHO, "projetos"), ESCOLHAS = join(PROJETOS, "escolhas.json"), ULTIMA = join(MINHA, "ultima.json"), MUSICAS = join(PROJETOS, "_musicas"), IMAGENS = join(PROJETOS, "_imagens"), CLIPES = join(PROJETOS, "_clipes"), LOTE = join(PROJETOS, "lote.json"), ENTRADA = join(TRABALHO, "entrada");
// Fora do pacote, a gravação pode estar solta na pasta que a pessoa abriu.
const SOLTA = TRABALHO !== RAIZ, DO_PACOTE = ["entrada", "projetos", "saida"];
const VIDEO = /\.(mp4|mov|m4v|mkv|webm)$/i, AUDIO = /\.(mp3|wav|m4a|aac|flac)$/i, IMAGEM = /\.(png|jpe?g|webp)$/i, FONTE = /\.(woff2?|ttf|otf)$/i, FONTES = join(MINHA, "fontes"), VIVO = join(PROJETOS, "_vivo");

// O que cada formato pede além de uma gravação só.
const PEDE = {
  "02-react": [["video", "Você reagindo", "video"], ["segundo", "O vídeo que você comenta", "video"]],
  "09-podcast-multicam": [["video", "Primeira pessoa", "video"], ["segundo", "Segunda pessoa", "video"]],
  "10-reels-de-carrossel": [["carrossel", "As páginas do carrossel", "pasta"], ["video", "A narração", "som"]],
};
const SO_DEITADO = ["11", "12"], QUALQUER = ["09", "10"];
// "Do zero": cada nível parte de um formato, com o que muda anotado para quem monta.
const NIVEIS = { basico: "15-zoom-na-palavra", graficos: "17-tela-dividida-explicativa", completo: "13-reels-de-negocio", deitado: "12-youtube-explicativo" };
const TRILHAS = [["calma", "Calma"], ["eletronica", "Eletrônica"], ["energetica", "Energética"]].filter(([id]) => existsSync(join(RAIZ, "assets", "trilhas", id + ".mp3"))).map(([id, nome]) => ({ nome, arq: `assets/trilhas/${id}.mp3` }));
const MOVIMENTO = { cinema: { animacao: "fluida", transicao: "painel", cinema: true }, calmo: { animacao: "suave", transicao: "painel", cinema: false }, animado: { animacao: "pop", transicao: "painel", cinema: false }, direto: { animacao: "seca", transicao: "corte", cinema: false } };
const COR = /^#[0-9a-f]{6}$/i;
/** A aparência escolhida na tela, no formato que o motor entende. "e" traz estilo, cor, fundo, fonte, legenda e movimento. */
function aparencia(e) {
  const base = lerJson(acharEstilo(e.estilo) || acharEstilo("editai")), cor = COR.test(e.cor) ? e.cor.toLowerCase() : "", L = e.legenda || {}, r = {};
  if (["claro", "escuro"].includes(e.fundo)) r.cores = coresDaMarca(cor || base.cores.principal, e.fundo);
  else if (cor) r.cores = { principal: cor, secundaria: coresDaMarca(cor, contraste(base.cores.fundo, "#ffffff") < 4.5 ? "claro" : "escuro").secundaria };
  const pronta = LETRAS.find(([n]) => n === e.fonte), minha = FONTE.test(e.fonte || "") && existsSync(join(FONTES, basename(e.fonte)));
  if (pronta || minha) r.fontes = { titulo: e.fonte, ...((minha || pronta[1]) && { texto: e.fonte }) };
  const legenda = L.tipo === "sem" ? { mostrar: false } : { ...(["etiqueta", "cor", "sublinhado", "amarelo", "nenhum"].includes(L.tipo) && { destaque: L.tipo }), ...(L.tamanho === "grande" && { tamanho: 78, palavrasPorBloco: 2 }), ...(L.tamanho === "pequena" && { tamanho: 56 }) };
  if (Object.keys(legenda).length) r.legenda = legenda;
  return { ...r, ...MOVIMENTO[e.movimento] };
}
/** Guarda a aparência como um estilo da pessoa, fora da pasta do pacote. Devolve o nome do arquivo ou { erro }. */
function guardarEstilo(e, nome) {
  const id = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  if (!id || id === "minha-marca") return { erro: "Escreva o nome da sua marca." };
  if (acharEstilo(id) && !(e.estilo === id && listarEstilos().find((x) => x.id === id)?.meu)) return { erro: `Já existe um estilo chamado "${nome}". Use outro nome.` };
  const base = lerJson(acharEstilo(e.estilo) || acharEstilo("editai")), a = aparencia(e);
  const novo = { ...base, ...a, nome, descricao: "O seu estilo, criado no painel.", cores: { ...base.cores, ...a.cores }, fontes: { ...base.fontes, ...a.fontes }, legenda: { ...base.legenda, ...a.legenda } };
  mkdirSync(join(MINHA, "estilos"), { recursive: true }); gravarJson(join(MINHA, "estilos", id + ".json"), novo);
  return { id };
}
/** Prévia ao vivo: monta o exemplo do formato com a aparência da tela. Um pedido por vez, o mais novo vence. */
let montando = Promise.resolve();
const montarVivo = (e) => (montando = montando.then(() => new Promise((ok, erro) => {
  const f = formatos.find((x) => x.pasta === e.formato), modelo = f && join(RAIZ, "formats", f.pasta, "modelo.json");
  if (!modelo || !existsSync(modelo)) return erro(Error("Sem exemplo."));
  mkdirSync(VIVO, { recursive: true });
  gravarJson(join(VIVO, "plano.json"), { ...lerJson(modelo), mudo: true, estilo: acharEstilo(e.estilo) ? e.estilo : "editai", preferencias: aparencia(e) });
  const p = spawn(process.execPath, [join(RAIZ, "core", "modelo.mjs"), "_vivo"], { stdio: ["ignore", "ignore", "pipe"] }); let t = "";
  p.stderr.on("data", (c) => { t += c; }); p.on("error", erro); p.on("close", (n) => (n ? erro(Error(t.trim().split("\n").pop().slice(0, 300))) : ok()));
})).then(() => paginaViva(), (x) => { throw x; }));
const letraCss = LETRAS.map(([n]) => `@font-face{font-family:"${n}";src:url(/painel/letras/${n.toLowerCase().replaceAll(" ", "-")}.woff2);font-weight:100 900}`).join("");
const paginaViva = () => readFileSync(join(VIVO, "index.html"), "utf8").replace("<style>", `<style>${letraCss}`).replaceAll("assets/fonts/", "/vivo/assets/fonts/");
const formatos = lerFormatos().map(({ pasta, nome, n, num, objetivo, grave, pronto, video, deitado }) => {
  const dir = join(RAIZ, "formats", pasta, "estilos");
  return { pasta, nome, n, objetivo, grave: grave.replace(/[`*]/g, ""), pronto, video, deitado, grupo: GRUPOS.findIndex(([, a, b]) => num >= a && num <= b), pede: PEDE[pasta] || [["video", "Sua gravação", "video"]],
    para: QUALQUER.includes(n) ? "os dois" : SO_DEITADO.includes(n) ? "deitado" : "em pé", lote: !PEDE[pasta] && n !== "11", previas: existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".mp4")).map((f) => f.slice(0, -4)) : [] };
});
const fixo = opcao("formato");
if (fixo && !formatos.some((f) => f.pasta === fixo)) falhar(`O formato "${fixo}" não existe.`);

const guardados = (dir, re) => (existsSync(dir) ? readdirSync(dir).filter((f) => re.test(f)).map((f) => ({ nome: f, arq: relative(TRABALHO, join(dir, f)).replace(/\\/g, "/") })) : []);
const FALTAM = [...["ffmpeg", "ffprobe"].filter((p) => spawnSync(p, ["-version"]).error), ...(naSkill("hyperframes/scripts/plugin-cli.mjs") ? [] : ["HyperFrames"])];
const lidos = new Map();
function medir(arq) {
  const chave = arq + statSync(arq).mtimeMs;
  if (!lidos.has(chave)) {
    const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,avg_frame_rate:stream_side_data=rotation:format=duration", "-of", "json", arq], { encoding: "utf8" });
    let d = {};
    try { d = JSON.parse(r.stdout); } catch { /* sem ffprobe ou arquivo quebrado: aparece sem os dados */ }
    const v = d.streams?.find((s) => s.codec_type === "video"), girado = Math.abs(v?.side_data_list?.find((s) => s.rotation)?.rotation || 0) % 180 === 90;
    lidos.set(chave, { segundos: Math.round(+d.format?.duration || 0), deitado: v ? (girado ? v.height > v.width : v.width > v.height) : null, ...(v && { lado: Math.min(v.width, v.height), fps: (([a, b]) => (b ? a / b : 0))(String(v.avg_frame_rate).split("/").map(Number)) }) });
  }
  return lidos.get(chave);
}
function dados() {
  const ler = (dir, antes) => { try { return readdirSync(dir, { withFileTypes: true }).filter((e) => !e.name.startsWith(".")).map((e) => ({ nome: e.name, arq: antes + e.name, cheio: join(dir, e.name), arquivo: e.isFile(), pasta: e.isDirectory() })); } catch { return []; } };
  const itens = [...ler(ENTRADA, "entrada/"), ...(SOLTA ? ler(TRABALHO, "").filter((e) => !DO_PACOTE.includes(e.nome)) : [])];
  const arquivos = (re) => itens.filter((e) => e.arquivo && re.test(e.nome)).map((e) => ({ nome: e.nome, arq: e.arq, quando: statSync(e.cheio).mtimeMs, ...medir(e.cheio) })).sort((a, b) => b.quando - a.quando);
  const estilos = listarEstilos().flatMap(({ id, arq, meu }) => { try { const e = lerJson(arq); return [{ id, meu, nome: e.nome, descricao: e.descricao, cores: e.cores, pixel: e.visual === "pixel" }]; } catch { return []; } })
    .sort((a, b) => b.meu - a.meu || (b.id === "editai") - (a.id === "editai"));
  let ultima = null;
  try { ultima = lerJson(existsSync(ESCOLHAS) ? ESCOLHAS : ULTIMA); } catch { /* primeira vez */ }
  return { grupos: GRUPOS.map(([g]) => g), formatos, estilos, fixo, ultima, videos: arquivos(VIDEO), sons: arquivos(AUDIO),
    pastas: itens.filter((e) => e.pasta).map((e) => ({ nome: e.nome, arq: e.arq, paginas: ler(e.cheio, "").filter((f) => IMAGEM.test(f.nome)).length })).filter((p) => p.paginas),
    trilhas: TRILHAS, musicas: guardados(MUSICAS, AUDIO), fontes: existsSync(FONTES) ? readdirSync(FONTES).filter((f) => FONTE.test(f)) : [], imagens: guardados(IMAGENS, IMAGEM), clipes: guardados(CLIPES, VIDEO), gosto: abrirGosto().regras.map(descrever), loteAberto: loteAberto(), faltam: FALTAM };
}

/** Quantos vídeos de um lote anterior ainda não terminaram. */
function loteAberto() { try { return lerJson(LOTE).videos.filter((v) => !["exportado", "falhou"].includes(v.estado)).length; } catch { return 0; } }

const texto = (v, max) => String(v || "").trim().slice(0, max);
function conferir(e) {
  const d = dados(), listas = { video: d.videos, pasta: d.pastas, som: [...d.sons, ...d.videos] };
  const pedidos = Array.isArray(e.videos) ? e.videos.slice(0, 50) : [];
  if (!pedidos.length) return "Escolha a gravação.";
  if (!["formato", "zero"].includes(e.caminho)) return "Escolha como quer editar.";
  if (e.caminho === "zero" && !NIVEIS[e.nivel]) return "Escolha quanta edição você quer.";
  const estiloExiste = (x) => x === "minha-marca" || d.estilos.some((s) => s.id === x), videos = [];
  for (const v of pedidos) {
    const gravacao = d.videos.find((x) => x.arq === v.video), pasta = v.formato || (e.caminho === "zero" ? NIVEIS[gravacao?.deitado ? "deitado" : e.nivel] : e.formato), f = formatos.find((x) => x.pasta === pasta);
    if (!f) return "Escolha um formato.";
    if (pedidos.length > 1 && !f.lote) return `O formato ${f.nome} é feito com um vídeo por vez.`;
    const usados = {};
    for (const [chave, nome, tipo] of f.pede) {
      if (!listas[tipo].some((x) => x.arq === v[chave])) return `Falta escolher: ${nome.toLowerCase()}.`;
      usados[chave] = v[chave];
    }
    if (usados.segundo && usados.segundo === usados.video) return "Escolha dois vídeos diferentes.";
    const estilo = v.estilo || e.estilo;
    if (!estiloExiste(estilo)) return "Escolha um estilo.";
    const k = +e.exportacao?.lado, lado = [720, 1080, 2160].includes(k) ? k : 1080, fps = [24, 30, 60].includes(+e.exportacao?.fps) ? +e.exportacao.fps : 30, longo = Math.round(lado * 16 / 9);
    if (v.voz && (![...d.sons, ...d.musicas].some((x) => x.arq === v.voz) || v.voz === v.video)) return "Não achei o áudio do microfone.";
    if (v.voz && v.voz === e.musica) return "O mesmo áudio está marcado como voz e como música. Escolha um dos dois.";
    videos.push({ ...usados, ...(v.voz && { voz: v.voz }), formato: f.pasta, nomeDoFormato: f.nome, estilo, observacoes: texto(v.observacoes, 1000),
      exportacao: { lado, tamanho: f.deitado ? `${longo}x${lado}` : `${lado}x${longo}`, fps, opcoes: `--fps ${fps}` + (lado === 2160 ? ` --resolution ${f.deitado ? "landscape" : "portrait"}-4k` : ""), ...(lado === 720 && { reduzirPara: f.deitado ? "1280:720" : "720:1280" }) } });
  }
  if (new Set(videos.map((v) => v.video)).size < videos.length) return "O mesmo vídeo foi marcado duas vezes.";
  if (e.musica && ![...d.trilhas, ...d.sons, ...d.musicas].some((m) => m.arq === e.musica)) return "Não achei essa música.";
  if (e.cor && !COR.test(e.cor)) return "Escolha a cor da sua marca de novo.";
  const L = e.legenda || {}, guardar = e.estilo === "minha-marca" ? !e.mandar : !!e.guardar, novo = guardar ? guardarEstilo(e, texto(e.nomeMarca, 40)) : null;
  if (novo?.erro) return novo.erro;
  // Virou um estilo: os vídeos usam o arquivo novo e a aparência não se repete nas preferências.
  if (novo) for (const v of videos) if (v.estilo === e.estilo) v.estilo = novo.id;
  const preferencias = { musica: e.musica || "", ...(e.efeitos === "baixos" && { efeitosSonoros: 0.2 }), ...(e.efeitos === "principais" && { soPrincipais: true }), ...(e.efeitos === "sem" && { efeitosSonoros: 0 }), ...(!novo && e.estilo !== "minha-marca" && aparencia(e)) };
  const arroba = texto(e.arroba, 60).replace(/^@+/, ""), cortes = videos[0].formato.startsWith("11") ? { quantos: [3, 5, 10].includes(+e.cortes?.quantos) ? +e.cortes.quantos : 5, duracao: ["até 30 s", "30 a 60 s", "60 a 90 s"].includes(e.cortes?.duracao) ? e.cortes.duracao : "30 a 60 s" } : null;
  const lote = videos.length > 1 && { lote: { aprovacao: e.lote?.aprovacao === "tudo" ? "tudo" : "cada", juntos: [1, 2, 3].includes(+e.lote?.juntos) ? +e.lote.juntos : 1 } };
  return { caminho: e.caminho, ...(e.caminho === "zero" && { nivel: e.nivel }), ...lote, videos, preferencias, arroba: arroba ? "@" + arroba : "", ...(cortes && { cortes }), imagens: (Array.isArray(e.imagens) ? e.imagens : []).filter((a) => d.imagens.some((x) => x.arq === a)),
    clipes: (Array.isArray(e.clipes) ? e.clipes : []).filter((a) => d.clipes.some((x) => x.arq === a)), conferirNaInternet: !!e.fatos, observacoes: texto(e.observacoes, 4000), painel: { formato: e.formato || "", estilo: novo?.id || e.estilo, musica: e.musica || "", efeitos: e.efeitos || "estilo", cor: novo ? "" : e.cor || "", fundo: novo ? "" : e.fundo || "", fonte: novo ? "" : e.fonte || "", legenda: { tipo: (!novo && L.tipo) || "estilo", tamanho: (!novo && L.tamanho) || "estilo" }, movimento: (!novo && e.movimento) || "estilo", exportacao: { lado: +e.exportacao?.lado || 1080, fps: +e.exportacao?.fps || 30 }, fatos: !!e.fatos } };
}

const TIPO = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4" };
// A página só alcança estes arquivos; qualquer outro endereço responde "não existe".
function achar(caminho) {
  const p = decodeURIComponent(caminho).slice(1) || "painel/index.html";
  if (p.includes("..") || p.includes("\\")) return null;
  // Fontes da pessoa e as que a prévia ao vivo copiou.
  const [, onde, nome] = /^(vivo\/assets\/fonts|minhas-fontes)\/([^/]+)$/.exec(p) || [];
  if (nome) { const f = join(onde === "minhas-fontes" ? FONTES : join(VIVO, "assets", "fonts"), nome); return FONTE.test(nome) && existsSync(f) ? f : null; }
  const doVideo = (/^(entrada|projetos\/_musicas)\/[^/]+$/.test(p) && (VIDEO.test(p) || AUDIO.test(p))) || (/^projetos\/_imagens\/[^/]+$/.test(p) && IMAGEM.test(p)) || (SOLTA && /^[^/.][^/]*$/.test(p) && (VIDEO.test(p) || AUDIO.test(p)));
  const livre = doVideo || /^(painel\/[\w-]+\.(html|css|js)|painel\/letras\/[\w-]+\.woff2|core\/cores\.mjs)$/.test(p) || /^assets\/(marca-editai\.svg|fonts\/[\w-]+\.woff2|trilhas\/[\w-]+\.mp3)$/.test(p) || /^formats\/[\w-]+\/(preview\.mp4|capa\.jpg|estilos\/[\w-]+\.(mp4|jpg))$/.test(p);
  const arq = join(doVideo ? TRABALHO : RAIZ, p);
  return livre && existsSync(arq) && statSync(arq).isFile() ? arq : null;
}
function enviar(req, res, arq) {
  const total = statSync(arq).size, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ""), cab = { "Content-Type": TIPO[extname(arq).toLowerCase()] || "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
  let a = 0, b = total - 1;
  if (m && (m[1] || m[2])) { a = m[1] ? +m[1] : Math.max(0, total - m[2]); if (m[1] && m[2]) b = Math.min(+m[2], b); }
  if (a > b) { res.writeHead(416, { "Content-Range": `bytes */${total}` }); return res.end(); }
  res.writeHead(m ? 206 : 200, { ...cab, "Content-Length": b - a + 1, ...(m && { "Content-Range": `bytes ${a}-${b}/${total}` }) });
  const s = createReadStream(arq, { start: a, end: b });
  s.on("error", () => res.destroy()); res.on("close", () => s.destroy()); s.pipe(res);
}
const json = (res, n, o) => { res.writeHead(n, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); };
const sair = (linha, cod) => { console.log(linha); setTimeout(() => process.exit(cod), 300); };

const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost"), daqui = `localhost:${servidor.address().port}`;
  // Outro site aberto no navegador não pode falar com o painel.
  if (req.headers.host !== daqui || (req.headers.origin && req.headers.origin !== "http://" + daqui)) { res.writeHead(403); return res.end(); }
  if (req.method === "GET") {
    if (url.pathname === "/api/dados") return json(res, 200, dados());
    let arq = null;
    try { arq = achar(url.pathname); } catch { /* endereço malformado */ }
    if (!arq) { res.writeHead(404); return res.end(); }
    return enviar(req, res, arq);
  }
  if (req.method !== "POST") { res.writeHead(405); return res.end(); }
  if (url.pathname === "/api/gosto") { const n = url.searchParams.get("n"); return json(res, apagarGosto(n === "tudo" ? n : Number(n)) ? 200 : 400, {}); }
  if (url.pathname === "/api/conversa") { json(res, 200, {}); return sair("CONVERSA", 0); }
  if (url.pathname === "/api/arquivo") {
    // tipo: [pasta, o que aceita, peso máximo em MB, aviso]. Nunca substitui um arquivo que já existe.
    const [dir, re, mb, aviso] = { musica: [MUSICAS, AUDIO, 200, "Use um áudio: MP3, WAV, M4A, AAC ou FLAC."], imagem: [IMAGENS, IMAGEM, 30, "Use uma imagem: PNG, JPG ou WEBP."], clipe: [CLIPES, VIDEO, 2000, "Use um vídeo: MP4, MOV, M4V, MKV ou WEBM."], fonte: [FONTES, FONTE, 10, "Use um arquivo de fonte: WOFF2, WOFF, TTF ou OTF."], gravacao: [ENTRADA, VIDEO, 8000, "Use um vídeo: MP4, MOV, M4V, MKV ou WEBM."] }[url.searchParams.get("tipo")] || [];
    const nome = basename(url.searchParams.get("nome") || "").replace(/[^\p{L}\p{N}._ -]/gu, "").replace(/^\.+/, "").slice(-100);
    if (!dir || !re.test(nome)) return json(res, 400, { erro: aviso || "Não aceito esse arquivo." });
    mkdirSync(dir, { recursive: true });
    let alvo = join(dir, nome);
    for (let i = 2; existsSync(alvo); i++) alvo = join(dir, nome.replace(/(\.\w+)$/, ` ${i}$1`));
    const s = createWriteStream(alvo, { flags: "wx" }), fim = (erro) => { req.unpipe(s); s.destroy(); rmSync(alvo, { force: true }); if (!res.headersSent) json(res, 400, { erro }); };
    let peso = 0;
    req.on("data", (c) => { peso += c.length; if (peso > mb * 1e6 && !res.headersSent) fim(`Esse arquivo passa de ${mb} MB.`); });
    req.on("aborted", () => fim("O envio parou no meio."));
    s.on("error", () => fim("Não consegui guardar o arquivo."));
    s.on("finish", () => { if (!res.headersSent) json(res, 200, { arq: relative(TRABALHO, alvo).replace(/\\/g, "/"), nome: basename(alvo) }); });
    return req.pipe(s);
  }
  if (url.pathname === "/api/vivo") {
    let corpo = "";
    req.on("data", (c) => { corpo += c; if (corpo.length > 1e4) req.destroy(); });
    return req.on("end", () => {
      let e; try { e = JSON.parse(corpo); } catch { return json(res, 400, { erro: "Pedido quebrado." }); }
      montarVivo(e).then((h) => { res.writeHead(200, { "Content-Type": TIPO[".html"], "Cache-Control": "no-store" }); res.end(h); }, (x) => { montando = Promise.resolve(); json(res, 400, { erro: x.message }); });
    });
  }
  if (url.pathname === "/api/pronto") {
    let corpo = "";
    req.on("data", (c) => { corpo += c; if (corpo.length > 1e5) req.destroy(); });
    return req.on("end", () => {
      let r;
      try { r = conferir(JSON.parse(corpo)); } catch { r = "Não entendi as escolhas. Atualize a página e tente de novo."; }
      if (typeof r === "string") return json(res, 400, { erro: r });
      mkdirSync(PROJETOS, { recursive: true }); mkdirSync(MINHA, { recursive: true });
      gravarJson(ESCOLHAS, r); gravarJson(ULTIMA, r); json(res, 200, {}); sair("ESCOLHAS projetos/escolhas.json", 0);
    });
  }
  res.writeHead(404); res.end();
});
const portas = opcao("porta") ? [+opcao("porta")] : [4620, 4621, 4622, 4623, 4624, 0];
function abrir(i) {
  servidor.once("error", (e) => (e.code === "EADDRINUSE" && i + 1 < portas.length ? abrir(i + 1) : falhar("Não consegui abrir o painel: " + e.message)));
  servidor.listen(portas[i], "127.0.0.1");
}
servidor.once("listening", () => {
  const url = `http://localhost:${servidor.address().port}/`;
  console.log("PAINEL " + url);
  if (process.argv.includes("--sem-navegador")) return;
  const [cmd, ...a] = process.platform === "win32" ? ["cmd", "/c", "start", "", url] : [process.platform === "darwin" ? "open" : "xdg-open", url];
  spawn(cmd, a, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
});
abrir(0);
setTimeout(() => sair("SEM_RESPOSTA", 2), 3600e3).unref();
