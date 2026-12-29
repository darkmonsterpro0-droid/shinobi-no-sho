// Decisao 14 (Ricardo 2026-12-28): Souma fundido/separado
// (H2 pp.127-128). Antes: sem flag, executor assumia fundido
// sempre (Duas Visoes valia mesmo separado na cena).
import { readFileSync } from "node:fs";
globalThis.Actor = class {}; globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { const m = { ...d, id: `m${cards.length}`,
    author: globalThis.game.user, update: async () => {} };
    cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10; return this; }
  async toMessage() { return {}; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true };
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s }, messages: cards, actors: new Map(),
  scenes: new Map(), combats: new Map(), settings: { get: () => false },
  combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {}; globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const { contextoPassivasH1H2 } = await import("./module/automacao.mjs");
const { MODOS } = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
let seq = 0;
const aplicarUpdate = (obj, u) => { for (const [k, v] of Object.entries(u ?? {})) {
  const p = k.split("."); let o = obj;
  for (const x of p.slice(0, -1)) o = o[x] ??= {};
  if (p.at(-1).startsWith("-=")) delete o[p.at(-1).slice(2)];
  else o[p.at(-1)] = v; } };
const atorSouma = (talentos = ["soumaNoKouNv1", "soumaNoKouNv2"]) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `d14-${++seq}`, name: `Gemeos${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 8, derivados: {}, atributos: {}, habilidades: {},
      pericias: {}, recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } }, recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {}; a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.temTalentoId = (ids) => (Array.isArray(ids) ? ids : [ids])
    .some((id) => talentos.includes(id));
  a.prepareData = () => {};
  game.actors.set(a.id, a); return a;
};

t("modo soumaFundidos no catalogo Modos",
  MODOS.some((m) => m.id === "soumaFundidos"));
{
  const a = atorSouma();
  t("comeca fundido (padrao)", a.soumaEstado?.() === "fundido"
    && a.soumaFundido?.() === true);
  t("fundido Nv2: nao pode ser flanqueado (Duas Visoes)",
    a.naoPodeSerFlanqueado() === true);
  const sep = await a.desativarModo("soumaFundidos");
  t("separar ok (acao livre)", sep?.ok === true
    && a.soumaEstado() === "separado" && a.soumaFundido() === false);
  t("separado: pode ser flanqueado", a.naoPodeSerFlanqueado() === false);
  t("card nomeia separacao sem alvo inventado",
    cards.some((c) => /separ/i.test(`${c.flavor} ${c.content}`)));
  const sep2 = await a.desativarModo("soumaFundidos",
    { soumaEstado: "fundido" });
  t("separar de novo recusa; opts nao cunham estado",
    sep2?.ok === false && a.soumaEstado() === "separado");
  const fun = await a.ativarModo("soumaFundidos");
  t("fundir ok (acao de movimento)", fun?.ok === true
    && a.soumaEstado() === "fundido" && a.naoPodeSerFlanqueado() === true);
  const fun2 = await a.ativarModo("soumaFundidos");
  t("fundir de novo recusa", fun2?.ok === false);
}
{
  const a = atorSouma([]);
  const r = await a.desativarModo("soumaFundidos");
  t("sem Souma no Kou recusa sem gravar", r?.ok === false
    && !a.flags["shinobi-no-sho"].soumaEstado);
  t("sem Souma: estado null", a.soumaEstado?.() === null);
}
// Contexto passivas: estado relido da ficha, cena nao cunha.
{
  const a = atorSouma();
  await a.desativarModo("soumaFundidos");
  const c = contextoPassivasH1H2(a, { cena: { soumaFundido: true } });
  t("contexto separado relido da ficha (cena forjada nao cunha)",
    c.soumaFundido === false && c.soumaSeparado === true);
  await a.ativarModo("soumaFundidos");
  const c2 = contextoPassivasH1H2(a, {});
  t("contexto fundido relido da ficha",
    c2.soumaFundido === true && c2.soumaSeparado === false);
}
// Gates nome a nome na fonte (Anatomia/Regeneracao fundidos,
// Destruicao Parasita separados, Combo os dois).
const auto = readFileSync(new URL("./module/automacao.mjs", import.meta.url), "utf8");
t("Anatomia Gemea so fundidos", /soumaNoKouNv1: \(c\) => c\.soumaFundido !== true \? \{\}/.test(auto));
t("Regeneracao Gemea/hibernacao so fundidos",
  /regeneracaoGemea: \(c\) => c\.hibernacao === true\s*\n?\s*&& c\.soumaFundido === true/.test(auto)
  || /regeneracaoGemea: \(c\) => c\.soumaFundido === true/.test(auto));
t("Destruicao Parasita so separados",
  /soumaNoKouNv3: \(c\) => c\.destruicaoParasita === true\s*\n?\s*&& c\.soumaSeparado === true/.test(auto)
  || /soumaNoKouNv3: \(c\) => c\.soumaSeparado === true/.test(auto));
t("Combo Gemeos fundidos ou separados (sem gate de estado)",
  /soumaNoKouNv2: \(c\) => c\.tecnicaFundida === true/.test(auto));
// HUD Modos + ficha mostram estado em texto, aria-pressed.
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const tpl = readFileSync(new URL("./templates/hud/modos.hbs", import.meta.url), "utf8");
t("HUD lista Souma p/ quem tem Nv1, ativo=fundido",
  /push\("soumaFundidos"/.test(hud) && /soumaEstado/.test(hud));
t("template Modos: estado Souma em texto + aria-pressed",
  /soumaFundidos/.test(tpl) && /aria-pressed/.test(tpl)
  && /SoumaEstado/.test(tpl));
const ficha = readFileSync(new URL("./templates/actor/poderes.hbs", import.meta.url), "utf8");
t("ficha mostra estado Souma", /soumaEstadoFicha/.test(ficha));
// i18n pt=en das chaves novas.
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));
for (const k of ["SoumaEstadoFundido", "SoumaEstadoSeparado",
  "SoumaFundir", "SoumaSeparar"]) {
  t(`i18n ${k} pt=en`, typeof pt.SHINOBI.Loc[k] === "string"
    && typeof en.SHINOBI.Loc[k] === "string");
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
