// Frente restritos consequência (2026-12-26, sobre v3.77.361 local):
// motor único resistência→condição/dano/dreno + buff usuário no botão
// Aplicar efeito. Antes: módulo inexistente, descritor 0 consequência.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let m = null;
try { m = await import("./module/restritos-consequencia.mjs"); } catch { /* reproduz */ }
check("módulo restritos-consequencia existe", !!m);
const auto = await import("./module/automacao.mjs");
const restritos = auto.DESCRITORES.filter((d) => d.classe === "efeito-restrito");
const cons = restritos.filter((d) => d.fechamento === "consequencia");
check("descritor restrito consequência > 0 (antes 0/314)", cons.length > 0);
check("total restritos segue 315 (R20: -Nikudan Hari sob Jinchuuriki LB p.152; R21: +Ryoushitsu Kagura Shingan LB pp.223-224, sem entrada no catálogo)", restritos.length === 315);
if (m) {
  const { planoConsequenciaRestrito, CONSEQUENCIA_RESTRITA_COMPLETA,
    planoBuffRestrito } = m;
  const ctx = { nivelUsado: 6, comprado: 10, espirito: 10, inteligencia: 10, forca: 8, cc: 12 };
  // i resistência→condição (Dif padrão 9+nv+Esp/2, LB p.86-92)
  const ouro = planoConsequenciaRestrito("jiton2", "ouroReluzente", ctx);
  check("Ouro Reluzente: Agi/Prontidão Dif padrão, ofuscado 3t (H2 p.66-67)",
    ouro?.resistencia?.dif === 20 && ouro.condicoes[0].id === "ofuscado"
    && ouro.condicoes[0].turnos === 3 && ouro.completa === true);
  const medo = planoConsequenciaRestrito("hebinomichi", "infligirMedo",
    { ...ctx, quantidadeAlvos: 3 });
  check("Infligir Medo: Int Dif padrão-(1+n) total do texto, amedrontado Nv6 (H2 p.39-40)",
    medo?.resistencia?.atributo === "int" && medo.resistencia.dif === 16
    && medo.condicoes[0].id === "amedrontado");
  const sino = planoConsequenciaRestrito("jingokuon", "badalarDoSino",
    { ...ctx, nivelUsado: 10 });
  check("Badalar Nv10: paralisado 2t (H2 p.52)",
    sino?.condicoes[0].id === "indefeso" && sino.condicoes[0].turnos === 2);
  const expl = planoConsequenciaRestrito("jingokuon", "explosaoSonora", ctx);
  check("Explosão Sonora: Vigor padrão-2, dano fixo 2 + tonto (H2 p.51-52)",
    expl?.danoFixo === 2 && expl.condicoes[0].id === "tonto");
  // ii dano/dreno + iv área loop T Dif cheia (R1 resolvida: sem -(2+n) fora do Magen)
  const eb = planoConsequenciaRestrito("gobiFutton", "ebulicao",
    { ...ctx, nivelUsado: 3, quantidadeAlvos: 3 });
  check("Ebulição: Dif 8+2nv cheia p/ 3 alvos (R1: texto não reduz), dano base 2nv (GAS p.103-105)",
    eb?.resistencia?.dif === 17 && eb.danoBase === 10 && eb.area === true); // mín. usado 4 c/ Ebulição 2 (GAS p.104-105)
  const selar = planoConsequenciaRestrito("senju", "selarChakra", ctx);
  check("Selar Chakra: dreno metade do nível usado, acerto provado no fluxo CD (LB p.176-177; parciais fluxo Ricardo 2026-12-27)",
    selar?.drenoChakra === 3 && selar.completa === true
    && selar.ataque === "cd");
  // R2/R3/R4 excluídos
  check("Kage Mane impedido+vínculo (R2 resolvida)",
    planoConsequenciaRestrito("nara", "kageMane", ctx)?.condicoes[0].id === "impedido"
    && planoConsequenciaRestrito("nara", "kageMane", ctx)?.vinculoUsuario === true);
  check("Amaterasu tick 4 vítima cumulativo (R3 resolvida)",
    planoConsequenciaRestrito("uchiha", "amaterasu",
      { ...ctx, katon: 8 })?.tick?.danoFixo === 4
    && planoConsequenciaRestrito("uchiha", "amaterasu",
      { ...ctx, katon: 8 })?.danoFixo === 16);
  check("Tsukuyomi -4 Int permanente qualquer resultado (R4 resolvida)",
    planoConsequenciaRestrito("uchiha", "tsukuyomi", ctx)?.permanenteIntDelta === -4
    && planoConsequenciaRestrito("uchiha", "tsukuyomi", ctx)?.condicoesSucesso?.[0]?.id === "fatigado");
  check("Shibari paralisado pode (R2): indefeso concentração, parcial CD",
    planoConsequenciaRestrito("nara", "kageShibari", ctx)?.condicoes[0].id === "indefeso");
  // iii buff usuário consumido (buffLB)
  const arm = planoBuffRestrito("jiton2", "armaduraDePoDeOuro", ctx);
  check("Armadura Pó de Ouro: dureza fórmula, desloc -10, esquiva -3 (H2 p.66)",
    arm?.durezaCorpo === 3 && arm.bonusDeslocamento === -10 && arm.esquivaDelta === -3);
  const vap = planoBuffRestrito("gobiFutton", "aceleracaoVapor", ctx);
  check("Aceleração-Vapor: acelerado sustentada (GAS p.103-105)",
    vap?.condicoesUsuario?.[0] === "acelerado" && vap.duracaoTipo === "sustentada");
  const voo = planoBuffRestrito("hoshigakure", "voo", ctx);
  check("Voo Kujaku: alado +10m sustentada (H2 p.16)",
    voo?.condicoesUsuario?.[0] === "alado" && voo.bonusDeslocamento === 10);
  // anti-forja: origem/efeito desconhecido ou trocado não cunha
  check("efeito forjado/trocado de origem devolve null",
    planoConsequenciaRestrito("nara", "ouroReluzente", ctx) === null
    && planoConsequenciaRestrito("x", "y", ctx) === null
    && planoBuffRestrito("nara", "voo", ctx) === null);
  check("nível usado preso ao comprado/mínimo",
    planoConsequenciaRestrito("gobiFutton", "ebulicao",
      { nivelUsado: 99, comprado: 3, espirito: 0 })?.resistencia?.dif === 14);
  check("lista completa bate com descritor consequência novos+reclassificados",
    CONSEQUENCIA_RESTRITA_COMPLETA.size > 0
    && [...CONSEQUENCIA_RESTRITA_COMPLETA].every((k) =>
      cons.some((d) => `${d.origem.id}:${d.snsId.split(".").pop()}` === k)));
}
// executor no botão Aplicar (claim/permissão/posse já existentes)
check("documents: executor consequência no aplicarEfeitoPoderChat",
  docs.includes("planoConsequenciaRestrito") && docs.includes("_aplicarConsequenciaRestrita"));
check("documents: buff restrito vira buffLB consumido",
  docs.includes("planoBuffRestrito"));
check("documents: tick restrito no início do turno",
  docs.includes("tickRestrito"));
console.log(`restritos-consequencia: ${ok}/${total}`);
if (ok !== total) process.exit(1);
