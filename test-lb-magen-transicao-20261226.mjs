// Dúvida 2 (Ricardo 2026-12-26): Adormecer/Petrificar automáticos.
// Adormecer (LB p.236): fatigado 5 turnos (Nv6: 4, Nv9: 3) e
// inconsciente no FIM do último, permanecendo enquanto o efeito
// durar. Petrificar (LB p.238): lento e impedido a partir do
// INÍCIO do 2º turno sob o efeito (Nv7 imediato, Nv10 paralisado).
// Antes da correção: FALHA (mesa marcava inconsciente/impedido).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const estado = readFileSync(new URL("./module/hud/estado-combate.mjs", import.meta.url), "utf8");
const lb = await import("./module/lb-resistencia.mjs");

// Puro: plano declara a transição (não é nota p/ mesa).
const ador = lb.planoMagenEfeito("adormecer", 3);
check("adormecer: fatigado 5 + transição p/ inconsciente no fim do 5º",
  ador.condicoes[0].id === "fatigado" && ador.condicoes[0].turnos === 5
  && ador.transicao?.para === "inconsciente"
  && ador.transicao?.momento === "fimTurnoVitima"
  && !/mesa marca/.test(ador.nota));
check("adormecer Nv6/Nv9: 4/3 turnos",
  lb.planoMagenEfeito("adormecer", 6).condicoes[0].turnos === 4
  && lb.planoMagenEfeito("adormecer", 9).condicoes[0].turnos === 3);
const pet = lb.planoMagenEfeito("petrificar", 4);
check("petrificar: lento + transição p/ impedido no início do 2º turno",
  pet.condicoes[0].id === "lento"
  && pet.transicao?.para === "impedido"
  && pet.transicao?.momento === "inicioTurnoVitima"
  && !/mesa troca/.test(pet.nota));
check("petrificar Nv7/Nv10 sem transição (já impedido/paralisado)",
  !lb.planoMagenEfeito("petrificar", 7).transicao
  && !lb.planoMagenEfeito("petrificar", 10).transicao);

// Puro: contagem do Petrificar por início de turno da vítima.
// Aplicado antes do 1º turno dela: sobEfeito 0 → início 1º = 1
// (segue lento), início 2º = 2 (impedido). Aplicado durante o
// turno dela (já é o 1º sob efeito): sobEfeito 1 → próximo
// início = 2 (impedido).
check("transicaoMagenTurno existe", typeof lb.transicaoMagenTurno === "function");
if (lb.transicaoMagenTurno) {
  const t = lb.transicaoMagenTurno;
  check("início do 1º turno: segue lento",
    t({ efeito: "petrificar", para: "impedido", turnosSobEfeito: 0 })
      .aplicar === false);
  check("início do 2º turno: impedido",
    t({ efeito: "petrificar", para: "impedido", turnosSobEfeito: 1 })
      .aplicar === true);
  check("contagem sobe 1 por início de turno",
    t({ efeito: "petrificar", para: "impedido", turnosSobEfeito: 0 })
      .turnosSobEfeito === 1);
  check("transição forjada/desconhecida não aplica",
    t({ efeito: "x", para: "morto", turnosSobEfeito: 9 }).aplicar === false
    && t(null).aplicar === false
    && t({ efeito: "adormecer", para: "inconsciente", turnosSobEfeito: 9 })
      .aplicar === false);
}

// Executor: transição gravada na flag da condição inicial (Kai/
// dano removendo a condição mata a contagem junto do vínculo).
check("rollMagen passa a transição do plano",
  /transicaoMagen: plano\.transicao/.test(docs));
check("aplicarCondicao grava transicaoMagen saneada na flag",
  docs.includes("transicaoMagen") && /opts\.transicaoMagen/.test(docs));
const iniFlag = docs.indexOf("flag.transicaoMagen = transicaoMagen");
check("aplicado no turno da vítima conta como 1º sob efeito",
  iniFlag > 0 && /combatant/.test(docs.slice(iniFlag - 800, iniFlag))
  && docs.slice(iniFlag - 800, iniFlag).includes("turnosSobEfeito"));

// Adormecer: expiração ancorada do fatigado aplica inconsciente
// com o vínculo de genjutsu preservado (Kai acorda).
const iniExp = docs.indexOf("async expirarCondicoesAncoradas");
const corpoExp = docs.slice(iniExp, docs.indexOf("async ancorarCondicoesPendentes", iniExp));
check("expiração dispara transição do Adormecer",
  corpoExp.includes("transicaoMagen") && corpoExp.includes("inconsciente"));
check("transição preserva vínculo genjutsu (origem/custo/Dif)",
  corpoExp.includes("genjutsu") && /aplicarCondicao\(/.test(corpoExp));

// Petrificar: etapa de início de turno da vítima, idempotente
// (subetapa) e na whitelist do estado de combate.
check("etapa de turno Magen existe", docs.includes('etapaTurno("Magen"'));
check("etapa Magen na whitelist de feitas", estado.includes('"Magen"'));
check("subetapa magen-transicao na whitelist",
  estado.includes('"magen-transicao"') && docs.includes('"magen-transicao"'));
const iniEtapa = docs.indexOf('etapaTurno("Magen"');
const corpoEtapa = docs.slice(iniEtapa, iniEtapa + 3500);
check("etapa conta e troca lento→impedido com vínculo",
  corpoEtapa.includes("transicaoMagenTurno")
  && corpoEtapa.includes("impedido") && corpoEtapa.includes("genjutsu"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
