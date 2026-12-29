// Decisão 24 (Ricardo 2026-12-28): Aoi Katon recebe os
// benefícios da aptidão Domínio do Fogo só se aplicável ao
// efeito E usando nível 5 ou maior do Aoi Katon (GAS p.100:
// "se for aplicável ao efeito e se você usar nível 5 neste
// poder"; H1 p.36 diz "possuir" — vale o uso, explicação de
// Ricardo). Benefício único da aptidão (LB p.73): técnica
// Katon em área, acertando ou não, Vigor Dif 7+2×nível usado
// ou debilitado 1 turno (+2 ambiente fechado; não vale
// bloqueado/contra-atacado com Suiton).
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.game = { i18n: { localize: (s) => s } };
globalThis.foundry = { utils: {} };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const aut = await import("./module/automacao.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

const f = aut.beneficioDominioFogo;
t("beneficioDominioFogo existe (fonte única)", typeof f === "function");
// Aoi sem aptidão comprada: só nível usado >= 5 + área.
t("Aoi área usado 3 (possui 5+): sem benefício",
  f?.({ temAoiKaton: true, nivelUsado: 3, emArea: true })?.aplica === false);
t("Aoi área usado 4: sem benefício",
  f?.({ temAoiKaton: true, nivelUsado: 4, emArea: true })?.aplica === false);
t("Aoi área usado 5: aplica, Dif 17",
  f?.({ temAoiKaton: true, nivelUsado: 5, emArea: true })?.difVigor === 17);
t("Aoi área usado 7: Dif pelo usado real (21), não fixo 5",
  f?.({ temAoiKaton: true, nivelUsado: 7, emArea: true })?.difVigor === 21);
t("Aoi usado 5 fora de área: inaplicável, sem benefício",
  f?.({ temAoiKaton: true, nivelUsado: 5, emArea: false })?.aplica === false);
t("Aoi área usado 5 bloqueado: não vale",
  f?.({ temAoiKaton: true, nivelUsado: 5, emArea: true, bloqueado: true })?.aplica === false);
t("Aoi área usado 5 contra-atacado Suiton: não vale",
  f?.({ temAoiKaton: true, nivelUsado: 5, emArea: true, contraAtaqueSuiton: true })?.aplica === false);
t("Aoi área usado 5 ambiente fechado: Dif 19",
  f?.({ temAoiKaton: true, nivelUsado: 5, emArea: true, ambienteFechado: true })?.difVigor === 19);
t("sem Aoi e sem aptidão: nada",
  f?.({ nivelUsado: 9, emArea: true })?.aplica === false);
// Aptidão comprada (Katon comum): livro não pede usado 5.
t("aptidão comprada área usado 3: aplica Dif 13 (intacto)",
  f?.({ temAptidao: true, nivelUsado: 3, emArea: true })?.difVigor === 13);
t("aptidão comprada fora de área: não aplica",
  f?.({ temAptidao: true, nivelUsado: 9, emArea: false })?.aplica === false);
t("forjado: nível texto/fracionário não cunha benefício Aoi",
  f?.({ temAoiKaton: true, nivelUsado: "9", emArea: true })?.aplica === false
  && f?.({ temAoiKaton: true, nivelUsado: 4.9, emArea: true })?.aplica === false);

// Executor lê a fonte única nos 3 caminhos (uso com teste,
// sem teste, consequência no fluxo de defesa).
const doc = ler("./module/documents.mjs");
t("documents usa beneficioDominioFogo",
  (doc.match(/beneficioDominioFogo\(/g) ?? []).length >= 3);
t("sem nível fixo 5 cunhado no Domínio do Aoi",
  !/temTalentoId\("dominioDoFogo"\) \? nivel : 5/.test(doc)
  && !/temTalentoId\("dominioDoFogo"\)\s*\n?\s*\? ataque\.nivelUsadoEfeito : 5/.test(doc));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
