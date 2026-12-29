// Frente 3 R21 — UI/a11y/i18n (loop 2026-12-28 rodada 21).
// (1) Hibon: executor definirHibonBonus/hibonBonus existe e o
//     cartão manda "defina as bonificações na ficha", mas a ficha
//     não tinha controle nenhum — escolha 2-de-3 impossível pela
//     UI. Elemento do Hibon NÃO é guardado (sem executor): nenhum
//     seletor de elemento é inventado (gancho p/ Frente 1).
// (2) Jinchuuriki/Bijuu no HUD: custo (e modo exigido, nas
//     técnicas) só em data-* — invisível e fora do aria-label.
//     Seletor chakra×Vitalidade NÃO entra: executor das técnicas
//     ainda não aceita pagarVitalidade (gancho p/ Frente 1).
// (3) CSS da superfície nova: alvo 32px, escala 112/125%, foco,
//     forced-colors, reduced-motion; i18n paridade, pt≠en.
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
const tplBijuu = ler("./templates/hud/bijuu.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Hibon bonificações na ficha, atrás do executor existente.
ok(ficha.includes("hibonBonusFicha"),
  "contexto da ficha carrega hibonBonusFicha");
ok(ficha.includes("definirHibonBonus: ShinobiSheet.#onDefinirHibonBonus"),
  "ação definirHibonBonus registrada na ficha");
ok(ficha.includes("this.actor.definirHibonBonus("),
  "handler chama o executor existente (sem débito novo)");
ok(ficha.includes("definirHibonElemento"),
  "R22: seletor de elemento entrou (executor R21 guarda)");
const blocoHibon = tplFicha.slice(tplFicha.indexOf("hibonBonusFicha"));
ok(blocoHibon.includes('data-action="definirHibonBonus"')
  && blocoHibon.includes("data-escolhas="),
  "botões de combinação 2-de-3 no template da ficha");
ok(blocoHibon.includes("aria-pressed") && blocoHibon.includes("hibon-bonus-ficha"),
  "estado escolhido legível (aria-pressed), não só cor");
ok(blocoHibon.includes("SHINOBI.Loc.HibonBonusFixa"),
  "nota de escolha fixa visível (não só title)");

// (2) Custo/modo visíveis Jinchuuriki + Bijuu.
ok(hud.includes("custoTextoJin") || hud.includes("modosTexto"),
  "contexto HUD prepara custo/modo legíveis do Jinchuuriki");
const linhaTec = tplJin.split("\n").find((l) => l.includes('data-action="{{t.id}}"')) ?? "";
ok(linhaTec.includes("{{t.custoTexto}}") && linhaTec.includes("{{t.modosTexto}}"),
  "botão de técnica mostra custo e modo exigido no texto");
ok(linhaTec.includes("aria-label=\"{{t.nome}} — {{t.custoTexto}}"),
  "aria-label da técnica inclui custo/modo");
const linhaEf = tplJin.split("\n").find((l) => l.includes('data-action="{{e.id}}"')) ?? "";
ok(linhaEf.includes("{{e.custoTexto}}"),
  "botão de efeito exclusivo mostra custo no texto");
const linhaBijuu = tplBijuu.split("\n").find((l) => l.includes('data-action="{{e.id}}"')) ?? "";
ok(linhaBijuu.includes("{{e.custoTexto}}")
  && linhaBijuu.includes("aria-label=\"{{e.nome}} — {{e.custoTexto}}"),
  "botão Bijuu mostra custo no texto e no aria-label");
ok(tplJin.includes("data-pagar-vitalidade-jin"),
  "R22: seletor chakra×Vitalidade entrou (executor R21 aceita)");

// (3) i18n novas usadas e pt≠en; CSS camada R21.
const novas = Object.keys(P).filter((k) => k.includes("HibonBonus")
  || k.includes("JinModo") || k.includes("JinCusto"));
ok(novas.length >= 8, `chaves novas Hibon/Jin (${novas.length})`);
for (const k of novas) {
  ok(P[k] !== E[k], `${k} pt≠en (sem PT vazando em en)`);
  const curto = k.replace("SHINOBI.", "");
  ok(ficha.includes(k) || hud.includes(k) || tplFicha.includes(k)
    || tplJin.includes(k) || ficha.includes(curto) || hud.includes(curto),
    `${k} usada (zero chave morta nova)`);
}
const camada = css.slice(css.indexOf("Frente 3 R21"));
ok(camada.includes(".hibon-bonus-ficha") && camada.includes("min-height:32px"),
  "CSS R21 alvo 32px fora da Principal");
ok(camada.includes("--sns-escala-fonte"), "CSS R21 escala 112/125%");
ok(camada.includes("forced-colors:active") && camada.includes("CanvasText"),
  "CSS R21 forced-colors");
ok(camada.includes("prefers-reduced-motion:reduce"),
  "CSS R21 reduced-motion");
ok(camada.includes(":focus-visible"), "CSS R21 foco visível");
ok(!camada.includes(".principal"), "CSS R21 não toca a Principal");

console.log(`test-frente3-r21: ${n} asserções verdes`);
