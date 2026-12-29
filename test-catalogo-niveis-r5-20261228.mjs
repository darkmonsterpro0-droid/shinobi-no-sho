// Rodada 5 consolidação: níveis do catálogo conferidos nos livros pela Frente 2.
// Onda Explosiva é Nv5 (LB p.102/GAS p.55); Repelir é Nv2 (GAS p.50-51).
import { PODERES_COMUNS } from "./module/config.mjs";
let ok = 0, total = 0;
const eq = (nome, got, want) => { total++; if (got === want) ok++; else console.error(`FAIL ${nome}: ${got} != ${want}`); };
const efeito = (id) => PODERES_COMUNS.flatMap(p => p.efeitos ?? []).find(e => e.id === id);
eq("ondaExplosiva nivel", efeito("ondaExplosiva")?.nivel, 5);
eq("repelir nivel", efeito("repelir")?.nivel, 2);
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
