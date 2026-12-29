// Decisão 21 (Ricardo 2026-12-28): "Botão mostra custo total"
// — Vulcão (Youton): botão/tile mostra o total com o Tremor
// Nv4 automático (+4), ex. "10 Chakra (6 + Tremor 4)".
// Fonte única: botão = prévia = cobrança = cartão. Sem saldo
// pro total, botão bloqueado nomeando a falta do total.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.game = { i18n: { localize: (s) => s } };
globalThis.foundry = { utils: {} };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const cfg = await import("./module/config.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

// Fonte única da conta.
t("custoVulcao existe", typeof cfg.custoVulcao === "function");
const com = cfg.custoVulcao?.(6, true) ?? {};
t("Nv6 + Tremor = base 6, tremor 4, total 10",
  com.base === 6 && com.tremor === 4 && com.total === 10);
const sem = cfg.custoVulcao?.(10, false) ?? {};
t("sem Tremor: total = nível, tremor 0",
  sem.base === 10 && sem.tremor === 0 && sem.total === 10);
t("nível forjado não cunha custo negativo/fracionário",
  (cfg.custoVulcao?.(-3, true)?.total ?? -1) >= 0
  && Number.isInteger(cfg.custoVulcao?.(6.9, true)?.total));

// Executor cobra o total da fonte única, de uma vez, e recusa
// sem saldo pro total (não segue sem o Tremor em silêncio).
const doc = ler("./module/documents.mjs");
const trecho = doc.slice(doc.indexOf("async _rollVulcaoInterno"),
  doc.indexOf("_motivoRestricaoUsoGobi"));
t("executor usa custoVulcao", trecho.includes("custoVulcao("));
t("executor debita o total uma vez",
  /gastarChakra\(custoVul\.total\)/.test(trecho));
t("executor não debita Tremor separado escondido",
  !trecho.includes("gastarChakra(4)"));
t("cartão nomeia o total e a quebra",
  trecho.includes("custoVul.total") && trecho.includes("Tremor"));

// HUD: tiles Bijuu (GAS) e Jinchuuriki leem a mesma fonte,
// custoEfetivo = total (dataset alimenta prévia e selo) e
// texto mostra a quebra; sem saldo pro total bloqueia.
const hud = ler("./module/hud/combat-hud.mjs");
t("HUD usa custoVulcao", hud.includes("custoVulcao("));
t("HUD texto com quebra Tremor",
  hud.includes("CustoVulcaoTremorTexto"));
t("HUD bloqueia sem saldo pro total",
  hud.includes("bloqueadoSaldo") && hud.includes("motivoSaldo"));
const bijuuHbs = ler("./templates/hud/bijuu.hbs");
const jinHbs = ler("./templates/hud/jinchuuriki.hbs");
t("template bijuu desabilita com motivo do saldo",
  bijuuHbs.includes("e.bloqueadoSaldo")
  && bijuuHbs.includes("e.motivoSaldo"));
t("template jinchuuriki desabilita com motivo do saldo",
  jinHbs.includes("e.bloqueadoSaldo")
  && jinHbs.includes("e.motivoSaldo"));

// i18n pt=en da quebra e da falta.
for (const lang of ["pt-BR", "en"]) {
  const j = JSON.parse(ler(`./lang/${lang}.json`));
  const loc = j.SHINOBI?.Loc ?? {};
  t(`${lang} tem CustoVulcaoTremorTexto`,
    typeof loc.CustoVulcaoTremorTexto === "string"
    && loc.CustoVulcaoTremorTexto.includes("{total}"));
  t(`${lang} tem SemChakraTotalTexto`,
    typeof loc.SemChakraTotalTexto === "string"
    && loc.SemChakraTotalTexto.includes("{total}"));
}

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
