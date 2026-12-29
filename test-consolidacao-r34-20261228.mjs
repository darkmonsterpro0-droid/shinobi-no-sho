// Consolidacao R34 — ganchos da Frente 2 (H1 pp.42-46) no
// executor: Bolha Flutuante do Jinchuuriki custa 2 (H1 p.46),
// nao-Jinchuuriki segue 3 (GAS p.107); Aceleracao/Forca-Vapor
// do Jinchuuriki Gobi nao combinam com Manto/Modo/Forma
// (Restricao de Uso, H1 p.42 — so Ebulicao combina).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { cards.push(d); return { id: "m", update: async () => {} }; } };
globalThis.Roll = class { async evaluate() { this.total = 10; return this; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m), info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: cards, actors: new Map(),
  scenes: new Map(), combats: new Map(), settings: { get: () => true },
  combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const docs = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

const ator = ({ origem = "jinchuuriki", modo = "" } = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: "r34c", name: "Teste", type: "shinobi",
    items: [], effects: new Map(), flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 }, system: {}, _gasto: [], _flags: {} });
  a._bijuuAtivo = () => ({ nivel: 10, origem });
  a.jinchuuriki = () => ({ item: { system: { modoJinchuuriki: modo } },
    nivel: 10, bijuuId: "gobi" });
  a.temEfeito = () => true;
  a.temSopradorBolhas = () => true;
  a.temArmaduraVapor = () => true;
  a.atributo = () => 6;
  a.gastarChakra = async (c) => { a._gasto.push(c); return true; };
  a._devolverRecursoDelta = async () => {};
  a._setFlagAptidao = async (k, v) => { a._flags[k] = v; };
  a.aplicarCondicao = async () => true;
  return a;
};

// Bolha Flutuante: Jinchuuriki 2, GAS 3
let a = ator({ origem: "jinchuuriki" });
await a._rollBolhaFlutuanteInterno();
t("bolha jinchuuriki debita 2", a._gasto.join() === "2");
a = ator({ origem: "naoJinchuuriki" });
await a._rollBolhaFlutuanteInterno();
t("bolha GAS debita 3", a._gasto.join() === "3");

// Restricao de Uso Gobi: Manto/Modo/Forma recusam sem debitar
for (const modo of ["manto", "modo", "forma"]) {
  a = ator({ origem: "jinchuuriki", modo });
  const r = await a._rollAceleracaoVaporInterno();
  t(`aceleracao recusa no ${modo}`, r === null && a._gasto.length === 0);
  a = ator({ origem: "jinchuuriki", modo });
  const r2 = await a._rollForcaVaporInterno();
  t(`forca recusa no ${modo}`, r2 === null && a._gasto.length === 0);
}
// Presenca/sem modo e nao-Jinchuuriki seguem normais
a = ator({ origem: "jinchuuriki", modo: "presenca" });
t("aceleracao na presenca debita 3",
  (await a._rollAceleracaoVaporInterno())?.custo === 3);
a = ator({ origem: "naoJinchuuriki", modo: "manto" });
t("forca GAS sem restricao debita",
  (await a._rollForcaVaporInterno()) != null && a._gasto.length === 1);
t("motivo nomeia H1 p.42", avisos.some((m) => /Restri/.test(m) && /H1 p\. 42/.test(m)));
// R35: custo Jinchuuriki vem do plano Rokubi (H1 p.46,
// custo 2); GAS segue 3 no fallback. Comportamento igual.
t("fonte unica do custo da bolha por origem",
  /planoBolha\?\.custoChakra \?\? 3/.test(docs)
  && /_planoExclusivasH1\(p\.nivel\)\.rokubi\.bolhaFlutuante/
    .test(docs));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
