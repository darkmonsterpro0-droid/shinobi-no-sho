// Decisão 20 (Ricardo 2026-12-28): "Separa de verdade" —
// Senjutsu LB (poder, pp.239-241) com conta própria, sem
// maquinaria do Guia (GAS pp.16-21). Guia padrão, LB escolha
// da mesa (setting senjutsuFonte), sem PP em dobro.
// Mesmo personagem lado a lado: Vig/Esp 14, poder LB Nv8 ×
// aptidão GAS Nv3. LB: CS = 1/nível (8), energia na lista
// base, sem Surto/Sensor Maximizado/10min. GAS: CS = ½ maior
// (7), energia só Nv2, Surto Nv3.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { const m = { ...d,
    id: `msg${cards.length + 1}`, author: globalThis.game.user };
    m.update = async (u) => { for (const [k, v] of Object.entries(u)) {
      let o = m; const p = k.split(".");
      for (const x of p.slice(0, -1)) o = o[x] ??= {};
      o[p.at(-1)] = v; } };
    cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
let fonteMesa = "gas";
globalThis.game = { user: { isGM: false, id: "jogador", targets: [] },
  i18n: { localize: (s) => s }, messages: [],
  actors: new Map(), scenes: new Map(), users: new Map(),
  settings: { get: (ns, k) => k === "senjutsuFonte" ? fonteMesa : false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const cfg = await import("./module/config.mjs");
const auto = await import("./module/automacao.mjs");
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
let seq = 0;
const itemLB = (nivel) => ({ id: "senlb", type: "hijutsu",
  name: "Senjutsu", system: { hijutsuId: "senjutsu", nivel,
    efeitosEscolhidos: [], escolhaDefinida: true } });
const itemGAS = (nivel) => ({ id: `sengas${nivel}`, type: "talento",
  name: `Senjutsu Nível ${nivel}`,
  system: { aptidaoId: `senjutsuNivel${nivel}` } });
const itemKuch = (nivel) => ({ id: "kuch", type: "hijutsu",
  name: "Kuchiyose", system: { hijutsuId: "kuchiyose", nivel,
    efeitosEscolhidos: [], escolhaDefinida: true } });
const atorBase = (items) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `d20-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { jogador: 3 },
    system: { nivel: 14,
      atributos: { for: { valor: 6 }, des: { valor: 5 },
        agi: { valor: 5 }, per: { valor: 9 }, int: { valor: 12 },
        vig: { valor: 14 }, esp: { valor: 14 } },
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: { senjutsu: { value: 0, max: 0 } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  game.actors.set(a.id, a);
  return a;
};

// (1) Nível: LB é nível do poder (até 10), GAS é faixa 1-3.
t("LB Nv8 lê 8 (sem teto 3 do Guia)",
  cfg.nivelSenjutsuDeItens([itemLB(8)], "lb") === 8);
t("GAS Nv3 lê 3; item LB inativo na mesa GAS",
  cfg.nivelSenjutsuDeItens([itemGAS(3), itemLB(8)], "gas") === 3);
t("item GAS inativo na mesa LB",
  cfg.nivelSenjutsuDeItens([itemGAS(3), itemLB(8)], "lb") === 8);

// (2) Teto CS por fonte.
t("teto LB = 1/nível do poder (8)",
  cfg.chakraSenjutsuMaxFonte?.("lb",
    { nivel: 8, vigor: 14, espirito: 14 }) === 8);
t("teto GAS = ½ maior Vig/Esp (7)",
  cfg.chakraSenjutsuMaxFonte?.("gas",
    { nivel: 3, vigor: 14, espirito: 14 }) === 7);
t("teto LB ignora Vig/Esp; GAS ignora nível",
  cfg.chakraSenjutsuMaxFonte?.("lb",
    { nivel: 6, vigor: 20, espirito: 20 }) === 6
  && cfg.chakraSenjutsuMaxFonte?.("gas",
    { nivel: 1, vigor: 14, espirito: 10 }) === 7);

// (3) Bônus: energia na lista base LB; GAS só Nv2 (plano nível).
t("lista LB tem Chakra +20/Vitalidade +30; GAS não",
  cfg.bonusSenjutsuPorId("chakra", "lb")?.valor === 20
  && cfg.bonusSenjutsuPorId("vitalidade", "lb")?.valor === 30
  && cfg.bonusSenjutsuPorId("chakra", "gas") === null);
t("plano nível LB: energia sem exigir Nv2, fonte LB",
  auto.planoSenjutsuNivel({ nivel: 1, opcao: "chakra",
    fonte: "lb" }).ok === true
  && /239|240/.test(auto.planoSenjutsuNivel({ nivel: 1,
    opcao: "chakra", fonte: "lb" }).fonte ?? ""));
t("plano nível LB: Surto/Sensor Maximizado não constam",
  auto.planoSenjutsuNivel({ nivel: 8, opcao: "surto",
    fonte: "lb" }).ok === false
  && auto.planoSenjutsuNivel({ nivel: 8, opcao: "sensor",
    fonte: "lb" }).ok === false);
t("plano nível GAS intacto: energia Nv1 recusa, Surto Nv3 ok",
  auto.planoSenjutsuNivel({ nivel: 1, opcao: "chakra" }).ok === false
  && auto.planoSenjutsuNivel({ nivel: 3, opcao: "surto",
    vigor: 14, espirito: 14 }).ok === true);

// (4) Recargas por fonte.
const recLB = (forma, extra = {}) => auto.planoRecargaSenjutsu(forma,
  { fonte: "lb", nivel: 8, vigor: 14, espirito: 14, ...extra });
const recGAS = (forma, extra = {}) => auto.planoRecargaSenjutsu(forma,
  { nivel: 3, vigor: 14, espirito: 14, ...extra });
t("clone LB recarrega todos os pontos do poder (8)",
  recLB("cloneAbsorve").pontos === 8
  && recGAS("cloneAbsorve").pontos === 7);
t("Mokuton LB exige Senjutsu 8+Mokuton 8, padrão; 10/10 livre",
  recLB("recargaMokuton", { mokuton: 8 }).acao === "padrao"
  && recLB("recargaMokuton", { mokuton: 8 }).pontos === 8
  && auto.planoRecargaSenjutsu("recargaMokuton",
    { fonte: "lb", nivel: 7, mokuton: 10 }).ok === false
  && auto.planoRecargaSenjutsu("recargaMokuton",
    { fonte: "lb", nivel: 10, mokuton: 10 }).acao === "livre");
t("Mokuton GAS intacto: Mokuton 7 padrão, 9 livre",
  recGAS("recargaMokuton", { mokuton: 7 }).acao === "padrao"
  && recGAS("recargaMokuton", { mokuton: 9 }).acao === "livre");
t("transplante LB recarga total/3 turnos livre; GAS ¼ Vigor/turno",
  recLB("transplanteSenninka").pontos === 8
  && recLB("transplanteSenninka").cooldownTurnos === 3
  && recGAS("transplanteSenninka").recargaTurno === 4);
t("Concentração Furtiva/Sensor Maximizado só GAS",
  recLB("concentracaoFurtiva").ok === false
  && recLB("sensorMaximizado").ok === false
  && recGAS("concentracaoFurtiva").ok === true
  && recGAS("sensorMaximizado").ok === true);
t("Ryousei recarga LB: total a cada 3 turnos (8)",
  recLB("ryouseiRecarga").pontos === 8
  && recLB("ryouseiRecarga").cooldownTurnos === 3);

// (5) Restritos por fonte: Ryousei pré e teto; Gyaku custo.
const ryLB = auto.planoSenjutsuRestrito("senpouRyouseiNoJutsu",
  { fonte: "lb", nivelSenjutsu: 8, nivelKuchiyose: 8,
    vigor: 14, espirito: 14, criaturas: [{ nc: 14 }, { nc: 14 }] });
t("Ryousei LB: 2 criaturas, teto = nível do poder (8), recarga 3",
  ryLB.ok === true && ryLB.chakraSenjutsuMax === 8
  && ryLB.recargaTurnos === 3 && ryLB.custoChakra === 16);
t("Ryousei LB exige Senjutsu 6/Kuchiyose 8",
  auto.planoSenjutsuRestrito("senpouRyouseiNoJutsu",
    { fonte: "lb", nivelSenjutsu: 5, nivelKuchiyose: 8,
      criaturas: [{ nc: 14 }] }).ok === false
  && auto.planoSenjutsuRestrito("senpouRyouseiNoJutsu",
    { fonte: "lb", nivelSenjutsu: 8, nivelKuchiyose: 7,
      criaturas: [{ nc: 14 }] }).ok === false);
const ryGAS = auto.planoSenjutsuRestrito("senpouRyouseiNoJutsu",
  { nivelSenjutsu: 1, nivelKuchiyose: 7, vigor: 14, espirito: 14,
    criaturas: [{ nc: 14 }] });
t("Ryousei GAS intacto: Nv1, 1 criatura, teto 7, recarga 4",
  ryGAS.ok === true && ryGAS.chakraSenjutsuMax === 7
  && ryGAS.recargaTurnos === 4 && ryGAS.custoChakra === 14);
t("Gyaku LB clone 1/clone; pessoa custo não consta (null)",
  auto.planoSenjutsuRestrito("gyakuKuchiyose",
    { fonte: "lb", nivelSenjutsu: 8, modo: "clone",
      clones: 2 }).custoChakra === 2
  && auto.planoSenjutsuRestrito("gyakuKuchiyose",
    { fonte: "lb", nivelSenjutsu: 8, modo: "pessoa",
      ncAlvo: 12 }).custoChakra === null);
t("estado Ryousei LB: teto nível, 2 criaturas, recarga 3",
  (() => { const e = auto.estadoRyouseiInicial({ fonte: "lb",
      nivelSenjutsu: 8, vigor: 14, espirito: 14, criaturas: 2 });
    return e.chakraSenjutsuMax === 8 && e.criaturas === 2
      && e.recargaTurnos === 3; })());

// (6) Executor relê a fonte da mesa; opts não trocam a versão.
fonteMesa = "lb";
{
  const a = atorBase([itemLB(8), itemKuch(8)]);
  a.system.recursosEspeciais.senjutsu = { value: 8, max: 8 };
  await a.ativarModo("modoEremita");
  const card = cards.at(-1)?.content ?? "";
  t("ativar LB: card sem 10 min/dia nem ½ Vig/Esp",
    a.modoAtivo("modoEremita") && !/10 min/.test(card)
    && /239|240/.test(card));
  const r = await a.usarBonusSenjutsu("chakra");
  t("bônus energia LB pela lista base: +20, −1 CS, 1×/cena",
    r?.restante === 7 && a.system.recursos.chakra.value === 70);
  const r2 = await a.usarBonusSenjutsu("chakra");
  t("energia LB 2ª vez na cena recusa sem debitar",
    !r2 && a.system.recursosEspeciais.senjutsu.value === 7
    && a.system.recursos.chakra.value === 70);
  const cardE = cards.findLast((c) => /data-sns-desfazer-uso/.test(c.content ?? ""));
  const d = cardE
    ? await ShinobiActor.desfazerUsoAssistidoChat(cardE) : null;
  t("Desfazer energia LB devolve CS e bônus por delta",
    d?.sucesso === true
    && a.system.recursosEspeciais.senjutsu.value === 8
    && a.system.recursos.chakra.value === 50);
  const surto = await a.usarSenjutsuNivel("surto");
  t("Surto recusado na mesa LB mesmo Nv8",
    surto?.ok === false && a.modoAtivo("modoEremita"));
  const ry = await a.usarSenjutsuRestrito("senpouRyouseiNoJutsu",
    { fonte: "gas", nivelSenjutsu: 1, criaturas: [{ nc: 14 }] });
  t("opts fonte/nivel forjados não trocam: Ryousei LB teto 8",
    ry?.ok === true && ry.plano.chakraSenjutsuMax === 8);
}
fonteMesa = "gas";
{
  const a = atorBase([itemGAS(3), itemLB(8), itemKuch(9)]);
  a.system.recursosEspeciais.senjutsu = { value: 7, max: 7 };
  await a.ativarModo("modoEremita");
  const card = cards.at(-1)?.content ?? "";
  t("ativar GAS intacto: card 10 min/dia",
    a.modoAtivo("modoEremita") && /10 min/.test(card));
  const r = await a.usarBonusSenjutsu("chakra");
  t("energia fora da lista GAS recusa (é do Nv2, outro botão)",
    !r && a.system.recursosEspeciais.senjutsu.value === 7);
  const nv2 = await a.usarSenjutsuNivel("chakra");
  t("energia GAS Nv3 pelo plano nível: +20, −1 CS",
    nv2?.ok === true && a.system.recursos.chakra.value === 70
    && a.system.recursosEspeciais.senjutsu.value === 6);
}

// (7) Sensor: LB alcance da aptidão Sensor, sem Maximizado.
{
  const { sentidosDoAtor } = await import("./module/sensores.mjs");
  const base = { rastrear: 5, espirito: 14,
    modos: { modoEremita: { ativo: true } }, estado: {} };
  const lb = sentidosDoAtor({ ...base, posse:
    { senjutsuNivel: 8, senjutsuFonte: "lb" } })
    .filter((s) => s.snsId.includes("senjutsu") && s.tem);
  t("sensor LB: um chip, alcance Sensor 10+2/Rastrear, sem max.",
    lb.length === 1 && lb[0].alcance === 20
    && !(lb[0].alcanceModos ?? []).some((m) => m.id === "maximizado"));
  const gas = sentidosDoAtor({ ...base, posse:
    { senjutsuNivel: 3, senjutsuFonte: "gas" } })
    .filter((s) => s.snsId.includes("senjutsu") && s.tem);
  t("sensor GAS intacto: Nv2 10+2/Esp com Maximizado",
    gas.length === 1 && gas[0].alcance === 38
    && (gas[0].alcanceModos ?? []).some((m) => m.id === "maximizado"));
}

// (8) Superfícies leem a fonte (HUD/template/ator/reset).
const hud = ler("./module/hud/combat-hud.mjs");
const tpl = ler("./templates/hud/poderes.hbs");
const atorData = ler("./module/data/actor.mjs");
const doc = ler("./module/documents.mjs");
t("HUD monta bônus/nível pela fonte da mesa",
  /senjutsuFonteLb/.test(hud) && /BONUS_SENJUTSU_LB/.test(hud)
  && /senjutsuFonteLb/.test(tpl));
t("máx. do recurso pela fonte (ator)",
  /chakraSenjutsuMaxFonte/.test(atorData));
t("reset cena: Técnica Continuada só GAS; energia LB expira",
  /fonteSenjutsu\?\.\(\) !== "lb"/.test(doc)
  && /senjutsuLbChakraCena/.test(doc));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
