// Frente 3 R30 — UI/a11y/i18n (loop 2026-12-28 rodada 30).
// Ganchos R29: (a) montaria (LB pp.269–270, executor
// resolverMontariaLB sem superfície) e declaração do parceiro
// (LB p.269, divisor declarado; dano NÃO dividido —
// arredondamento não consta, UI declara honesto);
// (b) retorno de foco nos demais diálogos do HUD (helper R29
// só cobria surpresa/Simular); (c) auditoria vizinha: dica só
// em title (Dano de Queda/Medicina/Pílulas), PT em en, estado
// só por cor, alvo <24px fora da Principal, fonte sem escala,
// forced-colors/reduced-motion nas superfícies novas.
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
const tplManobras = ler("./templates/hud/manobras.hbs");
const tplEquip = ler("./templates/hud/equipamentos.hbs");
const tplFichaKuchiyose = ler("./templates/actor/kuchiyose.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const corpoDe = (src, marca) => {
  const i = src.indexOf(marca);
  assert.ok(i >= 0, `existe: ${marca}`);
  return src.slice(i, src.indexOf("\n  }", i));
};

// (a) Montaria: ação registrada, botão com nome completo,
// contexto com gate Lidar, diálogo delegando ao executor.
ok(/montariaLB: CombatHud\.#onMontariaLB/.test(hud),
  "ação montariaLB registrada");
ok(/comandarParceiroLB: CombatHud\.#onComandarParceiroLB/.test(hud),
  "ação comandarParceiroLB registrada");
ok(/data-action="montariaLB"/.test(tplManobras)
  && /MontariaAria/.test(tplManobras),
  "botão montaria com aria completo nas Manobras");
ok(/data-action="comandarParceiroLB"/.test(tplManobras)
  && /ParceiroAria/.test(tplManobras),
  "botão parceiro com aria completo nas Manobras");
ok(/montariaParceiroHud/.test(hud) && /lidarAnimais/.test(hud),
  "contexto monta gate Lidar da montaria");
ok(/temParceiro/.test(hud) && /temKuchiyose/.test(hud),
  "parceiro só p/ quem possui (kuchiyose/kugutsu/declarou)");
const montaria = corpoDe(hud, "#onMontariaLB(");
ok(montaria.includes("resolverMontariaLB"),
  "diálogo delega ao executor resolverMontariaLB");
ok(montaria.includes("<fieldset") && montaria.includes("<legend"),
  "tipo da montaria agrupado fieldset/legend");
ok(/disabled/.test(montaria) && /MontariaComumMotivo/.test(montaria),
  "comum sem Lidar 2: desabilitada com motivo visível");
ok(/assustada/.test(montaria) && /grauDanoSofrido/.test(montaria)
  && /precisaoAtaqueInimigo/.test(montaria)
  && /tamanhoMontariaId/.test(montaria),
  "declara assustada/Grau 3/precisão/tamanho (cena)");
ok(montaria.includes("_devolverFocoDialogoHud"),
  "montaria devolve foco ao gatilho");
const parceiro = corpoDe(hud, "#onComandarParceiroLB(");
ok(parceiro.includes("planoComandarParceiroLB"),
  "divisor pelo plano puro (sem copiar número)");
ok(/ParceiroNota/.test(parceiro),
  "nota honesta no diálogo (não divide/arredondamento)");
ok(parceiro.includes("_devolverFocoDialogoHud"),
  "parceiro devolve foco ao gatilho");
ok(/_parceiroPadraoHud/.test(hud),
  "declaração guardada p/ o próximo ataque");
ok((hud.match(/parceiroPadrao: this\._parceiroDeclaradoHud\(\)/g) ?? [])
  .length >= 2,
  "declaração viaja nos ataques CC/CD do HUD");
ok(/ParceiroDeclarado/.test(tplManobras),
  "estado declarado em texto visível (nunca só cor)");
ok(/ParceiroNota/.test(tplFichaKuchiyose),
  "ficha Kuchiyose declara o divisor honesto");
// Sem alvo/iniciativa/contagem no bloco novo.
const blocoNovo = tplManobras.slice(
  tplManobras.indexOf("montariaParceiroHud"));
ok(!/iniciativa|data-alvo|restantes/i.test(blocoNovo),
  "bloco novo sem alvo/iniciativa/contagem");

// (b) Retorno de foco nos demais diálogos do HUD.
for (const handler of ["#onUsarJutsu(", "#onExecutorR19(",
  "#onDescansar(", "#onUsarSubAcaoLote4(",
  "#onUsarEfeitoClaHijutsu(", "#onDanoQueda(",
  "#onUsarPilulas(", "#onUsarMedicina(", "#onModo(",
  "#onRollPericiaHud("]) {
  ok(corpoDe(hud, handler).includes("_devolverFocoDialogoHud"),
    `foco devolvido: ${handler}`);
}
ok(/#onDanoQueda\(event, target\)/.test(hud)
  && /#onUsarMedicina\(event, target\)/.test(hud)
  && /#onDescansar\(event, target\)/.test(hud),
  "handlers sem gatilho passam a recebê-lo");

// (c) Dica só em title → nome acessível (padrão Simular R29).
for (const [tpl, dica] of [[tplManobras, "DanoQuedaDica"],
  [tplManobras, "MedicinaDica"], [tplEquip, "PilulasSoldadoDica"]]) {
  const linha = tpl.split("\n").find((l) => l.includes(dica)) ?? "";
  ok(linha.includes("aria-label") && linha.includes(dica)
    && !linha.includes(`title="{{localize`),
    `dica no aria, sem title: ${dica}`);
}
// Chaves novas: pt≠en (sem PT vazando) e usadas.
const novas = Object.keys(P).filter((k) =>
  /Loc\.(Montaria|Parceiro|GrupoMontaria)/.test(k));
ok(novas.length >= 18, `chaves novas montaria/parceiro: ${novas.length}`);
for (const k of novas) {
  ok(P[k] !== E[k], `pt≠en: ${k}`);
  ok(hud.includes(k.split(".").pop())
    || tplManobras.includes(k.split(".").pop())
    || tplFichaKuchiyose.includes(k.split(".").pop()),
    `chave usada (sem morta): ${k}`);
}
ok(/não consta/.test(P["SHINOBI.Loc.ParceiroNota"] ?? "")
  && /not stated/.test(E["SHINOBI.Loc.ParceiroNota"] ?? ""),
  "arredondamento não consta declarado nos dois idiomas");
ok(/Dif 12/.test(P["SHINOBI.Loc.MontariaNota"] ?? "")
  && /4 \+/.test(P["SHINOBI.Loc.MontariaNota"] ?? ""),
  "nota montaria com Dif 12 e 4+precisão (LB pp.269–270)");
// CSS camada R30: alvo/escala/foco/forced/reduced.
const r30 = css.slice(css.indexOf("Frente 3 rodada 30"));
ok(r30.length > 200, "camada CSS rodada 30 existe");
ok(/min-height:32px/.test(r30)
  && /var\(--sns-escala-fonte/.test(r30)
  && /:focus-visible/.test(r30)
  && /forced-colors/.test(r30)
  && /prefers-reduced-motion/.test(r30),
  "R30: alvo 32px, escala 112/125%, foco, forced, reduced");
ok(/montaria-parceiro/.test(r30) && /montaria-opcao/.test(r30),
  "R30 cobre bloco HUD e opções do diálogo");
console.log(`frente3-r30: ${n} asserções verdes; i18n ${Object.keys(P).length}/${Object.keys(E).length}`);
