// Nekozume tabelado (GAS p.100–101; decisão Ricardo 2026-12-27):
// Garra Felina 2/3/4 nos Nv4/5/6; 7+ não consta no livro e segue
// o valor do Nv6 (4 + ½ Espírito), sem inventar subida.
// Antes: danoArmaNekozume(7+) = null, rollNekozume recusava com
// "não consta — o mestre decide" e a forma desarmada sumia do HUD.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const config = await import("./module/config.mjs");
const planos = await import("./module/automacao-planos.mjs");
const docs = ler("./module/documents.mjs");
const cfg = ler("./module/config.mjs");
const gasFaltantes = ler("./module/gas-faltantes.mjs");
const regGas = ler("../REGISTRO-AUTOMACOES-COMPLETAS-GAS.md");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

t("tabela livro 4/5/6 = 2/3/4",
  config.danoArmaNekozume(4) === 2 && config.danoArmaNekozume(5) === 3
  && config.danoArmaNekozume(6) === 4);
t("7+ segue valor do Nv6 (decisão Ricardo)",
  [7, 8, 9, 10].every((nv) => config.danoArmaNekozume(nv) === 4));
t("abaixo do Nv4 segue sem garra (null)",
  config.danoArmaNekozume(3) === null && config.danoArmaNekozume(1) === null);
const plano7 = planos.planoPoderesBijuuGas({ nivel: 7, espirito: 10 });
t("plano Nv7 danoArma 4 + ½ Espírito",
  plano7.aoiKaton.nekozume.danoArma === 4
  && plano7.aoiKaton.nekozume.bonusDanoMeioEspirito === 5);
const iRoll = docs.indexOf("async rollNekozume");
const trechoRoll = docs.slice(iRoll, docs.indexOf("async rollSangoshou", iRoll));
t("executor não recusa mais 7+ nem pede mestre decidir",
  iRoll >= 0 && !/não consta/.test(trechoRoll) && !/danoArma === null/.test(trechoRoll));
const iFormas = docs.indexOf("ataquesDesarmadosDisponiveis()");
const trechoFormas = docs.slice(iFormas, docs.indexOf("ataqueDesarmado()", iFormas));
t("forma desarmada Nekozume disponível também 7+",
  /danoArmaNekozume\(aoi\.nivel\)/.test(trechoFormas)
  && !/danoArma !== null/.test(trechoFormas));
t("catálogo fecha 7+ = Nv6 sem TODO de dúvida",
  !/Garra Felina para Aoi Katon 7\+: confirmado que não consta/.test(cfg)
  && /7\+ segue o valor do Nv ?6/.test(cfg));
t("gas-faltantes sem dúvida Nekozume pendente",
  !/dúvida p\/ Ricardo: Nekozume/.test(gasFaltantes));
t("registro GAS anota decisão para revisar sempre",
  /Nekozume tabelado resolvida/.test(regGas) && /7\+ = valor do Nv ?6/.test(regGas));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
