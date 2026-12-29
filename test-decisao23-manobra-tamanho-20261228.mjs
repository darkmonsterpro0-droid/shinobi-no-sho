// Decisão 23 (Ricardo 2026-12-28): "Literal do livro: +2"
// — bônus de tamanho na manobra especial (LB p. 267):
// "Caso o alvo seja maior do que você, ele recebe +1 de
// precisão em sua defesa e +1 adicional para cada categoria
// de tamanho acima da sua." Ou seja: 1 categoria acima = +2,
// 2 = +3, 3 = +4. Alvo igual/menor: sem bônus (livro não
// dá penalidade). Sem teto no texto. Fonte única:
// prévia/plano = cartão = rolagem; tamanho efetivo conta
// (decisão 15, temporário incluído).
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.game = { i18n: { localize: (s) => s } };
globalThis.foundry = { utils: {} };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

// Fonte única da conta.
const f = cfg.bonusDefesaManobraEspecialTamanho;
t("bonusDefesaManobraEspecialTamanho existe", typeof f === "function");
t("mesmo tamanho: 0", f?.(0) === 0);
t("alvo menor: 0 (sem penalidade inventada)", f?.(-2) === 0);
t("Médio x Grande (1 categoria): +2", f?.(1) === 2);
t("Médio x Enorme (2 categorias): +3", f?.(2) === 3);
t("3 categorias: +4, sem teto", f?.(3) === 4 && f?.(6) === 7);
t("forjado não cunha fracionário/negativo",
  Number.isInteger(f?.(1.9)) && (f?.("x") ?? -1) >= 0);

// Plano puro lê a mesma fonte.
t("plano derrubar 2 categorias: +3",
  aut.planoManobraEspecialLB?.({ manobra: "derrubar",
    categoriasTamanhoAcima: 2 })?.bonusDefesaTamanho === 3);
for (const m of ["agarrar", "atropelar", "derrubar", "desarmar", "empurrar"])
  t(`plano ${m} 1 categoria: +2`,
    aut.planoManobraEspecialLB?.({ manobra: m,
      categoriasTamanhoAcima: 1 })?.bonusDefesaTamanho === 2);

// Executor da manobra especial usa a fonte única na Dif, no
// fluxo ataque-vs-defesa e na nota do cartão (antes usava a
// diferença crua: 1 categoria = +1, 2 = +2).
const doc = ler("./module/documents.mjs");
const ini = doc.indexOf("async rollManobraEspecial(");
const trecho = doc.slice(ini, doc.indexOf("async rollAtaque(", ini));
t("executor calcula bonusTamanhoDefesa da fonte única",
  trecho.includes("bonusDefesaManobraEspecialTamanho("));
t("Dif direta soma o bônus, não a diferença crua",
  trecho.includes("difBase + bonusTamanhoDefesa")
  && !trecho.includes("difBase + Math.max(0, tamanhoAlvo)"));
t("fluxo recebe bonusDefesaTamanho = bônus",
  trecho.includes("bonusDefesaTamanho: bonusTamanhoDefesa"));
t("nota do cartão nomeia o bônus",
  trecho.includes("Alvo maior: +${bonusTamanhoDefesa} na defesa"));

// Nikudan Sensha (atropelar com investida) idem.
const iniN = doc.indexOf("async _rollNikudanSenshaInterno(");
const trechoN = doc.slice(iniN, doc.indexOf("async rollChoudanBakugeki", iniN));
t("Nikudan usa a fonte única",
  trechoN.includes("bonusDefesaManobraEspecialTamanho("));
t("Nikudan nota nomeia o bônus",
  trechoN.includes("Alvo maior: +${difDefesa} na defesa"));

// HUD passa categorias acima pelo tamanho efetivo dos dois
// (temporário conta, decisão 15).
const hud = ler("./module/hud/combat-hud.mjs");
t("HUD deriva do tamanho efetivo",
  hud.includes("tamanhoEfetivoId()")
  && hud.includes("derivados?.tamanho?.efetivoId"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
