// R6 (Ricardo, 2026-12-26): Aceleracao-Vapor (GAS p.104-105)
// mantem custo 3 fixo de chakra, inclusive na evolucao
// Aceleracao-Vapor 2 (Nv8, +3 Agilidade) — o texto fecha o
// custo e a evolucao nao precifica de novo; nao vira nivel usado.
// Antes: debito ja era 3, mas card/flags/retorno nao nomeavam o
// custo e os registros diziam "R6 pendente/intacto".
import * as auto from "./module/automacao.mjs";
import * as cfg from "./module/config.mjs";
import { readFileSync } from "node:fs";

let ok = 0, total = 0;
const t = (cond, msg) => { total++; if (cond) ok++; else console.log("FALHA:", msg); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const corpoDe = (ini, fim) => {
  const a = docs.indexOf(ini), b = docs.indexOf(fim, a);
  return a >= 0 && b > a ? docs.slice(a, b) : "";
};

// Catalogo: custo fixo 3, descricao fecha inclusive no Nv8.
const e = cfg.PODERES_BIJUU.find((p) => p.id === "gobiFutton")
  ?.efeitos.find((x) => x.id === "aceleracaoVapor");
t(e && e.custoChakra === 3 && e.nivelMin === 5 && e.acao === "Parcial",
  `catalogo custo fixo 3 Nv5 parcial (${e?.custoChakra})`);
t(/custo 3 fixo/i.test(e?.descricao ?? "") && /Nv 8/.test(e?.descricao ?? ""),
  `descricao custo 3 fixo inclusive Nv8 (${e?.descricao})`);

// Preview = executor: 3 em qualquer nivel usado, bonus so no Nv8+.
for (const n of [5, 8, 10]) {
  const pv = cfg.previewUsoEfeitoRestrito(
    { ...e, nivel: 5 }, { nivelUsado: n, comprado: 10 });
  t(pv.chakra === 3, `preview Nv${n} cobra 3 (${pv.chakra})`);
}
t(cfg.bonusAgiAceleracaoVapor(7) === 0
  && cfg.bonusAgiAceleracaoVapor(8) === 3
  && cfg.bonusAgiAceleracaoVapor(10) === 3,
  "bonus Agi +3 so a partir do Nv8");

// Descritor: custo conhecido fixo 3, sem formula nivelUsado.
const desc = auto.DESCRITORES.find(
  (x) => x.origem.id === "gobiFutton" && x.snsId.endsWith(".aceleracaoVapor"));
t(desc?.custo.chakra === 3 && desc?.custo.conhecido === true
  && desc?.custo.formula !== "nivelUsado",
  `descritor fixo 3 (${desc?.custo.chakra}/${desc?.custo.formula})`);

// Executor: debita 3 (nunca o nivel), recusa sem chakra e
// nomeia o custo no card/flags/retorno.
const corpo = corpoDe("Aceleração-Vapor — Gobi Futton", "/**\n   * Força-Vapor");
// R35: custo vem do plano Jinchuuriki (H1 pp.42-43) com
// fallback GAS 3 fixo; nunca o nivel usado. Igual p/ GAS.
t(corpo.length > 0 && /planoAce\?\.custoChakra \?\? 3/.test(corpo)
  && /gastarChakra\(custoAce\)/.test(corpo)
  && !/gastarChakra\(p\.nivel\)/.test(corpo) && /SemChakra/.test(corpo),
  "rollAceleracaoVapor debita 3 fixo, recusa sem chakra");
t(/Custo: 3 de chakra \(fixo/.test(corpo) && /custo: custoAce/.test(corpo),
  "card/flags/retorno nomeiam custo 3 fixo");
t(/R6/.test(corpo), "comentario do executor registra a decisao R6");

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
