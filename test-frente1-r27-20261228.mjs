// Frente 1 R27 2026-12-28 — consumir planos puros R26 no executor
// (documents.mjs): duração benefício×penalidade (LB p.253),
// alteração de iniciativa sem rerolar (LB p.253, acelerado +2),
// ordem multi-alvo cenário primeiro (LB p.256), rodada surpresa
// (LB pp.252/254; Diligente Nv2 GAS p.25). Desempate de iniciativa
// NÃO implementado: qual precisão e empate no dado não constam.
// Antes: benefício ancorava como penalidade (turno já passado
// contava de novo), acelerado não mexia no tracker (ordem velha
// até rerolar, que o livro veda), grupo resolvia aliado sempre
// antes da técnica própria de cenário, surpresa sem executor.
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
  settings: { get: () => false }, combat: null, time: { worldTime: 0 } };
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
  Object.assign(a, { id: `r27-${++seq}`, name: `Teste${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 8, derivados: { iniciativaBonus: 7 },
      atributos: { agi: { valor: 5 } }, habilidades: {},
      pericias: {},
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.getFlag = (ns, nome) => a.flags?.[ns]?.[nome];
  // Derivado simulado: acelerado +2, super +4 (max, LB p.205).
  a.prepareData = () => {
    // Derivado só conta condição vigente: AE ancorado vencido
    // não soma (tracker ainda carrega o delta — é o bug).
    const st = [...a.effects.values()]
      .filter((e) => {
        const ex = e.flags?.["shinobi-no-sho"]?.condicao
          ?.expiraNoFimDoTurno;
        return !ex || !game.combat
          || ex.rodada > game.combat.round
          || (ex.rodada === game.combat.round
            && ex.turno >= game.combat.turn);
      })
      .flatMap((e) => [...(e.statuses ?? [])]);
    a.system.derivados.iniciativaBonus = 7
      + (st.includes("sns-superAcelerado") ? 4
        : st.includes("sns-acelerado") ? 2 : 0);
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
    initiative: iniciativas[i] ?? null,
    update: async function (u) { aplicarUpdate(this, u); } }));
  const combate = { id: `combate-${++seq}`, active: true, round, turn,
    turns: combatentes, combatants: combatentes,
    flags: {},
    setInitiative: async (id, v) => {
      const c = combatentes.find((x) => x.id === id);
      if (c) c.initiative = v; },
    setFlag: async function (ns, nome, valor) {
      this.flags[ns] ??= {}; this.flags[ns][nome] = valor; },
    getFlag: function (ns, nome) { return this.flags?.[ns]?.[nome]; } };
  game.combat = combate;
  game.combats.set(combate.id, combate);
  return combate;
};
const expiraDe = (a, status) => [...a.effects.values()]
  .find((e) => [...(e.statuses ?? [])].includes(status))
  ?.flags?.["shinobi-no-sho"]?.condicao;

// --- 1. Duração benefício × penalidade (LB p.253) ---
// Ordem: [alvo idx0 já agiu, atual idx1, próximo idx2], rodada 2.
{
  const alvo = atorBase(), atual = atorBase(), prox = atorBase();
  combateStub([alvo, atual, prox], { round: 2, turn: 1 });
  await alvo.aplicarCondicao("acelerado",
    { turnos: 2, tipoDuracao: "beneficio", origem: atual });
  const f = expiraDe(alvo, "sns-acelerado");
  t("benefício 2 turnos já agiu: expira fim do turno dele na rodada 3 (1º=iniciação, LB p.253)",
    f?.expiraNoFimDoTurno?.rodada === 3
    && f?.expiraNoFimDoTurno?.turno === 0);
  t("flag grava tipoDuracao beneficio (relida/ancoragem)",
    f?.tipoDuracao === "beneficio");
}
{
  const alvo = atorBase(), atual = atorBase(), prox = atorBase();
  combateStub([alvo, atual, prox], { round: 2, turn: 1 });
  await alvo.aplicarCondicao("acelerado",
    { turnos: 1, tipoDuracao: "beneficio", origem: atual });
  const f = expiraDe(alvo, "sns-acelerado");
  t("benefício 1 turno já agiu: vale o resto da rodada 2, não o próximo turno inteiro",
    f?.expiraNoFimDoTurno?.rodada === 2
    && f?.expiraNoFimDoTurno?.turno === 2
    && alvo._condicaoAtiva("acelerado") === true);
}
{
  const alvo = atorBase(), atual = atorBase(), prox = atorBase();
  combateStub([alvo, atual, prox], { round: 2, turn: 1 });
  await alvo.aplicarCondicao("atordoado", { turnos: 2, origem: atual });
  const f = expiraDe(alvo, "sns-atordoado");
  t("penalidade 2 turnos já agiu: 1º=próximo turno sob efeito, expira rodada 4 (LB p.253)",
    f?.expiraNoFimDoTurno?.rodada === 4
    && f?.expiraNoFimDoTurno?.turno === 0
    && f?.tipoDuracao === "penalidade");
  const alvo2 = atorBase();
  combateStub([atual, alvo, alvo2], { round: 2, turn: 1 });
  await alvo2.aplicarCondicao("acelerado",
    { turnos: 2, tipoDuracao: "beneficio", origem: atual });
  const f2 = expiraDe(alvo2, "sns-acelerado");
  t("benefício antes do turno dele: 1º=turno que vem, expira rodada 3",
    f2?.expiraNoFimDoTurno?.rodada === 3
    && f2?.expiraNoFimDoTurno?.turno === 2);
  await alvo2.aplicarCondicao("lento",
    { turnos: 2, tipoDuracao: "Beneficio", origem: atual });
  const f3 = expiraDe(alvo2, "sns-lento");
  t("tipoDuracao forjado não cunha benefício (fica penalidade)",
    f3?.tipoDuracao === "penalidade");
}
{
  // Fora de combate: pendente guarda tipo e ancora na entrada.
  const alvo = atorBase(), atual = atorBase(), prox = atorBase();
  game.combat = null;
  await alvo.aplicarCondicao("acelerado",
    { turnos: 1, tipoDuracao: "beneficio", origem: atual });
  const f0 = expiraDe(alvo, "sns-acelerado");
  t("benefício fora de combate fica pendente com tipo gravado",
    f0?.duracaoPendenteTurnos === 1 && f0?.tipoDuracao === "beneficio");
  const combate = combateStub([alvo, atual, prox],
    { round: 2, turn: 1 });
  await alvo.ancorarCondicoesPendentes(combate);
  const f = expiraDe(alvo, "sns-acelerado");
  t("ancorar pendente respeita benefício (fim da rodada de entrada)",
    f?.expiraNoFimDoTurno?.rodada === 2
    && f?.expiraNoFimDoTurno?.turno === 2);
}
t("Senjutsu acelerado declara benefício (fonte única do chamador)",
  /bonus\.id === "acelerado"[\s\S]{0,200}tipoDuracao: "beneficio"/.test(doc));
t("executor consome planoDuracaoTurnosLB (sem copiar regra)",
  doc.includes("planoDuracaoTurnosLB"));

// --- 2. Alteração de iniciativa sem rerolar (LB p.253) ---
{
  const a = atorBase(), b = atorBase();
  a.flags["shinobi-no-sho"].ultimaIniciativa = 12;
  const combate = combateStub([a, b],
    { round: 1, turn: 0, iniciativas: [12, 10] });
  await a.aplicarCondicao("acelerado", { origem: a });
  t("acelerado no meio do combate: tracker 12→14 sem rerolar (LB p.253)",
    combate.combatants[0].initiative === 14
    && a.flags["shinobi-no-sho"].ultimaIniciativa === 14);
  t("delta aplicado gravado no AE p/ reverter na expiração",
    expiraDe(a, "sns-acelerado")?.iniciativaDelta === 2);
  await a.aplicarCondicao("acelerado", { origem: a });
  t("renovar acelerado não soma de novo (delta 0)",
    combate.combatants[0].initiative === 14);
  await a.aplicarCondicao("superAcelerado", { origem: a });
  t("super acelerado sobre acelerado: só o delta +2 (14→16)",
    combate.combatants[0].initiative === 16);
  await a.removerCondicao("superAcelerado");
  t("remover super volta −2 (16→14)",
    combate.combatants[0].initiative === 14);
  await a.removerCondicao("acelerado");
  t("remover acelerado volta −2 (14→12)",
    combate.combatants[0].initiative === 12);
  await a._marcarCondicao("acelerado");
  t("_marcarCondicao (modo/Hachimon) também reordena (12→14)",
    combate.combatants[0].initiative === 14);
  await a._desmarcarCondicao("acelerado");
  t("_desmarcarCondicao também reordena (14→12)",
    combate.combatants[0].initiative === 12);
}
{
  const a = atorBase(), b = atorBase();
  const combate = combateStub([a, b],
    { round: 1, turn: 0, iniciativas: [null, 10] });
  await a.aplicarCondicao("acelerado", { origem: a });
  t("sem iniciativa rolada, alteração não cunha valor no tracker",
    combate.combatants[0].initiative === null);
  game.combat = null;
  await a.removerCondicao("acelerado");
  t("fora de combate remover acelerado não lança nem cunha",
    combate.combatants[0].initiative === null);
}
{
  // Acelerado ancorado expira sozinho: iniciativa cai junto.
  const a = atorBase(), b = atorBase();
  const combate = combateStub([a, b],
    { round: 3, turn: 1, iniciativas: [14, 10] });
  const [e] = await a.createEmbeddedDocuments("ActiveEffect", [{
    name: "Acelerado", statuses: ["sns-acelerado"],
    flags: { "shinobi-no-sho": { condicao: { id: "acelerado",
      turnosVitima: 1, tipoDuracao: "beneficio", iniciativaDelta: 2,
      expiraNoFimDoTurno: { combatId: combate.id, rodada: 2,
        turno: 0, combatantId: combate.combatants[0].id,
        ancoraActorId: a.id, ancoraActorUuid: a.uuid } } } } }]);
  a.prepareData();
  await a.expirarCondicoesAncoradas(combate);
  t("acelerado expirado sai e tracker cai −2 (14→12)",
    !a.effects.has(e.id) && combate.combatants[0].initiative === 12);
}
t("executor consome planoOrdemIniciativaLB na alteração",
  doc.includes("planoOrdemIniciativaLB"));

// --- 3. Ordem multi-alvo: cenário primeiro (LB p.256) ---
{
  const mk = (defensor, anuncio, provaOk = true) => ({
    fluxo: { defensorId: defensor.id, defensorUuid: defensor.uuid,
      anuncio },
    anuncio, prova: { ok: provaOk } });
  const a = atorBase(), b = atorBase(), c = atorBase(),
    d = atorBase(), e = atorBase();
  c.validarTecnicaDefensiva = () => ({ valida: true,
    efeitoId: "barreira" });
  const anuncios = [
    mk(a, { tipo: "propria", escolha: "esquiva" }),
    mk(b, { tipo: "aliado", escolha: "ajudarAliado" }),
    mk(c, { tipo: "propria", escolha: "tecnica",
      tecnicaChave: "barreira" }),
    mk(d, { tipo: "aliado", escolha: "barreira" }),
    mk(e, { tipo: "propria", escolha: "bloqueio" })];
  const ordem = ShinobiActor._ordemAnunciosGrupoLB?.(anuncios)
    ?.map((x) => x.fluxo.defensorId);
  t("cenário (técnica Barreira própria + Barreira aliado) rola antes das demais (LB p.256)",
    JSON.stringify(ordem) === JSON.stringify(
      [c.id, d.id, a.id, b.id, e.id]));
  const forjado = [
    mk(a, { tipo: "propria", escolha: "esquiva" }),
    mk(c, { tipo: "propria", escolha: "tecnica",
      tecnicaChave: "barreira" }, false)];
  const ordem2 = ShinobiActor._ordemAnunciosGrupoLB?.(forjado)
    ?.map((x) => x.fluxo.defensorId);
  t("anúncio sem prova não cunha prioridade de cenário (anti-forja)",
    JSON.stringify(ordem2) === JSON.stringify([a.id, c.id]));
  const invalida = atorBase();
  invalida.validarTecnicaDefensiva = () => ({ valida: false });
  const ordem3 = ShinobiActor._ordemAnunciosGrupoLB?.([
    mk(a, { tipo: "propria", escolha: "esquiva" }),
    mk(invalida, { tipo: "propria", escolha: "tecnica",
      tecnicaChave: "barreira" })])?.map((x) => x.fluxo.defensorId);
  t("técnica não comprada/inválida não cunha prioridade",
    JSON.stringify(ordem3) === JSON.stringify([a.id, invalida.id]));
}
t("resolução do grupo consome planoOrdemTestesCombateLB via helper",
  doc.includes("planoOrdemTestesCombateLB")
  && doc.includes("_ordemAnunciosGrupoLB(anuncios)"));

// --- 4. Rodada surpresa (LB pp.252/254) ---
{
  const a = atorBase(), b = atorBase(), c = atorBase();
  a.name = "Ciente"; b.name = "SurpresoB"; c.name = "SurpresoC";
  combateStub([a, b, c], { round: 1, turn: 0,
    iniciativas: [15, 12, 9] });
  const antes = cards.length;
  const r = await ShinobiActor.aplicarRodadaSurpresaLB?.([a.id]);
  t("alguns cientes: surpresa ocorre, ciente age padrão OU movimento",
    r?.ocorre === true && r?.acaoPorCiente === "padraoOuMovimento"
    && JSON.stringify(r?.agem) === JSON.stringify([a.id]));
  t("não-cientes desprevenidos aplicados e relidos (LB p.254)",
    b._condicaoAtiva("desprevenido") === true
    && c._condicaoAtiva("desprevenido") === true
    && a._condicaoAtiva("desprevenido") === false);
  const card = cards.at(-1);
  t("card nomeia desprevenidos e padrão OU movimento, sem linha Ator",
    cards.length === antes + 1
    && /SurpresoB/.test(card?.content ?? "")
    && /padrão OU movimento/.test(card?.content ?? "")
    && !/Ator:|Atacante:/.test(card?.content ?? ""));
  const r2 = await ShinobiActor.aplicarRodadaSurpresaLB?.([a.id]);
  t("repetir surpresa do mesmo combate não posta 2º card (trava)",
    r2?.ocorre === true && r2?.jaAplicada === true
    && cards.length === antes + 1);
}
{
  const a = atorBase(), b = atorBase();
  combateStub([a, b], { round: 1, turn: 0, iniciativas: [15, 12] });
  const antes = cards.length;
  const todos = await ShinobiActor.aplicarRodadaSurpresaLB?.(
    [a.id, b.id]);
  t("todos cientes: sem surpresa, ninguém marcado, sem card",
    todos?.ocorre === false
    && !b._condicaoAtiva("desprevenido") && cards.length === antes);
  const nenhum = await ShinobiActor.aplicarRodadaSurpresaLB?.(
    ["id-forjado"]);
  t("ciente forjado fora do tracker não cunha surpresa",
    nenhum?.ocorre === false && !a._condicaoAtiva("desprevenido"));
}
{
  const a = atorBase(), b = atorBase();
  a.bonusAptidoes = () => ({ diligenteNv2: true });
  combateStub([a, b], { round: 1, turn: 0, iniciativas: [15, 12] });
  const r = await ShinobiActor.aplicarRodadaSurpresaLB?.([a.uuid]);
  t("Diligente Nv2 ciente: todas as ações na surpresa (GAS p.25)",
    JSON.stringify(r?.todasAcoes) === JSON.stringify([a.id])
    && /todas as ações/.test(cards.at(-1)?.content ?? ""));
}
{
  const a = atorBase(), b = atorBase();
  combateStub([a, b], { round: 3, turn: 0, iniciativas: [15, 12] });
  const tarde = await ShinobiActor.aplicarRodadaSurpresaLB?.([a.id]);
  t("surpresa fora do início (rodada 3) recusa sem marcar",
    tarde?.ocorre === false && !b._condicaoAtiva("desprevenido"));
  combateStub([a, b], { round: 1, turn: 0, iniciativas: [15, 12] });
  game.user = { isGM: false, id: "jogador", active: true };
  const semGate = await ShinobiActor.aplicarRodadaSurpresaLB?.([a.id]);
  game.user = gm;
  t("só mestre determina cientes: jogador não aplica surpresa",
    !semGate?.ocorre && !b._condicaoAtiva("desprevenido"));
}
t("executor consome planoRodadaSurpresaLB (sem copiar regra)",
  doc.includes("planoRodadaSurpresaLB"));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
