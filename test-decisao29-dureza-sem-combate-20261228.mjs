// Decisão 29 (Ricardo 2026-12-28): dureza extra da Defesa
// Ativa/Karamatsu fora de combate expira sozinha — vale só
// contra aquele ataque, cartão nomeia, mesa não acompanha.
// Em combate segue até o fim do turno do atacante (carimbo).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => ({ ...d, update: async () => {} }) };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: [], actors: new Map(),
  scenes: new Map(), combats: new Map(),
  settings: { get: () => false }, combat: null,
  time: { worldTime: 0 } };
class CampoStub { constructor(o) { Object.assign(this, o); } }
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) },
  data: { fields: new Proxy({}, { get: () => CampoStub }) },
  abstract: { TypeDataModel: class { prepareDerivedData() {} } } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const docs = ler("./module/documents.mjs");
// Cartão não manda mais a mesa acompanhar a dureza extra.
t("sem 'mesa acompanha' p/ dureza no fluxo",
  !docs.includes("sem combate ativo/permissão p/ gravar, a mesa acompanha"));
t("sem 'mesa acompanha' no clique direto",
  !docs.includes("no clique direto a mesa acompanha"));
t("cartão nomeia expiração fora de combate",
  docs.includes("expira sozinha fora de combate"));
t("sem permissão avisa nomeando, sem fantasma",
  docs.includes("não foi gravada") && docs.includes("não vale depois deste ataque"));
// Leitura: flag sem combate não vale; com carimbo do turno vale.
const a = Object.create(ShinobiActor.prototype);
Object.assign(a, { id: "d29", name: "Teste", type: "shinobi",
  items: [], effects: new Map(), ownership: { gm: 3 },
  flags: { "shinobi-no-sho": { durezaDefesaTecnica:
    { valor: 8, fonte: "karamatsuNoMai", combatId: "c1",
      round: 1, turn: 0 } } },
  system: { atributos: { vig: { valor: 10 }, esp: { valor: 10 } } } });
a.temTalentoId = (id) => id === "karamatsuNoMai";
a.atributo = (k) => a.system.atributos[k].valor;
globalThis.game.combat = null;
t("sem combate, dureza gravada não vale", a._durezaDefesaTecnicaExtra() === 0);
globalThis.game.combat = { id: "c1", round: 1, turn: 1 };
t("turno seguinte, expirou", a._durezaDefesaTecnicaExtra() === 0);
globalThis.game.combat = { id: "c1", round: 1, turn: 0 };
t("turno do atacante, vale", a._durezaDefesaTecnicaExtra() === 8);
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
