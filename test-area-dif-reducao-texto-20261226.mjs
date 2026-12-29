// R1 (Ricardo 2026-12-26): Dif de área/multi-alvo só reduz quando a
// regra do próprio efeito menciona a redução. Sem menção = Dif cheia
// por alvo. Magen -(1+n) (LB p.234, decisão 18) e Infligir Medo -(1+n) (H2
// p.39-40) reduzem porque o texto deles manda; Ebulição/Ouro não.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const { planoConsequenciaRestrito } = await import("./module/restritos-consequencia.mjs");
const { difMagenMultiAlvo } = await import("./module/lb-resistencia.mjs");
const ctx = { nivelUsado: 6, comprado: 10, espirito: 10, inteligencia: 10 };

// Sem redução no texto: Dif idêntica com 1 ou vários alvos
const eb1 = planoConsequenciaRestrito("gobiFutton", "ebulicao",
  { ...ctx, nivelUsado: 3, quantidadeAlvos: 1 });
const eb3 = planoConsequenciaRestrito("gobiFutton", "ebulicao",
  { ...ctx, nivelUsado: 3, quantidadeAlvos: 3 });
check("Ebulição: Dif cheia igual p/ 1 e 3 alvos (GAS p.103-105)",
  eb1.resistencia.dif === 17 && eb3.resistencia.dif === 17); // mín. usado 4 c/ Ebulição 2
const ouro1 = planoConsequenciaRestrito("jiton2", "ouroReluzente",
  { ...ctx, quantidadeAlvos: 1 });
const ouro4 = planoConsequenciaRestrito("jiton2", "ouroReluzente",
  { ...ctx, quantidadeAlvos: 4 });
check("Ouro Reluzente: Dif cheia igual p/ 1 e 4 alvos (H2 p.66-67)",
  ouro1.resistencia.dif === ouro4.resistencia.dif);

// Redução escrita no próprio efeito: aplica
const medo1 = planoConsequenciaRestrito("hebinomichi", "infligirMedo",
  { ...ctx, quantidadeAlvos: 1 });
const medo3 = planoConsequenciaRestrito("hebinomichi", "infligirMedo",
  { ...ctx, quantidadeAlvos: 3 });
check("Infligir Medo: texto manda -(1+n), 3 alvos Dif-4 (H2 p.39-40)",
  medo1.resistencia.dif - medo3.resistencia.dif === 2);
check("Magen: regra própria -(1+n), 1 alvo mantém base (LB p.234)",
  difMagenMultiAlvo(20, 1) === 20 && difMagenMultiAlvo(20, 3) === 16);

// Dúvida fechada: nenhum marcador R1 pendente no código/registros
for (const arq of ["module/restritos-consequencia.mjs",
  "module/documents.mjs", "module/automacao.mjs",
  "test-restritos-consequencia-20261226.mjs"]) {
  const txt = readFileSync(new URL(`./${arq}`, import.meta.url), "utf8");
  check(`${arq}: sem "R1 pendente"`, !txt.includes("R1 pendente"));
}
for (const arq of ["REGISTRO-AUTOMACOES-COMPLETAS-LB.md",
  "REGISTRO-AUTOMACOES-COMPLETAS-GAS.md"]) {
  const txt = readFileSync(new URL(`../${arq}`, import.meta.url), "utf8");
  check(`${arq}: sem "R1 pendente"`, !txt.includes("R1 pendente"));
}
console.log(`area-dif-reducao-texto: ${ok}/${total}`);
if (ok !== total) process.exit(1);
