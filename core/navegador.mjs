// Uso: node core/navegador.mjs
// Baixa, uma vez só, o navegador que o HyperFrames usa para gravar o vídeo.
import { hyperframes } from "./util.mjs";
hyperframes(["browser", "ensure"]);
console.log("Navegador de gravação pronto.");
