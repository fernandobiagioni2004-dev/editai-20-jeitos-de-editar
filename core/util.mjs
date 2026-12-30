// Funções comuns do motor. Só Node, FFmpeg e HyperFrames: funciona igual no Windows e no Mac.
import { spawnSync } from "node:child_process";
import { closeSync, existsSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, dirname, isAbsolute, join, relative, resolve } from "node:path";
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
export const lerJson = (arq) => { const t = readFileSync(arq, "utf8"); try { return JSON.parse(t); } catch (e) { throw new Error(`O arquivo ${arq} está com erro de escrita (${e.message}). Corrija ou gere de novo.`); } };
const esperar = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
/** Troca o nome de um arquivo. No Windows, um programa com o arquivo aberto (player, antivírus) segura por um instante: tenta de novo. */
export function trocar(de, para) {
  for (let i = 0; ; i++) try { return renameSync(de, para); } catch (e) { if (!["EPERM", "EBUSY", "EACCES"].includes(e.code) || i > 9) throw e; esperar(200); }
}
/** Um por vez: dois programas mexendo no mesmo arquivo não se apagam. A trava some mesmo se o programa parar no meio. */
export function comTrava(arq, fn) {
  for (let i = 0; ; i++) {
    try { closeSync(openSync(arq, "wx")); break; } catch (e) {
      if (!["EEXIST", "EPERM", "EBUSY"].includes(e.code)) throw e;
      if (Date.now() - (statSync(arq, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > 10000) { rmSync(arq, { force: true }); continue; }
      if (i > 200) falhar("Outro programa está mexendo neste projeto. Tente de novo."); esperar(50);
    }
  }
  const solta = () => rmSync(arq, { force: true }); process.once("exit", solta);
  try { return fn(); } finally { process.removeListener("exit", solta); solta(); }
}
/** Grava ao lado e troca o nome: se o computador desligar no meio, o arquivo antigo continua inteiro. */
export const gravarJson = (arq, dado) => { const novo = `${arq}.${process.pid}.novo`; writeFileSync(novo, JSON.stringify(dado, null, 1) + "\n"); trocar(novo, arq); };
export const r2 = (n) => Math.round(n * 100) / 100;
export const s3 = (n) => +n.toFixed(3);

// O que é da pessoa (marcas e fontes) fica fora da pasta do pacote: trocar o pacote por uma versão nova não apaga.
export const MINHA = process.env.EDITAI_PASTA || join(homedir(), ".editai");
// Programas que o instalador guarda na pasta pessoal (o whisper no Windows) entram no caminho antes dos outros.
for (const p of ["whisper"]) if (existsSync(join(MINHA, p))) process.env.PATH = join(MINHA, p) + delimiter + process.env.PATH;
const PASTAS_DE_ESTILO = [join(MINHA, "estilos"), join(RAIZ, "estilos")];
/** Arquivo do estilo: primeiro as marcas da pessoa, depois os que vêm no pacote. */
export const acharEstilo = (id) => PASTAS_DE_ESTILO.map((p) => join(p, id + ".json")).find(existsSync);
export const listarEstilos = () => PASTAS_DE_ESTILO.flatMap((p, k) => (existsSync(p) ? readdirSync(p).filter((f) => f.endsWith(".json") && !f.startsWith("teste-")).map((f) => ({ id: f.slice(0, -5), arq: join(p, f), meu: !k })) : [])).filter((e, i, l) => l.findIndex((x) => x.id === e.id) === i);
export const acharFonte = (f) => [join(MINHA, "fontes", f), join(RAIZ, "assets", "fonts", f)].find(existsSync);

export function falhar(msg) {
  console.error("\n[EditAI] " + msg + "\n");
  process.exit(1);
}

// Erro não previsto em um comando do pacote: uma frase, sem o rastro do Node. Com EDITAI_DETALHES=1 aparece tudo.
if (process.argv[1] && !process.env.EDITAI_DETALHES && !relative(join(RAIZ, "core"), resolve(process.argv[1])).startsWith("..")) process.on("uncaughtException", (e) => {
  const onde = /((?:core|components|projetos)[\\/][^\s:()]+\.mjs):(\d+)/.exec(e?.stack || "");
  falhar(e?.code === "ENOENT" && e.path ? `Não achei ${e.path}. Confira o nome do projeto ou do arquivo.` : `${e?.message || e}${onde && !/está com erro de escrita/.test(e?.message) ? `\n(aconteceu em ${onde[1]}, linha ${onde[2]})` : ""}`);
});

export function rodar(cmd, args, opcoes = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 2 ** 31 - 1, ...opcoes });
  if (r.error?.code === "ENOENT") falhar(`Não encontrei o programa "${cmd}". Instale-o e tente de novo.`);
  if (r.status !== 0) opcoes.aoFalhar?.();
  if (r.status !== 0 && /No space left on device|ENOSPC/.test(String(r.stderr))) falhar("O disco encheu no meio do trabalho. Libere espaço e rode de novo.");
  if (r.status !== 0) falhar(`O comando "${cmd}" falhou:\n${String(r.stderr || r.stdout || "").slice(-1500)}`);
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
