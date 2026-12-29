// Frente 1 R18 2026-12-28 — ganchos R17 executor + vizinhos.
// Livro conferido no PDF (LB, offset 0):
// 1. Golem Mokuton p.177: movimento + metade do custo do efeito
//    cura até metade da Vit total do golem.
// 2. Elemento Natural: Katon pp.180-181: Sopro Destrutivo 4 sem
//    poder Katon, dano Esp+2, custo 1/2 Esp p/ cima, pré-req Esp 1;
//    com Katon, regras comuns (executor recusa, não cunha).
// 3. Amaterasu p.187-188 concentração 2 visão 1º turno +1/turno;
//    Susanoo p.192 visão 2 +1/turno adicional, absorção 2xEsp
//    incompleto/3xEsp completo, restaurar total se <=10 (movimento),
//    evoluir/regressar +-Esp; Tsukuyomi p.191 Mensageiro 1 visão
//    sem penalidades (custo chakra 10 do cabeçalho).
// 4. Resistência Sharingan p.191: Sandan Dif-2 e sucesso sem
//    penalidade; Mangekyou -2 adicional. Descanso p.184: 24h sem
//    usar regenera até 5 mantendo ofuscado -3.
// 5. Vizinhos: área Katon/Fuuton só reduz Névoa/Nuvem (LB
//    pp.97,111,274), não o pool do Susanoo; Kamui/Kagutsuchi sem
//    posse não debitam.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { cards.push(d); return d; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
globalThis.game = { user: { isGM: true, id: "gm" },
  i18n: { localize: (s) => s }, messages: [],
  actors: new Map(), scenes: new Map(),
  settings: { get: () => false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: {} };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
function atorStub({ items = [], flags = {}, system = {},
  effects = [] } = {}) {
  const a = Object.create(ShinobiActor.prototype);
  a.id = `a${++seq}`; a.uuid = `Actor.${a.id}`; a.name = "Teste";
  a.type = "personagem"; a.items = items;
  a.flags = { "shinobi-no-sho": { ...flags } };
  a.effects = new Map(effects.map((e) => [e.id, e]));
  a.system = { atributos: { esp: { valor: 10 }, int: { valor: 10 } },
    recursos: { chakra: { value: 50, max: 50 },
      vitalidade: { value: 51, max: 51 } },
    recursosEspeciais: { visao: { value: 10, max: 10 } },
    claHijutsu: {}, ...system };
  a.derivados = { pontosVisao: { atual: 10, ofuscado: 0,
    eterno: false } };
  a.update = async (u) => { for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
  a.deleteEmbeddedDocuments = async (_t, ids) => {
    for (const id of ids) a.effects.delete(id); };
  return a;
}
const talento = (aptidaoId, extra = {}) => ({ id: `i-${aptidaoId}`,
  type: "talento", name: aptidaoId,
  system: { aptidaoId, nivel: 1, ...extra } });
const container = (claId, efeitosEscolhidos, nivel = 8) =>
  ({ id: `c-${claId}-${++seq}`, type: "hijutsu", name: claId,
    system: { claId, nivel, efeitosEscolhidos,
      escolhaDefinida: true } });
const poderComum = (poderId, nivelComprado) =>
  ({ id: `p-${poderId}`, type: "jutsu", name: poderId,
    system: { poderId, efeitoId: "", nivelComprado } });

// 1. Golem: Mokuton 8, custo metade de 8 = 4, cura até metade
// da Vit total (40/2=20), faltando 30 cura 20.
const senju = atorStub({ items: [container("senju", ["mokuton"], 8)] });
const golem = atorStub({ system: { recursos: {
  chakra: { value: 0, max: 0 },
  vitalidade: { value: 10, max: 40 } } } });
const rGolem = await senju.curarGolemMokuton?.(golem);
t("golem curado até metade da Vit total (p.177)",
  rGolem?.ok === true && rGolem.cura === 20
  && golem.system.recursos.vitalidade.value === 30);
t("golem: metade do custo debitada (8/2=4)",
  senju.system.recursos.chakra.value === 46);
const semMokuton = atorStub();
const rSem = await semMokuton.curarGolemMokuton?.(golem);
t("sem Mokuton recusa sem debitar",
  rSem?.ok === false
  && semMokuton.system.recursos.chakra.value === 50
  && golem.system.recursos.vitalidade.value === 30);
const golemCheio = atorStub({ system: { recursos: {
  chakra: { value: 0, max: 0 },
  vitalidade: { value: 40, max: 40 } } } });
const rCheio = await senju.curarGolemMokuton?.(golemCheio);
t("golem cheio recusa sem debitar",
  rCheio?.ok === false && senju.system.recursos.chakra.value === 46);

// 2. Sopro sem Katon: Esp 10 -> dano 12, custo 5.
const uchiha = atorStub({ items: [talento("elementoNaturalKaton")] });
const rSopro = await uchiha.usarSoproElementoNaturalKaton?.();
t("Sopro 4 sem Katon: dano Esp+2=12, custo 5 (pp.180-181)",
  rSopro?.ok === true && rSopro.danoBase === 12
  && rSopro.custo === 5 && rSopro.nivel === 4
  && uchiha.system.recursos.chakra.value === 45);
const uchihaKaton = atorStub({ items: [
  talento("elementoNaturalKaton"), poderComum("katon", 6)] });
const rSoproKaton = await uchihaKaton.usarSoproElementoNaturalKaton?.();
t("com poder Katon recusa (regras comuns, não cunha)",
  rSoproKaton?.ok === false
  && uchihaKaton.system.recursos.chakra.value === 50);
const semNatural = atorStub();
t("sem Elemento Natural recusa sem debitar",
  (await semNatural.usarSoproElementoNaturalKaton?.())?.ok === false
  && semNatural.system.recursos.chakra.value === 50);

// 3a. Manutenção +1 visão/turno Amaterasu/Susanoo.
const mang = atorStub({ items: [container("uchiha",
  ["amaterasu", "susanoo", "tsukuyomi"], 10)] });
const rManut = await mang.manterTecnicaMangekyou?.("amaterasu");
t("manutenção Amaterasu debita 1 visão (p.188)",
  rManut?.ok === true && rManut.custoVisao === 1
  && mang.system.recursosEspeciais.visao.value === 9);
const rManut2 = await mang.manterTecnicaMangekyou?.("susanoo");
t("manutenção Susanoo debita 1 visão (p.192)",
  rManut2?.ok === true
  && mang.system.recursosEspeciais.visao.value === 8);
t("manutenção de técnica sem posse recusa",
  (await atorStub().manterTecnicaMangekyou?.("susanoo"))?.ok === false);
t("manutenção fora da lista recusa sem debitar",
  (await mang.manterTecnicaMangekyou?.("kamui"))?.ok === false
  && mang.system.recursosEspeciais.visao.value === 8);

// 3b. Mensageiro: 10 chakra + 1 visão, sem penalidade.
const rMsg = await mang.usarTsukuyomiMensageiro?.();
t("Mensageiro debita 10 chakra + 1 visão (p.191)",
  rMsg?.ok === true && mang.system.recursos.chakra.value === 40
  && mang.system.recursosEspeciais.visao.value === 7);
t("Mensageiro sem posse recusa sem debitar", await (async () => {
  const a = atorStub();
  const r = await a.usarTsukuyomiMensageiro?.();
  return r?.ok === false && a.system.recursos.chakra.value === 50;
})());

// 3c. Susanoo absorção: pool no AE buffLB.
function aeSusanoo(pool, forma = "incompleto") {
  const e = { id: "ae-susanoo", disabled: false,
    flags: { "shinobi-no-sho": { buffLB: { ativa: true,
      efeitoId: "susanoo", origemId: "uchiha",
      durezaImaginaria: pool, absorcaoIncompleto: 20,
      absorcaoCompleto: 30, formaSusanoo: forma } } } };
  e.update = async (u) => { for (const [k, v] of Object.entries(u)) {
    let o = e; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
  return e;
}
const sus = atorStub({ items: [container("uchiha", ["susanoo"], 10)],
  effects: [aeSusanoo(8)] });
const rRest = await sus.ajustarAbsorcaoSusanoo?.("restaurar");
t("restaurar com pool<=10 volta ao total da forma (20, p.192)",
  rRest?.ok === true && rRest.pool === 20
  && sus.effects.get("ae-susanoo")
    .flags["shinobi-no-sho"].buffLB.durezaImaginaria === 20);
const rRest2 = await sus.ajustarAbsorcaoSusanoo?.("restaurar");
t("restaurar com pool>10 recusa (p.192)", rRest2?.ok === false);
const rEvo = await sus.ajustarAbsorcaoSusanoo?.("evoluir");
t("evoluir soma Esp e vira completo (20+10=30)",
  rEvo?.ok === true && rEvo.pool === 30 && rEvo.forma === "completo");
const rReg = await sus.ajustarAbsorcaoSusanoo?.("regredir");
t("regredir subtrai Esp e volta incompleto (30-10=20)",
  rReg?.ok === true && rReg.pool === 20 && rReg.forma === "incompleto");
t("sem AE do Susanoo recusa honesta",
  (await atorStub({ items: [container("uchiha", ["susanoo"], 10)] })
    .ajustarAbsorcaoSusanoo?.("restaurar"))?.ok === false);

// 4a. Resistência Sharingan no alvo (Tsukuyomi).
const planoTsuk = { efeitoId: "tsukuyomi", origemId: "uchiha",
  nivelUsado: 10, completa: true,
  resistencia: { atributo: "int", dif: 21, rotulo: "Inteligência" },
  condicoes: [{ id: "exausto" }], condicoesSucesso: [{ id: "fatigado" }],
  permanenteIntDelta: -4, danoFixo: 0, danoBase: 0, drenoChakra: 0,
  tick: null, curaVitalidade: 0, gatilhos: [],
  nota: "Tsukuyomi", fonte: "LB p. 191" };
async function alvoTsuk(items, sucesso) {
  const alvo = atorStub({ items });
  alvo.rollAtributo = async (_a, { dif }) => ({ sucesso, dif });
  alvo.aplicarCondicao = async () => true;
  alvo.createEmbeddedDocuments = async () => [{}];
  const origem = atorStub();
  const res = await ShinobiActor._aplicarConsequenciaRestrita(
    origem, planoTsuk, [alvo]);
  return res?.[0] ?? {};
}
const rSandan = await alvoTsuk([talento("sandanSharingan")], true);
t("Sandan: Dif-2 e sucesso sem penalidade (p.191)",
  rSandan.dif === 19 && !(rSandan.aplicadas?.length)
  && !rSandan.permanenteInt);
const rMang = await alvoTsuk([talento("mangekyouSharingan")], false);
t("Mangekyou: Dif-4; falha sofre normalmente",
  rMang.dif === 17 && rMang.aplicadas?.includes("exausto")
  && rMang.permanenteInt === -4);
const rComum = await alvoTsuk([], true);
t("sem Sharingan: Dif cheia, sucesso com fatigado/-4",
  rComum.dif === 21 && rComum.aplicadas?.includes("fatigado")
  && rComum.permanenteInt === -4);

// 4b. Descanso do Sharingan: até 5, ofuscado -3 mantido.
const cansado = atorStub({ flags: { visaoZerou: true },
  system: { recursosEspeciais: { visao: { value: 0, max: 10 } } } });
const rDesc = await cansado.descansoSharingan?.();
t("descanso regenera visão até 5 (p.184)",
  rDesc?.ok === true
  && cansado.system.recursosEspeciais.visao.value === 5);
cansado.derivados = { pontosVisao: { atual: 5, ofuscado: 1,
  eterno: false } };
const mod = cansado._modificadorAtaqueTesteCondicoes("ataque");
t("ofuscado -3 mantido pós-descanso (piso, fora do teto)",
  mod.foraDoLimite === -3);
t("descanso sem ter zerado recusa",
  (await atorStub().descansoSharingan?.())?.ok === false);
t("segundo descanso não regenera de novo",
  (await cansado.descansoSharingan?.())?.ok === false
  && cansado.system.recursosEspeciais.visao.value === 5);

// 5. Vizinhos.
const comSusanoo = atorStub({ effects: [aeSusanoo(20)] });
const redSus = await comSusanoo._reduzirDurezaImaginaria(30);
t("área Katon/Fuuton não dissipa pool do Susanoo",
  redSus === null && comSusanoo.effects.has("ae-susanoo"));
const aeNevoa = { id: "ae-nevoa", disabled: false,
  flags: { "shinobi-no-sho": { buffLB: { ativa: true,
    efeitoId: "nevoa", durezaImaginaria: 5 } } },
  update: async () => {} };
const comNevoa = atorStub({ effects: [aeNevoa] });
const redNev = await comNevoa._reduzirDurezaImaginaria(30);
t("Névoa continua dissipando (LB p.97)",
  redNev?.dissipou === true && !comNevoa.effects.has("ae-nevoa"));
const semKamui = atorStub();
const rKamui = await semKamui.usarKamui?.("teletransporte");
t("Kamui sem posse recusa sem debitar",
  (rKamui === null || rKamui?.ok === false)
  && semKamui.system.recursos.chakra.value === 50
  && semKamui.system.recursosEspeciais.visao.value === 10);
const semKag = atorStub();
const rKag = await semKag.usarKagutsuchi?.("extinguir");
t("Kagutsuchi sem posse recusa sem debitar",
  (rKag === null || rKag?.ok === false)
  && semKag.system.recursos.chakra.value === 50
  && semKag.system.recursosEspeciais.visao.value === 10);

// Fonte: gate+trava nos executores novos.
for (const nome of ["curarGolemMokuton",
  "usarSoproElementoNaturalKaton", "manterTecnicaMangekyou",
  "usarTsukuyomiMensageiro", "ajustarAbsorcaoSusanoo",
  "descansoSharingan"])
  t(`${nome} com trava anti-duplo-clique`,
    doc.includes(`_comTravaAtor("r18-${nome}"`)
    || doc.includes(`_comTravaAtor("${nome}"`));

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
