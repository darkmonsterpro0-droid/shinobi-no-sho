// Checkbox/radio Atlas em TODAS as superfícies (ficha, HUD,
// diálogo, card do chat): o de diálogo/chat era nativo — marcado
// laranja e, com min-height:32px do diálogo, caixa creme esticada
// com a marca minúscula no centro (prints do Ricardo 2026-12-28).
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
// Regra (seletores + corpo) que contém o trecho de seletor dado.
const regras = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map((m) => ({ sel: m[1], corpo: m[2] }));
const regraCom = (trecho) => regras.filter((r) => r.sel.includes(trecho))
  .map((r) => `${r.sel}{${r.corpo}}`).join("\n");
const corpoCom = (trecho, marca) => regras
  .find((r) => r.sel.includes(trecho) && r.corpo.includes(marca))?.corpo ?? "";
for (const [nome, sel] of [
  ["ficha", '.shinobi-no-sho.sheet input[type="checkbox"]'],
  ["hud", '.shinobi-no-sho.combat-hud input[type="checkbox"]'],
  ["dialogo", '.shinobi-dialogo input[type="checkbox"]'],
  ["chat", '.chat-message .sns-cartao-acao input[type="checkbox"]'],
]) {
  const base = corpoCom(sel, "appearance: none");
  t(`${nome} checkbox próprio (sem nativo laranja)`, base !== "");
  t(`${nome} caixa fixa 20px (não estica p/ 32)`, /width: 20px/.test(base) && /height: 20px/.test(base) && /min-height: 20px/.test(base));
  const marca = regraCom(`${sel}:checked::before`);
  t(`${nome} marca de seleção desenhada`, /clip-path: polygon/.test(marca));
}
// Radio do diálogo (picker): mesmo tratamento, redondo p/ não
// confundir com checkbox, ponto lacre no marcado.
const radio = corpoCom('.shinobi-dialogo input[type="radio"]', "appearance: none");
t("dialogo radio próprio 20px redondo", /width: 20px/.test(radio)
  && /border-radius: 50%/.test(corpoCom('.shinobi-dialogo input[type="radio"]', "border-radius: 50%")));
t("dialogo radio ponto no marcado", /border-radius: 50%/.test(regraCom('.shinobi-dialogo input[type="radio"]:checked::before')));
// forced-colors cobre as superfícies novas também.
const fc = css.slice(css.indexOf("forced-colors do checkbox próprio"));
t("forced-colors dialogo/chat checkbox", fc.includes('.shinobi-dialogo input[type="checkbox"]') && fc.includes('.chat-message .sns-cartao-acao input[type="checkbox"]'));
console.log(`checkbox atlas: ${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
