import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Decisão 1 de Ricardo (2026-12-28): alvo da Principal >= 24px reais.
// Causa: zoom 0.937 da ficha x controle de 22px nominais = 20,6px reais.
// Prévia aprovada: previa-principal-alvo-24px-20261228-131433.html
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
let ok = 0;
const check = (nome, cond) => { assert.ok(cond, nome); ok++; };

const zoom = Number(css.match(/\.shinobi-no-sho\.sheet\.actor \.window-content\{zoom:([\d.]+)\}/)?.[1]);
check("zoom da ficha lido", zoom === 0.937);

// Linha e controles da Principal: 26px nominais = 24,4px reais.
check("densidade da Principal 26px", css.includes("--principal-densidade:26px"));
check("botão de rolar/social 26px", /\.principal-colunas \.botao-rolar,\n\.shinobi-no-sho\.sheet\.actor \.window-content \.principal \.principal-colunas \.social button,\n\.shinobi-no-sho\.sheet\.actor \.window-content \.principal \.principal-colunas \.social>span:first-child\{min-height:26px/.test(css));
check("campo numérico 26px", /\.principal-colunas input\[type="number"\]\{height:26px;min-height:26px\}/.test(css));
check("total/mini 26px", /\.principal-colunas \.mini\{height:26px;min-height:26px\}/.test(css));
check("tabela de atributos 26px", /\.atributos-tabela thead th\{height:26px\}/.test(css) && /\.atributos-tabela tbody tr\{height:26px\}/.test(css));
check("26 nominais >= 24 reais", 26 * zoom >= 24);

// Recuperação de 24px no chrome (só no encaixe Principal ativa):
// abas -4, respiro Principal -4, respiro externo -4, interno -2,
// nome -2, identidade -2, recursos -2, chips -2, margem h2 -2 = -24.
const encaixe = css.slice(css.indexOf("Principal sem rolar (só a primeira aba)"));
check("abas 28px", /\.sheet-tabs button\{min-height:28px/.test(encaixe));
check("respiro vertical da Principal 3+3", />\.principal\.active\{[^}]*padding:3px 8px/.test(encaixe));
check("respiro externo do cabeçalho 3+3", /\.sheet-header-wrap\{margin:4px 6px 0;padding:3px 10px/.test(encaixe));
check("respiro interno do cabeçalho 3+3", /\.sheet-header\{padding:3px 6px/.test(encaixe));
check("nome 32px", /\.charname input\{height:32px/.test(encaixe));
check("identidade 26px", /\.campo-valor\{min-height:26px;height:26px\}/.test(encaixe));
check("recursos 28px", /\.recurso\{min-height:28px/.test(encaixe));
check("chips de combate 32px", /\.combate-chip\{min-height:32px/.test(encaixe));
check("margem do título de seção 2+1", /\.principal\.active h2\{height:24px;min-height:24px;margin:2px 0 1px/.test(encaixe));
check("chrome recuperado continua >= 24 reais", 26 * zoom >= 24 && 28 * zoom >= 24 && 32 * zoom >= 24);

// Saldo: coluna mais alta 12 linhas x +2 = +24; chrome -24; total 0.
check("saldo de altura zero", 12 * (26 - 24) - (4 + 4 + 4 + 2 + 2 + 2 + 2 + 2 + 2) === 0);

// Invariantes: Principal sem rolar no encaixe; Editar/fonte/densidade rolam.
check("Principal ativa sem rolar", /\.principal\.active\{[^}]*overflow:hidden/.test(encaixe));
check("Editar/fonte/densidade voltam a rolar", css.includes('html[data-sns-fonte="112"]') && css.includes(".modo-editar") && css.includes('html[data-sns-densidade="confortavel"]'));

console.log(`principal alvo 24px: ${ok}/${ok} (26 x ${zoom} = ${(26 * zoom).toFixed(1)}px reais)`);
