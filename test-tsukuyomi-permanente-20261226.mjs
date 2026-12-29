// R4 (Ricardo 2026-12-26): Tsukuyomi Torturador automático.
// LB p.191: Inteligência Dif 11+Int do usuário; falha exausto,
// sucesso fatigado; em qualquer resultado -4 Inteligência
// permanente (AE removível só por Iryou Ninjutsu 9/mestre),
// coma (inconsciente) se Int chegar a 0.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const { planoConsequenciaRestrito, CONSEQUENCIA_RESTRITA_COMPLETA } =
  await import("./module/restritos-consequencia.mjs");
const ctx = { nivelUsado: 10, comprado: 10, espirito: 10, inteligencia: 16 };
const tsu = planoConsequenciaRestrito("uchiha", "tsukuyomi", ctx);
check("Tsukuyomi: plano existe e é completa (resistência rolada aqui)",
  !!tsu && tsu.completa === true
  && CONSEQUENCIA_RESTRITA_COMPLETA.has("uchiha:tsukuyomi"));
check("resistência Inteligência Dif 11+Int do usuário (16 → 27)",
  tsu?.resistencia?.atributo === "int" && tsu.resistencia.dif === 27);
check("falha: exausto sem turnos fechados (até curar)",
  tsu?.condicoes?.[0]?.id === "exausto" && tsu.condicoes[0].turnos === null);
check("sucesso: fatigado (não escapa da consequência)",
  tsu?.condicoesSucesso?.[0]?.id === "fatigado");
check("-4 Inteligência permanente em qualquer resultado",
  tsu?.permanenteIntDelta === -4);
check("nota: Iryou Ninjutsu 9 e coma se Int zerar",
  /Iryou Ninjutsu 9/.test(tsu?.nota ?? "") && /coma/.test(tsu?.nota ?? ""));
check("executor: sucesso não pula consequência (condicoesSucesso)",
  docs.includes("condicoesSucesso"));
check("executor: AE permanente -4 Int (changes system.atributos.int.valor)",
  docs.includes("permanenteIntDelta")
  && docs.includes("system.atributos.int.valor"));
check("executor: coma/inconsciente se Int + delta <= 0",
  /permanenteIntDelta[\s\S]{0,600}inconsciente/.test(docs));
console.log(`tsukuyomi-permanente: ${ok}/${total}`);
if (ok !== total) process.exit(1);
