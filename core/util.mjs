// Funções comuns do motor. Só Node, FFmpeg e HyperFrames: funciona igual no Windows e no Mac.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/** A pasta do vídeo: a que a pessoa abriu. Dentro do pacote, é a do próprio pacote; dentro de projetos/<nome>, sobe até a do vídeo. */
function pastaDeTrabalho() {
  if (process.env.EDITAI_TRABALHO) return resolve(process.env.EDITAI_TRABALHO);
  const aqui = process.cwd(), rel = relative(RAIZ, aqui);
  if (!rel.startsWith("..") && !isAbsolute(rel)) return RAIZ;
  for (let p = aqui; dirname(p) !== p; p = dirname(p)) if (basename(dirname(p)) === "projetos" && ["palavras.json", "plano.json"].some((f) => existsSync(join(p, f)))) return dirname(dirname(p));
  return aqui;
}
export const TRABALHO = pastaDeTrabalho();
export const pastaProjeto = (nome) => join(TRABALHO, "projetos", nome);
/** Acha um arquivo citado no plano ou no comando: na pasta do vídeo ou no pacote (as trilhas, por exemplo). */
export const acharArquivo = (a) => [resolve(a), join(TRABALHO, a), join(RAIZ, a)].find(existsSync);
export const lerJson = (arq) => JSON.parse(readFileSync(arq, "utf8"));
export const gravarJson = (arq, dado) => writeFileSync(arq, JSON.stringify(dado, null, 1) + "\n");
export const r2 = (n) => Math.round(n * 100) / 100;
export const s3 = (n) => +n.toFixed(3);

// O que é da pessoa (marcas e fontes) fica fora da pasta do pacote: trocar o pacote por uma versão nova não apaga.
export const MINHA = process.env.EDITAI_PASTA || join(homedir(), ".editai");
const PASTAS_DE_ESTILO = [join(MINHA, "estilos"), join(RAIZ, "estilos")];
/** Arquivo do estilo: primeiro as marcas da pessoa, depois os que vêm no pacote. */
export const acharEstilo = (id) => PASTAS_DE_ESTILO.map((p) => join(p, id + ".json")).find(existsSync);
export const listarEstilos = () => PASTAS_DE_ESTILO.flatMap((p, k) => (existsSync(p) ? readdirSync(p).filter((f) => f.endsWith(".json") && !f.startsWith("teste-")).map((f) => ({ id: f.slice(0, -5), arq: join(p, f), meu: !k })) : [])).filter((e, i, l) => l.findIndex((x) => x.id === e.id) === i);
export const acharFonte = (f) => [join(MINHA, "fontes", f), join(RAIZ, "assets", "fonts", f)].find(existsSync);

export function falhar(msg) {
  console.error("\n[EditAI] " + msg + "\n");
  process.exit(1);
}

export function rodar(cmd, args, opcoes = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, ...opcoes });
  if (r.error?.code === "ENOENT") falhar(`Não encontrei o programa "${cmd}". Instale-o e tente de novo.`);
  if (r.status !== 0) falhar(`O comando "${cmd}" falhou:\n${(r.stderr || r.stdout || "").slice(-1500)}`);
  return r;
}

const SKILLS = [".claude/skills", ".agents/skills", ".codex/skills"].map((p) => join(homedir(), p));

/** Caminho de um arquivo dentro das skills instaladas do HyperFrames. */
export const naSkill = (rel) => SKILLS.map((s) => join(s, rel)).find(existsSync);

export function hyperframes(args, opcoes) {
  const lancador = naSkill("hyperframes/scripts/plugin-cli.mjs");
  if (!lancador) falhar("A skill do HyperFrames não está instalada. Rode: npx hyperframes skills update");
  return rodar(process.execPath, [lancador, ...args], opcoes);
}
