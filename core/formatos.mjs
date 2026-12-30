// A lista dos formatos, lida das pastas em formats/. Usada pelo catálogo e pelo painel.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { lerJson, RAIZ } from "./util.mjs";

export const GRUPOS = [["Reação e contexto", 1, 4], ["Estrutura narrativa", 5, 8], ["Multiformato", 9, 12], ["Fala direta", 13, 16], ["Explicação visual", 17, 20]];

export function lerFormatos() {
  const status = readFileSync(join(RAIZ, "STATUS.md"), "utf8");
  return readdirSync(join(RAIZ, "formats")).filter((p) => /^\d\d-/.test(p)).sort().map((pasta) => {
    const dir = join(RAIZ, "formats", pasta), cfg = lerJson(join(dir, "config.json")), md = readFileSync(join(dir, "FORMAT.md"), "utf8"), ped = readFileSync(join(dir, "example-prompt.md"), "utf8");
    const campo = (n) => md.match(new RegExp(`\\*\\*${n}:\\*\\* (.+)`))?.[1] ?? "";
    return { pasta, nome: cfg.nome, n: String(cfg.numero).padStart(2, "0"), num: cfg.numero, objetivo: campo("Objetivo"), grave: campo("Entrada obrigatória"), pedido: ped.match(/^> (.+)$/m)?.[1] ?? "", ajustes: [...ped.matchAll(/^- "(.+)"$/gm)].map((m) => m[1]),
      pronto: new RegExp(`\\| ${String(cfg.numero).padStart(2, "0")} \\|[^|]+\\| Concluído`).test(status), longo: existsSync(join(dir, "preview-gravacao.mp4")), video: existsSync(join(dir, "preview.mp4")), bruto: existsSync(join(dir, "bruto")), deitado: cfg.numero === 12 };
  });
}
