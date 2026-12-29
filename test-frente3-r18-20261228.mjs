// Frente 3 R18 — UI/a11y/i18n (loop 2026-12-28 rodada 18).
// Reproduz os ganchos R17 nesta frente:
// (1) Maximizar Senju (LB p.175): executor lê system.escolha.valor
//     (mokuton|suiton) no item que carrega o Maximizar, mas nenhuma
//     superfície gravava — Senju com Mokuton+Suiton ficava sem
//     Maximizar (falso-negativo honesto da R17).
// (2) Doton/Suiton concedidos pelo Mokuton (LB p.176): sem item dono
//     não havia tile nem sinal na vista Poder do HUD; executor
//     item.usar exige item jutsu dono (documents) — UI mostra chip
//     informativo honesto (sem botão morto), desenho p/ R19.
// (3) Subefeito onde o executor já aceita: ficha Poderes só tinha
//     Rolar genérico p/ Kamui/Kagutsuchi/Tendō e o executor recusa
//     sem subId (exigeSubAcao); HUD já listava as subações.
//     Hipnose/Arma Elétrica/Bakudan: sem subId no executor — R19.
// (4) Vizinhos: aria só no title (aptidões HUD, subações HUD),
//     superfície nova fora da escala/foco/forced-colors.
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
const itemSheet = ler("./module/sheets/item-sheet.mjs");
const actorSheet = ler("./module/sheets/actor-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
// R45: builder do tile concedido Mokuton vive no helper puro.
const helperConc = ler("./module/concedido-bakuton-hud.mjs");
const tplApt = ler("./templates/item/aptidao.hbs");
const tplAptR = ler("./templates/item/aptidao-restrita.hbs");
const tplHij = ler("./templates/item/hijutsu.hbs");
const tplFichaPoderes = ler("./templates/actor/poderes.hbs");
const tplHudPoderes = ler("./templates/hud/poderes.hbs");
const tplHudApt = ler("./templates/hud/aptidoes.hbs");
const css = ler("./styles/sistema.css");
const iniCamada = css.indexOf("Frente 3 R18");
assert.ok(iniCamada >= 0, "camada CSS Frente 3 R18 existe");
const camada = css.slice(iniCamada);

// (1) Seletor Maximizar: contexto no item que carrega (talento
// maximizar OU container com efeito escolhido), grava
// system.escolha {tipo, valor} que o executor da R17 lê.
assert.ok(itemSheet.includes("maximizarEscolha"),
  "item-sheet monta ficha.maximizarEscolha");
assert.ok(itemSheet.includes('efeitosEscolhidosItem(item).includes("maximizar")'),
  "container Senju/Tensai com Maximizar escolhido é portador");
assert.ok(itemSheet.includes('"mokuton"') && itemSheet.includes('"suiton"'),
  "opções são só Mokuton/Suiton (LB p.175, sem inventar)");
for (const [nome, tpl] of [["aptidao", tplApt], ["aptidao-restrita", tplAptR],
  ["hijutsu", tplHij]]) {
  assert.ok(tpl.includes("ficha.maximizarEscolha"), `${nome}: bloco Maximizar`);
  assert.ok(tpl.includes('name="system.escolha.valor"')
    && tpl.includes("maximizarEscolha"),
    `${nome}: select grava system.escolha.valor`);
  assert.ok(tpl.includes("aria-describedby"),
    `${nome}: estado ligado ao select (aria-describedby)`);
}
for (const chave of ["SHINOBI.Loc.MaximizarPoderRotulo",
  "SHINOBI.Loc.MaximizarPoderEstado", "SHINOBI.Loc.MaximizarPoderPendente",
  "SHINOBI.Loc.PoderConcedidoMokuton",
  "SHINOBI.Loc.PoderConcedidoMokutonChip"]) {
  assert.ok(P[chave] && E[chave] && P[chave] !== E[chave],
    `chave nova pt+en distinta: ${chave}`);
  assert.ok(itemSheet.includes(chave) || hud.includes(chave)
    || helperConc.includes(chave)
    || tplHudPoderes.includes(chave) || tplHij.includes(chave)
    || tplApt.includes(chave) || tplAptR.includes(chave),
    `chave usada (zero morta): ${chave}`);
}
// Linha da aptidão na ficha do ator anuncia a escolha/pendência.
assert.ok(actorSheet.includes("maximizar") && actorSheet.includes("escolhaTexto"),
  "actor-sheet: escolhaTexto do Maximizar na linha da aptidão");

// (2) Tile informativo Doton/Suiton concedidos: só sem item dono,
// chip sem botão, custo honesto (sem saldo/selos inventados).
assert.ok(hud.includes("tilesConcedidosMokutonHud")
  && helperConc.includes("concedidoMokuton"),
  "HUD monta entrada concedida pelo Mokuton");
assert.ok(tplHudPoderes.includes("concedidoMokuton"),
  "template HUD trata a entrada concedida (sem Rolar/custo falso)");
assert.ok(hud.includes('"doton"') && hud.includes('"suiton"'),
  "concedidos são Doton e Suiton (LB p.176)");

// (3) Ficha Poderes: subações Kamui/Kagutsuchi (subCustos do
// descritor) e Tendō (plano lote 4) como botões próprios com
// data-sub-id; Rolar genérico some quando há subação (executor
// recusa o genérico); handler repassa subId.
assert.ok(actorSheet.includes("subAcoesFicha"),
  "actor-sheet monta subAcoesFicha");
assert.ok(actorSheet.includes("planoLote4H1H2"),
  "Tendō vem do plano lote 4 existente (sem duplicar custo)");
assert.ok(actorSheet.includes("subId: target.dataset.subId"),
  "handler da ficha repassa subId ao executor");
assert.ok(tplFichaPoderes.includes("e.subAcoesFicha")
  && tplFichaPoderes.includes("data-sub-id"),
  "template ficha lista subações com data-sub-id");
assert.ok(tplFichaPoderes.includes("unless e.subAcoesFicha.length")
  || tplFichaPoderes.includes("if e.subAcoesFicha.length"),
  "Rolar genérico não duplica quando há subação");
// Aria da subação declara ação+custo (ficha e HUD, 2 grades).
assert.ok(tplFichaPoderes.includes("{{s.acao}} · {{s.custoTexto}}\""),
  "aria da subação na ficha inclui ação e custo");
assert.equal(tplHudPoderes.split("{{s.acao}} · {{s.custoTexto}}\"").length - 1 >= 2,
  true, "aria da subação no HUD inclui ação e custo (2 grades)");

// (4) Vizinhos: explicação só no title vira aria-label nas
// aptidões do HUD (Reconhecer/Antídoto/Shuriken Kage/estado/meta).
for (const chave of ["SHINOBI.Loc.ReconhecerVenenoTitulo",
  "SHINOBI.Loc.AntidotoTitulo", "SHINOBI.Loc.ShurikenKageTitulo",
  "SHINOBI.Loc.LimparEstadoNinpouTitulo"]) {
  assert.ok(tplHudApt.includes(`aria-label=`) && tplHudApt.includes(chave),
    `aria-label com a explicação: ${chave}`);
  const linha = tplHudApt.split("\n").find((l) => l.includes(chave)
    && l.includes("data-action"));
  assert.ok(linha && linha.includes("aria-label"),
    `botão com ${chave} tem aria-label na mesma linha`);
}
// Superfície nova: alvo >=24px, fonte na escala, foco visível,
// forced-colors — sem tocar Principal/Nome +/−/hover.
assert.ok(camada.includes("maximizar-escolha")
  && camada.includes("min-height:32px"),
  "select Maximizar com alvo de 32px (casa)");
assert.ok(camada.includes("subacao-ficha")
  && camada.includes("var(--sns-escala-fonte,1)"),
  "botão de subação da ficha na escala de fonte");
assert.ok(camada.includes("forced-colors")
  && camada.includes("CanvasText"),
  "forced-colors na superfície nova");
assert.ok(camada.includes(":focus-visible"),
  "foco visível na superfície nova");
assert.ok(!camada.includes(".principal"),
  "camada R18 não toca a Principal");

console.log("test-frente3-r18: OK");
