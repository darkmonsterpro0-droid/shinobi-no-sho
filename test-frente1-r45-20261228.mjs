// Frente 1 R45 2026-12-28 — consumir planos Daikiga (H2 pp.29-32)
// no executor: teto/saldo Ingestao 24h, Supressao, drenos
// Terra/Golem, Rakanken, Cortina; consequencia Desenhos
// Rastreadores com Arte no ctx do aplicar (H2 p.25).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d,
      id: `msg${cards.length + 1}`, author: globalThis.game.user };
    m.update = async (u) => { for (const [k, v] of Object.entries(u))
      m.flags["shinobi-no-sho"][k.split(".").at(-1)] = v; };
    cards.push(m); return m; } };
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
  time: { worldTime: 100000 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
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
  Object.assign(a, { id: `r45-${++seq}`, name: extra.nome ?? "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false }, kuchiyose: {},
      atributos: { for: { valor: extra.for ?? 8 },
        des: { valor: 8 }, agi: { valor: 6 },
        per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: extra.esp ?? 9 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { arte: { valor: extra.arte ?? 10, pontos: 5,
          outro: 0 },
        concentracao: { valor: 0, pontos: 0, outro: 0 } },
      recursos: { chakra: { value: extra.chakra ?? 50,
          max: extra.chakraMax ?? 40 },
        vitalidade: { value: extra.vit ?? 50, max: 80 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.createEmbeddedDocuments = async (tipo, docs) => docs;
  game.actors.set(a.id, a);
  return a;
};
const talento = (id) => ({ id: `t${++seq}`, type: "talento",
  name: id, system: { aptidaoId: id, talentoId: id } });
const daikiga = (efeitos, nivel = 10) => ({ id: `c${++seq}`,
  type: "hijutsu", name: "Daikiga",
  system: { hijutsuId: "daikiga", nivel,
    efeitosEscolhidos: efeitos, escolhaDefinida: true } });
const doton = (nivel, efeitos) => ({ id: `d${++seq}`,
  type: "jutsu", name: "Doton",
  system: { poderId: "doton", nivel, nivelComprado: nivel,
    efeitosEscolhidos: efeitos, escolhaDefinida: true } });
const TODOS = ["resistenciaInsaciavel", "ingestaoDeChakra",
  "rakanken", "terraInsaciavel", "cortinaDePoeira",
  "golemDeTerraInsaciavel"];
const daikigaCompleto = (extra = {}) => ator(
  [daikiga(TODOS), doton(10, ["tremor", "barreira"]),
    talento("lutador"), talento("lutarAsCegas")], extra);
const indefeso = (a) => { a.effects.set("e1",
  { statuses: new Set(["sns-indefeso"]), disabled: false,
    flags: {} }); return a; };
const mirar = (...alvos) => { gm.targets = new Set(
  alvos.map((actor) => ({ actor }))); };
const chakra = (a) => a.system.recursos.chakra.value;
const saldo = (a) => a.flags["shinobi-no-sho"]
  .chakraArmazenadoDaikiga?.saldo ?? 0;
const doc = ler("./module/documents.mjs");

// 1. Ingestao (H2 pp.30-31): Esp 9 drena ceil(9/4)=3/turno;
// teto ceil(40/2)=20 armazenado por 24h; excedente disperso.
{
  const a = daikigaCompleto();
  const vitima = indefeso(ator([], { nome: "Vitima", chakra: 10 }));
  mirar(vitima);
  const r = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
    { semDialogoUso: true });
  t("Ingestao drena 3 da vitima indefesa p/ saldo armazenado",
    r?.ok === true && chakra(vitima) === 7 && saldo(a) === 3
    && r?.daikiga?.drenado === 3 && r?.daikiga?.teto === 20);
  const card = cards.at(-1);
  t("card Ingestao so Alvo, sem Ator, com teto/24h",
    /Alvo: Vitima/.test(card?.content ?? "")
    && !/Ator:/.test(card?.content ?? "")
    && /24/.test(card?.content ?? ""));
  // Teto: saldo 19 + dreno 3 = 20, 2 dispersos.
  a.flags["shinobi-no-sho"].chakraArmazenadoDaikiga =
    { saldo: 19, expiraWorldTime: game.time.worldTime + 3600 };
  const r2 = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
    { semDialogoUso: true });
  t("teto 20: excedente disperso, vitima perde o dreno inteiro",
    r2?.ok === true && saldo(a) === 20 && chakra(vitima) === 4
    && r2?.daikiga?.disperso === 2);
  // Expirado 24h: saldo velho nao vale.
  a.flags["shinobi-no-sho"].chakraArmazenadoDaikiga =
    { saldo: 20, expiraWorldTime: game.time.worldTime - 1 };
  const r3 = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
    { semDialogoUso: true });
  t("saldo expirado (24h) zera antes de armazenar",
    r3?.ok === true && saldo(a) === 3 && chakra(vitima) === 1);
  // Sem indefeso: recusa nomeando, nada drena.
  const livre = ator([], { nome: "Livre", chakra: 10 });
  mirar(livre);
  const r4 = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
    { semDialogoUso: true });
  t("Ingestao sem Indefeso recusa antes de drenar (H2 p.30)",
    r4?.ok === false && /Indefeso/.test(r4?.motivo ?? "")
    && chakra(livre) === 10 && saldo(a) === 3);
  // Curar Vitalidade: parcial 2 armazenado = 1 Vit.
  mirar();
  const antesVit = a.system.recursos.vitalidade.value;
  const r5 = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
    { semDialogoUso: true, subId: "curarVitalidade",
      quantidadeVitalidade: 1 });
  t("curar Vitalidade gasta 2 do armazenado por 1 (H2 p.31)",
    r5?.ok === true && saldo(a) === 1
    && a.system.recursos.vitalidade.value === antesVit + 1);
  const r6 = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
    { semDialogoUso: true, subId: "curarVitalidade",
      quantidadeVitalidade: 5 });
  t("sem saldo armazenado recusa nomeando falta/custo/pagina",
    r6?.ok === false && /10/.test(r6?.motivo ?? "")
    && /H2 p\. 31/.test(r6?.motivo ?? "") && saldo(a) === 1);
  // Gate dono/mestre.
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    const rg = await a.usarEfeitoClaHijutsu("ingestaoDeChakra",
      { semDialogoUso: true });
    t("gate dono/mestre no Daikiga", rg?.ok === false);
  } finally { game.user = userAntes; }
}

// 2. Rakanken (H2 p.31): livre metade Forca (8->4) +4 Forca
// 3 turnos; Ingestao de Forca gasta ARMAZENADO, Grande/cena.
{
  const a = daikigaCompleto({ chakra: 20 });
  mirar();
  const r = await a.usarEfeitoClaHijutsu("rakanken",
    { semDialogoUso: true });
  t("Rakanken debita metade da Forca e arma +4/3 turnos",
    r?.ok === true && chakra(a) === 16
    && r?.daikiga?.bonusForca === 4
    && r?.daikiga?.duracaoTurnos === 3
    && a.flags["shinobi-no-sho"].rakankenAtivoDaikiga
      ?.turnosRestantes === 3);
  t("ataque consome flag Rakanken (passiva forca, sem cena)",
    doc.includes("rakankenAtivoDaikiga")
    && /rakankenAtivo:[\s\S]{0,120}_rakankenAtivoDaikiga\(\)/.test(doc));
  // Ingestao de Forca: sem armazenado recusa; com saldo debita dele.
  const r2 = await a.usarEfeitoClaHijutsu("rakanken",
    { semDialogoUso: true, subId: "ingestaoForca" });
  t("Ingestao de Forca sem armazenado recusa (chakra comum nao paga)",
    r2?.ok === false && chakra(a) === 16
    && /armazenado/.test(r2?.motivo ?? ""));
  a.flags["shinobi-no-sho"].chakraArmazenadoDaikiga =
    { saldo: 10, expiraWorldTime: game.time.worldTime + 3600 };
  const r3 = await a.usarEfeitoClaHijutsu("rakanken",
    { semDialogoUso: true, subId: "ingestaoForca" });
  t("Ingestao de Forca debita armazenado, Grande 250kg-2t/cena",
    r3?.ok === true && saldo(a) === 6 && chakra(a) === 16
    && r3?.daikiga?.tamanho === "grande"
    && r3?.daikiga?.levantaKgMax === 2000);
  // Pre-requisito: For 3 recusa nomeando.
  const fraco = daikigaCompleto({ for: 3, chakra: 20 });
  const r4 = await fraco.usarEfeitoClaHijutsu("rakanken",
    { semDialogoUso: true });
  t("Rakanken For3 recusa pre-requisito Forca 4 (H2 p.31)",
    r4?.ok === false && /Força 4/.test(r4?.motivo ?? "")
    && chakra(fraco) === 20);
  // Trava anti-duplo-clique.
  const b = daikigaCompleto({ chakra: 20 });
  let liberar;
  const original = ShinobiActor._criarMensagemChat;
  ShinobiActor._criarMensagemChat = () =>
    new Promise((res) => { liberar = () => res({}); });
  try {
    const p1 = b.usarEfeitoClaHijutsu("rakanken",
      { semDialogoUso: true });
    await new Promise((res) => setTimeout(res, 20));
    const rSeg = await b.usarEfeitoClaHijutsu("rakanken",
      { semDialogoUso: true });
    liberar();
    const r1 = await p1;
    t("trava: duplo clique Rakanken debita 1x",
      r1?.ok === true && rSeg?.ok === false && chakra(b) === 16);
  } finally { ShinobiActor._criarMensagemChat = original; }
  // Rollback: card falha depois de debitar -> devolve o pago real.
  const c = daikigaCompleto({ chakra: 20 });
  ShinobiActor._criarMensagemChat = async () => {
    throw new Error("chat caiu"); };
  try {
    let erro = null;
    try { await c.usarEfeitoClaHijutsu("rakanken",
      { semDialogoUso: true }); } catch (e) { erro = e; }
    t("rollback Rakanken devolve chakra se card falha",
      !!erro && chakra(c) === 20
      && !c.flags["shinobi-no-sho"].rakankenAtivoDaikiga);
  } finally { ShinobiActor._criarMensagemChat = original; }
}

// 3. Supressao (H2 p.31, For 6): Bloqueio p/ qualquer corpo a
// corpo salvo ignora Dureza/Absorcao; imune Soco Agarrado;
// bloqueia Chute Inverso. Sem Rakanken/For6 segue recusando.
{
  const defensor = daikigaCompleto({ for: 6 });
  const atacante = ator([]);
  const vChute = defensor.validarDefesa(atacante, "bloqueio",
    { habilidadeId: "cc", semBloqueio: true,
      modosAtaque: ["chuteInverso"] });
  t("Supressao bloqueia Chute Inverso desarmado",
    vChute?.valida === true);
  const vSoco = defensor.validarDefesa(atacante, "bloqueio",
    { habilidadeId: "cc", semBloqueio: true,
      modosAtaque: ["socoAgarrado"] });
  t("Supressao imune a Soco Agarrado (bloqueio vale)",
    vSoco?.valida === true);
  const vIgnora = defensor.validarDefesa(atacante, "bloqueio",
    { habilidadeId: "cc", ignoraDureza: 2 });
  t("Supressao nao bloqueia quem ignora Dureza/Absorcao",
    vIgnora?.valida === false && /Supressão/.test(vIgnora?.motivo ?? ""));
  const fraco = daikigaCompleto({ for: 5 });
  const vFraco = fraco.validarDefesa(atacante, "bloqueio",
    { habilidadeId: "cc", semBloqueio: true,
      modosAtaque: ["chuteInverso"] });
  t("For5 sem Supressao: Chute Inverso segue sem Bloqueio",
    vFraco?.valida === false);
  const semRak = ator([daikiga(["ingestaoDeChakra"])], { for: 8 });
  const vSem = semRak.validarDefesa(atacante, "bloqueio",
    { habilidadeId: "cc" });
  t("sem Rakanken desarmado segue sem Bloqueio",
    vSem?.valida === false);
}

// 4. Terra Insaciavel (H2 pp.31-32): drena todos marcados,
// abaixo de zero; Prisao Indestrutivel paga Barreira de novo,
// 1x/barreira, rodada seguinte declarada.
{
  const a = daikigaCompleto({ chakra: 20 });
  const p1 = ator([], { nome: "Preso1", chakra: 2 });
  const p2 = ator([], { nome: "Preso2", chakra: 10 });
  mirar(p1, p2);
  const r = await a.usarEfeitoClaHijutsu("terraInsaciavel",
    { semDialogoUso: true });
  t("Terra drena 3 de cada preso, abaixo de zero (LB p.260)",
    r?.ok === true && chakra(p1) === -1 && chakra(p2) === 7
    && saldo(a) === 6);
  mirar();
  const rSem = await a.usarEfeitoClaHijutsu("terraInsaciavel",
    { semDialogoUso: true });
  t("Terra sem marcados na redoma recusa sem drenar",
    rSem?.ok === false && saldo(a) === 6);
  const rPrisaoSem = await a.usarEfeitoClaHijutsu(
    "terraInsaciavel", { semDialogoUso: true,
      subId: "prisaoIndestrutivel" });
  t("Prisao sem rodada seguinte declarada recusa (H2 p.32)",
    rPrisaoSem?.ok === false && chakra(a) === 20);
  const rPrisao = await a.usarEfeitoClaHijutsu(
    "terraInsaciavel", { semDialogoUso: true,
      subId: "prisaoIndestrutivel", rodadaSeguinte: true,
      barreiraId: "redoma1" });
  t("Prisao paga custo Barreira Nv6 de novo e renova dureza",
    rPrisao?.ok === true && chakra(a) === 14
    && rPrisao?.daikiga?.custoChakra === 6);
  const rPrisao2 = await a.usarEfeitoClaHijutsu(
    "terraInsaciavel", { semDialogoUso: true,
      subId: "prisaoIndestrutivel", rodadaSeguinte: true,
      barreiraId: "redoma1" });
  t("Prisao 1x por barreira: segunda recusa sem debitar",
    rPrisao2?.ok === false && chakra(a) === 14);
}

// 5. Cortina (H2 p.32) e Golem (H2 p.32) no generico: gate
// pre-requisitos, custo do plano, nota/flag/retorno.
{
  const a = daikigaCompleto({ chakra: 20 });
  mirar();
  const r = await a.usarEfeitoClaHijutsu("cortinaDePoeira",
    { semDialogoUso: true, nivelUsadoHud: 6, nivelTremor: 5 });
  t("Cortina custo metade do Tremor usado (5->3, cima)",
    r?.ok === true && chakra(a) === 17
    && r?.daikiga?.custoChakra === 3
    && r?.daikiga?.duracaoTurnos === 6
    && r?.daikiga?.segueNevoaNivel === 2);
  const card = cards.at(-1);
  t("card Cortina CC em vez de CD + Nevoa Nv2, sem Ator",
    /CC/.test(card?.content ?? "")
    && !/Ator:/.test(card?.content ?? ""));
  const semPre = ator([daikiga(["cortinaDePoeira"]),
    doton(10, ["tremor"])], { chakra: 20 });
  const r2 = await semPre.usarEfeitoClaHijutsu("cortinaDePoeira",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Cortina sem Ingestao/Terra/Lutar as Cegas recusa nomeando",
    r2?.ok === false && chakra(semPre) === 20
    && /Ingestão/.test(r2?.motivo ?? ""));
  const g = daikigaCompleto({ chakra: 20 });
  const rg = await g.usarEfeitoClaHijutsu(
    "golemDeTerraInsaciavel",
    { semDialogoUso: true, nivelUsadoHud: 10 });
  t("Golem Nv10 custo nivel usado, dreno disperso do plano",
    rg?.ok === true && chakra(g) === 10
    && rg?.daikiga?.drenaPorAtaqueCorporal === 3
    && rg?.daikiga?.chakraDisperso === true
    && rg?.daikiga?.tamanhoEnorme === true);
  const semTerra = ator([daikiga(
    ["ingestaoDeChakra", "golemDeTerraInsaciavel"])],
    { chakra: 20 });
  const rg2 = await semTerra.usarEfeitoClaHijutsu(
    "golemDeTerraInsaciavel",
    { semDialogoUso: true, nivelUsadoHud: 7 });
  t("Golem sem Terra Insaciavel recusa antes de debitar",
    rg2?.ok === false && chakra(semTerra) === 20
    && /Terra Insaciável/.test(rg2?.motivo ?? ""));
}

// 6. Desenhos Rastreadores (H2 pp.25-26): aplicar usa Arte
// recalculada da ficha: Dif comum = 9+nivel+ceil(Arte/2)+1
// (Sumi +1); flag forjada nao cunha.
{
  const origem = ator([{ id: `c${++seq}`, type: "hijutsu",
    name: "Chouju-Giga", system: { hijutsuId: "choujuGiga",
      nivel: 6, nivelComprado: 6, efeitosEscolhidos: ["desenhosRastreadores"],
      escolhaDefinida: true } }], { arte: 10, esp: 4 });
  const alvo = ator([], { nome: "Escondido" });
  mirar(alvo);
  const msg = { id: "card-desenhos", author: gm,
    flags: { "shinobi-no-sho": { tipo: "efeito-poder-aplicavel",
      atorId: origem.id, atorUuid: origem.uuid,
      nome: "Desenhos Rastreadores", efeitoId: "desenhosRastreadores",
      origemTipo: "hijutsu", origemId: "choujuGiga",
      nivelUsado: 6, custoChakra: 2,
      sumiNumeros: { arte: 99, difResistencia: 99 } } },
    update: async () => {} };
  cards.push(msg);
  const r = await ShinobiActor.aplicarEfeitoPoderChat(msg);
  const cardRes = cards.at(-1);
  const texto = `${cardRes?.content ?? ""} ${avisos.join(" ")}`;
  t("aplicar Desenhos Dif pela Arte da ficha (9+6+5+1=21)",
    !!r && /Dif 21|dif[^\d]*21/i.test(texto)
    && !/99/.test(texto));
  t("ctx do aplicar carrega arte recalculada",
    /ctxRestrito = \{[^}]*arte:/s.test(doc));
}

// 7. Vizinhos de defesa sem trava: duplo clique 1 card.
{
  const a = ator([talento("esquivaDeRisco")]);
  let liberar;
  const original = ShinobiActor._criarMensagemChat;
  const rollTesteAntes = a.rollTeste;
  a.rollTeste = () => new Promise((res) => {
    liberar = () => res({ ok: true }); });
  try {
    const p1 = a.rollEsquivaDeRisco();
    await new Promise((res) => setTimeout(res, 10));
    const segundo = await a.rollEsquivaDeRisco();
    liberar();
    await p1;
    t("trava Esquiva de Risco: segundo clique nao rola",
      segundo?.ok === false);
  } finally { a.rollTeste = rollTesteAntes;
    ShinobiActor._criarMensagemChat = original; }
  t("trava Bloqueio Gun Fu no padrao da casa",
    doc.includes('_comTravaAtor("rollBloqueioGunFu"'));
}

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
