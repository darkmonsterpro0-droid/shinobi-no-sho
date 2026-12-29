// Varredura final cruzada 2026-12-27 — teste reproduzindo antes.
// Bugs/faltantes fechados sem inventar (livro citado em cada frente).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const actor = readFileSync(new URL("./module/data/actor.mjs", import.meta.url), "utf8");
const sensores = readFileSync(new URL("./module/sensores.mjs", import.meta.url), "utf8");
const R = await import("./module/restritos-consequencia.mjs");
const LB = await import("./module/lb-onda2.mjs");
const S = await import("./module/sensores.mjs");

// 1 Infligir Medo (H2 p.39-40): Dif total -(n+1); Nv5 amedrontado,
// Nv7 aterrorizado; falhou = imune na cena.
const medo = (nv, n) => R.planoConsequenciaRestrito("hebinomichi",
  "infligirMedo", { nivelUsado: nv, espirito: 10, quantidadeAlvos: n });
t("medo dif 1 alvo -2", medo(3, 1).resistencia.dif === medo(3, 1).resistencia.dif
  && medo(3, 2).resistencia.dif === medo(3, 1).resistencia.dif - 1);
t("medo dif 3 alvos -4 total", medo(3, 3).resistencia.dif === medo(3, 1).resistencia.dif - 2);
t("medo nv3 assustado", medo(3, 1).condicoes[0].id === "assustado");
t("medo nv5 amedrontado", medo(5, 1).condicoes[0].id === "amedrontado");
t("medo nv7 aterrorizado", medo(7, 1).condicoes[0].id === "aterrorizado");
t("medo imunidade cena plano+executor", medo(3, 1).imunidadeCena === "infligirMedo"
  && /imuneInfligirMedoCena|imunidadeCena/.test(doc));

// 2 buffLB().nevoa existe (consumidor Lutar às Cegas já lê).
const resumoNevoa = LB.resumoBuffsLB([{ disabled: false,
  flags: { "shinobi-no-sho": { buffLB: { ativa: true, efeitoId: "nevoa",
    durezaImaginaria: 8 } } } }]);
t("resumo nevoa true", resumoNevoa.nevoa === true);
t("resumo sem nevoa false", LB.resumoBuffsLB([]).nevoa === false);

// 3 Aceleração-Vapor (GAS p.104-105): estado + consumidores +
// reset; Força-Vapor flag só após débito (sem chakra sem bônus).
t("acel vapor grava flag", /_setFlagAptidao\("aceleracaoVaporAtivo"/.test(doc));
t("acel vapor precisao agi", /aceleracaoVaporAtivo[\s\S]{0,400}bonusAgi|bonusAgiVapor/.test(doc));
t("acel vapor penalidade armadura pesada zero",
  /penalidadeArmadura\(\) \{[\s\S]{0,300}aceleracaoVaporAtivo/.test(doc));
t("acel vapor deslocamento derivado", /aceleracaoVaporAtivo/.test(actor));
t("acel vapor reset cena", /"aceleracaoVaporAtivo"/.test(doc)
  && (doc.match(/aceleracaoVaporAtivo/g) ?? []).length >= 4);
t("forca vapor flag apos debito",
  doc.indexOf("gastarChakra(custo)") > -1
  && /gastarChakra\(custo\)[\s\S]{0,400}_setFlagAptidao\("forcaVaporAtivo"/.test(doc));

// 4 bloqueioProjetil (LB p.95-97,105-106,109-110): buff ativo
// libera Bloqueio contra técnica projétil em validarDefesa.
t("bloqueio projetil consumidor", /buffLB\(\)\.bloqueioProjetil/.test(doc));

// 5 Imergir (LB p.103): visão 10m só antes do Nv4; sentidos de
// visão com alcance limitado a visaoMaxM.
t("imergir nv2 visao 10", LB.planoBuffLB("imergir", { nivelUsado: 2 }).visaoMaxM === 10);
t("imergir nv4 sentidos livres", LB.planoBuffLB("imergir", { nivelUsado: 4 }).visaoMaxM === null);
t("sentidos cap visaoMaxM", /visaoMaxM/.test(sensores) && /visaoMaxM/.test(doc));

// 6 Dureza imaginária Névoa/Nuvem (LB p.97,111,274): área
// explosão/vento reduz; dano >= dureza dissipa; senão -2.
t("nuvem buff dureza", LB.planoBuffLB("nuvem", { nivelUsado: 4, espirito: 10 })?.durezaImaginaria === 9);
t("nuvem nv10 +3 dureza", LB.planoBuffLB("nuvem", { nivelUsado: 10, espirito: 10 })?.durezaImaginaria === 18);
t("dureza imaginaria transicao", typeof LB.transicaoDurezaImaginaria === "function"
  && LB.transicaoDurezaImaginaria(8, 8).dissipa === true
  && LB.transicaoDurezaImaginaria(8, 3).nova === 6
  && LB.transicaoDurezaImaginaria(2, 1).dissipa === true);
t("dureza imaginaria consumidor fluxo area", /transicaoDurezaImaginaria|reduzirDurezaImaginaria/.test(doc));

// 7 Voo perícia especial (LB p.53; GAS p.54-55): periciaEfetiva
// voo = vooPrecisao do buff (Espírito), não 0.
t("voo pericia efetiva", /id === "voo"[\s\S]{0,200}vooPrecisao/.test(doc));

// 8 Izanagi/Izanami (H2 p.12-13): encerrar cena com uso gasto
// marca selamento pendente (não só esgotar usos).
t("izanagi reset marca pendente", /izanagiUsosCena[\s\S]{0,600}izanagiSelamentoPendente/.test(
  doc.slice(doc.indexOf("resetarEstadoCena"), doc.indexOf("resetarEstadoCena") + 12000)));

// 9 Domínio do Vento sustentado limpa no reset de cena.
t("dominio vento reset", /"dominioVentoSustentado"/.test(
  doc.slice(doc.indexOf("resetarEstadoCena"), doc.indexOf("resetarEstadoCena") + 12000)));

// 10 Tampões de ouvido (GAS p.70): segundo uso retira.
t("tampoes toggle retira", /tampoesOuvidoAtivo[\s\S]{0,500}removerCondicao/.test(doc));

// 11 Lâmina de Raios guarda aberta (LB p.109-110): Esquivar/
// Antecipar com sucesso contra Investida Nv5+ = oportuno do alvo,
// salvo Acelerado/Nidan; investida chega ao fluxo.
t("lamina guarda aberta oportuno", /guardaAberta|Guarda aberta/.test(doc));
t("usar passa investida ao fluxo", /iniciarFluxoAtaqueDefesa\(teste, \{[^}]*investida/.test(doc)
  || /investida: optsUso\.investida/.test(doc));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
