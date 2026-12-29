// Decisão 28 (Ricardo 2026-12-28): bônus de Especialista soma
// na Defesa Ativa/Karamatsu se o jogador tiver o Especialista
// Shikotsumyaku do Artesão de Ossos. Livro conferido: H1 p.15
// (Artesão de Ossos) "Especialista Shikotsumyaku: se escolher
// Shikotsumyaku para sua aptidão Especialista, você recebe o
// benefício dela para todas as armas de ossos"; Karamatsu
// H1 pp.15-16 e Defesa Ativa H1 p.65: CC "incluindo o
// benefício da aptidão Especialista (se houver)".
// Outra categoria (desarmado/naturais/espadas) não entra.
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
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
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
const { ESCOLHAS_APTIDAO } = await import("./module/config.mjs");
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
  Object.assign(a, { id: `d28-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      habilidades: { cc: { base: 3, outro: 0, valor: 10 },
        cd: { base: 3, outro: 0, valor: 5 },
        esq: { base: 3, outro: 0, valor: 5 },
        lm: { base: 3, outro: 0, valor: 4 } },
      pericias: { arte: { valor: 0 }, fuuinjutsu: { valor: 0 },
        ocultismo: { valor: 0 }, mecanismos: { valor: 0 },
        concentracao: { valor: 0 }, rastrear: { valor: 0 } },
      recursos: { chakra: { value: 80, max: 80 },
        vitalidade: { value: 80, max: 80 } },
      recursosEspeciais: { pk: { value: 30, max: 36 } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  game.actors.set(a.id, a);
  return a;
};
const talento = (id, extra = {}) => ({ id: `t${++seq}`,
  type: "talento", name: id,
  system: { aptidaoId: id, talentoId: id, ...extra } });
const especialista = (valor) => talento("especialista",
  { escolha: { tipo: "categoriaArma", valor } });
const kaguya = (extra = []) => ator([
  { id: `c${++seq}`, type: "hijutsu", name: "kaguya",
    system: { claId: "kaguya", nivel: 5,
      efeitosEscolhidos: ["karamatsuNoMai", "armaduraOssea",
        "artesaoDeOssos"], escolhaDefinida: true } },
  talento("karamatsuNoMai"), talento("artesaoDeOssos"),
  talento("armaduraOssea"), ...extra]);
const bonusKaramatsu = (a) => {
  const chave = a.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "karamatsuNoMai")?.chave;
  const v = a.validarTecnicaDefensiva(chave,
    { contraPoder: false });
  return v;
};

// Escolha existe no seletor do Especialista (e só nele).
t("seletor Especialista oferece Shikotsumyaku",
  ESCOLHAS_APTIDAO.especialista.opcoes
    .some((o) => o.valor === "shikotsumyaku"));
t("Dano Extra não ganha Shikotsumyaku (livro só Especialista)",
  !ESCOLHAS_APTIDAO.danoExtra.opcoes
    .some((o) => o.valor === "shikotsumyaku"));

// Karamatsu: com Especialista Shikotsumyaku soma +1.
{
  const v = bonusKaramatsu(kaguya([especialista("shikotsumyaku")]));
  t("Karamatsu com Especialista Shikotsumyaku: +1",
    v.valida === true && v.bonusEspecialistaCc === 1
    && JSON.stringify(v.categoriasEspecialistaCc)
      === JSON.stringify(["shikotsumyaku"]));
}
// Outra categoria não entra (leitura antiga substituída).
for (const cat of ["desarmado", "naturais", "leves", "especiais"]) {
  const v = bonusKaramatsu(kaguya([especialista(cat)]));
  t(`Karamatsu com Especialista ${cat}: sem bônus`,
    v.valida === true && v.bonusEspecialistaCc === 0);
}
// Sem Especialista: conta como antes, sem bônus.
{
  const v = bonusKaramatsu(kaguya());
  t("Karamatsu sem Especialista: sem bônus",
    v.valida === true && v.bonusEspecialistaCc === 0);
}
// Escolha Shikotsumyaku sem Artesão de Ossos não cunha.
{
  const a = ator([especialista("shikotsumyaku")]);
  t("Shikotsumyaku sem Artesão de Ossos: sem bônus",
    a._bonusEspecialistaDefesaCc().bonus === 0
    && a._bonusEspecialista("shikotsumyaku") === 0);
}
// Legado digitado "Shikotsumyaku" resolve pela escolha.
{
  const a = kaguya([talento("especialista",
    { categoriaLegada: "Shikotsumyaku" })]);
  t("legado 'Shikotsumyaku' resolve e soma",
    bonusKaramatsu(a).bonusEspecialistaCc === 1);
}
// Armas de ossos: benefício p/ todas (H1 p.15), item real da
// ficha; nome forjado sem item de osso não cunha.
{
  const osso = { id: `e${++seq}`, type: "equipamento",
    name: "Katana de Osso", system: { equipada: true,
      tipo: "Arma de Osso (Artesão de Ossos)",
      snsId: "sns.arma-osso.katana", armaId: "katana",
      categoria: "longa" } };
  const a = kaguya([especialista("shikotsumyaku"), osso]);
  t("ataque com arma de osso: +1 (qualquer categoria)",
    a._bonusEspecialista("longa", "Katana de Osso") === 1);
  const b = kaguya([especialista("shikotsumyaku")]);
  t("nome 'de Osso' sem item de osso na ficha: não cunha",
    b._bonusEspecialista("longa", "Katana de Osso") === 0);
  const c = kaguya([especialista("longas"), osso]);
  t("Especialista longas com katana de osso: +1 pela categoria",
    c._bonusEspecialista("longa", "Katana de Osso") === 1);
}
// Fonte única: fluxo e direto leem validarTecnicaDefensiva.
const doc = ler("./module/documents.mjs");
t("sem texto antigo 'Especialista desarmado/naturais'",
  !doc.includes("Especialista desarmado/naturais"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
