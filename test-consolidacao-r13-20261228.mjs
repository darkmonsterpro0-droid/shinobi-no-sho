// Loop R13 consolidação — ganchos da Frente 2 (Hyuuga) em
// documents.mjs: Juuken só ignora dureza com Byakugan ativo
// (LB p.159; forma juuken já exige Byakugan) e páginas do
// Byakugan pp.157–158 (não 156–157).
import { readFileSync } from "node:fs";
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

const trecho = doc.slice(doc.indexOf("_ignorarDureza(alvo"), doc.indexOf("_ignorarDureza(alvo") + 1600); // R41 trecho cresceu
t("ignorar dureza Juuken exige Byakugan ativo",
  /modoAtivo\("byakugan"\)/.test(trecho));
t("sem página errada 156–157 do Byakugan", !doc.includes("156–157"));
t("mensagem Byakugan cita pp.157–158",
  doc.includes("Byakugan ativo (LB pp. 157–158)"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
