// Frente 3 R29 — UI/a11y/i18n (loop 2026-12-28 rodada 29).
// Auditoria da superfície R28 (rodada surpresa LB pp.252/254) e
// declarações vizinhas (Correnteza, Nara, Simular, Hiraishin):
// (1) diálogo da surpresa sem grupo programático: checkboxes de
//     ciente soltos, nota sem associação — leitor de tela ouve só
//     "{nome} ciente" sem o contexto/consequência do grupo;
// (2) retorno de foco pós-diálogo (surpresa e Simular): handler
//     ignorava o gatilho; fechado o diálogo, se o foco cai p/ o
//     body o render captura nada e o teclado perde o lugar;
// (3) Correnteza (HUD+ficha): checkbox só com "Colisão com a
//     correnteza", sem nome do jutsu nem consequência (+1
//     concussão; Nv8 atordoa se falhar no Vigor; sem declarar,
//     nenhum dos dois) — padrão Nara/Desorientar já nomeia tudo;
//     na ficha o label nem tinha a classe de alvo/escala;
// (4) Simular: dica só em title no botão; Sob pressão/Falhar de
//     propósito sem aria completo (capanga/tempo já tinham, R27).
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
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
for (const chave of Object.keys(P))
  assert.equal(ph(P[chave]), ph(E[chave]),
    `placeholders idênticos: ${chave}`);
const hud = ler("./module/hud/combat-hud.mjs");
const tplPoderes = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const tplRolagens = ler("./templates/hud/rolagens.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const corpoDe = (src, marca) => {
  const i = src.indexOf(marca);
  assert.ok(i >= 0, `existe: ${marca}`);
  return src.slice(i, src.indexOf("\n  }", i));
};

// (1)+(2) Surpresa: grupo fieldset/legend + nota associada +
// retorno de foco ao gatilho, delegando ao executor existente.
const surpresa = corpoDe(hud, "#onRodadaSurpresa(");
ok(/#onRodadaSurpresa\(event, target\)/.test(hud),
  "handler da surpresa recebe o gatilho (foco)");
ok(surpresa.includes("<fieldset") && surpresa.includes("<legend"),
  "cientes agrupados em fieldset/legend");
ok(/aria-describedby="sns-surpresa-nota"/.test(surpresa)
  && /id="sns-surpresa-nota"/.test(surpresa),
  "nota associada ao grupo (aria-describedby)");
ok(surpresa.includes("RodadaSurpresaTitulo")
  && surpresa.includes("RodadaSurpresaNota"),
  "legenda e nota i18n existentes reusadas (sem chave nova)");
ok(surpresa.includes("_devolverFocoDialogoHud"),
  "surpresa devolve o foco ao fechar o diálogo");
ok(surpresa.includes("ShinobiActor.aplicarRodadaSurpresaLB("),
  "segue delegando ao executor existente (sem 2º caminho)");
ok(!/game\.user\?\.targets|\.initiative/.test(surpresa),
  "diálogo sem alvo/iniciativa lidos ou exibidos");
ok(/await this\.render\(\{ parts: \["nevoa"\] \}\)/.test(surpresa),
  "render aguardado antes de devolver o foco (nó novo)");

// Helper de retorno de foco: só quando o foco se perdeu (body/
// desconectado), nunca rouba de outro controle conectado.
// R32: helper único mudou p/ janela.mjs (HUD delega).
const janelaSrc = ler("./module/janela.mjs");
const helper = janelaSrc.slice(janelaSrc.indexOf(
  "export function devolverFocoDialogo"), janelaSrc.indexOf(
  "export function devolverFocoDialogo") + 900);
ok(/devolverFocoDialogo\(this\.element/.test(hud),
  "HUD delega ao helper único");
ok(/activeElement/.test(helper) && /isConnected/.test(helper),
  "helper confere foco atual antes de focar");
ok(/button\[data-action=/.test(helper) && /\.focus/.test(helper),
  "helper refoca o botão gatilho equivalente");
ok(/\[hidden\]/.test(helper), "helper não foca botão oculto");

// (2)+(4) Simular: gatilho, retorno de foco, aria completos.
const simular = corpoDe(hud, "#onSimularDados(");
ok(/#onSimularDados\(event, target\)/.test(hud),
  "handler do Simular recebe o gatilho (foco)");
ok(simular.includes("_devolverFocoDialogoHud"),
  "Simular devolve o foco ao fechar o diálogo");
ok(simular.includes("SimularSobPressaoAria")
  && simular.includes("SimularFalharPenalidadeAria"),
  "Sob pressão/Falhar com aria completo no diálogo");
ok(simular.includes('class="simular-opcao"'),
  "labels do Simular na classe de alvo/escala existente");
const iBtnSim = tplRolagens.indexOf('data-action="simularDados"');
ok(iBtnSim >= 0, "botão Simular dados no template");
const btnSim = tplRolagens.slice(iBtnSim, tplRolagens.indexOf("</button>", iBtnSim));
ok(btnSim.includes("SHINOBI.Hud.SimularDadosDica")
  && /aria-label=/.test(btnSim),
  "dica do Simular no nome acessível (não só title)");
ok(!btnSim.includes("title="), "sem title-only no botão Simular");

// (3) Correnteza HUD+ficha: nome do jutsu + consequência no
// rótulo visível e no aria-label; ficha com classe de alvo.
for (const [nome, tpl] of [["HUD", tplPoderes], ["ficha", tplFicha]]) {
  const i = tpl.indexOf("data-correnteza-colisao");
  ok(i >= 0, `checkbox Correnteza na ${nome}`);
  const linha = tpl.slice(Math.max(0, i - 300), i + 300);
  ok(/aria-label="\{\{jutsu\.name\}\}: \{\{localize "SHINOBI\.CorrentezaColisao"\}\}"/.test(linha),
    `Correnteza ${nome}: aria-label com nome do jutsu`);
}
ok(tplFicha.includes('class="jutsu-opcao-ficha"><input type="checkbox" data-correnteza-colisao'),
  "Correnteza na ficha com classe de alvo/escala/foco (R26)");
ok(tplFicha.includes('class="jutsu-opcao-ficha"><input type="checkbox" data-meteoros-mirado'),
  "Meteoros vizinho na ficha com a mesma classe");
for (const [lang, dict] of [["pt", P], ["en", E]]) {
  const texto = dict["SHINOBI.CorrentezaColisao"] ?? "";
  ok(/\+1/.test(texto) && /8/.test(texto),
    `Correnteza ${lang}: consequência (+1 e Nv8) no rótulo`);
}
ok(P["SHINOBI.CorrentezaColisao"] !== E["SHINOBI.CorrentezaColisao"],
  "Correnteza pt≠en (sem PT vazando)");

// i18n novas (+2): pt+en, pt≠en, placeholders idênticos, usadas.
for (const chave of ["SHINOBI.Loc.SimularSobPressaoAria",
  "SHINOBI.Loc.SimularFalharPenalidadeAria"]) {
  ok(chave in P && chave in E, `chave pt+en: ${chave}`);
  ok(P[chave] !== E[chave], `pt≠en: ${chave}`);
  ok(ph(P[chave]) === ph(E[chave]), `placeholders idênticos: ${chave}`);
  ok(hud.includes(chave.replace("SHINOBI.", "")),
    `chave usada (sem chave morta): ${chave}`);
}

// Vizinhos conferidos e intocados no comportamento: Nara com
// aria completo nas duas superfícies; Hiraishin com motivo
// visível + aria; névoa/surpresa da R28 seguem.
for (const tpl of [tplPoderes, tplFicha])
  for (const aria of ["NaraSilenciosaAria", "NaraLentaAria", "NaraIntencaoAria"])
    ok(tpl.includes(aria), `Nara aria completo: ${aria}`);
ok(tplPoderes.includes("hiraishinHud.gateMotivo")
  && tplPoderes.includes("data-motivo"),
  "Hiraishin: motivo visível/focável segue");
ok(css.includes("Frente 3 R29"), "camada CSS R29 presente");
const iCss = css.indexOf("Frente 3 R29");
const camada = css.slice(iCss);
ok(camada.includes(".surpresa-grupo"), "CSS do grupo da surpresa");
ok(/--sns-escala-fonte/.test(camada), "escala 112/125% na camada R29");
ok(/forced-colors/.test(camada), "forced-colors na camada R29");
ok(/prefers-reduced-motion/.test(camada), "reduced-motion na camada R29");
ok(!/20\.6|20,6/.test(camada), "Principal ~20,6px intocada na camada R29");

console.log(`Frente 3 R29: ${n} asserções verdes; i18n ${Object.keys(P).length}/${Object.keys(E).length} pt=en`);
