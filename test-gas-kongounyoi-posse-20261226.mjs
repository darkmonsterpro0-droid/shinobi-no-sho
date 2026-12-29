// Decisão Ricardo 2026-12-27: Kongounyoi (GAS p.11–13)
// transformar exige item/aptidão no macaco (ator clicado);
// sem posse recusa sem gastar — não libera de graça (P1-4),
// mantendo a dúvida 11 (débito no ator clicado).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond, extra = "") => { total++;
  if (cond) ok++; else console.log("FALHOU:", nome, extra); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const tpl = readFileSync(new URL("./templates/hud/aptidoes.hbs", import.meta.url), "utf8");
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));
const ini = docs.indexOf("async _usarKongounyoiInterno(");
const fim = docs.indexOf("/** Senjutsu Nv2/3", ini);
const corpo = ini >= 0 && fim > ini ? docs.slice(ini, fim) : "";
check("executor interno encontrado", corpo.length > 0);
check("posse: item por armaId/snsId/equipamentoId",
  /armaId === "kongounyoi"/.test(corpo)
    && /sns\.arma\.kongounyoi/.test(corpo)
    && /equipamentoId === "kongounyoi"/.test(corpo));
check("posse: aptidão kongounyoiHijutsu no ator clicado",
  /this\.temAptidao\?\.\("kongounyoiHijutsu"\) === true/.test(corpo));
check("posse: já transformado segue podendo agir",
  /estadoAntes\?\.transformado === true/.test(corpo));
check("sem posse recusa sem gastar (antes do plano/débito)",
  corpo.indexOf('motivo: "sem-posse"') > 0
    && corpo.indexOf('motivo: "sem-posse"') < corpo.indexOf("planoKongounyoi(")
    && corpo.indexOf('motivo: "sem-posse"') < corpo.indexOf("gastarChakra")
    && /nada gasto/.test(corpo));
check("decisão registrada, sem dúvida pendente no executor",
  /Ricardo/.test(corpo) && !/dúvida pendente|DÚVIDA PENDENTE/.test(corpo));
check("dúvida 11 preservada: débito no ator clicado",
  /await this\.gastarChakra\(custo\)/.test(corpo)
    && !/query|game\.actors|fromUuid/.test(corpo));
// HUD: mesma posse do executor — macaco só com aptidão ou já
// transformado também vê os botões (não só quem tem o item).
const iniHud = hud.indexOf("context.temKongounyoi");
const trechoHud = iniHud >= 0 ? hud.slice(iniHud, iniHud + 600) : "";
check("HUD temKongounyoi: item incl. equipamentoId",
  /armaId === "kongounyoi"/.test(trechoHud)
    && /equipamentoId === "kongounyoi"/.test(trechoHud));
check("HUD temKongounyoi: aptidão ou já transformado",
  /temApt\("kongounyoiHijutsu"\)/.test(trechoHud)
    && /kongounyoiEstado/.test(trechoHud)
    && /transformado/.test(trechoHud));
check("HUD tem botão Transformar (data-acao-id transformar)",
  /data-action="usarKongounyoiHud" data-acao-id="transformar"/.test(tpl)
    && /KongounyoiTransformar/.test(tpl));
check("i18n Transformar pt/en",
  pt.SHINOBI?.Loc?.KongounyoiTransformar === "Transformar"
    && en.SHINOBI?.Loc?.KongounyoiTransformar === "Transform");
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
