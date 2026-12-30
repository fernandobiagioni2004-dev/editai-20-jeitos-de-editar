import { contraste, LETRAS, some } from "/core/cores.mjs";
const $ = (s) => document.querySelector(s);
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
// Todo texto entra como texto: nome de arquivo nunca vira código na página.
function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k === "aria") for (const a in v) e.setAttribute("aria-" + a, v[a]); else if (k === "k") e.dataset.k = v; else if (k === "style") e.style.cssText = v; else if (v !== undefined) e[k] = v;
  e.append(...filhos.flat(9).filter((f) => f != null && f !== false && f !== ""));
  return e;
}
const url = (arq) => "/" + arq.split("/").map(encodeURIComponent).join("/");
const tempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const nomeDe = (arq) => (arq || "").split("/").pop();
const ler = async () => (await fetch("/api/dados")).json();

let D = await ler();
const E = { quantos: "um", video: null, marcados: [], porVideo: {}, segundo: null, carrossel: null, narracao: null, caminho: D.fixo ? "formato" : null, formato: D.fixo, nivel: null, estilo: null,
  musica: "", querMusica: false, efeitos: "estilo", cor: "", fundo: "", fonte: "", nomeMarca: "", mandar: false, guardar: false, legenda: { tipo: "estilo", tamanho: "estilo" }, movimento: "estilo", cortes: { quantos: 5, duracao: "30 a 60 s" }, exportacao: { lado: 1080, fps: 30 }, fatos: false, imagens: [], clipes: [], voz: "", lote: { aprovacao: "cada", juntos: 1 }, arroba: D.ultima?.arroba || "", observacoes: "" };
let grupo = -1, todos = false, enviando = 0;
if (D.videos.length === 1) E.video = D.videos[0].arq;

const F = (p = E.formato) => D.formatos.find((f) => f.pasta === p);
const V = (a) => D.videos.find((v) => v.arq === a);
const lote = () => E.quantos === "varios";
const escolhidos = () => (lote() ? E.marcados : [E.video]).filter(Boolean);
const deitado = () => { const v = escolhidos().map(V); return v.length && v.every((x) => x?.deitado) ? true : v.some((x) => x?.deitado) ? null : v.length ? false : null; };
const serve = (f, d = deitado()) => (!lote() || f.lote) && (d === null || f.para === "os dois" || (f.para === "deitado") === d);
const ESTILO = (id) => (id === "minha-marca" ? { id, nome: "Minha marca" } : D.estilos.find((s) => s.id === id));
const NIVEL = { basico: ["Básico", "Corte das pausas, legenda e zoom nas palavras fortes. Só você na tela.", "15-zoom-na-palavra"], graficos: ["Com gráficos", "Tudo do básico, com a explicação desenhada em cima e você embaixo.", "17-tela-dividida-explicativa"], completo: ["Completo", "Alterna você, tela dividida e animação em tela cheia, com palavra atrás da cabeça.", "13-reels-de-negocio"] };
const baseZero = () => (deitado() ? "12-youtube-explicativo" : NIVEL[E.nivel]?.[2]);
const emUso = () => F(E.caminho === "zero" ? baseZero() : E.formato);
const previa = (f, e) => f && (f.previas.includes(e) ? `/formats/${f.pasta}/estilos/${e}.mp4` : null);
const capa = (f, e = "editai") => (f.previas.includes(e) ? `/formats/${f.pasta}/estilos/${e}.jpg` : `/formats/${f.pasta}/capa.jpg`);
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);

// O que ainda falta, na ordem da página: [passo, aviso]
function falta() {
  if (enviando) return ["gravacao", "Espere o arquivo terminar de chegar."];
  if (lote() ? E.marcados.length < 2 : !E.video && emUso()?.pede[0][2] !== "pasta" && !(E.formato?.startsWith("10") && E.narracao)) return ["gravacao", lote() ? "Marque pelo menos dois vídeos." : "Escolha a gravação."];
  if (!E.caminho) return ["caminho", "Escolha como quer editar."];
  if (E.caminho === "zero" && !deitado() && !E.nivel) return ["formato", "Escolha quanta edição você quer."];
  if (E.caminho === "formato") {
    if (!F()) return ["formato", "Escolha o formato."];
    if (E.formato.startsWith("10")) { if (!E.carrossel) return ["formato", "Escolha a pasta do carrossel."]; if (!E.narracao) return ["formato", "Escolha a narração."]; }
    else if (F().pede.length > 1 && !E.segundo) return ["formato", `Falta escolher: ${F().pede[1][1].toLowerCase()}.`];
    if (E.segundo && F().pede.length > 1 && E.segundo === E.video) return ["formato", "Escolha dois vídeos diferentes."];
  }
  if (!E.estilo) return ["estilo", "Escolha o estilo."];
  if ((E.estilo === "minha-marca" ? !E.mandar : E.guardar) && !E.nomeMarca.trim()) return ["aparencia", "Escreva o nome da sua marca."];
  if (E.querMusica && !E.musica) return ["detalhes", "Escolha a música ou marque Sem música."];
  return null;
}

// ---------- peças da página ----------
const muda = (fn) => () => { fn(); desenhar(); };
const opcoes = (k, lista, atual, fn) => el("div", { className: "op", role: "group" }, lista.map(([v, t, s]) => el("button", { type: "button", k: `${k}:${v}`, aria: { pressed: v === atual }, onclick: muda(() => fn(v)) }, t, s && el("small", {}, s))));
const guardados = new Map(); // os vídeos continuam vivos quando a página se redesenha
function filme(src, poster, toca) {
  const id = src + (toca ? "+" : "");
  if (!guardados.has(id)) guardados.set(id, el("video", { src, poster, muted: true, loop: true, playsInline: true, preload: toca ? "auto" : "none" }));
  const v = guardados.get(id); v.dataset.toca = toca ? 1 : ""; return v;
}
const passarMouse = (b, v) => { b.onmouseenter = b.onfocus = () => { if (!quieto) v.play().catch(() => {}); }; b.onmouseleave = b.onblur = () => { if (!v.dataset.toca) v.pause(); }; return b; };
let conta = 0;
const passo = (id, titulo, dica, ok, ...corpo) => el("section", { className: "passo" + (ok ? " ok" : ""), id: "p-" + id }, el("h2", {}, el("i", {}, String(++conta)), titulo), dica && el("p", { className: "dica" }, dica), el("div", { className: "corpo" }, corpo));
const nota = (t) => el("p", { className: "nota" }, t);

function arquivos(k, lista, marcado, fn) {
  return el("div", { className: "arqs", k: "lista-" + k }, lista.map((a) => {
    const video = D.videos.includes(a), id = "mini" + a.arq;
    if (video && !guardados.has(id)) guardados.set(id, el("video", { src: url(a.arq) + "#t=1", muted: true, preload: "metadata", playsInline: true }));
    return el("button", { type: "button", className: "arq", k: `${k}:${a.arq}`, aria: { pressed: marcado(a.arq) }, onclick: muda(() => fn(a.arq)) }, el("div", { className: "mini" }, video ? (k === "video" ? guardados.get(id) : el("video", { src: url(a.arq) + "#t=1", muted: true, preload: "metadata", playsInline: true })) : el("span", { className: "mono" }, a.paginas ? "PNG" : "SOM")),
      el("div", {}, el("b", {}, a.nome), el("span", { className: "mono" }, a.paginas ? `${a.paginas} páginas` : [a.segundos ? tempo(a.segundos) : "", video ? (a.deitado ? "deitado" : "em pé") : "áudio"].filter(Boolean).join(" · "))));
  }));
}
function solta(tipo, titulo, texto, aceita, varios, depois) {
  const enviar = async (fs) => {
    for (const f of fs) {
      enviando++; avisar(`Guardando ${f.name}...`);
      try { const r = await fetch(`/api/arquivo?tipo=${tipo}&nome=${encodeURIComponent(f.name)}`, { method: "POST", body: f }), j = await r.json(); if (!r.ok) throw Error(j.erro); D = { ...(await ler()), ultima: D.ultima }; enviando--; depois(j.arq); desenhar(); }
      catch (e) { enviando--; desenhar(); avisar(e instanceof TypeError ? "O painel foi fechado. Peça para abrir de novo na conversa." : e.message, true); }
    }
  };
  const campo = el("input", { type: "file", accept: aceita, multiple: varios, onchange: () => enviar([...campo.files]) }), area = el("label", { className: "solta" }, campo, el("b", {}, titulo), texto);
  area.ondragover = (e) => { e.preventDefault(); area.classList.add("sobre"); }; area.ondragleave = () => area.classList.remove("sobre");
  area.ondrop = (e) => { e.preventDefault(); area.classList.remove("sobre"); enviar([...e.dataTransfer.files].slice(0, varios ? 30 : 1)); };
  return area;
}

// ---------- os passos ----------
function pGravacao() {
  const alternar = (a) => { E.marcados = E.marcados.includes(a) ? E.marcados.filter((x) => x !== a) : [...E.marcados, a]; };
  return passo("gravacao", lote() ? "Quais vídeos vamos editar?" : "Qual gravação vamos editar?", "O original fica guardado e nunca é alterado.", lote() ? E.marcados.length > 1 : !!E.video,
    D.videos.length > 1 && !D.fixo?.match(/^(02|09|10|11)/) && el("div", { style: "margin-bottom:18px" }, opcoes("quantos", [["um", "Um vídeo"], ["varios", "Vários de uma vez"]], E.quantos, (v) => { E.quantos = v; if (v === "varios" && !E.marcados.length && E.video) E.marcados = [E.video]; if (F() && !serve(F())) E.formato = null; })),
    D.videos.length ? arquivos("video", D.videos, (a) => (lote() ? E.marcados.includes(a) : E.video === a), (a) => { lote() ? alternar(a) : (E.video = a); if (F() && !D.fixo && !serve(F()) && !todos) E.formato = null; }) : null,
    solta("gravacao", D.videos.length ? "Usar outra gravação" : "Coloque a sua gravação aqui", "Arraste o vídeo ou clique para escolher. Ele vai para a pasta entrada.", "video/*,.mkv", false, (a) => { lote() ? E.marcados.push(a) : (E.video = a); }),
    lote() && E.marcados.length > 1 && deitado() === null && nota("Você marcou vídeos em pé e deitados. Escolha o formato da maioria e troque os outros em Ajustes de cada vídeo."));
}

const DESENHO = {
  formato: '<svg viewBox="0 0 118 64"><rect x="1" y="1" width="35" height="62" rx="7" fill="#ff6a00"/><rect x="42" y="1" width="35" height="62" rx="7" fill="#3a3633"/><rect x="83" y="1" width="35" height="62" rx="7" fill="#3a3633"/><rect x="8" y="42" width="21" height="6" rx="3" fill="#0b0b0b"/><rect x="49" y="9" width="21" height="22" rx="4" fill="#57514b"/><rect x="90" y="26" width="21" height="6" rx="3" fill="#57514b"/></svg>',
  zero: '<svg viewBox="0 0 118 64"><path d="M0 12h118M0 32h118M0 52h118" stroke="#3a3633" stroke-width="12"/><path d="M0 12h64M0 32h34M0 52h92" stroke="#7a3a10" stroke-width="12"/><path d="M64 2v20M34 22v20M92 42v20" stroke="#ff6a00" stroke-width="5" stroke-linecap="round"/></svg>',
  repetir: '<svg viewBox="0 0 118 64"><path d="M52 32a22 22 0 1 1-7-16" fill="none" stroke="#ff6a00" stroke-width="6" stroke-linecap="round"/><path d="M47 3v14H33" fill="none" stroke="#ff6a00" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 18h46M70 34h32M70 50h40" stroke="#57514b" stroke-width="8" stroke-linecap="round"/></svg>',
};
function pCaminho() {
  if (D.fixo) return null;
  const u = D.ultima?.painel ? D.ultima : null, cam = (id, t, s) => { const b = el("button", { type: "button", className: "cam", k: "caminho:" + id, aria: { pressed: E.caminho === id && !(id !== "repetir" && E.repetindo) || (id === "repetir" && !!E.repetindo) }, onclick: muda(() => (id === "repetir" ? repetir(u) : Object.assign(E, { caminho: id, repetindo: false }))) }, el("b", {}, t), el("span", {}, s)); b.insertAdjacentHTML("afterbegin", DESENHO[id]); return b; };
  return passo("caminho", "Como quer editar?", null, !!E.caminho, el("div", { className: "caminhos" }, cam("formato", "Com um formato pronto", "Você escolhe pelo exemplo, e o seu vídeo segue o mesmo roteiro."), cam("zero", "Do zero", "Você decide quanta edição quer, sem seguir um roteiro pronto."), u && cam("repetir", "Repetir o último", "Traz de volta tudo o que você escolheu da última vez.")));
}
function repetir(u) {
  const p = u.painel;
  Object.assign(E, { caminho: u.caminho, nivel: u.nivel || null, repetindo: true, formato: F(p.formato) && serve(F(p.formato)) ? p.formato : null, estilo: ESTILO(p.estilo) ? p.estilo : null, efeitos: p.efeitos, cor: p.cor, fundo: p.fundo || "", fonte: p.fonte || "", guardar: false, legenda: { ...p.legenda }, movimento: p.movimento, exportacao: { ...p.exportacao }, fatos: p.fatos, arroba: u.arroba, musica: [...D.trilhas, ...D.musicas, ...D.sons].some((m) => m.arq === p.musica) ? p.musica : "", cortes: u.cortes || E.cortes });
  E.querMusica = !!E.musica;
}

function pFormato() {
  if (E.caminho === "zero") {
    if (deitado()) return passo("formato", "Quanta edição?", "Gravação deitada sai no desenho do YouTube: capítulos, você ao lado do gráfico e animação em tela cheia.", true);
    return passo("formato", "Quanta edição?", null, !!E.nivel, el("div", { className: "grade" }, Object.entries(NIVEL).map(([id, [t, s, base]]) => cartao("nivel:" + id, E.nivel === id, F(base), E.estilo, t, s, () => { E.nivel = id; }))));
  }
  if (E.caminho !== "formato") return null;
  const lista = D.formatos.filter((f) => (todos || serve(f)) && (grupo < 0 || f.grupo === grupo)), d = deitado(), f = F();
  const extra = f && [f.pede.length > 1 && !f.pasta.startsWith("10") && [el("h3", {}, f.pede[1][1]), arquivos("segundo", D.videos.filter((v) => v.arq !== E.video), (a) => E.segundo === a, (a) => { E.segundo = a; })],
    f.pasta.startsWith("10") && [el("h3", {}, "As páginas do carrossel"), D.pastas.length ? arquivos("carrossel", D.pastas, (a) => E.carrossel === a, (a) => { E.carrossel = a; }) : nota("Coloque a pasta com as páginas em PNG ou JPG dentro da pasta entrada e atualize esta página."), el("h3", {}, "A narração"), arquivos("narracao", [...D.sons, ...D.videos], (a) => E.narracao === a, (a) => { E.narracao = a; })],
    f.pasta.startsWith("11") && [el("h3", {}, "Quantos cortes?"), opcoes("cq", [[3, "3"], [5, "5"], [10, "10"]], E.cortes.quantos, (v) => { E.cortes.quantos = v; }), el("h3", {}, "De que tamanho?"), opcoes("cd", [["até 30 s", "Até 30 s"], ["30 a 60 s", "30 a 60 s"], ["60 a 90 s", "60 a 90 s"]], E.cortes.duracao, (v) => { E.cortes.duracao = v; }), (V(E.video)?.segundos || 999) < 180 && nota("Essa gravação é curta. Pode render menos cortes do que você pediu.")]];
  const ok = !!f && (falta()?.[0] !== "formato"), precisa = f && el("p", { className: "dica" }, "Você precisa de: ", f.grave, f.pronto ? "" : " Este formato ainda está em teste.");
  if (D.fixo) return passo("formato", f.nome, null, ok, precisa, el("button", { type: "button", className: "link", k: "trocar", onclick: muda(() => { D.fixo = null; }) }, "Trocar de formato"), !serve(f) && d !== null && nota(`Este formato pede gravação ${f.para === "deitado" ? "deitada" : "em pé"}, e a sua está ${d ? "deitada" : "em pé"}. Dá para seguir, mas a imagem vai ser cortada.`), extra);
  return passo("formato", "Qual formato?", d === null || todos ? "Passe o mouse para ver tocando. Clique para ver maior, ao lado." : `Aqui estão os que combinam com gravação ${d ? "deitada" : "em pé"}. Clique para ver maior, ao lado.`, ok,
    el("div", { className: "filtros", role: "group", aria: { label: "Tipo de vídeo" } }, ["Todos", ...D.grupos].map((g, i) => (i === 0 || D.formatos.some((x) => x.grupo === i - 1 && (todos || serve(x)))) && el("button", { type: "button", k: "grupo:" + i, aria: { pressed: i - 1 === grupo }, onclick: muda(() => { grupo = i - 1; }) }, g))),
    el("div", { className: "grade" + (lista.length && lista.every((x) => x.deitado) ? " larga" : "") }, lista.map((x) => cartao("formato:" + x.pasta, E.formato === x.pasta, x, null, x.nome, maiuscula(x.objetivo), () => { E.formato = x.pasta; E.repetindo = false; }))),
    !lote() && d !== null && el("p", { className: "dica", style: "margin-top:20px" }, el("button", { type: "button", className: "link", k: "todos", onclick: muda(() => { todos = !todos; grupo = -1; }) }, todos ? "Mostrar só os que combinam" : `Mostrar os ${D.formatos.length} formatos`)),
    f && el("div", { style: "margin-top:26px" }, precisa, !serve(f) && d !== null && nota(`${f.nome} pede gravação ${f.para === "deitado" ? "deitada" : "em pé"}, e a sua está ${d ? "deitada" : "em pé"}. A imagem vai ser cortada.`), extra));
}
function cartao(k, marcado, f, estilo, t, s, fn, toca) {
  const e = ESTILO(estilo), src = previa(f, estilo || "editai") || (!estilo && `/formats/${f.pasta}/preview.mp4`);
  if (!src) return el("button", { type: "button", className: "fm", k, aria: { pressed: marcado }, onclick: muda(fn) }, el("span", { className: "quadro" + (f?.deitado ? " dt" : "") }, amostra(e)), el("b", {}, t), el("span", {}, s));
  const v = filme(src, capa(f, estilo || "editai"), toca);
  return passarMouse(el("button", { type: "button", className: "fm", k, aria: { pressed: marcado }, onclick: muda(fn) }, el("span", { className: "quadro" + (f.deitado ? " dt" : "") }, v), el("b", {}, t), el("span", {}, s)), v);
}
const amostra = (e) => (e?.cores ? el("span", { className: "amostra", style: `background:${e.cores.fundo};color:${e.cores.texto}` }, "Sua legenda ", el("i", { style: `background:${e.cores.principal};color:${e.cores.fundo}` }, "assim")) : el("span", { className: "amostra gotas" }, ["#ff6a00", "#0f766e", "#ffd60a", "#2f6bff"].map((c) => el("i", { style: "background:" + c }))));

function pEstilo() {
  const f = emUso(); if (!f) return null;
  return passo("estilo", "Qual estilo?", `${E.caminho === "zero" ? "O mesmo vídeo" : f.nome} em cada estilo. Mudam as cores, as letras, a legenda e o movimento; o roteiro continua igual.`, !!E.estilo,
    el("div", { className: "grade" + (f.deitado ? " larga" : "") }, D.estilos.map((s) => cartao("estilo:" + s.id, E.estilo === s.id, f, s.id, s.nome, s.descricao, () => escolher(s.id), true)),
      cartao("estilo:minha-marca", E.estilo === "minha-marca", f, "minha-marca", "Minha marca", "A sua cor, o seu fundo e a sua letra. Fica guardada para os próximos vídeos.", () => escolher("minha-marca"))));
}

/** Troca de estilo: ele entra inteiro, sem herdar a aparência montada para o anterior. */
function escolher(id) {
  if (E.estilo === id) return;
  const nova = id === "minha-marca";
  Object.assign(E, { estilo: id, cor: nova ? "#2f6bff" : "", fundo: nova ? "escuro" : "", fonte: "", legenda: { tipo: "estilo", tamanho: "estilo" }, movimento: "estilo", guardar: false, mandar: false });
}
const coresAgora = () => ESTILO(E.estilo)?.cores || ESTILO("editai").cores;
const legendas = [["etiqueta", "Palavra forte na caixa"], ["cor", "Palavra forte na cor de destaque"], ["amarelo", "Branca com palavra amarela"], ["sublinhado", "Palavra forte sublinhada"], ["nenhum", "Só branca"], ["sem", "Sem legenda"]];
const movimentos = [["cinema", "De cinema", "câmera viva"], ["calmo", "Calmo"], ["animado", "Animado", "com pulo"], ["direto", "Direto", "corte seco"]];
for (const f of D.fontes) carregarFonte(f);
function carregarFonte(f) { new FontFace(f, `url("/minhas-fontes/${encodeURIComponent(f)}")`).load().then((x) => document.fonts.add(x)).catch(() => {}); }

function pAparencia() {
  if (!emUso() || !E.estilo) return null;
  const nova = E.estilo === "minha-marca", s = ESTILO(E.estilo), doEstilo = (t) => (nova ? [] : [["", t]]), atual = E.cor || coresAgora().principal;
  const marcaCor = (v) => { E.cor = v; }, aviso = el("p", { className: "nota", hidden: true }), hex = el("input", { type: "text", k: "corhex", value: atual, maxLength: 7, spellcheck: false, aria: { label: "Código da cor" } }), roda = el("input", { type: "color", k: "corroda", value: atual, aria: { label: "Cor de destaque" } });
  const ver = () => { const claroNele = E.fundo ? E.fundo === "claro" : contraste(coresAgora().fundo, "#ffffff") < 4.5; aviso.hidden = !E.cor || !some(E.cor, claroNele ? "#ffffff" : "#1d1d20"); aviso.textContent = `Essa cor quase some no fundo ${claroNele ? "claro" : "escuro"}. Escolha um tom ${claroNele ? "mais escuro" : "mais claro"} ou troque o fundo.`; };
  const pintar = (v) => { marcaCor(v); hex.value = v; roda.value = v; ver(); monitor(); };
  roda.oninput = () => pintar(roda.value); roda.onchange = () => desenhar();
  hex.oninput = () => { const v = "#" + hex.value.trim().replace(/^#/, "").toLowerCase(); if (/^#[0-9a-f]{6}$/.test(v)) { marcaCor(v); roda.value = v; ver(); monitor(); } };
  ver();
  const nome = el("input", { type: "text", k: "nomeMarca", value: E.nomeMarca, maxLength: 40, placeholder: "Ex.: Clínica Aurora", autocomplete: "off", aria: { label: "Nome da marca" }, oninput: (e) => { E.nomeMarca = e.target.value; soConferir(); } });
  const letra = (v, t, familia) => el("button", { type: "button", k: "fonte:" + v, style: familia ? `font-family:"${familia}"` : "", aria: { pressed: E.fonte === v }, onclick: muda(() => { E.fonte = v; }) }, t);
  const campos = E.mandar ? [nota("Depois de clicar em Começar, mande na conversa o site, o logo ou um print. O estilo é criado e mostrado a você antes da edição.")] : [
    nova && [el("h3", {}, "Nome da marca"), nome],
    el("h3", {}, nova ? "Cor da marca" : "Cor de destaque"), el("div", { className: "cor" }, roda, hex, !nova && E.cor && el("button", { type: "button", className: "link", k: "corvolta", onclick: muda(() => { E.cor = ""; }) }, "Voltar para a cor do estilo")), aviso,
    !s.pixel && [el("h3", {}, "Fundo"), opcoes("fundo", [...doEstilo("Do jeito do estilo"), ["escuro", "Escuro"], ["claro", "Claro"]], E.fundo, (v) => { E.fundo = v; })],
    el("h3", {}, "Letra"), el("div", { className: "op letras", role: "group" }, letra("", nova ? "A do EditAI" : "A do estilo", nova ? "T" : ""), LETRAS.map(([n]) => letra(n, n, "L " + n)), D.fontes.map((f) => letra(f, f.replace(/\.\w+$/, ""), f))),
    solta("fonte", "Usar a fonte da minha marca", "Arraste o arquivo da fonte (WOFF2, TTF ou OTF) ou clique para escolher.", ".woff2,.woff,.ttf,.otf", false, (a) => { E.fonte = nomeDe(a); carregarFonte(E.fonte); }),
    el("h3", {}, "Legenda"), opcoes("leg", [["estilo", nova ? "A do EditAI" : "Do jeito do estilo"], ...legendas], E.legenda.tipo, (v) => { E.legenda.tipo = v; }), E.legenda.tipo !== "sem" && el("div", { style: "margin-top:9px" }, opcoes("tam", [["estilo", "Tamanho normal"], ["pequena", "Discreta"], ["grande", "Grande"]], E.legenda.tamanho, (v) => { E.legenda.tamanho = v; })),
    el("h3", {}, "Movimento"), opcoes("mov", [["estilo", nova ? "O do EditAI" : "Do jeito do estilo"], ...movimentos], E.movimento, (v) => { E.movimento = v; }),
    !nova && mexeu() && [el("h3", {}, s.meu ? "Guardar as mudanças neste estilo?" : "Guardar como um estilo meu?"), opcoes("guardar", [[false, "Só nestes vídeos"], [true, "Guardar", "aparece aqui da próxima vez"]], E.guardar, (v) => { E.guardar = v; if (v && s.meu) E.nomeMarca = s.nome; }), E.guardar && !s.meu && el("div", { style: "margin-top:12px" }, nome)]];
  return passo("aparencia", nova ? "A sua marca" : "Deixe com a sua cara", E.mandar ? null : nova ? "O exemplo muda enquanto você escolhe." : "Já vem pronto. O que você mudar aparece no exemplo, na hora.", falta()?.[0] !== "aparencia",
    nova && opcoes("mandar", [[false, "Escolher aqui"], [true, "Mandar meu site ou logo", "na conversa"]], E.mandar, (v) => { E.mandar = v; }), campos);
}
/** Atualiza só o fim da página, sem mexer no campo em que a pessoa está digitando. */
function soConferir() {
  const f = falta(); $("#p-conferir")?.remove(); conta = $("#passos").children.length;
  const c = pConferir(); if (c) $("#passos").append(c);
  $("#p-aparencia").classList.toggle("ok", f?.[0] !== "aparencia"); $("#comecar").setAttribute("aria-disabled", !!f); avisar(f ? f[1] : "Tudo pronto.");
}
const mexeu = () => !!(E.cor || E.fundo || E.fonte || E.legenda.tipo !== "estilo" || E.legenda.tamanho !== "estilo" || E.movimento !== "estilo");

function pDetalhes() {
  if (!emUso() || !E.estilo) return null;
  const suas = [...D.musicas, ...D.sons], mus = E.musica || (E.querMusica ? "minha" : "");
  const vozes = suas.filter((s) => s.arq !== E.musica);
  return passo("detalhes", "Som e detalhes", "Já vem pronto. Mude só o que quiser.", !(E.querMusica && !E.musica),
    !lote() && !F()?.pasta.match(/^(09|10)/) && [el("h3", {}, "A sua voz"), opcoes("voz", [["", "A do próprio vídeo"], ...vozes.map((s) => [s.arq, s.nome, "gravada à parte"])], E.voz, (v) => { E.voz = v; }), el("div", { style: "margin-top:12px" }, solta("musica", "Gravei com um microfone separado", "Arraste o áudio dele. Ele é encaixado no vídeo sozinho e troca o som da câmera.", "audio/*,.mp3,.wav,.m4a,.aac,.flac", false, (a) => { E.voz = a; }))],
    el("h3", {}, "Música"), opcoes("mus", [["", "Sem música"], ...D.trilhas.map((t) => [t.arq, t.nome]), ...suas.filter((m) => m.arq !== E.voz).map((m) => [m.arq, m.nome]), ["minha", "Outra música minha"]], mus, (v) => { E.querMusica = v !== ""; E.musica = v === "minha" ? "" : v; if (E.musica) ouvir(true); }),
    E.querMusica && !E.musica && solta("musica", "Coloque a sua música aqui", "Arraste ou clique para escolher. Use só música que você tem direito de usar.", "audio/*,.mp3,.wav,.m4a,.aac,.flac", false, (a) => { E.musica = a; ouvir(true); }),
    el("h3", {}, "Efeitos sonoros"), opcoes("efe", [["estilo", "Do jeito do estilo"], ["principais", "Só os principais"], ["baixos", "Mais baixos"], ["sem", "Sem efeitos"]], E.efeitos, (v) => { E.efeitos = v; if (v !== "sem") ouvir(true); }),
    el("h3", {}, "Seu @ ", el("small", {}, "aparece no fim; pode deixar em branco")), el("input", { type: "text", k: "arroba", value: E.arroba, placeholder: "@seuperfil", autocomplete: "off", spellcheck: false, aria: { label: "Seu @" }, oninput: (e) => { E.arroba = e.target.value; } }),
    el("h3", {}, "Conferir na internet os números e as notícias que você citar?"), opcoes("fat", [[false, "Não"], [true, "Sim, e me avisar se algo não bater"]], E.fatos, (v) => { E.fatos = v; }));
}

function pCada() {
  if (!lote() || !E.estilo || !emUso()) return null;
  return passo("cada", "Ajustes de cada vídeo", "Se quiser. Quem não mudar nada segue a escolha comum.", true, E.marcados.map((a) => {
    const x = (E.porVideo[a] ??= {}), d = !!V(a)?.deitado, sel = (campo, comum, lista) => el("select", { k: campo + a, aria: { label: `${campo} de ${nomeDe(a)}` }, onchange: (e) => { x[campo] = e.target.value; desenhar(); } }, [["", comum], ...lista].map(([v, t]) => el("option", { value: v, selected: (x[campo] || "") === v }, t)));
    const sons = [...D.sons, ...D.musicas].filter((s) => s.arq !== E.musica);
    return el("div", { className: "um" }, el("b", {}, nomeDe(a), " ", el("span", { className: "mono" }, d ? "deitado" : "em pé")), sel("formato", `Formato comum${E.caminho === "formato" ? ` (${F().nome})` : ""}`, D.formatos.filter((f) => serve(f, d)).map((f) => [f.pasta, f.nome])), sel("estilo", `Estilo comum (${ESTILO(E.estilo).nome})`, D.estilos.map((s) => [s.id, s.nome])),
      sons.length > 0 && el("select", { k: "voz" + a, aria: { label: `Voz de ${nomeDe(a)}` }, onchange: (e) => { x.voz = e.target.value; desenhar(); } }, [["", "Voz: a do próprio vídeo"], ...sons.map((s) => [s.arq, `Voz: ${s.nome}`])].map(([v, t]) => el("option", { value: v, selected: (x.voz || "") === v }, t))),
      el("textarea", { k: "obs" + a, value: x.observacoes || "", placeholder: "Algo só deste vídeo?", aria: { label: "Observações de " + nomeDe(a) }, oninput: (e) => { x.observacoes = e.target.value; } }));
  }));
}

const nomeMusica = () => (E.musica ? D.trilhas.find((t) => t.arq === E.musica)?.nome || nomeDe(E.musica) : "Sem música");
function resumo() {
  const r = [], f = emUso(), un = (v, m) => m[v];
  r.push([lote() ? "Vídeos" : "Gravação", (f.pasta.startsWith("10") ? [E.narracao] : escolhidos()).map(nomeDe).join(", ")]);
  if (E.carrossel && f.pasta.startsWith("10")) r.push(["Carrossel", nomeDe(E.carrossel)]); else if (E.segundo && f.pede.length > 1) r.push([f.pede[1][1], nomeDe(E.segundo)]);
  r.push(E.caminho === "zero" ? ["Edição", deitado() ? "Do zero, no desenho do YouTube" : `Do zero, ${NIVEL[E.nivel][0].toLowerCase()}`] : ["Formato", f.nome]);
  if (f.pasta.startsWith("11")) r.push(["Cortes", `${E.cortes.quantos}, de ${E.cortes.duracao}`]);
  const nova = E.estilo === "minha-marca";
  r.push(["Estilo", nova ? (E.mandar ? "Minha marca, criada na conversa" : E.nomeMarca.trim() || "Minha marca") : ESTILO(E.estilo).nome + (E.guardar && !ESTILO(E.estilo).meu ? `, guardado como ${E.nomeMarca.trim()}` : "")]);
  if (!E.mandar && (E.cor || E.fundo || E.fonte)) r.push(["Aparência", [E.cor && `cor ${E.cor}`, E.fundo && `fundo ${E.fundo}`, E.fonte && `letra ${E.fonte.replace(/\.\w+$/, "")}`].filter(Boolean).join(", ")]);
  if (E.legenda.tipo !== "estilo" || E.legenda.tamanho !== "estilo") r.push(["Legenda", ({ ...Object.fromEntries(legendas), estilo: "Do estilo" })[E.legenda.tipo] + (E.legenda.tipo === "sem" ? "" : un(E.legenda.tamanho, { estilo: "", pequena: ", discreta", grande: ", grande" }))]);
  if (E.movimento !== "estilo") r.push(["Movimento", movimentos.find(([v]) => v === E.movimento)[1]]);
  if (!lote() && E.voz) r.push(["Voz", nomeDe(E.voz) + ", no lugar do som da câmera"]);
  r.push(["Música", nomeMusica()], ["Efeitos sonoros", un(E.efeitos, { estilo: "Do jeito do estilo", principais: "Só os principais", baixos: "Mais baixos", sem: "Sem efeitos" })]);
  return r;
}
function pConferir() {
  const f = falta(); if (f || !emUso()) return null;
  const { lado, fps } = E.exportacao, tudo = lote() && E.lote.aprovacao === "tudo";
  return passo("conferir", "Conferir e começar", tudo ? "Os vídeos são exportados assim que passam na conferência automática." : lote() ? "Cada vídeo só é exportado depois que você assistir e aprovar." : "O vídeo só é exportado depois que você assistir e aprovar.", true,
    el("table", {}, resumo().map(([a, b]) => el("tr", {}, el("th", { scope: "row" }, a), el("td", {}, b)))),
    D.loteAberto > 0 && nota(`Há um lote anterior com ${D.loteAberto === 1 ? "1 vídeo" : D.loteAberto + " vídeos"} sem terminar. Ele continua guardado: na conversa, você escolhe se retoma antes deste.`),
    lote() && [el("h3", {}, "Aprovação"), opcoes("aprova", [["cada", "Aprovar um por um"], ["tudo", "Exportar tudo direto", "sem esperar por mim"]], E.lote.aprovacao, (v) => { E.lote.aprovacao = v; }), el("h3", {}, "Ritmo"), opcoes("juntos", [[1, "Um por vez", "mais seguro"], [2, "Dois ao mesmo tempo"], [3, "Três ao mesmo tempo", "computador forte"]], E.lote.juntos, (v) => { E.lote.juntos = v; })],
    el("h3", {}, "Qualidade do arquivo final"), opcoes("lado", [[2160, "4K"], [1080, "Full HD"], [720, "HD", "mais leve"]], lado, (v) => { E.exportacao.lado = v; }), el("div", { style: "margin-top:9px" }, opcoes("fps", [[60, "60 fps", "mais fluido"], [30, "30 fps"], [24, "24 fps", "cinema"]], fps, (v) => { E.exportacao.fps = v; })),
    el("p", { className: "dica" }, qualidade(lado, fps)),
    el("h3", {}, "Imagens para usar no vídeo ", el("small", {}, "se tiver")), D.imagens.length > 0 && el("div", { className: "fotos", style: "margin:0 0 12px" }, D.imagens.map((i) => el("button", { type: "button", k: "img:" + i.arq, title: i.nome, aria: { pressed: E.imagens.includes(i.arq), label: i.nome }, onclick: muda(() => { E.imagens = E.imagens.includes(i.arq) ? E.imagens.filter((x) => x !== i.arq) : [...E.imagens, i.arq]; }) }, el("img", { src: url(i.arq), alt: "" })))),
    solta("imagem", "Prints, fotos do produto, logo", "Arraste ou clique para escolher. Elas entram nas cenas que mostram imagem.", "image/png,image/jpeg,image/webp", true, (a) => { E.imagens.push(a); }),
    el("h3", {}, "Clipes para cobrir a fala ", el("small", {}, "se tiver")), D.clipes.length > 0 && el("div", { style: "margin:0 0 12px" }, el("div", { className: "op", role: "group" }, D.clipes.map((c) => el("button", { type: "button", k: "clipe:" + c.arq, aria: { pressed: E.clipes.includes(c.arq) }, onclick: muda(() => { E.clipes = E.clipes.includes(c.arq) ? E.clipes.filter((x) => x !== c.arq) : [...E.clipes, c.arq]; }) }, c.nome)))),
    solta("clipe", "Cenas do produto, do lugar, da tela", "Arraste ou clique para escolher. Entram sem som, enquanto você continua falando.", "video/*,.mkv", true, (a) => { E.clipes.push(a); }),
    D.gosto.length > 0 && [el("h3", {}, "O que eu já sei que você gosta"), el("ul", { className: "gosto" }, D.gosto.map((g, i) => el("li", {}, g, el("button", { type: "button", className: "link", k: "gosto:" + i, aria: { label: "Esquecer: " + g }, onclick: async () => { await fetch("/api/gosto?n=" + i, { method: "POST" }).catch(() => {}); D = { ...(await ler()), ultima: D.ultima }; desenhar(); } }, "Esquecer"))))],
    el("h3", {}, "Algo mais? ", el("small", {}, "um pedido, um cuidado, um nome difícil")), el("textarea", { k: "obs", value: E.observacoes, placeholder: "Ex.: destaque o preço quando eu falar dele; não use o nome da minha cliente na legenda.", aria: { label: "Observações para a edição" }, oninput: (e) => { E.observacoes = e.target.value; } }),
    el("p", { className: "dica", style: "margin-top:20px" }, "Quer decidir tudo escrevendo? ", el("button", { type: "button", className: "link", k: "conversa", onclick: conversa }, "Voltar para a conversa")));
}

/** Só promete o que sai: diz o que a gravação tem perto do que foi pedido. */
function qualidade(lado, fps) {
  const l = escolhidos().map((a) => { const v = V(a), f = F(lote() && E.porVideo[a]?.formato) || emUso(); return v?.lado && { ...v, lado: v.deitado && !f.deitado ? Math.round(v.lado * 9 / 16) : v.lado, vira: v.deitado && !f.deitado }; }).filter(Boolean), menor = Math.min(...l.map((v) => v.lado)), lento = Math.min(...l.map((v) => v.fps || 30)), nome = { 2160: "4K", 1080: "Full HD", 720: "HD" }[lado], r = [];
  if (!l.length) return "";
  r.push(menor >= lado - 8 ? `A gravação tem qualidade para ${nome}: a imagem e os gráficos saem em ${nome}.` : `${l.find((v) => v.lado === menor).vira ? `${l.length > 1 ? "Há gravação deitada" : "A gravação é deitada"} e o vídeo sai em pé: sobra só um recorte dela, com ${menor} pontos no lado menor.` : `A gravação ${l.length > 1 ? "de menor qualidade " : ""}tem ${menor} pontos no lado menor.`} Os gráficos e a legenda saem em ${nome}; a sua imagem é ampliada e não ganha detalhe.`);
  if (fps > lento + 2) r.push(`Ela tem ${Math.round(lento)} quadros por segundo: as animações saem a ${fps}, e o seu movimento continua o da gravação.`);
  if (lado === 2160) r.push("A exportação em 4K demora mais.");
  return r.join(" ");
}

// ---------- monitor ----------
// Mudou a aparência: o próprio desenho do exemplo entra por cima do vídeo gravado e segue o tempo dele.
const vivo = $("#vivo"); let pedido = "", espera = 0, linha = null;
function largarVivo() { clearTimeout(espera); pedido = ""; linha = null; vivo.hidden = true; }
function pedirVivo(f) {
  const corpo = JSON.stringify({ formato: f.pasta, estilo: E.estilo, cor: E.cor, fundo: E.fundo, fonte: E.fonte, legenda: E.legenda, movimento: E.movimento });
  if (corpo === pedido) return; pedido = corpo; clearTimeout(espera);
  espera = setTimeout(async () => {
    try {
      const r = await fetch("/api/vivo", { method: "POST", body: corpo }); if (corpo !== pedido) return;
      if (!r.ok) throw Error((await r.json()).erro);
      const html = await r.text(); if (corpo !== pedido) return;
      const [w, h] = f.deitado ? [1920, 1080] : [1080, 1920];
      vivo.style.width = w + "px"; vivo.style.height = h + "px";
      vivo.onload = () => { if (corpo !== pedido) return; linha = vivo.contentWindow.__timelines?.main || null; vivo.hidden = !linha; ajustar(); if (!linha) avisar("Sem internet, o exemplo continua na cor do estilo. O seu vídeo sai como você escolheu.", true); };
      vivo.srcdoc = html;
    } catch (x) { if (corpo === pedido) { largarVivo(); avisar(x instanceof TypeError ? "O painel foi fechado. Peça para abrir de novo na conversa." : x.message, true); } }
  }, 160);
}
function ajustar() { const l = tela.clientWidth; vivo.style.transform = `scale(${l / parseFloat(vivo.style.width || 1080)})`; }
new ResizeObserver(ajustar).observe($("#tela"));
// Janela estreita: o exemplo saiu da tela, então acompanha a pessoa no canto.
const estreita = matchMedia("(max-width:900px)"), lado = $(".monitor");
function acompanhar(fora) { const mini = fora && estreita.matches && !!falta(); if (mini && !lado.style.minHeight) lado.style.minHeight = lado.offsetHeight + "px"; $("#fone").classList.toggle("mini", mini); if (!mini) lado.style.minHeight = ""; }
new IntersectionObserver(([x]) => acompanhar(!x.isIntersecting && x.boundingClientRect.top < 0)).observe(lado);
estreita.onchange = () => acompanhar(false);
const tela = $("#tela"), musica = $("#musica");
let comSom = false, pausado = quieto, ondaDe = "";
function monitor() {
  const f = emUso() || F("13-reels-de-negocio"), e = ESTILO(E.estilo), src = previa(f, E.estilo || "editai");
  const aoVivo = !!emUso() && !!E.estilo && !E.mandar && (mexeu() || !f.previas.includes(E.estilo));
  $("#oque").textContent = emUso() ? (E.caminho === "zero" ? "Do zero" : f.nome) : "Exemplo: " + f.nome;
  $("#fone").classList.toggle("dt", f.deitado); aoVivo ? pedirVivo(f) : largarVivo();
  const alvo = src || previa(f, "editai") || `/formats/${f.pasta}/preview.mp4`;
  if (!tela.src.endsWith(alvo)) { // só trocou o estilo: continua do mesmo instante
    const t = tela.src.includes(`/${f.pasta}/`) ? tela.currentTime : 0;
    tela.src = alvo; tela.poster = capa(f, src ? E.estilo || "editai" : "editai");
    tela.onloadedmetadata = () => { tela.currentTime = Math.min(t, tela.duration - .1); if (!pausado) tela.play().catch(() => {}); };
  }
  const faixa = (id, ok, t) => { $(id).classList.toggle("ok", ok); $(id).lastChild ? ($(id).lastChild.textContent = t) : $(id).append(el("span", {}, t)); };
  faixa("#f0", !!emUso(), emUso() ? $("#oque").textContent : "Formato"); faixa("#f1", !!E.estilo, e?.nome || "Estilo"); faixa("#f2", !!E.estilo, E.estilo ? (E.musica ? nomeMusica() : E.efeitos === "sem" ? "Só a sua voz" : "Efeitos, sem música") : "Som");
  desenharOnda(alvo); som();
}
async function desenharOnda(src) {
  if (ondaDe === src) return; ondaDe = src;
  const c = $("#ondas"), g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height);
  try {
    const a = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await (await fetch(src)).arrayBuffer()); if (ondaDe !== src) return;
    const d = a.getChannelData(0), n = 120, p = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = Math.floor(i / n * d.length); j < (i + 1) / n * d.length; j += 8) m = Math.max(m, Math.abs(d[j])); return m; }), max = Math.max(...p, .01);
    g.fillStyle = "#ff6a00"; p.forEach((v, i) => { const h = Math.max(4, Math.sqrt(v / max) * 60); g.fillRect(i * 6 + 1, 32 - h / 2, 3, h); });
  } catch { /* exemplo sem som */ }
}
function som() {
  tela.muted = !comSom || E.efeitos === "sem"; tela.volume = E.efeitos === "baixos" ? .35 : 1;
  const alvo = E.musica ? url(E.musica) : "";
  if (alvo && !musica.src.endsWith(alvo)) musica.src = alvo;
  musica.volume = .22; comSom && alvo && !pausado ? musica.play().catch(() => {}) : musica.pause();
  $("#ouvir").setAttribute("aria-pressed", comSom); $("#ouvir").textContent = comSom ? "Com som" : "Ouvir com som";
}
function ouvir(liga) { comSom = liga; if (liga && pausado) pausar(false); som(); }
function pausar(p) { pausado = p; p ? tela.pause() : tela.play().catch(() => {}); $("#tocar").innerHTML = p ? '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 1l11 7-11 7z" fill="currentColor"/></svg>' : '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 1h4v14H3zM9 1h4v14H9z" fill="currentColor"/></svg>'; $("#tocar").setAttribute("aria-label", p ? "Tocar a prévia" : "Pausar a prévia"); som(); }
$("#tocar").onclick = () => pausar(!pausado); $("#ouvir").onclick = () => ouvir(!comSom);
$("#busca").oninput = (e) => { if (tela.duration) tela.currentTime = e.target.value / 1000 * tela.duration; };
(function anda() { const d = tela.duration || 0, p = d ? tela.currentTime / d : 0; if (linha) linha.time(Math.min(tela.currentTime, linha.duration() - .02)); $("#agulha").style.left = p * 100 + "%"; if (document.activeElement !== $("#busca")) $("#busca").value = p * 1000; const t = `${tempo(tela.currentTime)} / ${tempo(d)}`; if ($("#tempo").textContent !== t) $("#tempo").textContent = t; requestAnimationFrame(anda); })();

// ---------- desenho ----------
function avisar(t, forte) { $("#aviso").textContent = t; $("#aviso").classList.toggle("forte", !!forte); }
function ficha() {
  const v = escolhidos(), x = V(v[0]);
  $("#ficha").replaceChildren(...(lote() ? [el("b", {}, `${v.length} vídeos`)] : x ? [el("b", {}, x.nome), el("span", {}, x.deitado ? "deitado" : "em pé"), el("span", {}, tempo(x.segundos))] : []), D.faltam.length ? el("span", { className: "mal" }, "Falta instalar: " + D.faltam.join(", ")) : el("span", {}, "Tudo instalado"));
}
let jaFoi = new Set();
function desenhar() {
  const foco = document.activeElement?.dataset?.k, rol = Object.fromEntries([...document.querySelectorAll(".arqs")].map((a) => [a.dataset.k, a.scrollTop]));
  conta = 0;
  $("#passos").replaceChildren(...[pGravacao, pCaminho, pFormato, pEstilo, pAparencia, pDetalhes, pCada, pConferir].map((p) => p()).filter(Boolean));
  document.querySelectorAll(".arqs").forEach((a) => { a.scrollTop = rol[a.dataset.k] || 0; });
  if (foco) document.querySelector(`[data-k="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
  if (!quieto) document.querySelectorAll("#passos video").forEach((v) => { if (v.dataset.toca) v.play().catch(() => {}); });
  const f = falta(); $("#comecar").setAttribute("aria-disabled", !!f); avisar(f ? f[1] : "Tudo pronto.");
  ficha(); monitor();
  // resolveu um passo: leva a pessoa ao próximo, uma vez só
  const prox = f?.[0] || "conferir";
  if (desenhar.antes && desenhar.antes !== prox && !jaFoi.has(prox) && !enviando) { jaFoi.add(prox); irPara(prox === "conferir" ? "aparencia" : prox); }
  if (!f) acompanhar(false); // na conferência, a miniatura cobriria as opções
  desenhar.antes = prox;
}
const irPara = (id) => requestAnimationFrame(() => $("#p-" + id)?.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" }));
function fim(titulo, texto) { pausar(true); document.querySelectorAll("video").forEach((v) => v.pause()); $("#fim").replaceChildren(el("h1", {}, titulo), el("p", {}, texto)); $("#fim").hidden = false; document.querySelector("main").inert = true; }
async function conversa() { await fetch("/api/conversa", { method: "POST" }).catch(() => {}); fim(["Combinado"], "Volte para a conversa e responda por lá. Pode fechar esta aba."); }
$("#comecar").onclick = async () => {
  const f = falta(); if (f) { avisar(f[1], true); return irPara(f[0]); }
  $("#comecar").disabled = true;
  const dez = E.formato?.startsWith("10") && E.caminho === "formato", par = emUso().pede.length > 1 && !dez;
  const videos = lote() ? E.marcados.map((video) => ({ video, ...E.porVideo[video] })) : [{ video: dez ? E.narracao : E.video, ...(E.voz && !F()?.pasta.match(/^(09|10)/) && { voz: E.voz }), ...(par && { segundo: E.segundo }), ...(dez && { carrossel: E.carrossel }) }];
  try {
    const r = await fetch("/api/pronto", { method: "POST", body: JSON.stringify({ ...E, nivel: E.nivel || "completo", videos }) });
    if (!r.ok) throw Error((await r.json()).erro);
    fim(["Agora é com a ", el("i", {}, "IA")], (lote() && E.lote.aprovacao === "tudo" ? "Os vídeos vão para a pasta saida conforme ficarem prontos. A conversa mostra o andamento." : "Volte para a conversa. Quando a prévia estiver pronta, ela te chama para assistir.") + " Pode fechar esta aba.");
  } catch (e) { avisar(e instanceof TypeError ? "O painel foi fechado. Peça para abrir de novo na conversa." : e.message, true); $("#comecar").disabled = false; }
};
$(".logo").innerHTML = await (await fetch("/assets/marca-editai.svg")).text();
desenhar(); pausar(pausado);
