// Decisão 19 (Ricardo 2026-12-28): "Guarda o CT retardado" —
// LB p.215: "O Mestre pode retardar o recebimento do Controle
// Total". Estado guardado na ficha (flag controleTotalRetardado),
// só o mestre edita; executor honra em todo consumidor de CT.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { cards.push(d);
    return { ...d, id: `msg${cards.length}` }; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
globalThis.game = { user: { isGM: false, id: "jogador" },
  i18n: { localize: (s) => s }, messages: [],
  actors: new Map(), scenes: new Map(),
  settings: { get: () => false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: "d19", uuid: "Actor.d19", name: "Teste",
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { jogador: 3 },
    system: { nivel: 8,
      atributos: { for: { valor: 6 }, des: { valor: 5 },
        agi: { valor: 5 }, per: { valor: 9 }, int: { valor: 12 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.update = aplicarUpdate(a);
  a.rollAtaque = async () => ({ total: 12 });
  return a;
};
const itemJin = (nivel, bijuu, modo) => ({ id: "jin1",
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } });
const saldo = (a) => [a.system.recursos.chakra.value,
  a.system.recursos.vitalidade.value];
const retardado = { "shinobi-no-sho":
  { controleTotalRetardado: true } };

// Nível >= CT sem retardar: CT vale (comportamento vigente).
{
  const a = atorBase({ items: [itemJin(8, "gobi", "forma")] });
  t("Gobi Nv8 (CT 6) sem retardar: tem CT",
    a.temControleTotal() === true);
  const r = await a.rollTsunoori({ pagarVitalidade: true });
  t("sem retardar: Vitalidade vedada, nada debita",
    r === null && saldo(a).join() === "50,40");
}
// Nível >= CT com CT retardado guardado: ainda sem CT.
{
  const a = atorBase({ items: [itemJin(8, "gobi", "forma")],
    flags: retardado });
  t("retardado: controleTotalRetardado() true",
    a.controleTotalRetardado?.() === true);
  t("retardado: temControleTotal() false mesmo Nv8 >= CT 6",
    a.temControleTotal() === false);
  const r = await a.rollTsunoori({ pagarVitalidade: true });
  t("retardado: Tsunoori paga 4 de Vitalidade, 0 chakra",
    saldo(a).join() === "50,36" && r?.custoVitalidade === 4
    && r?.custoChakra === 0);
  t("retardado: card com Desfazer/custoPago Vitalidade",
    cards.at(-1)?.flags?.["shinobi-no-sho"]?.custoPago
      ?.vitalidade === 4);
  t("resumo expõe controleTotalRetardado e CT desligado",
    a.resumoJinchuuriki().controleTotalRetardado === true
    && a.resumoJinchuuriki().controleTotal === false);
}
// Kyuubi retardado: Frenesi metade volta (LB p.221).
{
  const a = atorBase({ items: [itemJin(10, "kyuubi", "presenca")],
    flags: retardado });
  const r = await a.rollModoKurama({ pagarVitalidade: true });
  t("Kyuubi retardado: Modo Kurama paga 5 (Frenesi metade)",
    saldo(a).join() === "50,35" && r?.custoVitalidade === 5);
}
// Kai automático e Cauda Morta exigem CT de verdade: retardado
// recusa nomeando, sem card.
{
  const a = atorBase({ items: [itemJin(10, "hachibi", "forma")],
    flags: retardado });
  const antes = cards.length;
  const r1 = await a.kaiAutomaticoBijuu();
  const r2 = await a.rollCaudaMorta();
  t("retardado: Kai automático recusa sem card",
    r1 === null && cards.length === antes);
  t("retardado: Cauda Morta recusa sem card",
    r2 === null && cards.length === antes);
}
// Flag forjada não-true não retarda; opts não cunham.
{
  const a = atorBase({ items: [itemJin(8, "gobi", "forma")],
    flags: { "shinobi-no-sho":
      { controleTotalRetardado: "sim" } } });
  t("flag 'sim' não retarda", a.temControleTotal() === true);
  const b = atorBase({ items: [itemJin(8, "gobi", "forma")] });
  const r = await b.rollTsunoori({ pagarVitalidade: true,
    controleTotalRetardado: true, controleTotal: false });
  t("opts forjadas não cunham retardado",
    r === null && saldo(b).join() === "50,40");
}
// Abaixo do CT, retardar não muda nada (já sem CT).
{
  const a = atorBase({ items: [itemJin(4, "gobi", "manto")],
    flags: retardado });
  t("abaixo do CT: segue sem CT", a.temControleTotal() === false);
}
// Só o mestre edita: _preUpdate barra jogador (padrão EXP/patente).
{
  const doc = ler("./module/documents.mjs");
  t("_preUpdate barra flag p/ não-mestre",
    /barrar\("flags\.shinobi-no-sho\.controleTotalRetardado"/.test(doc));
  const ficha = ler("./templates/actor/aptidoes.hbs");
  t("ficha mostra o campo, desabilitado p/ jogador",
    ficha.includes("controleTotalRetardado")
    && /disabled/.test(ficha.slice(
      ficha.indexOf("controleTotalRetardado") - 200,
      ficha.indexOf("controleTotalRetardado") + 400)));
  const pt = JSON.parse(ler("./lang/pt-BR.json"));
  const en = JSON.parse(ler("./lang/en.json"));
  const chave = (o, k) => k.split(".").reduce((x, p) => x?.[p], o);
  t("i18n pt/en do rótulo",
    !!chave(pt, "SHINOBI.Loc.ControleTotalRetardado")
    && !!chave(en, "SHINOBI.Loc.ControleTotalRetardado"));
}
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
