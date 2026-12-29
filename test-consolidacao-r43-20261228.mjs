// Consolidacao R43: Acuidade Perfeita (H2 p.23, toda arma
// Acurada) no descritor de Ambidestria — antes so Acuidade
// comum + nota da tabela, katana Mediana caia em Forca.
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}), create: async () => ({}) };
globalThis.Roll = class { async evaluate() { this.total = 10; return this; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: [], actors: new Map(),
  scenes: new Map(), combats: new Map(),
  settings: { get: () => false }, combat: null, time: { worldTime: 0 } };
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
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const ator = ({ perfeita = false, acuidade = false } = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  a.items = []; a.effects = new Map();
  a.temTalentoId = (id) => perfeita && id === "acuidadePerfeita";
  a.temAptidao = (id) => acuidade && id === "acuidade";
  a._concedidoH1Vale = () => false;
  a.categoriaEfetivaArma = () => "Mediana";
  a.habilidadeEfetiva = () => 10;
  a._penalidadeUsarArma = () => 0;
  a.armaCorpoACorpoEquipada = () => null;
  return a;
};
const katana = { name: "Katana", system: {} };
t("Acuidade Perfeita: katana Mediana dano por Destreza",
  ator({ perfeita: true })._descritorAmbidestria(katana).atributoDano === "des");
t("sem acuidade: katana segue Forca",
  ator()._descritorAmbidestria(katana).atributoDano === "for");
t("Acuidade comum nao torna Mediana acurada",
  ator({ acuidade: true })._descritorAmbidestria(katana).atributoDano === "for");
console.log(`consolidacao-r43: ${ok}/${total}`);
if (ok !== total) process.exit(1);
