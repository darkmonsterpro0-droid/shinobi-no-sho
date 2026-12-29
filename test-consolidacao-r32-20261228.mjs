// Consolidacao R32 — leitura de colunas H1 p.25 (Frente 2):
// +2 em Onda/Disparo/Bijuudama, remanescente grau 2 e Potencia
// da Besta Maior sao da FORMA Bijuu, nao do Modo. O executor
// (documents.mjs) ainda somava no Modo; este teste reproduz.
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { this.total = 10; this.dice = [{ total: 10 }];
    return this; }
  async toMessage(d) { cards.push({ ...d }); return {}; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: () => false }, combat: null,
  time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const cfg = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = a;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (modo) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r32c-${++seq}`, name: "Teste",
    type: "shinobi", effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    items: [{ id: "jin1", type: "hijutsu", name: "Jinchuuriki",
      system: { hijutsuId: "jinchuuriki", nivel: 10,
        bijuu: "kyuubi", modoJinchuuriki: modo,
        efeitosEscolhidos: [], escolhaDefinida: true } }],
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: {},
      recursos: { chakra: { value: 60, max: 60 },
        vitalidade: { value: 60, max: 60 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.rollAtaque = async () => ({ total: 12 });
  game.actors.set(a.id, a);
  return a;
};
const tec = (a, id) => a.resumoJinchuuriki().tecnicas
  .find((x) => x.id === id);
const formaPotencia = (a) => a.ataquesDesarmadosDisponiveis()
  .find((x) => x.id === "potenciaBesta");

// Modo: sem +2, sem Potencia Maior (H1 p.25, coluna da Forma).
{
  const a = ator("modo");
  t("Modo: Onda sem +2", tec(a, "ondaChakra").danoBase
    === cfg.danoBaseOndaChakra(10));
  t("Modo: Disparo sem +2", tec(a, "disparoChakra").danoBase
    === cfg.danoBaseDisparoChakra(10));
  t("Modo: Bijuudama sem +2", tec(a, "bijuudama").danoBase
    === cfg.danoBaseBijuudama(10));
  t("Modo: Potencia Maior 0 na forma desarmada",
    formaPotencia(a).bonusMaior === 0);
  const r = await a.rollPotenciaBesta();
  t("Modo: rollPotenciaBesta sem Maior", r?.bonusMaior === 0);
}
// Forma: +2 e Potencia Maior presentes.
{
  const a = ator("forma");
  const maior = cfg.bonusPotenciaBestaMaior(10,
    a.bijuuJinchuuriki()?.caudas ?? 0);
  t("Forma: Onda com +2", tec(a, "ondaChakra").danoBase
    === cfg.danoBaseOndaChakra(10) + 2);
  t("Forma: Bijuudama com +2", tec(a, "bijuudama").danoBase
    === cfg.danoBaseBijuudama(10) + 2);
  t("Forma: Potencia Maior soma", maior > 0
    && formaPotencia(a).bonusMaior === maior);
  const r = await a.rollPotenciaBesta();
  t("Forma: rollPotenciaBesta com Maior", r?.bonusMaior === maior);
}
console.log(`consolidacao-r32: ${ok}/${total}`);
if (ok !== total) process.exit(1);
