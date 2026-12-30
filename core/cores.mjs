// As cinco cores de uma marca a partir de uma só. Usado pelo painel (no navegador) e pelo motor.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => "#" + v.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0")).join("");
const mistura = (a, b, q) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v * q + y[i] * (1 - q))); };
const luz = (h) => rgb(h).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** Fundo, cartões e texto ganham um toque da cor da marca; a segunda cor é a principal, clareada ou escurecida até dar para ler. */
export function coresDaMarca(principal, fundo) {
  const claro = fundo === "claro", base = claro
    ? { fundo: mistura(principal, "#faf9f7", 0.04), superficie: "#ffffff", texto: mistura(principal, "#141416", 0.06) }
    : { fundo: mistura(principal, "#0c0c0e", 0.05), superficie: mistura(principal, "#1d1d20", 0.07), texto: "#f6f3ef" };
  let secundaria = principal;
  for (let q = 0.9; q > 0.1 && (secundaria === principal || contraste(secundaria, base.fundo) < 5); q -= 0.08) secundaria = mistura(principal, claro ? "#101012" : "#ffffff", q);
  return { principal, secundaria, ...base };
}
/** Cor da marca que quase some no fundo escolhido. */
export const some = (principal, superficie) => contraste(principal, superficie) < 2.6;
/** Letras prontas: [nome, combina com texto corrido?]. As que não combinam ficam só nos títulos e na legenda. */
export const LETRAS = [["Inter", true], ["Montserrat", true], ["Poppins", true], ["Outfit", true], ["Nunito", true], ["Roboto", true], ["Oswald", false], ["League Gothic", false], ["Archivo Black", false], ["Playfair Display", false], ["EB Garamond", true], ["JetBrains Mono", true], ["Space Mono", true]];
