// R45 consolidacao — gate requerAptidaoId generico no executor
// (Criar Arma do Ouro Pegajoso, H2 p.34) + motivos Daikiga
// (H2 pp.29-32) localizados na superficie.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const srcDoc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const { localizarMotivoExecutor } = await import("./module/localizar-motivo.mjs");
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));
const loc = (d, k) => d?.SHINOBI?.Loc?.[k];
globalThis.game = { i18n: { localize: (chave) =>
  loc(en, chave.replace("SHINOBI.Loc.", "")) ?? chave } };

check("Gate generico requerAptidaoId no executor (H2 p.34)",
  /requerAptidaoId/.test(srcDoc.slice(srcDoc.indexOf("_motivoGateKamijutsuNintaijutsu(container"),
    srcDoc.indexOf("_motivoGateKamijutsuNintaijutsu(container") + 1200))
  && /temTalentoId\(requerida\)|temAptidao\(requerida\)/.test(srcDoc));

const motivos = [
  "ingestaoDeChakra: aptidão restrita Daikiga não consta entre as escolhidas na ficha (H2 pp. 29–32) — nada foi gasto.",
  "Ingestão de Chakra exige Espírito 8 (H2 p. 30) — nada foi drenado.",
  "Ingestão de Chakra: marque a vítima com T (padrão/concentração, vítima Indefeso — H2 pp. 30–31).",
  "Rakanken: pré-requisitos não atendidos — falta Força 6 (H2 p. 31); nada foi gasto.",
  "Rakanken: chakra insuficiente — custa 3 (H2 p. 31); nada foi gasto.",
  "Terra Insaciável: marque com T quem está dentro da redoma da Barreira Doton (concentração tocando a Barreira com as mãos; dreno no início do turno de cada preso — H2 pp. 31–32).",
  "Prisão Indestrutível: já aplicada nesta barreira (1×/barreira — H2 p. 32); nada foi gasto."
];
for (const m of motivos) {
  const chave = localizarMotivoExecutor(m);
  check(`Motivo Daikiga localizado: ${m.slice(0, 40)}...`,
    chave !== m && typeof chave === "string" && chave.length > 0);
}
// pt identico / en traduzido nas chaves novas
const chaves = ["MotivoExecutorDaikigaNaoEscolhida", "MotivoExecutorIngestaoEspirito",
  "MotivoExecutorIngestaoMarqueT", "MotivoExecutorRakankenPreRequisitos",
  "MotivoExecutorRakankenChakra", "MotivoExecutorTerraMarqueT",
  "MotivoExecutorPrisaoJaAplicada", "MotivoExecutorGateAptidaoRequeridaUso"];
for (const k of chaves)
  check(`Chave ${k} pt+en`, !!loc(pt, k) && !!loc(en, k) && loc(pt, k) !== loc(en, k));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
