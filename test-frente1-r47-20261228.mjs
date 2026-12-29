// Frente 1 R47 2026-12-28 — consumir planoHebiNinpou (H2
// pp.38-40: curto 5+1/Esp, tamanho 1m/Esp, Dif +1) no
// executor/preview/card/consequencia, espelho do Kumo R46;
// Intimidar do Yamata (H2 pp.40-42) no Infligir Medo; posse
// de aptidao restrita escolhida so no container (gancho R46).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d,
      id: `msg${cards.length + 1}`, author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { this.total = 10; this.dice = [{ total: 10 }];
    return this; }
  async toMessage(d) { cards.push({ ...d }); return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(String(m)),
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
const { efeitoClaHijutsuVisivel, efeitosDeHijutsu,
  estadoEscolhaHijutsu } = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = a;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (items = [], extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r47-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": { ...(extra.flags ?? {}) } },
    ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false }, kuchiyose: {},
      atributos: { for: { valor: 4 }, des: { valor: 12 },
        agi: { valor: 6 }, per: { valor: 12 },
        int: { valor: 6 }, vig: { valor: 10 },
        esp: { valor: extra.esp ?? 8 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { procurar: { valor: 6, pontos: 3, outro: 0 },
        prontidao: { valor: 6, pontos: 3, outro: 0 },
        concentracao: { valor: 0, pontos: 0, outro: 0 } },
      recursos: { chakra: { value: extra.chakra ?? 50, max: 80 },
        vitalidade: { value: 50, max: 80 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.createEmbeddedDocuments = async (tipo, docs) => {
    const criados = docs.map((d) => ({ ...d, id: `item${++seq}` }));
    if (tipo === "Item") a.items.push(...criados);
    return criados; };
  game.actors.set(a.id, a);
  return a;
};
const talento = (id, extra = {}) => ({ id: `t${++seq}`,
  type: "talento", name: id,
  system: { aptidaoId: id, talentoId: id, ...extra } });
const container = (hijutsuId, nivel, efeitos) => ({ id: `c${++seq}`,
  type: "hijutsu", name: hijutsuId,
  system: { hijutsuId, nivel, efeitosEscolhidos: efeitos,
    escolhaDefinida: true } });
const hebi = (nivel, efeitos) =>
  container("hebinomichi", nivel, efeitos);
const chakra = (a) => a.system.recursos.chakra.value;
const doc = ler("./module/documents.mjs");

// 1. Hebi Ninpou (H2 pp.38-40): Esp 8, nivel usado 6.
// Restringente Dif comum 9+6+4=19, +1 Hebi = 20; alcance
// curto 5+8=13; tamanho 8; dureza comum 6+4=10.
{
  const a = ator([hebi(6, ["restringente", "algemar",
    "venenoso", "orbe", "infligirMedo", "bracosDeSerpente"])]);
  const antes = cards.length;
  const r = await a.usarEfeitoClaHijutsu("restringente",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Hebi Restringente usa e debita nivel usado",
    r?.ok === true && chakra(a) === 44);
  t("Hebi Dif +1 do plano (20) e Esp relido",
    r?.hebiNumeros?.difResistencia === 20
    && r?.hebiNumeros?.espirito === 8);
  t("Hebi alcance curto/tamanho/dureza comum",
    r?.hebiNumeros?.alcanceMetros === 13
    && r?.hebiNumeros?.tamanhoMaximoMetros === 8
    && r?.hebiNumeros?.dureza === 10);
  const card = cards.at(-1);
  t("card Hebi mostra numeros (sem Ator)",
    cards.length === antes + 1
    && /Hebi Ninpou \(H2 pp\. 38–40\)/.test(card?.content ?? "")
    && /Dif de resistência <strong>20<\/strong>/.test(card?.content ?? "")
    && !/Ator:/.test(card?.content ?? ""));
  t("flag do card carrega hebiNumeros p/ aplicar",
    card?.flags?.["shinobi-no-sho"]?.hebiNumeros?.difResistencia === 20);
  // Algemar/Venenoso (permitidos completados R46) no clique.
  const ra = await a.usarEfeitoClaHijutsu("algemar",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Hebi Algemar usa com numeros (sem Dif inventada)",
    ra?.ok === true && ra?.hebiNumeros?.alcanceMetros === 13
    && ra?.hebiNumeros?.difResistencia === null);
  const rv = await a.usarEfeitoClaHijutsu("venenoso",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Hebi Venenoso usa com numeros do plano",
    rv?.ok === true && rv?.hebiNumeros?.alcanceMetros === 13);
  const ro = await a.usarEfeitoClaHijutsu("orbe",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Hebi Orbe dano base pelo Espirito (6+4)",
    ro?.ok === true && ro?.hebiNumeros?.danoBase === 10);
  // Opts forjadas nao cunham Hebi em outro container.
  const d = ator([container("dokujutsu", 6, ["orbe"])]);
  const rd = await d.usarEfeitoClaHijutsu("orbe",
    { semDialogoUso: true, nivelUsadoHud: 6, hebi: true,
      espirito: 99 });
  t("opts forjadas nao cunham Hebi em outro container",
    rd?.ok === true && !rd?.hebiNumeros);
  // Preview = executor (mesma fonte no dialogo/meta).
  t("preview consome planoHebi (fonte unica)",
    doc.includes("_numerosHebiNinpouComPlanos(")
    && (doc.match(/_numerosHebiNinpou/g) ?? []).length >= 4);
  // Gate dono/mestre segue no caminho Hebi.
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    const rg = await a.usarEfeitoClaHijutsu("restringente",
      { semDialogoUso: true, nivelUsadoHud: 6 });
    t("gate dono/mestre no uso Hebi", rg?.ok === false);
  } finally { game.user = userAntes; }
}

// 2. Infligir Medo (H2 pp.39-40) + Intimidar Yamata
// (pp.41-42): Dif comum 9+5+4=18, +1 Hebi, -2 (1 alvo)
// = 17; Yamata Nv1 Enorme Intimidar +1 = 18; Nv2 Imenso
// +2 = 19. Custo = nivel usado (5).
{
  const a = ator([hebi(6, ["infligirMedo"])]);
  const r = await a.usarEfeitoClaHijutsu("infligirMedo",
    { semDialogoUso: true, nivelUsadoHud: 5 });
  t("Infligir Medo usa, custo = nivel usado",
    r?.ok === true && chakra(a) === 45);
  t("Infligir Dif 17 (comum+1 Hebi-2) sem Yamata",
    r?.hebiNumeros?.difResistencia === 17
    && r?.hebiNumeros?.bonusIntimidarYamata === 0);
  t("card Infligir mostra Dif e alcance curto do Hebi",
    /Dif de resistência <strong>17<\/strong>/.test(cards.at(-1)?.content ?? "")
    && /alcance curto 13 m/.test(cards.at(-1)?.content ?? ""));
  // Yamata Nv1 ativo (posse talento + modo gravado).
  const b = ator([hebi(6, ["infligirMedo"]),
    talento("yamataNoJutsu", { nivel: 1 })],
    { flags: { modos: { yamataNoJutsu: { ativo: true, nivel: 1 } } } });
  const rb = await b.usarEfeitoClaHijutsu("infligirMedo",
    { semDialogoUso: true, nivelUsadoHud: 5 });
  t("Yamata Nv1 soma Intimidar Enorme +1 (Dif 18)",
    rb?.ok === true && rb?.hebiNumeros?.difResistencia === 18
    && rb?.hebiNumeros?.bonusIntimidarYamata === 1);
  t("card nomeia Intimidar do Yamata",
    /Intimidar/.test(cards.at(-1)?.content ?? ""));
  // Yamata Nv2 Imenso +2.
  const c = ator([hebi(7, ["infligirMedo"]),
    talento("yamataNoJutsu", { nivel: 2 })],
    { flags: { modos: { yamataNoJutsu: { ativo: true, nivel: 2 } } } });
  const rc = await c.usarEfeitoClaHijutsu("infligirMedo",
    { semDialogoUso: true, nivelUsadoHud: 5 });
  t("Yamata Nv2 soma Intimidar Imenso +2 (Dif 19)",
    rc?.ok === true && rc?.hebiNumeros?.difResistencia === 19
    && rc?.hebiNumeros?.bonusIntimidarYamata === 2);
  // Modo forjado sem posse nao cunha Intimidar.
  const d = ator([hebi(6, ["infligirMedo"])],
    { flags: { modos: { yamataNoJutsu: { ativo: true, nivel: 2 } } } });
  const rd = await d.usarEfeitoClaHijutsu("infligirMedo",
    { semDialogoUso: true, nivelUsadoHud: 5, yamata: true });
  t("modo Yamata forjado sem posse nao cunha bonus",
    rd?.ok === true && rd?.hebiNumeros?.difResistencia === 17
    && rd?.hebiNumeros?.bonusIntimidarYamata === 0);
  // Posse sem modo ativo nao soma.
  const e = ator([hebi(6, ["infligirMedo"]),
    talento("yamataNoJutsu", { nivel: 2 })]);
  const re = await e.usarEfeitoClaHijutsu("infligirMedo",
    { semDialogoUso: true, nivelUsadoHud: 5 });
  t("Yamata possuido mas inativo nao soma Intimidar",
    re?.ok === true && re?.hebiNumeros?.difResistencia === 17);
}

// 3. Aplicar recalcula da ficha (flag forjada nao cunha):
// Infligir com Yamata Nv1 na ficha, flag diz Dif 99.
{
  const origem = ator([hebi(6, ["infligirMedo"]),
    talento("yamataNoJutsu", { nivel: 1 })],
    { flags: { modos: { yamataNoJutsu: { ativo: true, nivel: 1 } } } });
  const alvo = ator([]);
  alvo.name = "Alvo";
  game.user.targets = new Set([{ actor: alvo }]);
  try {
    const msg = { id: `msg${++seq}`, author: gm,
      flags: { "shinobi-no-sho": { tipo: "efeito-poder-aplicavel",
        atorId: origem.id, atorUuid: origem.uuid,
        nome: "Infligir Medo", efeitoId: "infligirMedo",
        origemTipo: "hijutsu", origemId: "hebinomichi",
        nivelUsado: 5, custoChakra: 5,
        hebiNumeros: { difResistencia: 99,
          bonusIntimidarYamata: 99 } } },
      update: async () => {} };
    cards.push(msg);
    const r = await ShinobiActor.aplicarEfeitoPoderChat(msg);
    const texto = cards.slice(-3).map((x) => x.content ?? "").join(" ");
    t("aplicar Infligir Dif recalculada 18 (flag 99 nao cunha)",
      r?.resultadosConseq?.[0]?.dif === 18 && !/99/.test(texto));
  } finally { game.user.targets = new Set(); }
}

// 4. Posse so no container (gancho R46): Ouro/Olho escolhidos
// no Gorudogumo sem talento passam no catalogo e no executor;
// nao escolhidos seguem barrados.
{
  const gorudo = container("gorudogumo", 6,
    ["ouroPegajoso", "olhoDeAranha", "criarArma"]);
  const efeitos = efeitosDeHijutsu("gorudogumo");
  const ouro = efeitos.find((e) => e.id === "ouroPegajoso");
  const olho = efeitos.find((e) => e.id === "olhoDeAranha");
  const criar = efeitos.find((e) => e.id === "criarArma");
  const posse = { talentos: [], legado: false, container: gorudo };
  t("catalogo: Ouro escolhido so no container visivel",
    efeitoClaHijutsuVisivel(ouro, posse) === true);
  t("catalogo: Olho escolhido so no container visivel",
    efeitoClaHijutsuVisivel(olho, posse) === true);
  t("catalogo: Criar Arma com Ouro no container visivel",
    efeitoClaHijutsuVisivel(criar, posse) === true);
  const sem = container("gorudogumo", 6, ["criarArma"]);
  t("catalogo: sem Ouro escolhido Criar Arma segue barrada",
    efeitoClaHijutsuVisivel(criar,
      { talentos: [], legado: false, container: sem }) === false);
  t("catalogo: Ouro nao escolhido segue invisivel",
    efeitoClaHijutsuVisivel(ouro,
      { talentos: [], legado: false, container: sem }) === false);
  t("estado escolha nao chama aptidao escolhida de desconhecida",
    !estadoEscolhaHijutsu(gorudo).desconhecidos
      .includes("ouroPegajoso"));
  // Executor ponta a ponta: Olho so no container ativa.
  const a = ator([container("gorudogumo", 6, ["olhoDeAranha"])]);
  const r = await a.usarEfeitoClaHijutsu("olhoDeAranha",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("executor: Olho so no container ativa e grava estado",
    r?.ok === true && chakra(a) === 49
    && a._flagAptidao("olhoDeAranhaAtivo") === true);
  const b = ator([container("gorudogumo", 6,
    ["ouroPegajoso", "criarArma"])]);
  const rb = await b.usarEfeitoClaHijutsu("criarArma",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("executor: Criar Arma com Ouro so no container usa",
    rb?.ok === true && rb?.kumoNumeros?.bonusDanoArma === 1);
}

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
