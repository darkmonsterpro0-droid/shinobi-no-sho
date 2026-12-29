// Consolidacao R33 — ganchos entre frentes:
// F2 separou Nekozume/Sangoshou/Vulcao do Jinchuuriki (H1) das
// versoes GAS de nao-Jinchuuriki, mas _fontePoderBijuu so
// reconhecia efeitosCompartilhados: o executor recusava o
// Jinchuuriki Nibi/Sanbi/Yonbi. Sangoshou e SO Modo (H1 p.37),
// nao Modo/Forma. F3: Congelamento sem motivo exposto (H1 p.19).
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { cards.push({ ...d }); return {}; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage(d) { cards.push({ ...d }); return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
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
const { estadoGateH1, gateH1Bloqueia } =
  await import("./module/localizar-motivo.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = a;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (items = []) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r33c-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      habilidades: { cc: { base: 10, outro: 0 },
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
  a.ataques = [];
  a.rollAtaque = async (hab, opts) => {
    a.ataques.push({ hab, opts }); return { total: 12 }; };
  a.rollTeste = async (prec, label, dif) =>
    ({ sucesso: true, prec, label, dif });
  game.actors.set(a.id, a);
  return a;
};
const jin = (bijuu, nivel, modo) => ator([{ id: `jin${++seq}`,
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } }]);
const chakra = (a) => a.system.recursos.chakra.value;

// Nekozume Jinchuuriki Nibi Nv4 (H1 p.35): Livre, custo 0,
// dano da Potencia da Besta (Maior na Forma), tipo corte.
{
  const a = jin("nibi", 4, "forma");
  const esperado = a.danoBasePotenciaBesta()
    + a._bonusPotenciaMaiorAtual();
  const r = await a.rollNekozume();
  t("Nekozume Jinchuuriki rola sem debitar, dano Potencia+Maior",
    r?.danoBase === esperado && chakra(a) === 60);
  t("Nekozume Jinchuuriki corte + forma p/ critico gratis",
    a.ataques.at(-1)?.opts?.tipoDano === "Corte"
    && a.ataques.at(-1)?.opts?.formaDesarmadaId === "nekozume");
  const forma = a.ataquesDesarmadosDisponiveis()
    .find((f) => f.id === "nekozume");
  t("forma Nekozume Jinchuuriki custo 0 fonte H1 dano Potencia",
    forma?.custoChakra === 0 && /H1 p\. 35/.test(forma?.fonte ?? "")
    && forma?.danoBase === esperado);
  t("selecionar Nekozume Jinchuuriki nao debita",
    await a.selecionarAtaqueDesarmado("nekozume") === true
    && chakra(a) === 60);
  const b = jin("nibi", 3, "modo");
  t("Nekozume Jinchuuriki Nv3 recusa sem debitar",
    await b.rollNekozume() === null && chakra(b) === 60);
}
// Sangoshou Jinchuuriki Sanbi (H1 p.37): SO Modo Bijuu.
{
  const a = jin("sanbi", 5, "modo");
  const r = await a.rollSangoshou();
  t("Sangoshou Jinchuuriki no Modo rola e debita nivel",
    r?.custo === 5 && chakra(a) === 55);
  const b = jin("sanbi", 5, "forma");
  t("Sangoshou Jinchuuriki na Forma recusa (so Modo) sem debitar",
    await b.rollSangoshou() === null && chakra(b) === 60);
}
// Vulcao Jinchuuriki Yonbi Nv10 (H1 p.40): exige Forma.
{
  const a = jin("yonbi", 10, "forma");
  const r = await a.rollVulcao();
  t("Vulcao Jinchuuriki na Forma rola e debita nivel",
    r?.danoBase > 0 && chakra(a) === 50);
  const b = jin("yonbi", 10, "modo");
  t("Vulcao Jinchuuriki no Modo recusa sem debitar",
    await b.rollVulcao() === null && chakra(b) === 60);
}
// Congelamento (H1 p.19): motivo exposto, estado nomeia a
// falta, passiva nao bloqueia botao.
{
  const a = ator([]);
  const motivo = a._motivoPreRequisitoH1("congelamento");
  t("Congelamento sem Hyouton 6 nomeia falta e fonte",
    /Hyouton Nv 6/.test(motivo ?? "") && /H1 p\. 19/.test(motivo ?? ""));
  t("estadoGateH1 Congelamento nomeia falta, sem bloquear",
    /Hyouton/.test(estadoGateH1(a, "congelamento"))
    && gateH1Bloqueia(a, "congelamento") === false);
  const b = ator([{ id: `yuki${++seq}`, type: "hijutsu",
    name: "Yuki", system: { claId: "yuki", nivel: 6,
      efeitosEscolhidos: ["hyouton"] } }]);
  t("Congelamento com Hyouton 6 sem motivo/estado",
    b._motivoPreRequisitoH1("congelamento") === null
    && estadoGateH1(b, "congelamento") === "");
}
console.log(`consolidacao-r33: ${ok}/${total}`);
if (ok !== total) process.exit(1);
