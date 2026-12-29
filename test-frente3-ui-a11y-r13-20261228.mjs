// Frente 3 R13 — UI/a11y/i18n (loop 2026-12-28 rodada 13).
// Reproduz: custo de ação exibido em PT fixo vazando em en —
// (a) selo .hud-custo montado de data-custos-acao/data-custo-acao
//     com mapa PT no HUD e dataset cru nos templates de Aptidões
//     (Rashoumon defesa/Kumo Soukei sem selo no template ganhavam
//     "Reação"/"Padrão" do dataset; usos de aptidão idem via
//     contexto rotuloAcao/"Reação");
// (b) cartão de prévia da ação (_previaDoBotaoHud) com literais PT
//     (Nv/Chakra variável/Poder restrito/Corpo a corpo/Crítico/
//     Desarmado/Modo de…/Manobra especial/Jutsu básico/Dif do
//     veneno…/ação "Padrão");
// (c) abreviações PT fixas em templates (Nv na ficha do item,
//     Dif na ferramenta, Des 8 no Shuriken Kage) mesmo já existindo
//     Hud.NivelUsadoCurto (Nv/Lv) e Loc.DesAbrev (Des/Dex).
// Correção na superfície: helper puro único de rótulo de custo +
// chaves Loc novas pt=en; catálogo/documents intocados (nome de
// aptidão/efeito e acao do catálogo seguem conteúdo PT, como antes).
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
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

// (a1) helper puro existe e localiza id/texto sem Foundry.
assert.ok(existsSync(new URL("./module/rotulo-custo-acao-hud.mjs", import.meta.url)),
  "helper module/rotulo-custo-acao-hud.mjs existe");
const { rotuloCustoAcaoHud, localizarCustoAcaoHud } =
  await import("./module/rotulo-custo-acao-hud.mjs");
const locEn = (chave, reserva) => E[chave] ?? reserva;
const locPt = (chave, reserva) => P[chave] ?? reserva;
for (const [id, pt, en] of [
  ["padrao", "Padrão", "Standard"], ["movimento", "Movimento", "Movement"],
  ["parcial", "Parcial", "Partial"], ["completa", "Completa", "Full"],
  ["livre", "Livre", "Free"], ["reacao", "Reação", "Reaction"]]) {
  assert.equal(rotuloCustoAcaoHud(id, locPt), pt, `custo ${id} pt idêntico`);
  assert.equal(rotuloCustoAcaoHud(id, locEn), en, `custo ${id} en`);
}
// Texto cru do dataset/catálogo: palavra única e composta localizam;
// desconhecido/complemento de conteúdo passa intacto (sem inventar).
assert.equal(localizarCustoAcaoHud("Padrão", locEn), "Standard");
assert.equal(localizarCustoAcaoHud("Reação", locEn), "Reaction");
assert.equal(localizarCustoAcaoHud("Parcial / Movimento", locEn),
  "Partial / Movement");
assert.equal(localizarCustoAcaoHud("Padrão", locPt), "Padrão");
assert.equal(localizarCustoAcaoHud("Padrão (concentração)", locEn),
  "Padrão (concentração)");
assert.equal(localizarCustoAcaoHud("", locEn), "");
assert.equal(localizarCustoAcaoHud(null, locEn), "");
assert.equal(rotuloCustoAcaoHud("desconhecido", locEn), "desconhecido");

// (a2) fiação: selo e contexto usam o helper; mapa PT some do HUD.
assert.match(hud, /from "\.\.\/rotulo-custo-acao-hud\.mjs"/, "HUD importa helper");
assert.ok(!hud.includes('const nomes = { padrao: "Padrão"'),
  "mapa PT do selo removido");
assert.ok(!hud.includes('const rotuloAcao = { padrao: "Padrão"'),
  "rotuloAcao PT do contexto removido");
assert.ok(!hud.includes('custoAcao: "Reação"'),
  "contexto sem custoAcao PT cru");
assert.match(hud, /localizarCustoAcaoHud\(d\.custoAcao, locHud\)/,
  "selo localiza dataset");
assert.match(hud, /rotuloCustoAcaoHud\(c, locHud\)/,
  "selo localiza data-custos-acao por id");

// (a3) templates: nenhum data-custo-acao cru em PT.
for (const t of ["aptidoes", "ataques", "armas-fogo", "equipamentos",
  "ferramentas", "modos", "poderes", "bijuu", "jinchuuriki"]) {
  const tpl = ler(`./templates/hud/${t}.hbs`);
  for (const m of tpl.matchAll(/data-custo-acao="([^"]*)"/g))
    assert.ok(m[1].includes("{{"), `${t}.hbs data-custo-acao localizado: ${m[1]}`);
}

// (b) prévia sem literais PT de interface; chaves novas pt!=en fiadas.
const previa = hud.slice(hud.indexOf("\n  _previaDoBotaoHud(botao) {"),
  hud.indexOf("\n  _itemDoBotao(botao) {"));
// Reserva PT do locHud(chave, "…") não é vazamento (chave existe
// pt=en); literal fora dela é.
const previaSemReserva = previa.replace(
  /locHud\("SHINOBI\.[^"]+",\s*"(?:[^"\\]|\\.)*"\)/g, "locHud()");
for (const literal of ['"Poder restrito"', '"Chakra variável"',
  '"Corpo a corpo"', '"Manobra especial"', '"Modo de manobra"',
  '"Modo de poder"', '"Modo de aptidão"', '`Jutsu básico',
  "`Dif do veneno", '`Nv ${', 'acao: "Padrão"',
  '?? "Desarmado"', '`Crítico ${']) {
  assert.ok(!previaSemReserva.includes(literal),
    `prévia sem literal ${literal}`);
}
const novas = {
  Reacao: ["Reação", "Reaction"],
  PoderRestritoRotulo: ["Poder restrito", "Restricted power"],
  ChakraVariavel: ["Chakra variável", "Variable chakra"],
  CorpoACorpo: ["Corpo a corpo", "Melee"],
  ModoDeManobra: ["Modo de manobra", "Maneuver mode"],
  ModoDePoder: ["Modo de poder", "Power mode"],
  ModoDeAptidao: ["Modo de aptidão", "Aptitude mode"],
  ManobraEspecial: ["Manobra especial", "Special maneuver"],
  JutsuBasicoRotulo: ["Jutsu básico", "Basic jutsu"],
  DifCurto: ["Dif", "Diff"],
  PreviaDokuResumo: [
    "Dif do veneno {difVeneno} (8 + Venefício) · Dif do poder {difPoder} · tamanho até {tamanho} m.",
    "Poison Diff {difVeneno} (8 + Veneficio) · Power Diff {difPoder} · size up to {tamanho} m."]
};
for (const [nome, [pt, en]] of Object.entries(novas)) {
  const chave = `SHINOBI.Loc.${nome}`;
  assert.equal(P[chave], pt, `pt ${chave}`);
  assert.equal(E[chave], en, `en ${chave}`);
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[chave]), ph(E[chave]), `placeholders ${chave}`);
}
// Reacao/DifCurto são fiadas no helper/template; as demais na prévia.
const helper = ler("./module/rotulo-custo-acao-hud.mjs");
assert.ok(helper.includes("SHINOBI.Loc.Reacao"), "Reacao fiada no helper");
for (const nome of Object.keys(novas).filter((n) => n !== "Reacao" && n !== "DifCurto"))
  assert.ok(previa.includes(`SHINOBI.Loc.${nome}`), `${nome} fiada na prévia`);
for (const chave of ["SHINOBI.Hud.NivelUsadoCurto", "SHINOBI.Vitalidade",
  "SHINOBI.Hud.Desarmado", "SHINOBI.Critico", "SHINOBI.Rank"])
  assert.ok(previa.includes(chave), `prévia reusa ${chave}`);

// (c) abreviações nos templates reusam chave existente/nova.
for (const t of ["item/hijutsu", "item/poder", "item/aptidao-restrita"]) {
  const tpl = ler(`./templates/${t}.hbs`);
  assert.ok(!/>Nv \{\{|\(Nv \{\{/.test(tpl), `${t} sem Nv fixo`);
  assert.ok(tpl.includes('localize "SHINOBI.Hud.NivelUsadoCurto"'),
    `${t} usa NivelUsadoCurto`);
}
const ferramenta = ler("./templates/item/ferramenta.hbs");
assert.ok(!ferramenta.includes("· Dif {{"), "ferramenta sem Dif fixo");
assert.ok(ferramenta.includes('localize "SHINOBI.Loc.DifCurto"'),
  "ferramenta usa DifCurto");
const aptidoes = ler("./templates/hud/aptidoes.hbs");
assert.ok(!aptidoes.includes(", Des 8"), "Shuriken Kage sem Des fixo");
assert.ok(aptidoes.includes('localize "SHINOBI.Loc.DesAbrev"'),
  "Shuriken Kage usa DesAbrev");

// (d) subaba estreita escala com a fonte (camada R13 no CSS).
const css = ler("./styles/sistema.css");
const r13 = css.slice(css.indexOf("Frente 3 R13"));
assert.match(r13, /@container \(max-width:440px\)/);
assert.match(r13,
  /hud-subabas>button\{\s*font-size:calc\(13px \* var\(--sns-escala-fonte,1\)\)\}/);

console.log("frente3-r13 ok (custo de ação e prévia do HUD localizados; Nv/Dif/Des por chave)");
