// Alinhamento design: toda carta do fichário partilha a mesma
// geometria Atlas (238px, padding 8/12, raio 2, sombra dura 6,
// gap 6) — trocar de carta não pode pular o desenho.
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cartas = ["personagem","padrao","movimento","parcial","completa","equipamentos","modos","sensores"];
for (const c of cartas) {
  const regras = [...css.matchAll(new RegExp(`\\.hud-carta\\[data-carta="${c}"\\]\\{([^}]*)\\}`, "g"))].map(m => m[1]).join(";");
  t(`${c} padding 8/12`, /padding:8px 12px/.test(regras));
  t(`${c} raio 2`, /border-radius:2px/.test(regras));
  t(`${c} sombra dura`, /box-shadow:6px 6px 0 #a31f14/.test(regras));
  t(`${c} altura 238`, new RegExp(`data-carta="${c}"[^}]*height:min\\(238px`).test(css) || c !== "sensores" && /238px/.test(regras) || new RegExp(`\\[data-carta="${c}"\\][^{]*\\{[^}]*238px`).test(css));
}
t("sensores gap atlas", /\.hud-carta\[data-carta="sensores"\] \.hud-sentidos>p\{[^}]*gap:var\(--atlas-espaco\)/.test(css));
t("sensores corpo gap atlas", /\.hud-carta\[data-carta="sensores"\] \.hud-carta-corpo\{[^}]*gap:var\(--atlas-espaco\)/.test(css));
console.log(`alinhamento design: ${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
