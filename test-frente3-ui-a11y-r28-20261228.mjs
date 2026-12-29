// Frente 3 R28 — UI/a11y/i18n (loop 2026-12-28 rodada 28).
// (1) Rodada surpresa (LB pp.252/254): botão só-do-mestre na
//     parte "nevoa" do HUD (superfície do mestre já existente)
//     abre diálogo p/ declarar quem está ciente (checkbox por
//     combatente, nome escapado, ordem alfabética — sem
//     iniciativa/alvo no HUD) e delega ao executor existente
//     ShinobiActor.aplicarRodadaSurpresaLB(cientes). Indisponível
//     = disabled focável (disabled+data-motivo) com motivo
//     visível (sem combate / já começou / já aplicada / poucos
//     combatentes); executor segue a autoridade (só-mestre,
//     só início, trava+flag).
// (2) Varredura vizinha na névoa: estado atual do nível também
//     programático (aria-pressed), sem title redundante no nome.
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
const fluxo = ler("./module/hud/fluxo-uso.mjs");
const tpl = ler("./templates/hud/nevoa.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Contexto só-do-mestre + motivo espelhando os gates.
ok(hud.includes("context.rodadaSurpresaHud"), "contexto rodadaSurpresaHud existe");
const iCtx = hud.indexOf("context.rodadaSurpresaHud");
const ctx = hud.slice(Math.max(0, iCtx - 400), iCtx + 400);
ok(/querParte\("nevoa"\)/.test(ctx) && /isGM/.test(ctx),
  "contexto só na parte nevoa e só p/ mestre (jogador não vê)");
ok(hud.includes("_rodadaSurpresaHud()"), "helper de motivo da surpresa existe");
const iHlp = hud.indexOf("_rodadaSurpresaHud() {");
const corpoHlp = hud.slice(iHlp, hud.indexOf("\n  }", iHlp));
for (const chave of ["RodadaSurpresaSemCombate", "RodadaSurpresaJaComecou",
  "RodadaSurpresaJaAplicada", "RodadaSurpresaPoucosCombatentes"])
  ok(corpoHlp.includes(chave), `motivo visível: ${chave}`);
ok(/round <= 1|round > 1/.test(corpoHlp), "motivo espelha só-início (round<=1)");
ok(/rodadaSurpresa/.test(corpoHlp) && /getFlag|flags/.test(corpoHlp),
  "motivo lê a flag já-aplicada do executor");
ok(!/targets|initiative/.test(corpoHlp), "motivo sem alvo/iniciativa lidos");

// Template: seção do mestre, botão completo, motivo em texto.
ok(tpl.includes('data-action="rodadaSurpresa"'), "botão rodada surpresa no template");
ok(tpl.includes("{{#if rodadaSurpresaHud}}"), "seção só com contexto do mestre");
const iBtn = tpl.indexOf('data-action="rodadaSurpresa"');
const linhaBtn = tpl.slice(Math.max(0, iBtn - 700), iBtn + 700);
ok(linhaBtn.includes("SHINOBI.Loc.RodadaSurpresaBotao"), "rótulo i18n no botão");
ok(/aria-label="\{\{localize "SHINOBI\.Loc\.RodadaSurpresaAria"\}\}/.test(linhaBtn),
  "aria-label completo da surpresa");
ok(linhaBtn.includes("rodadaSurpresaHud.motivo")
  && linhaBtn.includes("disabled") && linhaBtn.includes("data-motivo"),
  "indisponível: disabled+data-motivo (focável) com motivo");
ok(tpl.includes("{{#if rodadaSurpresaHud.motivo}}<span class=\"hud-custo\">{{rodadaSurpresaHud.motivo}}</span>"),
  "motivo visível em texto (não só title/cor)");
ok(tpl.includes("SHINOBI.Loc.RodadaSurpresaTitulo"), "título da seção do mestre");

// Handler: diálogo de cientes delegando ao executor existente.
ok(hud.includes("rodadaSurpresa: CombatHud.#onRodadaSurpresa"),
  "ação rodadaSurpresa registrada");
const iH = hud.indexOf("#onRodadaSurpresa(");
ok(iH >= 0, "#onRodadaSurpresa existe");
const corpoH = hud.slice(iH, hud.indexOf("\n  }", iH));
ok(/isGM/.test(corpoH), "handler revalida só-mestre");
ok(corpoH.includes("ShinobiActor.aplicarRodadaSurpresaLB("),
  "delega ao executor existente (sem 2º caminho)");
ok(corpoH.includes("DialogV2.input"), "diálogo p/ declarar cientes");
ok(/type="checkbox"/.test(corpoH) && /aria-label=/.test(corpoH),
  "checkbox por combatente com aria-label");
ok(corpoH.includes("escaparHtml("), "nome do combatente escapado no diálogo");
ok(/localeCompare/.test(corpoH), "lista alfabética (sem ordem de iniciativa)");
ok(!/game\.user\?\.targets|\.initiative/.test(corpoH),
  "diálogo sem alvo/iniciativa lidos ou exibidos");
ok(corpoH.includes("RodadaSurpresaNota")
  && corpoH.includes("RodadaSurpresaCienteAria")
  && corpoH.includes("RodadaSurpresaAplicar"),
  "textos i18n do diálogo (nota, ciente, aplicar)");
ok(corpoH.includes("RodadaSurpresaSemSurpresa"),
  "todos/ninguém cientes avisa sem surpresa (LB p.254)");
ok(/render\(\{ parts: \["nevoa"\] \}\)/.test(corpoH),
  "pós-aplicar re-renderiza a parte do mestre (motivo atualiza)");
ok(fluxo.includes('"rodadaSurpresa"'), "fluxo-uso classifica rodadaSurpresa");
ok(fluxo.includes('"hud-mestre-surpresa": "nevoa"'),
  "seção surpresa mapeada p/ parte nevoa");

// (2) Névoa vizinha: aria-pressed do nível atual, sem title duplo.
for (const nivel of [2, 5, 0])
  ok(tpl.includes(`aria-pressed="{{eq r.nivel ${nivel}}}"`),
    `aria-pressed do nível atual: ${nivel}`);
ok(!tpl.includes('title="{{r.nome}}"'), "sem title redundante no nome da região");

// i18n: chaves novas pt+en, placeholders idênticos, usadas.
const novas = [
  "SHINOBI.Loc.RodadaSurpresaTitulo",
  "SHINOBI.Loc.RodadaSurpresaBotao",
  "SHINOBI.Loc.RodadaSurpresaAria",
  "SHINOBI.Loc.RodadaSurpresaNota",
  "SHINOBI.Loc.RodadaSurpresaCienteAria",
  "SHINOBI.Loc.RodadaSurpresaAplicar",
  "SHINOBI.Loc.RodadaSurpresaSemCombate",
  "SHINOBI.Loc.RodadaSurpresaJaComecou",
  "SHINOBI.Loc.RodadaSurpresaJaAplicada",
  "SHINOBI.Loc.RodadaSurpresaPoucosCombatentes",
  "SHINOBI.Loc.RodadaSurpresaSemSurpresa"];
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
for (const chave of novas) {
  ok(chave in P && chave in E, `chave pt+en: ${chave}`);
  ok(P[chave] !== E[chave], `pt≠en (sem PT vazando): ${chave}`);
  ok(ph(P[chave]) === ph(E[chave]), `placeholders idênticos: ${chave}`);
  ok(hud.includes(chave) || tpl.includes(chave),
    `chave usada (zero morta): ${chave}`);
}
ok(/252\/254|pp\.252/.test(P["SHINOBI.Loc.RodadaSurpresaBotao"] ?? ""),
  "botão cita LB pp.252/254");
ok(/padrão OU movimento/.test(P["SHINOBI.Loc.RodadaSurpresaNota"] ?? "")
  && /desprevenido/i.test(P["SHINOBI.Loc.RodadaSurpresaNota"] ?? ""),
  "nota nomeia padrão OU movimento e desprevenido");

// CSS camada R28: alvo 32px, escala, foco, forced/reduced.
const iCss = css.indexOf("Frente 3 R28");
ok(iCss >= 0, "camada CSS R28 existe");
const cssR28 = css.slice(iCss);
ok(cssR28.includes("min-height:32px"), "R28 alvo 32px");
ok(cssR28.includes("--sns-escala-fonte"), "R28 escala 112/125%");
ok(cssR28.includes(":focus-visible"), "R28 foco visível");
ok(cssR28.includes("forced-colors"), "R28 forced-colors");
ok(cssR28.includes("prefers-reduced-motion"), "R28 reduced-motion");
ok(cssR28.includes("hud-mestre-surpresa"), "R28 cobre a seção do mestre");
ok(cssR28.includes("surpresa-opcao"), "R28 cobre checkbox do diálogo");

console.log(`frente3-ui-a11y-r28: ${n} asserções verdes`);
