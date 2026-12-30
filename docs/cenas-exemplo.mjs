// Exemplo de cena sob medida. Copie para projetos/<nome>/cenas.mjs, troque o desenho e use no plano:
// { "de": 0, "ate": 14, "tipo": "dividida", "grafico": { "tipo": "pedidoNoSite", "pedido": 4, "clica": 9 } }
// Cada função recebe { c, id, t, dur, esc }; c são as chaves do grafico. t(palavra) devolve o segundo, dentro da cena, em que ela é dita.
import { anda, camera, cursor, CSS_CURSOR, CSS_JANELA, CSS_MESA, digita, digitado, entra, foco, giro, janela, mesa, palco } from "../../components/cinema.mjs";

/** Uma página abre, a pessoa escreve o pedido enquanto fala, o cursor clica e o botão responde. */
export function pedidoNoSite({ c, id, t, dur, esc }) {
  const { pedido, clica, endereco = "seusite.com", texto = "Quero um orçamento", botao = "Enviar" } = c;
  const a = t(pedido), b = t(clica), partes = [[a, texto]];
  return {
    area: [0, 860],
    css: palco(id, CSS_MESA + CSS_CURSOR + CSS_JANELA + `.cx{position:absolute;left:120px;right:120px;top:150px;padding:44px;border-radius:32px;background:#f4f4f4;font:500 46px/1.3 var(--ft);min-height:180px}.cx i{font-style:normal}.bt{position:absolute;right:120px;top:380px;padding:26px 54px;border-radius:26px;background:var(--cor);color:var(--tinta,#0b0b0b);font:700 42px/1 var(--fd)}`),
    html: mesa(id, janela(id + "-j", esc(endereco), 1000, 560, `<div class="cx">${digitado(id, partes, esc)}</div><div class="bt" id="${id}-b">${esc(botao)}</div>`)) + cursor(id),
    js: giro(id, [12, -14, 2], [4, -5, 0], dur) + entra(`#${id}-m`, 0) + camera(`#${id}-j`, foco(500, 300, 0.92), [[a, foco(460, 260, 1.12), 0.9], [b - 0.5, foco(560, 330, 1.06), 0.8]])
      + digita(id, partes, Math.max(0.4, b - a - 0.4)) + anda(`#${id}-c`, [900, 820], [[b, 775, 590, true, 0.7]])
      + `tl.to("#${id}-b",{scale:.93,duration:.09,yoyo:true,repeat:1,ease:"power1.inOut"},${b.toFixed(2)});`,
    sons: [{ t: a, tipo: "pop" }, { t: b, tipo: "clique" }],
  };
}
