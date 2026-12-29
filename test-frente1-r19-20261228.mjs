// Frente 1 R19 2026-12-28 — ganchos R18 (código):
// 1. Piso de ofuscado pós-descanso (LB p.184: regenera até 5
//    mantendo ofuscado -3) no planoGastoVisao/display: antes o
//    plano derivava só do limiar (5 restantes -> ofuscado 1).
// 2. Arma Elétrica (LB pp.109-110: Energizar 3 / Projéteis 1 /
//    Lâmina 4) e Bakudan (LB p.116: 1/tarja criação, metade do
//    nível do poder na ativação) por opts.subId: antes item.usar
//    chamava custoChakraEfeito sem subId -> null -> custo 0
//    (uso de graça) e nenhuma superfície passava subId.
// 3. UI HUD Poder p/ os 6 executores da R18 (curar golem
//    p.177, Sopro sem Katon pp.180-181, manutenção +1 visão
//    pp.188/192, Mensageiro p.191, absorção Susanoo p.192,
//    descanso p.184): antes nenhum tinha botão.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => d };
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
const { planoGastoVisao, custoChakraEfeito, efeitoComumPorId } =
  await import("./module/config.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const tplHud = ler("./templates/hud/poderes.hbs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const dataActor = ler("./module/data/actor.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (s, a, b) => { const i = s.indexOf(a);
  return i < 0 ? "" : s.slice(i, s.indexOf(b, i) > i
    ? s.indexOf(b, i) : i + 4000); };

// 1. Piso de ofuscado no plano (p.184).
t("piso 3 com 5 restantes mantém ofuscado 3 (p.184)",
  planoGastoVisao({ atual: 5, custo: 0, pisoOfuscado: 3 }).ofuscado === 3);
t("piso 3 gastando 1 (restam 4) mantém ofuscado 3",
  planoGastoVisao({ atual: 5, custo: 1, pisoOfuscado: 3 }).ofuscado === 3);
t("sem piso, 5 restantes = ofuscado 1 (limiar, p.183)",
  planoGastoVisao({ atual: 5, custo: 0 }).ofuscado === 1);
t("Eterno cura o piso (p.184)",
  planoGastoVisao({ atual: 5, custo: 1, eterno: true,
    pisoOfuscado: 3 }).ofuscado === 0);
t("piso forjado é clampado a 3",
  planoGastoVisao({ atual: 10, custo: 0, pisoOfuscado: 99 }).ofuscado === 3);
t("piso inválido não cunha penalidade",
  planoGastoVisao({ atual: 10, custo: 0, pisoOfuscado: "x" }).ofuscado === 0);
// Comportamental: gastarPontosVisao consome a flag do descanso.
{
  const a = Object.create(ShinobiActor.prototype);
  a.id = "r19"; a.name = "Teste"; a.type = "personagem";
  a.items = []; a.effects = new Map();
  a.flags = { "shinobi-no-sho": { ofuscadoPermanenteVisao: 3 } };
  a.system = { recursosEspeciais: { visao: { value: 5, max: 10 } },
    recursos: { chakra: { value: 50, max: 50 } } };
  a.update = async (u) => { for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
  const plano = await a.gastarPontosVisao(1);
  t("gastarPontosVisao debita e reporta ofuscado 3 do piso",
    plano.ok && plano.restante === 4 && plano.ofuscado === 3);
}
t("display derivado (data/actor) passa o piso ao plano",
  trecho(dataActor, "pontosVisao:", "deslocamento,")
    .includes("pisoOfuscado"));

// 2. SubId Arma Elétrica / Bakudan.
const arma = efeitoComumPorId("armaEletrica");
const baku = efeitoComumPorId("bakudan");
t("Arma Elétrica subações 3/1/4 (pp.109-110)",
  custoChakraEfeito(arma, 4, { subId: "energizar" }) === 3
  && custoChakraEfeito(arma, 4, { subId: "criarProjeteis" }) === 1
  && custoChakraEfeito(arma, 4, { subId: "criarLamina" }) === 4);
t("Bakudan criação 1/tarja e ativação metade do poder (p.116)",
  custoChakraEfeito(baku, 4, { subId: "criacao", tarjas: 3 }) === 3
  && custoChakraEfeito(baku, 4, { subId: "ativacao", comprado: 7 }) === 4);
const usoItem = trecho(doc, "let custo = Number(sys.custoChakra)",
  "if (canhaoSemCusto) custo = 0");
t("item.usar passa opts.subId ao custo (não usa de graça)",
  usoItem.includes("subId") && usoItem.includes("custoChakraEfeito"));
t("item.usar recusa Arma/Bakudan sem subId nomeando subações",
  usoItem.includes("armaEletrica") && usoItem.includes("bakudan")
  && /return false/.test(usoItem));
t("preview do diálogo recebe subId",
  trecho(doc, "const pv = previewUsoPoderComum(efeito,",
    "const ex = pv.execucao").includes("subId"));
t("HUD monta subAcoesComum p/ Arma/Bakudan",
  hud.includes("subAcoesComum") && hud.includes("armaEletrica")
  && hud.includes("bakudan"));
t("HUD template renderiza sub-botões com data-sub-id",
  tplHud.includes("subAcoesComum") && tplHud.includes("data-sub-id"));
t("HUD handler usarJutsu passa subId ao item",
  trecho(hud, "static async #onUsarJutsu", "#onUsarAptidaoCombate")
    .includes("subId: target.dataset.subId"));
t("ficha monta subações comuns e template renderiza",
  ficha.includes("subAcoesComumFicha")
  && tplFicha.includes("subAcoesComumFicha"));
t("ficha handler usarItem passa subId",
  trecho(ficha, "static async #onUsarItem", "#onUsarEfeitoClaHijutsu")
    .includes("subId: target.dataset.subId"));

// 3. UI dos 6 executores R18 no HUD Poder.
t("HUD contexto monta acoesEspeciaisR19 por posse",
  hud.includes("acoesEspeciaisR19"));
for (const id of ["curarGolemMokuton", "usarSoproElementoNaturalKaton",
  "manterTecnicaMangekyou", "usarTsukuyomiMensageiro",
  "ajustarAbsorcaoSusanoo", "descansoSharingan"])
  t(`HUD dispatch chama ${id}`, hud.includes(`actor.${id}(`)
    || hud.includes(`actor?.${id}(`));
t("HUD template renderiza botões executorR19 com aria-label",
  tplHud.includes("acoesEspeciaisR19")
  && tplHud.includes('data-action="executorR19"')
  && tplHud.includes("aria-label"));
t("handler executorR19 registrado nas actions",
  /executorR19:\s*CombatHud\.#onExecutorR19/.test(hud));
// i18n das chaves novas nos dois idiomas.
const pt = JSON.parse(ler("./lang/pt-BR.json"));
const en = JSON.parse(ler("./lang/en.json"));
const chaves = (o, pre = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" ? chaves(v, `${pre}${k}.`) : [`${pre}${k}`]);
const chPt = new Set(chaves(pt)), chEn = new Set(chaves(en));
t("i18n pt=en (diff 0)",
  [...chPt].every((k) => chEn.has(k))
  && [...chEn].every((k) => chPt.has(k)));
for (const k of ["SHINOBI.Loc.AcoesEspeciaisR19",
  "SHINOBI.Loc.CurarGolemMokuton", "SHINOBI.Loc.SoproSemKaton",
  "SHINOBI.Loc.ManutencaoVisao", "SHINOBI.Loc.TsukuyomiMensageiro",
  "SHINOBI.Loc.AbsorcaoSusanoo", "SHINOBI.Loc.DescansoSharingan"])
  t(`i18n ${k} nos dois idiomas`, chPt.has(k) && chEn.has(k));

console.log(`frente1-r19: ${ok}/${total}`);
if (ok !== total) process.exit(1);
