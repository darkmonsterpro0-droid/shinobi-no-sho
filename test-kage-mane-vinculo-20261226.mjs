// R2 (Ricardo 2026-12-26): Kage Mane = impedido + vínculo com o
// usuário; concentração mantém, quebrar/soltar remove; espelhamento
// de ações segue da mesa (LB p.169-170, segue Kage Shibari).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const { planoConsequenciaRestrito } =
  await import("./module/restritos-consequencia.mjs");
const ctx = { nivelUsado: 6, comprado: 10, espirito: 10, inteligencia: 10 };
const mane = planoConsequenciaRestrito("nara", "kageMane", ctx);
check("Kage Mane: plano existe, área (1 ou mais alvos)",
  !!mane && mane.area === true);
check("Kage Mane: impedido até 1+nível turnos (máx.6, como Shibari)",
  mane?.condicoes?.[0]?.id === "impedido" && mane.condicoes[0].turnos === 6);
check("Kage Mane: nível baixo dura 1+nível",
  planoConsequenciaRestrito("nara", "kageMane",
    { ...ctx, nivelUsado: 2 })?.condicoes?.[0]?.turnos === 3);
check("Kage Mane: concentração do usuário + vínculo marcados",
  mane?.concentracaoUsuario === true && mane?.vinculoUsuario === true);
check("Kage Mane: parcial (acerto CD declarado pela mesa), não completa",
  mane?.completa === false);
check("Kage Mane: nota diz espelhamento da mesa + escapar Dif Shibari",
  /espelh|imit/i.test(mane?.nota ?? "") && /mesa/.test(mane?.nota ?? "")
  && /9\+nível usado\+½Int/.test(mane?.nota ?? ""));
check("executor: vínculo grava vítimas na concentração do usuário",
  docs.includes("vinculoVitimas"));
check("executor: condição recebe marcador do efeito-vínculo",
  docs.includes("efeitoVinculo"));
check("quebrar concentração remove o impedido do vínculo",
  docs.includes("_liberarVinculoConcentracao"));
console.log(`kage-mane-vinculo: ${ok}/${total}`);
if (ok !== total) process.exit(1);
