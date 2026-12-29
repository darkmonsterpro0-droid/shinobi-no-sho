// Frente 1 R43 2026-12-28 — planos Bakuton/Arsenal (R42,
// H2 pp.18-22) no executor: Doton/Raiton 1 gratis, Canhao pelo
// nivel Bakuton, Arsenal estende Especialista/Dano Extra/
// Critico Aprimorado a todas as armas; vizinhos sem gate.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class { static async create(d) {
  globalThis.__criados = (globalThis.__criados ?? 0) + 1;
  return { ...d, id: `criado${globalThis.__criados}` }; } };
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
globalThis.ui = { notifications: { warn: (m) => avisos.push(String(m)),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: () => false }, combat: null,
  time: { worldTime: 0 } };
class CampoStub { constructor(o) { Object.assign(this, o); } }
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) },
  data: { fields: new Proxy({}, { get: () => CampoStub }) },
  abstract: { TypeDataModel: class { prepareDerivedData() {} } } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor, ShinobiItem } =
  await import("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = a;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (items = [], extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r43-${++seq}`,
    name: extra.nome ?? "Teste", type: "shinobi",
    items, effects: new Map(), flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false }, kuchiyose: {},
      atributos: { for: { valor: 12 }, des: { valor: 12 },
        agi: { valor: 6 }, per: { valor: 6 },
        int: { valor: 6 }, vig: { valor: 10 },
        esp: { valor: 12 } },
      habilidades: { cc: { base: 3, outro: 0, valor: 20 },
        cd: { base: 3, outro: 0, valor: 5 },
        esq: { base: 3, outro: 0, valor: 5 },
        lm: { base: 3, outro: 0, valor: 4 } },
      pericias: { arte: { valor: 0 }, fuuinjutsu: { valor: 0 },
        ocultismo: { valor: 0 }, medicina: { valor: 0 },
        mecanismos: { valor: 6 }, concentracao: { valor: 0 },
        rastrear: { valor: 0 }, veneficio: { valor: 0 },
        prestidigitacao: { valor: 6 } },
      recursos: { chakra: { value: extra.chakra ?? 50, max: 80 },
        vitalidade: { value: 50, max: 80 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  game.actors.set(a.id, a);
  return a;
};
const talento = (id, valor) => ({ id: `t${++seq}`, type: "talento",
  name: id, system: { aptidaoId: id, talentoId: id,
    ...(valor ? { escolha: { valor } } : {}) } });
const bakuton = (nivel) => ({ id: `b${++seq}`, type: "hijutsu",
  name: "Bakuton", system: { hijutsuId: "bakuton", nivel,
    efeitosEscolhidos: [], escolhaDefinida: true } });
const chakra = (a) => a.system.recursos.chakra.value;

// 1. Bakuton: Doton/Raiton 1 gratis derivado (H2 p.19), sem
// cunhar outros elementos; evoluido separado vale o maior.
{
  const a = ator([bakuton(6)]);
  t("Doton/Raiton gratis Nv1 pelo Bakuton",
    a.nivelPoderComum("doton") === 1
    && a.nivelPoderComum("raiton") === 1);
  t("outro elemento nao ganha gratis",
    a.nivelPoderComum("katon") === 0
    && a.nivelPoderComum("suiton") === 0);
  const sem = ator([]);
  t("sem Bakuton nada gratis",
    sem.nivelPoderComum("doton") === 0);
  const dono = { id: "d1", type: "jutsu", name: "Doton",
    system: { poderId: "doton", nivelComprado: 4 } };
  const ev = ator([bakuton(6), dono]);
  t("evoluido separado vale o maior (4 > 1 gratis)",
    ev.nivelPoderComum("doton") === 4);
}

// 2. Concedido Bakuton: executor proprio gate+trava, delega ao
// item.usar (fonte unica), teto = nivel Bakuton, opts forjadas
// nao cunham elemento/efeito/nivel.
{
  const a = ator([bakuton(6)]);
  t("executor concedido Bakuton existe",
    typeof a.usarPoderConcedidoBakuton === "function");
  const chamadas = [];
  const usarOriginal = ShinobiItem.prototype.usar;
  ShinobiItem.prototype.usar = async function (opts) {
    chamadas.push({ item: this, opts }); return true; };
  try {
    const r = await a.usarPoderConcedidoBakuton?.("raiton", {});
    t("Canhao Raiton concedido delega sem materializar",
      r?.ok === true && chamadas.length === 1
      && chamadas[0].item.system.poderId === "raiton"
      && chamadas[0].item.system.efeitoId === "canhao"
      && a.items.length === 1);
    t("nivel padrao = nivel Bakuton (6)",
      chamadas[0]?.opts.nivelUsado === 6);
    const r2 = await a.usarPoderConcedidoBakuton?.("doton",
      { nivelUsado: 99, nivelBakuton: 99 });
    t("opts forjadas nao passam do teto Bakuton",
      r2?.ok === true && chamadas[1]?.opts.nivelUsado === 6);
    const r3 = await a.usarPoderConcedidoBakuton?.("katon", {});
    t("elemento fora do plano recusa sem delegar",
      r3?.ok === false && chamadas.length === 2);
    const r4 = await a.usarPoderConcedidoBakuton?.("doton",
      { efeitoId: "barreira" });
    t("efeito alem do Canhao sem escolha gravada recusa",
      r4?.ok === false && chamadas.length === 2
      && /escolha|evoluir|materializ/i.test(r4.motivo ?? ""));
    const sem = ator([]);
    const r5 = await sem.usarPoderConcedidoBakuton?.("doton", {});
    t("sem Bakuton recusa", r5?.ok === false
      && chamadas.length === 2);
    let liberar;
    ShinobiItem.prototype.usar = () =>
      new Promise((res) => { liberar = () => res(true); });
    const p1 = a.usarPoderConcedidoBakuton?.("doton", {});
    const r6 = await a.usarPoderConcedidoBakuton?.("doton", {});
    liberar?.(); await p1;
    t("trava anti-duplo-clique no concedido Bakuton",
      r6?.ok === false && /aguarde/i.test(r6.motivo ?? ""));
  } finally { ShinobiItem.prototype.usar = usarOriginal; }
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    const r = await a.usarPoderConcedidoBakuton?.("doton", {});
    t("gate dono/mestre no concedido Bakuton", r?.ok === false);
  } finally { game.user = userAntes; }
}

// 3. Canhao real no item.usar: dono Doton Nv1 (gratis) usa
// Canhao no nivel Bakuton debitando esse nivel; sem saldo,
// recusa sem debitar (saldo antes).
{
  const item = Object.create(ShinobiItem.prototype);
  const a = ator([bakuton(6)]);
  Object.assign(item, { id: "j1", type: "jutsu",
    name: "Canhão (Doton)", img: "", actor: a,
    system: { poderId: "doton", efeitoId: "canhao",
      nivelComprado: 1 } });
  a.items.push(item);
  const okUso = await item.usar({ nivelUsado: 6,
    semDialogoUso: true });
  t("Canhao Doton real no Nv Bakuton debita 6",
    okUso !== false && chakra(a) === 44);
  const pobre = ator([bakuton(6)], { chakra: 3 });
  const item2 = Object.create(ShinobiItem.prototype);
  Object.assign(item2, { id: "j2", type: "jutsu",
    name: "Canhão (Raiton)", img: "", actor: pobre,
    system: { poderId: "raiton", efeitoId: "canhao",
      nivelComprado: 1 } });
  pobre.items.push(item2);
  const okPobre = await item2.usar({ nivelUsado: 6,
    semDialogoUso: true });
  t("sem saldo Canhao Bakuton nao debita",
    okPobre === false && chakra(pobre) === 3);
}

// 4. Arsenal (H2 p.22): Especialista/Dano Extra/Critico
// comprados valem p/ todas as armas; sem Arsenal, so categoria;
// sem a aptidao comprada, Arsenal sozinho nao cunha.
{
  const base = [talento("especialista", "leves"),
    talento("danoExtra", "leves"),
    talento("criticoAprimorado")];
  const sem = ator(base);
  const com = ator([...base, talento("usarArmaArsenal")]);
  t("Especialista fora da categoria: sem Arsenal 0, com 1",
    sem._bonusEspecialista("Pesada") === 0
    && com._bonusEspecialista("Pesada") === 1
    && com._bonusEspecialista("Disparo") === 1);
  t("Especialista na categoria segue 1 (sem empilhar)",
    com._bonusEspecialista("Leve") === 1);
  t("Dano Extra fora da categoria: sem Arsenal 0, com bonus",
    sem._bonusDanoExtra("cc", "Pesada") === 0
    && com._bonusDanoExtra("cc", "Pesada") === 2);
  const soArsenal = ator([talento("usarArmaArsenal")]);
  t("Arsenal sozinho nao cunha Especialista/Dano Extra",
    soArsenal._bonusEspecialista("Pesada") === 0
    && soArsenal._bonusDanoExtra("cc", "Pesada") === 0);
  t("desarmado nao e arma: Arsenal nao estende p/ desarmado",
    com._bonusEspecialista("desarmado") === 0
    && com._bonusDanoExtra("cc", "desarmado") === 0);
  // Critico: katana (Mediana) sem Especialista mediana.
  const opts = { difAlvo: 9, danoBase: 10, categoria: "Mediana",
    armaNome: "Katana" };
  const ps = sem._prepararAtaque("cc", opts);
  const pc = com._prepararAtaque("cc", opts);
  t("Critico Aprimorado estende com Arsenal (margem -1)",
    pc.criticoMin === ps.criticoMin - 1
    && /Crítico Aprimorado/.test(pc.notaFinal ?? ""));
  // Critico comprado + Arsenal sem Especialista: beneficio
  // dele p/ todas as armas (H2 p.22 "e/ou").
  const soCrit = ator([talento("criticoAprimorado"),
    talento("usarArmaArsenal")]);
  const pCrit = soCrit._prepararAtaque("cc", opts);
  t("Critico+Arsenal sem Especialista tambem estende",
    pCrit.criticoMin === ps.criticoMin - 1);
  const critSemArsenal = ator([talento("criticoAprimorado")]);
  t("Critico sem Arsenal/Especialista nao entra",
    critSemArsenal._prepararAtaque("cc", opts).criticoMin
      === ps.criticoMin);
}

// 5. Vizinhos sem gate: veneno/antidoto/resistencia e
// criarMarionete (estranho nao usa/cria pelo ator alheio;
// duplo clique nao cria duas marionetes).
{
  const a = ator([]);
  const alvo = ator([], { nome: "Alvo" });
  alvo.setFlag = async (ns, n, v) => { alvo.flags[ns] ??= {};
    alvo.flags[ns][n] = v; };
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    const rv = await a.usarVeneno("venenoParalisante",
      { alvo });
    t("gate dono/mestre em usarVeneno", rv?.ok === false
      && !alvo.flags["shinobi-no-sho"].venenoAtivo);
    const ra = await a.usarAntidotoVeneno("venenoParalisante",
      { alvo });
    t("gate dono/mestre em usarAntidotoVeneno",
      ra?.ok === false);
    const rr = await a.resistirVeneno();
    t("gate dono/mestre em resistirVeneno", rr?.ok === false);
    globalThis.__criados = 0;
    const rm = await a.criarMarionete({});
    t("gate dono/mestre em criarMarionete",
      !rm && globalThis.__criados === 0);
  } finally { game.user = userAntes; }
  globalThis.__criados = 0;
  const [m1, m2] = await Promise.all([
    a.criarMarionete({}), a.criarMarionete({})]);
  t("trava anti-duplo-clique em criarMarionete",
    globalThis.__criados === 1 && !!m1 !== !!m2);
}

// 5b. Restricao de Elemento Bakuton (H2 p.19): aprender outro
// elemento avisa sem bloquear (padrao Mokuton); Doton/Raiton nao.
{
  const a = ator([bakuton(6)]);
  a.createEmbeddedDocuments = async (tipo, dados) =>
    dados.map((d, i) => { const it = { id: `novo${i}`, ...d,
      update: async () => {} }; a.items.push(it); return it; });
  avisos.length = 0;
  await a.atualizarPoder("katon", { nivel: 1, efeitos: [] });
  t("Katon com Bakuton avisa restricao (H2 p.19)",
    avisos.some((m) => /Bakuton/.test(m) && /19/.test(m)));
  avisos.length = 0;
  await a.atualizarPoder("doton", { nivel: 1, efeitos: [] });
  t("Doton com Bakuton nao avisa restricao",
    !avisos.some((m) => /Restrição de Elemento/.test(m)));
}

// 6. Ja correto: proficiencia Arsenal (R42) e plano consumido
// sem copiar (fonte no codigo cita H2 p.19/p.22).
{
  const doc = ler("./module/documents.mjs");
  t("executor cita plano Bakuton/Arsenal H2",
    /planoBakutonH2|Bakuton \(H2 p\. ?19\)/.test(doc)
    && /Arsenal \(H2 p\. ?22\)/.test(doc));
}

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
