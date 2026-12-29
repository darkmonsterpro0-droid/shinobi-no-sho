// Frente 1 R31 2026-12-28 — ganchos R30 lado executor:
// (1) capanga Parceiro na falha automatica (LB p.281: comum falha
// sempre; Parceiro so se dito explicitamente; Vit maior so
// declarada) via planoCapanga da R30 F2; (2) consumidores dos
// planos puros planoPlanejamentoCombateLB (p.282, registrar sem
// criar ator) e planoMissaoLB (pp.286-287, rank efetivo D->C no
// credito existente, sem economia nova); (3) vizinhos: card da
// falha de capanga respeita messageMode, dureza sem card nao
// afirma ok, fontes de camuflagem forjadas nao empilham dado da
// mesma origem, mais-grave nao apaga AE de outro ator.
// Antes: todo capanga falhava (Parceiro idem), planos sem
// consumidor, card publico vazando rolagem cega, ok sem card.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
let falharProximoCard = false;
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => {
    if (falharProximoCard) { falharProximoCard = false;
      throw new Error("chat fora do ar"); }
    const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
let dadosFila = [];
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { const v = dadosFila.length ? dadosFila.shift() : 10;
    this.total = v; this.dice = [{ total: v }]; return this; }
  async toMessage(d) { cards.push({ ...d, id: `roll${cards.length + 1}` });
    return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
let messageMode = "public";
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: (_ns, k) => k === "messageMode" ? messageMode : false },
  combat: null, time: { worldTime: 0 } };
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
let seq = 0;
const aplicarUpdate = (obj, u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = obj;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v;
  }
};
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r31-${++seq}`, name: `Teste${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 8, derivados: {}, ryos: 0, ryosGuardados: 0,
      atributos: { agi: { valor: 5 }, vig: { valor: 10 },
        for: { valor: 6 }, des: { valor: 6 }, esp: { valor: 6 },
        int: { valor: 6 }, per: { valor: 6 } },
      habilidades: {}, pericias: {},
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.getFlag = (ns, nome) => a.flags?.[ns]?.[nome];
  a.createEmbeddedDocuments = async (_tipo, lista) => lista.map((d) => {
    const e = { ...d, id: `ef${++seq}`, parent: a,
      statuses: new Set(d.statuses ?? []) };
    e.update = async (u) => aplicarUpdate(e, u);
    e.delete = async () => { a.effects.delete(e.id); };
    a.effects.set(e.id, e);
    return e;
  });
  game.actors.set(a.id, a);
  return a;
};
const capanga = (pdmExtra = {}) => atorBase({ type: "npc",
  system: { nivel: 7, derivados: {}, ryos: 0, ryosGuardados: 0,
    pdm: { modo: "capanga", estilo: "", ...pdmExtra },
    atributos: { agi: { valor: 5 }, vig: { valor: 10 },
      for: { valor: 6 }, des: { valor: 6 }, esp: { valor: 6 },
      int: { valor: 6 }, per: { valor: 6 } },
    habilidades: {}, pericias: {},
    recursos: { chakra: { value: 50, max: 50 },
      vitalidade: { value: 1, max: 1 } },
    recursosEspeciais: {} } });

// --- (1) Capanga comum x Parceiro (LB p.281) ---
{
  const c = capanga();
  const r = await c.rollAtributo("vig", { dif: 5 });
  t("capanga comum: falha automatica atributo", r.capanga === true
    && r.sucesso === false);
  const rp = await c.rollPericia("furtividade", { dif: 5 });
  t("capanga comum: falha automatica pericia", rp.capanga === true);
  t("declarar Parceiro existe (executor)", typeof c.declararCapangaParceiroLB === "function");
  const decl = await c.declararCapangaParceiroLB?.({ parceiro: true,
    vitalidadeDeclarada: 12 });
  t("declaracao Parceiro grava e devolve plano Vit 12 sem falha",
    decl?.ok === true && decl.plano?.vitalidade === 12
    && decl.plano?.falhaAutomaticaAtributoPericia === false);
  t("Vit declarada nao cunha maximo do recurso (mesa/ficha ajusta)",
    c.system.recursos.vitalidade.max === 1);
  dadosFila = [12];
  const r2 = await c.rollAtributo("vig", { dif: 5 });
  t("Parceiro sem falha explicita: rola de verdade",
    r2.capanga !== true && r2.sucesso === true);
  dadosFila = [12];
  const r3 = await c.rollPericia("furtividade", { dif: 5 });
  t("Parceiro sem falha explicita: pericia rola", r3.capanga !== true);
  const decl2 = await c.declararCapangaParceiroLB?.({ parceiro: true,
    falhaExplicita: true, vitalidadeDeclarada: 12 });
  t("Parceiro com falha explicita: plano volta a falhar",
    decl2?.plano?.falhaAutomaticaAtributoPericia === true);
  const r4 = await c.rollAtributo("vig", { dif: 5 });
  t("Parceiro com falha explicita: falha automatica",
    r4.capanga === true && r4.sucesso === false);
  // Forjado: string nao declara Parceiro nem falha.
  const c2 = capanga();
  const declF = await c2.declararCapangaParceiroLB?.({ parceiro: "sim",
    falhaExplicita: "sim", vitalidadeDeclarada: "99" });
  t("declaracao forjada nao cunha Parceiro/Vit",
    declF?.plano?.vitalidade === 1
    && declF?.plano?.falhaAutomaticaAtributoPericia === true);
  const r5 = await c2.rollAtributo("vig", { dif: 5 });
  t("forjado segue capanga comum (falha)", r5.capanga === true);
  // Declaracao persistida na ficha futura (system.pdm) tambem vale.
  const c3 = capanga({ parceiro: true });
  dadosFila = [12];
  const r6 = await c3.rollAtributo("vig", { dif: 5 });
  t("system.pdm.parceiro true: excecao vale", r6.capanga !== true);
  const c4 = capanga({ parceiro: "true" });
  const r7 = await c4.rollAtributo("vig", { dif: 5 });
  t("system.pdm.parceiro string nao cunha", r7.capanga === true);
  // Gate: estranho nao declara; nao-capanga recusa.
  const c5 = capanga();
  const jogador = { isGM: false, id: "jogador1", active: true,
    targets: new Set() };
  game.user = jogador; game.users.set(jogador.id, jogador);
  const declGate = await c5.declararCapangaParceiroLB?.({ parceiro: true });
  t("gate: sem dono/mestre nao declara", declGate?.ok === false
    && !c5.flags["shinobi-no-sho"].capangaParceiroLB);
  game.user = gm;
  const pj = atorBase();
  const declPj = await pj.declararCapangaParceiroLB?.({ parceiro: true });
  t("nao-capanga recusa declaracao", declPj?.ok === false);
  // apresentacaoPdM expoe o plano do Parceiro p/ a ficha (gancho F3).
  const ap = c.apresentacaoPdM();
  t("apresentacaoPdM capanga expoe parceiro/falha/Vit/faixa",
    ap.parceiro === true
    && ap.falhaAutomaticaAtributoPericia === true
    && ap.vitalidade === 12 && ap.danoFaixa?.max === 7
    && ap.precisaoAtaqueSugerida === 10
    && ap.precisaoDefesaSugerida === 10);
  // Card da declaracao: so Alvo, sem Ator.
  const cardDecl = cards.filter((m) => m.flags?.["shinobi-no-sho"]?.tipo
    === "capanga-parceiro-lb").at(-1);
  t("card declaracao so Alvo", !!cardDecl
    && /Alvo:/.test(cardDecl.content) && !/Ator:/.test(cardDecl.content));
  // Trava anti-duplo-clique: duas declaracoes simultaneas, uma card.
  const c6 = capanga();
  const antes = cards.length;
  const [d1, d2] = await Promise.all([
    c6.declararCapangaParceiroLB?.({ parceiro: true }),
    c6.declararCapangaParceiroLB?.({ parceiro: true })]);
  t("trava: duplo clique nao posta 2 cards",
    [d1, d2].filter((d) => d?.ok).length === 1
    && cards.slice(antes).filter((m) => m.flags?.["shinobi-no-sho"]
      ?.tipo === "capanga-parceiro-lb").length === 1);
}

// --- (2a) Planejamento de combate (LB p.282): registrar, sem criar ---
{
  const mestre = atorBase();
  t("planejarCombateLB existe (executor)",
    typeof mestre.planejarCombateLB === "function");
  const atoresAntes = game.actors.size;
  const p = await mestre.planejarCombateLB?.({ ncJogadores: 7,
    quantidadeJogadores: 3 });
  t("planejamento: 3 capangas Vit1, Boss NC10 teto 11",
    p?.ok === true && p.plano?.capangasSugeridos === 3
    && p.plano?.capangaVitalidade === 1
    && p.plano?.bossNcSugerido === 10 && p.plano?.bossNcTeto === 11
    && p.plano?.bossAcimaDoTeto === false);
  t("planejamento nao cria ator (cena/mesa cria)",
    game.actors.size === atoresAntes);
  const cardPlan = cards.filter((m) => m.flags?.["shinobi-no-sho"]?.tipo
    === "planejamento-combate-lb").at(-1);
  t("card planejamento so Alvo com numeros do livro",
    !!cardPlan && /Alvo:/.test(cardPlan.content)
    && !/Ator:/.test(cardPlan.content)
    && /Boss NC 10/.test(cardPlan.content));
  const pArea = await mestre.planejarCombateLB?.({ ncJogadores: 7,
    quantidadeJogadores: 3, grupoTemArea: true });
  t("grupo com area: ate o dobro sinalizado",
    pArea?.plano?.capangasComAreaAte === 6
    && /dobro|6 capanga/.test(cards.at(-1).content));
  const pTeto = await mestre.planejarCombateLB?.({ ncJogadores: 7,
    quantidadeJogadores: 6 });
  t("Boss acima do teto +4 sinaliza sem impor",
    pTeto?.ok === true && pTeto.plano?.bossNcSugerido === 13
    && pTeto.plano?.bossAcimaDoTeto === true);
  const pForjado = await mestre.planejarCombateLB?.({
    ncJogadores: "7", quantidadeJogadores: 3 });
  t("planejamento forjado nao cunha nem posta card",
    pForjado?.ok === false);
  falharProximoCard = true;
  const pSemCard = await mestre.planejarCombateLB?.({ ncJogadores: 7,
    quantidadeJogadores: 3 });
  t("planejamento sem card nao afirma ok (nada gravado, retry)",
    pSemCard?.ok === false);
  // Gate dono/mestre.
  const alheio = atorBase();
  const jogador = { isGM: false, id: "jogador2", active: true,
    targets: new Set() };
  game.user = jogador; game.users.set(jogador.id, jogador);
  const pGate = await alheio.planejarCombateLB?.({ ncJogadores: 7,
    quantidadeJogadores: 3 });
  t("gate: estranho nao planeja pelo ator", pGate?.ok === false);
  game.user = gm;
}

// --- (2b) Missao (LB pp.286-287): rank efetivo no credito ---
{
  const fonte = atorBase();
  const p1 = atorBase(); const p2 = atorBase();
  const rD = await fonte.creditarRecompensaMissao("D", [p1, p2],
    { foraDoPais: true });
  t("missao D fora do pais vira C no credito (300+30x2=360)",
    rD?.ok === true && rD.rank === "C" && rD.rankOriginal === "D"
    && rD.porShinobi === 360 && p1.system.ryos === 360
    && p2.system.ryos === 360);
  const cardMissao = cards.filter((m) => m.flags?.["shinobi-no-sho"]
    ?.tipo === "economia").at(-1);
  t("card missao nomeia rank efetivo D->C",
    /rank <strong>C<\/strong>/.test(cardMissao.content)
    && /fora do país|distante/.test(cardMissao.content));
  const p3 = atorBase();
  const rD2 = await fonte.creditarRecompensaMissao("D", [p3],
    { foraDoPais: "sim" });
  t("foraDoPais forjado nao promove rank (D=100+10x3=130)",
    rD2?.rank === "D" && rD2.porShinobi === 130);
  const p4 = atorBase();
  const rA = await fonte.creditarRecompensaMissao("A", [p4]);
  t("missao A expoe encontro 80% sem cunhar custo",
    rA?.encontroShinobiPercentual === 80 && !("custo" in rA));
  t("card A nomeia encontro 80%",
    /80%/.test(cards.filter((m) => m.flags?.["shinobi-no-sho"]?.tipo
      === "economia").at(-1).content));
  const p5 = atorBase();
  const rB = await fonte.creditarRecompensaMissao("B", [p5]);
  t("missao B: quem pode Chuunin/Jounin, encontro sem % (null)",
    rB?.quemPode === "chuuninOuJounin"
    && rB.encontroShinobiPercentual === null);
  const rX = await fonte.creditarRecompensaMissao("X", [atorBase()]);
  t("rank forjado recusa sem creditar", rX?.ok === false);
}

// --- (3) Vizinhos ---
{
  // Card da falha automatica respeita messageMode (rolagem cega).
  messageMode = "blind";
  const c = capanga();
  await c.rollAtributo("vig", { dif: 5 });
  const cardFalha = cards.at(-1);
  t("falha capanga respeita messageMode blind (nao vaza publico)",
    cardFalha.messageMode === "blind");
  messageMode = "public";
  // Dureza: card que falha nao afirma ok (nada gravado).
  const a = atorBase();
  falharProximoCard = true;
  const rd = await a.resolverDurezaObjetoLB({ alvo: "objeto",
    dureza: 5, danoBase: 7 });
  t("dureza sem card: ok false p/ retry, plano preservado",
    rd?.ok === false && rd.plano?.quebra === true);
  const rd2 = await a.resolverDurezaObjetoLB({ alvo: "objeto",
    dureza: 5, danoBase: 7 });
  t("dureza retry com card: ok true", rd2?.ok === true);
  // Camuflagem: fontes forjadas da mesma origem nao empilham.
  const atk = atorBase();
  const cam = atk._camuflagemAtaqueLB({ camuflagemLB: { tipo: "parcial",
    origem: "ambiente", localizouAproximado: true,
    fontesAdicionais: [
      { tipo: "total", origem: "individual" },
      { tipo: "total", origem: "individual" },
      { tipo: "parcial", origem: "individual" },
      { tipo: "total", origem: "escuridao" },
      { tipo: "total", origem: "escuridao" }] } });
  t("camuflagem: 1 dado por origem (ambiente+individual+escuridao)",
    cam.dadosErro.length === 3
    && JSON.stringify(cam.dadosErro.map((d) => d.falhaMax)) === "[2,4,4]");
  // Mais-grave: nao apaga AE cujo dono e outro ator.
  const dono = atorBase(); const outro = atorBase();
  const aeGrave = (await dono.createEmbeddedDocuments("ActiveEffect",
    [{ name: "indefeso", disabled: false, statuses: ["sns-indefeso"],
      flags: { "shinobi-no-sho": { condicao: { id: "indefeso" } } } }]))[0];
  const aeMenorAlheio = (await outro.createEmbeddedDocuments(
    "ActiveEffect", [{ name: "atordoado", disabled: false,
      statuses: ["sns-atordoado"],
      flags: { "shinobi-no-sho": { condicao: { id: "atordoado" } } } }]))[0];
  const removidas = await dono.sincronizarMaisGraveLB(aeMenorAlheio);
  t("mais-grave nao apaga AE de outro ator",
    removidas === 0 && outro.effects.has(aeMenorAlheio.id)
    && dono.effects.has(aeGrave.id));
  // Fonte unica: planos consumidos, nao copiados.
  t("documents importa os 3 planos da R30",
    /planoCapanga/.test(doc) && /planoPlanejamentoCombateLB/.test(doc)
    && /planoMissaoLB/.test(doc));
}

console.log(`\nFrente1 R31: ${ok}/${total}`);
if (ok !== total) process.exit(1);
