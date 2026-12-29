// Frente 1 R44 2026-12-28 — consumir planoSumiNinpou (H2 p.25)
// no executor (Arte substitui Espirito, Dif +1, dureza 1) e
// Destreza cumprindo pre-requisito onde o livro fecha:
// Acuidade Perfeita (arma Pesada For 12) e Mestre de Manobras
// (aptidao de manobra, H2 pp.23-24). Vizinhos sem trava:
// rolls de card Passo/Preparar/Sacar/Recuar.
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
globalThis.ui = { notifications: { warn: (m) => avisos.push(String(m)),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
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
  Object.assign(a, { id: `r44-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false }, kuchiyose: {},
      atributos: { for: { valor: extra.for ?? 4 },
        des: { valor: extra.des ?? 12 }, agi: { valor: 6 },
        per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: extra.esp ?? 4 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { arte: { valor: extra.arte ?? 10, pontos: 5,
          outro: 0 },
        concentracao: { valor: 0, pontos: 0, outro: 0 },
        prestidigitacao: { valor: 6, pontos: 3, outro: 0 } },
      recursos: { chakra: { value: 50, max: 80 },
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
const talento = (id, extra = {}) => ({ id: `t${++seq}`,
  type: "talento", name: id,
  system: { aptidaoId: id, talentoId: id, ...extra } });
const chouju = (nivel, efeitos) => ({ id: `c${++seq}`,
  type: "hijutsu", name: "Chouju-Giga",
  system: { hijutsuId: "choujuGiga", nivel,
    efeitosEscolhidos: efeitos, escolhaDefinida: true } });
const chakra = (a) => a.system.recursos.chakra.value;
const doc = ler("./module/documents.mjs");

// 1. Sumi Ninpou (H2 p.25): Arte 10, Esp 4, nivel usado 6.
// Restringente: Dif = 9+6+ceil(10/2)+1 = 21 (Esp daria 18);
// dureza 1 (comum daria 6+5=11); alcance 15+3*10=45; tamanho 10.
{
  const a = ator([chouju(6, ["restringente", "barreira", "orbe"])]);
  const antes = cards.length;
  const r = await a.usarEfeitoClaHijutsu("restringente",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Sumi Restringente usa e debita nivel usado",
    r?.ok === true && chakra(a) === 44);
  t("Sumi numeros: Arte no lugar do Espirito, Dif +1",
    r?.sumiNumeros?.difResistencia === 21
    && r?.sumiNumeros?.arte === 10);
  t("Sumi dureza 1, alcance longo e tamanho pela Arte",
    r?.sumiNumeros?.dureza === 1
    && r?.sumiNumeros?.alcanceMetros === 45
    && r?.sumiNumeros?.tamanhoMaximoMetros === 10);
  const card = cards.at(-1);
  t("card Sumi mostra Dif/dureza/alcance (so Alvo, sem Ator)",
    cards.length === antes + 1
    && /Sumi Ninpou \(H2 p\. 25\)/.test(card?.content ?? "")
    && /Dif de resistência <strong>21<\/strong>/.test(card?.content ?? "")
    && /dureza <strong>1<\/strong>/.test(card?.content ?? "")
    && !/Ator:/.test(card?.content ?? ""));
  t("flag do card carrega sumiNumeros p/ aplicar",
    card?.flags?.["shinobi-no-sho"]?.sumiNumeros?.difResistencia === 21);
  // Barreira: dureza comum Nv9+2 nao entra — Sumi e sempre 1.
  const b = ator([chouju(10, ["barreira"])]);
  const rb = await b.usarEfeitoClaHijutsu("barreira",
    { semDialogoUso: true, nivelUsadoHud: 10 });
  t("Sumi Barreira Nv10 dureza segue 1",
    rb?.ok === true && rb?.sumiNumeros?.dureza === 1);
  // Orbe: dano base pela Arte (6+5=11), nao pelo Esp (6+2=8).
  const c = ator([chouju(6, ["orbe"])]);
  const rc = await c.usarEfeitoClaHijutsu("orbe",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Sumi Orbe dano base pela Arte",
    rc?.ok === true && rc?.sumiNumeros?.danoBase === 11);
  // Sem container Chouju, efeito comum de outro poder nao ganha
  // numeros Sumi (opts forjadas nao cunham).
  const d = ator([{ id: `c${++seq}`, type: "hijutsu",
    name: "Dokujutsu", system: { hijutsuId: "dokujutsu",
      nivel: 6, efeitosEscolhidos: ["orbe"],
      escolhaDefinida: true } }]);
  const rd = await d.usarEfeitoClaHijutsu("orbe",
    { semDialogoUso: true, nivelUsadoHud: 6, sumi: true,
      arte: 99 });
  t("opts forjadas nao cunham Sumi em outro container",
    rd?.ok === true && !rd?.sumiNumeros);
  // Exclusivo Sumi (Desenhos) nao recebe numero comum inventado.
  const e = ator([chouju(6, ["desenhosRastreadores"])]);
  const re = await e.usarEfeitoClaHijutsu("desenhosRastreadores",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("exclusivo Sumi sem sumiNumeros comum",
    re?.ok === true && !re?.sumiNumeros);
  // Gate dono/mestre + trava seguem no caminho Sumi.
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    const rg = await a.usarEfeitoClaHijutsu("restringente",
      { semDialogoUso: true, nivelUsadoHud: 6 });
    t("gate dono/mestre no uso Sumi", rg?.ok === false
      && chakra(a) === 44);
  } finally { game.user = userAntes; }
}

// 2. Acuidade Perfeita (H2 p.23): Destreza cumpre pre-requisito
// de atributo de qualquer arma — Pesada pede For 12 (LB p.128).
{
  const sem = ator([]);
  const com = ator([talento("acuidadePerfeita")]);
  t("helper de pre-requisito de arma existe no executor",
    typeof com._verificarPreRequisitosArma === "function");
  const pesada = { id: "machadoGrande", nome: "Machado Grande",
    categoria: "Pesada", classe: "Marcial" };
  t("Pesada For4/Des12 sem Acuidade Perfeita: nao cumpre",
    sem._verificarPreRequisitosArma?.(pesada)?.ok === false);
  t("Pesada For4/Des12 com Acuidade Perfeita: Destreza cumpre",
    com._verificarPreRequisitosArma?.(pesada)?.ok === true);
  const fraca = ator([talento("acuidadePerfeita")], { des: 8 });
  t("Pesada Des8 nao cumpre nem com Acuidade Perfeita",
    fraca._verificarPreRequisitosArma?.(pesada)?.ok === false);
  t("ataque usa o helper (fonte unica)",
    doc.includes("this._verificarPreRequisitosArma(entradaArma)"));
  t("Florete sem Acuidade mas com Perfeita nao leva -1",
    /florete[\s\S]{0,200}acuidadePerfeita/.test(doc));
}

// 3. Mestre de Manobras (H2 pp.23-24): Destreza preenche
// pre-requisito de atributo de aptidao de manobra
// (Ataque Atordoante pede For 12; For4/Des12).
{
  const avisoAtordoante = (a) => a.validarAptidoes().avisos
    .filter((x) => /(Ataque Atordoante|ataqueAtordoante)/.test(x)
      && /pré-requisito não cumprido/.test(x));
  const sem = ator([talento("ataqueAtordoante")]);
  t("sem Mestre, Ataque Atordoante For4 avisa pre-requisito",
    avisoAtordoante(sem).length === 1);
  const com = ator([talento("ataqueAtordoante"),
    talento("mestreDeManobras")]);
  t("com Mestre, Destreza 12 preenche For 12 da manobra",
    avisoAtordoante(com).length === 0);
  // Nao-manobra nao ganha: aptidao comum com atributo segue.
  const outra = ator([talento("mestreDeManobras"),
    talento("ataqueAtordoante")], { des: 8 });
  t("Mestre Des8 nao preenche For 12",
    avisoAtordoante(outra).length === 1);
}

// 4. Vizinhos de card sem trava: duplo clique nao posta 2 cards.
{
  const a = ator([]);
  let liberar;
  const original = ShinobiActor._criarMensagemChat;
  ShinobiActor._criarMensagemChat = () =>
    new Promise((res) => { liberar = () => res({}); });
  try {
    const p1 = a.rollPassoSeguro();
    const r2 = await Promise.race([a.rollPassoSeguro(),
      new Promise((res) => setTimeout(() => res(null), 300))]);
    liberar?.(); await p1;
    t("trava anti-duplo-clique no Passo Seguro",
      r2?.ok === false && /aguarde/i.test(r2.motivo ?? ""));
    const p3 = a.rollRecuar();
    const r4 = await Promise.race([a.rollRecuar(),
      new Promise((res) => setTimeout(() => res(null), 300))]);
    liberar?.(); await p3;
    t("trava anti-duplo-clique no Recuar",
      r4?.ok === false && /aguarde/i.test(r4.motivo ?? ""));
  } finally { ShinobiActor._criarMensagemChat = original; }
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    t("gate dono/mestre segue no Passo Seguro",
      (await a.rollPassoSeguro()) === null);
  } finally { game.user = userAntes; }
}

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
