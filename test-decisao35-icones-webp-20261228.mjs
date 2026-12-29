// Decisão 35 (2026-12-28): ícones do compêndio PNG→WebP + dedup por hash.
// Toda referência webp resolve pra arquivo existente; nenhuma ref .png de
// ícone do compêndio sobra em packs/catálogos; contagem de entradas intacta.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const RAIZ = new URL(".", import.meta.url).pathname;
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

const packsDir = join(RAIZ, "compendium/packs");
const dbs = readdirSync(packsDir).filter(f => f.endsWith(".db"));
const fontes = [...dbs.map(f => join(packsDir, f)),
  join(RAIZ, "module/config.mjs"), join(RAIZ, "module/catalogo-aptidoes-completo.mjs")];
const refs = new Set(); let refsPng = 0, entradas = 0;
for (const arq of fontes) {
  const s = readFileSync(arq, "utf8");
  for (const m of s.matchAll(/modules\/shinobi-no-sho-compendium\/(assets\/[^"]+\.webp)/g)) refs.add(m[1]);
  refsPng += (s.match(/modules\/shinobi-no-sho-compendium\/assets\/[^"]+\.png/g) || []).length;
}
for (const db of dbs) {
  entradas += readFileSync(join(packsDir, db), "utf8").split("\n").filter(l => l.trim()).length;
}
t("nenhuma referência .png de ícone do compêndio", refsPng === 0);
t("288 referências webp únicas (dedup por hash)", refs.size === 288);
t("toda referência webp existe em disco",
  [...refs].every(r => existsSync(join(RAIZ, "compendium", r))));
t("31 packs .db", dbs.length === 31);
t("627 linhas (538 entradas + 89 pastas)", entradas === 627);
const webps = [];
const varrer = d => { for (const e of readdirSync(d, { withFileTypes: true }))
  e.isDirectory() ? varrer(join(d, e.name)) : e.name.endsWith(".webp") && webps.push(e.name); };
varrer(join(RAIZ, "compendium/assets"));
t("288 arquivos webp em assets", webps.length === 288);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
