// Frente 3 R26 — UI/a11y/i18n (loop 2026-12-28 rodada 26).
// (1) Tile Hiraishin no HUD Poder p/ quem possui Deus do
//     Trovão (ou Fuuinjutsu 8 p/ anular): criarSelo/
//     teletransporte/anularSelo debitam pelo executor R25
//     usarHiraishin; espalharKunais/seloFuga custo não consta
//     nomeado, sem debitar; Dörai com campo distância do selo
//     (≥200 m) + custo do jutsu defendido ou tamanho, pelo
//     rollHiraishinDorai. Custo/estado em texto e aria-label,
//     sem alvo exibido, gate com motivo visível.
// (2) Prévia Capacidade (LB p.244) em sheets/HUD com gate de
//     Espírito 8/12 igual ao executor: bonusCapacidadeTensai()
//     > 0 nos 4 sites (antes temTalentoId sem Esp prometia +1
//     que o executor recusava).
// (3) Desorientar como Aflição (LB p.237) na grade do Magen
//     da ficha (gruposPoderes): checkbox Nv9+, motivo visível
//     abaixo, handler passa comoAflicao só p/ desorientar.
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
const tplPoderes = ler("./templates/hud/poderes.hbs");
const tplFichaPoderes = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Contexto Hiraishin: posse/gates da mesma fonte do executor.
ok(hud.includes("context.hiraishinHud"), "contexto hiraishinHud existe");
ok(/temHiraishin\?\.\(\)/.test(hud), "posse via temHiraishin (executor)");
ok(hud.includes("_nivelFuuinjutsuHiraishin"),
  "Fuuinjutsu do gate = fonte do executor (incl. Versatilidade)");
for (const op of ["criarSelo", "teletransporte", "anularSelo",
  "espalharKunais", "seloFuga", "dorai"])
  ok(tplPoderes.includes(`data-operacao="${op}"`),
    `botão Hiraishin: ${op}`);
ok(tplPoderes.includes('data-action="hiraishin"'),
  "ação hiraishin no template");
ok(hud.includes("hiraishin: CombatHud.#onHiraishin"),
  "handler registrado");
const iH = hud.indexOf("#onHiraishin(");
ok(iH >= 0, "#onHiraishin existe");
const corpoH = hud.slice(iH, hud.indexOf("\n  }", iH));
ok(corpoH.includes("usarHiraishin("), "handler chama usarHiraishin");
ok(corpoH.includes("rollHiraishinDorai("),
  "handler chama rollHiraishinDorai");
for (const campo of ["data-hiraishin-superficie",
  "data-hiraishin-tamanho", "data-hiraishin-distancia",
  "data-hiraishin-custo-jutsu", "data-hiraishin-dorai-tamanho"])
  ok(tplPoderes.includes(campo) && corpoH.includes(campo),
    `campo lido pelo handler: ${campo}`);
ok(corpoH.includes("distanciaSeloM") && corpoH.includes("custoJutsuDefendido"),
  "Dörai passa distanciaSeloM/custoJutsuDefendido (contrato R25)");
ok(!/game\.user\?\.targets/.test(corpoH),
  "sem alvo exibido/lido no Hiraishin");
ok(corpoH.includes('"recursos"') && corpoH.includes('"poderes"'),
  "re-renderiza recursos+poderes (saldo muda)");
// Custos da tabela LB p.246 no contexto (tele 2+extra; Dörai tabela).
ok(/pequeno: 1, medio: 3, grande: 5/.test(hud)
  && /enorme: 7, imenso: 9, colossal: 11/.test(hud),
  "tabela de tamanho LB p.246 na UI (igual ao plano)");
// Motivos visíveis (não só title/cor).
for (const trecho of ["hiraishinHud.gateMotivo",
  "hiraishinHud.anularMotivo", "hiraishinHud.semSaqueMotivo",
  "hiraishinHud.doraiMotivo"])
  ok(tplPoderes.includes(trecho), `motivo no template: ${trecho}`);
ok((tplPoderes.match(/class="hud-custo"/g) ?? []).length >= 10,
  "custo/motivo em texto visível (.hud-custo)");

// (2) Capacidade: nenhum site de prévia sem gate de Espírito.
for (const [nome, fonte] of [["hud", hud], ["ficha", ficha]]) {
  ok(!fonte.includes('capacidade: !!')
    || !/capacidade: !!\w+\??\.temTalentoId/.test(fonte),
    `${nome}: prévia Capacidade sem temTalentoId cru`);
  ok(fonte.includes("bonusCapacidadeTensai?.() > 0")
    || fonte.includes("bonusCapacidadeTensai() > 0"),
    `${nome}: prévia usa bonusCapacidadeTensai() > 0 (Esp 8/12)`);
}
ok((hud.match(/bonusCapacidadeTensai/g) ?? []).length >= 3,
  "HUD: 3 sites de prévia com gate (botão, caixa, concedido)");

// (3) Desorientar na grade do Magen da ficha.
ok(ficha.includes("desorientarAflicaoPodeFicha")
  || ficha.includes("desorientar:"),
  "ficha marca Desorientar/gate Nv9 no contexto");
ok(/desorientar.*g\.nivel >= 9|g\.nivel >= 9.*desorientar/s.test(ficha),
  "gate Nv9 pelo nível do grupo Magen");
ok(tplFichaPoderes.includes("data-desorientar-aflicao"),
  "checkbox Como Aflição na grade da ficha");
ok(tplFichaPoderes.includes("DesorientarAflicaoRequerNv9"),
  "motivo visível abaixo de Nv9 na ficha");
const iU = ficha.indexOf("#onUsarItem(");
const corpoU = ficha.slice(iU, ficha.indexOf("\n  }", iU));
ok(/comoAflicao = item\?\.system\?\.efeitoId === "desorientar"/
  .test(corpoU), "handler só p/ desorientar lê o checkbox");
ok(corpoU.includes("comoAflicao"), "handler passa comoAflicao ao item.usar");

// i18n: chaves novas pt+en, distintas, usadas, c/ página.
const NOVAS = ["HiraishinTitulo", "HiraishinCriarSelo",
  "HiraishinSuperficie", "HiraishinSuperficieOutra",
  "HiraishinSuperficieTarja", "HiraishinTeletransporte",
  "HiraishinTamanhoCarregado", "HiraishinSemCarregar",
  "HiraishinTamanhoCusto", "HiraishinAnularSelo",
  "HiraishinAnularMotivo", "HiraishinEspalharKunais",
  "HiraishinSeloFuga", "HiraishinGateMotivo",
  "HiraishinSemSaqueMotivo", "HiraishinDorai",
  "HiraishinDoraiDistancia", "HiraishinDoraiCustoJutsu",
  "HiraishinDoraiTamanho", "HiraishinDoraiSemTamanho",
  "HiraishinDoraiMotivo", "HiraishinDoraiNota"];
for (const nome of NOVAS) {
  const chave = `SHINOBI.Loc.${nome}`;
  ok(P[chave] && E[chave], `${chave} em pt e en`);
  ok(P[chave] !== E[chave], `${chave} traduzida (sem PT vazando)`);
  ok(hud.includes(chave) || tplPoderes.includes(chave),
    `${chave} usada (zero morta)`);
}
ok(/não consta/.test(P["SHINOBI.Loc.HiraishinEspalharKunais"])
  && /não consta/.test(P["SHINOBI.Loc.HiraishinSeloFuga"]),
  "kunais/selo de fuga: custo não consta nomeado");
ok(/200/.test(P["SHINOBI.Loc.HiraishinDoraiDistancia"])
  && /200/.test(E["SHINOBI.Loc.HiraishinDoraiDistancia"]),
  "distância Dörai ≥200 m nos dois idiomas");
for (const chave of ["SHINOBI.Loc.HiraishinCriarSelo",
  "SHINOBI.Loc.HiraishinAnularSelo"]) {
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[chave]), ph(E[chave]),
    `${chave}: placeholders idênticos pt/en`);
  n++;
}

// CSS camada R26.
ok(css.includes("Frente 3 R26"), "camada CSS R26 existe");
const camada = css.slice(css.indexOf("Frente 3 R26"));
for (const trecho of [".hiraishin-hud", "min-height:32px",
  "--sns-escala-fonte", ":focus-visible", "forced-colors",
  "prefers-reduced-motion"])
  ok(camada.includes(trecho), `camada R26: ${trecho}`);
ok(!camada.includes(".principal"), "camada R26 não toca Principal");

console.log(`frente3 R26: ${n} asserções verdes; i18n `
  + `${Object.keys(P).length}/${Object.keys(E).length}`);
