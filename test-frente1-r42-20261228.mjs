// Frente 1 R42 2026-12-28 — ganchos R41: planos Shimura/
// Akumu/Zekka-Jigo-Ura/Izanagi-Izanami/Regeneracao/Kujaku no
// executor + regrasGerais Armas Especiais (H1 pp.82-83:
// proficiencia -3 so basico/bloqueio, dureza infinita nao
// ignoravel, Energizar so onde consta) + vizinhos gate/trava.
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
  Object.assign(a, { id: `r42-${++seq}`,
    name: extra.nome ?? "Teste", type: extra.type ?? "shinobi",
    items, effects: new Map(), flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: extra.nivel ?? 10, derivados: {},
      claHijutsu: { legado: false },
      kuchiyose: extra.kuchiyose ?? {},
      atributos: { for: { valor: 12 }, des: { valor: 12 },
        agi: { valor: 6 }, per: { valor: 6 },
        int: { valor: extra.int ?? 6 }, vig: { valor: extra.vig ?? 10 },
        esp: { valor: extra.esp ?? 12 } },
      habilidades: { cc: { base: 3, outro: 0, valor: 10 },
        cd: { base: 3, outro: 0, valor: 5 },
        esq: { base: 3, outro: 0, valor: 5 },
        lm: { base: 3, outro: 0, valor: 4 } },
      pericias: { arte: { valor: 0 },
        fuuinjutsu: { valor: extra.fuuin ?? 0 },
        ocultismo: { valor: extra.ocult ?? 0 },
        medicina: { valor: 6 }, mecanismos: { valor: 0 },
        concentracao: { valor: 0 }, rastrear: { valor: 0 },
        veneficio: { valor: 0 } },
      recursos: { chakra: { value: extra.chakra ?? 50, max: 80 },
        vitalidade: { value: extra.vit ?? 50, max: 80 } },
      recursosEspeciais: { pk: { value: 30, max: 36 },
        kujaku: { value: 10, max: 10 } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  game.actors.set(a.id, a);
  return a;
};
const talento = (id, extra = {}) => ({ id: `t${++seq}`,
  type: "talento", name: extra.nome ?? id,
  system: { aptidaoId: id, talentoId: id, ...(extra.system ?? {}) } });
const usarArma = (valor) => talento("usarArma",
  { system: { escolha: { valor } } });
const especial = (armaId, estado = {}) => {
  const i = { id: `i${++seq}`, type: "equipamento", name: armaId,
    flags: { "shinobi-no-sho": { armaEspecial: estado } },
    system: { equipada: true, equipamentoId: armaId,
      quantidade: 1 } };
  i.setFlag = async (ns, n, v) => { i.flags[ns] ??= {};
    i.flags[ns][n] = v; };
  i.getFlag = (ns, n) => i.flags?.[ns]?.[n];
  return i;
};
const containerCla = (claId, nivel, efeitosEscolhidos = []) =>
  ({ id: `c${++seq}`, type: "hijutsu", name: claId,
    system: { claId, nivel, efeitosEscolhidos,
      escolhaDefinida: true } });
const chakra = (a) => a.system.recursos.chakra.value;
const vit = (a) => a.system.recursos.vitalidade.value;
const uso = { semDialogoUso: true };

// 1. Armas Especiais H1 p.82: sem Usar Arma especifica, tecnica
// impossivel (so basico/bloqueio -3); com a escolha gravada, usa.
{
  game.combat = null;
  const item = especial("samehada", { chakraArmazenado: 40 });
  const a = ator([item]);
  const r = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("tecnica sem proficiencia recusa sem restaurar/estado",
    r?.ok === false && /Usar Arma/.test(r.motivo ?? "")
    && chakra(a) === 50
    && item.getFlag("shinobi-no-sho", "armaEspecial")
      .chakraArmazenado === 40);
  const item2 = especial("samehada", { chakraArmazenado: 40 });
  const b = ator([item2, usarArma("samehada")]);
  const rb = await b.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5 });
  t("tecnica com Usar Arma: Samehada usa",
    rb?.ok === true && chakra(b) === 55);
  // Forjado: opts afirmando proficiencia nao cunha.
  const rf = await a.usarTecnicaArmaEspecial("samehada",
    "transferirChakra", { quantidade: 5, proficiencia: true,
      usarArma: "samehada" });
  t("opts forjadas nao cunham proficiencia", rf?.ok === false
    && chakra(a) === 50);
}
// 2. Ataque basico com especial sem proficiencia: -3 e sem
// tecnica passiva (Decapitar); com proficiencia, sem -3 e com.
{
  const sem = ator([especial("kubikiribocho")]);
  const com = ator([especial("kubikiribocho"),
    usarArma("kubikiribocho")]);
  const opts = { difAlvo: 9, danoBase: 10, categoria: "Pesada",
    armaNome: "Kubikiribōchō" };
  const ps = sem._prepararAtaque("cc", opts);
  const pc = com._prepararAtaque("cc", opts);
  t("basico sem proficiencia: -3 de precisao (H1 p.82)",
    pc.precisao - ps.precisao === 3
    && /Usar Arma/.test(ps.notaFinal ?? ""));
  t("sem proficiencia Decapitar nao entra; com, entra",
    (ps.ajusteGrauArmaEspecial ?? 0) === 0
    && pc.ajusteGrauArmaEspecial === 0.5);
}
// 3. Bloqueio com especial sem proficiencia: -3 no mesmo teto.
{
  const sem = ator([especial("gunbai")]);
  const com = ator([especial("gunbai"), usarArma("gunbai")]);
  const vs = sem.validarDefesa(null, "bloqueio",
    { habilidadeId: "cc", categoria: "Mediana" });
  const vc = com.validarDefesa(null, "bloqueio",
    { habilidadeId: "cc", categoria: "Mediana" });
  t("bloqueio sem proficiencia -3; com, 0 (H1 p.82)",
    vs.valida === true && vc.valida === true
    && (vc.bonusPrecisao ?? 0) - (vs.bonusPrecisao ?? 0) === 3);
}
// 4. Energizar so onde consta (H1 pp.83-92): Gunbai/Kiba/
// Kusanagi constam; Nuibari/Samehada nao. Helper do executor.
{
  const a = ator([]);
  const permite = (id) => a._armaEspecialPermiteEnergizar?.(
    especial(id));
  t("Energizar consta Gunbai/Kiba/Kusanagi",
    permite("gunbai") === true && permite("kiba") === true
    && permite("kusanagi") === true);
  t("Energizar nao consta Nuibari/Samehada/Shibuki",
    permite("nuibari") === false && permite("samehada") === false
    && permite("shibuki") === false);
  const doc = ler("./module/documents.mjs");
  t("executor Energizar consome o helper (sem so-kakuran)",
    /armaPermiteEnergizar: kakuran \|\|/.test(doc)
    || /_armaEspecialPermiteEnergizar\(especialEquipada\)/.test(doc));
}
// 5. Dureza infinita nao ignoravel (H1 p.82): Manto de Lava nao
// destroi arma especial no bloqueio (arma comum sim - ja correto
// no fluxo Kabutowari/Kusanagi, aqui o Manto).
{
  const atacante = ator([]);
  atacante.flags["shinobi-no-sho"].mantoLavaAtivo = { ativo: true };
  atacante._flagAptidao = (n) =>
    atacante.flags["shinobi-no-sho"][n] ?? null;
  const defEspecial = ator([especial("gunbai")]);
  const v = defEspecial.validarDefesa(atacante, "bloqueio",
    { habilidadeId: "cc", categoria: "Mediana" });
  t("Manto x arma especial: sem falha automatica/destruicao",
    v.valida === true && v.falhaAutomaticaManto !== true);
}
// 6. Zekka (H2 p.9): fora de combate, so voluntario, pre-req
// Fuuinjutsu 5/Ocultismo 10 do plano - executor recusa antes.
{
  const a = ator([containerCla("shimura", 5,
    ["zekkaKonzetsuNoJutsu"])], { fuuin: 5, ocult: 10 });
  game.combat = { id: "c1", round: 1, turn: 0 };
  const r = await a.usarEfeitoClaHijutsu("zekkaKonzetsuNoJutsu",
    { ...uso, nivelUsadoHud: 5 });
  t("Zekka em combate recusa sem debitar",
    r?.ok === false && /combate/.test(r.motivo ?? "")
    && chakra(a) === 50);
  game.combat = null;
  const b = ator([containerCla("shimura", 5,
    ["zekkaKonzetsuNoJutsu"])], { fuuin: 4, ocult: 10 });
  const rb = await b.usarEfeitoClaHijutsu("zekkaKonzetsuNoJutsu",
    { ...uso, nivelUsadoHud: 5 });
  t("Zekka sem Fuuinjutsu 5 recusa nomeando",
    rb?.ok === false && /Fuuinjutsu 5/.test(rb.motivo ?? "")
    && chakra(b) === 50);
  const rc = await a.usarEfeitoClaHijutsu("zekkaKonzetsuNoJutsu",
    { ...uso, nivelUsadoHud: 5 });
  t("Zekka fora de combate com pre-req usa e debita 5",
    rc?.ok === true && chakra(a) === 45);
}
// 7. Jigo (H2 p.10): pre-req Fuuinjutsu 7/Ocultismo 14.
{
  const a = ator([containerCla("shimura", 7,
    ["jigoJubakuNoIn"])], { fuuin: 7, ocult: 13 });
  const r = await a.usarEfeitoClaHijutsu("jigoJubakuNoIn",
    { ...uso, nivelUsadoHud: 7 });
  t("Jigo sem Ocultismo 14 recusa sem debitar",
    r?.ok === false && /Ocultismo 14/.test(r.motivo ?? "")
    && chakra(a) === 50);
}
// 8. Kujaku Genei (H2 pp.17-18): so morrendo.
{
  const vivo = ator([containerCla("hoshigakure", 10,
    ["kujakuMyohoGenei"])]);
  const r = await vivo.usarEfeitoClaHijutsu("kujakuMyohoGenei",
    { ...uso, nivelUsadoHud: 10 });
  t("Gen'ei vivo recusa sem debitar PS",
    r?.ok === false && /morrendo/.test(r.motivo ?? "")
    && vivo.system.recursosEspeciais.kujaku.value === 10);
  const morrendo = ator([containerCla("hoshigakure", 10,
    ["kujakuMyohoGenei"])], { vit: -15 });
  const rm = await morrendo.usarEfeitoClaHijutsu(
    "kujakuMyohoGenei", { ...uso, nivelUsadoHud: 10 });
  t("Gen'ei morrendo usa (PS do plano debitado)",
    rm?.ok === true
    && morrendo.system.recursosEspeciais.kujaku.value === 9);
}
// 9. Kujaku Cura (H2 pp.16-17): chakra = nivel usado + 2 PS;
// nao em si mesmo (alvo mirado = si recusa).
{
  const a = ator([containerCla("hoshigakure", 5,
    ["kujakuMyohoCura"]), talento("ninjaMedico"), talento("kujakuMyohoCura")]);
  const r = await a.usarEfeitoClaHijutsu("kujakuMyohoCura",
    { ...uso, nivelUsadoHud: 5 });
  t("Cura Kujaku debita chakra do nivel + 2 PS",
    r?.ok === true && chakra(a) === 45
    && a.system.recursosEspeciais.kujaku.value === 8);
}
// 10. Akumu (H2 p.9): so Baku NC 12+; custo/Dif pelo Espirito
// da invocacao, nao do invocador.
{
  const invocador = ator([], { esp: 20 });
  const baku11 = ator([], { type: "invocacao", nivel: 11, esp: 8,
    kuchiyose: { especie: "baku", invocadorId: invocador.id } });
  const r = await invocador.usarTecnicaEspecie(
    { invocacao: baku11, tecnicaId: "akumuNoKyuin" });
  t("Akumu Baku NC 11 recusa sem debitar",
    r?.ok === false && /NC 12/.test(r.motivo ?? "")
    && chakra(invocador) === 50);
  const baku12 = ator([], { type: "invocacao", nivel: 12, esp: 8,
    kuchiyose: { especie: "baku", invocadorId: invocador.id } });
  const r2 = await invocador.usarTecnicaEspecie(
    { invocacao: baku12, tecnicaId: "akumuNoKyuin" });
  t("Akumu NC12 debita 1/2 Esp da invocacao + 4 = 8",
    r2?.ok === true && chakra(invocador) === 42);
}
// 11. Izanagi (H2 pp.12-13): pre-req Inteligencia 14 do plano.
{
  const a = ator([talento("izanagi")], { int: 6, esp: 12 });
  const r = await a._usarIzanagiIzanami("izanagi",
    { nome: "Izanagi" });
  t("Izanagi Int 6 recusa sem debitar",
    (r === null || r?.ok === false) && chakra(a) === 50
    && avisos.some((m) => /Inteligência 14/.test(m)));
  const b = ator([talento("izanagi")], { int: 14, esp: 12 });
  const rb = await b._usarIzanagiIzanami("izanagi",
    { nome: "Izanagi" });
  t("Izanagi Int 14 usa e debita 10 no 1o uso",
    rb?.ok === true && chakra(b) === 40);
}
// 12. Regeneracao de Vigor (H2 pp.13-14): aliado adjacente
// morde (alvo != si), 3 fixo no Uzumaki, cura do plano no
// aliado, chakra pode ficar negativo.
{
  const uzumaki = ator([talento("regeneracaoDeVigor")],
    { esp: 6, chakra: 2 });
  const aliado = ator([], { vit: 40, chakra: 10 });
  const semAlvo = await uzumaki.usarTecnicaAptidao(
    "regeneracaoDeVigor", {});
  t("Regeneracao sem aliado mirado recusa sem debitar",
    semAlvo?.ok === false && chakra(uzumaki) === 2
    && vit(uzumaki) === 50);
  const r = await uzumaki.usarTecnicaAptidao(
    "regeneracaoDeVigor", { alvo: aliado });
  t("Regeneracao: custo 3 (negativo ok), -3 Vit, aliado +6/+3",
    r?.ok === true && chakra(uzumaki) === -1
    && vit(uzumaki) === 47 && vit(aliado) === 46
    && chakra(aliado) === 13);
}
// 13. Ja correto: Fuuton natural soma +2 (H2 p.8, Afiar 1->3)
// no _ignorarDureza; excecao Jinchuuriki nao soma.
{
  const a = ator([talento("elementoNaturalFuuton")]);
  const preparo = { poderId: "fuuton", ignoraDurezaPassivas: 1 };
  t("Fuuton natural Afiar 1 -> ignora 3 (ja correto)",
    a._ignorarDureza(null, preparo) === 3);
  t("Fuuton natural x Jinchuuriki nao soma (ja correto)",
    a._ignorarDureza(null,
      { ...preparo, origem: "jinchuuriki" }) === 1);
}
// 14. Vizinhos sem gate: Gun Fu Prestidigitacao e Izanagi
// direto recusam estranho sem rolar/debitar.
{
  const a = ator([talento("gunFu"), talento("izanagi")],
    { int: 14 });
  const dono = game.user;
  game.user = { isGM: false, id: "estranho", active: true,
    targets: new Set() };
  const r1 = await a.rollGunFuPrestidigitacao(0);
  const r2 = await a._usarIzanagiIzanami("izanagi",
    { nome: "Izanagi" });
  game.user = dono;
  t("estranho nao rola Gun Fu nem debita Izanagi",
    r1 === null && r2?.ok === false && chakra(a) === 50);
}
console.log(`frente1-r42: ${ok}/${total}`);
if (ok !== total) process.exit(1);
