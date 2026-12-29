// Decisao 7 (Ricardo 2026-12-28): Surdo -3 iniciativa (LB p.278);
// alteracao nao rerola, ajusta valor e verifica ordem (print LB).
// Antes: derivado tinha -3, delta sincronizado excluia o Surdo.
import { readFileSync } from "node:fs";
globalThis.Actor = class {}; globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { const m = { ...d, id: `m${cards.length}`,
    author: globalThis.game.user, update: async () => {} };
    cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10; return this; }
  async toMessage() { return {}; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true };
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s }, messages: cards, actors: new Map(),
  scenes: new Map(), combats: new Map(), settings: { get: () => false },
  combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {}; globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const config = readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
let seq = 0;
const aplicarUpdate = (obj, u) => { for (const [k, v] of Object.entries(u ?? {})) {
  const p = k.split("."); let o = obj;
  for (const x of p.slice(0, -1)) o = o[x] ??= {}; o[p.at(-1)] = v; } };
const atorBase = () => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `d7-${++seq}`, name: `Teste${seq}`, type: "shinobi",
    items: [], effects: new Map(), flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    comp: { agilidade: 5, prontidao: 2, acelerado: 0, surdo: 0,
      shikakyu: 0, diligente: 0 },
    system: { nivel: 8, derivados: {}, atributos: {}, habilidades: {},
      pericias: {}, recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } }, recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {}; a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.prepareData = () => {
    const st = [...a.effects.values()].filter((e) => e.disabled !== true)
      .flatMap((e) => [...(e.statuses ?? [])]);
    a.comp.acelerado = st.includes("sns-superAcelerado") ? 4
      : st.includes("sns-acelerado") ? 2 : 0;
    a.comp.surdo = st.includes("sns-surdo") ? -3 : 0;
    const c = a.comp;
    a.system.derivados.iniciativaBonus = c.agilidade + c.prontidao
      + c.acelerado + c.surdo + c.shikakyu + c.diligente;
    a.system.derivados.iniciativaComposicao = { ...c };
  };
  a.createEmbeddedDocuments = async (_t, lista) => lista.map((d) => {
    const e = { ...d, id: `ef${++seq}`, statuses: new Set(d.statuses ?? []) };
    e.update = async (u) => aplicarUpdate(e, u);
    e.delete = async () => { a.effects.delete(e.id); };
    a.effects.set(e.id, e); return e; });
  game.actors.set(a.id, a); return a;
};
const combateStub = (atores, iniciativas) => {
  const combatentes = atores.map((actor, i) => ({ id: `cbt-${actor.id}`,
    actorId: actor.id, actor, initiative: iniciativas[i] ?? null, flags: {},
    update: async function (u) { aplicarUpdate(this, u); } }));
  const combate = { id: `combate-${++seq}`, active: true, round: 2, turn: 0,
    started: true, turns: combatentes, combatants: combatentes, flags: {},
    chamadas: [],
    setInitiative: async (id, v) => { combate.chamadas.push([id, v]);
      const c = combatentes.find((x) => x.id === id); if (c) c.initiative = v;
      combate.turns = [...combatentes].sort((x, y) =>
        (y.initiative ?? -Infinity) - (x.initiative ?? -Infinity)); },
    setFlag: async function (ns, n, v) { this.flags[ns] ??= {}; this.flags[ns][n] = v; },
    getFlag: function (ns, n) { return this.flags?.[ns]?.[n]; } };
  for (const c of combatentes) c.parent = combate;
  game.combat = combate; game.combats.set(combate.id, combate);
  return combate;
};
const aeStatus = async (a, status, extra = {}) =>
  (await a.createEmbeddedDocuments("ActiveEffect", [{ name: status,
    disabled: false, statuses: [status],
    flags: { "shinobi-no-sho": { condicao: { id: status.slice(4) } } },
    ...extra }]))[0];

t("formula tracker usa bonus derivado (inclui Surdo -3)",
  config.includes('INITIATIVE_FORMULA = "1d8 + @derivados.iniciativaBonus"'));
{
  const a = atorBase(); const b = atorBase();
  const combate = combateStub([a, b], [12, 10]);
  await a.aplicarCondicao("surdo");
  t("aplicar Surdo ajusta 12 -> 9 sem rerolar",
    combate.combatants[0].initiative === 9
    && combate.chamadas.length === 1 && combate.chamadas[0][1] === 9);
  t("ordem recalcula: b (10) a frente de a (9)",
    combate.turns[0].actorId === b.id);
  t("bonus derivado sincronizado inclui -3",
    a._bonusIniciativaDerivado() === 4);
  await a.aplicarCondicao("acelerado");
  t("acelerado sob Surdo soma so +2 (9 -> 11)",
    combate.combatants[0].initiative === 11);
  await a.removerCondicao("acelerado");
  t("remover acelerado sob Surdo tira so +2 (11 -> 9)",
    combate.combatants[0].initiative === 9);
  await a.removerCondicao("surdo");
  t("remover Surdo devolve +3 (9 -> 12), ordem volta",
    combate.combatants[0].initiative === 12
    && combate.turns[0].actorId === a.id);
}
{
  const a = atorBase();
  const combate = combateStub([a], [9]); // rolou ja surdo
  await aeStatus(a, "sns-surdo");
  a.registrarBaseIniciativaLB?.();
  await a.removerCondicao("surdo");
  t("remover Surdo pre-rolagem devolve +3 incluido (9 -> 12)",
    combate.combatants[0].initiative === 12);
}
{
  const a = atorBase();
  const combate = combateStub([a], [12]);
  a.registrarBaseIniciativaLB?.();
  const ae = await aeStatus(a, "sns-surdo");
  const d = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("Surdo Token HUD ajusta -3 sem rerolar",
    d === -3 && combate.combatants[0].initiative === 9);
  t("delta -3 gravado no AE p/ expiracao",
    ae.flags["shinobi-no-sho"].condicao.iniciativaDelta === -3);
  const d2 = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("repetir hook nao desconta de novo", d2 === 0
    && combate.combatants[0].initiative === 9);
  await ae.delete();
  const d3 = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("remover Surdo Token HUD devolve +3",
    d3 === 3 && combate.combatants[0].initiative === 12);
}
{
  const a = atorBase();
  const combate = combateStub([a], [9]);
  combate.round = 3; combate.turn = 0;
  const [e] = await a.createEmbeddedDocuments("ActiveEffect", [{
    name: "Surdo", statuses: ["sns-surdo"],
    flags: { "shinobi-no-sho": { condicao: { id: "surdo",
      turnosVitima: 1, tipoDuracao: "penalidade", iniciativaDelta: -3,
      expiraNoFimDoTurno: { combatId: combate.id, rodada: 2,
        turno: 0, combatantId: combate.combatants[0].id,
        ancoraActorId: a.id, ancoraActorUuid: a.uuid } } } } }]);
  a.prepareData();
  await a.expirarCondicoesAncoradas(combate);
  t("expirar Surdo ancorado devolve +3 (9 -> 12)",
    !a.effects.has(e.id) && combate.combatants[0].initiative === 12);
}
console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
