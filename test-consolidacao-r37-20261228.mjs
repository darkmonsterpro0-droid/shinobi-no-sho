// Consolidacao R37 — notificacao do gate Kamijutsu/
// Nintaijutsu novo da F1 (documents) localizada na
// superficie: antes vazava PT cru em en (padrao nao
// mapeado em localizar-motivo.mjs).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(JSON.parse(ler("./lang/pt-BR.json")));
const E = plano(JSON.parse(ler("./lang/en.json")));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const loc = ler("./module/localizar-motivo.mjs");
const NOVAS = ["MotivoExecutorGateShikigami",
  "MotivoExecutorGateAnjoPapel", "MotivoExecutorGateFuuinjutsu",
  "MotivoExecutorGateNintaijutsu"];
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k] && loc.includes(nome));
}
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos nas novas",
  NOVAS.every((n) => ph(P[`SHINOBI.Loc.${n}`])
    === ph(E[`SHINOBI.Loc.${n}`])));

globalThis.game = { i18n: { localize: (k) => E[k] ?? k } };
const { localizarMotivoExecutor } =
  await import("./module/localizar-motivo.mjs");
const casos = [
  ["Orbe de Papel so com Shikigami no Mai (aptidao, H1 pp. 58-60) — falta a aptidao na ficha, nada foi gasto.",
   /only with Shikigami no Mai/],
  ["Julgamento so com Shikigami no Mai nivel 2 (aptidao, H1 pp. 58-60) — falta a aptidao na ficha, nada foi gasto.",
   /level 2/],
  ["Emissario Divino exige Anjo de Papel (H1 p. 59) — falta o efeito escolhido, nada foi gasto.",
   /requires Anjo de Papel/],
  ["Emissario Divino exige Fuuinjutsu 8 (H1 p. 59) — nada foi gasto.",
   /requires Fuuinjutsu 8/],
  ["Nintaijutsu exige Forca 2; Velocista (H1 p. 61) — nada foi gasto.",
   /Nintaijutsu requires/]
];
for (const [motivo, esperado] of casos) {
  const saida = localizarMotivoExecutor(motivo);
  t(`en localiza: ${motivo.slice(0, 32)}...`,
    esperado.test(saida) && !/nada foi gasto|falta/.test(saida));
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
