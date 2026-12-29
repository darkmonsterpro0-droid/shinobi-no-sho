// Decisao 10 (Ricardo 2026-12-28): "Botao por na hotbar" —
// alternativa acessivel ao arrastar (arrastar nunca unico caminho).
// Antes: so dragstart/hotbarDrop, sem caminho por teclado.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));

const fluxo = await import("./module/hud/fluxo-uso.mjs");
const slot = fluxo.primeiroSlotLivreHotbarHud;
t("helper primeiro slot livre existe", typeof slot === "function");
t("hotbar vazia -> slot 1", slot?.({}) === 1);
t("slots 1-3 ocupados -> 4", slot?.({ 1: "a", 2: "b", 3: "c" }) === 4);
t("buraco no meio vence", slot?.({ 1: "a", 3: "c" }) === 2);
t("slot vazio/null conta livre", slot?.({ 1: null, 2: "" }) === 1);
const cheia = Object.fromEntries(Array.from({ length: 50 }, (_, i) => [i + 1, "m"]));
t("hotbar cheia (50) -> null, sem sobrescrever", slot?.(cheia) === null);
t("entrada invalida -> null", slot?.(null) === null && slot?.("x") === null);

// Botao companheiro so onde arrasta, reusando macro do drop.
t("botao por na hotbar criado no acesso rapido",
  /hud-hotbar-botao/.test(hud) && /_porNaHotbar/.test(hud));
t("reusa criarMacroHotbar (sem segundo caminho de macro)",
  /criarMacroHotbar\(payload, slot\)/.test(hud));
t("gate dono/mestre antes de por na hotbar",
  /_porNaHotbar[\s\S]{0,600}podeControlarHud/.test(hud));
t("sem espaco recusa nomeando motivo",
  /HotbarSemEspaco/.test(hud));
t("aria-label completo com nome da acao",
  /HotbarPorAcao/.test(hud) && /aria-label/.test(hud.slice(hud.indexOf("hud-hotbar-botao") - 200, hud.indexOf("hud-hotbar-botao") + 800)));
t("wrapper some com a acao oculta (:has hidden)",
  /\.hud-hotbar-wrap:has\(> button\[data-action\]\[hidden\]\)/.test(css));
t("botao alvo >=32px, foco visivel, forced-colors",
  /\.hud-hotbar-botao\{[^}]*32px/.test(css.replace(/\s+/g, ""))
  || /\.hud-hotbar-botao \{[^}]*32px/.test(css));
t("forced-colors cobre o botao", /forced-colors[\s\S]{0,400}hud-hotbar-botao/.test(css)
  || /hud-hotbar-botao[\s\S]{0,400}forced-colors/.test(css));

for (const k of ["HotbarPor", "HotbarPorAcao", "HotbarSemEspaco", "HotbarPosta"]) {
  t(`i18n ${k} pt=en`, typeof pt.SHINOBI.Hud[k] === "string"
    && typeof en.SHINOBI.Hud[k] === "string");
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
