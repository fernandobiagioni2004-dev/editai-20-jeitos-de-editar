// Uso: node core/capturar.mjs <endereço> <nome-do-projeto> [--nome estudo] [--inteira] [--texto "pedaço exato para marcar"] [--celular]
// Fotografa uma página pública em alta, guarda em assets/ e anota endereço e data. Com --texto, devolve as medidas para o marca-texto da peça "noticia".
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { falhar, gravarJson, hyperframes, lerJson, pastaProjeto } from "./util.mjs";

const args = process.argv.slice(2), op = (k) => { const i = args.indexOf("--" + k); return i < 0 ? undefined : args[i + 1]; }, [endereco, nome] = args;
let url; try { url = new URL(endereco); } catch { falhar("Diga o endereço completo e o projeto. Ex.: node core/capturar.mjs https://exemplo.com meu-video"); }
if (!/^https?:$/.test(url.protocol)) falhar("Só abro páginas http ou https.");
if (!nome || !existsSync(pastaProjeto(nome))) falhar("Diga um projeto que já existe.");
const achar = (d, n = 0) => { if (n > 6 || !existsSync(d)) return null; for (const f of readdirSync(d)) { const p = join(d, f); if (/^chrome-headless-shell(\.exe)?$/.test(f) && statSync(p).isFile()) return p; if (statSync(p).isDirectory()) { const r = achar(p, n + 1); if (r) return r; } } return null; };
const pastaChrome = join(homedir(), ".cache", "hyperframes", "chrome"); let chrome = achar(pastaChrome);
if (!chrome) { hyperframes(["browser", "ensure"]); chrome = achar(pastaChrome) ?? falhar("Não achei o navegador de gravação. Rode: node core/navegador.mjs"); }
const [L, A] = args.includes("--celular") ? [430, 760] : [1100, 1300], id = (op("nome") ?? url.hostname.replace(/^www\./, "")).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40), arq = `pagina-${id}.png`;
mkdirSync(join(pastaProjeto(nome), "assets"), { recursive: true });

// conversa direto com o navegador: abre, espera, fecha avisos comuns de cookies recusando, mede e fotografa
const p = spawn(chrome, ["--headless", "--remote-debugging-port=0", "--hide-scrollbars", "--no-first-run", `--window-size=${L},${A}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const fim = (m) => { p.kill(); falhar(m); }, relogio = setTimeout(() => fim("A página demorou demais para abrir."), 60000);
const ws = await new Promise((ok, erro) => { let t = ""; p.stderr.on("data", (c) => { t += c; const m = /ws:\/\/[^\s]+/.exec(t); if (m) ok(m[0]); }); p.on("exit", () => erro(Error("fechou"))); }).catch(() => fim("O navegador não abriu."));
const porta = new URL(ws).port, aba = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: "PUT" })).json(), s = new WebSocket(aba.webSocketDebuggerUrl); await new Promise((ok) => { s.onopen = ok; });
let n = 0; const espera = new Map(), ouvir = new Map(); s.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { espera.get(m.id)?.(m); espera.delete(m.id); } else ouvir.get(m.method)?.(m.params); };
const cdp = (method, params = {}) => new Promise((ok) => { espera.set(++n, (m) => ok(m.result ?? { erro: m.error?.message })); s.send(JSON.stringify({ id: n, method, params })); }), js = async (e) => (await cdp("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await cdp("Page.enable"); await cdp("Network.enable"); let estado = 0; ouvir.set("Network.responseReceived", (x) => { if (x.type === "Document" && !estado) estado = x.response.status; });
await cdp("Emulation.setDeviceMetricsOverride", { width: L, height: A, deviceScaleFactor: 2, mobile: L < 600 });
const carregou = new Promise((ok) => ouvir.set("Page.loadEventFired", ok)), nav = await cdp("Page.navigate", { url: url.href });
if (nav.errorText) fim(`A página não abriu (${nav.errorText}).`);
await Promise.race([carregou, new Promise((ok) => setTimeout(ok, 25000))]); await new Promise((ok) => setTimeout(ok, 1500));
if (estado >= 400 || (await js('!!document.querySelector("input[type=password]")'))) fim(`Essa página ${estado >= 400 ? `respondeu com erro ${estado}` : "pede senha"}. Peça um print para a pessoa.`);
await js(`(()=>{const b=[...document.querySelectorAll('button,a[role=button],[role=button]')].find(e=>/^(recusar|rejeitar|rejeitar tudo|recusar tudo|reject all|reject|decline|decline all|only necessary|somente necess[aá]rios|continuar sem aceitar)$/i.test(e.innerText.trim()));b&&b.click()})()`); await new Promise((ok) => setTimeout(ok, 700));
const alvo = op("texto"); let marca = null;
if (alvo) {
  marca = await js(`(()=>{const q=${JSON.stringify(alvo)}.toLowerCase().replace(/\\s+/g,' ');const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t='',m=[];for(let e;e=w.nextNode();){const p=e.parentElement;if(!p||/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)||!p.getClientRects().length)continue;for(let i=0;i<e.data.length;i++){const c=/\\s/.test(e.data[i])?' ':e.data[i].toLowerCase();if(c===' '&&t.endsWith(' '))continue;t+=c;m.push([e,i])}}const i=t.indexOf(q);if(i<0)return null;const r=document.createRange();r.setStart(...m[i]);const f=m[i+q.length-1];r.setEnd(f[0],f[1]+1);r.startContainer.parentElement.scrollIntoView({block:'center',behavior:'instant'});const b=r.getClientRects()[0],u=r.getBoundingClientRect();return{x:b.left,y:b.top,w:b.width,h:b.height,linhas:Math.round(u.height/b.height)}})()`);
  if (!marca) fim(`Não achei "${alvo}" na página. Copie o trecho exatamente como está lá.`);
  await new Promise((ok) => setTimeout(ok, 600));
}
const alto = args.includes("--inteira") && !alvo ? Math.min(6000, await js("document.documentElement.scrollHeight")) : A, foto = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: alto > A, ...(alto > A && { clip: { x: 0, y: 0, width: L, height: alto, scale: 1 } }) }), titulo = await js("document.title");
clearTimeout(relogio); s.close(); p.kill();
if (!foto.data) falhar("Não consegui fotografar a página.");
writeFileSync(join(pastaProjeto(nome), "assets", arq), Buffer.from(foto.data, "base64"));
const O = join(pastaProjeto(nome), "origens.json"), lista = existsSync(O) ? lerJson(O) : []; gravarJson(O, [...lista.filter((x) => x.arquivo !== arq), { arquivo: arq, origem: url.href, titulo, quando: new Date().toISOString() }]);
const f = (v) => +v.toFixed(4); console.log(`Página: ${titulo}\n"foto": "assets/${arq}", "proporcao": ${f(alto / L)}`);
if (marca) console.log(`Trecho: "x": ${f((marca.x + marca.w / 2) / L)}, "y": ${f((marca.y + marca.h / 2) / A)}, "marca": [${[marca.x / L, marca.y / A, marca.w / L, marca.h / A].map(f).join(", ")}]${marca.linhas > 1 ? `\nO trecho ocupa ${marca.linhas} linhas; a marca cobre só a primeira. Prefira um trecho de uma linha.` : ""}`);
