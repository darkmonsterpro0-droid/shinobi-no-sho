// Frente 1 R46 2026-12-28 — consumir planoKumoNinpou (H2 p.35:
// Dif +1, alcance longo 15+3/Esp, tamanho 1m/Esp p/ cima) no
// executor/preview/card/consequencia, espelho do Sumi R44; Olho
// de Aranha (H2 p.34): ativar grava estado, Perito visual
// declarado debita 1/teste sem acumular, Mira Apurada concedida
// (pre-reqs relidos) com Grau de Dano minimo 2 no acerto; Criar
// Arma do Ouro Pegajoso ponta a ponta (posse no container, arco,
// +1 dano/+2 Dureza).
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
  Object.assign(a, { id: `r46-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false }, kuchiyose: {},
      atributos: { for: { valor: 4 }, des: { valor: extra.des ?? 12 },
        agi: { valor: 6 }, per: { valor: extra.per ?? 12 },
        int: { valor: 6 }, vig: { valor: 10 },
        esp: { valor: extra.esp ?? 8 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { procurar: { valor: 6, pontos: 3, outro: 0 },
        prontidao: { valor: 6, pontos: 3, outro: 0 },
        concentracao: { valor: 0, pontos: 0, outro: 0 } },
      recursos: { chakra: { value: extra.chakra ?? 50, max: 80 },
        vitalidade: { value: 50, max: 80 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.createEmbeddedDocuments = async (tipo, docs) => {
    const criados = docs.map((d) => ({ ...d, id: `item${++seq}` }));
    if (tipo === "Item") a.items.push(...criados);
    return criados; };
  game.actors.set(a.id, a);
  return a;
};
const talento = (id, extra = {}) => ({ id: `t${++seq}`,
  type: "talento", name: id,
  system: { aptidaoId: id, talentoId: id, ...extra } });
const gorudo = (nivel, efeitos) => ({ id: `c${++seq}`,
  type: "hijutsu", name: "Gorudogumo",
  system: { hijutsuId: "gorudogumo", nivel,
    efeitosEscolhidos: efeitos, escolhaDefinida: true } });
const chakra = (a) => a.system.recursos.chakra.value;
const doc = ler("./module/documents.mjs");

// 1. Kumo Ninpou (H2 p.35): Esp 8, nivel usado 6.
// Restringente Dif comum 9+6+4=19, +1 Kumo = 20; alcance
// 15+3*8=39; tamanho 8; dureza comum 6+4=10 (sem dureza fixa).
{
  const a = ator([gorudo(6, ["restringente", "algemar",
    "peleDePedra", "orbe", "criarArma"]), talento("ouroPegajoso")]);
  const antes = cards.length;
  const r = await a.usarEfeitoClaHijutsu("restringente",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Kumo Restringente usa e debita nivel usado",
    r?.ok === true && chakra(a) === 44);
  t("Kumo Dif +1 do plano (20) e Esp relido",
    r?.kumoNumeros?.difResistencia === 20
    && r?.kumoNumeros?.espirito === 8);
  t("Kumo alcance longo/tamanho/dureza comum",
    r?.kumoNumeros?.alcanceMetros === 39
    && r?.kumoNumeros?.tamanhoMaximoMetros === 8
    && r?.kumoNumeros?.dureza === 10);
  const card = cards.at(-1);
  t("card Kumo mostra numeros (sem Ator)",
    cards.length === antes + 1
    && /Kumo Ninpou \(H2 p\. 35\)/.test(card?.content ?? "")
    && /Dif de resistência <strong>20<\/strong>/.test(card?.content ?? "")
    && !/Ator:/.test(card?.content ?? ""));
  t("flag do card carrega kumoNumeros p/ aplicar",
    card?.flags?.["shinobi-no-sho"]?.kumoNumeros?.difResistencia === 20);
  // Algemar/Pele de Pedra (permitidos R45) no clique.
  const ra = await a.usarEfeitoClaHijutsu("algemar",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Kumo Algemar usa com numeros (sem Dif inventada)",
    ra?.ok === true && ra?.kumoNumeros?.alcanceMetros === 39
    && ra?.kumoNumeros?.difResistencia === null);
  const rp = await a.usarEfeitoClaHijutsu("peleDePedra",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Kumo Pele de Pedra usa com numeros",
    rp?.ok === true && rp?.kumoNumeros?.dureza === 10);
  // Orbe: dano base comum pelo Esp (6+4=10).
  const ro = await a.usarEfeitoClaHijutsu("orbe",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Kumo Orbe dano base pelo Espirito",
    ro?.ok === true && ro?.kumoNumeros?.danoBase === 10);
  // Criar Arma do Ouro: gate ja existe; numeros +1/+2 do plano.
  const rc = await a.usarEfeitoClaHijutsu("criarArma",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Kumo Criar Arma (Ouro) bonus dano/dureza do plano",
    rc?.ok === true && rc?.kumoNumeros?.bonusDanoArma === 1
    && rc?.kumoNumeros?.dureza === 12);
  // Sem Ouro escolhido, Criar Arma recusa antes de debitar.
  const semOuro = ator([gorudo(6, ["criarArma"])]);
  const rs = await semOuro.usarEfeitoClaHijutsu("criarArma",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Criar Arma sem Ouro recusa sem debitar",
    rs?.ok === false && chakra(semOuro) === 50);
  // Opts forjadas nao cunham Kumo em outro container.
  const d = ator([{ id: `c${++seq}`, type: "hijutsu",
    name: "Dokujutsu", system: { hijutsuId: "dokujutsu",
      nivel: 6, efeitosEscolhidos: ["orbe"],
      escolhaDefinida: true } }]);
  const rd = await d.usarEfeitoClaHijutsu("orbe",
    { semDialogoUso: true, nivelUsadoHud: 6, kumo: true,
      espirito: 99 });
  t("opts forjadas nao cunham Kumo em outro container",
    rd?.ok === true && !rd?.kumoNumeros);
  // Exclusivo Gorudogumo nao recebe numero comum inventado.
  const e = ator([gorudo(6, ["kumoSoukei"])]);
  const re = await e.usarEfeitoClaHijutsu("kumoSoukei",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("exclusivo Gorudogumo sem kumoNumeros comum",
    re?.ok === true && !re?.kumoNumeros);
  // Preview = executor (mesma fonte no dialogo).
  t("preview consome planoKumo (fonte unica)",
    doc.includes("_numerosKumoNinpouComPlanos(")
    && (doc.match(/_numerosKumoNinpou/g) ?? []).length >= 4);
  // Gate dono/mestre segue no caminho Kumo.
  const userAntes = game.user;
  game.user = { isGM: false, id: "estranho", targets: new Set() };
  try {
    const rg = await a.usarEfeitoClaHijutsu("restringente",
      { semDialogoUso: true, nivelUsadoHud: 6 });
    t("gate dono/mestre no uso Kumo", rg?.ok === false);
  } finally { game.user = userAntes; }
}

// 2. Olho de Aranha (H2 p.34): ativar (parcial, 1 chakra) grava
// estado; Perito visual declarado debita 1/teste e soma +2 sem
// acumular com Perito comprado; sem declarar, nada muda.
{
  const a = ator([gorudo(6, []), talento("olhoDeAranha")]);
  const r = await a.usarEfeitoClaHijutsu("olhoDeAranha",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  t("Olho ativa debitando 1 e grava estado",
    r?.ok === true && chakra(a) === 49
    && a._flagAptidao("olhoDeAranhaAtivo") === true);
  // Teste de Percepcao visual declarado: precisao 12+2.
  const antes = cards.length;
  const rv = await a.rollAtributo("per", { olhoVisual: true });
  t("Perito visual no atributo Percepcao (+2, -1 chakra)",
    chakra(a) === 48 && rv?.roll?.formula === "2d8 + 14");
  t("rotulo nomeia Olho/custo/pagina",
    cards.slice(antes).some((c) =>
      /Olho de Aranha/.test(c.flavor ?? "")));
  // Pericia de Percepcao visual declarada: 6+2.
  const rp = await a.rollPericia("procurar", { olhoVisual: true });
  t("Perito visual em Procurar (+2, -1 chakra)",
    chakra(a) === 47 && rp?.roll?.formula === "2d8 + 8");
  // Sem declarar visual: sem bonus e sem debito.
  const rn = await a.rollPericia("procurar");
  t("sem declarar visual nao debita nem soma",
    chakra(a) === 47 && rn?.roll?.formula === "2d8 + 6");
  // Perito comprado na pericia: nao acumula nem cobra de novo.
  const b = ator([gorudo(6, []), talento("olhoDeAranha"),
    talento("perito", { escolha: { tipo: "pericia",
      valor: "procurar" } })]);
  await b.usarEfeitoClaHijutsu("olhoDeAranha",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  const rb = await b.rollPericia("procurar", { olhoVisual: true });
  t("Perito comprado nao acumula nem cobra o Olho",
    chakra(b) === 49 && rb?.roll?.formula === "2d8 + 8");
  // Olho inativo: declarar visual recusa nomeando, sem rolar/cobrar.
  const c = ator([gorudo(6, []), talento("olhoDeAranha")]);
  const rc = await c.rollPericia("procurar", { olhoVisual: true });
  t("olho inativo recusa o Perito visual sem debitar",
    rc?.ok === false && /Olho de Aranha/.test(rc?.motivo ?? "")
    && chakra(c) === 50);
  // Flag forjada sem posse nao cunha Perito.
  const d = ator([]);
  d.flags["shinobi-no-sho"].olhoDeAranhaAtivo = true;
  const rd = await d.rollPericia("procurar", { olhoVisual: true });
  t("flag forjada sem posse nao cunha Perito visual",
    rd?.ok === false && chakra(d) === 50);
  // Sem chakra p/ o teste: recusa antes de rolar.
  const e = ator([gorudo(6, []), talento("olhoDeAranha")], { chakra: 1 });
  await e.usarEfeitoClaHijutsu("olhoDeAranha",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  const re = await e.rollPericia("procurar", { olhoVisual: true });
  t("sem chakra p/ Perito visual recusa nomeando custo/pagina",
    re?.ok === false && /1/.test(re?.motivo ?? "")
    && /H2 p\. 34/.test(re?.motivo ?? "") && chakra(e) === 0);
}

// 3. Mira Apurada concedida pelo Olho (H2 p.34): pre-reqs
// Des 12 + Tiro Longo relidos; acerto com Grau minimo 2.
{
  const a = ator([gorudo(6, []), talento("olhoDeAranha"), talento("tiroLongo")]);
  await a.usarEfeitoClaHijutsu("olhoDeAranha",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  const rm = await a.mirarApurada();
  t("Mira concedida pelo Olho ativo c/ pre-reqs",
    !!rm && a._flagAptidao("miraApurada")?.grauMinimoOlho === 2);
  const dano = a._calcularDanoAtaque(
    { habilidadeId: "cd", base: 5, grauMinimoOlho: 2 },
    { grau: 1, critico: false, erroCritico: false, sucesso: true },
    { acertou: true });
  t("acerto com Mira do Olho: Grau minimo 2",
    dano.grauEfetivo === 2 && dano.danoFinal === 10
    && /Olho de Aranha/.test(dano.grauTexto));
  // Sem pre-requisito (sem Tiro Longo): nao concede.
  const b = ator([gorudo(6, []), talento("olhoDeAranha")]);
  await b.usarEfeitoClaHijutsu("olhoDeAranha",
    { semDialogoUso: true, nivelUsadoHud: 6 });
  const rb = await b.mirarApurada();
  t("sem Tiro Longo o Olho nao concede Mira",
    !rb && !b._flagAptidao("miraApurada"));
  // Olho inativo: nao concede mesmo com pre-reqs.
  const c = ator([gorudo(6, []), talento("olhoDeAranha"), talento("tiroLongo")]);
  t("olho inativo nao concede Mira", !(await c.mirarApurada()));
  // Grau forjado no preparo sem olho ativo nao cunha piso.
  const danoForjado = c._calcularDanoAtaque(
    { habilidadeId: "cd", base: 5, grauMinimoOlho: 2 },
    { grau: 1, critico: false, erroCritico: false, sucesso: true },
    { acertou: true });
  t("grauMinimoOlho forjado sem olho ativo nao cunha",
    danoForjado.grauEfetivo === 1);
  // Mira comprada segue sem grau do Olho.
  const d = ator([talento("miraApurada")]);
  const rd = await d.mirarApurada();
  t("Mira comprada sem Olho nao ganha grau minimo",
    !!rd && !d._flagAptidao("miraApurada")?.grauMinimoOlho);
}

// 4. Criar Arma ponta a ponta (rollCriarArma): posse do Ouro no
// container reconhece arco longo e soma +1 dano (H2 p.34);
// nivel do container Gorudogumo conta como nivel do poder.
{
  const a = ator([gorudo(6, ["ouroPegajoso", "criarArma"])]);
  const item = await a.rollCriarArma(a.items[0],
    { armaId: "arcoLongoGas" });
  t("arco longo criado com Ouro no container",
    !!item && chakra(a) === 49);
  t("arma do Ouro +1 dano de arma (2+1) e nota +2 Dureza",
    item?.system?.danoArma === 3
    && /\+2 de Dureza/.test(item?.system?.descricao ?? ""));
  const b = ator([gorudo(6, ["criarArma"])]);
  const itemB = await b.rollCriarArma(b.items[0],
    { armaId: "arcoLongoGas" });
  t("sem Ouro arco longo recusado sem debitar",
    !itemB && chakra(b) === 50);
}

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
