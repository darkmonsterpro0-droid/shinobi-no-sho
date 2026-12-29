// Frente 1 R31 2026-12-28 — ganchos R30 lado executor:
// (1) capanga Parceiro na falha automatica (LB p.281: comum falha
// sempre; Parceiro so se dito explicitamente; Vit maior so
// declarada) via planoCapanga da R30 F2; (2) consumidores dos
// planos puros planoPlanejamentoCombateLB (p.282, registrar sem
// criar ator) e planoMissaoLB (pp.286-287, rank efetivo D->C no
// credito existente, sem economia nova); (3) vizinhos: card da
// falha de capanga respeita messageMode, dureza sem card nao
// afirma ok, fontes de camuflagem forjadas nao empilham dado da
// mesma origem, mais-grave nao apaga AE de outro ator.
// Antes: todo capanga falhava (Parceiro idem), planos sem
// consumidor, card publico vazando rolagem cega, ok sem card.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
let falharProximoCard = false;
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => {
    if (falharProximoCard) { falharProximoCard = false;
      throw new Error("chat fora do ar"); }
    const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
let dadosFila = [];
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { const v = dadosFila.length ? dadosFila.shift() : 10;
    this.total = v; this.dice = [{ total: v }]; return this; }
  async toMessage(d) { cards.push({ ...d, id: `roll${cards.length + 1}` });
    return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
let messageMode = "public";
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: (_ns, k) => k === "messageMode" ? messageMode : false },
  combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const doc = readFileSync(new URL("./module/documents.mjs",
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
  Object.assign(a, { id: `r31-${++seq}`, name: `Teste${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 8, derivados: {}, ryos: 0, ryosGuardados: 0,
      atributos: { agi: { valor: 5 }, vig: { valor: 10 },
        for: { valor: 6 }, des: { valor: 6 }, esp: { valor: 6 },
        int: { valor: 6 }, per: { valor: 6 } },
      habilidades: {}, pericias: {},
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.getFlag = (ns, nome) => a.flags?.[ns]?.[nome];
  a.createEmbeddedDocuments = async (_tipo, lista) => lista.map((d) => {
    const e = { ...d, id: `ef${++seq}`, parent: a,
      statuses: new Set(d.statuses ?? []) };
    e.update = async (u) => aplicarUpdate(e, u);
    e.delete = async () => { a.effects.delete(e.id); };
    a.effects.set(e.id, e);
    return e;
  });
  game.actors.set(a.id, a);
  return a;
};
const capanga = (pdmExtra = {}) => atorBase({ type: "npc",
  system: { nivel: 7, derivados: {}, ryos: 0, ryosGuardados: 0,
    pdm: { modo: "capanga", estilo: "", ...pdmExtra },
    atributos: { agi: { valor: 5 }, vig: { valor: 10 },
      for: { valor: 6 }, des: { valor: 6 }, esp: { valor: 6 },
      int: { valor: 6 }, per: { valor: 6 } },
    habilidades: {}, pericias: {},
    recursos: { chakra: { value: 50, max: 50 },
      vitalidade: { value: 1, max: 1 } },
    recursosEspeciais: {} } });

// --- Consolidacao R31: ficha NPC (F3) grava flags pdmCapanga;
// executor (F1) precisa ler a MESMA declaracao (LB p.281). ---
{
  const c = capanga();
  c.flags["shinobi-no-sho"].pdmCapanga = { parceiro: true,
    vitalidadeDeclarada: 12, falhaExplicita: false };
  const decl = c._declaracaoCapangaLB();
  t("ficha pdmCapanga: Parceiro lido pelo executor",
    decl.parceiro === true && decl.vitalidadeDeclarada === 12
    && decl.falhaExplicita === false);
  t("ficha pdmCapanga: Parceiro nao falha automaticamente",
    c._capangaFalhaAutomaticaLB() === false);
  const c2 = capanga();
  c2.flags["shinobi-no-sho"].pdmCapanga = { parceiro: true,
    falhaExplicita: true };
  t("ficha pdmCapanga: falha explicita vale",
    c2._capangaFalhaAutomaticaLB() === true);
  const c3 = capanga();
  c3.flags["shinobi-no-sho"].pdmCapanga = { parceiro: "sim",
    vitalidadeDeclarada: "99" };
  const d3 = c3._declaracaoCapangaLB();
  t("ficha pdmCapanga forjada nao cunha",
    d3.parceiro === false && d3.vitalidadeDeclarada === null
    && c3._capangaFalhaAutomaticaLB() === true);
  // Ficha desmarcada (false gravado) vence declaracao por macro:
  // o estado visivel na ficha e a verdade da mesa.
  const c4 = capanga();
  await c4.declararCapangaParceiroLB({ parceiro: true,
    vitalidadeDeclarada: 12 });
  c4.flags["shinobi-no-sho"].pdmCapanga = { parceiro: false };
  t("ficha desmarcada vence macro",
    c4._declaracaoCapangaLB().parceiro === false);
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
