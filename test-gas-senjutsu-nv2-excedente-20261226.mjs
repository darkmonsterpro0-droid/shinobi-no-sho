// Dúvida 8 (2026-12-26): Ricardo decidiu — Senjutsu Nv2
// (GAS p.18–19) pode passar do máximo durante a cena;
// excedente some no fim da cena, sem tirar abaixo do teto.
import * as A from "./module/automacao.mjs";
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond, extra = "") => { total++;
  if (cond) ok++; else console.log("FALHOU:", nome, extra); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");

// Plano declara excedente de cena (não é cura cortada no máximo).
for (const [opcao, valor] of [["chakra", 20], ["vitalidade", 30]]) {
  const p = A.planoSenjutsuNivel({ nivel: 2, opcao });
  check(`${opcao} valor`, p.valor === valor);
  check(`${opcao} excede máximo na cena`,
    p.excedeMaximo === true && p.duracao === "cena", JSON.stringify(p));
  check(`${opcao} linha explica excedente`,
    /acima do máximo|excedente/.test(p.linhas?.join(" ") ?? ""));
}
check("Nv1 segue sem bônus",
  A.planoSenjutsuNivel({ nivel: 1, opcao: "chakra" }).ok === false);

// Puro: cheio ganha tudo; parcial passa só o que exceder.
check("chakra cheio 70/70 +20 = 90, excedente 20",
  JSON.stringify(A.bonusSenjutsuNv2Cena?.(
    { atual: 70, max: 70, valor: 20 }))
    === JSON.stringify({ novo: 90, excedente: 20 }));
check("vitalidade 100/120 +30 = 130, excedente 10",
  JSON.stringify(A.bonusSenjutsuNv2Cena?.(
    { atual: 100, max: 120, valor: 30 }))
    === JSON.stringify({ novo: 130, excedente: 10 }));
check("abaixo do máximo sem excedente",
  JSON.stringify(A.bonusSenjutsuNv2Cena?.(
    { atual: 10, max: 70, valor: 20 }))
    === JSON.stringify({ novo: 30, excedente: 0 }));
check("vitalidade negativa soma sem inventar teto",
  A.bonusSenjutsuNv2Cena?.({ atual: -5, max: 100, valor: 30 })?.novo === 25);
check("entrada forjada saneada (sem cunhar)",
  A.bonusSenjutsuNv2Cena?.({ atual: "0x99", max: 70, valor: 999 })?.novo <= 90);

// Puro expiração: volta ao teto, nunca abaixo dele.
check("fim cena 90/70 -> 70",
  A.expirarBonusSenjutsuNv2Cena?.({ atual: 90, max: 70 }) === 70);
check("fim cena gasto parcial 85/70 -> 70",
  A.expirarBonusSenjutsuNv2Cena?.({ atual: 85, max: 70 }) === 70);
check("fim cena já abaixo 65/70 -> 65 (não subtrai bônus de novo)",
  A.expirarBonusSenjutsuNv2Cena?.({ atual: 65, max: 70 }) === 65);
check("fim cena negativo preservado",
  A.expirarBonusSenjutsuNv2Cena?.({ atual: -3, max: 70 }) === -3);

// Executor usa o puro (sem Math.min(max,...) cortando) e guarda
// estado da cena; reset expira excedente e libera 1×/cena.
const uso = docs.slice(docs.indexOf("async usarSenjutsuNivel"),
  docs.indexOf("async usarSenjutsuNivel") + 2600);
check("executor sem corte no máximo",
  /bonusSenjutsuNv2Cena/.test(uso) && !/Math\.min\(max, atual \+ plano\.valor\)/.test(uso));
check("executor guarda excedente na flag",
  /excedente/.test(uso) && /senjutsuNv2ChakraCena/.test(uso));
const reset = docs.slice(docs.indexOf("async _resetarEstadoCenaInterno"),
  docs.indexOf("async resetarEstadoCenaSeCombateApagado"));
check("reset expira excedente Senjutsu Nv2",
  /expirarBonusSenjutsuNv2Cena/.test(reset));
check("reset libera flags 1×/cena Senjutsu Nv2",
  reset.includes('"senjutsuNv2ChakraCena"')
  && reset.includes('"senjutsuNv2VitCena"'));
check("documents importa puros Senjutsu Nv2",
  /bonusSenjutsuNv2Cena, expirarBonusSenjutsuNv2Cena/.test(docs));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
