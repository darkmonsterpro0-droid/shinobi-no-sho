// Frente 1 R25 2026-12-28 — executor consome planos Tensai/
// Versatilidade da R24 (LB pp.241–247; Guia não revisa o bloco).
// Antes: sem executor de criar selo/teletransporte/anular selo/
// espalhar kunais/selo de fuga (planoDeusDoTrovao sem consumidor);
// Dörai aceitava sem distância do selo (≥200 m, p.247) e sem
// Desfazer; Capacidade +1 sem Esp 8 e Instinto Nv2 teto −2 sem
// Des/Agi 12 (p.244); Desaparecer só pela posse, custo 2 cravado
// sem plano; Ni no Dan sem trava; >2 Especiais Tensai sem aviso;
// Versatilidade com escolhas inválidas usava mesmo assim.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
let falharCard = false;
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { if (falharCard) throw new Error("card falhou");
    const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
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
globalThis.game = { user: { isGM: false, id: "jogador", targets: [] },
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), users: new Map(),
  settings: { get: () => false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const doc = readFileSync(new URL("./module/documents.mjs",
  import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
let seq = 0;
const talento = (aptidaoId, nivel = 1) => ({ id: `t-${aptidaoId}-${nivel}`,
  type: "talento", name: aptidaoId, system: { aptidaoId, nivel } });
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r25-${++seq}`, name: "Teste",
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { jogador: 3 },
    system: { nivel: 8,
      atributos: { for: { valor: 6 }, des: { valor: 12 },
        agi: { valor: 5 }, per: { valor: 9 }, int: { valor: 18 },
        vig: { valor: 10 }, esp: { valor: 12 } },
      habilidades: { cc: { base: 3 }, cd: { base: 3 },
        esq: { base: 3 }, lm: { base: 3 } },
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  game.actors.set(a.id, a);
  return a;
};
const deus = (nivel = 1) => [talento("deusDoTrovao", nivel),
  { id: "fuui", type: "jutsu", name: "Fuuinjutsu",
    system: { poderId: "fuuinjutsu", nivelComprado: 8 } }];
const chakra = (a) => a.system.recursos.chakra.value;

// (1) Criar selo: parcial, 1 chakra, card nomeia pago + Desfazer.
{
  const a = atorBase({ items: deus() });
  const r = await a.usarHiraishin?.("criarSelo", { superficie: "outra" });
  const card = cards.at(-1);
  t("criar selo debita 1 (LB p.245)", r?.ok === true && chakra(a) === 49);
  t("criar selo card nomeia pago/duração c/ Desfazer",
    /1 de chakra/.test(card?.content ?? "")
    && /fim da cena/.test(card?.content ?? "")
    && /data-sns-desfazer-uso/.test(card?.content ?? ""));
  const d = await ShinobiActor.desfazerUsoAssistidoChat(card);
  t("criar selo Desfazer devolve 1", d?.sucesso === true && chakra(a) === 50);
}
// (2) Teletransporte: 2 + tabela tamanho (Médio +3 = 5, p.246).
{
  const a = atorBase({ items: deus() });
  const r = await a.usarHiraishin?.("teletransporte", { tamanho: "medio" });
  t("teletransporte Médio debita 5 (LB p.246)",
    r?.ok === true && r.custo === 5 && chakra(a) === 45);
  const r2 = await a.usarHiraishin?.("teletransporte", {});
  t("teletransporte sozinho debita 2", r2?.custo === 2 && chakra(a) === 43);
  const antes = chakra(a), cardsAntes = cards.length;
  const r3 = await a.usarHiraishin?.("teletransporte", { tamanho: "gigante" });
  t("tamanho fora da tabela recusa sem debitar/card",
    r3?.ok === false && chakra(a) === antes && cards.length === cardsAntes);
}
// (3) Gates: sem Deus do Trovão / sem Fuuinjutsu 8 / Int baixa.
{
  const a = atorBase({ items: [] });
  const r = await a.usarHiraishin?.("teletransporte", {});
  t("sem Deus do Trovão recusa sem debitar",
    r?.ok === false && chakra(a) === 50);
  const b = atorBase({ items: [talento("deusDoTrovao")] });
  const r2 = await b.usarHiraishin?.("criarSelo", {});
  t("sem Fuuinjutsu 8 recusa (LB p.244)",
    r2?.ok === false && chakra(b) === 50);
  const c = atorBase({ items: deus() });
  c.system.atributos.int.valor = 13;
  const r3 = await c.usarHiraishin?.("teletransporte", {});
  t("Int 13 < 14 recusa (LB p.244)", r3?.ok === false && chakra(c) === 50);
}
// (4) Anular selo: Fuuinjutsu 8, parcial, 1 (p.245) — sem Deus.
{
  const a = atorBase({ items: [{ id: "fuui", type: "jutsu",
    name: "Fuuinjutsu", system: { poderId: "fuuinjutsu",
      nivelComprado: 8 } }] });
  const r = await a.usarHiraishin?.("anularSelo", {});
  t("anular selo debita 1 c/ Fuuinjutsu 8 (LB p.245)",
    r?.ok === true && chakra(a) === 49);
  const b = atorBase({ items: [] });
  const r2 = await b.usarHiraishin?.("anularSelo", {});
  t("anular selo sem Fuuinjutsu 8 recusa",
    r2?.ok === false && chakra(b) === 50);
}
// (5) Não consta: espalhar kunais / selo de fuga sem debitar.
{
  const a = atorBase({ items: [...deus(), talento("saqueRapido")] });
  const r = await a.usarHiraishin?.("espalharKunais", {});
  t("espalhar kunais: card não consta, sem débito (LB p.246)",
    r?.ok === true && chakra(a) === 50
    && /não consta/.test(cards.at(-1)?.content ?? "")
    && /8/.test(cards.at(-1)?.content ?? ""));
  const b = atorBase({ items: deus() });
  const r2 = await b.usarHiraishin?.("espalharKunais", {});
  t("espalhar kunais sem Saque Rápido recusa",
    r2?.ok === false && chakra(b) === 50);
  const r3 = await a.usarHiraishin?.("seloFuga", {});
  t("selo de fuga: card não consta, máx 2, sem débito (LB p.246)",
    r3?.ok === true && chakra(a) === 50
    && /não consta/.test(cards.at(-1)?.content ?? ""));
}
// (6) Saldo insuficiente + card que falha: rollback por delta.
{
  const a = atorBase({ items: deus() });
  a.system.recursos.chakra.value = 4;
  const r = await a.usarHiraishin?.("teletransporte", { tamanho: "medio" });
  t("saldo 4 < custo 5 recusa sem debitar",
    r?.ok === false && chakra(a) === 4);
  const b = atorBase({ items: deus() });
  falharCard = true;
  let lancou = false;
  try { await b.usarHiraishin?.("criarSelo", {}); }
  catch { lancou = true; }
  falharCard = false;
  t("card falhou após pagar: rollback devolve",
    lancou && chakra(b) === 50);
}
// (7) Dörai consome plano: distância ≥200 m, custo, Desfazer.
{
  const a = atorBase({ items: deus(2) });
  const r = await a.rollHiraishinDorai({ custoJutsuDefendido: 7 });
  t("Dörai sem distância do selo recusa sem debitar (LB p.247)",
    !r && chakra(a) === 50);
  const r2 = await a.rollHiraishinDorai({ custoJutsuDefendido: 7,
    distanciaSeloM: 199 });
  t("Dörai selo a 199 m recusa", !r2 && chakra(a) === 50);
  const r3 = await a.rollHiraishinDorai({ custoJutsuDefendido: 7,
    distanciaSeloM: 200 });
  const card = cards.at(-1);
  t("Dörai debita custo do jutsu e card tem Desfazer",
    r3?.custo === 7 && chakra(a) === 43
    && /data-sns-desfazer-uso/.test(card?.content ?? ""));
  const d = await ShinobiActor.desfazerUsoAssistidoChat(card);
  t("Dörai Desfazer devolve 7", d?.sucesso === true && chakra(a) === 50);
}
// (8) Capacidade: +1 só c/ Esp 8 (Nv2 Esp 12), plano é a fonte.
{
  const a = atorBase({ items: [talento("capacidade")] });
  a.system.atributos.esp.valor = 7;
  t("Capacidade Esp 7 não soma +1 (LB p.244)",
    a.danoBaseNinpou(3) === Math.ceil(7 / 2) + 3);
  a.system.atributos.esp.valor = 8;
  t("Capacidade Esp 8 soma +1", a.danoBaseNinpou(3) === 4 + 3 + 1);
  t("Capacidade exclusivo de elemento sem +1",
    a.danoBaseNinpou(3, false) === 4 + 3);
  const b = atorBase({ items: [talento("capacidade", 2)] });
  b.system.atributos.esp.valor = 11;
  t("Capacidade Nv2 Esp 11 não soma (exige 12)",
    b.danoBaseNinpou(3) === Math.ceil(11 / 2) + 3);
}
// (9) Instinto: teto −2 só c/ Des/Agi 12 no Nv2 (p.244).
{
  const a = atorBase({ items: [talento("instintoBatalha", 2)] });
  t("Instinto Nv2 Des 12: teto −2",
    a.tetoPenalidadeInstinto?.() === -2);
  a.system.atributos.des.valor = 11;
  a.system.atributos.agi.valor = 11;
  t("Instinto Nv2 sem Des/Agi 12: teto geral −3",
    a.tetoPenalidadeInstinto?.() === -3);
  const b = atorBase({ items: [] });
  t("sem Instinto: teto −3", b.tetoPenalidadeInstinto?.() === -3);
  t("sites do teto consomem o helper (fonte única)",
    (doc.match(/tetoPenalidadeInstinto\(\)/g) ?? []).length >= 3
    && !/nivelInstintoBatalha\(\) >= 2 \? -2 : -3/.test(doc));
}
// (10) Desaparecer: plano decide custo/gate (p.246).
{
  const a = atorBase({ items: deus() });
  t("Desaparecer c/ Deus+Fuuinjutsu 8+Int 14: custo 2 do plano",
    a.custoDesaparecerHiraishin?.() === 2);
  const b = atorBase({ items: [talento("deusDoTrovao")] });
  t("Desaparecer sem Fuuinjutsu 8: plano veda (null)",
    b.custoDesaparecerHiraishin?.() === null);
  t("fluxo de defesa consome custoDesaparecerHiraishin",
    (doc.match(/custoDesaparecerHiraishin/g) ?? []).length >= 4);
}
// (11) Ni no Dan: trava + custo não consta no card.
{
  t("Ni no Dan c/ trava anti-duplo-clique",
    /_comTravaAtor\("rollHiraishinNiNoDan"/.test(doc));
  const a = atorBase({ items: [...deus(), talento("saqueRapido"),
    talento("pontoCego")] });
  a.system.atributos.int.valor = 16;
  const r = await a.rollHiraishinNiNoDan("kunai");
  t("Ni no Dan posta sem debitar, custo não consta (LB pp.246–247)",
    r?.ok === true && chakra(a) === 50
    && /não consta/.test(cards.at(-1)?.content ?? ""));
}
// (12) Especiais Tensai máx 2 + Versatilidade inválida no uso.
{
  t("avisos consomem gateEspeciaisTensai/planoVersatilidade",
    /gateEspeciaisTensai\(/.test(doc) && /planoVersatilidade\(/.test(doc));
  t("executor importa planos R24 de automacao.mjs",
    /planoDeusDoTrovao/.test(doc) && /planoHiraishinDorai/.test(doc)
    && /planoCapacidadeTensai/.test(doc)
    && /planoInstintoDeBatalha/.test(doc));
}
t("card da meta nomeia Capacidade Nv2 parcial/máx 1 (LB p.244)",
  /Meta como ação parcial \(Capacidade Nv2/.test(doc));
t("uso Versatilidade valida plano antes de debitar",
  /idHijutsuItem\(container\) === "versatilidade"[\s\S]{0,400}planoVersatilidade/.test(doc));
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
