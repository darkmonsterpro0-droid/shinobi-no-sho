import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const sheet = readFileSync(new URL("./module/sheets/actor-sheet.mjs", import.meta.url), "utf8");
let ok = 0;
const check = (nome, cond) => { assert.ok(cond, nome); ok++; };

// Só a Principal perde a rolagem; as outras abas continuam roláveis.
assert.doesNotMatch(sheet, /principal:\s*\{[^}]*scrollable/, "Principal não declara scrollable");
ok++;
for (const aba of ["poderes", "aptidoes", "equipamentos", "kuchiyose", "kugutsu"]) {
  check(`${aba} continua scrollable`, new RegExp(`${aba}:\\s*\\{[^}]*scrollable`).test(sheet));
}
check("camada de encaixe da Principal existe", css.includes("Principal sem rolar (só a primeira aba)"));
check("encaixe só com Principal ativa", css.includes(":has(> .principal.active)"));
check("Principal sem overflow rolável no encaixe", /\.principal\.active\{[^}]*overflow:hidden/.test(css));
check("outras abas mantêm overflow-y auto", /\.sheet-body\{[^}]*overflow-y:auto/.test(css) || css.includes(".sheet-body {\n  flex: 1 1 auto;"));
check("ações Yin/Yang em duas colunas", /\.principal-coluna:last-child \.social-list:has\(> \.social:nth-child\(3\)\)\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(css));
check("blocos extras compactos na Principal", css.includes(".principal.active .conferencia-criacao"));
check("densidade 26px (decisão 1, alvo 24px reais)", css.includes("--principal-densidade:26px"));
check("encaixe limitado a janela larga/alta", css.includes("@container (min-width:1100px) and (min-height:700px)"));

console.log(`principal sem rolar: ${ok}/${ok}`);
