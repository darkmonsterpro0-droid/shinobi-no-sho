// Frente 1 R33 2026-12-28 — gate das tecnicas gerais Jinchuuriki
// pela tabela da Bijuu (TABELAS_BIJUU, config; padrao BJ16 tabela
// manda) + consumo dos planos R32 no executor + vizinhos:
// (a) Onda Ichibi Nv2 / Braco Hachibi-Kyuubi Nv3 / Bijuudama Nv6
//     na maioria das tabelas — antes o nivel fixo geral
//     (3/4/5/7, H1 pp.26-29) recusava quem a tabela concede;
// (b) _tecnicaJinchuuriki sem gate dono/mestre (exclusivos ja
//     tinham) e tecnicas gerais sem rollback pos-pagamento;
// (c) Espelhos Demonicos Nv8 cobra 3 do catalogo, evolucao e
//     4/turno (H1 p.21; planoEspelhosDemonicos/linhasPlanoEfeito);
// (d) rollTesteDominio hardcoded Dif 9 e rolava sem Jinchuuriki.
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
let falharCard = false;
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { if (falharCard) throw new Error("card caiu");
    const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { this.total = 10; this.dice = [{ total: 10 }];
    return this; }
  async toMessage(d) { cards.push({ ...d }); return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
// Decisão 3: mestre online responde a Query da fila (mundo real
// tem o ator registrado; o stub registra ao pedir a trava).
gm.query = async (nome, dados) => {
  if (dados?.atorId && !game.actors.has(dados.atorId))
    game.actors.set(dados.atorId,
      { id: dados.atorId, uuid: dados.atorUuid, type: "shinobi" });
  const { filaMestreLocal } = await import("./module/fila-mestre.mjs");
  return filaMestreLocal().executar(dados, { user: game.user });
};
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
const planos = await import("./module/automacao-planos.mjs");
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
  Object.assign(a, { id: `r33-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      habilidades: { cc: { base: 3, outro: 0 },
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
  a.rollAtaque = async () => ({ total: 12 });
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
const tec = (a, id) => a.resumoJinchuuriki().tecnicas
  .find((x) => x.id === id);

// (a1) Onda: Ichibi tabela Nv2 concede; Nibi tabela Nv3 recusa Nv2.
{
  const a = jin("ichibi", 2, "manto");
  t("resumo Onda Ichibi nivelMin 2 disponivel",
    tec(a, "ondaChakra").nivelMin === 2
    && tec(a, "ondaChakra").disponivel === true);
  const r = await a.rollOndaChakra({});
  t("Onda Ichibi Nv2 usa e debita 2 (tabela)",
    r?.danoBase === planos.planoTecnicasJinchuuriki(2, "manto")
      .onda.danoBase && chakra(a) === 58);
  t("card Onda sem Ator/Atacante",
    !/Atacante|Ator:/.test(cards.at(-1)?.content ?? ""));
  const b = jin("nibi", 2, "manto");
  const antes = cards.length;
  const rb = await b.rollOndaChakra({});
  t("Onda Nibi Nv2 recusa (tabela Nv3) sem debitar/card",
    rb === null && chakra(b) === 60 && cards.length === antes
    && /Nv 3/.test(avisos.at(-1) ?? ""));
}
// (a2) Braco: Hachibi tabela Nv3; Nibi tabela Nv4 recusa Nv3.
{
  const a = jin("hachibi", 3, "manto");
  const r = await a.rollBracoChakra({});
  t("Braco Hachibi Nv3 usa (tabela), alcance/dureza do plano",
    r?.alcance === planos.planoTecnicasJinchuuriki(3, "manto")
      .braco.alcanceMetros
    && r?.dureza === planos.planoTecnicasJinchuuriki(3, "manto")
      .braco.dureza && chakra(a) === 57);
  const b = jin("nibi", 3, "modo");
  const rb = await b.rollBracoChakra({});
  t("Braco Nibi Nv3 recusa (tabela Nv4) sem debitar",
    rb === null && chakra(b) === 60);
  // Numero+Tamanho: custo do plano (dobro +2).
  const c = jin("kyuubi", 6, "manto");
  const p = planos.planoTecnicasJinchuuriki(6, "manto").braco;
  const rc = await c.rollBracoChakra({ bracos: 2, tamanho: true });
  t("Braco Numero+Tamanho custo = plano",
    rc?.custoChakra === p.aumentoNumeroCusto
      + p.aumentoTamanhoCustoExtra);
}
// (a3) Disparo tabela=geral Nv5; Bijuudama Ichibi Nv6 x Kyuubi Nv7.
{
  const a = jin("ichibi", 5, "modo");
  const r = await a.rollDisparoChakra({ rajada: true });
  const p = planos.planoTecnicasJinchuuriki(5, "modo").disparo;
  t("Disparo Nv5 rajada custo/dano do plano",
    r?.custoChakra === p.custo + p.rajadaCustoExtra
    && r?.danoBase === p.danoBase);
  const b = jin("ichibi", 4, "modo");
  t("Disparo Nv4 recusa sem debitar",
    await b.rollDisparoChakra({}) === null && chakra(b) === 60);
  const c = jin("ichibi", 6, "modo");
  t("resumo Bijuudama Ichibi nivelMin 6",
    tec(c, "bijuudama").nivelMin === 6
    && tec(c, "bijuudama").disponivel === true);
  const rc = await c.rollBijuudama({});
  t("Bijuudama Ichibi Nv6 usa, custo/dano do plano",
    rc?.custoChakra === planos.planoTecnicasJinchuuriki(6, "modo")
      .bijuudama.custo && rc?.danoBase
      === planos.planoTecnicasJinchuuriki(6, "modo").bijuudama.danoBase);
  const d = jin("kyuubi", 6, "modo");
  t("Bijuudama Kyuubi Nv6 recusa (tabela Nv7) sem debitar",
    await d.rollBijuudama({}) === null && chakra(d) === 60
    && tec(d, "bijuudama").nivelMin === 7);
  const e = jin("ichibi", 8, "forma");
  const re = await e.rollBijuudama({ cilindro: true });
  t("Bijuudama Forma cilindro 15m e +2 do plano",
    re?.area === planos.planoTecnicasJinchuuriki(8, "forma")
      .bijuudama.cilindroDiametroMetros
    && re?.danoBase === planos.planoTecnicasJinchuuriki(8, "forma")
      .bijuudama.danoBase);
}
// (a4) Sem Bijuu escolhida: fallback nivel geral (comportamento
// vigente; aviso de validarJinchuuriki ja existe).
{
  const a = jin("", 3, "manto");
  const r = await a.rollOndaChakra({});
  t("Onda sem Bijuu Nv3 usa pelo nivel geral", r !== null
    && chakra(a) === 57);
  const b = jin("", 2, "manto");
  t("Onda sem Bijuu Nv2 recusa pelo nivel geral",
    await b.rollOndaChakra({}) === null && chakra(b) === 60);
}
// (b1) Estranho nao usa tecnica geral (gate dono/mestre).
{
  const a = jin("ichibi", 8, "modo");
  const estranho = { isGM: false, id: "outro", active: true,
    targets: new Set() };
  game.user = estranho; game.users.set(estranho.id, estranho);
  const antes = cards.length;
  const r = await a.rollBijuudama({});
  game.user = gm;
  t("estranho Bijuudama recusa sem debitar/card",
    r === null && chakra(a) === 60 && cards.length === antes);
}
// (b2) Rollback por delta: card lanca apos pagar, chakra volta.
{
  const a = jin("ichibi", 6, "modo");
  falharCard = true;
  let lancou = false;
  try { await a.rollOndaChakra({}); } catch { lancou = true; }
  falharCard = false;
  t("Onda card falho devolve chakra (rollback delta)",
    lancou && chakra(a) === 60);
}
// (c) Espelhos: Nv8 usado cobra 4/turno; Nv6 cobra 3.
{
  const mk = (nivel) => ator([{ id: `y${++seq}`, type: "hijutsu",
    name: "yuki", system: { claId: "yuki", nivel,
      efeitosEscolhidos: ["espelhosDemonicos", "hyouton", "imergir"],
      escolhaDefinida: true } },
    { id: `t${++seq}`, type: "talento", name: "Ataque em Movimento",
      system: { aptidaoId: "ataqueEmMovimento" } }]);
  const a = mk(8);
  const r = await a.usarEfeitoClaHijutsu("espelhosDemonicos",
    { semDialogoUso: true, nivelUsadoHud: 8 });
  t("Espelhos Nv8 cobra 4 (evolucao H1 p.21)",
    r?.ok === true && chakra(a) === 60
      - planos.planoEspelhosDemonicos(8, 8, true).custoChakraTurno);
  const b = mk(6);
  const rb = await b.usarEfeitoClaHijutsu("espelhosDemonicos",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Espelhos Nv6 cobra 3", rb?.ok === true && chakra(b) === 57);
}
// (d) Teste de Dominio: plano manda na Dif; sem Jinchuuriki recusa;
// dificuldade forjada nao cunha.
{
  const sem = ator([]);
  t("TesteDominio sem Jinchuuriki recusa",
    await sem.rollTesteDominio() === null);
  const a = jin("nibi", 5, "manto");
  const r = await a.rollTesteDominio();
  t("TesteDominio Dif do plano (9)", r?.dif === 9 && r?.prec === 0);
  const rf = await a.rollTesteDominio("x");
  t("TesteDominio dificuldade forjada volta ao plano",
    rf?.dif === 9);
  const r2 = await a.rollTesteDominio(10);
  t("TesteDominio turno seguinte Dif 10 aceita", r2?.dif === 10);
}
// (e) Modo Kurama: Potencia da Besta Maior +4 (H1 pp.51-52) so
// estava no texto do card, nao no executor/forma desarmada.
{
  const a = jin("kyuubi", 10, "kurama");
  const r = await a.rollPotenciaBesta();
  t("Kurama Potencia Maior +4 no executor", r?.bonusMaior === 4);
  const f = a.ataquesDesarmadosDisponiveis()
    .find((x) => x.id === "potenciaBesta");
  t("Kurama Potencia Maior +4 na forma desarmada",
    f?.bonusMaior === 4);
}
console.log(`frente1-r33: ${ok}/${total}`);
if (ok !== total) process.exit(1);
