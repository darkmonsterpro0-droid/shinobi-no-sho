// Frente 1 R35 2026-12-28 — (1) planoBijuuExclusivasH1 estendido
// Gobi->Kyuubi (R34 F2, H1 pp.42-52) consumido no executor sem
// segundo caminho, GAS intacto; (2) beneficios de modo Bijuu na
// preparacao (Agi+2/acelerado/bloqueio de projetil/selos, H1
// pp.24-25,51-52), modo forjado nao cunha; (3) vizinhos:
// Ebulição retorno fora do try (ReferenceError apos pagar),
// _modoJinchuurikiAtivo sem gate de nivel/tabela, Forca do Manto
// cunhada por modo forjado.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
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
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: () => true }, combat: null,
  time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const automacao = await import("./module/automacao.mjs");
const docs = ler("./module/documents.mjs");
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
  Object.assign(a, { id: `r35-${++seq}`, name: "Teste",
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
  a.ataques = [];
  a.rollAtaque = async (hab, opts) => {
    a.ataques.push({ hab, opts }); return { total: 12, sucesso: true,
      grau: 2 }; };
  a.rollTeste = async (prec, label, dif) =>
    ({ sucesso: true, prec, label, dif, grau: 2 });
  game.actors.set(a.id, a);
  return a;
};
const jin = (bijuu, nivel, modo, extra = []) => ator([{ id: `jin${++seq}`,
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } }, ...extra]);
const chakra = (a) => a.system.recursos.chakra.value;
const planoEx = (nivel, cc = 3) => automacao.planoBijuuExclusivasH1(
  { nivel, espirito: 10, cc });
const ultimoCard = () => cards.at(-1)?.content ?? "";

// (1a) Gobi: Ebulição Jinchuuriki le nivelMin/custo/Dif/dano do
// plano (H1 p.42) e retorna sem ReferenceError (vizinho: retorno
// fora do try referenciava const do try).
{
  const a = jin("gobi", 6, "presenca");
  let r = null, erro = null;
  try { r = await a.rollEbulicao({ nivelUsado: 4, ebulicao2: false }); }
  catch (e) { erro = e; }
  const p = planoEx(4).gobiFutton.ebulicao;
  t("Ebulicao jinchuuriki retorna (sem ReferenceError)",
    !erro && r && r.nivelUsado === 4);
  t("Ebulicao dif/dano/custo do plano H1 p.42",
    r?.dif === p.dif && r?.danoBase === p.danoBase
    && chakra(a) === 60 - p.custoChakra);
  // card que lanca devolve o custo (rollback ja existia)
  const b = jin("gobi", 6, "presenca");
  falharCard = true;
  await b.rollEbulicao({ nivelUsado: 4 }).catch(() => null);
  falharCard = false;
  t("Ebulicao card falho devolve custo", chakra(b) === 60);
}
// (1b) Gobi vapor: nivelMin/custo/bonus do plano; Restricao de
// Uso so com modo valido (forjado nao bloqueia nem cunha).
{
  const a = jin("gobi", 8, "presenca");
  const r = await a.rollAceleracaoVapor();
  const p = planoEx(8).gobiFutton.aceleracaoVapor;
  t("Aceleracao-Vapor custo/bonusAgi do plano",
    r?.custo === p.custoChakra && r?.bonusAgi === p.bonusAgilidade
    && chakra(a) === 60 - p.custoChakra);
  const b = jin("gobi", 10, "presenca");
  const r2 = await b.rollForcaVapor();
  const p2 = planoEx(10).gobiFutton.forcaVapor;
  t("Forca-Vapor custo/bonus do plano",
    r2?.custo === p2.custoChakra && r2?.bonus === p2.bonusForca
    && chakra(b) === 60 - p2.custoChakra);
  const c = jin("gobi", 5, "modo"); // Modo Gobi exige Nv4: valido
  t("Restricao de Uso bloqueia vapor com Modo valido",
    await c.rollForcaVapor() === null && chakra(c) === 60);
  const d = jin("gobi", 3, "modo"); // forjado: Modo exige Nv4
  t("modo forjado nao bloqueia vapor (sem cunhar restricao)",
    d._motivoRestricaoUsoGobi({ origem: "jinchuuriki" }) === "");
}
// (1c) Rokubi: Corrosao (forma/diametro/dano/duracao do plano),
// Bolha Flutuante (custo 2/deslocamento/maxPessoas), bolhas +1.
{
  const a = jin("rokubi", 8, "forma");
  const r = await a.rollCorrosaoLesma();
  const p = planoEx(8).rokubi.corrosao;
  t("Corrosao dano/diametro/duracao do plano H1 p.44",
    r?.danoBase === p.danoBase && r?.diametroMetros === p.diametroMetros
    && r?.duracaoTurnos === p.duracaoTurnos
    && ultimoCard().includes(`${p.diametroMetros} m`));
  const b = jin("rokubi", 8, "presenca"); // sem Forma: recusa
  t("Corrosao sem Forma recusa sem debitar",
    await b.rollCorrosaoLesma() === null && chakra(b) === 60);
  const c = jin("rokubi", 7, "forma"); // forjado: Forma Rokubi Nv7
    // e valido; usa nivel 6 p/ forjar
  const c2 = jin("rokubi", 6, "forma");
  t("Corrosao Forma forjada (Nv6<7) recusa sem debitar",
    await c2.rollCorrosaoLesma() === null && chakra(c2) === 60);
  const d = jin("rokubi", 7, "presenca");
  const r4 = await d.rollBolhaFlutuante();
  const p4 = planoEx(7).rokubi.bolhaFlutuante;
  t("Bolha Flutuante jinchuuriki custo/desloc/max do plano",
    r4?.custo === p4.custoChakra
    && r4?.deslocamento === p4.deslocamentoMetros
    && r4?.maxPessoas === p4.maxPessoas
    && chakra(d) === 60 - p4.custoChakra);
  const e = jin("rokubi", 5, "presenca");
  const r5 = await e.rollSoproAcido();
  t("Sopro Acido +1 bolha do plano (danoBase)",
    r5?.danoBase === e.danoBaseNinpou(5, false)
      + planoEx(5).rokubi.tecnicasBolhas.bonusDano);
}
// (1d) Nanabi/Hachibi/Kyuubi leem o plano.
{
  const a = jin("nanabi", 10, "presenca");
  const r = await a.rollPoDePrata();
  const p = planoEx(10).nanabi.poDePrata;
  t("Po de Prata dif/diametro/cego do plano",
    r?.dif === p.difVigor && r?.area === p.diametroMetros
    && r?.cegoTurnos === p.cegoTurnos);
  const b = jin("nanabi", 8, "presenca");
  const r2 = await b.rollRedeDeFios();
  const p2 = planoEx(8).nanabi.redeDeFios;
  t("Rede dureza/diametro/duracao do plano",
    r2?.dureza === p2.durezaFios && r2?.area === p2.diametroMaxMetros
    && r2?.duracao === p2.duracao);
  const c = jin("nanabi", 9, "presenca");
  const r3 = await c.rollCasuloFios();
  const p3 = planoEx(9).nanabi.casulo;
  t("Casulo dureza/diametro do plano",
    r3?.dureza === p3.dureza && r3?.area === p3.diametroMaxMetros);
  const d = jin("hachibi", 10, "forma");
  const r4 = await d.rollTornadoPolvo();
  const p4 = planoEx(10).hachibi.tornado;
  t("Tornado area x2 do plano + retorno",
    r4?.area === 2 * 10 * p4.multiplicadorArea / 2 * 2
    && r4?.multiplicadorArea === p4.multiplicadorArea);
  const e = jin("hachibi", 9, "presenca");
  const r5 = await e.rollCaudaMorta();
  const p5 = planoEx(9).hachibi.caudaMorta;
  t("Cauda Morta duracao/kawarimi do plano",
    r5?.duracaoDias === p5.duracaoDias
    && r5?.kawarimiExtra === p5.kawarimiExtra);
  const f = jin("hachibi", 2, "presenca");
  const r6 = await f.rollTintaPolvo();
  t("Tinta nevoaNivel do plano",
    r6?.nevoaNivel === planoEx(2).hachibi.tinta.nevoaNivel);
  const g = jin("hachibi", 10, "presenca");
  const r7 = await g.rollSelamentoPolvo();
  t("Selamento acao do plano",
    r7?.acao === planoEx(10).hachibi.selamento.acao);
  const h = jin("kyuubi", 5, "presenca");
  const r8 = await h.rollCuraRaposa();
  const p8 = planoEx(5).kyuubi.curaRaposa;
  t("Cura Raposa multiplicador/sangramento do plano",
    r8?.multiplicadorRecuperacao === p8.multiplicadorRecuperacao
    && r8?.sangramentoPorTurno === p8.sangramentoPorTurno);
}
// (2) Beneficios de modo na preparacao (H1 pp.24-25,51-52).
{
  const modo = jin("gobi", 5, "modo"); // Modo Gobi Nv4+
  const sem = jin("gobi", 5, "presenca");
  t("Modo Agi+2 na precisao de Agilidade",
    modo.precisaoAtributo("agi") === sem.precisaoAtributo("agi") + 2);
  const kurama = jin("kyuubi", 10, "kurama");
  const semK = jin("kyuubi", 10, "presenca");
  t("Kurama Agi+2 na precisao de Agilidade",
    kurama.precisaoAtributo("agi") === semK.precisaoAtributo("agi") + 2);
  const forma = jin("gobi", 6, "forma");
  t("Forma perde Agi+2 (H1 p.25)",
    forma.precisaoAtributo("agi") === sem.precisaoAtributo("agi"));
  const forjado = jin("gobi", 3, "modo"); // Modo exige Nv4
  t("modo forjado nao cunha Agi+2",
    forjado.precisaoAtributo("agi") === jin("gobi", 3, "presenca")
      .precisaoAtributo("agi"));
  t("modo forjado nao cunha Forca do Manto",
    forjado.bonusForcaMantoAtivo() === 0
    && jin("ichibi", 10, "kurama").bonusForcaMantoAtivo() === 0);
  t("Manto/Modo/Kurama acelerado efetivo; Forma nao",
    jin("gobi", 5, "manto")._aceleradoEfetivo?.() === true
    && modo._aceleradoEfetivo?.() === true
    && kurama._aceleradoEfetivo?.() === true
    && forma._aceleradoEfetivo?.() === false
    && forjado._aceleradoEfetivo?.() === false);
  // Bloqueio de projetil: desarmado contra tecnica/poder.
  const manto = jin("gobi", 5, "manto");
  const v = manto.validarDefesa(null, "bloqueio",
    { habilidadeId: "cd", poder: "Suiton" });
  t("Manto bloqueia tecnica projetil desarmado (H1 p.24)",
    v.valida === true);
  const vSem = sem.validarDefesa(null, "bloqueio",
    { habilidadeId: "cd", poder: "Suiton" });
  t("sem modo, bloqueio desarmado segue impossivel",
    vSem.valida === false);
  const vForjado = forjado.validarDefesa(null, "bloqueio",
    { habilidadeId: "cd", poder: "Suiton" });
  t("modo forjado nao cunha bloqueio de projetil",
    vForjado.valida === false);
  const vForma = forma.validarDefesa(null, "bloqueio",
    { habilidadeId: "cd", poder: "Suiton" });
  t("Forma mantem bloqueio de projetil (beneficios do Manto)",
    vForma.valida === true);
  // Selos: Modo/Forma proibidos; Manto/Kurama permitem; forjado
  // nao restringe (config ja aplicava; gate de validade aqui).
  t("selos proibidos Modo/Forma, permitidos Manto/Kurama",
    modo.podeFazerSelos().pode === false
    && forma.podeFazerSelos().pode === false
    && manto.podeFazerSelos().pode === true
    && kurama.podeFazerSelos().pode === true);
  t("modo forjado nao restringe selos",
    forjado.podeFazerSelos().pode === true);
}
// (3) Fonte unica: executores Gobi->Kyuubi leem o plano (sem
// helpers soltos no ramo jinchuuriki) — checagem textual minima.
{
  const trecho = (ini, fim) => docs.slice(docs.indexOf(ini),
    docs.indexOf(fim));
  t("fonte: plano consumido nos executores estendidos",
    ["gobiFutton", "rokubi", "nanabi", "hachibi", "kyuubi"]
      .every((k) => docs.includes(`.${k}`))
    && trecho("_rollPoDePrataInterno", "_rollRedeDeFiosInterno")
      .includes("_planoExclusivasH1")
    && trecho("_rollCorrosaoLesmaInterno", "_rollTsunooriInterno")
      .includes("_planoExclusivasH1")
    && trecho("_rollCuraRaposaInterno", "rollAreiaEspecial")
      .includes("_planoExclusivasH1"));
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
