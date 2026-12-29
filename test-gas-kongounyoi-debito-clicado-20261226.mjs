// Dúvida 11 (2026-12-26): Ricardo confirmou — Kongounyoi
// (GAS p.10–13) debita no ator clicado; quem paga é a
// invocação, então clica-se no macaco se ele for outro ator.
// Sem procura de invocação vinculada nem query entre atores.
import * as A from "./module/automacao.mjs";
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond, extra = "") => { total++;
  if (cond) ok++; else console.log("FALHOU:", nome, extra); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");

// Plano: custos fechados, quem paga é a invocação (GAS p.11-12).
for (const [acao, custo] of [["transformar", 10], ["alongar", 1],
    ["afinar", 2], ["enjaular", 6], ["ataqueOculto", 0]]) {
  const p = A.planoKongounyoi(acao, { ncMacaco: 16 });
  check(`plano ${acao}: custo ${custo}, paga a invocação`,
    p.ok && p.custoChakra === custo && p.quemPaga === "invocação",
    JSON.stringify(p));
}

// Executor: débito e estado no próprio ator (this), card nomeia
// quem pagou e orienta clicar no macaco; nada de vínculo/query.
const ini = docs.indexOf("async usarKongounyoi(");
const fim = docs.indexOf("/** Senjutsu Nv2/3", ini);
const corpo = ini >= 0 && fim > ini ? docs.slice(ini, fim) : "";
check("executor usarKongounyoi encontrado", corpo.length > 0);
check("debita this.gastarChakra(custo) — ator clicado",
  /await this\.gastarChakra\(custo\)/.test(corpo));
check("estado gravado no ator clicado",
  /this\._setFlagAptidao\("kongounyoiEstado", estado\)/.test(corpo));
check("card nomeia quem pagou (this.name) e manda clicar no macaco",
  /debitado de \$\{this\.name\}/.test(corpo)
    && /clique no ator do macaco/.test(corpo));
check("sem procura de invocação vinculada/query entre atores",
  !/query|vinculad|invocador|game\.actors|fromUuid/.test(corpo));
check("chakra insuficiente: nada gasto, aviso pago pela invocação",
  /chakra insuficiente/.test(corpo) && /Nada gasto/.test(corpo));
check("voltar ao normal sem custo (desfazendo zera o custo)",
  /const custo = desfazendo \? 0/.test(corpo));

// HUD: botão age no ator do HUD (this.actor), presença pelo
// item Kongounyoi na ficha desse ator — clica-se no macaco.
check("HUD chama this.actor?.usarKongounyoi",
  /await this\.actor\?\.usarKongounyoi\(/.test(hud));
check("temKongounyoi lê posse do ator do HUD (item/aptidão/transformado)",
  /context\.temKongounyoi = querParte\("aptidoes"\) && \(\(actor\?\.items/.test(hud)
    && /temApt\("kongounyoiHijutsu"\)/.test(hud));
// Card do guia escapa linhas e fala pelo ator clicado.
check("_cardGuia escapa linhas e speaker é this",
  /escaparHtmlChat\(l\)/.test(docs)
    && /speaker: ChatMessage\.getSpeaker\(\{ actor: this \}\)/.test(docs));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
