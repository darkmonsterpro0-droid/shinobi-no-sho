// Frente 3 R23 — UI/a11y/i18n (loop 2026-12-28 rodada 23).
// Ganchos R22 (executor pronto, faltava UI):
// (1) Exclusivos Bijuu com custo fechado pagam Vitalidade via
//     opts.pagarVitalidade (Tsunoori 4, Tornado nível do
//     Jinchuuriki, Modo Kurama 10, Areia Suspensa 2); Controle
//     Total veda, Cura em Frenesi (Kyuubi) metade p/ cima.
//     Tiles dos efeitos exclusivos do HUD sem seletor — e o
//     Tornado exibia "sem custo" (catálogo 0 × executor nível).
// (2) Kuchiyose nível usado (LB p.224): rollInvocar aceita
//     nivelUsado e valida teto/custo pelo usado (R22); nenhuma
//     superfície passava — usado era sempre o comprado. Teto
//     NC = ncMaximoKuchiyose e custo = custoChakraKuchiyose
//     (config, já importados na UI; sem duplicar regra).
// (3) i18n paridade, chaves novas usadas pt≠en, CSS da
//     superfície nova, Principal intocada.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(JSON.parse(ler("./lang/pt-BR.json")));
const E = plano(JSON.parse(ler("./lang/en.json")));
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const tplJin = ler("./templates/hud/jinchuuriki.hbs");
const tplKuchHud = ler("./templates/hud/kuchiyose.hbs");
const tplKuchFicha = ler("./templates/actor/kuchiyose.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Seletor chakra×Vitalidade nos 4 exclusivos (tiles efeitos).
ok(hud.includes("CUSTO_EXCLUSIVO_JIN"),
  "contexto HUD conhece o custo fechado dos exclusivos");
for (const [id, custo] of [["tsunoori", 4], ["modoKurama", 10],
    ["areiaSuspensa", 2]])
  ok(new RegExp(`${id}:\\s*${custo}\\b`).test(hud),
    `custo fechado ${id} = ${custo} no contexto`);
ok(/tornadoPolvo/.test(hud) && /custoBase/.test(hud),
  "Tornado custo base = nível (não o 0 do catálogo)");
const blocoEfeitos = tplJin.slice(tplJin.indexOf("EfeitosExclusivos"));
ok(blocoEfeitos.includes("e.podeVitalidade")
  && blocoEfeitos.includes("data-pagar-vitalidade-jin"),
  "checkbox de Vitalidade nos tiles de efeitos exclusivos");
ok(blocoEfeitos.includes("e.vitalidadeTexto"),
  "texto/aria-label do tile mostra a alternativa em Vitalidade");
ok(blocoEfeitos.includes("JinVitalidadeVedadaControleTotal")
  && blocoEfeitos.includes("jin-vitalidade-motivo"),
  "Controle Total veda com motivo visível (não só title/cor)");
ok(blocoEfeitos.includes("JinCuraFrenesiMetade"),
  "nota visível da metade em Frenesi nos exclusivos");
ok(blocoEfeitos.includes('data-custo-chakra="{{e.custoEfetivo}}"'),
  "selo de custo do tile usa o custo efetivo (Tornado = nível)");
for (const metodo of ["rollTsunoori", "rollTornadoPolvo",
    "rollModoKurama", "rollAreiaSuspensa"])
  ok(new RegExp(`${metodo}\\(\\{ pagarVitalidade \\}\\)`).test(hud),
    `handler passa pagarVitalidade a ${metodo}`);
// Helper único: técnicas e efeitos compartilham o cálculo.
ok(hud.includes("const vitalidadeJin =")
  && (hud.match(/vitalidadeJin\(/g) ?? []).length >= 2,
  "helper vitalidadeJin reusado (técnicas + efeitos)");

// (2) Seletor de nível usado do Kuchiyose — HUD.
ok(hud.includes("ncMaximoKuchiyose"),
  "HUD importa ncMaximoKuchiyose (fórmula da casa, sem duplicar)");
ok(hud.includes("niveisUsadosKuchiyose") || hud.includes("niveisUsados"),
  "contexto HUD monta as opções de nível usado");
ok(tplKuchHud.includes("data-kuchiyose-nivel-usado"),
  "select de nível usado no HUD Kuchiyose");
ok(tplKuchHud.includes("SHINOBI.Loc.KuchiyoseNivelUsado"),
  "rótulo localizado do seletor no HUD");
ok(tplKuchHud.includes("SHINOBI.Loc.KuchiyoseNivelUsadoNota"),
  "nota visível: teto/custo seguem o nível usado");
ok(/rollInvocar\(\{ invocacaoIds, nivelUsado \}\)/.test(hud),
  "handler HUD passa nivelUsado ao executor R22");
ok(hud.includes('"kuchiyoseNivelUsado"'),
  "nível usado não vira preferência lembrada do select");
// Sem chakra p/ o comprado não pode travar o usado menor.
ok(/semChakra:\s*chakraAtual < custoChakraKuchiyose\(1\)/.test(hud),
  "semChakra do Invocar olha o custo mínimo (usado 1)");

// (2b) Seletor de nível usado do Kuchiyose — ficha.
ok(tplKuchFicha.includes('name="kuchiyoseNivelUsado"'),
  "select de nível usado na ficha Kuchiyose");
ok(ficha.includes("_kuchiyoseNivelUsado"),
  "estado transitório do nível usado na ficha");
ok(/rollInvocar\(\{ invocacaoIds: this\.actor\.selecaoKuchiyoseIds\(\), nivelUsado/.test(ficha),
  "handler da ficha passa nivelUsado ao executor R22");
ok(ficha.includes("kuchiyoseNiveisUsados"),
  "contexto da ficha monta as opções de nível usado");

// Vizinho: técnica da espécie explicava só no title.
ok(tplKuchHud.includes("{{inv.name}}: {{tec.texto}}"),
  "texto da técnica da espécie no aria-label (não só title)");

// (3) i18n das chaves novas + CSS da superfície nova.
for (const chave of ["SHINOBI.Loc.KuchiyoseNivelUsado",
    "SHINOBI.Loc.KuchiyoseNivelUsadoOpcao",
    "SHINOBI.Loc.KuchiyoseNivelUsadoNota"]) {
  ok(P[chave] && E[chave] && P[chave] !== E[chave],
    `chave ${chave} pt+en distintas`);
}
ok(P["SHINOBI.Loc.KuchiyoseNivelUsadoOpcao"].includes("{nc1}")
  && P["SHINOBI.Loc.KuchiyoseNivelUsadoOpcao"].includes("{nc2}")
  && P["SHINOBI.Loc.KuchiyoseNivelUsadoOpcao"].includes("{custo}"),
  "opção mostra teto NC (1 e 2 criaturas) e custo");
const camada = css.slice(css.indexOf("Frente 3 R23"));
ok(camada.includes(".kuchiyose-nivel-usado"),
  "CSS R23 cobre o seletor de nível usado");
ok(/min-height:\s*32px/.test(camada), "alvo ≥32px no seletor novo");
ok(camada.includes("--sns-escala-fonte"),
  "fonte na escala 112/125% no seletor novo");
ok(camada.includes("forced-colors") && camada.includes("CanvasText"),
  "forced-colors no seletor novo");
ok(camada.includes("prefers-reduced-motion"),
  "reduced-motion no seletor novo");
ok(camada.includes(":focus-visible"), "foco visível no seletor novo");
ok(!camada.includes(".principal"),
  "camada R23 não toca a Principal (alvo ~20,6px é decisão)");
// Templates balanceados nas superfícies tocadas.
for (const [nome, tpl] of [["jinchuuriki", tplJin],
    ["kuchiyose-hud", tplKuchHud], ["kuchiyose-ficha", tplKuchFicha]]) {
  for (const tag of ["if", "each", "unless"]) {
    const abre = (tpl.match(new RegExp(`\\{\\{#${tag}\\b`, "g")) ?? []).length;
    const fecha = (tpl.match(new RegExp(`\\{\\{/${tag}\\}\\}`, "g")) ?? []).length;
    ok(abre === fecha, `${nome}.hbs {{#${tag}}} balanceado (${abre}/${fecha})`);
  }
}
console.log(`test-frente3-r23: ${n} asserções verdes`);
