// Frente 3 R5 — UI/a11y (loop 2026-12-28 rodada 5).
// Reproduz: (1) diálogos economia/recompensa/guardar/Medicina/
// Simular sem foco inicial (autofocus) — os demais diálogos têm;
// (2) DialogV2.confirm sem modal/rejectClose (inputs têm);
// (3) OK desabilitado sem aria-describedby p/ o aviso aria-live;
// (4) picker-lista rolável sem foco de teclado;
// (5) PT hardcoded com chave i18n já existente (en vazando PT);
// (6) botão de chat consumido opacity .55 (3,83:1) vs aria-disabled
// .72 (6,56:1) e sem GrayText em forced-colors;
// (7) picker overflow-wrap:anywhere quebra palavra inteira.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const css = ler("./styles/sistema.css");
// 1: foco inicial nos 5 diálogos
assert.match(ficha, /data-economia-busca[^>]*autofocus/);
assert.match(ficha, /<select name="rank" autofocus>/);
assert.match(ficha, /<select name="recipienteId" autofocus>/);
assert.match(hud, /<select name="uso" autofocus>/);
assert.match(hud, /<select name="periciaId" autofocus>/);
// 2: os 3 confirms modais como os inputs
assert.equal((ficha.match(/DialogV2\.confirm\(\{/g) ?? []).length, 3);
assert.equal((ficha.match(/modal: true, rejectClose: false,\s*\n\s*\/\/ v3\.77\.358/g) ?? []).length, 3);
// 3: OK descrito pelo aviso (economia/recompensa/picker)
assert.match(ficha, /data-economia-busca-status id=/);
assert.match(ficha, /data-recompensa-aviso id=/);
assert.match(ficha, /data-picker-contador id=/);
assert.ok((ficha.match(/setAttribute\("aria-describedby"/g) ?? []).length >= 3);
// 4: lista do picker rolável por teclado, rotulada pela legenda
assert.match(ficha, /class="picker-lista" tabindex="0" role="region" aria-labelledby=/);
// 5: chaves existentes no lugar do PT fixo
for (const chave of ["SHINOBI.Comprar", "SHINOBI.Loc.VenderMetade",
  "SHINOBI.BuscarNaLista", "SHINOBI.RecompensaMissao"])
  assert.ok(ficha.includes(`"${chave}"`), chave);
assert.doesNotMatch(ficha, /title: "Recompensa de missão"/);
assert.doesNotMatch(ficha, /<label>Buscar <input/);
for (const chave of ["SHINOBI.Tamanho", "SHINOBI.Loc.TamanhoPequeno",
  "SHINOBI.Loc.TamanhoMedio", "SHINOBI.Loc.TamanhoGrande",
  "SHINOBI.Loc.TamanhoEnorme", "SHINOBI.Loc.TamanhoImenso",
  "SHINOBI.Chakra", "SHINOBI.Quantidade"])
  assert.ok(hud.includes(`localize("${chave}")`), chave);
assert.doesNotMatch(hud, /<label>Tamanho <select/);
assert.doesNotMatch(hud, />Quantidade de pílulas </);
// 6+7: camada R5 do CSS
const ini = css.indexOf("Frente 3 R5");
assert.ok(ini >= 0, "camada R5 existe");
const r5 = css.slice(ini);
assert.match(r5, /\.chat-message button:disabled\{opacity:\.72/);
assert.match(r5, /forced-colors:active\)\{[^]*\.chat-message button:disabled\{color:GrayText/);
assert.match(r5, /picker-linha[^{]*\{overflow-wrap:break-word\}/);
assert.match(r5, /\.shinobi-dialogo :is\(input,select,textarea\)\{max-width:100%;box-sizing:border-box\}/);
console.log("frente3-r5 ok 13/13");
