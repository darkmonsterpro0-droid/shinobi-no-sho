// Sensor Maximizado fora de combate (GAS p.19; decisão Ricardo
// 2026-12-27): sem turno p/ expirar, fica até o reset de cena;
// ciclar de volta ao padrão é grátis. Em combate segue fim do
// próximo turno/concentração. Antes: comportamento já limpava no
// reset, mas textos/registros diziam "dúvida pendente" e o card
// prometia fim do próximo turno mesmo fora de combate.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const docs = ler("./module/documents.mjs");
const sensores = ler("./module/sensores.mjs");
const gas = ler("./module/gas-onda2.mjs");
const regGas = ler("../REGISTRO-AUTOMACOES-COMPLETAS-GAS.md");
const regLb = ler("../REGISTRO-AUTOMACOES-COMPLETAS-LB.md");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

const iInt = docs.indexOf("async _ativarSensorMaximizadoInterno");
const trechoInt = docs.slice(iInt, iInt + 4200);
t("interno devolve foraDeCombate/duracao reset-cena",
  /foraDeCombate/.test(trechoInt) && /reset-cena/.test(trechoInt));
t("interno sem dúvida pendente", !/dúvida pendente/.test(trechoInt));
const iAlt = docs.indexOf("async alternarAlcanceSentido");
const trechoAlt = docs.slice(iAlt, iAlt + 3200);
t("chip avisa reset de cena fora de combate",
  /foraDeCombate/.test(trechoAlt) && /reset de cena/.test(trechoAlt));
const iRec = docs.indexOf("async _usarRecargaSenjutsuInterno");
const trechoRec = docs.slice(iRec, docs.indexOf("async armarTecnicaAcelerada", iRec));
t("card HUD avisa reset de cena fora de combate",
  /foraDeCombate/.test(trechoRec) && /reset de cena/.test(trechoRec));
const iReset = docs.indexOf("async _resetarEstadoCenaInterno");
const trechoReset = docs.slice(iReset, iReset + 9000);
t("reset limpa maximizado e carimbo, decisão registrada",
  /alcanceModo:\s*"padrao"/.test(trechoReset)
  && /sensorMaximizadoExpira:\s*null/.test(trechoReset)
  && /Ricardo 2026-12-27/.test(trechoReset)
  && !/dúvida pendente/.test(trechoReset));
t("sensores sem dúvida pendente, com reset de cena",
  !/dúvida pendente/.test(sensores) && /reset de cena/.test(sensores));
t("plano GAS nomeia fora de combate até reset de cena",
  /fora de combate[^`]*reset de cena/.test(gas));
t("registro GAS fecha a dúvida",
  /Sensor Maximizado fora de combate resolvida/.test(regGas)
  && !/resta Sensor Maximizado/.test(regGas));
t("registro LB sem resta Sensor",
  !/resta Sensor Maximizado/.test(regLb)
  && /Sensor Maximizado fora de combate resolvida/.test(regLb));
console.log(`sensor reset cena: ${ok}/${total}`);
if (ok !== total) process.exit(1);
