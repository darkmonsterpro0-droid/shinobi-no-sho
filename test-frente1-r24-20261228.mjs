// Frente 1 R24 2026-12-28 — ganchos R23 no executor:
// (1) Bônus Nv2 Senjutsu (Chakra +20/Vitalidade +30) debitam
//     custoSenjutsu: 1 (GAS pp.18–19): saldo CS validado antes,
//     recusa sem debitar/aplicar, rollback por delta se gravar
//     falhar, card nomeia o pago, Desfazer devolve CS+bônus.
// (2) Exclusivos Bijuu custo fechado na R23: 9 ativos null =
//     nível usado (LB p.86) debitam via _pagarTecnicaJinchuuriki;
//     Tornado já debitava nível via Onda (não dobra); Tinta/
//     Cauda/Kagenade null não consta NÃO debitam; Areia
//     Especial 0 explícito e Cura da Raposa 0 passiva mantidos.
// (3) Desorientar como Aflição Nv9 (LB p.237): consumidor no
//     executor Magen (opts.comoAflicao) — 2 turnos, sem Notar;
//     abaixo do Nv9 a escolha não cunha Aflição.
// (4) Vizinhos: trava anti-duplo-clique nos exclusivos tocados
//     (gate dono/mestre já na fonte única _efeitoJinchuuriki).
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
  i18n: { localize: (s) => s }, messages: [],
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
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r24-${++seq}`, name: "Teste",
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { jogador: 3 },
    system: { nivel: 8,
      atributos: { for: { valor: 6 }, des: { valor: 5 },
        agi: { valor: 5 }, per: { valor: 9 }, int: { valor: 12 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: { senjutsu: { value: 3, max: 5 } } } },
    extra);
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.rollAtaque = async () => ({ total: 12 });
  a.rollTeste = async () => ({ sucesso: false, roll: { total: 3 } });
  game.actors.set(a.id, a);
  return a;
};
const itemJin = (nivel, bijuu, modo) => ({ id: "jin1",
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } });
const saldo = (a) => [a.system.recursos.chakra.value,
  a.system.recursos.vitalidade.value];
const cs = (a) => a.system.recursosEspeciais.senjutsu.value;

// (1a) Bônus Chakra +20 debita 1 CS, card nomeia, flag 1×/cena.
{
  const a = atorBase(); a.nivelSenjutsu = () => 2;
  const r = await a.usarSenjutsuNivel("chakra");
  const card = cards.at(-1);
  t("Senjutsu chakra: +20 e −1 CS",
    r?.ok === true && saldo(a).join() === "70,40" && cs(a) === 2);
  t("Senjutsu chakra: card nomeia pago 1 CS (GAS pp.18–19) c/ Desfazer",
    /1 de Chakra Senjutsu/.test(card?.content ?? "")
    && /data-sns-desfazer-uso/.test(card?.content ?? ""));
  const r2 = await a.usarSenjutsuNivel("chakra");
  t("Senjutsu chakra: 2ª vez na cena recusa sem debitar de novo",
    r2?.ok === false && cs(a) === 2 && saldo(a).join() === "70,40");
  // Desfazer devolve CS, tira o bônus e libera o 1×/cena.
  const d = await ShinobiActor.desfazerUsoAssistidoChat(card);
  t("Senjutsu chakra: Desfazer devolve CS e bônus",
    d?.sucesso === true && cs(a) === 3 && saldo(a).join() === "50,40"
    && !a._flagAptidao("senjutsuNv2ChakraCena"));
}
// (1b) Bônus Vitalidade +30 debita 1 CS.
{
  const a = atorBase(); a.nivelSenjutsu = () => 3;
  const r = await a.usarSenjutsuNivel("vitalidade");
  t("Senjutsu vitalidade: +30 e −1 CS",
    r?.ok === true && saldo(a).join() === "50,70" && cs(a) === 2);
}
// (1c) Sem saldo CS: recusa nomeando custo/página, nada aplica.
{
  const a = atorBase(); a.nivelSenjutsu = () => 2;
  a.system.recursosEspeciais.senjutsu.value = 0;
  const antes = cards.length, avAntes = avisos.length;
  const r = await a.usarSenjutsuNivel("chakra");
  t("Senjutsu sem CS: recusa sem debitar/aplicar/card",
    r?.ok === false && saldo(a).join() === "50,40" && cs(a) === 0
    && !a._flagAptidao("senjutsuNv2ChakraCena")
    && cards.length === antes);
  t("Senjutsu sem CS: aviso nomeia custo e página",
    avisos.slice(avAntes).some((m) => /1/.test(m)
      && /Chakra Senjutsu/.test(m) && /18/.test(m)));
}
// (1d) Gravar o bônus falha após debitar: rollback devolve CS.
{
  const a = atorBase(); a.nivelSenjutsu = () => 2;
  const upd = a.update;
  a.update = async (u) => {
    if ("system.recursos.chakra.value" in u
      && u["system.recursos.chakra.value"] > 50)
      throw new Error("update falhou");
    return upd(u); };
  let lancou = false;
  try { await a.usarSenjutsuNivel("chakra"); }
  catch { lancou = true; }
  t("Senjutsu rollback: falha ao gravar devolve CS e limpa flag",
    lancou && cs(a) === 3 && saldo(a).join() === "50,40"
    && !a._flagAptidao("senjutsuNv2ChakraCena"));
}

// (2a) 9 ativos nível usado debitam o nível do poder (LB p.86),
// card nomeia custo/página e Desfazer guarda custoPago.
for (const [nome, nivel, bijuu, modo, metodo] of [
  ["ArmaduraAreia", 3, "ichibi", "presenca", "rollArmaduraAreia"],
  ["TerceiroOlho", 3, "ichibi", "presenca", "rollTerceiroOlho"],
  ["PrisaoAreia", 5, "ichibi", "presenca", "rollPrisaoAreia"],
  ["Piramide", 9, "ichibi", "presenca", "rollPiramide"],
  ["CorrosaoLesma", 8, "rokubi", "forma", "rollCorrosaoLesma"],
  ["PoDePrata", 2, "nanabi", "presenca", "rollPoDePrata"],
  ["RedeDeFios", 6, "nanabi", "presenca", "rollRedeDeFios"],
  ["CasuloFios", 9, "nanabi", "presenca", "rollCasuloFios"],
  ["SelamentoPolvo", 10, "hachibi", "presenca",
    "rollSelamentoPolvo"]]) {
  const a = atorBase({ items: [itemJin(nivel, bijuu, modo)] });
  const r = await a[metodo]();
  const card = cards.at(-1);
  t(`${nome}: debita nível usado ${nivel} de chakra`,
    r !== null && saldo(a).join() === `${50 - nivel},40`
    && r?.custoChakra === nivel);
  t(`${nome}: card nomeia custo/página + Desfazer custoPago`,
    new RegExp(`${nivel} de chakra`).test(card?.content ?? "")
    && /LB p\. ?86/.test(card?.content ?? "")
    && card?.flags?.["shinobi-no-sho"]?.custoPago?.chakra === nivel
    && /data-sns-desfazer-uso/.test(card?.content ?? ""));
}
// (2b) Sem saldo: recusa sem debitar nem card (saldo antes).
{
  const a = atorBase({ items: [itemJin(9, "ichibi", "presenca")] });
  a.system.recursos.chakra.value = 5;
  const antes = cards.length;
  const r = await a.rollPiramide();
  t("Pirâmide sem chakra: recusa, saldo intacto, sem card",
    r === null && saldo(a).join() === "5,40"
    && cards.length === antes);
}
// (2c) Pagar em Vitalidade (sem CT): debita Vitalidade, não chakra.
{
  const a = atorBase({ items: [itemJin(3, "ichibi", "presenca")] });
  a.temControleTotal = () => false;
  const r = await a.rollArmaduraAreia({ pagarVitalidade: true });
  t("Armadura sem CT: paga 3 de Vitalidade",
    saldo(a).join() === "50,37" && r?.custoVitalidade === 3
    && cards.at(-1)?.flags?.["shinobi-no-sho"]?.custoPago
      ?.vitalidade === 3);
}
// (2d) Card falha após pagar: rollback por delta devolve.
{
  const a = atorBase({ items: [itemJin(3, "ichibi", "presenca")] });
  falharCard = true;
  let lancou = false;
  try { await a.rollTerceiroOlho(); } catch { lancou = true; }
  falharCard = false;
  t("Terceiro Olho: card falhou → chakra devolvido",
    lancou && saldo(a).join() === "50,40");
}
// (2e) Tornado já debitava nível via Onda — uma vez só, não dobra.
{
  const a = atorBase({ items: [itemJin(10, "hachibi", "forma")] });
  const r = await a.rollTornadoPolvo();
  t("Tornado: debita nível 10 uma única vez",
    saldo(a).join() === "40,40" && r?.custoChakra === 10);
}
// (2f) Não consta / 0 explícito / passiva: NÃO debita.
for (const [nome, nivel, bijuu, modo, metodo] of [
  ["TintaPolvo", 2, "hachibi", "presenca", "rollTintaPolvo"],
  ["CaudaMorta", 9, "hachibi", "presenca", "rollCaudaMorta"],
  ["Kagenade", 5, "sanbi", "forma", "rollKagenade"],
  ["AreiaEspecial", 2, "ichibi", "presenca", "rollAreiaEspecial"],
  ["CuraRaposa", 2, "kyuubi", "presenca", "rollCuraRaposa"]]) {
  const a = atorBase({ items: [itemJin(nivel, bijuu, modo)] });
  const r = await a[metodo]();
  t(`${nome}: sem débito cunhado (saldo intacto)`,
    r !== null && saldo(a).join() === "50,40");
}

// (3) Desorientar Nv9 como Aflição: consumidor no executor.
{
  const conj = atorBase(), vit = atorBase();
  game.user.targets = [{ actor: vit }];
  const r = await conj.rollMagenEfeito("desorientar", 9,
    { dif: 20, custo: 9, comoAflicao: true });
  t("Desorientar Nv9 Aflição: tipo efetivo aflição, 2 turnos sem Notar",
    r?.resultados?.[0]?.resistiu === false
    && r?.tipoEfetivo === "aflicao"
    && /Aflição/.test(r?.resultados?.[0]?.nota ?? "")
    && /2 turnos/.test(r?.resultados?.[0]?.nota ?? "")
    && /sem Notar|não tem Notar/.test(r?.resultados?.[0]?.nota ?? ""));
}
{
  const conj = atorBase(), vit = atorBase();
  game.user.targets = [{ actor: vit }];
  const r = await conj.rollMagenEfeito("desorientar", 9,
    { dif: 20, custo: 9 });
  t("Desorientar Nv9 sem escolha: segue Compulsão contínua",
    r?.tipoEfetivo === "compulsao");
}
{
  const conj = atorBase(), vit = atorBase();
  game.user.targets = [{ actor: vit }];
  const r = await conj.rollMagenEfeito("desorientar", 6,
    { dif: 20, custo: 6, comoAflicao: true });
  t("Desorientar Nv6 comoAflicao forjado: não cunha Aflição",
    r?.tipoEfetivo === "compulsao"
    && /Nv ?9|nível 9/i.test(r?.resultados?.[0]?.nota ?? ""));
}

// (4) Trava: duplo clique concorrente num exclusivo que debita
// aplica/debita uma vez só; estranho (sem gate) não debita.
{
  const a = atorBase({ items: [itemJin(3, "ichibi", "presenca")] });
  const [r1, r2] = await Promise.all(
    [a.rollArmaduraAreia(), a.rollArmaduraAreia()]);
  t("Armadura duplo-clique: debita uma vez só",
    saldo(a).join() === "47,40"
    && [r1, r2].filter((r) => r?.custoChakra === 3).length === 1);
}
{
  const a = atorBase({ items: [itemJin(3, "ichibi", "presenca")] });
  a.ownership = {};
  const r = await a.rollArmaduraAreia();
  t("Armadura estranho sem gate: recusa sem debitar",
    r === null && saldo(a).join() === "50,40");
}
// Textual: fonte única de pagamento nos 9 (sem débito paralelo).
t("9 exclusivos pagam pelo helper único _pagarTecnicaJinchuuriki",
  (doc.match(/_pagarNivelUsadoJinchuuriki\(/g) ?? []).length >= 10);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
