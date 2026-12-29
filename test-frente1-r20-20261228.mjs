// Frente 1 R20 2026-12-28 — ganchos R19 no executor:
// 1. Concedido Mokuton (LB p.176): Doton/Suiton 1 grátis, Canhão
//    com nível Mokuton — sem item dono o tile era só chip; executor
//    delega ao item.usar (fonte única de débito) sem materializar.
// 2. Hipnose Sharingan (LB pp.186-187): 9 subefeitos, base 5;
//    Paralisar +nível do efeito (Int 10), Roubar +chakra do jutsu,
//    Controlar Bijuu só PdM, Falsa Morte 1x/cena. Sem subId recusa
//    nomeando custos (padrão Arma Elétrica/Bakudan R19).
// 3. Golem Senju materializado (LB p.177): números fecham no
//    livro (attrs do usuário, Força=Espírito, imenso/colossal,
//    dureza 0, metade da Vitalidade, perícias 0, custo=nivel
//    usado, 1 controlado/cena, curar metade do custo).
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => d };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
globalThis.game = { user: { isGM: true, id: "gm" },
  i18n: { localize: (s) => s }, messages: [],
  actors: new Map(), scenes: new Map(),
  settings: { get: () => false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: {} };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor, ShinobiItem } =
  await import("./module/documents.mjs");
const { descritorPorSnsId, propostaUso, planoHipnoseSharingan,
  planoGolemMokuton, subCustosEfeito } =
  await import("./module/automacao.mjs");
const { resolverCustoFormulaRestrito } =
  await import("./module/config.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (s, a, b) => { const i = s.indexOf(a);
  return i < 0 ? "" : s.slice(i, s.indexOf(b, i) > i
    ? s.indexOf(b, i) : i + 6000); };
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: "r20", uuid: "Actor.r20", name: "Teste",
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3, jogador: 3 },
    system: { nivel: 8,
      atributos: { for: { valor: 6 }, des: { valor: 5 },
        agi: { valor: 5 }, per: { valor: 9 }, int: { valor: 12 },
        vig: { valor: 10 }, esp: { valor: 14 } },
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.update = aplicarUpdate(a);
  return a;
};
const itemMokuton = (nivel) => ({ id: "senju1", type: "hijutsu",
  name: "Senju", system: { claId: "senju", nivel,
    efeitosEscolhidos: ["mokuton"] } });

// 1. Executor concedido Mokuton.
{
  const a = atorBase({ items: [itemMokuton(7)] });
  t("executor concedido existe",
    typeof a.usarPoderConcedidoMokuton === "function");
  const chamadas = [];
  const usarOriginal = ShinobiItem.prototype.usar;
  ShinobiItem.prototype.usar = async function (opts) {
    chamadas.push({ item: this, opts }); return true; };
  try {
    const r = await a.usarPoderConcedidoMokuton?.("doton", {});
    t("Canhão Doton concedido delega ao item.usar sem materializar",
      r?.ok === true && chamadas.length === 1
      && chamadas[0].item.system.poderId === "doton"
      && chamadas[0].item.system.efeitoId === "canhao"
      && chamadas[0].item.actor === a
      && a.items.length === 1);
    t("nível padrão = nível Mokuton (7), teto comum",
      chamadas[0]?.opts.nivelUsado === 7);
    const r2 = await a.usarPoderConcedidoMokuton?.("suiton",
      { nivelUsado: 3 });
    t("Suiton concedido aceita nível usado menor",
      r2?.ok === true && chamadas[1]?.opts.nivelUsado === 3);
    const r3 = await a.usarPoderConcedidoMokuton?.("katon", {});
    t("elemento não concedido recusa sem delegar",
      r3?.ok === false && chamadas.length === 2);
    const r4 = await a.usarPoderConcedidoMokuton?.("doton",
      { efeitoId: "barreira" });
    t("efeito não-Canhão sem escolha gravada recusa (não cunha)",
      r4?.ok === false && chamadas.length === 2
      && /escolha|evoluir|materializ/i.test(r4.motivo ?? ""));
    const sem = atorBase({ items: [] });
    const r5 = await sem.usarPoderConcedidoMokuton?.("doton", {});
    t("sem Mokuton recusa", r5?.ok === false
      && chamadas.length === 2);
    // Trava: segunda chamada concorrente recusa.
    let liberar;
    ShinobiItem.prototype.usar = () =>
      new Promise((res) => { liberar = () => res(true); });
    const p1 = a.usarPoderConcedidoMokuton?.("doton", {});
    const r6 = await a.usarPoderConcedidoMokuton?.("doton", {});
    liberar?.(); await p1;
    t("trava anti-duplo-clique no concedido",
      r6?.ok === false && /aguarde/i.test(r6.motivo ?? ""));
  } finally { ShinobiItem.prototype.usar = usarOriginal; }
  // Gate dono/mestre: usuário estranho não usa.
  const userAntes = globalThis.game.user;
  globalThis.game.user = { isGM: false, id: "estranho" };
  try {
    const r = await a.usarPoderConcedidoMokuton?.("doton", {});
    t("gate dono/mestre no concedido", r?.ok === false);
  } finally { globalThis.game.user = userAntes; }
}

// 2. Hipnose: subCustos + plano + proposta.
{
  const subs = subCustosEfeito?.("hipnoseSharingan") ?? [];
  t("9 subefeitos da Hipnose (pp.186-187)", subs.length === 9);
  const porId = Object.fromEntries(subs.map((s) => [s.id, s]));
  t("ações do livro nos subefeitos",
    porId.conseguirInformacao?.acao === "1 rodada"
    && porId.alterarAtitude?.acao === "1 rodada"
    && porId.nocautear?.acao === "Padrão"
    && porId.paralisar?.acao === "Padrão"
    && porId.controlarMente?.acao === "Padrão"
    && porId.controlarBijuu?.acao === "Padrão"
    && porId.roubarTecnica?.acao === "Completa"
    && porId.falsaMorte?.acao === "Movimento"
    && porId.sobreporGenjutsu?.acao === "Padrão");
  t("base 5 nos subefeitos simples",
    ["conseguirInformacao", "alterarAtitude", "nocautear",
     "controlarMente", "controlarBijuu", "falsaMorte",
     "sobreporGenjutsu"].every((id) =>
      porId[id]?.custoChakra === 5));
  t("fórmulas Paralisar/Roubar resolvem com contexto declarado",
    resolverCustoFormulaRestrito(porId.paralisar?.formula,
      { nivelEfeitoParalisar: 6 }) === 11
    && resolverCustoFormulaRestrito(porId.roubarTecnica?.formula,
      { custoChakraJutsuRoubado: 4 }) === 9
    && resolverCustoFormulaRestrito(porId.paralisar?.formula, {})
      === null
    && resolverCustoFormulaRestrito(porId.roubarTecnica?.formula, {})
      === null);
  const d = descritorPorSnsId(
    "sns.efeito-restrito.cla-uchiha.hipnoseSharingan");
  t("descritor Hipnose carrega subCustos",
    (d?.custo?.subCustos?.length ?? 0) === 9);
  const semSub = propostaUso(d, {});
  t("proposta sem subId exige subação e não cobra",
    semSub?.proposta.exigeSubAcao === true
    && semSub?.proposta.custoResolvido.chakra === null);
  const comSub = propostaUso(d, { subId: "nocautear" });
  t("proposta com subId cobra 5",
    comSub?.proposta.custoResolvido.chakra === 5);
  const par = propostaUso(d, { subId: "paralisar",
    nivelEfeitoParalisar: 6 });
  t("proposta Paralisar cobra 5+nível do efeito",
    par?.proposta.custoResolvido.chakra === 11);
  // Plano puro do executor.
  t("plano sem subId recusa nomeando custos",
    planoHipnoseSharingan?.("")?.ok === false
    && /5/.test(planoHipnoseSharingan("").motivo)
    && /Paralisar/.test(planoHipnoseSharingan("").motivo));
  t("plano subId inválido recusa",
    planoHipnoseSharingan?.("inventado")?.ok === false);
  t("plano Paralisar exige Int 10 e nível declarado",
    planoHipnoseSharingan?.("paralisar",
      { inteligencia: 9, nivelEfeitoParalisar: 6 })?.ok === false
    && planoHipnoseSharingan?.("paralisar",
      { inteligencia: 12 })?.ok === false
    && planoHipnoseSharingan?.("paralisar",
      { inteligencia: 12, nivelEfeitoParalisar: 6 })?.custo === 11);
  t("plano Roubar exige chakra do jutsu declarado",
    planoHipnoseSharingan?.("roubarTecnica", {})?.ok === false
    && planoHipnoseSharingan?.("roubarTecnica",
      { custoChakraJutsuRoubado: 0 })?.custo === 5);
  t("plano Controlar Bijuu só PdM",
    planoHipnoseSharingan?.("controlarBijuu",
      { ehPdM: false })?.ok === false
    && planoHipnoseSharingan?.("controlarBijuu",
      { ehPdM: true })?.custo === 5);
  t("plano Falsa Morte 1x/cena",
    planoHipnoseSharingan?.("falsaMorte",
      { falsaMorteUsadaCena: true })?.ok === false
    && planoHipnoseSharingan?.("falsaMorte", {})?.custo === 5);
  const exec = trecho(doc, "async _usarEfeitoClaHijutsuInterno",
    "async usarEfeitoPk");
  t("executor genérico cobra subId da Hipnose (não 5 fixo)",
    exec.includes("hipnoseSharingan")
    && exec.includes("planoHipnoseSharingan"));
  t("Falsa Morte grava flag de cena e reset limpa",
    exec.includes("hipnoseFalsaMorteCena")
    && doc.includes('"hipnoseFalsaMorteCena"'));
}

// 3. Golem Senju materializado.
{
  const plano = planoGolemMokuton?.({ nivelMokuton: 7,
    espirito: 14, vitalidadeMax: 41 });
  t("plano golem Nv7: custo 7, imenso, metade da Vit (p.177)",
    plano?.ok === true && plano.custo === 7
    && plano.tamanhoId === "imenso"
    && plano.vitalidadeMax === 20 && plano.forca === 14
    && plano.dureza === 0);
  const plano10 = planoGolemMokuton?.({ nivelMokuton: 10,
    espirito: 14, vitalidadeMax: 40, nivelUsado: 99 });
  t("plano golem Nv10: colossal, nível usado preso ao possuído",
    plano10?.tamanhoId === "colossal"
    && plano10?.nivelUsado === 10 && plano10?.custo === 10);
  t("plano golem abaixo de 7 recusa",
    planoGolemMokuton?.({ nivelMokuton: 6 })?.ok === false);
  const a = atorBase({ items: [itemMokuton(7)] });
  t("criarGolemMokuton existe",
    typeof a.criarGolemMokuton === "function");
  const criados = [];
  globalThis.Actor.create = async (dados) => {
    const g = { id: `golem${criados.length + 1}`,
      uuid: `Actor.golem${criados.length + 1}`, ...dados };
    criados.push(g); globalThis.game.actors.set(g.id, g);
    return g; };
  try {
    const r = await a.criarGolemMokuton?.({});
    t("golem criado cobrando nível usado (7)",
      r?.ok === true && criados.length === 1
      && a.system.recursos.chakra.value === 43);
    const g = criados[0] ?? {};
    t("ficha do golem: Força=Espírito, metade Vit, dureza 0",
      g.system?.atributos?.for?.valor === 14
      && g.system?.recursos?.vitalidade?.max === 20
      && g.system?.recursos?.vitalidade?.value === 20
      && g.system?.recursos?.dureza === 0);
    t("golem nasce do dono (ownership + flag de identidade)",
      g.ownership?.jogador === 3
      && g.flags?.["shinobi-no-sho"]?.tipo === "golemMokuton"
      && g.flags?.["shinobi-no-sho"]?.donoUuid === "Actor.r20");
    const r2 = await a.criarGolemMokuton?.({});
    t("1 golem controlado por cena: segundo recusa sem cobrar",
      r2?.ok === false && criados.length === 1
      && a.system.recursos.chakra.value === 43);
    const pobre = atorBase({ items: [itemMokuton(7)] });
    pobre.system.recursos.chakra.value = 3;
    const r3 = await pobre.criarGolemMokuton?.({});
    t("sem chakra não cria nem debita",
      r3?.ok === false && criados.length === 1
      && pobre.system.recursos.chakra.value === 3);
  } finally { delete globalThis.Actor.create;
    globalThis.game.actors.clear(); }
  t("reset de cena limpa flag do golem",
    doc.includes('"golemMokutonCena"'));
  const curar = trecho(doc, "async _curarGolemMokutonInterno",
    "async usarSoproElementoNaturalKaton");
  t("curar recusa golem materializado de outro dono",
    curar.includes("golemMokuton") && curar.includes("donoUuid"));
}

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
