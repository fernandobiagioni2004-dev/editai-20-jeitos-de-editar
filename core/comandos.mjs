// Uso: node core/comandos.mjs [--remover]
// Põe os comandos do EditAI (/editai, /editai-react, /meu-estilo...) na pasta pessoal, para funcionarem em qualquer pasta do computador.
// Só mexe no que ele mesmo criou. Se já existir um comando de mesmo nome feito por outra pessoa, guarda uma cópia antes.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { MINHA, RAIZ } from "./util.mjs";

const SELO = "<!-- Criado pelo instalador do EditAI: node core/comandos.mjs -->", barra = (p) => p.replace(/\\/g, "/"), PACOTE = barra(RAIZ);
const origem = join(RAIZ, ".claude", "skills"), nomes = readdirSync(origem).filter((n) => existsSync(join(origem, n, "SKILL.md")));
const ehNosso = (dir) => { try { return readFileSync(join(dir, "SKILL.md"), "utf8").includes(SELO); } catch { return false; } };
const guardados = [];

for (const casa of [".claude", ".agents"].map((p) => join(homedir(), p, "skills"))) {
  mkdirSync(casa, { recursive: true });
  // Sai o que uma versão antiga criou e a nova não tem mais.
  for (const n of readdirSync(casa)) if ((process.argv.includes("--remover") || !nomes.includes(n)) && ehNosso(join(casa, n))) rmSync(join(casa, n), { recursive: true });
  if (process.argv.includes("--remover")) continue;
  const onde = `${SELO}

> **Onde estão as coisas.** O pacote do EditAI fica em \`${PACOTE}\`. Todo caminho que começa com \`core/\`, \`components/\`, \`docs/\`, \`formats/\`, \`estilos/\` ou \`assets/\`, e também \`STATUS.md\`, \`CATALOGO.html\` e os instaladores, fica lá: use o caminho completo, inclusive nos comandos \`node core/...\` que aparecem nos guias. A gravação, \`entrada/\`, \`projetos/\` e \`saida/\` ficam na **pasta do vídeo**, a que a pessoa abriu. Rode os comandos a partir dela, sem entrar na pasta do pacote.
`;
  for (const n of nomes) {
    const dir = join(casa, n);
    if (existsSync(dir) && !ehNosso(dir)) {
      const copia = join(MINHA, "copias", `${n}-${new Date().toISOString().replace(/[:.]/g, "-")}`);
      cpSync(dir, copia, { recursive: true, dereference: true }); guardados.push(copia);
    }
    mkdirSync(dir, { recursive: true });
    const texto = readFileSync(join(origem, n, "SKILL.md"), "utf8").replace(/\r\n/g, "\n")
      .replace(/node core\/([\w-]+\.mjs)/g, (_, a) => `node "${PACOTE}/core/${a}"`)
      .replaceAll(".claude/skills/", barra(casa) + "/");
    const fim = texto.indexOf("\n---\n", 4) + 5;
    writeFileSync(join(dir, "SKILL.md"), texto.slice(0, fim) + "\n" + onde + texto.slice(fim));
  }
}
console.log(process.argv.includes("--remover") ? "Comandos do EditAI removidos. O pacote, os seus vídeos e as suas marcas continuam no lugar." : `${nomes.length} comandos prontos para usar em qualquer pasta.`);
if (guardados.length) console.log("Já havia comandos com o mesmo nome. Guardei uma cópia em:\n" + guardados.map((g) => "  " + g).join("\n"));
