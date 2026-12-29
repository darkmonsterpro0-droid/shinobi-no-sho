// Frente 3 R4 — UI/a11y (loop 2026-12-28 rodada 4).
// Reproduz: (1) regressão R1 item-custo 12px->11px em Poderes/
// Aptidões/Equipamentos; (2) texto fixo fora da Principal sem escala
// de fonte; (3) foco do chat sem reforço de contraste alto manual;
// (4) summary repetido sem contexto no nome acessível; (5) picker
// marcado só por cor; (6) densidade confortável não alcança
// chat/diálogo/picker.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const iniR4 = css.indexOf("Frente 3 R4");
assert.ok(iniR4 >= 0, "camada R4 existe");
const r4 = css.slice(iniR4);
// 1: item-custo plano volta a 12px escalável, sem letter-spacing de selo
assert.match(r4, /:is\(\.poderes,\.aptidoes,\.equipamentos\) \.item-custo\{[^}]*font-size:calc\(12px \* var\(--sns-escala-fonte,1\)\)[^}]*letter-spacing:normal/);
// kuchiyose/kugutsu (selo) não entram na restauração
assert.doesNotMatch(r4, /kuchiyose[^{]*\.item-custo\{[^}]*12px/);
// 2: selos do cabeçalho + estado escalam (padrão idêntico)
assert.match(r4, /\.selo-estado[^}]*font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)/);
assert.match(r4, /\.hud-estado\{[^}]*font-size:calc\(12px \* var\(--sns-escala-fonte,1\)\)/);
assert.match(r4, /hud-atributo-chip::after\{font-size:calc\(10px \* var\(--sns-escala-fonte,1\)\)\}/);
// 3: contraste alto manual e SO alcançam foco do chat (4px)
assert.match(r4, /data-sns-contraste="alto"\] \.chat-message[^{]*:focus-visible/);
assert.match(r4, /prefers-contrast:more\)\{[^]*chat-message[^{]*:focus-visible/);
// 5: picker marcado com peso, não só cor
assert.match(r4, /picker-linha:has\(input:checked\)\{font-weight:700\}/);
// 6: densidade confortável alcança chat/diálogo/picker
assert.match(r4, /data-sns-densidade="confortavel"\] :is\(\.chat-message[^}]*min-height:40px/);
// 4: summary com contexto sr-only
const poderes = readFileSync(new URL("./templates/hud/poderes.hbs", import.meta.url), "utf8");
assert.match(poderes, /<summary>\{\{localize "SHINOBI\.Efeitos"\}\}<span class="sr-only">: \{\{jutsu\.name\}\}<\/span><\/summary>/);
const aptidao = readFileSync(new URL("./templates/item/aptidao.hbs", import.meta.url), "utf8");
assert.match(aptidao, /<summary>\{\{localize "SHINOBI\.Editar"\}\}<span class="sr-only">: \{\{nomeItem\}\}<\/span><\/summary>/);
const descricao = readFileSync(new URL("./templates/item/descricao.hbs", import.meta.url), "utf8");
assert.equal((descricao.match(/DescricaoCompleta"\}\}\{\{#if nomeItem\}\}<span class="sr-only">/g) ?? []).length, 2);
console.log("frente3-r4 ok 11/11");
