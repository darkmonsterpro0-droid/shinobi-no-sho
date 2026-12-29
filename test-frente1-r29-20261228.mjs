// Frente 1 R29 2026-12-28 — consumidores dos 4 planos LB
// pp.269-272, duracao pendente x rodada de espera da entrada
// tardia (LB pp.253-254), acelerado pelo Token HUD e
// Diligente/Agi/Prontidao editados sincronizando o tracker pelo
// delta sem rerolar e sem cunhar iniciativa (LB p.253). Surdo -3
// sincroniza desde a decisao 7 (2026-12-28).
// Antes: planos sem consumidor; ancora queimava a rodada de
// espera; AE acelerado fora do executor e edicao de ficha/item
// nao mexiam no tracker ja rolado.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true };
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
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
const doc = readFileSync(new URL("./module/documents.mjs",
  import.meta.url), "utf8");
const main = readFileSync(new URL("./module/main.mjs",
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
// Composicao editavel: testes mexem nos campos e chamam o sync
// externo como os hooks do main fariam (pre captura a base).
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r29-${++seq}`, name: `Teste${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    comp: { agilidade: 5, prontidao: 2, acelerado: 0,
      surdo: 0, shikakyu: 0, diligente: 0 },
    system: { nivel: 8, derivados: {},
      atributos: { agi: { valor: 5 }, vig: { valor: 10 },
        for: { valor: 6 }, des: { valor: 6 } },
      habilidades: {}, pericias: {},
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.getFlag = (ns, nome) => a.flags?.[ns]?.[nome];
  a.prepareData = () => {
    const st = [...a.effects.values()]
      .filter((e) => e.disabled !== true)
      .flatMap((e) => [...(e.statuses ?? [])]);
    // Acelerado/surdo derivam do status vigente (como actor.mjs);
    // o resto e o campo editavel do stub.
    a.comp.acelerado = st.includes("sns-superAcelerado") ? 4
      : st.includes("sns-acelerado") ? 2 : a.comp.aceleradoManual ?? 0;
    a.comp.surdo = st.includes("sns-surdo") ? -3 : 0;
    const c = a.comp;
    a.system.derivados.iniciativaBonus = c.agilidade + c.prontidao
      + c.acelerado + c.surdo + c.shikakyu + c.diligente;
    a.system.derivados.iniciativaComposicao = { ...c };
  };
  a.createEmbeddedDocuments = async (_tipo, lista) => lista.map((d) => {
    const e = { ...d, id: `ef${++seq}`,
      statuses: new Set(d.statuses ?? []) };
    e.update = async (u) => aplicarUpdate(e, u);
    e.delete = async () => { a.effects.delete(e.id); };
    a.effects.set(e.id, e);
    return e;
  });
  game.actors.set(a.id, a);
  return a;
};
const combateStub = (atores, { round = 2, turn = 1,
  iniciativas = [] } = {}) => {
  const combatentes = atores.map((actor, i) => ({
    id: `cbt-${actor.id}`, actorId: actor.id, actor,
    initiative: iniciativas[i] ?? null, flags: {},
    update: async function (u) { aplicarUpdate(this, u); } }));
  const combate = { id: `combate-${++seq}`, active: true, round, turn,
    started: round >= 1,
    turns: combatentes, combatants: combatentes,
    flags: {},
    setInitiative: async (id, v) => {
      const c = combatentes.find((x) => x.id === id);
      if (c) c.initiative = v; },
    setFlag: async function (ns, nome, valor) {
      this.flags[ns] ??= {}; this.flags[ns][nome] = valor; },
    getFlag: function (ns, nome) { return this.flags?.[ns]?.[nome]; } };
  for (const c of combatentes) c.parent = combate;
  game.combat = combate;
  game.combats.set(combate.id, combate);
  return combate;
};
const aeStatus = async (a, status, extra = {}) =>
  (await a.createEmbeddedDocuments("ActiveEffect", [{
    name: status, disabled: false, statuses: [status],
    flags: { "shinobi-no-sho": { condicao: { id: status.slice(4) } } },
    ...extra }]))[0];

// --- 1. Acelerado pelo Token HUD (AE fora do executor) ---
{
  const a = atorBase();
  const combate = combateStub([a], { iniciativas: [12] });
  a.registrarBaseIniciativaLB?.();
  const ae = await aeStatus(a, "sns-acelerado");
  const d = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("Token HUD acelerado soma +2 no tracker sem rerolar",
    d === 2 && combate.combatants[0].initiative === 14);
  t("delta gravado no AE p/ expiracao reverter",
    ae.flags["shinobi-no-sho"].condicao.iniciativaDelta === 2);
  const d2 = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("repetir hook nao soma de novo (base avancou)",
    d2 === 0 && combate.combatants[0].initiative === 14);
  await ae.delete();
  const d3 = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("remover acelerado pelo Token HUD tira o +2",
    d3 === -2 && combate.combatants[0].initiative === 12);
  // Surdo sincroniza -3 (decisao 7); super soma so os +4 dele.
  const aeSurdo = await aeStatus(a, "sns-surdo");
  const d4 = await a.sincronizarIniciativaExternaLB?.("condicao", aeSurdo);
  t("Surdo -3 ajusta o tracker sem rerolar (12 -> 9)",
    d4 === -3 && combate.combatants[0].initiative === 9);
  const ae2 = await aeStatus(a, "sns-superAcelerado");
  const d5 = await a.sincronizarIniciativaExternaLB?.("condicao", ae2);
  t("super sob Surdo soma so os +4 dele (9 -> 13)",
    d5 === 4 && combate.combatants[0].initiative === 13);
  t("main liga sync externo nos hooks de AE/item/ator",
    main.includes("sincronizarIniciativaExternaLB")
    && main.includes("capturarBaseIniciativaLB"));
}
{
  // Sem iniciativa rolada nao cunha; rolagem posterior ja inclui.
  const a = atorBase();
  const combate = combateStub([a], { iniciativas: [null] });
  a.registrarBaseIniciativaLB?.();
  const ae = await aeStatus(a, "sns-acelerado");
  const d = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("sem iniciativa rolada nao cunha valor",
    d === 0 && combate.combatants[0].initiative === null);
  combate.combatants[0].initiative = 15; // rolou ja com o +2
  await ae.delete();
  const d2 = await a.sincronizarIniciativaExternaLB?.("condicao", ae);
  t("remover depois da rolagem tira o +2 incluido",
    d2 === -2 && combate.combatants[0].initiative === 13);
}

// --- 2. Diligente/Agi/Prontidao editados ---
{
  const a = atorBase();
  const combate = combateStub([a], { iniciativas: [12] });
  a.registrarBaseIniciativaLB?.();
  a.comp.diligente = 3; // item Diligente entrou na ficha
  const d = await a.sincronizarIniciativaExternaLB?.("item");
  t("Diligente adicionado soma +3 no tracker",
    d === 3 && combate.combatants[0].initiative === 15);
  a.comp.agilidade = 7; a.comp.prontidao = 4; // edicao de ficha
  const d2 = await a.sincronizarIniciativaExternaLB?.("ficha");
  t("Agi +2 e Prontidao +2 editados somam +4 pelo delta",
    d2 === 4 && combate.combatants[0].initiative === 19);
  a.comp.diligente = 0;
  const d3 = await a.sincronizarIniciativaExternaLB?.("item");
  t("Diligente removido tira os +3",
    d3 === -3 && combate.combatants[0].initiative === 16);
  // Edicao grande de uma vez nao e cortada no teto do AE (+-4).
  a.comp.agilidade = 14;
  const d4 = await a.sincronizarIniciativaExternaLB?.("ficha");
  t("delta de ficha maior que 4 nao e truncado",
    d4 === 7 && combate.combatants[0].initiative === 23);
}
{
  // Falha ao gravar no tracker nao consome o delta (retry).
  const a = atorBase();
  const combate = combateStub([a], { iniciativas: [12] });
  a.registrarBaseIniciativaLB?.();
  combate.setInitiative = async () => {}; // nao grava
  a.comp.diligente = 3;
  const d = await a.sincronizarIniciativaExternaLB?.("item");
  t("tracker nao confirmou: delta nao dado por aplicado",
    d === 0 && combate.combatants[0].initiative === 12);
  combate.setInitiative = async (id, v) => {
    combate.combatants[0].initiative = v; };
  const d2 = await a.sincronizarIniciativaExternaLB?.("item");
  t("proximo hook repete o delta pendente (sem dobrar depois)",
    d2 === 3 && combate.combatants[0].initiative === 15);
}

// --- 3. Duracao pendente x rodada de espera (LB pp.253-254) ---
{
  const a = atorBase(); const b = atorBase();
  // b entra na rodada 3 (turno atual 0, b seria o turno 1) e so
  // age na rodada 4. Beneficio pendente de 1 turno nao pode
  // expirar no fim do turno pulado da rodada 3.
  const combate = combateStub([a, b], { round: 3, turn: 0,
    iniciativas: [15, 10] });
  combate.combatants[1].flags["shinobi-no-sho"] = {
    entradaTardia: { combatId: combate.id, rodadaEntrada: 3,
      ageAPartirRodada: 4 } };
  const ancora = b._ancoraDuracaoLB?.(combate, 1, "beneficio");
  t("beneficio 1 turno ancora no 1o turno real (rodada 4)",
    ancora?.rodada === 4 && ancora?.turno === 1);
  const ancoraPen = b._ancoraDuracaoLB?.(combate, 2, "penalidade");
  t("penalidade 2 turnos conta da rodada 4 (fim na 5)",
    ancoraPen?.rodada === 5 && ancoraPen?.turno === 1);
  // Pendente de verdade: condicao aplicada fora de combate ancora
  // na entrada sem queimar a espera.
  const [ae] = await b.createEmbeddedDocuments("ActiveEffect", [{
    name: "Acelerado", disabled: false, statuses: ["sns-acelerado"],
    flags: { "shinobi-no-sho": { condicao: { id: "acelerado",
      duracaoPendenteTurnos: 1, tipoDuracao: "beneficio" } } } }]);
  const ancoradas = await b.ancorarCondicoesPendentes(combate);
  const exp = ae.flags["shinobi-no-sho"].condicao.expiraNoFimDoTurno;
  t("ancorar pendente na entrada respeita a espera",
    ancoradas === 1 && exp?.rodada === 4 && exp?.turno === 1);
  t("main marca entrada tardia antes de ancorar pendentes",
    main.indexOf("marcarEntradaTardiaLB(combatente)")
      < main.indexOf("ancorarCondicoesPendentes?.(combat)", main.indexOf("createCombatant")));
}

// --- 4. Consumidores LB pp.269-272 no preparo de ataque ---
const alvoMirado = (alvo) => {
  game.user.targets = new Set([{ actor: alvo }]); };
const limparAlvo = () => { game.user.targets = new Set(); };
{
  // Tamanho (p.272): plano manda no bonus/podeBloquear do preparo.
  const a = atorBase(); const alvo = atorBase();
  a.tamanhoEfetivoId = () => "medio";
  alvo.tamanhoEfetivoId = () => "imenso";
  alvoMirado(alvo);
  const prep = a._prepararAtaque("cc", { danoBase: 5, label: "Soco" });
  t("tamanho: +1 por 2 categorias contra maior via plano",
    prep.bonusTamanho === 1 || prep.notaFinal.includes("+1 de precisão"));
  limparAlvo();
  const defensor = atorBase();
  defensor.tamanhoEfetivoId = () => "medio";
  t("tamanho: bloquear 2+ maior proibido via plano",
    defensor.podeBloquearContra("enorme") === false
    && defensor.podeBloquearContra("grande") === true);
  t("documents consome os 4 planos puros",
    ["planoComandarParceiroLB", "planoMontariaLB",
     "planoCombateAereoLB", "planoTamanhoCriaturaLB"]
      .every((n) => doc.includes(n)));
}
{
  // Aereo (pp.270-271): CC contra alado sem alcancar = veto;
  // forma de alcancar declarada libera; CD chao->alado alcance
  // metade na penalidade.
  const a = atorBase(); const alvo = atorBase();
  a.tamanhoEfetivoId = () => "medio";
  alvo.tamanhoEfetivoId = () => "medio";
  await aeStatus(alvo, "sns-alado");
  alvo._condicaoAtiva = (id) => id === "alado";
  a._condicaoAtiva = () => false;
  alvoMirado(alvo);
  const prep = a._prepararAtaque("cc", { danoBase: 5, label: "Soco" });
  t("aereo: CC contra alado sem forma de alcancar veta",
    prep.vetado === true && /alado/i.test(prep.motivo ?? ""));
  const prep2 = a._prepararAtaque("cc", { danoBase: 5, label: "Soco",
    formaDeAlcancarAlado: true });
  t("aereo: forma de alcancar declarada libera o CC",
    prep2.vetado !== true);
  limparAlvo();
}
{
  // Parceiro (p.269): divisor declarado entra no preparo/nota;
  // dano nao e dividido (arredondamento nao consta).
  const a = atorBase();
  a.tamanhoEfetivoId = () => "medio";
  limparAlvo();
  const prep = a._prepararAtaque("cc", { danoBase: 6, label: "Soco",
    parceiroPadrao: { personagemUsouPadrao: true,
      parceirosUsaramPadrao: 1 } });
  t("parceiro: divisor 2 no preparo e na nota, base intacta",
    prep.divisorDanoParceiro === 2 && prep.base === 6
    && /dividido por 2/.test(prep.notaFinal));
  const prep2 = a._prepararAtaque("cc", { danoBase: 6, label: "Soco",
    parceiroPadrao: { personagemUsouPadrao: "sim",
      parceirosUsaramPadrao: 1 } });
  t("parceiro: contexto forjado nao cunha divisor",
    !prep2.divisorDanoParceiro);
}

// --- 5. Queda aerea (LB p.271) e montaria (pp.269-270) ---
{
  const a = atorBase();
  a.atributo = (id) => (id === "vig" ? 9 : 5);
  await aeStatus(a, "sns-alado");
  a._condicaoAtiva = (id) => [...a.effects.values()]
    .some((e) => e.disabled !== true && e.statuses.has(`sns-${id}`));
  const antes = cards.length;
  const r = await a.aplicarQuedaAereaLB?.("impedido");
  t("queda aerea: perde alado, fica caido, dano fixo = Vigor",
    r?.caiu === true && r?.danoFixo === 9
    && !a._condicaoAtiva("alado") && a._condicaoAtiva("caido")
    && a.system.recursos.vitalidade.value === 31);
  t("queda aerea posta card so Alvo",
    cards.length === antes + 1
    && cards.at(-1).content.includes("Alvo:")
    && !cards.at(-1).content.includes("Atacante:"));
  const r2 = await a.aplicarQuedaAereaLB?.("impedido");
  t("queda aerea repetida nao cobra de novo (sem alado)",
    r2?.caiu !== true
    && a.system.recursos.vitalidade.value === 31);
}
{
  // Montaria especial grau 3: Acrobacia Dif 4+precisao; critico
  // falha automatica e cai sem dano (nao alada).
  const a = atorBase();
  a._condicaoAtiva = (id) => [...a.effects.values()]
    .some((e) => e.disabled !== true && e.statuses.has(`sns-${id}`));
  const r = await a.resolverMontariaLB?.({ tipo: "especial",
    tamanhoMontariaId: "grande", grauDanoSofrido: 3,
    precisaoAtaqueInimigo: 8, critico: true });
  t("montaria especial: critico grau 3 derruba sem dano",
    r?.ok === true && r?.caiu === true && r?.difAcrobacia === 12
    && a._condicaoAtiva("caido")
    && a.system.recursos.vitalidade.value === 40);
  const r2 = await a.resolverMontariaLB?.({ tipo: "especial",
    tamanhoMontariaId: "medio", grauDanoSofrido: 3,
    precisaoAtaqueInimigo: 8, critico: true });
  t("montaria especial menor que Grande nao e permitida",
    r2?.ok === false || r2?.permitido === false);
  a.system.pericias.lidarAnimais = { pontos: 2 };
  let difPedida = null;
  a.rollPericia = async (_id, { dif }) => { difPedida = dif;
    return { sucesso: true }; };
  const r3 = await a.resolverMontariaLB?.({ tipo: "comum",
    assustada: true, pericia: "acrobacia" });
  t("montaria comum assustada: teste Dif 12 resolvido",
    r3?.ok === true && r3?.dif === 12 && difPedida === 12
    && typeof r3?.caiu === "boolean");
  // Uma defesa por ataque (montaria especial, p.270).
  const defensor = atorBase();
  defensor._condicaoAtiva = () => false;
  const v = defensor.validarDefesa(a, "esquiva",
    { montariaEspecial: true, defesaJaUsadaNesteAtaque: true });
  t("montaria especial: segunda defesa no mesmo ataque invalida",
    v.valida === false && /montaria/i.test(v.motivo ?? ""));
}

// --- 6. Vizinhos: expiracao, queda via executor, alcance, caido ---
{
  // Acelerado sob Hachimon gravou delta 0; portao fechou (base
  // ainda com acelerado 2) e o AE expira: tracker devolve o +2.
  const a = atorBase();
  const combate = combateStub([a], { round: 5, turn: 0,
    iniciativas: [14] });
  a._iniciativaBaseLB = { agilidade: 5, prontidao: 2,
    acelerado: 2, shikakyu: 0, diligente: 0 };
  const [ae] = await a.createEmbeddedDocuments("ActiveEffect", [{
    name: "Acelerado", disabled: false, statuses: ["sns-acelerado"],
    flags: { "shinobi-no-sho": { condicao: { id: "acelerado",
      iniciativaDelta: 0,
      expiraNoFimDoTurno: { combatId: combate.id, rodada: 4,
        turno: 0, combatantId: combate.combatants[0].id,
        ancoraActorId: a.id, ancoraActorUuid: a.uuid } } } } }]);
  a.comp.aceleradoManual = 0; // derivado ja caiu (expirado)
  const removidas = await a.expirarCondicoesAncoradas(combate);
  t("expiracao sem delta gravado devolve o devido pela base",
    removidas === 1 && combate.combatants[0].initiative === 12);
}
{
  // aplicarCondicao impedido em alado (executor) cai na hora.
  const a = atorBase();
  a.atributo = (id) => (id === "vig" ? 8 : 5);
  await aeStatus(a, "sns-alado");
  const efeito = await a.aplicarCondicao("impedido");
  const tem = (id) => [...a.effects.values()]
    .some((e) => e.disabled !== true && e.statuses.has(`sns-${id}`));
  t("aplicarCondicao impedido em alado: queda completa",
    !!efeito && tem("impedido") && !tem("alado") && tem("caido")
    && a.system.recursos.vitalidade.value === 32);
}
{
  // CD chao->alado: alcance 20 vira 10; distancia 15 penaliza
  // como alem do alcance (sem alvo alado nao penalizaria).
  const a = atorBase(); const alvo = atorBase();
  a.tamanhoEfetivoId = () => "medio";
  alvo.tamanhoEfetivoId = () => "medio";
  a._condicaoAtiva = () => false;
  alvo._condicaoAtiva = (id) => id === "alado";
  alvoMirado(alvo);
  const prep = a._prepararAtaque("cd", { danoBase: 3, label: "Fuuma",
    armaId: "fuumaGigante", armaNome: "Fuuma Shuriken Gigante",
    categoria: "Arremesso", distancia: 15 });
  t("aereo: alcance metade chao->alado entra na nota/penalidade",
    /alcance reduzido à metade \(10 m\)/.test(prep.notaFinal));
  limparAlvo();
}
{
  // Alvo caido contra CD: +3; atacante alado anula (LB p.271).
  const defensor = atorBase(); const atacante = atorBase();
  defensor._condicaoAtiva = (id) => id === "caido";
  atacante._condicaoAtiva = () => false;
  atacante.temAptidao = () => false;
  const semAlado = defensor._modificadorDefesaCondicoes(
    atacante, "esquiva", { habilidadeId: "cd" });
  atacante._condicaoAtiva = (id) => id === "alado";
  atacante.atributo = () => 10;
  const comAlado = defensor._modificadorDefesaCondicoes(
    atacante, "esquiva", { habilidadeId: "cd" });
  t("aereo: alado->chao anula o +3 do alvo caido",
    semAlado.bonusPrecisao === 3 && comAlado.bonusPrecisao === 0);
}

console.log(`\nFrente1 R29: ${ok}/${total}`);
if (ok !== total) process.exit(1);
