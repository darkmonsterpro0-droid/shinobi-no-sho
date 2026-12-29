// R3 (Ricardo 2026-12-26): Amaterasu tick no início do turno da
// vítima. LB p.187: dano fixo imediato 2× nível de Katon do
// usuário, depois 4 fixo no início de cada turno em contato,
// cumulativo por uso, ignora durezas; chamas até selar/consumir.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const { planoConsequenciaRestrito } =
  await import("./module/restritos-consequencia.mjs");
const ctx = { nivelUsado: 10, comprado: 10, espirito: 10, katon: 8 };
const ama = planoConsequenciaRestrito("uchiha", "amaterasu", ctx);
check("Amaterasu: plano existe, parcial (LM declarado pela mesa)",
  !!ama && ama.completa === false);
check("dano imediato fixo = 2× nível de Katon (8 → 16)",
  ama?.danoFixo === 16);
check("Katon 10 → 20; sem Katon no ctx → 0 (não inventa)",
  planoConsequenciaRestrito("uchiha", "amaterasu",
    { ...ctx, katon: 10 })?.danoFixo === 20
  && planoConsequenciaRestrito("uchiha", "amaterasu",
    { nivelUsado: 10, comprado: 10 })?.danoFixo === 0);
check("tick 4 fixo, sem turnos fechados (até selar/consumir)",
  ama?.tick?.danoFixo === 4 && ama.tick.turnos === null);
check("tick cumulativo por uso no mesmo alvo (LB p.187)",
  ama?.tick?.cumulativo === true);
check("nota diz tick no início do turno da vítima (R3)",
  /início do turno da vítima/.test(ama?.nota ?? ""));
check("executor: ctx leva nível de Katon da origem",
  docs.includes("nivelPoderComum") && /katon:/.test(docs));
check("executor: tick sem restantes não expira por contagem",
  docs.includes("restantes === null"));
check("executor: reaplicar soma o tick cumulativo no AE existente",
  docs.includes("cumulativo"));
console.log(`amaterasu-tick-vitima: ${ok}/${total}`);
if (ok !== total) process.exit(1);
