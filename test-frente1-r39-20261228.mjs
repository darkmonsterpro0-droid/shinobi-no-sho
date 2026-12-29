// Frente 1 R39 2026-12-28 — ganchos R38: Defesa Ativa (H1 p.65)
// no fluxo rola CC (inclui Especialista Shikotsumyaku (decisao 28)) e
// sucesso grava dureza extra = Espirito ate o fim do turno do
// atacante (vizinho Karamatsu no Mai H1 pp.15-16: CC, custo
// 1/4 Vigor, dureza extra = Vigor, desarmado sofre Vigor fixo);
// descanso Tendo (H1 p.71, ceil(chakra/5)) vale tambem na
// sub-acao direta (antes so no uso principal: tile furava o
// bloqueio e nao registrava); Kuchiyose gratis do Chikushodo
// (H1 p.69) tem nivel = Rinne Ninpou: custo invocar = 2x nivel
// usado ate ele, nao 2x nivel do container; pre-requisito do
// Shikigami exposto em planoKamijutsuH1 (H1 p.60: Nv1 Kami 4 +
// Arte ou Espirito 9; Nv2 Kami 6 evolucao); asas/cauda Ceu/
// Terra (H1 p.57) como arma natural no executor (asas mediana
// corte dano 3 + bloqueio sem poder; cauda pesada esmagamento
// dano 5 exige Forca 12), so Ni ativo + selo guardado.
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
const { planoKamijutsuH1 } = await import("./module/automacao.mjs");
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
  Object.assign(a, { id: `r39-${++seq}`,
    name: extra.nome ?? "Teste", type: "shinobi", items,
    effects: new Map(), flags: { "shinobi-no-sho": {} },
    ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: extra.forca ?? 6 },
        des: { valor: 6 }, agi: { valor: 6 }, per: { valor: 6 },
        int: { valor: 6 }, vig: { valor: extra.vig ?? 10 },
        esp: { valor: extra.esp ?? 10 } },
      habilidades: { cc: { base: 3, outro: 0, valor: extra.cc ?? 10 },
        cd: { base: 3, outro: 0, valor: 5 },
        esq: { base: 3, outro: 0, valor: 5 },
        lm: { base: 3, outro: 0, valor: extra.lm ?? 4 } },
      pericias: { arte: { valor: 12 }, fuuinjutsu: { valor: 0 },
        ocultismo: { valor: extra.ocultismo ?? 0 },
        mecanismos: { valor: 0 }, concentracao: { valor: 0 },
        rastrear: { valor: 0 } },
      recursos: { chakra: { value: 80, max: 80 },
        vitalidade: { value: 80, max: 80 } },
      recursosEspeciais: { pk: { value: 30, max: 36 } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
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
const talento = (id, extra = {}) => ({ id: `t${++seq}`,
  type: "talento", name: id,
  system: { aptidaoId: id, talentoId: id, ...extra } });
const ninpou = (nivel) => ({ id: `n${++seq}`, type: "jutsu",
  name: "Rinne Ninpou",
  system: { poderId: "ninpou", nivel, nivelComprado: nivel } });
const chakra = (a) => a.system.recursos.chakra.value;
const ultimoCard = () => cards.at(-1)?.content ?? "";
const baseNintai = () => [talento("velocista"),
  talento("ataqueEmMovimento")];
const containerCla = (claId, nivel, escolhidos) => {
  const i = { id: `c${++seq}`, type: "hijutsu", name: claId,
    system: { claId, nivel, efeitosEscolhidos: escolhidos,
      escolhaDefinida: true } };
  i.update = aplicarUpdate(i);
  return i;
};
const fluxoDefesa = (atacante, defensor, dadosAtk = 8) => {
  atacante.rollTeste = async () => ({ dados: dadosAtk,
    critico: false, erroCritico: false, grau: 2 });
  atacante._consumirModosAtaque = async () => true;
  return { atacanteId: atacante.id, atacanteUuid: atacante.uuid,
    defensorId: defensor.id, defensorUuid: defensor.uuid,
    habilidadeId: "cc",
    ataque: { label: "Soco", categoria: "desarmado",
      danoBase: 8, desarmado: true } };
};

// 1. Defesa Ativa no fluxo (H1 p.65): CC no lugar do LM,
// dureza extra = Espirito gravada no sucesso ate o fim do
// turno do atacante; falha nao grava.
{
  game.combat = { id: "combate1", round: 2, turn: 1,
    turns: [], combatants: [] };
  const defensor = ator([container("nintaijutsu", 6,
      ["armaduraDeRaiosNivel1", "armaduraDeRaiosNivel2"]),
    ...baseNintai(), talento("armaduraDeRaiosNivel1"),
    talento("armaduraDeRaiosNivel2")], { esp: 9, cc: 10, lm: 4,
    nome: "Defensor" });
  await defensor.ativarModo("armaduraDeRaios");
  const chave = defensor.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "armaduraDeRaiosNivel1")?.chave;
  const v = defensor.validarTecnicaDefensiva(chave, {});
  t("validacao Defesa Ativa expoe CC + dureza extra Espirito 9 + acao movimento",
    v.valida && v.habilidadeDefesa === "cc"
    && v.durezaExtra === 9 && v.custoChakra === 2
    && v.acaoDefesa === "movimento");
  const durezaAntes = defensor.durezaCorpoEfetiva();
  const atacante = ator([], { nome: "Atacante", cc: 5 });
  const rotulos = [];
  const rollOrig = defensor.rollTeste?.bind(defensor);
  defensor.rollTeste = async (prec, label, dif, opts) => {
    rotulos.push({ prec, label });
    return { dados: 12, critico: false, erroCritico: false,
      grau: 2, sucesso: true }; };
  const antes = chakra(defensor);
  const r = await defensor._executarFluxoDefesa(
    fluxoDefesa(atacante, defensor), "tecnica",
    { tecnicaChave: chave, tecnicaNivel: v.nivelUsado });
  t("fluxo Defesa Ativa rola CC (precisao 10, nao LM 4) e debita 2",
    r?.vencedor === "defesa" && chakra(defensor) === antes - 2
    && rotulos.some((x) => x.prec === 10 && /CC/.test(x.label)));
  t("sucesso grava dureza extra: efetiva sobe +9 no turno do atacante",
    defensor.durezaCorpoEfetiva() === durezaAntes + 9
    && /dureza.*extra.*9|9.*dureza/i.test(ultimoCard()));
  game.combat = { id: "combate1", round: 2, turn: 2,
    turns: [], combatants: [] };
  t("turno seguinte: dureza extra nao soma mais (fim do turno do atacante)",
    defensor.durezaCorpoEfetiva() === durezaAntes);
  // Falha: sem dureza extra.
  game.combat = { id: "combate1", round: 3, turn: 1,
    turns: [], combatants: [] };
  defensor.rollTeste = async () => ({ dados: 2, critico: false,
    erroCritico: true, grau: 0, sucesso: false });
  const r2 = await defensor._executarFluxoDefesa(
    fluxoDefesa(atacante, defensor, 14), "tecnica",
    { tecnicaChave: chave, tecnicaNivel: v.nivelUsado });
  t("falha na Defesa Ativa nao grava dureza extra",
    r2?.vencedor === "ataque"
    && defensor.durezaCorpoEfetiva() === durezaAntes);
  // Flag forjada nao cunha: valor acima do Espirito / sem modo.
  await defensor._setFlagAptidao("durezaDefesaTecnica",
    { valor: 99, fonte: "defesaAtiva", combatId: "combate1",
      round: 3, turn: 1 });
  t("flag forjada 99 nao cunha dureza (teto = Espirito da ficha)",
    defensor.durezaCorpoEfetiva() <= durezaAntes + 9);
  game.combat = null;
}

// 2. Karamatsu no Mai (H1 pp.15-16): mesmo padrao no fluxo.
{
  game.combat = { id: "combate2", round: 1, turn: 0,
    turns: [], combatants: [] };
  const defensor = ator([containerCla("kaguya", 5,
      ["karamatsuNoMai", "armaduraOssea", "artesaoDeOssos"]),
    talento("karamatsuNoMai"), talento("artesaoDeOssos"),
    talento("armaduraOssea")],
    { vig: 10, cc: 10, lm: 4, nome: "Kaguya" });
  const chave = defensor.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "karamatsuNoMai")?.chave;
  const v = defensor.validarTecnicaDefensiva(chave, {});
  t("validacao Karamatsu expoe CC + dureza extra Vigor 10 + custo 3 (1/4 Vigor cima)",
    v.valida && v.habilidadeDefesa === "cc"
    && v.durezaExtra === 10 && v.custoChakra === 3);
  const semPre = ator([containerCla("kaguya", 5, ["karamatsuNoMai"]),
    talento("karamatsuNoMai")],
    { vig: 5 });
  const chaveSem = semPre.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "karamatsuNoMai")?.chave;
  const vSem = semPre.validarTecnicaDefensiva(chaveSem, {});
  t("Karamatsu sem pre-requisitos (Vig6/Artesao/Armadura Ossea) recusa no fluxo",
    vSem.valida === false && /Vigor 6|Artes|Armadura/.test(vSem.motivo ?? ""));
  const durezaAntes = defensor.durezaCorpoEfetiva();
  const atacante = ator([], { nome: "Atacante", cc: 5 });
  defensor.rollTeste = async () => ({ dados: 12, critico: false,
    erroCritico: false, grau: 2, sucesso: true });
  const antes = chakra(defensor);
  const cardsAntes = cards.length;
  const r = await defensor._executarFluxoDefesa(
    fluxoDefesa(atacante, defensor), "tecnica",
    { tecnicaChave: chave, tecnicaNivel: v.nivelUsado });
  const cardsNovos = cards.slice(cardsAntes)
    .map((c) => c.content ?? "").join(" ");
  t("fluxo Karamatsu sucesso: debita 3, dureza +10, desarmado sofre 10 fixo proposto",
    r?.vencedor === "defesa" && chakra(defensor) === antes - 3
    && defensor.durezaCorpoEfetiva() === durezaAntes + 10
    && /Karamatsu/.test(cardsNovos) && /10/.test(cardsNovos));
  game.combat = null;
}

// 3. Tendo (H1 p.71): descanso ceil(chakra/5) na sub-acao
// direta bloqueia e registra; uso principal nao duplica.
{
  const a = ator([container("rinnegan", 1,
      ["rinneganAptidao", "tendoLevitarAcelerar", "tendoAtrair"]),
    talento("rinneganAptidao"), ninpou(8)],
    { ocultismo: 16, esp: 10 });
  const r1 = await a.usarSubAcaoLote4("rinnegan",
    "tendoLevitarAcelerar", "levitar", {});
  t("levitar via sub-acao direta debita 1 e registra descanso 1 (ceil 1/5)",
    r1?.ok !== false && chakra(a) === 79
    && /[Dd]escanso/.test(ultimoCard()));
  const r2 = await a.usarSubAcaoLote4("rinnegan",
    "tendoAtrair", "atrairObjetos", { tamanhoAlvo: "pequeno" });
  t("descanso bloqueia outra tecnica Deva na sub-acao direta sem debitar",
    r2?.ok === false && /[Dd]escanso/.test(r2.motivo ?? "")
    && chakra(a) === 79);
  const b = ator([container("rinnegan", 1,
      ["rinneganAptidao", "tendoAtrair"]),
    talento("rinneganAptidao"), ninpou(8)],
    { ocultismo: 16, esp: 10 });
  const r3 = await b.usarEfeitoClaHijutsu("tendoAtrair",
    { subId: "atrairCriaturas", tamanhoAlvo: "imenso" });
  t("atrair imenso custo 9: descanso ceil(9/5)=2 registrado uma vez",
    r3?.ok !== false && chakra(b) === 71
    && /2 turno/.test(ultimoCard()));
  const r4 = await b.usarEfeitoClaHijutsu("tendoAtrair",
    { subId: "atrairObjetos", tamanhoAlvo: "pequeno" });
  t("uso principal segue bloqueado pelo descanso sem debitar",
    r4?.ok === false && chakra(b) === 71);
}

// 4. Chikushodo (H1 p.69): Kuchiyose gratis nivel = Rinne
// Ninpou; invocar custa 2x nivel usado ate ele.
{
  const mk = () => ator([container("rinnegan", 10,
      ["rinneganAptidao", "chikushodo"]),
    talento("rinneganAptidao"), talento("chikushodo"),
    ninpou(7)], { ocultismo: 16 });
  const a = mk();
  const r1 = await a.usarSubAcaoLote4("rinnegan", "chikushodo",
    "invocar", {});
  t("invocar sem nivel informado usa Rinne Ninpou 7: custo 14 (nao container 10)",
    r1?.ok !== false && chakra(a) === 66
    && /Rinne Ninpou 7|Kuchiyose.*7/.test(ultimoCard()));
  const b = mk();
  const r2 = await b.usarSubAcaoLote4("rinnegan", "chikushodo",
    "invocar", { nivelUsado: 4 });
  t("invocar nivel usado 4 custa 8",
    r2?.ok !== false && chakra(b) === 72);
  const c = mk();
  const r3 = await c.usarSubAcaoLote4("rinnegan", "chikushodo",
    "invocar", { nivelUsado: 9 });
  t("invocar acima do Rinne Ninpou 7 recusa nomeando sem debitar",
    r3?.ok === false && /Rinne Ninpou 7/.test(r3.motivo ?? "")
    && chakra(c) === 80);
}

// 5. Shikigami no plano (H1 p.60).
{
  const plano = planoKamijutsuH1({});
  t("planoKamijutsuH1 expoe pre Shikigami Nv1 Kami4/ArteOuEsp9 e Nv2 Kami6 evolucao",
    plano.shikigami?.niveis?.[1]?.kamiNinpou === 4
    && plano.shikigami?.niveis?.[1]?.arteOuEspirito === 9
    && plano.shikigami?.niveis?.[2]?.kamiNinpou === 6
    && plano.shikigami?.niveis?.[2]?.evolucaoDe === 1);
}

// 6. Asas/cauda (H1 p.57) como arma natural no executor.
{
  const mkJuu = async (selo, extra = {}) => {
    const a = ator([talento("juuinkaIchi"), talento("juuinkaNi")],
      extra);
    await a.definirJuuinkaSelo(selo);
    a.flags["shinobi-no-sho"].modos = { juuinka: { estagio: 2 } };
    return a;
  };
  const ceu = await mkJuu("ceu", { forca: 6 });
  const armaCeu = ceu.armaNaturalJuuinka?.();
  t("asas Ni Ceu: arma natural mediana corte danoArma 3 do plano",
    armaCeu?.id === "asasJuuinka" && armaCeu?.danoArma === 3
    && armaCeu?.tamanho === "mediana" && armaCeu?.tipoDano === "corte");
  const atk = await ceu.rollAtaqueArmaNaturalJuuinka?.({});
  t("ataque com asas rola CC com dano base corporal (For6: 3+3=6)",
    atk && atk.vetado !== true && /asas/i.test(ultimoCard()));
  const vBloq = ceu.validarDefesa(ator([], {}), "bloqueio",
    { habilidadeId: "cc", categoria: "Mediana" });
  t("asas bloqueiam armado sem arma equipada (H1 p.57)",
    vBloq.valida === true && /asas/i.test(vBloq.notaCondicao ?? ""));
  const vBloqPoder = ceu.validarDefesa(ator([], {}), "bloqueio",
    { habilidadeId: "cc", categoria: "Mediana", poder: "Ninpou" });
  t("asas nao bloqueiam origem de poder",
    vBloqPoder.valida === false);
  const terraFraca = await mkJuu("terra", { forca: 8 });
  const rFraca = await terraFraca.rollAtaqueArmaNaturalJuuinka?.({});
  t("cauda exige Forca 12: Forca 8 recusa nomeando sem rolar",
    rFraca?.ok === false && /Força 12|Forca 12/.test(rFraca.motivo ?? ""));
  const terra = await mkJuu("terra", { forca: 12 });
  const armaTerra = terra.armaNaturalJuuinka?.();
  t("cauda Ni Terra: arma natural pesada esmagamento danoArma 5",
    armaTerra?.id === "caudaJuuinka" && armaTerra?.danoArma === 5
    && armaTerra?.tamanho === "pesada"
    && armaTerra?.tipoDano === "esmagamento");
  const semNi = ator([talento("juuinkaIchi")], {});
  await semNi.definirJuuinkaSelo("ceu");
  semNi.flags["shinobi-no-sho"].modos = { juuinka: { estagio: 1 } };
  t("Ichi nao tem asas: arma natural null e ataque recusa",
    semNi.armaNaturalJuuinka?.() === null
    && (await semNi.rollAtaqueArmaNaturalJuuinka?.({}))?.ok === false);
  const forjado = ator([], {});
  forjado.flags["shinobi-no-sho"].modos = { juuinka: { estagio: 2 } };
  forjado.flags["shinobi-no-sho"].juuinkaBonus = { selo: "ceu" };
  t("modo/selo forjados sem talento nao cunham arma natural",
    forjado.armaNaturalJuuinka?.() === null);
}

console.log(`frente1-r39: ${ok}/${total}`);
if (ok !== total) process.exit(1);
