// Decisão 18 (Ricardo 2026-12-28): Magen multi-alvo segue o livro
// −(1+n): "diminuir em 1 ponto +1 ponto para cada alvo (ou seja:
// -3 para dois alvos, -4 para três alvos...)". 1 alvo Dif cheia.
import { readFileSync } from "node:fs";
const lb = await import("./module/lb-resistencia.mjs");
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

check("1 alvo: Dif cheia", lb.difMagenMultiAlvo(14, 1) === 14);
check("0 alvos: Dif cheia", lb.difMagenMultiAlvo(14, 0) === 14);
check("2 alvos: −3", lb.difMagenMultiAlvo(14, 2) === 11);
check("3 alvos: −4 (14→10, não 9)", lb.difMagenMultiAlvo(14, 3) === 10);
check("5 alvos: −6", lb.difMagenMultiAlvo(14, 5) === 8);
check("Dif inválida → null", lb.difMagenMultiAlvo(null, 3) === null && lb.difMagenMultiAlvo("x", 3) === null);
check("n fracionário trunca", lb.difMagenMultiAlvo(14, 2.9) === 11);

const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const cfg = readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8");
check("card/textos sem fórmula antiga −(2+n)", !docs.includes("−(2+n)") && !cfg.includes("−(2+n)"));
check("card cita −(1+n)", docs.includes("−(1+n)"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
