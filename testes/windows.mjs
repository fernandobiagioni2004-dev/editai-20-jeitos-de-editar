// Faz no Windows o que um aluno faz: corta, monta, confere, exporta. A gravação é o personagem do pacote com a voz do próprio Windows.
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), ".."), P = join(tmpdir(), "Meus vídeos & ação"), saida = join(RAIZ, "resultado");
for (const d of ["entrada", "minha"]) mkdirSync(join(P, d), { recursive: true }); mkdirSync(saida, { recursive: true });
const env = { ...process.env, EDITAI_TRABALHO: P }; let ruins = 0;
const diz = (nome, ok, d = "") => { if (!ok) ruins++; console.log(`${ok ? "PASSOU" : "FALHOU"}  ${nome}${d ? ": " + d : ""}`); };
const rodar = (c, a, o = {}) => { const t = Date.now(), r = spawnSync(c, a, { cwd: P, env, encoding: "utf8", maxBuffer: 1e9, ...o }); return { ok: r.status === 0, texto: `${r.stdout || ""}${r.stderr || ""}${r.error || ""}`, s: ((Date.now() - t) / 1000).toFixed(0) }; };
const no = (arq, ...a) => rodar(process.execPath, [join(RAIZ, "core", arq), ...a]), ler = (f) => JSON.parse(readFileSync(f, "utf8"));
const passo = (nome, r, fim = 500) => { diz(nome, r.ok, `${r.s} s\n${r.texto.trim().slice(-fim)}\n`); return r.ok; };

// frases com 1,2 s de silêncio entre elas: dá para saber a hora certa de cada começo
const frases = ["Banana computador internet.", "Editor de video no celular.", "Projeto completo resultado final.", "Musica tomate chocolate."], wavs = [];
frases.forEach((f, i) => { const w = join(P, `f${i}.wav`), ps = `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.Rate = -2; $s.SetOutputToWaveFile('${w}'); $s.Speak('${f}'); $s.Dispose()`; const r = rodar("powershell", ["-NoProfile", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")]); if (!r.ok) diz("voz do Windows", false, r.texto.slice(-300)); wavs.push(w); });
const limpa = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", fala = join(P, "entrada", "gravação d'aula & teste.mp4");
passo("gravação de teste", rodar("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", join(RAIZ, "formats", "15-zoom-na-palavra", "estilos", "editai.mp4"), ...wavs.flatMap((w) => ["-i", w]), "-filter_complex", wavs.map((_, i) => `[${i + 1}:a]aresample=48000,${limpa},asetpts=N/SR/TB,adelay=${i ? 1200 : 300}:all=1[a${i}]`).join(";") + `;${wavs.map((_, i) => `[a${i}]`).join("")}concat=n=${wavs.length}:v=0:a=1,asetpts=N/SR/TB[a];[0:v]scale=1080:1920,fps=30[v]`, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", fala]));

if (existsSync(fala)) copyFileSync(fala, join(saida, "gravacao.mp4"));
// item C5: a hora das palavras
if (passo("corte inteiro, com transcrição", no("cortar.mjs", fala, "inteiro", "--inteiro"), 900)) {
  const c = ler(join(P, "projetos", "inteiro", "palavras.json")), log = rodar("ffmpeg", ["-hide_banner", "-nostats", "-i", join(P, "projetos", "inteiro", "assets", "video.mp4"), "-vn", "-af", "silencedetect=noise=-38dB:d=1", "-f", "null", "-"]).texto;
  const inicios = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((x) => +x[1]).slice(0, wavs.length - 1), erro = inicios.map((t) => Math.min(...c.palavras.map((p) => Math.abs(p.a - t))));
  diz("whisper: começo de cada frase na hora certa", inicios.length >= 3 && Math.max(...erro) < 0.3, `diferenças de ${erro.map((x) => x.toFixed(2)).join(", ")} s. Frases em ${inicios.map((x) => x.toFixed(2)).join(", ")}; palavras: ${c.palavras.map((p) => `${p.t}@${p.a}`).join(" ")}`);
  diz("rosto encontrado (motor de rosto no Windows)", existsSync(join(P, "projetos", "inteiro", "rosto.json")));
}
if (passo("corte das pausas", no("cortar.mjs", fala, "aula", "--lado", "1080", "--fps", "30"), 900)) {
  const c = ler(join(P, "projetos", "aula", "palavras.json")), n = c.palavras.length; diz("pausas saíram", c.trechos.length >= 3 && c.duracao < c.duracaoBruto - 1.5, `${c.duracaoBruto} s para ${c.duracao} s, ${c.trechos.length} trechos, ${n} palavras`);
  const meio = Math.max(3, n >> 1);
  writeFileSync(join(P, "projetos", "aula", "plano.json"), JSON.stringify({ titulo: "Teste no Windows", formato: "13-reels-de-negocio", estilo: "editai", capa: { texto: "Teste no Windows", forte: "Windows" }, cenas: [{ de: 0, tipo: "rosto" }, { de: meio, tipo: "dividida", grafico: { tipo: "lista", titulo: "Funciona", itens: [{ texto: "Ação e acento", icone: "olho", em: meio }, { texto: "Legenda", icone: "olho", em: Math.min(n - 1, meio + 1) }] } }] }));
  passo("montagem", no("montar.mjs", "aula"));
  mkdirSync(join(P, "saida"), { recursive: true });
  const ok = passo("exportação e conferência", no("exportar.mjs", "aula"), 1500);
  if (ok) {
    copyFileSync(join(P, "saida", "aula.mp4"), join(saida, "aula.mp4")); cpSync(join(P, "projetos", "aula", "conferencia.jpg"), join(saida, "conferencia.jpg"));
    diz("legenda e capa ao lado do vídeo", existsSync(join(P, "saida", "aula.srt")) && existsSync(join(P, "saida", "aula-capa.jpg")));
  }
  passo("retomada", no("andamento.mjs", "ver"));
}
passo("computador conferido", no("conferir.mjs"), 900);
console.log(ruins ? `\n${ruins} falharam` : "\nTudo passou"); process.exit(ruins ? 1 : 0);
