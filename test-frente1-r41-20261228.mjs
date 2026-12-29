// Frente 1 R41 2026-12-28 — ganchos R40: rodada real do
// Transferir Chakra (Samehada H1 pp.90-92, 1x/rodada + 4x/dia),
// Investida/camuflagem parcial/fluxo de defesa das asas/cauda
// Ceu/Terra (H1 p.57; Investida LB pp.263-264; camuflagem
// LB p.273; Bloqueio LB pp.255-256), vizinhos gate/trava/
// rollback do pago real, sonda Lariat (H1 p.63).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
let falharCard = false;
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { if (falharCard) throw new Error("card falhou");
    const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { this.total = 10; this.dice = [{ total: 10 }];
    return this; }
  async toMessage(d) { cards.push({ ...d }); return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(String(m)),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
// Decisão 3: mestre online responde a Query da fila (mundo real
// tem o ator registrado; o stub registra ao pedir a trava).
gm.query = async (nome, dados) => {
  if (dados?.atorId && !game.actors.has(dados.atorId))
    game.actors.set(dados.atorId,
      { id: dados.atorId, uuid: dados.atorUuid, type: "shinobi" });
  const { filaMestreLocal } = await import("./module/fila-mestre.mjs");
  return filaMestreLocal().executar(dados, { user: game.user });
};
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
const { planoNintaijutsuH1 } = await import("./module/automacao.mjs");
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
  Object.assign(a, { id: `r41-${++seq}`,
    name: extra.nome ?? "Teste", type: "shinobi", items,
    effects: new Map(), flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: extra.forca ?? 6 },
        des: { valor: 6 }, agi: { valor: 6 }, per: { valor: 6 },
        int: { valor: 6 }, vig: { valor: 10 },
        esp: { valor: extra.esp ?? 12 } },
      habilidades: { cc: { base: 3, outro: 0, valor: 10 },
        cd: { base: 3, outro: 0, valor: 5 },
        esq: { base: 3, outro: 0, valor: 5 },
        lm: { base: 3, outro: 0, valor: 4 } },
      pericias: { arte: { valor: 0 }, fuuinjutsu: { valor: 0 },
        ocultismo: { valor: 0 }, mecanismos: { valor: 0 },
        concentracao: { valor: 0 }, rastrear: { valor: 0 } },
      recursos: { chakra: { value: extra.chakra ?? 50, max: 80 },
        vitalidade: { value: 50, max: 80 } },
      recursosEspeciais: { pk: { value: 30, max: 36 } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  game.actors.set(a.id, a);
  return a;
};
const talento = (id, extra = {}) => ({ id: `t${++seq}`, type: "talento",
  name: id, system: { aptidaoId: id, talentoId: id, ...extra } });
// R42: tecnica de arma especial exige Usar Arma especifica (H1 p.82).
const usarArmaSamehada = () => talento("usarArma",
  { escolha: { valor: "samehada" } });
const chakra = (a) => a.system.recursos.chakra.value;
const ultimoCard = () => cards.at(-1)?.content ?? "";
const samehada = (estado) => {
  const i = { id: `i${++seq}`, type: "equipamento", name: "Samehada",
    flags: { "shinobi-no-sho": { armaEspecial: estado } },
    system: { equipada: true, equipamentoId: "samehada",
      quantidade: 1 } };
  i.setFlag = async (ns, n, v) => { i.flags[ns] ??= {};
    i.flags[ns][n] = v; };
  i.getFlag = (ns, n) => i.flags?.[ns]?.[n];
  return i;
};

// 1. Transferir Chakra: rodada real do combate manda (H1
// pp.90-92); opts.rodada forjado nao cunha; outro combate na
// mesma rodada nao bloqueia; sem combate o teto e 4x/dia.
{
  const item = samehada({ chakraArmazenado: 40 });
  const a = ator([item, usarArmaSamehada()]);
  game.combat = { id: "combateA", round: 3, turn: 0 };
  const r1 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("transferir rodada 3 restaura 5 e grava a rodada",
    r1?.ok === true && chakra(a) === 55
    && item.getFlag("shinobi-no-sho", "armaEspecial")
      .ultimaTransferenciaRodada === 3);
  const r2 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5, rodada: 99,
      combatId: "forjado" });
  t("segunda na rodada 3 recusa (opts.rodada forjado ignorado)",
    r2?.ok === false && /1×\/rodada/.test(r2.motivo ?? "")
    && chakra(a) === 55);
  game.combat = { id: "combateA", round: 4, turn: 0 };
  const r3 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("rodada 4 transfere de novo", r3?.ok === true && chakra(a) === 60);
  game.combat = { id: "combateB", round: 4, turn: 0 };
  const r4 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("outro combate na rodada 4 nao herda o bloqueio",
    r4?.ok === true && chakra(a) === 65);
  game.combat = { id: "combateB", round: 5, turn: 0 };
  const r5 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("quarta transferencia do dia ainda vale", r5?.ok === true
    && chakra(a) === 70);
  game.combat = { id: "combateB", round: 6, turn: 0 };
  const r6 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("4x/dia continua valendo entre combates",
    r6?.ok === false && /4×\/dia/.test(r6.motivo ?? "")
    && chakra(a) === 70);
  game.combat = null;
}

// 2. Card que falha apos restaurar nao cunha: uso consumido,
// retry na rodada recusa, chakra restaurado uma vez so.
{
  const item = samehada({ chakraArmazenado: 20 });
  const a = ator([item, usarArmaSamehada()]);
  game.combat = { id: "combateC", round: 2, turn: 0 };
  falharCard = true;
  let r1 = null, lancou = false;
  try { r1 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 }); }
  catch { lancou = true; }
  falharCard = false;
  t("card falhando nao derruba nem devolve o uso",
    !lancou && r1?.ok === true && chakra(a) === 55
    && item.getFlag("shinobi-no-sho", "armaEspecial")
      .transferenciasHoje === 1);
  const r2 = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("retry na mesma rodada recusa sem restaurar de novo",
    r2?.ok === false && chakra(a) === 55);
  game.combat = null;
}

// 3. Asas/cauda: Investida, camuflagem parcial declarada e
// fluxo de defesa entram no executor (H1 p.57).
const mkJuu = async (selo, extra = {}) => {
  const a = ator([talento("juuinkaIchi"), talento("juuinkaNi")],
    extra);
  await a.definirJuuinkaSelo(selo);
  a.flags["shinobi-no-sho"].modos = { juuinka: { estagio: 2 } };
  return a;
};
{
  const ceu = await mkJuu("ceu", { forca: 6 });
  const defensor = ator([], { nome: "Alvo" });
  const antes = cards.length;
  const rFluxo = await ceu.rollAtaqueArmaNaturalJuuinka(
    { defensor });
  t("com defensor valido abre fluxo de defesa (prompt, sem rolar)",
    rFluxo?.ok === true && rFluxo.fluxo === true
    && cards.length > antes && /Alvo/.test(ultimoCard()));
  const rInv = await ceu.rollAtaqueArmaNaturalJuuinka(
    { investida: true, defensor });
  t("Investida com asas entra no fluxo com a nota da manobra",
    rInv?.ok === true && rInv.fluxo === true
    && /Investida/.test(ultimoCard()));
  const rCam = await ceu.rollAtaqueArmaNaturalJuuinka(
    { camuflagemLB: { tipo: "parcial", origem: "ambiente" } });
  t("camuflagem parcial declarada entra no ataque direto",
    rCam?.ok === true && /[Cc]amuflagem/.test(ultimoCard()));
  const terra = await mkJuu("terra", { forca: 12 });
  const rCauda = await terra.rollAtaqueArmaNaturalJuuinka(
    { investida: true });
  t("Investida com cauda rola direto com a nota da manobra",
    rCauda?.ok === true && /Investida/.test(ultimoCard()));
}

// 4. Bloqueio: asas mediana sofre -1 contra pesada; cauda
// pesada impoe -1 a arma leve/mediana; Lamina Oculta equipada
// nao apaga as asas (LB pp.255-256; GAS p.64; H1 p.57).
{
  const ceu = await mkJuu("ceu", { forca: 6 });
  const vPesada = ceu.validarDefesa(ator([], {}), "bloqueio",
    { habilidadeId: "cc", categoria: "Pesada" });
  t("asas bloqueando pesada: -1 de precisao",
    vPesada.valida === true && (vPesada.bonusPrecisao ?? 0) === -1);
  const terra = await mkJuu("terra", { forca: 12 });
  const defensorArma = ator([{ id: `i${++seq}`,
    type: "equipamento", name: "Espada Curta",
    system: { equipada: true, armaId: "espadaCurta", quantidade: 1,
      categoria: "Leve" } }], {});
  const vCauda = defensorArma.validarDefesa(terra, "bloqueio",
    { habilidadeId: "cc", categoria: "natural" });
  t("cauda pesada contra arma leve: -1 no Bloqueio",
    vCauda.valida === true && (vCauda.bonusPrecisao ?? 0) === -1);
  const ceuLamina = await mkJuu("ceu", { forca: 6 });
  ceuLamina.items.push({ id: `i${++seq}`, type: "equipamento",
    name: "Lâmina Oculta",
    system: { equipada: true, armaId: "laminaOculta",
      quantidade: 1, categoria: "Leve" } });
  const vLamina = ceuLamina.validarDefesa(ator([], {}), "bloqueio",
    { habilidadeId: "cc", categoria: "Mediana" });
  t("Lamina Oculta equipada nao apaga o Bloqueio com asas",
    vLamina.valida === true && /asas/i.test(vLamina.notaCondicao ?? ""));
}

// 5. Sonda Lariat: plano ainda nao expoe passo/teto como
// campos (gancho F2 registrado; sonda da ficha continua).
{
  const lariat = planoNintaijutsuH1({ nivel: 8,
    distanciaAntesMetros: 15 }).efeitos.lariat;
  t("lariat expoe bonus resultante mas nao passo/teto",
    lariat.bonusEvolucaoNv8 === 3
    && !("passoMetros" in lariat) && !("tetoBonus" in lariat)
    && !("passo" in lariat) && !("teto" in lariat));
}

// 6. Fonte: rodada vem do combate, nao de opts; gate antes da
// trava no executor de arma especial.
{
  const fonte = ler("./module/documents.mjs");
  const i = fonte.indexOf("async usarTecnicaArmaEspecial(");
  const corpo = fonte.slice(i, i + 900);
  t("gate dono/mestre antes da trava (arma especial)",
    corpo.indexOf("_motivoGateUso") >= 0
    && corpo.indexOf("_motivoGateUso")
      < corpo.indexOf("_comTravaAtor"));
  t("executor nao le opts.rodada/opts.combatId",
    !/opts\.rodada|opts\.combatId/.test(
      fonte.slice(fonte.indexOf("_usarTecnicaArmaEspecialInterno"),
        fonte.indexOf("_usarTecnicaArmaEspecialInterno") + 5000)));
}

console.log(`frente1-r41: ${ok}/${total}`);
if (ok !== total) process.exit(1);
