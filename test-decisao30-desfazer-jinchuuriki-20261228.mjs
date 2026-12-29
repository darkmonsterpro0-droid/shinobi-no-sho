// Decisão 30 (Ricardo 2026-12-28): "Desfaz tudo" — Desfazer
// de técnica Jinchuuriki/Bijuu reverte custo + dano +
// condição nos marcados, pelo delta gravado.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => ({ ...d, update: async () => {} }) };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10, results: [{ result: 5 }] }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m), info() {} } };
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

// Área grava delta por marcado e os 7 cartões carregam.
t("area devolve efeitos gravados", docs.includes("efeitosJinchuuriki: areaJin.efeitos"));
t("cartao nomeia o que desfaz",
  docs.includes("Desfazer reverte custo, dano e condição"));
for (const tipo of ["ondaChakra", "disparoChakra", "bijuudama",
  "poDePrata", "redeDeFios", "tornadoPolvo", "selamentoPolvo"])
  t(`cartao ${tipo} grava efeitos`,
    new RegExp(`tipo: "${tipo}"[\\s\\S]{0,300}efeitosJinchuuriki`).test(docs));

// Reversão comportamental: dano volta sem passar do máximo,
// condição nova sai, pré-existente fica, sem permissão falha nomeando.
const mkAlvo = (id, nome, vit, condicoes) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id, uuid: `Actor.${id}`, name: nome,
    type: "shinobi", items: [], effects: new Map(),
    ownership: { gm: 3 }, flags: {},
    system: { recursos: {
      vitalidade: { value: vit, max: 50 },
      absorcao: { value: 1, max: 10 },
      chakra: { value: 5, max: 20 } },
      recursosEspeciais: { pk: { value: 2, max: 5 } } } });
  a._condicoes = new Set(condicoes);
  a._condicaoAtiva = (c) => a._condicoes.has(c);
  a.removerCondicao = async (c) => { a._condicoes.delete(c); };
  a.update = async (campos) => {
    for (const [k, v] of Object.entries(campos)) {
      let o = a; const partes = k.split(".");
      for (const p of partes.slice(0, -1)) o = o[p];
      o[partes.at(-1)] = v;
    } };
  game.actors.set(id, a);
  return a;
};
const alvo1 = mkAlvo("a1", "Alvo Um", 48, ["caido"]);
const alvo2 = mkAlvo("a2", "Alvo Dois", 20, ["cego"]);
const rev = await ShinobiActor._reverterEfeitosJinchuurikiChat?.([
  { atorUuid: "Actor.a1", atorId: "a1", nome: "Alvo Um",
    dano: { absorvido: 3, deltaVitalidade: 10, pkGasto: 2 },
    condicao: "caido", condicaoNova: true },
  { atorUuid: "Actor.a2", atorId: "a2", nome: "Alvo Dois",
    dano: { absorvido: 0, deltaVitalidade: 5, pkGasto: 0 },
    condicao: "cego", condicaoNova: false },
  { atorUuid: "Actor.sumiu", atorId: "sumiu", nome: "Sumiu",
    dano: { absorvido: 0, deltaVitalidade: 5, pkGasto: 0 } },
  { atorUuid: "Actor.a1", atorId: "a1", nome: "Forjado",
    dano: { absorvido: 99999, deltaVitalidade: "x", pkGasto: -3 },
    condicao: "inventada", condicaoNova: true }]);
t("reversao existe e reverte quem pode", rev?.revertidos?.length >= 2);
t("vitalidade volta sem passar do maximo",
  alvo1.system.recursos.vitalidade.value === 50);
t("absorcao e pk voltam com teto",
  alvo1.system.recursos.absorcao.value === 10
  && alvo1.system.recursosEspeciais.pk.value === 4);
t("condicao nova removida", !alvo1._condicoes.has("caido"));
t("condicao pre-existente fica", alvo2._condicoes.has("cego")
  && alvo2.system.recursos.vitalidade.value === 25);
t("sem alvo falha nomeando, sem sucesso fingido",
  rev?.falhas?.some((n) => n.includes("Sumiu")));
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
