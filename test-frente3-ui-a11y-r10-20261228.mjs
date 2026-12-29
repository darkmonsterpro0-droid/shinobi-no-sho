// Frente 3 R10 — UI/a11y/i18n (loop 2026-12-28 rodada 10).
// Reproduz: (a) motivos/avisos nascidos no executor
// (documents/automação, fora desta frente) chegavam crus em PT às
// notificações do HUD e das fichas — em en, o aviso mais comum
// ("Sem permissão…", "Sem chakra.", "Aguarde a ação anterior…")
// vazava em português. Correção na superfície: helper único
// module/localizar-motivo.mjs mapeia os motivos genéricos mais
// frequentes p/ chaves pt+en; texto sem padrão cai no PT original
// (gancho R11: executor devolver {motivoChave, motivoArgs}).
// (b) fonte fixa na carta Personagem (nome 15px, recurso 13px,
// atributo 12,5px, botão do recurso extra 15px) e no label de
// Modos (12,5px): a fonte do jogador (112/125%) não alcançava a
// identidade/recursos — escala com calc, padrão idêntico.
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
const ficha = ler("./module/sheets/actor-sheet.mjs");
const item = ler("./module/sheets/item-sheet.mjs");
const css = ler("./styles/sistema.css");

// (a1) nenhum warn cru de motivo/aviso do executor na superfície.
for (const [nome, texto] of [["hud", hud], ["actor", ficha], ["item", item]]) {
  texto.split("\n").forEach((linha, i) => {
    if (!/notifications\??\.warn\(/.test(linha)) return;
    assert.ok(!/warn\((res|r|cam|preparoCD)\??\.motivo\)/.test(linha)
      && !/warn\((aviso|a)\)/.test(linha)
      && !/escaparHtml\(res\.motivo\)/.test(linha),
      `${nome}:${i + 1} motivo/aviso cru em PT: ${linha.trim().slice(0, 90)}`);
  });
  assert.ok(texto.includes("localizarMotivoExecutor"),
    `${nome} fia o helper único de motivos`);
}
// (a2) helper existe, é fonte única (padrões só nele) e traduz.
assert.ok(existsSync(new URL("./module/localizar-motivo.mjs", import.meta.url)),
  "helper module/localizar-motivo.mjs existe");
const helper = ler("./module/localizar-motivo.mjs");
assert.ok(!hud.includes("Sem permissão sobre o ator")
  && !ficha.includes("Sem permissão sobre o ator"),
  "padrões de motivo não duplicados nas superfícies");
const { localizarMotivoExecutor } = await import("./module/localizar-motivo.mjs");
const CASOS = [
  ["Sem permissão sobre o ator.", "MotivoExecutorSemPermissaoAtor"],
  ["Sem chakra.", "MotivoExecutorSemChakra"],
  ["Sem a aptidão.", "MotivoExecutorSemAptidao"],
  ["Chakra insuficiente — recupere Chakra ou escolha uma ação de custo menor.",
    "MotivoExecutorChakraInsuficienteRecuperar"],
  ["Chakra insuficiente.", "MotivoExecutorChakraInsuficiente"],
  ["Aguarde a ação anterior terminar.", "MotivoExecutorAguardeAcaoAnterior"],
  ["Item pertence a outro ator.", "MotivoExecutorItemOutroAtor"],
  ["Invocação não vinculada a este invocador.", "MotivoExecutorInvocacaoNaoVinculada"],
  ["Item sem preço definido (0 Ryos).", "MotivoExecutorItemSemPreco"],
  ["Empate após 5 re-rolagens — o mestre decide.", "MotivoExecutorEmpateRerrolagens"],
  ["O Shikigami no Mai não está ativo.", "MotivoExecutorShikigamiInativo"],
  ["O Ataque Pesado exige o Hachimon Tonkou ativo.", "MotivoExecutorAtaquePesadoHachimon"],
  ["Não pode usar Clone enquanto estiver sob efeito do Baika no Jutsu (LB p. 151–152).",
    "MotivoExecutorCloneBaika"],
  ["Sem chakra (3) para usar o Baika no Jutsu.", "MotivoExecutorSemChakraCustoNome"],
  ["Sem a aptidão Clone.", "MotivoExecutorSemAptidaoNome"],
  ["Vitalidade insuficiente: Doton custa 4 de Vitalidade.",
    "MotivoExecutorVitalidadeInsuficienteNome"],
  ["Pontos Kami insuficientes: Shikigami custa 2 PK.",
    "MotivoExecutorPontosKamiInsuficientes"],
  ["Modo \"xpto\" não existe no catálogo.", "MotivoExecutorModoForaCatalogo"],
  ["Poder \"xpto\" fora do catálogo.", "MotivoExecutorPoderForaCatalogo"]
];
for (const [pt, nome] of CASOS) {
  const k = `SHINOBI.Loc.${nome}`;
  assert.ok(P[k], `chave existe ${k}`);
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `placeholders ${k}`);
  assert.notEqual(E[k], P[k], `en traduzido ${k}`);
  assert.ok(helper.includes(`"${nome}"`), `fiação no helper ${k}`);
  // sem game.i18n (Node): devolve o PT exato reconstruído pela chave.
  assert.equal(localizarMotivoExecutor(pt), pt, `PT preservado: ${pt}`);
}
// en de verdade: game.i18n falso devolvendo o en da chave.
globalThis.game = { i18n: { localize: (k) => E[k] ?? k } };
for (const [pt, nome] of CASOS) {
  const en = localizarMotivoExecutor(pt);
  assert.ok(en && en !== pt, `en aplicado p/ ${nome}: ${en}`);
  assert.ok(!/\{(nome|custo)\}/.test(en), `placeholder preenchido ${nome}: ${en}`);
}
assert.ok(localizarMotivoExecutor("Sem chakra (3) para usar o Baika no Jutsu.")
  .includes("3"), "custo interpolado em en");
delete globalThis.game;
// sem padrão: PT original intacto; vazio/nulo não quebra.
assert.equal(localizarMotivoExecutor("Motivo novo qualquer."), "Motivo novo qualquer.");
assert.equal(localizarMotivoExecutor(""), "");
assert.equal(localizarMotivoExecutor(null), "");
assert.equal(localizarMotivoExecutor(undefined), "");

// (b) camada R10: fonte da carta Personagem e do label de Modos
// escala; nenhum seletor da camada toca a Principal.
const camada = css.slice(css.indexOf("Frente 3 R10"));
assert.ok(camada.length > 200, "camada CSS Frente 3 R10 existe");
for (const trecho of [
  '[data-carta="personagem"] .hud-nome',
  '[data-carta="personagem"] .hud-recurso-numero',
  '[data-carta="personagem"] .hud-atributo-chip',
  '[data-carta="personagem"] .recurso-extra-chip button',
  '[data-carta="modos"] [data-grupo-modos]>.item label'
]) assert.ok(camada.includes(trecho), `camada R10 cobre ${trecho}`);
for (const tamanho of ["15px", "13px", "12.5px"])
  assert.ok(camada.includes(`calc(${tamanho} * var(--sns-escala-fonte,1))`),
    `escala calc ${tamanho}`);
assert.ok(!/\.principal/.test(camada), "camada R10 não toca a Principal");
console.log(`frente3-r10 ok (${CASOS.length} motivos do executor localizados na superfície)`);
