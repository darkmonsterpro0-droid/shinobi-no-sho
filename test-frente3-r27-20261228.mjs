// Frente 3 R27 — UI/a11y/i18n (loop 2026-12-28 rodada 27).
// (1) Simular (LB p.251): diálogo pergunta contraCapanga
//     (1 dado em combate, acerto 8+precisão, grau de dano
//     ainda rola 2d8) e tempoAVontade (2 dados) em checkbox
//     com rótulo completo + aria-label, booleanos de verdade
//     ao simularTeste (executor R26 já consome); sem marcar
//     capanga = false (atual), tempo só veda o modo dois.
// (2) Ni no Dan (LB pp.246–247) no bloco Hiraishin do HUD
//     Poder: só p/ quem possui Deus do Trovão (mesma fonte
//     R26 temHiraishin), forma kunai/marcado/reaparecer,
//     botão diz "custo não consta — mesa confere" em texto
//     e aria-label sem número cunhado, gate do executor
//     (Int 16 + Saque Rápido + Ponto Cego) desabilitado
//     focável (disabled+data-motivo) com motivo visível,
//     nenhum alvo lido/exibido.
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
const tpl = ler("./templates/hud/poderes.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Simular: checkboxes + booleanos ao executor.
const iS = hud.indexOf("#onSimularDados(");
ok(iS >= 0, "#onSimularDados existe");
const corpoS = hud.slice(iS, hud.indexOf("\n  }", iS));
for (const campo of ["contraCapanga", "tempoAVontade"]) {
  ok(corpoS.includes(`name="${campo}"`),
    `checkbox no diálogo Simular: ${campo}`);
  ok(new RegExp(`${campo}: resultado\\.${campo} === true \\|\\| resultado\\.${campo} === "on"`)
    .test(corpoS), `booleano de verdade ao simularTeste: ${campo}`);
}
ok(corpoS.includes("simularTeste({"), "handler chama simularTeste");
ok((corpoS.match(/type="checkbox"[^>]*aria-label=/g) ?? []).length >= 2,
  "checkboxes novos com aria-label (padrão Correnteza/Nara)");
ok(corpoS.includes("SHINOBI.Loc.SimularContraCapanga")
  && corpoS.includes("SHINOBI.Loc.SimularTempoAVontade"),
  "rótulos i18n do Simular no diálogo");
ok(!/game\.user\?\.targets/.test(corpoS), "Simular sem alvo lido");

// (2) Ni no Dan: contexto (mesma posse/gates do executor).
ok(hud.includes("niNoDanMotivo"), "contexto niNoDanMotivo existe");
const iH = hud.indexOf("context.hiraishinHud = {");
ok(iH >= 0, "contexto hiraishinHud existe");
const ctxH = hud.slice(Math.max(0, iH - 2500), iH + 2500);
ok(/temHiraishin\?\.\(\)/.test(ctxH), "posse via temHiraishin (fonte R26)");
ok(/pontoCego/.test(ctxH) && /temAptidao\?\.\("pontoCego"\)|temTalentoId\?\.\("pontoCego"\)/.test(ctxH),
  "Ponto Cego da mesma fonte do executor");
ok(/intAtual >= 16/.test(ctxH) && /saque/.test(ctxH),
  "gate Ni: Int 16 + Saque Rápido (LB pp.246–247)");
// Template: dentro do bloco temDeus, forma + botão honesto.
ok(tpl.includes('data-operacao="niNoDan"'), "botão Ni no Dan no template");
ok(tpl.includes("data-hiraishin-ni-forma"), "seletor de forma do Ni no Dan");
for (const forma of ["kunai", "marcado", "reaparecer"])
  ok(tpl.includes(`value="${forma}"`), `forma do Ni no Dan: ${forma}`);
const iNi = tpl.indexOf('data-operacao="niNoDan"');
const linhaNi = tpl.slice(Math.max(0, iNi - 600), iNi + 600);
ok(linhaNi.includes("HiraishinNiNoDan"), "rótulo i18n Ni no Dan no botão");
ok(/aria-label="\{\{localize "SHINOBI\.Loc\.HiraishinNiNoDan"\}\}/.test(linhaNi),
  "custo não consta também no aria-label");
ok(linhaNi.includes("hiraishinHud.niNoDanMotivo")
  && linhaNi.includes("disabled") && linhaNi.includes("data-motivo"),
  "fechado: disabled+data-motivo (focável) com motivo");
ok(tpl.includes("{{#if hiraishinHud.niNoDanMotivo}}<span class=\"hud-custo\">{{hiraishinHud.niNoDanMotivo}}</span>"),
  "motivo do Ni visível em texto (não só title/cor)");
// Ni só p/ quem possui: botão entre o {{#if temDeus}} do Dörai
// e o fechamento do bloco (não no ramo só-Fuuinjutsu).
const iDorai = tpl.indexOf("HiraishinDoraiDistancia");
ok(iNi > iDorai, "Ni no Dan dentro do ramo temDeus (após Dörai)");
// Handler delega ao executor existente, forma saneada.
const iHH = hud.indexOf("#onHiraishin(");
const corpoH = hud.slice(iHH, hud.indexOf("\n  }", iHH));
ok(corpoH.includes("rollHiraishinNiNoDan("),
  "handler chama rollHiraishinNiNoDan (executor, sem 2º caminho)");
ok(corpoH.includes("data-hiraishin-ni-forma"),
  "handler lê a forma escolhida");
ok(/"kunai", "marcado", "reaparecer"/.test(corpoH),
  "forma saneada por lista fechada do executor");
ok(!/game\.user\?\.targets/.test(corpoH), "Ni/Hiraishin sem alvo lido");

// i18n: chaves novas pt+en, placeholders idênticos, usadas.
const novas = [
  "SHINOBI.Loc.SimularContraCapanga",
  "SHINOBI.Loc.SimularContraCapangaAria",
  "SHINOBI.Loc.SimularTempoAVontade",
  "SHINOBI.Loc.SimularTempoAVontadeAria",
  "SHINOBI.Loc.HiraishinNiNoDan",
  "SHINOBI.Loc.HiraishinNiNoDanForma",
  "SHINOBI.Loc.HiraishinNiFormaKunai",
  "SHINOBI.Loc.HiraishinNiFormaMarcado",
  "SHINOBI.Loc.HiraishinNiFormaReaparecer",
  "SHINOBI.Loc.HiraishinNiNoDanMotivo"];
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
for (const chave of novas) {
  ok(chave in P && chave in E, `chave pt+en: ${chave}`);
  ok(P[chave] !== E[chave], `pt≠en (sem PT vazando): ${chave}`);
  ok(ph(P[chave]) === ph(E[chave]), `placeholders idênticos: ${chave}`);
  ok(hud.includes(chave) || tpl.includes(chave),
    `chave usada (zero morta): ${chave}`);
}
ok(/custo não consta — mesa confere/.test(P["SHINOBI.Loc.HiraishinNiNoDan"] ?? ""),
  "botão Ni diz custo não consta — mesa confere (pt)");
ok(!/\d+\s*de chakra/.test(P["SHINOBI.Loc.HiraishinNiNoDan"] ?? ""),
  "sem número de custo cunhado no Ni");
ok(/2d8/.test(P["SHINOBI.Loc.SimularContraCapanga"] ?? "")
  && /8\+precisão/.test(P["SHINOBI.Loc.SimularContraCapanga"] ?? ""),
  "capanga nomeia acerto 8+precisão e grau 2d8 (LB p.251)");

// CSS camada R27: alvo 32px, escala, foco, forced/reduced.
const iCss = css.indexOf("Frente 3 R27");
ok(iCss >= 0, "camada CSS R27 existe");
const cssR27 = css.slice(iCss);
ok(cssR27.includes("min-height:32px"), "R27 alvo 32px");
ok(cssR27.includes("--sns-escala-fonte"), "R27 escala 112/125%");
ok(cssR27.includes(":focus-visible"), "R27 foco visível");
ok(cssR27.includes("forced-colors"), "R27 forced-colors");
ok(cssR27.includes("prefers-reduced-motion"), "R27 reduced-motion");

console.log(`frente3-r27: ${n} asserções verdes`);
