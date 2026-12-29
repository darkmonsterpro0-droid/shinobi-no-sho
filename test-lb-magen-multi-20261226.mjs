// Dúvida 1 (Ricardo 2026-12-26): Magen multi-alvo — todos os
// marcados (T), Dif −(1+n) (LB p.234, decisão 18), cada um rola Inteligência.
// Antes da correção: FALHA (só o primeiro alvo mirado rolava).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const lb = await import("./module/lb-resistencia.mjs");

// Puro: redução só com 2+ alvos; 1 alvo mantém a Dif base.
check("difMagenMultiAlvo existe", typeof lb.difMagenMultiAlvo === "function");
if (lb.difMagenMultiAlvo) {
  check("1 alvo: Dif base intacta", lb.difMagenMultiAlvo(20, 1) === 20);
  check("0 alvos: Dif base intacta", lb.difMagenMultiAlvo(20, 0) === 20);
  check("2 alvos: −(1+2)=−3", lb.difMagenMultiAlvo(20, 2) === 17);
  check("3 alvos: −(1+3)=−4", lb.difMagenMultiAlvo(20, 3) === 16);
  check("5 alvos: −(1+5)=−6", lb.difMagenMultiAlvo(20, 5) === 14);
  check("Dif inválida vira null (sem inventar)",
    lb.difMagenMultiAlvo(null, 3) === null
    && lb.difMagenMultiAlvo("x", 3) === null);
  check("n fracionário trunca", lb.difMagenMultiAlvo(20, 2.9) === 17);
}

// Executor: todos os marcados, sem o conjurador, sem duplicar o
// mesmo ator; cada um rola Inteligência e recebe condição/vínculo
// com a Dif reduzida guardada (Notar/Kai usam a Dif do uso).
const ini = docs.indexOf("async rollMagenEfeito");
const corpo = docs.slice(docs.indexOf("_alvosMiradosMagen() {"),
  docs.indexOf("async aplicarGenjutsu", ini));
check("executor existe", ini >= 0);
check("executor lê todos os marcados (não só _alvoMirado)",
  corpo.includes("_alvosMiradosMagen") || corpo.includes("game.user?.targets"));
check("executor exclui o conjurador e deduplica identidade",
  corpo.includes("mesmoAtorIdentidade"));
check("executor aplica difMagenMultiAlvo com n = nº de alvos",
  /difMagenMultiAlvo\([^)]*alvos\.length/.test(corpo));
check("cada alvo rola Inteligência (laço, não retorno no 1º)",
  /for \(const alvo of alvos\)/.test(corpo)
  && corpo.includes("alvo.rollTeste"));
check("vínculo guarda a Dif reduzida do alvo",
  /aplicarGenjutsu\(cond\.id, \{[^}]*dif: difAlvo/.test(corpo));
check("resultado por alvo (resistiu/aplicado/imune/assistido)",
  corpo.includes("resultados"));
check("Ilusão Fluida por alvo (Int de cada um)",
  corpo.includes("difMagenIlusaoFluida") && corpo.includes("inteligenciaAlvo"));

// Chamador: resumo por alvo no card, sem alvo no HUD.
const uso = docs.slice(docs.indexOf("rollMagenEfeito(efeito.id"));
check("card resume cada alvo do multi",
  uso.slice(0, 2500).includes("resultados"));
check("texto do uso cita multi-alvo −(1+n)",
  docs.includes("−(1+n)") || docs.includes("-(1+n)"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
