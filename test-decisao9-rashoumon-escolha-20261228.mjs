// Decisao 9 (Ricardo 2026-12-28): Rashoumon oferece escolher
// Espirito x Inteligencia (H2 p.141, "o que for usado"), maior
// por padrao. Antes: sempre o maior, menor nao oferecido.
import { readFileSync } from "node:fs";
globalThis.Actor = class {}; globalThis.Item = class {};
const { planoRashoumonEscolha } = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };

// Esp 14 / Int 8, Nv1: padrao maior (Esp), menor oferecido.
const p = planoRashoumonEscolha({ espirito: 14, inteligencia: 8, nivel: 1 });
t("padrao e o maior (Espirito 14)", p?.padrao === "esp"
  && p?.escolhido?.atributo === "esp" && p.escolhido.valor === 14);
t("opcao Espirito: custo 7, alcance 19, parede 7, dureza 14",
  p?.opcoes?.esp?.custoChakra === 7 && p.opcoes.esp.alcanceMetros === 19
  && p.opcoes.esp.paredeMetros === 7 && p.opcoes.esp.dureza === 14);
t("opcao Inteligencia oferecida: custo 4, alcance 13, parede 4, dureza 8",
  p?.opcoes?.int?.custoChakra === 4 && p.opcoes.int.alcanceMetros === 13
  && p.opcoes.int.paredeMetros === 4 && p.opcoes.int.dureza === 8);
const menor = planoRashoumonEscolha(
  { espirito: 14, inteligencia: 8, nivel: 1, escolha: "int" });
t("escolher o menor usa Inteligencia (custo 4)",
  menor?.escolhido?.atributo === "int" && menor.escolhido.custoChakra === 4);
// Int maior: padrao Inteligencia; Nv2 +2 dureza, 3 portoes.
const q = planoRashoumonEscolha({ espirito: 9, inteligencia: 15, nivel: 2 });
t("Int maior vira padrao, custo p/ cima 8, dureza 17, 3 portoes",
  q?.padrao === "int" && q.opcoes.int.custoChakra === 8
  && q.opcoes.int.dureza === 17 && q.portoes === 3);
// Nv3 +3 dureza (nao acumula), 5 portoes.
const r = planoRashoumonEscolha(
  { espirito: 18, inteligencia: 18, nivel: 3, escolha: "esp" });
t("Nv3 dureza 21 e 5 portoes", r?.opcoes?.esp?.dureza === 21 && r.portoes === 5);
// Forjado nao cunha: escolha invalida cai no maior; valor vem da ficha.
const f = planoRashoumonEscolha(
  { espirito: 14, inteligencia: 8, nivel: 1, escolha: "forca" });
t("escolha forjada cai no maior", f?.escolhido?.atributo === "esp");
const g = planoRashoumonEscolha(
  { espirito: "99", inteligencia: null, nivel: 99, escolha: "int" });
t("valores saneados (nivel teto 3, sem NaN)",
  g?.nivel === 3 && Number.isFinite(g.opcoes.esp.custoChakra)
  && Number.isFinite(g.opcoes.int.custoChakra));

// Executor: dialogo de escolha, atributo relido, card nomeia.
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
t("executor oferece dialogo Esp x Int", /_escolherAtributoRashoumon/.test(doc)
  && /DialogV2\.input/.test(doc.slice(doc.indexOf("_escolherAtributoRashoumon"))));
t("executor usa planoRashoumonEscolha (fonte unica)",
  (doc.match(/planoRashoumonEscolha/g) ?? []).length >= 2);
t("sem maior forcado no executor Rashoumon",
  !/Math\.max\(this\.atributo\("esp"\), this\.atributo\("int"\)\)/.test(doc));

// i18n pt=en das chaves novas.
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));
for (const k of ["RashoumonEscolha", "RashoumonOpcao", "RashoumonUsando"]) {
  t(`i18n ${k} pt=en`, typeof pt.SHINOBI.Loc[k] === "string"
    && typeof en.SHINOBI.Loc[k] === "string");
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
