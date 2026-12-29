// Frente 1 R28 2026-12-28 — entrar depois age na rodada seguinte
// (LB p.254 "Juntando-se a uma Luta"), sincronizar outras fontes
// de bônus de iniciativa sem rerolar (LB p.253; Shikakyu +2 LB
// p.165, modos Hachimon/Armadura de Raios) reusando o delta da
// R27. Surdo -3 NÃO sincroniza (pendência do Ricardo).
// Antes: createCombatant não marcava entrada tardia (combatente
// agia/tickava na rodada da entrada); Shikakyu não mexia no
// tracker; modo gravava a flag ANTES de marcar a condição, então
// o "antes" do delta já incluía o bônus e o tracker ficava velho.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true };
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: () => false }, combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const doc = readFileSync(new URL("./module/documents.mjs",
  import.meta.url), "utf8");
const main = readFileSync(new URL("./module/main.mjs",
  import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (obj, u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = obj;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v;
  }
};
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r28-${++seq}`, name: `Teste${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 8, derivados: { iniciativaBonus: 7 },
      atributos: { agi: { valor: 5 }, vig: { valor: 10 } },
      habilidades: {}, pericias: {},
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.getFlag = (ns, nome) => a.flags?.[ns]?.[nome];
  // Derivado simulado igual ao data/actor.mjs: base 7 +
  // max(hachimon, condição/armadura) + shikakyu 2 + surdo -3.
  a.prepareData = () => {
    const modos = a.flags["shinobi-no-sho"].modos ?? {};
    const st = [...a.effects.values()]
      .filter((e) => e.disabled !== true)
      .flatMap((e) => [...(e.statuses ?? [])]);
    const hach = modos.hachimon?.ativo
      ? ((modos.hachimon.nivel ?? 1) >= 7 ? 4 : 2) : 0;
    const cond = st.includes("sns-superAcelerado") ? 4
      : (st.includes("sns-acelerado") || modos.armaduraDeRaios?.ativo)
        ? 2 : 0;
    const acelerado = Math.max(hach, cond);
    const shikakyu = [...a.effects.values()].some((e) => {
      const ep = e.flags?.["shinobi-no-sho"]?.efeitoPoder;
      return e.disabled !== true && ep?.efeitoId === "shikakyuNoJutsu"
        && (!ep?.origem?.actorId || ep.origem.actorId === a.id);
    }) ? 2 : 0;
    const surdo = st.includes("sns-surdo") ? -3 : 0;
    a.system.derivados.iniciativaBonus = 7 + acelerado + shikakyu + surdo;
    a.system.derivados.iniciativaComposicao = { agilidade: 5,
      prontidao: 2, acelerado, surdo, shikakyu, diligente: 0 };
  };
  a.createEmbeddedDocuments = async (_tipo, lista) => lista.map((d) => {
    const e = { ...d, id: `ef${++seq}`,
      statuses: new Set(d.statuses ?? []) };
    e.update = async (u) => aplicarUpdate(e, u);
    e.delete = async () => { a.effects.delete(e.id); };
    a.effects.set(e.id, e);
    return e;
  });
  game.actors.set(a.id, a);
  return a;
};
const combateStub = (atores, { round = 2, turn = 1,
  iniciativas = [] } = {}) => {
  const combatentes = atores.map((actor, i) => ({
    id: `cbt-${actor.id}`, actorId: actor.id, actor,
    initiative: iniciativas[i] ?? null, flags: {},
    update: async function (u) { aplicarUpdate(this, u); } }));
  const combate = { id: `combate-${++seq}`, active: true, round, turn,
    started: round >= 1,
    turns: combatentes, combatants: combatentes,
    flags: {},
    setInitiative: async (id, v) => {
      const c = combatentes.find((x) => x.id === id);
      if (c) c.initiative = v; },
    setFlag: async function (ns, nome, valor) {
      this.flags[ns] ??= {}; this.flags[ns][nome] = valor; },
    getFlag: function (ns, nome) { return this.flags?.[ns]?.[nome]; } };
  for (const c of combatentes) c.parent = combate;
  game.combat = combate;
  game.combats.set(combate.id, combate);
  return combate;
};

// --- 1. Entrar depois = rodada seguinte (LB p.254) ---
{
  const a = atorBase(); const b = atorBase();
  const combate = combateStub([a, b], { round: 3, turn: 0,
    iniciativas: [15, null] });
  const cbt = combate.combatants[1];
  const antes = cards.length;
  const r = await ShinobiActor.marcarEntradaTardiaLB?.(cbt, combate);
  t("entrada tardia marca ageAPartirRodada = rodada+1",
    r?.marcado === true
    && cbt.flags["shinobi-no-sho"]?.entradaTardia?.ageAPartirRodada === 4
    && cbt.flags["shinobi-no-sho"]?.entradaTardia?.combatId === combate.id);
  t("entrada tardia posta 1 card só Alvo (speaker do ator)",
    cards.length === antes + 1
    && cards.at(-1).speaker?.actor === b.id
    && cards.at(-1).content.includes("Alvo:")
    && cards.at(-1).content.includes("rodada seguinte")
    && !cards.at(-1).content.includes("Atacante:"));
  const r2 = await ShinobiActor.marcarEntradaTardiaLB?.(cbt, combate);
  t("repetir entrada tardia não posta 2º card (idempotente)",
    r2?.jaMarcado === true && cards.length === antes + 1);
  // Início de turno na rodada da entrada não ticka/processa.
  const processou = await b.processarInicioTurnoCombate(combate, cbt);
  t("início de turno na rodada da entrada não processa",
    processou === false);
  combate.round = 4;
  const processou2 = await b.processarInicioTurnoCombate(combate, cbt);
  t("na rodada seguinte o início de turno processa",
    processou2 === true);
}
{
  // Combate não iniciado (rodada 0): montar tracker não é entrar depois.
  const a = atorBase();
  const combate = combateStub([a], { round: 0, turn: 0 });
  const r = await ShinobiActor.marcarEntradaTardiaLB?.(
    combate.combatants[0], combate);
  t("rodada 0 não marca entrada tardia",
    !r?.marcado
    && !combate.combatants[0].flags["shinobi-no-sho"]?.entradaTardia);
  t("main liga marcarEntradaTardiaLB no createCombatant",
    main.includes("marcarEntradaTardiaLB"));
}

// --- 2. Shikakyu +2 sincroniza sem rerolar (LB pp.165/253) ---
{
  const a = atorBase();
  const combate = combateStub([a], { iniciativas: [12] });
  a.flags["shinobi-no-sho"].ultimaIniciativa = 12;
  // Aplicar pelo caminho do AE (hook create / executor): +2.
  const [ae] = await a.createEmbeddedDocuments("ActiveEffect", [{
    name: "Shikakyu", disabled: false,
    flags: { "shinobi-no-sho": { efeitoPoder: {
      efeitoId: "shikakyuNoJutsu", origem: { actorId: a.id } } } } }]);
  const delta = await a.sincronizarIniciativaShikakyuLB?.(ae, "create");
  t("Shikakyu aplicado soma +2 no tracker sem rerolar",
    delta === 2 && combate.combatants[0].initiative === 14
    && a.flags["shinobi-no-sho"].ultimaIniciativa === 14);
  // Segundo AE igual não soma de novo (bônus é binário no derivado).
  const [ae2] = await a.createEmbeddedDocuments("ActiveEffect", [{
    name: "Shikakyu 2", disabled: false,
    flags: { "shinobi-no-sho": { efeitoPoder: {
      efeitoId: "shikakyuNoJutsu", origem: { actorId: a.id } } } } }]);
  const delta2 = await a.sincronizarIniciativaShikakyuLB?.(ae2, "create");
  t("segundo AE Shikakyu não duplica o +2",
    delta2 === 0 && combate.combatants[0].initiative === 14);
  await ae2.delete();
  const delta3 = await a.sincronizarIniciativaShikakyuLB?.(ae2, "delete");
  t("apagar o AE duplicado não tira o +2 (outro vigente)",
    delta3 === 0 && combate.combatants[0].initiative === 14);
  await ae.delete();
  const delta4 = await a.sincronizarIniciativaShikakyuLB?.(ae, "delete");
  t("encerrar Shikakyu tira o +2 do tracker",
    delta4 === -2 && combate.combatants[0].initiative === 12);
  t("main liga sincronizarIniciativaShikakyuLB nos hooks de AE",
    main.includes("sincronizarIniciativaShikakyuLB"));
  // AE alheio (origem de outro ator) não soma no derivado nem no tracker.
  const [aeAlheio] = await a.createEmbeddedDocuments("ActiveEffect", [{
    name: "Shikakyu alheio", disabled: false,
    flags: { "shinobi-no-sho": { efeitoPoder: {
      efeitoId: "shikakyuNoJutsu", origem: { actorId: "outro" } } } } }]);
  const delta5 = await a.sincronizarIniciativaShikakyuLB?.(aeAlheio, "create");
  t("AE Shikakyu de origem alheia não cunha +2",
    delta5 === 0 && combate.combatants[0].initiative === 12);
}

// --- 3. Modos sincronizam (flag gravada antes da condição) ---
{
  const a = atorBase();
  a.temTalentoId = (id) => id === "armaduraDeRaiosNivel1";
  // R38: Armadura exige Nintaijutsu 5 + Espírito 6 (H1 pp.64-65).
  a.nivelHijutsu = () => 5; a.system.atributos.esp = { valor: 6 };
  const combate = combateStub([a], { iniciativas: [11] });
  const r = await a.ativarModo("armaduraDeRaios", { silencioso: true });
  t("ativar Armadura de Raios soma +2 no tracker",
    r?.ok === true && combate.combatants[0].initiative === 13);
  const r2 = await a.desativarModo("armaduraDeRaios",
    { silencioso: true });
  t("desativar Armadura de Raios tira o +2 (sem dobrar)",
    r2?.ok === true && combate.combatants[0].initiative === 11);
}
{
  const a = atorBase();
  a.nivelHachimon = () => 8;
  const combate = combateStub([a], { iniciativas: [10] });
  const r = await a.ativarModo("hachimon",
    { nivel: 1, silencioso: true });
  t("abrir Hachimon soma +2 no tracker",
    r?.ok === true && combate.combatants[0].initiative === 12);
  const r2 = await a.ativarModo("hachimon",
    { nivel: 7, silencioso: true });
  t("subir p/ super acelerado soma só o delta +2",
    r2?.ok === true && combate.combatants[0].initiative === 14);
  const r3 = await a.desativarModo("hachimon", { silencioso: true });
  t("fechar Hachimon tira os +4 uma vez só",
    r3?.ok === true && combate.combatants[0].initiative === 10);
}
{
  // Sem iniciativa rolada, modo não cunha valor no tracker.
  const a = atorBase();
  a.temTalentoId = (id) => id === "armaduraDeRaiosNivel1";
  // R38: Armadura exige Nintaijutsu 5 + Espírito 6 (H1 pp.64-65).
  a.nivelHijutsu = () => 5; a.system.atributos.esp = { valor: 6 };
  const combate = combateStub([a], { iniciativas: [null] });
  await a.ativarModo("armaduraDeRaios", { silencioso: true });
  t("sem iniciativa rolada o modo não cunha valor",
    combate.combatants[0].initiative === null);
}

// --- 4. Surdo -3 sincroniza (decisao 7, LB pp.253/278) ---
{
  const a = atorBase();
  const combate = combateStub([a], { iniciativas: [12] });
  await a.aplicarCondicao("surdo");
  t("aplicar Surdo ajusta -3 sem rerolar (12 -> 9)",
    combate.combatants[0].initiative === 9);
  await a.aplicarCondicao("acelerado");
  t("acelerado sob Surdo soma só +2 (9 -> 11)",
    combate.combatants[0].initiative === 11);
  await a.removerCondicao("acelerado");
  t("remover acelerado sob Surdo tira só +2 (11 -> 9)",
    combate.combatants[0].initiative === 9);
  await a.removerCondicao("surdo");
  t("remover Surdo devolve +3 (9 -> 12)",
    combate.combatants[0].initiative === 12);
}

// --- 5. Vizinhos: gate/trava dos executores tocados ---
{
  const a = atorBase();
  a.temTalentoId = (id) => id === "armaduraDeRaiosNivel1";
  // R38: Armadura exige Nintaijutsu 5 + Espírito 6 (H1 pp.64-65).
  a.nivelHijutsu = () => 5; a.system.atributos.esp = { valor: 6 };
  combateStub([a], { iniciativas: [11] });
  const estranho = { isGM: false, id: "estranho", active: true };
  game.users.set("estranho", estranho);
  game.user = estranho;
  const r = await a.ativarModo("armaduraDeRaios", { silencioso: true });
  game.user = gm;
  t("estranho não ativa modo alheio (gate dono/mestre)",
    r?.ok === false);
  t("aplicarEfeitoPoder segue com gate+trava (texto)",
    doc.includes("_gateBotaoChat(origem")
    && doc.includes("_comTravaChat(msg, \"aplicarEfeitoPoder\""));
}

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
