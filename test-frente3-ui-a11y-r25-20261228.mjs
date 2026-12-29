// Frente 3 R25 — UI/a11y/i18n (loop 2026-12-28 rodada 25).
// (1) Seletor chakra×Vitalidade nos 9 exclusivos Bijuu que a
//     R24 fez debitar nível usado (executor aceita
//     opts.pagarVitalidade): contexto chama vitalidadeJin p/
//     eles e cada handler lê o checkbox do tile. Controle
//     Total veda c/ motivo visível e Frenesi metade já vêm do
//     helper/template R22/R23 — reusar, não duplicar.
// (2) "Como Aflição" no Desorientar (LB p.237): checkbox na
//     linha do item, habilitado só Nv9+, motivo visível abaixo
//     disso, opts.comoAflicao só p/ desorientar marcado;
//     executor saneia pelo nível usado (não cunha <Nv9).
// (3) Labels de opção da linha do jutsu (Meteoros/Ninpou/
//     Correnteza/Desorientar) com classe na camada CSS R25
//     (alvo 32px, escala 112/125%, foco, forced-colors,
//     reduced-motion); i18n paridade, zero chave morta nova.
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
const tplJin = ler("./templates/hud/jinchuuriki.hbs");
const tplPoderes = ler("./templates/hud/poderes.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Contexto: os 9 nível-usado entram no seletor.
ok(/exclusivo = e\.id === "tornadoPolvo"[\s\S]{0,200}CUSTO_NIVEL_USADO_JIN\.has\(e\.id\)/
  .test(hud), "contexto: 9 nível-usado recebem vitalidadeJin");
ok(hud.includes("...(exclusivo ? vitalidadeJin(custoBase)"),
  "helper único vitalidadeJin reusado (sem duplicar regra)");
// Template efeitos já renderiza checkbox/motivo/Frenesi.
for (const trecho of ["data-pagar-vitalidade-jin",
  "JinVitalidadeVedadaControleTotal", "JinCuraFrenesiMetade",
  "e.vitalidadeTexto"])
  ok(tplJin.includes(trecho), `template Jin: ${trecho}`);
// Handlers dos 9 leem checkbox e passam opts.pagarVitalidade.
const NOVE = [["PoDePrata", "rollPoDePrata"],
  ["RedeDeFios", "rollRedeDeFios"],
  ["CasuloFios", "rollCasuloFios"],
  ["CorrosaoLesma", "rollCorrosaoLesma"],
  ["SelamentoPolvo", "rollSelamentoPolvo"],
  ["ArmaduraAreia", "rollArmaduraAreia"],
  ["TerceiroOlho", "rollTerceiroOlho"],
  ["PrisaoAreia", "rollPrisaoAreia"],
  ["Piramide", "rollPiramide"]];
for (const [nome, roll] of NOVE) {
  const i = hud.indexOf(`#on${nome}(`);
  ok(i >= 0, `handler #on${nome} existe`);
  const corpo = hud.slice(i, hud.indexOf("\n  }", i));
  ok(corpo.includes("[data-pagar-vitalidade-jin]")
    && corpo.includes(`${roll}({ pagarVitalidade })`),
    `#on${nome} lê checkbox e passa pagarVitalidade`);
  ok(corpo.includes('"recursos"'),
    `#on${nome} re-renderiza recursos (saldo muda)`);
}

// (2) Desorientar como Aflição (LB p.237).
ok(hud.includes('desorientar: (i.system?.efeitoId ?? "") === "desorientar"'),
  "contexto marca item Desorientar");
ok(/desorientarAflicaoPode:.*nivelItem >= 9/.test(hud),
  "gate Nv9+ no contexto (nível comprado)");
ok(tplPoderes.includes("data-desorientar-aflicao"),
  "checkbox Como Aflição na linha do item");
ok(tplPoderes.includes("jutsu.desorientarAflicaoPode"),
  "checkbox desabilitado abaixo de Nv9");
ok(tplPoderes.includes("DesorientarAflicaoRequerNv9"),
  "motivo visível abaixo de Nv9 (não só title/cor)");
ok(/comoAflicao = efeitoId === "desorientar"[\s\S]{0,160}data-desorientar-aflicao/
  .test(hud), "handler lê checkbox só p/ desorientar");
ok(/item\.usar\(\{[^}]*comoAflicao/.test(hud),
  "opts.comoAflicao chega ao executor (item.usar)");

// i18n: chaves novas pt+en, distintas, usadas, c/ página.
for (const chave of ["SHINOBI.Loc.DesorientarAflicao",
  "SHINOBI.Loc.DesorientarAflicaoRequerNv9"]) {
  ok(P[chave] && E[chave], `${chave} em pt e en`);
  ok(P[chave] !== E[chave], `${chave} traduzida (sem PT vazando)`);
  ok(P[chave].includes("p.237") && E[chave].includes("p.237"),
    `${chave} cita LB p.237 nos dois idiomas`);
  ok(tplPoderes.includes(chave.split(".").slice(1).join(".")),
    `${chave} usada no template (zero morta)`);
}
ok(/2 turnos/.test(P["SHINOBI.Loc.DesorientarAflicao"])
  && /Notar/.test(P["SHINOBI.Loc.DesorientarAflicao"])
  && /Kai/.test(P["SHINOBI.Loc.DesorientarAflicao"]),
  "rótulo diz 2 turnos/sem Notar/Kai");

// (3) CSS camada R25 + labels vizinhos com classe.
ok(css.includes("Frente 3 R25"), "camada CSS R25 existe");
const camada = css.slice(css.indexOf("Frente 3 R25"));
for (const trecho of ["min-height:32px", "--sns-escala-fonte",
  ":focus-visible", "forced-colors", "prefers-reduced-motion"])
  ok(camada.includes(trecho), `camada R25: ${trecho}`);
ok(!camada.includes(".principal"), "camada R25 não toca Principal");
for (const attr of ["data-meteoros-mirado", "data-ninpou-opcao",
  "data-correnteza-colisao", "data-desorientar-aflicao"])
  ok(new RegExp(`class="jutsu-opcao-hud"><input[^>]*${attr}`)
    .test(tplPoderes), `label com classe: ${attr}`);

console.log(`frente3 R25: ${n} asserções verdes; i18n `
  + `${Object.keys(P).length}/${Object.keys(E).length}`);
