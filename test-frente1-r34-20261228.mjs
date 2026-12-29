// Frente 1 R34 2026-12-28 — (a) planoBijuuExclusivasH1 (R33,
// H1 pp.30-41) consumido no executor sem segundo caminho;
// (b) Modo Kurama (H1 pp.51-52) no planoModosBijuu + executor +
// dureza de corpo dos modos (H1 pp.24-25,51-52) na defesa;
// (c) Tsubaki Retirada/Trespassar (H1 p.16) — executor ja aceita
// (R32), falta rollback da flag de rodada se o ataque lanca;
// (d) vizinhos: Vulcao/Nekozume-GAS/Sopro Acido sem rollback
// pos-pagamento, Potencia da Besta sem trava anti-duplo-clique.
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
const planos = await import("./module/automacao-planos.mjs");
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
  Object.assign(a, { id: `r34-${++seq}`, name: "Teste",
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
    a.ataques.push({ hab, opts }); return { total: 12, sucesso: true }; };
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
const planoEx = (nivel, cc = 3) => automacao.planoBijuuExclusivasH1(
  { nivel, espirito: 10, cc });

// (b1) Plano de modos cobre Modo Kurama (H1 pp.51-52): regras do
// Manto + dureza total 3, Agi+2, acelerado, Potencia Maior +4,
// custo 10, Sensor, Transformacao Parcial permitida.
{
  const p = planos.planoModosBijuu(10, "kurama");
  const manto = planos.planoModosBijuu(10, "manto");
  t("plano Kurama dureza 3 Agi+2 acelerado letal bloqueia",
    p.durezaCorpo === 3 && p.bonusAgilidade === 2
    && p.acelerado === true && p.desarmadoLetal === true
    && p.bloqueiaProjetil === true);
  t("plano Kurama Forca = Manto, selos/Braco permitidos",
    p.bonusForca === manto.bonusForca && p.bonusForca > 0
    && p.podeSelos === true && p.podeBracoChakra === true);
  t("plano Kurama Potencia Maior +4 custo 10 Sensor TP",
    p.potenciaMaior === true && p.bonusPotenciaMaior === 4
    && p.custoAtivacao === 10
    && p.sensorEmocoesNegativas === true
    && p.transformacaoParcial === true);
  t("plano demais modos sem Sensor/TP/custo Kurama",
    planos.planoModosBijuu(6, "modo").sensorEmocoesNegativas === false
    && planos.planoModosBijuu(6, "forma").custoAtivacao === null
    && planos.planoModosBijuu(6, "manto").bonusPotenciaMaior === 0);
}
// (b2) Dureza de corpo dos modos vale na defesa (maior vence,
// LB p.274-275); modo forjado sem tabela/nivel nao cunha.
{
  t("dureza Manto 1 Modo 2 Forma 3 Kurama 3",
    jin("ichibi", 5, "manto").durezaCorpoEfetiva() === 1
    && jin("ichibi", 5, "modo").durezaCorpoEfetiva() === 2
    && jin("ichibi", 5, "forma").durezaCorpoEfetiva() === 3
    && jin("kyuubi", 10, "kurama").durezaCorpoEfetiva() === 3);
  t("dureza Presenca 0 e Kurama forjado (Ichibi/Kyuubi Nv9) 0",
    jin("ichibi", 5, "presenca").durezaCorpoEfetiva() === 0
    && jin("ichibi", 10, "kurama").durezaCorpoEfetiva() === 0
    && jin("kyuubi", 9, "kurama").durezaCorpoEfetiva() === 0);
  const a = jin("kyuubi", 10, "kurama");
  a.system.recursos.dureza = 5;
  t("dureza manual maior vence o modo (sem somar)",
    a.durezaCorpoEfetiva() === 5);
  t("sem Jinchuuriki dureza segue 0",
    ator([]).durezaCorpoEfetiva() === 0);
}
// (b3) Executor Modo Kurama consome o plano (custo/numeros do
// card e do retorno), gate Presenca e rollback ja existiam.
{
  const a = jin("kyuubi", 10, "presenca");
  const r = await a.rollModoKurama({});
  const p = planos.planoModosBijuu(10, "kurama");
  t("Modo Kurama debita custo do plano e retorna numeros dele",
    r?.custoChakra === p.custoAtivacao && chakra(a) === 50
    && r?.durezaCorpo === p.durezaCorpo
    && r?.bonusAgilidade === p.bonusAgilidade
    && r?.bonusPotenciaMaior === p.bonusPotenciaMaior);
  const b = jin("kyuubi", 10, "manto");
  t("Modo Kurama sem Presenca recusa sem debitar",
    await b.rollModoKurama({}) === null && chakra(b) === 60);
}
// (a1) Nekozume/Sangoshou/Vulcao Jinchuuriki leem o plano H1.
{
  const a = jin("nibi", 4, "forma");
  const r = await a.rollNekozume();
  t("Nekozume Jin acao/tipo do plano, custo 0",
    r?.acao === planoEx(4).nekozume.acao
    && r?.tipoDano === planoEx(4).nekozume.tipoDano
    && r?.custo === 0 && chakra(a) === 60);
  const b = jin("sanbi", 6, "modo");
  const rb = await b.rollSangoshou();
  const ps = planoEx(6).sangoshou;
  t("Sangoshou Jin Dif/dureza/absorcao/impedido do plano",
    rb?.difEscape === ps.difEscape && rb?.dureza === ps.durezaCorais
    && rb?.absorcao === ps.absorcaoCorais
    && rb?.impedido === ps.impedido && rb?.indefeso === ps.indefeso
    && /impedido/.test(cards.at(-1)?.content ?? ""));
  const c = jin("yonbi", 10, "forma");
  const rc = await c.rollVulcao();
  const pv = planoEx(10).vulcao;
  t("Vulcao Jin circulos/diametro/dano+2 do plano",
    rc?.circulos === pv.circulos
    && rc?.diametroCirculoMetros === pv.diametroCirculoMetros
    && rc?.danoBase === c.danoBaseNinpou(10, false)
      + planoEx(10).yonbiYouton.danoAdicional
    && chakra(c) === 50);
}
// (a2) Tsunoori e Sabaku leem o plano (custo/dano/Dif/nuvem).
{
  const a = jin("gobi", 8, "forma");
  const r = await a.rollTsunoori({});
  const pt = planoEx(8, a.habilidadeEfetiva("cc")).tsunoori;
  t("Tsunoori custo/Dif do plano, dano de arma do plano",
    r?.custoChakra === pt.custoChakra && r?.dif === pt.difVigor
    && a.ataques.at(-1)?.opts?.danoBase
      === a.danoBaseCorporal(pt.danoArma)
    && chakra(a) === 60 - pt.custoChakra);
  const b = jin("ichibi", 5, "presenca");
  const rb = await b.rollAreiaSuspensa({});
  const psb = planoEx(5).sabaku;
  t("Areia Suspensa custo/deslocamento do plano",
    rb?.custoChakra === psb.custoAreiaSuspensa
    && rb?.deslocamento === psb.deslocamentoNuvem
    && chakra(b) === 60 - psb.custoAreiaSuspensa);
  const c = jin("ichibi", 6, "presenca");
  const rc = await c.rollArmaduraAreia({});
  t("Armadura de Areia dureza do plano",
    rc?.dureza === planoEx(6).sabaku.durezaArmadura);
  const d = jin("ichibi", 7, "presenca");
  const rd = await d.rollAreiaEspecial();
  t("Areia Especial compartimentos do plano",
    rd?.compartimentos
      === planoEx(7).sabaku.compartimentosAreiaEspecial);
}
// (a3) Sem segundo caminho: executor importa e usa o plano;
// numeros soltos antigos fora dos trechos consumidos.
{
  t("documents importa planoBijuuExclusivasH1",
    /planoBijuuExclusivasH1/.test(docs)
    && (docs.match(/_planoExclusivasH1\(/g) ?? []).length >= 6);
  const iTs = docs.indexOf("async _rollTsunooriInterno");
  const trechoTs = docs.slice(iTs,
    docs.indexOf("async rollTornadoPolvo", iTs));
  t("Tsunoori sem custo 4/dano 6/Dif soltos",
    !/_pagarTecnicaJinchuuriki\(4/.test(trechoTs)
    && !/danoBaseCorporal\(6\)/.test(trechoTs)
    && !/difTsunoori\(/.test(trechoTs));
}
// (d1) Rollback vizinhos: card lanca apos pagar devolve o pago
// real (Vulcao custo+Tremor; Sopro Acido custo).
{
  const a = jin("yonbi", 10, "forma");
  a.temEfeito = () => true; // Tremor Nv4 junto (4)
  falharCard = true;
  let lancou = false;
  try { await a.rollVulcao(); } catch { lancou = true; }
  falharCard = false;
  t("Vulcao card falho devolve custo+Tremor (14)",
    lancou && chakra(a) === 60);
  const b = jin("rokubi", 5, "presenca");
  // Rokubi Jinchuuriki: fonte do Sopro Acido via compartilhado.
  falharCard = true;
  lancou = false;
  try { await b.rollSoproAcido(); } catch { lancou = true; }
  falharCard = false;
  t("Sopro Acido card falho devolve custo",
    lancou && chakra(b) === 60);
}
// (d2) Potencia da Besta: trava anti-duplo-clique (2o clique
// enquanto o 1o rola nao ataca de novo).
{
  const a = jin("nibi", 4, "manto");
  const liberadores = [];
  a.rollAtaque = async (hab, opts) => {
    a.ataques.push({ hab, opts });
    await new Promise((res) => { liberadores.push(res); });
    return { total: 12, sucesso: true }; };
  const p1 = a.rollPotenciaBesta();
  const p2 = a.rollPotenciaBesta();
  await new Promise((res) => setTimeout(res, 10));
  for (const liberar of liberadores) liberar();
  const [r1, r2] = await Promise.all([p1, p2]);
  t("Potencia duplo clique ataca uma vez so",
    a.ataques.length === 1 && r1?.danoBase > 0
    && (r2 === null || r2?.ok === false));
}
// (c) Tsubaki Trespassar: ataque que lanca devolve a flag de
// rodada (1x/rodada nao some sem ataque); Retirada concedida
// segue aceita pelo executor (R32, regressao).
{
  const talento = (id) => ({ id: `t${++seq}`, type: "talento",
    name: id, system: { aptidaoId: id, talentoId: id } });
  const a = ator([talento("tsubakiNoMai"),
    talento("ataqueEmMovimento"), talento("ataqueMultiplo"),
    talento("artesaoDeOssos")]);
  a.system.atributos.agi.valor = 12;
  const motivo = a._motivoPreRequisitoH1("tsubakiNoMai");
  if (motivo) console.log("nota Tsubaki motivo:", motivo);
  const rr = await a.usarAptidaoCombate("retiradaRapida");
  t("Retirada concedida Tsubaki aceita (executor R32)",
    rr?.sucesso === true);
  // Trespassar comum (sem Tsubaki): flag 1x/rodada + ataque lanca.
  const b = ator([talento("trespassar")]);
  b.rollAtaque = async () => { throw new Error("ataque caiu"); };
  let lancou = false;
  try { await b.usarAptidaoCombate("trespassar"); }
  catch { lancou = true; }
  t("Trespassar ataque falho devolve flag de rodada",
    lancou && !b._flagAptidao("trespassarRodada"));
}

// (d3) Bolha de Tinta (GAS p.106): card lanca apos pagar e
// gravar contador 2a vez/cena — devolve custo e contador.
{
  const a = jin("rokubi", 5, "presenca");
  const alvo = ator([]);
  a._alvoMirado = () => alvo;
  falharCard = true;
  let lancou = false;
  try { await a.rollBolhaTinta(); } catch { lancou = true; }
  falharCard = false;
  const mapa = a._flagAptidao("bolhaTintaAlvosCena") ?? {};
  t("Bolha Tinta card falho devolve custo e contador",
    lancou && chakra(a) === 60 && !mapa[alvo.uuid]);
}

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
