// Frente 3 R12 — UI/a11y/i18n (loop 2026-12-28 rodada 12).
// Reproduz: (a) gancho R11 — gate de compra Aburame não existia:
// LB p.142 e Restrições pp.145/147: "não é possível ter Kidaichuu
// e Rinkaichuu simultaneamente"; pré-requisitos de Lidar com
// Animais (Kikaichuu Nv1 1, p.143; Nv2 10, p.144; Shōkaichuu 6 +
// Kikaichuu, p.144; Kidaichuu/Rinkaichuu 12 + Kikaichuu, pp.145-
// 146) só viviam na descrição do catálogo — comprar os dois ou
// sem a perícia não avisava nada. Padrão da casa (gate Zetsu R11):
// AVISA, nunca bloqueia, legado preservado. Helper puro
// module/gate-aburame-ficha.mjs devolve {chave,args}; ficha avisa
// no drop/picker, no adquirir restrita e persistente na aba
// Aptidões (validacaoHijutsu). GAS não menciona Kidaichuu/
// Rinkaichuu (conferido) — LB manda sem conflito.
// (b) sentidos do HUD em PT fixo ("desligado:", "usar",
// "ligado/desligado", "alcance não consta") — a R11 localizou a
// ficha e o HUD ficou; reusa as chaves da R11, pt idêntico.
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
const ficha = ler("./module/sheets/actor-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");

// (a1) helper existe e decide sem Foundry.
assert.ok(existsSync(new URL("./module/gate-aburame-ficha.mjs", import.meta.url)),
  "helper module/gate-aburame-ficha.mjs existe");
const { avisosGateAburame, itemTocaGateAburame } =
  await import("./module/gate-aburame-ficha.mjs");
const tal = (aptidaoId, name = aptidaoId) =>
  ({ type: "talento", name, system: { aptidaoId } });
const chaves = (r) => r.map((a) => a.chave);
const INC = "SHINOBI.Loc.NotifAburameKidaichuuRinkaichuu";
const PRE = "SHINOBI.Loc.NotifAburamePreLidar";
const KIK = "SHINOBI.Loc.NotifAburamePreKikaichuu";

// Os dois juntos (legado ou compra) → incompatibilidade, mesmo
// com Lidar 12 e Kikaichuu (pré cumpridos não calam a restrição).
assert.deepEqual(chaves(avisosGateAburame(
  [tal("kikaichuuNv1"), tal("kidaichuu"), tal("rinkaichuu")], 12)), [INC]);
// Um só, pré cumpridos → silêncio.
assert.deepEqual(avisosGateAburame(
  [tal("kikaichuuNv1"), tal("kidaichuu")], 12), []);
assert.deepEqual(avisosGateAburame(
  [tal("kikaichuuNv2"), tal("rinkaichuu")], 12), []);
// Lidar abaixo do pré avisa com nível exigido/atual/página.
const pre = avisosGateAburame([tal("kikaichuuNv1"), tal("kidaichuu")], 8);
assert.deepEqual(chaves(pre), [PRE]);
assert.deepEqual(
  [pre[0].args.nivel, pre[0].args.atual, pre[0].args.pagina],
  [12, 8, "145"]);
assert.deepEqual(chaves(avisosGateAburame([tal("kikaichuuNv1")], 0)), [PRE]);
assert.deepEqual(chaves(avisosGateAburame(
  [tal("kikaichuuNv1"), tal("kikaichuuNv2")], 5)), [PRE]);
assert.deepEqual(chaves(avisosGateAburame(
  [tal("kikaichuuNv1"), tal("shokaichuu")], 3)), [PRE]);
// Sem Kikaichuu, Shōkaichuu/Kidaichuu/Rinkaichuu avisam o pré de
// Kikaichuu (Lidar alto não substitui).
assert.deepEqual(chaves(avisosGateAburame([tal("shokaichuu")], 12)), [KIK]);
assert.deepEqual(chaves(avisosGateAburame([tal("rinkaichuu")], 12)), [KIK]);
// Item novo entrando (drop): Rinkaichuu sobre Kidaichuu avisa
// antes de pousar; Kikaichuu entrando cala o pré de Kikaichuu.
assert.ok(chaves(avisosGateAburame(
  [tal("kikaichuuNv1"), tal("kidaichuu")], 12, tal("rinkaichuu")))
  .includes(INC));
assert.deepEqual(avisosGateAburame([tal("shokaichuu")], 6,
  tal("kikaichuuNv1")), []);
// Sem nível de perícia conhecido (null/lixo) não inventa aviso de
// Lidar; incompatibilidade e pré de Kikaichuu seguem.
assert.deepEqual(avisosGateAburame([tal("kikaichuuNv1")], null), []);
assert.deepEqual(chaves(avisosGateAburame(
  [tal("kidaichuu"), tal("rinkaichuu")], "x")), [INC, KIK, KIK]);
// Sem Aburame / lixo → nenhum aviso, não lança.
assert.deepEqual(avisosGateAburame([tal("senjutsuNivel1")], 0), []);
assert.deepEqual(avisosGateAburame(null, 0), []);
assert.deepEqual(avisosGateAburame([null, "x", { type: "talento" }], 0), []);
// itemToca: só aptidão Aburame do gate re-avisa no drop.
assert.equal(itemTocaGateAburame(tal("kidaichuu")), true);
assert.equal(itemTocaGateAburame(tal("senjutsuNivel1")), false);
assert.equal(itemTocaGateAburame(null), false);

// (a2) chaves pt+en reais, en ≠ pt, placeholders iguais, citam LB.
for (const nome of ["NotifAburameKidaichuuRinkaichuu",
  "NotifAburamePreLidar", "NotifAburamePreKikaichuu"]) {
  const k = `SHINOBI.Loc.${nome}`;
  assert.ok(P[k] && E[k] && P[k] !== E[k], `${k} pt+en distintos`);
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `${k} placeholders pt=en`);
  assert.ok(P[k].includes("LB p"), `${k} cita LB+página`);
}

// (a3) fiação na ficha: drop + adquirir + persistente, só aviso.
assert.ok(ficha.includes("avisosGateAburame"), "ficha fia o helper");
assert.ok((ficha.match(/avisosGateAburame\(/g) ?? []).length >= 3,
  "drop + adquirir + persistente usam o helper");
assert.ok(!/aburame[\s\S]{0,200}return false/i.test(ficha),
  "gate Aburame não bloqueia entrada (avisa-nunca-bloqueia)");
// Detector de chave morta (R8) cobre o helper novo.
assert.ok(ler("./test-frente3-r8-20261228.mjs")
  .includes("gate-aburame-ficha.mjs"), "detector R8 cobre helper R12");

// (b) sentidos do HUD sem PT fixo; reusa chaves R11.
for (const trecho of ['"alcance não consta"', '"ligado"', '"desligado"',
  "— usar`", "— desligado:"]) {
  assert.ok(!hud.includes(trecho), `PT fixo de sentidos fora do HUD: ${trecho}`);
}
for (const k of ["SHINOBI.Loc.Desligado", "SHINOBI.Usar",
  "SHINOBI.Loc.SentidoLigado", "SHINOBI.Loc.SentidoDesligado",
  "SHINOBI.Loc.AlcanceNaoConsta"]) {
  assert.ok(hud.includes(k), `HUD usa ${k}`);
}

console.log("frente3-r12 ok (gate Aburame avisa sem bloquear; sentidos do HUD localizados)");
