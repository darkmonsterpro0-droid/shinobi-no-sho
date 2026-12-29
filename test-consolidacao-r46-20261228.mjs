// Consolidação R46: fontes Yamata (H2 pp.41–42, achado F2) nos arquivos
// das outras frentes — documents.mjs e data/actor.mjs ainda citavam pp.40–41.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
for (const f of ["module/documents.mjs", "module/data/actor.mjs"]) {
  const src = readFileSync(new URL(f, import.meta.url), "utf8");
  const linhasYamata = src.split("\n").filter(l => /Yamata/.test(l) && /H2 p/.test(l));
  t(`${f}: há citações Yamata`, linhasYamata.length > 0);
  t(`${f}: nenhuma citação Yamata pp.40–41`, !linhasYamata.some(l => /40[–-]41/.test(l)));
  t(`${f}: citações Yamata pp.41–42`, linhasYamata.every(l => /41[–-]42/.test(l)));
}
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
