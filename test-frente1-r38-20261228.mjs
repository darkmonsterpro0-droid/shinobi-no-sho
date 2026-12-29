// Frente 1 R38 2026-12-28 — consumir planoNintaijutsuH1/
// planoRinneganH1 no executor (H1 pp.61-69): Hell Stab sem
// Armadura de Raios, Armadura Nv1-3 sem Nintaijutsu/Espirito do
// plano, Caminhos Shurado/Jigokudo/Ningendo/Gakido sem
// Rinnegan/Ocultismo/pericia/Espirito, Arsenal Humano sem Rinne
// Ninpou 6 (nivel relido do Ninpou anotado, custo = nivel usado
// ate ele), Alterar natureza sem Rinne Ninpou, Defesa Ativa so
// com modo Armadura ativo no nivel dele, sub-acao Ativar delega
// ao modo (um dono de debito), distancia declarada do Lariat Nv8
// (+1/5m teto +3, null sem distancia, soma com +1 base nao
// consta) — tudo antes de dialogo/debito, nomeando a falta, no
// uso principal e na sub-acao, opts forjadas nao liberam.
// Juuinka Ceu/Terra (H1 p.57) nos derivados: Ceu asas/Voo 2
// ate 2m/+3m deslocamento; Terra +1 precisao Agilidade e
// pericias dependentes/+3m — so Ni ativo + selo guardado,
// forjado nao cunha, derivado nao grava verdade.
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
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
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
const { ShinobiData } = await import("./module/data/actor.mjs");
const docs = ler("./module/documents.mjs");
const atorData = ler("./module/data/actor.mjs");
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
  Object.assign(a, { id: `r38-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: extra.legado === true },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: extra.esp ?? 10 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { arte: { valor: 12 }, fuuinjutsu: { valor: 0 },
        ocultismo: { valor: extra.ocultismo ?? 0 },
        mecanismos: { valor: extra.mecanismos ?? 0 },
        concentracao: { valor: extra.concentracao ?? 0 },
        rastrear: { valor: 0 } },
      recursos: { chakra: { value: 60, max: 60 },
        vitalidade: { value: 60, max: 60 } },
      recursosEspeciais: { pk: { value: 30, max: 36 } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  a.rollAtaque = async () => ({ total: 12, sucesso: true, grau: 2 });
  game.actors.set(a.id, a);
  return a;
};
const container = (hijutsuId, nivel, escolhidos, extra = {}) => {
  const i = { id: `c${++seq}`, type: "hijutsu", name: hijutsuId,
    system: { hijutsuId, nivel, efeitosEscolhidos: escolhidos,
      escolhaDefinida: true, ...extra } };
  i.update = aplicarUpdate(i);
  return i;
};
const talento = (id) => ({ id: `t${++seq}`, type: "talento",
  name: id, system: { aptidaoId: id, talentoId: id } });
const ninpou = (nivel) => ({ id: `n${++seq}`, type: "jutsu",
  name: "Rinne Ninpou",
  system: { poderId: "ninpou", nivel, nivelComprado: nivel } });
const chakra = (a) => a.system.recursos.chakra.value;
const ultimoCard = () => cards.at(-1)?.content ?? "";
const baseNintai = () => [talento("velocista"),
  talento("ataqueEmMovimento")];

// 1. Hell Stab (H1 p.63): pre-requisito Armadura de Raios.
{
  const a = ator([container("nintaijutsu", 5, ["hellStab"]),
    ...baseNintai()]);
  const r = await a.usarEfeitoClaHijutsu("hellStab",
    { nivelUsado: 5, temArmaduraDeRaios: true });
  t("hell stab sem Armadura recusa nomeando, opts nao liberam",
    r?.ok === false && /Armadura de Raios/.test(r.motivo ?? "")
    && chakra(a) === 60);
  const r2 = await a.usarSubAcaoLote4("nintaijutsu", "hellStab",
    "uso", { temArmaduraDeRaios: true });
  t("hell stab via sub-acao tambem recusa sem Armadura",
    r2?.ok === false && /Armadura de Raios/.test(r2.motivo ?? "")
    && chakra(a) === 60);
  const b = ator([container("nintaijutsu", 5, ["hellStab"]),
    ...baseNintai(), talento("armaduraDeRaiosNivel1")]);
  const r3 = await b.usarEfeitoClaHijutsu("hellStab",
    { nivelUsado: 5 });
  t("hell stab com Armadura usa e debita nivel usado",
    r3?.ok !== false && chakra(b) === 55);
}
// 2. Armadura Nv2 (H1 p.65): Nintaijutsu 6 + Espirito 9 do plano
// no efeito, na sub-acao e no modo; sub Ativar delega ao modo.
{
  const a = ator([container("nintaijutsu", 5,
      ["armaduraDeRaiosNivel2"]), ...baseNintai(),
    talento("armaduraDeRaiosNivel2")], { esp: 5 });
  const r = await a.usarSubAcaoLote4("nintaijutsu",
    "armaduraDeRaiosNivel2", "ativar", { espirito: 99 });
  t("armadura Nv2 sem Nintai6/Esp9 recusa nomeando sem debitar",
    r?.ok === false && /Nintaijutsu 6/.test(r.motivo ?? "")
    && /Espírito 9|Espirito 9/.test(r.motivo ?? "")
    && chakra(a) === 60 && !a.modoAtivo("armaduraDeRaios"));
  const rModo = await a.ativarModo("armaduraDeRaios");
  t("modo Armadura sem pre-req do plano recusa sem debitar",
    rModo?.ok === false && chakra(a) === 60
    && !a.modoAtivo("armaduraDeRaios"));
  const b = ator([container("nintaijutsu", 6,
      ["armaduraDeRaiosNivel1", "armaduraDeRaiosNivel2"]),
    ...baseNintai(), talento("armaduraDeRaiosNivel1"),
    talento("armaduraDeRaiosNivel2")], { esp: 9 });
  const rDef = await b.usarSubAcaoLote4("nintaijutsu",
    "armaduraDeRaiosNivel2", "defesaAtiva", {});
  t("defesa ativa sem modo ativo recusa sem debitar",
    rDef?.ok === false && /ativa|ativo/.test(rDef.motivo ?? "")
    && chakra(b) === 60);
  const rAt = await b.usarSubAcaoLote4("nintaijutsu",
    "armaduraDeRaiosNivel2", "ativar", {});
  t("sub ativar delega ao modo: debita 6 uma vez e ativa Nv2",
    rAt?.ok !== false && chakra(b) === 54
    && b.modoAtivo("armaduraDeRaios"));
  const rAt2 = await b.usarSubAcaoLote4("nintaijutsu",
    "armaduraDeRaiosNivel2", "ativar", {});
  t("ativar de novo recusa ja ativo sem debitar de novo",
    rAt2?.ok === false && chakra(b) === 54);
  const rDef2 = await b.usarSubAcaoLote4("nintaijutsu",
    "armaduraDeRaiosNivel1", "defesaAtiva", {});
  t("defesa ativa pelo efeito de outro nivel recusa nomeando",
    rDef2?.ok === false && /Nv 2|nível 2|nivel 2/.test(rDef2.motivo ?? "")
    && chakra(b) === 54);
  const rDef3 = await b.usarSubAcaoLote4("nintaijutsu",
    "armaduraDeRaiosNivel2", "defesaAtiva", {});
  t("defesa ativa com modo Nv2 debita 2 do plano",
    rDef3?.ok !== false && chakra(b) === 52
    && /Defesa Ativa/.test(ultimoCard()));
  // Duplo clique concorrente na sub-acao: trava recusa o segundo.
  const [d1, d2] = await Promise.all([
    b.usarSubAcaoLote4("nintaijutsu", "armaduraDeRaiosNivel2",
      "defesaAtiva", {}),
    b.usarSubAcaoLote4("nintaijutsu", "armaduraDeRaiosNivel2",
      "defesaAtiva", {})]);
  t("duplo clique defesa ativa debita uma vez so",
    [d1, d2].filter((x) => x?.ok !== false).length === 1
    && chakra(b) === 50);
}
// 3. Lariat Nv8 (H1 p.63): distancia declarada +1/5m teto +3.
{
  const mk = () => ator([container("nintaijutsu", 8, ["lariat"]),
    ...baseNintai()]);
  const a = mk();
  await a.usarEfeitoClaHijutsu("lariat",
    { nivelUsado: 8, distanciaAntesMetros: 17 });
  t("lariat 17m: bonus evolucao +3 teto, soma nao consta",
    /17 m informados = \+3/.test(ultimoCard())
    && /soma com o \+1 base/.test(ultimoCard()));
  const b = mk();
  await b.usarEfeitoClaHijutsu("lariat",
    { nivelUsado: 8, distanciaAntesMetros: 12 });
  t("lariat 12m: bonus evolucao +2 no card",
    /12 m informados = \+2/.test(ultimoCard()));
  const c = mk();
  await c.usarEfeitoClaHijutsu("lariat", { nivelUsado: 8 });
  t("lariat sem distancia nao cunha bonus (null do plano)",
    !/m informados = \+/.test(ultimoCard())
    && /distância da cena|distancia da cena/.test(ultimoCard()));
  const d = mk();
  await d.usarEfeitoClaHijutsu("lariat",
    { nivelUsado: 8, distanciaAntesMetros: "17" });
  t("distancia forjada texto nao cunha bonus",
    !/m informados = \+/.test(ultimoCard()));
  const e = mk();
  const rSub = await e.usarSubAcaoLote4("nintaijutsu", "lariat",
    "uso", { distanciaAntesMetros: 10 });
  t("lariat via sub-acao usa distancia declarada +2",
    rSub?.ok !== false && /10 m informados = \+2/.test(ultimoCard()));
}
// 4. Caminhos do Rinnegan (H1 pp.67-69): pre-reqs do plano.
{
  const rin = (efeito, extra = {}) =>
    container("rinnegan", 1, ["rinneganAptidao", efeito], extra);
  const a = ator([rin("shurado"), talento("rinneganAptidao"), talento("shurado")]);
  const r = await a.usarSubAcaoLote4("rinnegan", "shurado",
    "membrosAdicionais", { ocultismo: 99, mecanismos: 99 });
  t("shurado sem Ocultismo12/Mecanismos12 recusa nomeando",
    r?.ok === false && /Ocultismo 12/.test(r.motivo ?? "")
    && /Mecanismos 12/.test(r.motivo ?? "") && chakra(a) === 60);
  const b = ator([rin("shurado"), talento("rinneganAptidao"),
    talento("shurado")], { ocultismo: 12, mecanismos: 12 });
  const r2 = await b.usarSubAcaoLote4("rinnegan", "shurado",
    "membrosAdicionais", {});
  t("shurado com pre-reqs debita 6 do plano",
    r2?.ok !== false && chakra(b) === 54);
  const c = ator([rin("jigokudo"), talento("rinneganAptidao"), talento("jigokudo")], { ocultismo: 12 });
  const r3 = await c.usarSubAcaoLote4("rinnegan", "jigokudo",
    "invocarReiInferno", {});
  t("jigokudo sem Espirito 12 recusa sem debitar",
    r3?.ok === false && /Espírito 12|Espirito 12/.test(r3.motivo ?? "")
    && chakra(c) === 60);
  const d = ator([rin("ningendo"), talento("rinneganAptidao"), talento("ningendo")], { ocultismo: 14 });
  const r4 = await d.usarEfeitoClaHijutsu("ningendo",
    { nivelUsado: 1 });
  t("ningendo sem Concentracao 12 recusa no uso principal",
    r4?.ok === false && /Concentração 12|Concentracao 12/
      .test(r4.motivo ?? "") && chakra(d) === 60);
  const e = ator([rin("gakido"), talento("rinneganAptidao"), talento("gakido")], { ocultismo: 14 });
  const r5 = await e.usarSubAcaoLote4("rinnegan", "gakido",
    "absorverTecnica", {});
  t("gakido sem Espirito 14 recusa sem debitar",
    r5?.ok === false && /Espírito 14|Espirito 14/.test(r5.motivo ?? "")
    && chakra(e) === 60);
  const f = ator([container("rinnegan", 1, ["shurado"]),
    talento("shurado")], { ocultismo: 12, mecanismos: 12 });
  const r6 = await f.usarSubAcaoLote4("rinnegan", "shurado",
    "membrosAdicionais", {});
  t("caminho sem Rinnegan escolhido (definida) recusa",
    r6?.ok === false && /Rinnegan/.test(r6.motivo ?? "")
    && chakra(f) === 60);
  const g = ator([container("rinnegan", 1, ["shurado"],
      { escolhaDefinida: false }), talento("shurado")],
    { ocultismo: 12, mecanismos: 12 });
  const r7 = await g.usarSubAcaoLote4("rinnegan", "shurado",
    "membrosAdicionais", {});
  t("legado sem escolha definida nao cunha bloqueio Rinnegan",
    r7?.ok !== false && chakra(g) === 54);
}
// 5. Arsenal Humano + Alterar natureza: nivel do Rinne Ninpou
// relido do Ninpou anotado (H1 pp.65-67).
{
  const rin = () => container("rinnegan", 1,
    ["rinneganAptidao", "shurado"]);
  const pre = { ocultismo: 12, mecanismos: 12 };
  const a = ator([rin(), talento("rinneganAptidao"), talento("shurado"), ninpou(5)], pre);
  const r = await a.usarSubAcaoLote4("rinnegan", "shurado",
    "arsenalHumano", { nivelRinneNinpou: 10, nivelUsado: 6 });
  t("arsenal sem Rinne Ninpou 6 recusa, opts nao liberam",
    r?.ok === false && /Rinne Ninpou 6/.test(r.motivo ?? "")
    && chakra(a) === 60);
  const b = ator([rin(), talento("rinneganAptidao"), talento("shurado"), ninpou(8)], pre);
  const r2 = await b.usarSubAcaoLote4("rinnegan", "shurado",
    "arsenalHumano", { nivelUsado: 6 });
  t("arsenal nivel usado 6 debita 6 (custo segue o Rinne Ninpou)",
    r2?.ok !== false && chakra(b) === 54);
  const r3 = await b.usarSubAcaoLote4("rinnegan", "shurado",
    "arsenalHumano", { nivelUsado: 9 });
  t("arsenal nivel usado acima do Rinne Ninpou recusa",
    r3?.ok === false && /Rinne Ninpou/.test(r3.motivo ?? "")
    && chakra(b) === 54);
  const r4 = await b.usarSubAcaoLote4("rinnegan", "shurado",
    "arsenalHumano", {});
  t("arsenal sem nivel informado usa o nivel do Rinne Ninpou (8)",
    r4?.ok !== false && chakra(b) === 46);
  const c = ator([container("rinnegan", 1, ["rinneganAptidao"]),
    talento("rinneganAptidao")]);
  const r5 = await c.usarSubAcaoLote4("rinnegan", "rinneganAptidao",
    "alterarNatureza", {});
  t("alterar natureza sem Rinne Ninpou recusa nomeando",
    r5?.ok === false && /Rinne Ninpou/.test(r5.motivo ?? ""));
  const d = ator([container("rinnegan", 1, ["rinneganAptidao"]),
    talento("rinneganAptidao"), ninpou(3)]);
  const r6 = await d.usarSubAcaoLote4("rinnegan", "rinneganAptidao",
    "alterarNatureza", {});
  t("alterar natureza com Rinne Ninpou usa sem custo declarado",
    r6?.ok !== false && chakra(d) === 60);
}
// 6. Juuinka Ceu/Terra nos derivados (H1 p.57).
const derivado = (a) => {
  const d = Object.create(ShinobiData.prototype);
  Object.assign(d, { nivel: 10, tamanho: "Médio",
    postura: "nenhuma", identidade: { cla: "", claId: "" },
    claHijutsu: { legado: false }, criacao: {}, configuracoes: {},
    kugutsu: { receptaculo: {} }, sociais: {},
    atributos: Object.fromEntries(["for", "des", "agi", "per",
      "int", "vig", "esp"].map((id) => [id,
      { valor: a.system.atributos[id].valor, outro: 0 }])),
    habilidades: { cc: { base: 3, outro: 0 },
      cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
      lm: { base: 3, outro: 0 } },
    pericias: { prontidao: { pontos: 0, outro: 0 },
      acrobacia: { pontos: 0, outro: 0 },
      arte: { pontos: 0, outro: 0 } },
    recursos: { vitalidade: { value: 60, max: 60 },
      chakra: { value: 60, max: 60 },
      absorcao: { value: 0, max: 0 } },
    recursosEspeciais: {} });
  d.parent = a;
  a.system = d;
  d.prepareDerivedData();
  return d;
};
const juu = async (selo, { bonus = true } = {}) => {
  const a = ator([talento("juuinkaIchi"), talento("juuinkaNi")]);
  if (selo) await a.definirJuuinkaSelo(selo);
  if (bonus) await a.definirJuuinkaBonus(["forca", "durezaCorpo"]);
  return a;
};
{
  const base = derivado(await juu(null));
  const deslocBase = base.derivados.deslocamento;
  const agiPrecBase = base.atributos.agi.precisao;
  const acroPrecBase = base.pericias.acrobacia.precisao;
  const artePrecBase = base.pericias.arte.precisao;
  // Ceu: Ichi nada; Ni +3m, Voo 2 derivado e na rolagem.
  const a = await juu("ceu");
  await a.ativarModo("juuinka", { estagio: 1 });
  const dIchi = derivado(a);
  t("ceu no Ichi nao soma derivado",
    dIchi.derivados.deslocamento === deslocBase
    && !dIchi.derivados.juuinkaSelo);
  await a.ativarModo("juuinka", { estagio: 2 });
  const dCeu = derivado(a);
  t("ceu no Ni: +3m deslocamento derivado",
    dCeu.derivados.deslocamento === deslocBase + 3);
  t("ceu no Ni: Voo 2 ate 2m derivado, sem ser alado",
    dCeu.derivados.juuinkaSelo?.vooNivel === 2
    && dCeu.derivados.juuinkaSelo?.alturaVooMetros === 2
    && dCeu.derivados.voo?.nivel === 2);
  t("ceu: pericia Voo rola 2 pelas asas",
    a.periciaEfetiva("voo") === 2);
  t("ceu nao soma precisao Agilidade",
    dCeu.atributos.agi.precisao === agiPrecBase);
  dCeu.prepareDerivedData();
  t("derivado idempotente e nao grava verdade (Agi valor intacto)",
    dCeu.derivados.deslocamento === deslocBase + 3
    && dCeu.atributos.agi.valor === 6);
  // Terra: +3m, +1 precisao Agi e pericias dependentes (nao nivel).
  const b = await juu("terra");
  await b.ativarModo("juuinka", { estagio: 1 });
  await b.ativarModo("juuinka", { estagio: 2 });
  const dTerra = derivado(b);
  t("terra no Ni: +3m e +1 precisao Agilidade",
    dTerra.derivados.deslocamento === deslocBase + 3
    && dTerra.atributos.agi.precisao === agiPrecBase + 1
    && b.precisaoAtributo("agi") === agiPrecBase + 1);
  t("terra: pericia de Agilidade +1 precisao sem subir nivel",
    dTerra.pericias.acrobacia.precisao === acroPrecBase + 1
    && dTerra.pericias.acrobacia.valor
      === base.pericias.acrobacia.valor
    && b.periciaEfetiva("acrobacia") === acroPrecBase + 1);
  t("terra nao soma pericia de outro atributo nem Voo",
    dTerra.pericias.arte.precisao === artePrecBase
    && !dTerra.derivados.voo);
  // Selo sem bonus guardado: Ni + selo bastam (H1 p.57).
  const c = await juu("terra", { bonus: false });
  await c.ativarModo("juuinka", { estagio: 1 });
  await c.ativarModo("juuinka", { estagio: 2 });
  const dSemBonus = derivado(c);
  t("selo vale no Ni mesmo sem bonus guardado",
    dSemBonus.derivados.deslocamento === deslocBase + 3
    && dSemBonus.atributos.agi.precisao === agiPrecBase + 1);
  // Forjado: modo+selo na flag sem talentos nao cunha.
  const f = ator([]);
  f.flags["shinobi-no-sho"].modos =
    { juuinka: { ativo: true, estagio: 2 } };
  f.flags["shinobi-no-sho"].juuinkaBonus =
    { escolhidos: ["forca", "durezaCorpo"], selo: "terra" };
  const dForjado = derivado(f);
  t("modo/selo forjados sem Juuinka nao cunham derivado",
    !f.bonusJuuinka()?.seloExtra
    && dForjado.derivados.deslocamento === deslocBase
    && dForjado.atributos.agi.precisao === agiPrecBase);
}
// 7. Vizinhos: gate dono/mestre nos executores tocados.
{
  const a = ator([container("nintaijutsu", 5, ["hellStab"]),
    ...baseNintai(), talento("armaduraDeRaiosNivel1")]);
  const estranho = { isGM: false, id: "estranho", active: true,
    targets: new Set() };
  game.users.set(estranho.id, estranho);
  a.ownership = { outraPessoa: 3 };
  game.user = estranho;
  const r = await a.usarEfeitoClaHijutsu("hellStab",
    { nivelUsado: 5 });
  const r2 = await a.usarSubAcaoLote4("nintaijutsu", "hellStab",
    "uso", {});
  const r3 = await a.ativarModo("armaduraDeRaios");
  game.user = gm;
  t("estranho nao usa hell stab/sub/modo nem debita",
    r?.ok === false && r2?.ok === false && r3?.ok === false
    && chakra(a) === 60);
}
// 7b. Defesa Ativa no fluxo Defender com Tecnica: so com modo
// ativo e custo 2 do plano (nao o custo de ativar).
{
  const a = ator([container("nintaijutsu", 5,
      ["armaduraDeRaiosNivel1"]), ...baseNintai(),
    talento("armaduraDeRaiosNivel1")], { esp: 6 });
  const chave = a.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "armaduraDeRaiosNivel1")?.chave;
  const v1 = a.validarTecnicaDefensiva(chave, {});
  t("fluxo: defesa ativa sem modo ativo invalida nomeando",
    !!chave && v1?.valida === false
    && /ativa|ativo/.test(v1.motivo ?? ""));
  await a.ativarModo("armaduraDeRaios");
  const v2 = a.validarTecnicaDefensiva(chave, {});
  t("fluxo: defesa ativa com modo valida custo 2 do plano",
    v2?.valida === true && v2.custoChakra === 2);
}
{
  const a = ator([container("rinnegan", 1,
      ["rinneganAptidao", "gakido"]), talento("rinneganAptidao"),
    talento("gakido")], { ocultismo: 14 });
  const chave = a.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "gakido")?.chave;
  const v = a.validarTecnicaDefensiva(chave, {});
  t("fluxo: gakido sem Espirito 14 invalida nomeando",
    !!chave && v?.valida === false
    && /Espírito 14|Espirito 14/.test(v.motivo ?? ""));
}
// 8. Fonte unica: planos consumidos, sem segunda tabela.
t("documents consome planoNintaijutsuH1/planoRinneganH1",
  /planoNintaijutsuH1/.test(docs) && /planoRinneganH1/.test(docs));
t("actor le seloExtra do helper (sem numero copiado)",
  /bonusJuuinka/.test(atorData) && /seloExtra/.test(atorData));
console.log(`frente1-r38: ${ok}/${total}`);
if (ok !== total) process.exit(1);
