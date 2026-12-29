// Frente 3 R11 — UI/a11y/i18n (loop 2026-12-28 rodada 11).
// Reproduz: (a) gancho R10 — gate de compra/criação Zetsu (H2
// p.132: Anatomia Zetsu obrigatória na criação; Zetsu nunca tem
// Senjutsu) só existia no executor (R10, documents): arrastar o
// container Zetsu sem Anatomia, adquirir efeito Zetsu sem ela ou
// juntar Senjutsu+Zetsu na ficha não avisava nada na compra — o
// jogador só descobria na recusa do uso. Padrão da casa p/ gate de
// compra (clã OU hijutsu LB p.29, pré-requisitos, Boleadeira):
// AVISA, nunca bloqueia, legado preservado. Correção na
// superfície: helper puro module/gate-zetsu-ficha.mjs devolve
// {chave,args}; ficha avisa no drop, no adquirir restrita e de
// forma persistente na aba Aptidões (validacaoHijutsu).
// (b) rótulo de sentidos da ficha em PT fixo ("desligado:",
// "usar", "ligado/desligado", "alcance não consta") vazava em en.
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

// (a1) helper existe e decide sem Foundry.
assert.ok(existsSync(new URL("./module/gate-zetsu-ficha.mjs", import.meta.url)),
  "helper module/gate-zetsu-ficha.mjs existe");
const { avisosGateZetsu } = await import("./module/gate-zetsu-ficha.mjs");
const cont = (hijutsuId, efeitos = [], name = hijutsuId) =>
  ({ type: "hijutsu", name, system: { hijutsuId, efeitosEscolhidos: efeitos } });
const tal = (aptidaoId, name = aptidaoId) =>
  ({ type: "talento", name, system: { aptidaoId } });
const chaves = (r) => r.map((a) => a.chave);

// Container Zetsu sem Anatomia escolhida → aviso de obrigatória.
assert.deepEqual(chaves(avisosGateZetsu([cont("zetsu", [], "Zetsu Seitai")])),
  ["SHINOBI.Loc.NotifZetsuAnatomiaObrigatoria"]);
// Com Anatomia escolhida no container → silêncio.
assert.deepEqual(avisosGateZetsu([cont("zetsu", ["anatomiaZetsu"])]), []);
// Anatomia como talento restrito adquirido → silêncio (mesma prova
// do executor _temAnatomiaZetsu).
assert.deepEqual(avisosGateZetsu(
  [cont("zetsu"), tal("anatomiaZetsu")]), []);
// Efeito Zetsu adquirido sem Anatomia (sem container) → aviso.
assert.deepEqual(chaves(avisosGateZetsu([tal("cloneZetsu")])),
  ["SHINOBI.Loc.NotifZetsuAnatomiaObrigatoria"]);
// Zetsu + Senjutsu LB (container) → proibido, mesmo com Anatomia.
assert.deepEqual(chaves(avisosGateZetsu(
  [cont("zetsu", ["anatomiaZetsu"]), cont("senjutsu")])),
  ["SHINOBI.Loc.NotifZetsuSemSenjutsu"]);
// Zetsu + Senjutsu GAS (talento senjutsuNivel*) → proibido.
assert.deepEqual(chaves(avisosGateZetsu(
  [cont("zetsu", ["anatomiaZetsu"]), tal("senjutsuNivel2")])),
  ["SHINOBI.Loc.NotifZetsuSemSenjutsu"]);
// Sem Zetsu → nenhum aviso (Senjutsu sozinho é legítimo).
assert.deepEqual(avisosGateZetsu([cont("senjutsu"), tal("senjutsuNivel1")]), []);
// Item novo entrando (drop): Zetsu sobre quem já tem Senjutsu e
// Senjutsu sobre Zetsu avisam antes de pousar; Anatomia nova
// cala o aviso de obrigatória.
assert.ok(chaves(avisosGateZetsu([tal("senjutsuNivel1")],
  cont("zetsu", ["anatomiaZetsu"])))
  .includes("SHINOBI.Loc.NotifZetsuSemSenjutsu"));
assert.ok(chaves(avisosGateZetsu([cont("zetsu", ["anatomiaZetsu"])],
  cont("senjutsu"))).includes("SHINOBI.Loc.NotifZetsuSemSenjutsu"));
assert.deepEqual(avisosGateZetsu([cont("zetsu")], tal("anatomiaZetsu")), []);
// Lixo/forjado não lança nem inventa aviso.
assert.deepEqual(avisosGateZetsu(null), []);
assert.deepEqual(avisosGateZetsu([null, "x", { type: "hijutsu" }]), []);

// (a2) chaves pt+en reais, en ≠ pt, placeholders iguais.
for (const nome of ["NotifZetsuAnatomiaObrigatoria", "NotifZetsuSemSenjutsu"]) {
  const k = `SHINOBI.Loc.${nome}`;
  assert.ok(P[k] && E[k] && P[k] !== E[k], `${k} pt+en distintos`);
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `${k} placeholders pt=en`);
  assert.ok(P[k].includes("H2 p. 132"), `${k} cita H2 p.132`);
}

// (a3) fiação na ficha: drop + adquirir + persistente, só aviso
// (nenhum return false novo por Zetsu — legado não bloqueia).
assert.ok(ficha.includes("avisosGateZetsu"), "ficha fia o helper");
assert.ok((ficha.match(/avisosGateZetsu\(/g) ?? []).length >= 3,
  "drop + adquirir + persistente usam o helper");
assert.ok(!/zetsu[\s\S]{0,200}return false/i.test(ficha),
  "gate Zetsu não bloqueia entrada (padrão avisa-nunca-bloqueia)");

// (b) sentidos sem PT fixo na superfície da ficha.
for (const trecho of ['"alcance não consta"', '"ligado"', '"desligado"',
  "— usar`", "— desligado:"]) {
  assert.ok(!ficha.includes(trecho), `PT fixo de sentidos fora: ${trecho}`);
}
for (const nome of ["SentidoLigado", "SentidoDesligado", "AlcanceNaoConsta"]) {
  const k = `SHINOBI.Loc.${nome}`;
  assert.ok(P[k] && E[k] && P[k] !== E[k], `${k} pt+en distintos`);
  assert.ok(ficha.includes(k), `ficha usa ${k}`);
}

console.log("frente3-r11 ok (gate Zetsu na compra avisa sem bloquear; sentidos localizados)");
