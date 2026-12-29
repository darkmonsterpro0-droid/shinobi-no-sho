// Frente 3 R17 — UI/a11y/i18n (loop 2026-12-28 rodada 17).
// Reproduz os ganchos R16:
// (1) declaração silenciosa/lenta Nara (LB p.169) só existia no
//     diálogo Shift (documents); na superfície (HUD/ficha Poder)
//     não havia caixa — padrão Correnteza R8, rótulo completo p/
//     leitor de tela, passivasCena p/ o executor existente.
// (2) vítima do vínculo Nara sem botão: executor
//     escaparVinculoNara (R16) sem superfície; botão só com
//     vínculo vigente, Dif no rótulo.
// (3) linha Shikakyu: composição de iniciativa da ficha não
//     mostrava o +2 (derivados.iniciativaComposicao.shikakyu) e
//     os nomes da composição vazavam PT em en (title do chip).
// (4) fórmulas de custoTextoDescritor (automacao.mjs) em PT fixo
//     no item-custo do Poder (HUD subações + ficha fallback).
// (5) vizinhos: fonte fixa fora da escala 112/125% (identidade
//     11px, item-custo Kuchiyose/Kugutsu 10px, input dureza 13px),
//     subação Lote4 "Vitalidade/mesa/sem custo" PT, prefixo
//     "subações:" duplicado no item-custo do HUD.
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
const tplHudPoderes = ler("./templates/hud/poderes.hbs");
const tplFichaPoderes = ler("./templates/actor/poderes.hbs");
const tplManobras = ler("./templates/hud/manobras.hbs");
const css = ler("./styles/sistema.css");
const iniCamada = css.indexOf("Frente 3 R17");
assert.ok(iniCamada >= 0, "camada CSS Frente 3 R17 existe");
const camada = css.slice(iniCamada);
const locPt = (chave, reserva) => P[chave] ?? reserva;
const locEn = (chave, reserva) => E[chave] ?? reserva;

// (1) Caixas Nara na linha do efeito (HUD 2 grades + ficha),
//     flag naraCena/naraIntencao no contexto, handler lê a caixa
//     da própria linha e passa passivasCena (executor decide).
for (const attr of ["data-nara-silenciosa", "data-nara-lenta",
  "data-nara-intencao"]) {
  assert.equal(tplHudPoderes.split(attr).length - 1, 2,
    `HUD poderes: ${attr} nas 2 grades (efeitos+técnicas)`);
  assert.ok(tplFichaPoderes.includes(attr),
    `ficha poderes: ${attr}`);
}
for (const chave of ["SHINOBI.Loc.NaraSilenciosa",
  "SHINOBI.Loc.NaraSilenciosaAria", "SHINOBI.Loc.NaraLenta",
  "SHINOBI.Loc.NaraLentaAria", "SHINOBI.Loc.NaraIntencao",
  "SHINOBI.Loc.NaraIntencaoAria"]) {
  assert.ok(P[chave] && E[chave] && P[chave] !== E[chave],
    `chave nova pt+en distinta: ${chave}`);
  assert.ok(tplHudPoderes.includes(chave)
    && tplFichaPoderes.includes(chave),
    `chave usada HUD+ficha (zero morta): ${chave}`);
}
// Rótulo acessível completo: consequência no aria, não só title.
assert.ok(P["SHINOBI.Loc.NaraSilenciosaAria"].includes("−3")
  && P["SHINOBI.Loc.NaraLentaAria"].includes("−3")
  && P["SHINOBI.Loc.NaraIntencaoAria"].includes("−2"),
  "aria Nara declara a consequência (−3/−3/−2)");
assert.ok(tplHudPoderes.includes("aria-label=")
  && tplHudPoderes.includes("NaraSilenciosaAria"),
  "aria-label na caixa silenciosa do HUD");
assert.ok(hud.includes("naraCena:") && ficha.includes("naraCena:"),
  "contexto marca efeito Nara (HUD+ficha)");
assert.ok(hud.includes("[data-nara-silenciosa]")
  && hud.includes("passivasCena"),
  "handler HUD lê caixa e passa passivasCena");
assert.ok(ficha.includes("[data-nara-silenciosa]")
  && ficha.includes("passivasCena"),
  "handler ficha lê caixa e passa passivasCena");
// Caixa alvo >=24px, quebra entre palavras, escala de fonte.
assert.ok(camada.includes(".nara-cena")
  && camada.includes("min-height:24px")
  && camada.includes("overflow-wrap:normal")
  && camada.includes("var(--sns-escala-fonte"),
  "CSS R17: caixa Nara alvo/escala/palavra inteira");
assert.ok(camada.includes("forced-colors"),
  "CSS R17: forced-colors na caixa Nara");

// (2) Botão escapar do vínculo: só com vínculo (contexto a
//     partir de _vinculosNara), Dif no rótulo visível e no aria,
//     chama o executor existente com efeitoId.
assert.ok(hud.includes("_vinculosNara") && hud.includes("vinculosNara"),
  "contexto HUD lista vínculos Nara vigentes");
assert.ok(tplManobras.includes("agarre.vinculosNara")
  && tplManobras.includes('data-action="escaparVinculoNara"'),
  "botão escapar na carta Padrão (manobras), só com vínculo");
assert.ok(tplManobras.includes("{{v.dif}}"),
  "Dif no rótulo do botão escapar");
assert.ok(hud.includes("escaparVinculoNara:")
  && hud.includes("escaparVinculoNara?.("),
  "handler chama o executor existente");
for (const chave of ["SHINOBI.Loc.EscaparVinculoNara",
  "SHINOBI.Loc.EscaparVinculoNaraAria"]) {
  assert.ok(P[chave] && E[chave] && tplManobras.includes(chave),
    `chave escapar pt+en usada: ${chave}`);
}

// (3) Shikakyu na composição da ficha (title do chip do header;
//     nenhuma linha nova na Principal — sem quebrar sem-rolar) e
//     nomes da composição localizados.
assert.ok(ficha.includes("c.shikakyu"),
  "composição de iniciativa inclui Shikakyu");
for (const chave of ["SHINOBI.Loc.ComposicaoAgilidade",
  "SHINOBI.Loc.ComposicaoProntidao",
  "SHINOBI.Loc.ComposicaoAcelerado",
  "SHINOBI.Loc.ComposicaoDiligente",
  "SHINOBI.Loc.ComposicaoSurdo",
  "SHINOBI.Loc.ComposicaoShikakyu"]) {
  assert.ok(P[chave] && E[chave] && ficha.includes(chave),
    `chave composição pt+en usada: ${chave}`);
}
assert.ok(!ficha.includes("`Agilidade ${c.agilidade}"),
  "composição não é mais PT fixo");

// (4) Helper localiza custoTextoDescritor na superfície:
//     PT idêntico byte a byte, EN traduzido, conteúdo intacto.
const { localizarCustoTextoHud } = await import(
  "./module/rotulo-custo-acao-hud.mjs");
assert.equal(typeof localizarCustoTextoHud, "function",
  "helper localizarCustoTextoHud existe");
const casosCusto = {
  "5 de chakra": "5 chakra",
  "chakra = nível usado": "chakra = level used",
  "chakra = nível do poder": "chakra = power level",
  "chakra = 3× nível usado": "chakra = 3× level used",
  "chakra = 2 + nível usado": "chakra = 2 + level used",
  "chakra = 3 + 1/combustão": "chakra = 3 + 1/combustion",
  "chakra = 1/compartimento": "chakra = 1/compartment",
  "chakra = 1/tarja": "chakra = 1/tag",
  "chakra = 4 + chakra do ninjutsu": "chakra = 4 + ninjutsu chakra",
  "chakra cai para 1 (mín. 15 antes)":
    "chakra drops to 1 (min. 15 before)",
  "chakra = 1 por 2 de Vitalidade curada":
    "chakra = 1 per 2 Vitality healed",
  "chakra = metade do nível do poder":
    "chakra = half the power level",
  "chakra = metade do nível usado": "chakra = half the level used",
  "chakra = custo da técnica defendida":
    "chakra = defended technique's cost",
  "chakra pelo tamanho do alvo (1/3/5/7/9)":
    "chakra by target size (1/3/5/7/9)",
  "8 de Vitalidade": "8 Vitality",
  "3 PK": "3 PK",
  "2 ponto(s) de visão": "2 vision point(s)",
  "5 de chakra · 8 de Vitalidade": "5 chakra · 8 Vitality",
  "subações: Abrir 2 de chakra; Fechar ver texto de chakra + 1 de visão":
    "sub-actions: Abrir 2 chakra; Fechar see text chakra + 1 vision",
  "subações: Girar chakra = nível usado de chakra":
    "sub-actions: Girar chakra = level used chakra"
};
for (const [pt, en] of Object.entries(casosCusto)) {
  assert.equal(localizarCustoTextoHud(pt, locPt), pt,
    `PT idêntico: ${pt}`);
  assert.equal(localizarCustoTextoHud(pt, locEn), en,
    `EN: ${pt} -> ${en}`);
}
assert.equal(localizarCustoTextoHud("", locEn), "", "vazio segue vazio");
assert.equal(localizarCustoTextoHud("texto: ver livro", locEn),
  "texto: ver livro", "fórmula desconhecida passa intacta");
assert.ok(hud.includes("localizarCustoTextoHud(apres.custoTexto"),
  "HUD localiza custoTexto na superfície");
assert.ok(ficha.includes("localizarCustoTextoHud(apFicha.custoTexto"),
  "ficha localiza custoTexto fallback");
// Prefixo duplicado some: custoTexto já começa "subações:".
assert.ok(!tplHudPoderes.includes('Loc.Subacoes'),
  "item-custo HUD sem prefixo subações duplicado");
// Subação Lote4 localizada (Vitalidade/mesa/sem custo).
assert.ok(!hud.includes('? "mesa"') && !hud.includes(': "sem custo"'),
  "subação Lote4 sem PT fixo mesa/sem custo");

// (5) Fonte fixa vizinha escala 112/125% (padrão idêntico).
for (const trecho of [".identidade label", ".campo-leitura",
  ":is(.kuchiyose,.kugutsu) .item-custo",
  ".dureza-manual input"]) {
  assert.ok(camada.includes(trecho), `R17 escala ${trecho}`);
}
for (const calc of ["calc(11px * var(--sns-escala-fonte,1))",
  "calc(10px * var(--sns-escala-fonte,1))",
  "calc(13px * var(--sns-escala-fonte,1))"]) {
  assert.ok(camada.includes(calc), `R17 calc ${calc}`);
}
// Invariantes: Principal/densidade/gap/Nome +/− fora da camada.
assert.ok(!camada.includes(".principal"),
  "camada R17 não toca a Principal");
console.log("frente3-r17 ok (caixa Nara silenciosa/lenta/intenção "
  + "HUD+ficha; botão escapar vínculo Dif; Shikakyu na composição; "
  + "custoTexto localizado; fonte vizinha escala)");
