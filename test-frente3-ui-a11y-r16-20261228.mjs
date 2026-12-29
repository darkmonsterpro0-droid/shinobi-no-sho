// Frente 3 R16 — UI/a11y/i18n (loop 2026-12-28 rodada 16).
// Reproduz:
// (1) chip do Progressivo (R15, LB p.159) em HUD estreito/125%:
//     botão de sentidos herdava nowrap+ellipsis+altura fixa do
//     layout compacto e, em container <=420px, overflow-wrap:
//     anywhere — truncava ou quebrava a palavra ("Progressi-vo");
//     na ficha do ator o botão era item flex sem min-width:0 e
//     estourava a linha a 125%.
// (2) PT fixo vazando em en: rotuloChip do Poder (Passiva/Modo/
//     Defesa/Reação/Controle + "Acima do nível / não escolhido"),
//     grupo "Técnicas", botões dos planos Guia e custo de
//     subação ("ver texto"/"visão").
// (3) fonte fixa fora da escala 112/125%: número forte do recurso
//     (21px), chip de recurso extra, estado de Modos, selos de
//     estado/equipado, badges de condição, verbo de Equipamentos,
//     rótulo do card de chat e contador do chip de atributo.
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
const css = ler("./styles/sistema.css");
const camada = css.slice(css.indexOf("Frente 3 R16"));
assert.ok(camada.length > 0, "camada CSS Frente 3 R16 existe");

// (1) Chip de alcance: quebra entre palavras, nunca dentro nem
// truncado, nas cartas Sensores/Movimento e na ficha do ator.
for (const trecho of [
  '[data-carta="sensores"] .hud-sentidos>p>button',
  '[data-carta="movimento"] .hud-sentidos>p>button',
  '[data-secao="sentidos"] :is(button,.sentido-passivo)']) {
  assert.ok(camada.includes(trecho), `R16 cobre ${trecho}`);
}
for (const regra of ["white-space:normal", "overflow-wrap:normal",
  "word-break:normal", "min-width:0", "height:auto"]) {
  assert.ok(camada.includes(regra), `chip sentidos: ${regra}`);
}
assert.ok(!/hud-sentidos[^}]*overflow-wrap:anywhere/.test(camada),
  "chip não quebra palavra (sem anywhere na camada R16)");

// (2) Helper localiza o rotuloChip exato; conteúdo passa intacto.
const { localizarRotuloChipHud } = await import(
  "./module/rotulo-custo-acao-hud.mjs");
assert.equal(typeof localizarRotuloChipHud, "function",
  "helper localizarRotuloChipHud existe");
const locEn = (chave, reserva) => E[chave] ?? reserva;
const locPt = (chave, reserva) => P[chave] ?? reserva;
const casos = {
  "Passiva": "Passive", "Modo": "Mode", "Defesa": "Defense",
  "Reação": "Reaction", "Controle": "Control",
  "Acima do nível / não escolhido": "Above level / not chosen"
};
for (const [pt, en] of Object.entries(casos)) {
  assert.equal(localizarRotuloChipHud(pt, locPt), pt, `PT idêntico: ${pt}`);
  assert.equal(localizarRotuloChipHud(pt, locEn), en, `EN: ${pt} -> ${en}`);
}
assert.equal(localizarRotuloChipHud("Katon", locEn), "Katon",
  "conteúdo desconhecido passa intacto");
assert.equal(localizarRotuloChipHud("", locEn), "", "vazio segue vazio");
// Fiação na superfície (catálogo/automacao intocados).
assert.ok(hud.includes("localizarRotuloChipHud(apres.rotuloChip, locHud)")
  || hud.includes("rotuloChip: localizarRotuloChipHud"),
  "HUD localiza rotuloChip na superfície");
assert.ok(!hud.includes('rotuloChip: acimaHud ? "Acima do nível'),
  "chip acima do nível não é mais PT fixo");
assert.ok(!hud.includes('?? "Técnicas"'), "grupo Técnicas localizado");
for (const nome of ["Usar Arma: substituição gratuita",
  "Roubar compartimento", "Arremessar: colisão",
  "Desarme à Distância: crítico", "Flechada no Joelho: crítico"]) {
  assert.ok(!hud.includes(`nome: "${nome}"`),
    `plano Guia localizado: ${nome}`);
}
assert.ok(!hud.includes('"ver texto"} Chakra'),
  "custo de subação sem 'ver texto' fixo");
assert.ok(!hud.includes('} visão`'), "custo de subação sem 'visão' fixa");
// Chaves novas: paridade, PT idêntico, placeholders iguais, fiadas.
const novas = {
  "SHINOBI.Loc.ChipAcimaNivelNaoEscolhido":
    ["Acima do nível / não escolhido", "Above level / not chosen"],
  "SHINOBI.Loc.PlanoGuiaUsarArmaSubstituicao":
    ["Usar Arma: substituição gratuita", "Use Weapon: free substitution"],
  "SHINOBI.Loc.PlanoGuiaRoubarCompartimento":
    ["Roubar compartimento", "Steal from compartment"],
  "SHINOBI.Loc.PlanoGuiaArremessarColisao":
    ["Arremessar: colisão", "Throw: collision"],
  "SHINOBI.Loc.PlanoGuiaDesarmeDistanciaCritico":
    ["Desarme à Distância: crítico", "Ranged Disarm: critical"],
  "SHINOBI.Loc.PlanoGuiaFlechadaJoelhoCritico":
    ["Flechada no Joelho: crítico", "Knee Shot: critical"],
  "SHINOBI.Loc.VisaoMinusculo": ["visão", "vision"]
};
const fonte = hud + ler("./module/rotulo-custo-acao-hud.mjs");
for (const [chave, [pt, en]] of Object.entries(novas)) {
  assert.equal(P[chave], pt, `PT ${chave}`);
  assert.equal(E[chave], en, `EN ${chave}`);
  assert.ok(fonte.includes(chave), `chave fiada (zero morta): ${chave}`);
}

// (3) Escala 112/125% nas superfícies restantes (padrão idêntico).
for (const [seletor, px] of [
  [".hud-recurso-numero strong", "21px"],
  [".recurso-extra-chip", "12px"],
  ["[data-grupo-modos]>.item>.hud-estado", "12px"],
  ["[data-grupo-modos]>.hud-estado", "12.5px"],
  [".selo-estudante", "11px"],
  [".hud-condicao-acumulos", "10px"],
  [".hud-verbo", "10px"],
  [".hud-selo-equipado", "10px"],
  [".item-selo-equipado", "10px"],
  [".sns-cartao-rotulo", "10px"],
  [".hud-atributo-chip::after", "9px"]]) {
  const i = camada.indexOf(seletor);
  assert.ok(i >= 0, `R16 escala ${seletor}`);
  assert.ok(camada.slice(i, i + 400).includes(
    `font-size:calc(${px} * var(--sns-escala-fonte,1))`),
    `${seletor} escala de ${px}`);
}
// Forced-colors dos selos/badges novos na camada.
assert.ok(camada.includes("@media (forced-colors:active)")
  && camada.includes("CanvasText"), "forced-colors R16 Canvas/CanvasText");
// Principal intocada pela camada (alvo ~20,6px é decisão de Ricardo).
assert.ok(!camada.includes(".principal"), "camada R16 não toca a Principal");

console.log("frente3-r16 ok (chip Progressivo sem truncar/quebrar palavra; "
  + "rotuloChip/Técnicas/planos Guia/subação localizados; "
  + "selos/número/badges escalam 112/125%)");
