// Frente 1 R36 2026-12-28 — ganchos R35: (1) Agi+2/acelerado de
// modo Jinchuuriki nos derivados (deslocamento/Esquiva/iniciativa,
// H1 pp.24-25,51-52; helper unico _beneficiosModoJinchuuriki,
// forjado nao cunha, Forma perde, Kurama mantem); (2) +1 Dif de
// resistencia das bolhas do Rokubi no executor com teste proprio
// (H1 p.45; atributo nao consta p/ Tinta/Sopro/Sufocante — mesa
// informa, sistema nao inventa); (3) consumidores planoJitonH1/
// planoJuuinkaH1: gate Esp/Vig + incompatibilidade Juuinka
// (H1 pp.54-57), gate de vertente Jiton so com prova (Terceiro
// Olho so Sakin, H1 p.53/H2 p.67; vertente nao guardada nao
// cunha); (4) vizinhos gate/trava nos executores tocados.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d,
      id: `msg${cards.length + 1}`, author: globalThis.game.user };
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
class CampoStub { constructor(o) { Object.assign(this, o); } }
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) },
  data: { fields: new Proxy({}, { get: () => CampoStub }) },
  abstract: { TypeDataModel: class { prepareDerivedData() {} } } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const { ShinobiData } = await import("./module/data/actor.mjs");
const automacao = await import("./module/automacao.mjs");
const docs = ler("./module/documents.mjs");
const atorData = ler("./module/data/actor.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = a;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (items = [], attrs = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r36-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 }, ...attrs },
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
  a.rollAtaque = async () => ({ total: 12, sucesso: true, grau: 2 });
  a.testes = [];
  a.rollTeste = async (prec, label, dif) => {
    a.testes.push({ prec, label, dif });
    return { sucesso: true, prec, label, dif, grau: 2 }; };
  game.actors.set(a.id, a);
  return a;
};
const jin = (bijuu, nivel, modo, extra = []) => ator([{ id: `jin${++seq}`,
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } }, ...extra]);
const talento = (id) => ({ id: `t${++seq}`, type: "talento",
  name: id, system: { aptidaoId: id, talentoId: id } });
const chakra = (a) => a.system.recursos.chakra.value;
const vit = (a) => a.system.recursos.vitalidade.value;
const ultimoCard = () => cards.at(-1)?.content ?? "";
// Derivado real (ShinobiData.prepareDerivedData) com parent ator.
const derivado = (a) => {
  const d = Object.create(ShinobiData.prototype);
  Object.assign(d, { nivel: 10, tamanho: "Médio",
    postura: "nenhuma", identidade: { cla: "", claId: "" },
    claHijutsu: { legado: false }, criacao: {}, configuracoes: {},
    kugutsu: { receptaculo: {} }, sociais: {},
    atributos: Object.fromEntries(["for", "des", "agi", "per",
      "int", "vig", "esp"].map((id) => [id,
      { valor: a.system.atributos[id].valor, outro: 0 }])),
    habilidades: { cc: { base: 3, outro: 0 },
      cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
      lm: { base: 3, outro: 0 } },
    pericias: { prontidao: { pontos: 0, outro: 0 },
      arte: { pontos: 0, outro: 0 },
      mecanismos: { pontos: 0, outro: 0 } },
    recursos: { vitalidade: { value: 60, max: 60 },
      chakra: { value: 60, max: 60 },
      absorcao: { value: 0, max: 0 } },
    recursosEspeciais: {} });
  d.parent = a;
  a.system = d;
  d.prepareDerivedData();
  return d;
};

// (1) Derivados: base Agi6 -> desloc 13, ESQ 9, iniciativa 9
// (Agi6+Prontidao3). Manto: acelerado dobra Agi desloc (16) e
// +2 iniciativa, sem Agi+2. Modo: Agi+2 (ESQ 11, desloc com
// (6+2)x2=16 -> 18, iniciativa 8+3+2=13). Forma perde os dois.
// Kurama mantem. Forjado = presenca. Corpulencia nega o
// beneficio do acelerado (LB pp.150-151), Agi+2 fica.
{
  const base = derivado(jin("gobi", 5, "presenca"));
  t("base desloc/ESQ/iniciativa",
    base.derivados.deslocamento === 13
    && base.habilidades.esq.valor === 9
    && base.derivados.iniciativaBonus === 9);
  const manto = derivado(jin("gobi", 5, "manto"));
  t("Manto acelerado: desloc 16, iniciativa +2, ESQ sem Agi+2",
    manto.derivados.deslocamento === 16
    && manto.derivados.iniciativaBonus === 11
    && manto.habilidades.esq.valor === 9);
  const modo = derivado(jin("gobi", 5, "modo"));
  t("Modo Agi+2/acelerado: desloc 18, ESQ 11, iniciativa 13",
    modo.derivados.deslocamento === 18
    && modo.habilidades.esq.valor === 11
    && modo.derivados.iniciativaBonus === 13
    && modo.derivados.iniciativaComposicao.agilidade === 8
    && modo.derivados.iniciativaComposicao.acelerado === 2);
  const forma = derivado(jin("gobi", 6, "forma"));
  t("Forma perde Agi+2 e acelerado (H1 p.25)",
    forma.habilidades.esq.valor === 9
    && forma.derivados.iniciativaComposicao.agilidade === 6
    && forma.derivados.iniciativaComposicao.acelerado === 0);
  const kurama = derivado(jin("kyuubi", 10, "kurama"));
  t("Kurama mantem Agi+2/acelerado (H1 pp.51-52)",
    kurama.derivados.deslocamento === 18
    && kurama.habilidades.esq.valor === 11
    && kurama.derivados.iniciativaBonus === 13);
  const forjado = derivado(jin("gobi", 3, "modo")); // Modo Nv4+
  t("modo forjado nao cunha derivado",
    forjado.derivados.deslocamento === 13
    && forjado.habilidades.esq.valor === 9
    && forjado.derivados.iniciativaBonus === 9);
  const corp = derivado(jin("gobi", 5, "modo", [talento("corpulencia")]));
  t("Corpulencia nega acelerado, Agi+2 fica",
    corp.derivados.deslocamento === 14
    && corp.habilidades.esq.valor === 11
    && corp.derivados.iniciativaBonus === 11);
  t("derivado nao grava verdade (valor/precisao do atributo)",
    modo.atributos.agi.valor === 6
    && modo.atributos.agi.precisao === 6);
  t("fonte unica: actor le o helper do documents",
    atorData.includes("_beneficiosModoJinchuuriki"));
}

// (2) Bolhas Rokubi: Dif resistencia = padrao (9+nivel+Esp/2)
// +1 do plano (H1 p.45), no card/flags/retorno dos 3 executores
// e teste proprio rollResistenciaBolhaRokubi (atributo da mesa).
{
  const difEsperada = 9 + 5 + 5 + 1; // nivel 5, Esp 10, +1 bolha
  const a = jin("rokubi", 5, "presenca");
  const r = await a.rollBolhaTinta();
  t("Bolha de Tinta difResistencia +1 no retorno/card",
    r?.difResistencia === difEsperada
    && ultimoCard().includes(`Dif <strong>${difEsperada}</strong>`));
  const b = jin("rokubi", 5, "presenca");
  const r2 = await b.rollSoproAcido();
  t("Sopro Acido difResistencia +1 no retorno",
    r2?.difResistencia === difEsperada);
  const c = jin("rokubi", 5, "presenca");
  const r3 = await c.rollBolhaSufocante();
  t("Bolha Sufocante difResistencia +1 no retorno/card",
    r3?.difResistencia === difEsperada
    && ultimoCard().includes(`Dif <strong>${difEsperada}</strong>`));
  // Teste proprio: alvo mirado rola Vigor contra a Dif +1.
  const alvo = ator();
  gm.targets = new Set([{ actor: alvo }]);
  const d = jin("rokubi", 5, "presenca");
  const r4 = typeof d.rollResistenciaBolhaRokubi === "function"
    ? await d.rollResistenciaBolhaRokubi(
      { nivelUsado: 5, atributo: "vig" }) : null;
  t("teste proprio de resistencia rola no alvo c/ Dif +1",
    r4?.difResistencia === difEsperada
    && alvo.testes.at(-1)?.dif === difEsperada
    && chakra(d) === 60);
  // Sem atributo informado nao inventa (nao consta no livro).
  const r5 = typeof d.rollResistenciaBolhaRokubi === "function"
    ? await d.rollResistenciaBolhaRokubi({ nivelUsado: 5 }) : null;
  t("sem atributo: recusa honesta sem rolar",
    r5?.ok === false && alvo.testes.length === 1);
  gm.targets = new Set();
}

// (3a) Juuinka: gate Esp/Vig e incompatibilidade do plano
// (H1 pp.54-57), antes de debitar Vitalidade.
{
  const fraco = ator([talento("juuinkaIchi")],
    { esp: { valor: 6 }, vig: { valor: 6 } });
  const r = await fraco.ativarModo("juuinka", { estagio: 1 });
  t("Ichi sem Esp/Vig 8 recusa sem debitar",
    r.ok === false && vit(fraco) === 60
    && /8/.test(r.motivo ?? ""));
  const ok8 = ator([talento("juuinkaIchi")],
    { esp: { valor: 8 }, vig: { valor: 6 } });
  const r2 = await ok8.ativarModo("juuinka", { estagio: 1 });
  t("Ichi com Esp 8 libera (-8 Vit)", r2.ok === true && vit(ok8) === 52);
  const senn = ator([talento("juuinkaIchi"),
    { id: `s${++seq}`, type: "hijutsu", name: "Senninka",
      system: { hijutsuId: "senninka", nivel: 5 } }]);
  const r3 = await senn.ativarModo("juuinka", { estagio: 1 });
  t("Juuinka incompativel c/ Senninka recusa sem debitar",
    r3.ok === false && vit(senn) === 60);
  const ni = ator([talento("juuinkaIchi"), talento("juuinkaNi")],
    { esp: { valor: 8 }, vig: { valor: 8 } });
  ni.flags["shinobi-no-sho"].modos =
    { juuinka: { ativo: true, estagio: 1 } };
  const r4 = await ni.ativarModo("juuinka", { estagio: 2 });
  t("Ni sem Esp/Vig 10 recusa sem debitar",
    r4.ok === false && vit(ni) === 60 && /10/.test(r4.motivo ?? ""));
  const niOk = ator([talento("juuinkaIchi"), talento("juuinkaNi")],
    { esp: { valor: 10 }, vig: { valor: 6 } });
  niOk.flags["shinobi-no-sho"].modos =
    { juuinka: { ativo: true, estagio: 1 } };
  const r5 = await niOk.ativarModo("juuinka", { estagio: 2 });
  t("Ni com Esp 10 libera (-4 Vit)", r5.ok === true && vit(niOk) === 56);
  t("plano Juuinka consumido (fonte unica)",
    docs.includes("planoJuuinkaH1"));
}

// (3b) Jiton: Terceiro Olho so Sakin — gate so com prova de
// vertente (outro exclusivo escolhido ou vertente guardada);
// sem prova nao cunha nem bloqueia (parcial honesto).
{
  const container = (escolhidos, extra = {}) => ({
    id: `j${++seq}`, type: "hijutsu", name: "Jiton II",
    system: { hijutsuId: "jiton2", nivel: 5,
      efeitosEscolhidos: escolhidos, escolhaDefinida: true,
      ...extra } });
  const satetsu = ator([container(
    ["areiaEspecial", "terceiroOlho", "marcaDeFerro"])]);
  const r = await satetsu.usarEfeitoClaHijutsu("terceiroOlho",
    { semDialogoUso: true, nivelUsado: 3 });
  t("Terceiro Olho c/ prova Satetsu recusa sem debitar",
    r?.ok === false && chakra(satetsu) === 60
    && /Sakin/.test(r?.motivo ?? ""));
  const sakin = ator([container(
    ["areiaEspecial", "terceiroOlho", "pesoDoOuro"])]);
  const r2 = await sakin.usarEfeitoClaHijutsu("terceiroOlho",
    { semDialogoUso: true, nivelUsado: 3 });
  t("Terceiro Olho c/ prova Sakin usa (debita)",
    r2?.ok !== false && chakra(sakin) < 60);
  const semProva = ator([container(
    ["areiaEspecial", "terceiroOlho"])]);
  const r3 = await semProva.usarEfeitoClaHijutsu("terceiroOlho",
    { semDialogoUso: true, nivelUsado: 3 });
  t("sem prova de vertente nao cunha bloqueio (parcial)",
    r3?.ok !== false && chakra(semProva) < 60);
  const guardada = ator([container(
    ["areiaEspecial", "terceiroOlho"], { vertente: "satetsu" })]);
  const r4 = await guardada.usarEfeitoClaHijutsu("terceiroOlho",
    { semDialogoUso: true, nivelUsado: 3 });
  t("vertente guardada satetsu bloqueia Terceiro Olho",
    r4?.ok === false && chakra(guardada) === 60);
  t("plano Jiton consumido (fonte unica)",
    docs.includes("planoJitonH1"));
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
