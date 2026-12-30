// O que a montagem em pé (montar.mjs) e a deitada (montar-horizontal.mjs) têm em comum.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { medirVideo } from "./midia.mjs";
import { falhar, lerJson, r2, RAIZ, s3 } from "./util.mjs";

/** Cenas feitas sob medida para este vídeo: funções iguais às de components/, em projetos/<nome>/cenas.mjs.
 *  O projeto pode estar em qualquer pasta do computador: "../../components/" sempre aponta para o pacote. */
export async function lerCenas(pasta) {
  const arq = join(pasta, "cenas.mjs"), copia = join(pasta, ".cenas.mjs");
  if (!existsSync(arq)) return {};
  writeFileSync(copia, readFileSync(arq, "utf8").replace(/(["'])(?:\.\.\/)+(components|core)\//g, (_, q, p) => q + pathToFileURL(join(RAIZ, p)).href + "/"));
  try { return await import(pathToFileURL(copia)); } finally { rmSync(copia); }
}

/** Confere o plano antes de montar: o erro diz o que falta e onde. */
export function conferirPlano(plano, corte) {
  if (!plano.formato || !existsSync(join(RAIZ, "formats", plano.formato, "config.json"))) falhar(plano.formato ? `O formato "${plano.formato}" não existe. Use o nome de uma pasta de formats/.` : 'Falta o formato no plano. Exemplo: "13-reels-de-negocio".');
  if (!plano.cenas && corte.cameras) return;
  if (!Array.isArray(plano.cenas) || !plano.cenas.length) falhar("O plano não tem nenhuma cena.");
  const fim = corte.palavras.length - 1;
  plano.cenas.forEach((c, k) => {
    const qual = `A cena ${k + 1} (${c.tipo || "sem tipo"})`, antes = plano.cenas[k - 1]?.de;
    if (!Number.isInteger(c.de)) falhar(`${qual} não diz em que palavra começa.`);
    if (c.de < 0 || c.de > fim) falhar(`${qual} começa na palavra ${c.de}, que não existe (a última é ${fim}).`);
    if (k && c.de <= antes) falhar(`${qual} começa na palavra ${c.de}, antes da cena anterior (${antes}). Ponha as cenas em ordem.`);
    if (c.grafico && !c.grafico.tipo) falhar(`${qual} tem um gráfico sem tipo.`);
  });
}
/** Desenha o gráfico; se faltar informação nele, diz qual cena e qual gráfico. */
export const semSusto = (fn, c) => (...a) => { try { return fn(...a); } catch (e) { falhar(`O gráfico "${c.grafico.tipo}" da ${c.id} está sem uma informação que ele precisa (veja docs/pecas.md). Detalhe: ${e.message}`); } };

const meio = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
/** De onde vem a medida do rosto: plano.rosto (correção à mão, vale para o vídeo todo) ou rosto.json, medido sozinho.
 *  Devolve { fixo, auto, em(t), cena(ini, fim) }; cena() diz também se a pessoa andou ("anda"). */
export function lerRosto(pasta, plano) {
  const arq = join(pasta, "rosto.json");
  if (plano.rosto) { const m = plano.rosto; if (![m.topo, m.queixo, m.centro].every(Number.isFinite) || m.queixo <= m.topo) falhar("Em rosto, no plano, faltam medidas: topo, queixo e centro, em pontos da imagem, com o queixo abaixo do topo. Ou apague e rode node core/rosto.mjs."); return { ...m, auto: false, em: () => m, cena: () => m, desvios: existsSync(arq) ? lerJson(arq).desvios : [] }; }
  if (!existsSync(arq)) return null;
  const { pontos, geral, desvios, taxa, cortes = [0] } = lerJson(arq), ponto = ([, topo, queixo, centro]) => ({ topo, queixo, centro });
  // na emenda do corte a pessoa pode ter mudado de lugar: nunca mistura os dois lados
  const lado = (t) => cortes.findLastIndex((c) => c <= t + 0.001);
  const em = (t) => { const i = Math.min(pontos.length - 1, Math.max(0, t * taxa)), n = lado(t); let a = Math.floor(i), b = Math.min(pontos.length - 1, a + 1); if (lado(pontos[a][0]) !== n) a = b; if (lado(pontos[b][0]) !== n) b = a; const k = a === b ? 0 : i - a, [A, B] = [ponto(pontos[a]), ponto(pontos[b])]; return Object.fromEntries(Object.keys(A).map((c) => [c, A[c] + (B[c] - A[c]) * k])); };
  return { ...geral, auto: true, desvios, cortes, em, cena: (ini, fim) => {
    const l = pontos.filter((p) => p[0] >= ini - 0.01 && p[0] <= fim + 0.01); if (!l.length) return em(ini);
    const [topo, queixo, centro] = [1, 2, 3].map((k) => meio(l.map((p) => p[k]))), foge = (k, m) => Math.max(...l.map((p) => Math.abs(p[k] - m)));
    // o zoom é um só na cena inteira, o bastante para o ponto mais afastado: senão a imagem "respira" enquanto a pessoa anda
    return { topo, queixo, centro, alt: queixo - topo, minimo: Math.max(...l.map((p) => paraCentralizar(p[3]))), anda: foge(3, centro) > 34 || foge(1, topo) > 60 };
  } };
}
/** Zoom mínimo para o rosto chegar ao meio da tela sem mostrar borda vazia. Só quando a medida é automática. */
export const paraCentralizar = (centro, W = 1080) => Math.min(1.7, Math.max(1, W / 2 / centro, W / 2 / (W - centro)));

/** Câmera que acompanha: "estado(t)" devolve {s,x,y}; sai uma linha do GSAP a cada passo curto. */
export function percurso(alvo, estado, a, b, escreve, cortes = []) {
  const meio = cortes.find((c) => c > a + 0.02 && c < b - 0.02);
  if (meio !== undefined) return percurso(alvo, estado, a, meio, escreve).concat(`tl.set("${alvo}",{${escreve(estado(meio))}},${s3(meio)});`, percurso(alvo, estado, meio, b, escreve, cortes));
  const l = [], passo = 0.2, n = Math.max(1, Math.round((b - a) / passo)), d = (b - a) / n;
  for (let i = 0; i < n; i++) l.push(`tl.to("${alvo}",{${escreve(estado(a + d * (i + 1) - (i === n - 1 ? 0.004 : 0)))},duration:${s3(d)},ease:"none"},${s3(a + d * i)});`);
  return l.join("");
}

/** Clipe de apoio da cena: confere o arquivo e devolve o HTML do vídeo, sem som. */
export function clipe(c, pasta, estilo, dur) {
  if (!c.video) falhar(`A ${c.id} é "apoio": diga o clipe em "video" (veja docs/clipes.md).`);
  const arq = join(pasta, "assets", basename(c.video));
  if (!existsSync(arq)) falhar(`Não achei o clipe "${c.video}" em projetos/.../assets/. Traga com: node core/clipe.mjs <arquivo> <projeto>`);
  const m = medirVideo(arq), inicio = c.inicio || 0;
  if (!m.imagem) falhar(`O clipe "${c.video}" não tem imagem.`);
  if (m.duracao - inicio < dur - 0.05) falhar(`O clipe "${c.video}" tem ${r2(m.duracao - inicio)} s e a ${c.id} dura ${dur} s. Escolha outro clipe ou troque de cena antes.`);
  return `<div id="${c.id}-cl" style="position:absolute;overflow:hidden;${estilo}" data-layout-allow-overflow><video id="${c.id}-v" class="clip" src="assets/${basename(c.video)}" data-start="${c.ini}" data-duration="${dur}" data-media-start="${inicio}" data-track-index="1" data-layout-allow-overflow data-layout-allow-occlusion muted playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${c.posicao || "50% 50%"}"></video></div>`;
}

/** Título que aparece só no primeiro quadro: é a imagem que o Instagram e o YouTube usam na grade. */
export function capa(plano, cfg, esc, fps, W, H) {
  if (!plano.capa) return "";
  const { texto, forte = "", posicao = "baixo" } = typeof plano.capa === "string" ? { texto: plano.capa } : plano.capa, L = W > H ? W * 0.62 : W * 0.84;
  if (!texto) falhar('A capa precisa de "texto".');
  const maior = Math.max(...texto.split(/\s+/).map((p) => p.length)), tam = Math.round(Math.min(W > H ? 150 : 148, L / (0.68 * maior), Math.sqrt((L * H * 0.3) / (0.72 * texto.length))));
  const i = forte ? texto.toLowerCase().indexOf(forte.toLowerCase()) : -1, t = i < 0 ? esc(texto) : `${esc(texto.slice(0, i))}<em>${esc(texto.slice(i, i + forte.length))}</em>${esc(texto.slice(i + forte.length))}`;
  // o recorte da grade do Instagram fica com o meio da tela: o texto não sai dele
  return `<style>#capa{position:absolute;inset:0;z-index:20;background:linear-gradient(${posicao === "alto" ? "0deg" : "180deg"},transparent 35%,rgba(8,8,8,.88) 78%)}#capa div{position:absolute;left:${(W - L) / 2}px;width:${L}px;${posicao === "alto" ? `top:${H * 0.15}px` : `bottom:${W > H ? H * 0.12 : H * 0.17}px`};text-align:center;font:800 ${tam}px/1.02 var(--fd);letter-spacing:-.03em;color:#fff;text-wrap:balance}#capa em{font-style:normal;color:var(--corv)}</style><div id="capa" class="clip" data-start="0" data-duration="${s3(1 / fps)}" data-track-index="12" data-layout-allow-occlusion data-layout-allow-overlap><div data-layout-allow-overlap>${t}</div></div>`;
}
