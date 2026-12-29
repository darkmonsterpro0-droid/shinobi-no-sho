// Frente 1 R30 2026-12-28 — consumidores dos 3 planos puros da
// R29 F2 (LB p.273 camuflagem, pp.274-275 dureza objeto/barreira,
// p.276 condicoes gerais mais-grave/teto -3) + ganchos: tick de
// Sufocamento Dif +1/turno (p.278), assustadoSemAfastar (p.276,
// so declaracao verdadeira) e exausto de chakra 0 => lento no
// derivado (pp.260,277-278). Antes: planos sem consumidor, cego
// atacava sem erro, mais-grave so no cansaco, tick sem turnos.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
let dadosFila = [];
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { const v = dadosFila.length ? dadosFila.shift() : 10;
    this.total = v; this.dice = [{ total: v }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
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
const actorData = readFileSync(new URL("./module/data/actor.mjs",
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
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r30-${++seq}`, name: `Teste${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 8, derivados: {},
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
const aeStatus = async (a, status, extra = {}) =>
  (await a.createEmbeddedDocuments("ActiveEffect", [{
    name: status, disabled: false, statuses: [status],
    flags: { "shinobi-no-sho": { condicao: { id: status.slice(4) } } },
    ...extra }]))[0];
const prep = (a, opts = {}) =>
  a._prepararAtaque("cc", { danoBase: 5, label: "Soco", ...opts });

// --- (a) Camuflagem geral/cego no preparo (LB p.273, cego p.277) ---
{
  const a = atorBase();
  await aeStatus(a, "sns-cego");
  const p = prep(a);
  t("cego ataca sob camuflagem total (1 dado, falha <=4)",
    p.camuflagemLB?.dadosErro?.length === 1
    && p.camuflagemLB.dadosErro[0].falhaMax === 4
    && /cego|camuflagem total/i.test(p.notaFinal));
  const pLoc = prep(a, { camuflagemLB: { localizouAproximado: false } });
  t("cego sem localizar: veto (falha automatica, p.273)",
    pLoc.vetado === true && /localiz/i.test(pLoc.motivo ?? ""));
  const pSensor = prep(a, { camuflagemLB: { sensor: true } });
  t("Sensor ignora o erro (sem dado)",
    !pSensor.vetado && (pSensor.camuflagemLB?.dadosErro?.length ?? 0) === 0);
  const pAvisado = prep(a, { camuflagemLB:
    { localizouAproximado: false, avisadoPorSensor: true } });
  t("avisado por Sensor ataca sofrendo o erro",
    !pAvisado.vetado && pAvisado.camuflagemLB?.dadosErro?.length === 1);
}
{
  const a = atorBase();
  const p = prep(a, { camuflagemLB: { tipo: "parcial",
    origem: "ambiente", fontesAdicionais:
      [{ tipo: "total", origem: "escuridao" }] } });
  t("ambiente parcial + escuridao total acumulam 2 dados (<=2, <=4)",
    JSON.stringify(p.camuflagemLB?.dadosErro?.map((d) => d.falhaMax))
      === "[2,4]");
  const p2 = prep(a, { camuflagemLB: { tipo: "parcial",
    origem: "ambiente", fontesAdicionais:
      [{ tipo: "parcial", origem: "ambiente" }] } });
  t("ambiente + ambiente nao acumula (1 dado)",
    p2.camuflagemLB?.dadosErro?.length === 1);
  const pArea = prep(a, { camuflagemLB: { tipo: "total",
    localizouAproximado: true, ataqueEmArea: true,
    percentualAreaCamuflagem: 50 } });
  t("area >=50% da camuflagem total dispensa erro (localizado)",
    (pArea.camuflagemLB?.dadosErro?.length ?? 1) === 0);
  const pAreaSemLoc = prep(a, { camuflagemLB: { tipo: "total",
    localizouAproximado: false, ataqueEmArea: true,
    percentualAreaCamuflagem: 80 } });
  t("area dispensa erro mas exige localizacao aproximada",
    pAreaSemLoc.vetado === true);
  const pArea25 = prep(a, { camuflagemLB: { tipo: "parcial",
    ataqueEmArea: true, percentualAreaCamuflagem: 25 } });
  t("area >=25% dispensa erro da parcial",
    (pArea25.camuflagemLB?.dadosErro?.length ?? 1) === 0);
  const pForjado = prep(a, { camuflagemLB: { tipo: "inventada",
    percentualAreaCamuflagem: "50" } });
  t("declaracao forjada nao cunha camuflagem nem veta",
    !pForjado.vetado
    && (pForjado.camuflagemLB?.dadosErro?.length ?? 0) === 0);
  // Fluxo: declaracao viaja saneada nas flags do card.
  const flags = a._ataqueFlagsFluxo({ camuflagemLB: { tipo: "total",
    localizouAproximado: true },
    camuflagem: { falhaMax: 99, dadosErro: [{ falhaMax: 99 }] } });
  t("flags do fluxo carregam dados de erro saneados (99 fora)",
    flags.camuflagem?.dadosErro?.length === 1
    && flags.camuflagem.dadosErro[0].falhaMax === 4);
}
{
  // Erro depois do acerto; critico dispensa; multi-dado.
  const a = atorBase();
  dadosFila = [1, 8];
  const r = await a._rolarCamuflagem(
    { dadosErro: [{ falhaMax: 2, tipo: "parcial" },
      { falhaMax: 4, tipo: "total" }] }, true, false);
  t("dois dados de erro: falhar um erra o ataque", r.falhou === true);
  dadosFila = [3, 5];
  const r2 = await a._rolarCamuflagem(
    { dadosErro: [{ falhaMax: 2 }, { falhaMax: 4 }] }, true, false);
  t("passar nos dois dados mantem o acerto", r2.falhou === false);
  dadosFila = [1];
  const r3 = await a._rolarCamuflagem(
    { dadosErro: [{ falhaMax: 4 }] }, true, true);
  t("critico dispensa o erro (sem rolar)", r3.falhou === false
    && dadosFila.length === 1);
  const r4 = await a._rolarCamuflagem(
    { dadosErro: [{ falhaMax: 4 }] }, false, false);
  t("sem acerto nao rola erro (depois do acerto)",
    r4.falhou === false && dadosFila.length === 1);
}

// --- (b) Dureza objeto/barreira (LB pp.274-275) ---
{
  const a = atorBase();
  const antes = cards.length;
  const r = await a.resolverDurezaObjetoLB?.({ alvo: "objeto",
    exemploId: "portaMadeira", danoBase: 5, nomeObjeto: "Porta" });
  t("objeto da tabela (porta madeira dureza 5) quebra com base 5",
    r?.ok === true && r.plano?.quebra === true
    && r.plano?.difAcertar === 5 && cards.length > antes);
  const card = cards.at(-1)?.content ?? "";
  t("card de dureza nomeia quebra e nao tem linha Ator",
    /quebra/i.test(card) && !/Ator:/.test(card));
  const r2 = await a.resolverDurezaObjetoLB?.({ alvo: "objeto",
    estadoObjeto: "movimento", dureza: 5, danoBase: 4 });
  t("objeto em movimento Dif 9; danificado sem quebrar dureza -2",
    r2?.plano?.difAcertar === 9 && r2.plano.quebra === false
    && r2.plano.durezaApos === 3);
  const r3 = await a.resolverDurezaObjetoLB?.({ alvo: "barreira",
    dureza: 7, danoBase: 9, danoFixo: 0 });
  t("barreira dureza 7 x base 9: quebra e 2 passam",
    r3?.plano?.quebra === true && r3.plano.danoRestanteBase === 2);
  const r4 = await a.resolverDurezaObjetoLB?.({ alvo: "objeto",
    estadoObjeto: "carregado", dureza: 5, danoBase: 9 });
  t("objeto carregado e via Desarmar (sem Dif de objeto)",
    r4?.plano?.viaDesarmar === true && r4.plano.difAcertar === null);
  const r5 = await a.resolverDurezaObjetoLB?.({ alvo: "absorcao",
    absorcao: 10, danoBase: 3, grauDano: 2, danoFixo: 4 });
  t("absorcao: grau aplicado, total subtraido, zero destroi",
    r5?.plano?.danoTotal === 10 && r5.plano.destruido === true);
  const rForjado = await a.resolverDurezaObjetoLB?.(
    { alvo: "objeto", exemploId: "inventado", danoBase: 99 });
  t("exemplo inventado sem dureza declarada nao cunha",
    rForjado?.ok === false);
  // Preparo contra objeto declarado: Dif do plano no preparo.
  const p = prep(a, { objetoAlvo: { estadoObjeto: "imovel",
    exemploId: "cadeira" } });
  t("preparo contra objeto imovel carrega Dif 5 e dureza da tabela",
    p.difObjetoLB === 5 && p.durezaObjetoLB === 5);
  const pCarregado = prep(a, { objetoAlvo:
    { estadoObjeto: "carregado", dureza: 5 } });
  t("preparo contra objeto carregado veta p/ Desarmar",
    pCarregado.vetado === true
    && /desarmar/i.test(pCarregado.motivo ?? ""));
  t("fluxo barreira aliado consome plano (quebra/dureza apos)",
    doc.includes("planoDurezaObjetoLB")
    && doc.includes("_notaDurezaBarreiraLB"));
}

// --- (c) Mais grave substitui + teto -3 (LB p.276) ---
{
  const a = atorBase();
  await a.aplicarCondicao("assustado");
  await a.aplicarCondicao("amedrontado");
  t("amedrontado substitui assustado (so a mais grave)",
    a._condicaoAtiva("amedrontado") && !a._condicaoAtiva("assustado"));
  const volta = await a.aplicarCondicao("assustado");
  t("assustado sob amedrontado nao recria a menos grave",
    !a._condicaoAtiva("assustado") && !!volta);
  const b = atorBase();
  await b.aplicarCondicao("tonto");
  await b.aplicarCondicao("atordoado");
  t("atordoado substitui tonto",
    b._condicaoAtiva("atordoado") && !b._condicaoAtiva("tonto"));
  await b.aplicarCondicao("indefeso");
  t("indefeso substitui atordoado",
    b._condicaoAtiva("indefeso") && !b._condicaoAtiva("atordoado"));
  await b.aplicarCondicao("assustado");
  t("assustado sob indefeso (cadeia transitiva) nao aplica",
    !b._condicaoAtiva("assustado"));
  const c = atorBase();
  await c.aplicarCondicao("lento");
  await c.aplicarCondicao("fatigado");
  t("fatigado substitui lento (AE sai; lento derivado fica)",
    c._condicaoAtiva("fatigado") && c._condicaoAtiva("lento")
    && ![...c.effects.values()].some((e) =>
      [...(e.statuses ?? [])].includes("sns-lento")));
  const d = atorBase();
  await d.aplicarCondicao("impedido");
  await d.aplicarCondicao("indefeso");
  t("indefeso substitui impedido",
    d._condicaoAtiva("indefeso") && !d._condicaoAtiva("impedido"));
  const e = atorBase();
  await aeStatus(e, "sns-debilitado");
  await aeStatus(e, "sns-ofuscado");
  await aeStatus(e, "sns-amedrontado");
  await aeStatus(e, "sns-caido");
  const mod = e._modificadorAtaqueTesteCondicoes("ataque-cc");
  t("penalidades de precisao somam ate o teto -3",
    mod.valor >= -3 && /limitadas a −3|limitadas a -3/.test(mod.nota));
}

{
  // Token HUD: AE fora do aplicarCondicao entra na cadeia.
  const a = atorBase();
  await aeStatus(a, "sns-assustado");
  const aeNovo = await aeStatus(a, "sns-amedrontado");
  await a.sincronizarMaisGraveLB?.(aeNovo);
  t("Token HUD amedrontado remove assustado",
    a._condicaoAtiva("amedrontado") && !a._condicaoAtiva("assustado"));
  const aeMenor = await aeStatus(a, "sns-assustado");
  await a.sincronizarMaisGraveLB?.(aeMenor);
  t("Token HUD assustado sob amedrontado nao fica",
    !a._condicaoAtiva("assustado") && a._condicaoAtiva("amedrontado"));
  t("main liga mais-grave no hook de AE (executor unico)",
    main.includes("sincronizarMaisGraveLB"));
}

// --- (d) Tick Sufocamento Dif +1/turno (LB p.278) ---
{
  const a = atorBase();
  const efeito = await a.aplicarCondicao("sufocamento",
    { sufocamento: { dif: 10, danoFixo: 3 } });
  const flag = () => efeito.flags["shinobi-no-sho"].condicao.sufocamento;
  t("sufocamento novo guarda turnos 0", flag()?.turnosSufocando === 0);
  dadosFila = [16];
  const tick1 = await a._tickSufocamentoLB?.();
  t("1o turno testa na Dif guardada e incrementa turnos",
    tick1?.dif === 10 && flag()?.turnosSufocando === 1);
  dadosFila = [16];
  const tick2 = await a._tickSufocamentoLB?.();
  t("2o turno Dif +1 (11) e incrementa de novo",
    tick2?.dif === 11 && flag()?.turnosSufocando === 2);
  // Reaplicar sem dado novo preserva turnos; com Dif nova reseta.
  await a.aplicarCondicao("sufocamento");
  t("reaplicar sem dado novo preserva turnos guardados",
    flag()?.turnosSufocando === 2);
  await a.aplicarCondicao("sufocamento",
    { sufocamento: { dif: 12, danoFixo: 3 } });
  t("sufocamento novo (Dif nova) reseta turnos",
    flag()?.turnosSufocando === 0 && flag()?.dif === 12);
  t("tick do inicio do turno usa o helper (fonte unica)",
    doc.includes("_tickSufocamentoLB"));
}

// --- (e) Assustado debilitado contextual (LB p.276) ---
{
  const a = atorBase();
  await aeStatus(a, "sns-assustado");
  const sem = prep(a);
  const com = prep(a, { assustadoSemAfastar: true });
  const forjado = prep(a, { assustadoSemAfastar: "false" });
  t("assustado sem poder se afastar: -1 no ataque",
    com.precisao === sem.precisao - 1
    && /assustado/i.test(com.notaFinal));
  t("declaracao nao-verdadeira nao cunha -1",
    forjado.precisao === sem.precisao);
  const defesaSem = a._modificadorDefesaCondicoes(null, "esquiva",
    { habilidadeId: "cc" });
  const defesaCom = a._modificadorDefesaCondicoes(null, "esquiva",
    { habilidadeId: "cc", assustadoSemAfastar: true });
  t("assustado sem afastar: -1 tambem na defesa",
    (defesaCom.bonusPrecisao ?? defesaCom.valor ?? 0)
      === (defesaSem.bonusPrecisao ?? defesaSem.valor ?? 0) - 1);
  const flags = a._ataqueFlagsFluxo({ assustadoSemAfastar: true,
    defensorAssustadoSemAfastar: "sim" });
  t("fluxo carrega so declaracao verdadeira (atacante/defensor)",
    flags.assustadoSemAfastar === true
    && flags.defensorAssustadoSemAfastar !== true);
  dadosFila = [10, 10];
  const atrSem = await a.rollAtributo("vig", { dif: 5 });
  const atrCom = await a.rollAtributo("vig",
    { dif: 5, assustadoSemAfastar: true });
  const precisaoDe = (r) =>
    Number(String(r.roll?.formula ?? "").split("+").at(-1));
  t("teste de atributo declarado sofre o -1",
    precisaoDe(atrCom) === precisaoDe(atrSem) - 1);
}

// --- (f) Exausto chakra 0 => lento (LB pp.260,277-278) ---
{
  const a = atorBase();
  a.system.derivados.exaustoChakraZero = true;
  t("exausto de chakra 0 esta lento (derivado, sem AE)",
    a._condicaoAtiva("exausto") && a._condicaoAtiva("lento"));
  t("derivado do ator halva deslocamento com exausto chakra 0",
    /exaustoChakraZero[\s\S]{0,300}sns-exausto/.test(actorData)
    && actorData.includes("deslocamentoComCondicoes"));
  t("marionete/sem-chakra nao herda o lento derivado",
    actorData.includes("condicoesDeslocamento")
    && /semChakra[\s\S]{0,600}deslocamento/.test(actorData));
}

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
