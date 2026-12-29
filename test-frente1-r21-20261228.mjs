// Frente 1 R21 2026-12-28 — ganchos R20 no executor:
// (a) Hibon (LB p.212): guardar elemento dos exclusivos, somar
//     bonificações escolhidas no uso (só Dano repete; bônus só
//     se escolhidos), modificador Dif condicionado à escolha.
// (b) Transformação Parcial (LB p.216): pré-req Forma Bijuu,
//     Presença ativa sem outros modos (Kurama: exceção LB
//     pp.221-222, TP no Modo Kurama sem restrições).
// (c) Bijuudama cilindro (LB p.216): ~5m, +10m no Modo (Forma
//     mantém Modo) = 15m gravados, não só nota.
// (d) Custo técnica Jinchuuriki (LB pp.213-215,221): chakra ou
//     Vitalidade; Controle Total veda Vitalidade; Cura em
//     Frenesi metade p/ cima; TP sempre chakra (LB p.217).
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { cards.push(d); return d; } };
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
const cfg = await import("./module/config.mjs");
const lb = await import("./module/lb-onda2.mjs");
const aut = await import("./module/automacao.mjs");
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
  Object.assign(a, { id: "r21", uuid: "Actor.r21", name: "Teste",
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
  return a;
};
const itemHibon = (extra = {}) => ({ id: "hibon1", type: "hijutsu",
  name: "Hibon Ninpou", system: { hijutsuId: "hibon", nivel: 9,
    efeitosEscolhidos: ["canhao", "nuvem", "meteoros"],
    escolhaDefinida: true, ...extra },
  update: async function (u) {
    for (const [k, v] of Object.entries(u)) {
      let o = this; const p = k.split(".");
      for (const x of p.slice(0, -1)) o = o[x] ??= {};
      o[p.at(-1)] = v; } } });
const itemJin = (nivel, bijuu, modo) => ({ id: "jin1",
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } });

// (a1) Elemento guardado no container + exclusivos na lista.
{
  const item = itemHibon();
  const a = atorBase({ items: [item] });
  t("definirHibonElemento/hibonElemento existem",
    typeof a.definirHibonElemento === "function"
    && typeof a.hibonElemento === "function");
  const r = await a.definirHibonElemento?.("katon");
  t("elemento gravado no item container",
    r?.ok === true && item.system.elementoHibon === "katon"
    && a.hibonElemento?.() === "katon");
  const r2 = await a.definirHibonElemento?.("suiton");
  t("elemento fixo: jogador não troca (só mestre corrige)",
    r2?.ok === false && item.system.elementoHibon === "katon");
  t("elemento inválido recusa nomeando os cinco",
    lb.planoHibonElementoLB?.("mokuton", "")?.ok === false
    && /Doton/.test(lb.planoHibonElementoLB?.("mokuton", "")
      ?.motivo ?? ""));
  const ids = cfg.efeitosDoItemHijutsu(item).map((e) => e.id);
  t("container soma exclusivos do elemento (Katon)",
    ids.includes("inflamavel") && ids.includes("meteoros")
    && !ids.includes("nevoa") && ids.includes("canhao"));
  const sem = cfg.efeitosDeHijutsu("hibon").map((e) => e.id);
  t("sem elemento guardado, sem exclusivo inventado",
    !sem.includes("meteoros") && !sem.includes("nevoa"));
  const suiton = cfg.efeitosDeHijutsu("hibon",
    { elementoHibon: "suiton" }).map((e) => e.id);
  t("efeitosDeHijutsu por elemento (Suiton)",
    suiton.includes("nevoa") && suiton.includes("colisaoDeOndas")
    && !suiton.includes("meteoros"));
  t("schema guarda elementoHibon (enum fechado)",
    /elementoHibon/.test(ler("./module/data/item.mjs"))
    && /ELEMENTOS_HIBON/.test(ler("./module/data/enums.mjs")));
}
// (a2) Bonificações somam no uso, só se escolhidas.
{
  const aj = lb.ajustarUsoHibonLB;
  t("ajustarUsoHibonLB existe", typeof aj === "function");
  const dano2 = aj?.({ totais: { danoBase: 2, dureza: 0,
      difResistencia: 0 },
    danoBase: 10, danoFixo: 0, dif: 18, dureza: 9 });
  t("Dano x2 soma +2 no dano base, Dif/dureza intactos",
    dano2?.danoBase === 12 && dano2?.dif === 18
    && dano2?.dureza === 9);
  const dd = aj?.({ totais: { danoBase: 0, dureza: 2,
      difResistencia: 1 },
    danoBase: 10, danoFixo: 9, dif: 18, dureza: 9 });
  t("Dureza+2/Dif+1 só se escolhidos; dano intacto",
    dd?.danoBase === 10 && dd?.dif === 19 && dd?.dureza === 11);
  const fixo = aj?.({ totais: { danoBase: 2, dureza: 0,
      difResistencia: 0 },
    danoBase: 0, danoFixo: 9, dif: null, dureza: null });
  t("dano fixo sem bônus (Meteoros: sem dano base nem bônus)",
    fixo?.danoFixo === 9 && fixo?.danoBase === 0);
  // Canhão Hibon: dano escolhido entra no resolver (antes 0).
  const canhao = aut.resolverCanhaoRestrito("hibonNinpou",
    { nivelUsado: 4, comprado: 9, escolhido: true,
      danoAdicional: 2 });
  t("Canhão Hibon soma Dano escolhido (2x4+2)",
    canhao?.danoBase === 10);
  const canhaoSem = aut.resolverCanhaoRestrito("hibonNinpou",
    { nivelUsado: 4, comprado: 9, escolhido: true,
      danoAdicional: 2, semCusto: true });
  t("Canhão sem custo: soma bônus, depois metade",
    canhaoSem?.danoBase === 5);
  t("executor Canhão passa totais Hibon; uso genérico idem",
    /danoAdicional:.*hibon/i.test(doc)
    && /ajustarUsoHibonLB/.test(doc));
  t("aplicar efeito passa durezaAdicional do Hibon ao buff",
    /durezaAdicional:.*hibon/i.test(doc));
  // Pele de Pedra via Hibon: sem +2 Doton (não é elemento comum),
  // com +2 só se Dureza foi escolhida (LB pp.104,212).
  t("Pele de Pedra Hibon sem +2 Doton; +2 se escolhida",
    lb.planoBuffLB("peleDePedra", { nivelUsado: 4, espirito: 10,
      poderId: "hibon" })?.durezaCorpo === 9
    && lb.planoBuffLB("peleDePedra", { nivelUsado: 4, espirito: 10,
      poderId: "hibon", durezaAdicional: 2 })?.durezaCorpo === 11
    && lb.planoBuffLB("peleDePedra", { nivelUsado: 4, espirito: 10,
      poderId: "doton" })?.durezaCorpo === 11);
}
// (a3) Modificador Dif condicionado à escolha guardada.
{
  const d = aut.descritorPorSnsId(
    "sns.efeito-restrito.hijutsu-hibon.hibonNinpou");
  const mods = d?.modificadores ?? [];
  t("modificador Dif declara a condição da escolha",
    mods.some((m) => m.seletor === "difResistencia"
      && /escolhid/i.test(m.predicado?.texto ?? "")));
  const semDif = atorBase({ items: [itemHibon(
    { efeitosEscolhidos: ["hibonNinpou"] })] });
  semDif.flags["shinobi-no-sho"].hibonBonus = ["dano", "dano"];
  const linhasSem = aut.breakdownRestritos(semDif)
    .filter((l) => l.efeitoId === "hibonNinpou");
  t("breakdown sem Dif escolhida não anuncia Dif +1",
    !linhasSem.some((l) => l.seletor === "difResistencia"));
  const comDif = atorBase({ items: [itemHibon(
    { efeitosEscolhidos: ["hibonNinpou"] })] });
  comDif.flags["shinobi-no-sho"].hibonBonus = ["dif", "dano"];
  t("breakdown com Dif escolhida anuncia Dif +1",
    aut.breakdownRestritos(comDif)
      .some((l) => l.efeitoId === "hibonNinpou"
        && l.seletor === "difResistencia" && l.valor === 1));
}
// (b) Gate Transformação Parcial.
{
  const plano = lb.planoTransformacaoParcialLB;
  t("planoTransformacaoParcialLB existe",
    typeof plano === "function");
  t("sem Forma Bijuu recusa nomeando pré-requisito",
    plano?.({ nivel: 3, modoAtual: "presenca",
      formaDisponivel: false })?.ok === false
    && /Forma Bijuu/.test(plano?.({ nivel: 3,
      modoAtual: "presenca", formaDisponivel: false })
      ?.motivo ?? ""));
  t("Forma desbloqueada + Presença libera, custo metade chakra",
    plano?.({ nivel: 5, modoAtual: "presenca",
      formaDisponivel: true })?.ok === true
    && plano?.({ nivel: 5, modoAtual: "presenca",
      formaDisponivel: true })?.custoChakra === 3);
  t("outro modo ativo recusa (sem outros modos)",
    plano?.({ nivel: 5, modoAtual: "manto",
      formaDisponivel: true })?.ok === false);
  t("Modo Kurama libera sem restrições (exceção Kyuubi)",
    plano?.({ nivel: 10, modoAtual: "kurama",
      formaDisponivel: false, kuramaDisponivel: true })?.ok
      === true);
  // Executor: Ichibi Nv3 Presença (Forma só Nv4) recusa sem gastar.
  const a = atorBase({ items: [itemJin(3, "ichibi", "presenca")] });
  const antes = a.system.recursos.chakra.value;
  const r = await a.rollTransformacaoParcial();
  t("executor TP sem Forma recusa e não debita",
    !r && a.system.recursos.chakra.value === antes);
  const b = atorBase({ items: [itemJin(5, "ichibi", "presenca")] });
  const r2 = await b.rollTransformacaoParcial();
  t("executor TP com Forma debita metade (3) em chakra",
    r2?.custo === 3 && b.system.recursos.chakra.value === 47);
  const c = atorBase({ items: [itemJin(10, "kyuubi", "kurama")] });
  const r3 = await c.rollTransformacaoParcial();
  t("executor TP no Modo Kurama libera",
    r3?.custo === 5 && c.system.recursos.chakra.value === 45);
  const d = atorBase({ items: [itemJin(5, "ichibi", "presenca")] });
  const r4 = await d.rollTransformacaoParcial(
    { pagarVitalidade: true });
  t("TP nunca Vitalidade: recusa seletor sem debitar",
    !r4 && d.system.recursos.chakra.value === 50
    && d.system.recursos.vitalidade.value === 40);
}
// (c) Área cilindro Bijuudama. R32: +10m é só da Forma
// (H1 p.25 coluna direita = continuação da Forma), não do Modo.
{
  t("área cilindro Forma = 15, Modo/fora = 5, esfera 6xnível",
    lb.areaBijuudamaLB?.({ nivel: 7, cilindro: true,
      modoAtual: "modo" }) === 5
    && lb.areaBijuudamaLB?.({ nivel: 7, cilindro: true,
      modoAtual: "forma" }) === 15
    && lb.areaBijuudamaLB?.({ nivel: 7, cilindro: true,
      modoAtual: "manto" }) === 5
    && lb.areaBijuudamaLB?.({ nivel: 7, cilindro: false,
      modoAtual: "modo" }) === 42);
  const a = atorBase({ items: [itemJin(7, "ichibi", "modo")] });
  cards.length = 0;
  const r = await a.rollBijuudama({ cilindro: true });
  t("executor grava área 5 no Modo (retorno + flag do card)",
    r?.area === 5
    && cards.at(-1)?.flags?.["shinobi-no-sho"]?.area === 5
    && /5 m/.test(cards.at(-1)?.content ?? ""));
}
// (d) Seletor chakra x Vitalidade.
{
  // Onda Nv5 Ichibi Manto, sem Controle Total (CT Nv5: usa Nv4).
  const a = atorBase({ items: [itemJin(4, "ichibi", "manto")] });
  cards.length = 0;
  const r = await a.rollOndaChakra({ pagarVitalidade: true });
  t("Onda paga Vitalidade (4), chakra intacto, flag desfazer",
    r?.custoVitalidade === 4 && r?.custoChakra === 0
    && a.system.recursos.vitalidade.value === 36
    && a.system.recursos.chakra.value === 50
    && cards.at(-1)?.flags?.["shinobi-no-sho"]
      ?.custoPago?.vitalidade === 4);
  const b = atorBase({ items: [itemJin(4, "ichibi", "manto")] });
  const r2 = await b.rollOndaChakra();
  t("padrão continua chakra",
    r2?.custoChakra === 4 && r2?.custoVitalidade === 0
    && b.system.recursos.chakra.value === 46);
  // Controle Total (Ichibi Nv5) veda Vitalidade.
  const c = atorBase({ items: [itemJin(5, "ichibi", "manto")] });
  const r3 = await c.rollOndaChakra({ pagarVitalidade: true });
  t("Controle Total veda Vitalidade sem debitar nada",
    !r3 && c.system.recursos.chakra.value === 50
    && c.system.recursos.vitalidade.value === 40);
  // Cura em Frenesi: Kyuubi Nv5 (CT Nv10), Disparo custo 5 -> Vit 3.
  const d = atorBase({ items: [itemJin(5, "kyuubi", "modo")] });
  const r4 = await d.rollDisparoChakra({ pagarVitalidade: true });
  t("Frenesi metade p/ cima (5 -> 3 de Vitalidade)",
    r4?.custoVitalidade === 3
    && d.system.recursos.vitalidade.value === 37);
  // Sem Vitalidade suficiente: recusa sem debitar chakra.
  const e = atorBase({ items: [itemJin(4, "ichibi", "manto")] });
  e.system.recursos.vitalidade.value = 2;
  const r5 = await e.rollOndaChakra({ pagarVitalidade: true });
  t("Vitalidade insuficiente recusa sem debitar",
    !r5 && e.system.recursos.chakra.value === 50
    && e.system.recursos.vitalidade.value === 2);
  // Braço/Bijuudama também aceitam o seletor.
  const f = atorBase({ items: [itemJin(4, "ichibi", "manto")] });
  const r6 = await f.rollBracoChakra({ pagarVitalidade: true });
  t("Braço paga Vitalidade e nota diz que recolher não devolve",
    r6?.custoVitalidade === 4
    && /Vitalidade não/.test(cards.at(-1)?.content ?? ""));
  const g = atorBase({ items: [itemJin(7, "hachibi", "modo")] });
  const r7 = await g.rollBijuudama({ pagarVitalidade: true });
  t("Bijuudama paga Vitalidade (custo 11, sem CT Hachibi Nv8)",
    r7?.custoVitalidade === 11
    && g.system.recursos.vitalidade.value === 29);
}
console.log(`frente1-r21: ${ok}/${total}`);
if (ok !== total) process.exit(1);
