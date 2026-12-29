// Frente 1 R22 2026-12-28 — ganchos R21 no executor:
// (1) Efeitos exclusivos de Bijuu com custo fechado pagando
//     Vitalidade (LB pp.213-215, 221): Tsunoori 4, Tornado nível
//     (regras da Onda), Modo Kurama 10, Areia Suspensa 2 — via
//     helper único _pagarTecnicaJinchuuriki (CT veda, Frenesi
//     metade, saldo antes). Custo 0/null do catálogo não cunha.
// (2) Kuchiyose validada pelo nível USADO (LB p.224: NC máx
//     2×usado, custo 2×usado), não só NC/custo clampados.
// (3) Vizinhos: gate dono/mestre em todo exclusivo (fonte única
//     _efeitoJinchuuriki), rollback do custo se card/rolagem
//     lançar após pagar, retorno da Areia Suspensa.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
let falharCard = false;
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { if (falharCard) throw new Error("card falhou");
    cards.push(d); return { ...d, id: `msg${cards.length}` }; } };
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
const doc = ler("./module/documents.mjs");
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
  Object.assign(a, { id: "r22", uuid: "Actor.r22", name: "Teste",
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

// (1a) CT veda Vitalidade nos exclusivos com custo fechado:
// recusa nomeando, nada debita (LB p.215). Níveis mínimos dos
// 4 já estão no/above CT da Bijuu — sem CT retardado pelo
// mestre, Vitalidade neles é sempre vedada.
for (const [nome, nivel, bijuu, modo, metodo] of [
  ["Tsunoori", 8, "gobi", "forma", "rollTsunoori"],
  ["Tornado", 10, "hachibi", "forma", "rollTornadoPolvo"],
  ["ModoKurama", 10, "kyuubi", "presenca", "rollModoKurama"],
  ["AreiaSuspensa", 5, "ichibi", "presenca", "rollAreiaSuspensa"]]) {
  const a = atorBase({ items: [itemJin(nivel, bijuu, modo)] });
  const antes = cards.length;
  const r = await a[metodo]({ pagarVitalidade: true });
  t(`${nome}: CT veda Vitalidade, recusa sem debitar`,
    r === null && saldo(a).join() === "50,40"
    && cards.length === antes);
}
// (1b) CT retardado pelo mestre (sem CT): Vitalidade debita o
// valor da descrição, chakra intacto, card/retorno nomeiam.
{
  const a = atorBase({ items: [itemJin(8, "gobi", "forma")] });
  a.temControleTotal = () => false;
  const r = await a.rollTsunoori({ pagarVitalidade: true });
  const card = cards.at(-1);
  t("Tsunoori sem CT: paga 4 de Vitalidade, 0 chakra",
    saldo(a).join() === "50,36" && r?.custoVitalidade === 4
    && r?.custoChakra === 0);
  t("Tsunoori: card desfaz Vitalidade (custoPago)",
    card?.flags?.["shinobi-no-sho"]?.custoPago?.vitalidade === 4
    && /Vitalidade/.test(card?.content ?? ""));
}
{
  const a = atorBase({ items: [itemJin(5, "ichibi", "presenca")] });
  a.temControleTotal = () => false;
  const r = await a.rollAreiaSuspensa({ pagarVitalidade: true });
  t("Areia Suspensa sem CT: paga 2 de Vitalidade e retorna",
    saldo(a).join() === "50,38" && r?.deslocamento === 15
    && r?.custoVitalidade === 2);
  t("Areia Suspensa: card com Desfazer/custoPago",
    cards.at(-1)?.flags?.["shinobi-no-sho"]?.custoPago
      ?.vitalidade === 2);
}
{
  const a = atorBase({ items: [itemJin(10, "hachibi", "forma")] });
  a.temControleTotal = () => false;
  const r = await a.rollTornadoPolvo({ pagarVitalidade: true });
  t("Tornado sem CT: paga nível (10) de Vitalidade",
    saldo(a).join() === "50,30" && r?.custoVitalidade === 10);
}
{
  const a = atorBase({ items: [itemJin(10, "kyuubi", "presenca")] });
  a.temControleTotal = () => false;
  const r = await a.rollModoKurama({ pagarVitalidade: true });
  // Kyuubi sem CT = Cura em Frenesi (LB p.221): metade p/ cima.
  t("Modo Kurama sem CT: Frenesi metade, paga 5 de Vitalidade",
    saldo(a).join() === "50,35" && r?.custoVitalidade === 5);
}
// (1c) Saldo de Vitalidade insuficiente: recusa, chakra intacto.
{
  const a = atorBase({ items: [itemJin(8, "gobi", "forma")] });
  a.temControleTotal = () => false;
  a.system.recursos.vitalidade.value = 3;
  const r = await a.rollTsunoori({ pagarVitalidade: true });
  t("Tsunoori: Vitalidade insuficiente recusa sem debitar",
    r === null && saldo(a).join() === "50,3");
}
// (1d) Padrão segue chakra; Areia Suspensa retorna deslocamento
// (antes: const dentro do try, retorno lançava ReferenceError).
{
  const a = atorBase({ items: [itemJin(5, "ichibi", "presenca")] });
  const r = await a.rollAreiaSuspensa();
  t("Areia Suspensa padrão: 2 chakra, retorno sem lançar",
    saldo(a).join() === "48,40" && r?.deslocamento === 15);
}
// (3a) Gate: estranho não usa exclusivo (nem posta card, nem
// debita) — fonte única em _efeitoJinchuuriki.
for (const [nome, nivel, bijuu, modo, metodo] of [
  ["PoDePrata", 2, "nanabi", "presenca", "rollPoDePrata"],
  ["Tsunoori", 8, "gobi", "forma", "rollTsunoori"],
  ["Selamento", 10, "hachibi", "forma", "rollSelamentoPolvo"],
  ["Corrosao", 8, "rokubi", "forma", "rollCorrosaoLesma"]]) {
  const a = atorBase({ items: [itemJin(nivel, bijuu, modo)],
    ownership: {} });
  const antes = cards.length;
  const r = await a[metodo]();
  t(`${nome}: estranho recusado, sem card/débito`,
    r === null && saldo(a).join() === "50,40"
    && cards.length === antes);
}
// (3b) Rollback: card lança após pagar → custo devolvido
// (chakra e Vitalidade), erro sobe.
for (const [nome, nivel, bijuu, modo, metodo, opts] of [
  ["Tsunoori chakra", 8, "gobi", "forma", "rollTsunoori", {}],
  ["Tornado chakra", 10, "hachibi", "forma", "rollTornadoPolvo", {}],
  ["ModoKurama chakra", 10, "kyuubi", "presenca",
    "rollModoKurama", {}]]) {
  const a = atorBase({ items: [itemJin(nivel, bijuu, modo)] });
  falharCard = true;
  let lancou = false;
  try { await a[metodo](opts); } catch { lancou = true; }
  falharCard = false;
  t(`${nome}: card falhou → rollback integral`,
    lancou && saldo(a).join() === "50,40");
}
{
  const a = atorBase({ items: [itemJin(8, "gobi", "forma")] });
  a.temControleTotal = () => false;
  falharCard = true;
  let lancou = false;
  try { await a.rollTsunoori({ pagarVitalidade: true }); }
  catch { lancou = true; }
  falharCard = false;
  t("Tsunoori Vitalidade: card falhou → Vitalidade devolvida",
    lancou && saldo(a).join() === "50,40");
}
// (2) Kuchiyose pelo nível usado (LB p.224).
const itemKuchiyose = (nivel) => ({ id: "kuch1", type: "hijutsu",
  name: "Kuchiyose", system: { hijutsuId: "kuchiyose", nivel,
    efeitosEscolhidos: [], escolhaDefinida: true } });
const fichaInv = (id, nc) => ({ id, type: "invocacao",
  name: `Sapo ${id}`, system: { nivel: nc,
    kuchiyose: { especie: "sapo" } },
  update: async function (u) {
    for (const [k, v] of Object.entries(u)) {
      let o = this; const p = k.split(".");
      for (const x of p.slice(0, -1)) o = o[x] ??= {};
      o[p.at(-1)] = v; } },
  _setFlagAptidao: async () => {} });
{
  const a = atorBase({ items: [itemKuchiyose(5)] });
  const v = a.validarKuchiyoseUso({ especieId: "sapo",
    quantidade: 1, nc: 10, nivelUsado: 2 });
  t("validarKuchiyoseUso: NC10 acima do máx 4 do usado 2",
    v.avisos.some((x) => /máximo 4/.test(x)));
  const v2 = a.validarKuchiyoseUso({ especieId: "sapo",
    quantidade: 1, nc: 10 });
  t("validarKuchiyoseUso sem usado: teto do comprado (compat)",
    !v2.avisos.some((x) => /acima do máximo/.test(x)));
  const v3 = a.validarKuchiyoseUso({ especieId: "sapo",
    quantidade: 1, nc: 4, nivelUsado: 99 });
  t("validarKuchiyoseUso: usado acima do comprado clampa",
    !v3.avisos.some((x) => /acima do máximo/.test(x)));
}
{
  // Seleção NC10 com usado 2 (teto 4): recusa sem debitar uso.
  const ficha = fichaInv("inv1", 10);
  game.actors = new Map([["inv1", ficha]]);
  const a = atorBase({ items: [itemKuchiyose(5)] });
  const r = await a.rollInvocar({ invocacaoIds: ["inv1"],
    nivelUsado: 2 });
  t("rollInvocar usado 2 + ficha NC10: recusa, nada debita",
    r === null && saldo(a).join() === "50,40"
    && a.usosKuchiyoseCena() === 0);
  // Mesma ficha no nível comprado: invoca, custo 2×5.
  const r2 = await a.rollInvocar({ invocacaoIds: ["inv1"] });
  t("rollInvocar comprado 5 + ficha NC10: invoca, custo 10",
    r2?.custo === 10 && saldo(a).join() === "40,40");
  game.actors = new Map();
}
{
  // Sem seleção: usado 2 cobra 4 e NC grava no teto do usado;
  // avisos do card pelo usado (sem aviso falso de NC).
  const a = atorBase({ items: [itemKuchiyose(5)] });
  const r = await a.rollInvocar({ especieId: "sapo",
    nivelUsado: 2, nc: 10 });
  t("rollInvocar usado 2: custo 4, NC clampado a 4",
    r?.custo === 4 && r?.nc === 4 && saldo(a).join() === "46,40");
  t("card Kuchiyose sem aviso falso de NC pelo comprado",
    !/acima do máximo/.test(cards.at(-1)?.content ?? ""));
}
// Fonte única: nenhum exclusivo debita chakra direto fora do
// helper (custo fechado passa por _pagarTecnicaJinchuuriki).
{
  const inicio = doc.indexOf("v2.1.0 — Efeitos exclusivos");
  const regiao = doc.slice(inicio,
    doc.indexOf("async rollAvaliar", inicio));
  t("exclusivos sem gastarChakra direto (helper único)",
    !/gastarChakra\(/.test(regiao)
    && (regiao.match(/_pagarTecnicaJinchuuriki\(/g) ?? []).length >= 4);
  t("gate na fonte única _efeitoJinchuuriki",
    /_efeitoJinchuuriki\(bijuuId, efeitoId\) \{\n(?:.*\n){0,3}.*_motivoGateUso/.test(doc));
}
console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
