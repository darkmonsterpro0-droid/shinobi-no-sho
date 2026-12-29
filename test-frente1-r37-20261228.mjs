// Frente 1 R37 2026-12-28 — consumir planoKamijutsuH1/
// planoNintaijutsuH1 no executor (H1 pp.57-62): gate
// requerAptidaoId dos extras do Shikigami (Algemar/Orbe/Barreira/
// Prisao de Agua, pp.58/60) + pre-reqs Anjo/Julgamento/Emissario
// (pp.59-60) e Nintaijutsu (p.61) antes de dialogo/debito,
// nomeando a falta, opts forjadas nao liberam; nivelShikigami e
// pericia Arte relidos da ficha ao contexto (+1 dano/+1 Dif
// cumulativo p.60, chave Arte p.58: PK maximo, Voo, area do
// Emissario, dano/Dif do Julgamento). Vertente Jiton guardada
// espelho Hibon (escolha ao comprar H1 p.53, fixa/so mestre
// corrige — reversivel, decisao de Ricardo) + gate Terceiro Olho
// so Sakin tambem na sub-acao. Juuinka Ceu/Terra (H1 p.57): selo
// guardado fixo, beneficio so no Ni ativo, numeros do plano.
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
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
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
const docs = ler("./module/documents.mjs");
const itemData = ler("./module/data/item.mjs");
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
  Object.assign(a, { id: `r37-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: extra.legado === true },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 } },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { arte: { valor: 12 }, fuuinjutsu: { valor: 0 },
        ocultismo: { valor: 0 }, concentracao: { valor: 0 },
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
const chakra = (a) => a.system.recursos.chakra.value;
const pk = (a) => a.system.recursosEspeciais.pk.value;
const vit = (a) => a.system.recursos.vitalidade.value;
const ultimoCard = () => cards.at(-1)?.content ?? "";
const kami = (escolhidos, extra) =>
  container("kamijutsu", 10, escolhidos, extra);

// 1. Extra do Shikigami sem a aptidao (legado fura o visivel):
// recusa nomeando, opts forjadas nao liberam, nada debita.
{
  const a = ator([kami(["algemar"])], { legado: true });
  const r = await a.usarEfeitoClaHijutsu("algemar",
    { nivelUsado: 6, nivelShikigami: 2, temShikigami: true });
  t("extra sem Shikigami recusa nomeando a falta",
    r?.ok === false && /Shikigami/.test(r.motivo ?? ""));
  t("extra recusado nao debita chakra", chakra(a) === 60);
  const r2 = await a.usarSubAcaoLote4("kamijutsu", "algemar", "uso",
    { nivelShikigami: 2 });
  t("extra via sub-acao tambem recusa sem Shikigami",
    r2?.ok === false && /Shikigami/.test(r2.motivo ?? "")
    && chakra(a) === 60);
}
// 2. Extra com Shikigami Nv1 + chave Arte: alcance 10+2*12=34,
// +2 dano/+1 Dif cumulativos no card (H1 pp.58/60).
{
  const a = ator([kami(["algemar"]),
    talento("shikigamiNoMaiNivel1")]);
  const r = await a.usarEfeitoClaHijutsu("algemar",
    { nivelUsado: 6, usarArte: true });
  t("extra com Shikigami+Arte usa e debita nivel usado",
    r?.ok !== false && chakra(a) === 54);
  t("card do extra: alcance pela Arte e +2/+1 cumulativo",
    /34 m/.test(ultimoCard()) && /\+2 de dano\/\+1 de Dif/
      .test(ultimoCard()));
  const b = ator([kami(["orbe"]), talento("shikigamiNoMaiNivel1")]);
  await b.usarEfeitoClaHijutsu("orbe", { nivelUsado: 2 });
  t("sem usarArte, chave segue Espirito (alcance 30)",
    /30 m/.test(ultimoCard()));
}
// 3. Julgamento: dano/Dif pela Arte (6+6+2=14, Dif 22) com
// Shikigami Nv2 + Anjo escolhido; sem Nv2 recusa sem debitar.
{
  const a = ator([kami(["anjoDePapel", "julgamento"]),
    talento("shikigamiNoMaiNivel2")]);
  const r = await a.usarEfeitoClaHijutsu("julgamento",
    { nivelUsado: 6, usarArte: true });
  t("julgamento usa com pre-reqs cumpridos", r?.ok !== false);
  t("julgamento dano 14/Dif 22 pela Arte no card",
    /dano comum 14/.test(ultimoCard())
    && /Dif comum 22/.test(ultimoCard()));
  const b = ator([kami(["anjoDePapel", "julgamento"]),
    talento("shikigamiNoMaiNivel1")]);
  const r2 = await b.usarEfeitoClaHijutsu("julgamento",
    { nivelUsado: 6 });
  t("julgamento sem Shikigami Nv2 recusa sem debitar",
    r2?.ok === false && /Shikigami/.test(r2.motivo ?? "")
    && chakra(b) === 60);
}
// 4. Anjo (sub-acao Voar) sem Shikigami recusa sem debitar PK;
// com Shikigami, Voo pela Arte (12) no card.
{
  const a = ator([kami(["anjoDePapel"])]);
  const r = await a.usarSubAcaoLote4("kamijutsu", "anjoDePapel",
    "voar", {});
  t("voar sem Shikigami recusa sem debitar PK",
    r?.ok === false && /Shikigami/.test(r.motivo ?? "")
    && pk(a) === 30);
  const b = ator([kami(["anjoDePapel"]),
    talento("shikigamiNoMaiNivel1")]);
  const r2 = await b.usarSubAcaoLote4("kamijutsu", "anjoDePapel",
    "voar", { usarArte: true });
  t("voar com Shikigami debita 2 PK e Voo = Arte 12",
    r2?.ok !== false && pk(b) === 28
    && /Voo nível 12/.test(ultimoCard()));
}
// 5. Emissario: Fuuinjutsu 8 + Anjo + Shikigami Nv2 (H1 p.59);
// area tripla pela Arte (36 m) no card da sub-acao.
{
  const a = ator([kami(["anjoDePapel", "emissarioDivino"]),
    talento("shikigamiNoMaiNivel2")]);
  const r = await a.usarSubAcaoLote4("kamijutsu", "emissarioDivino",
    "primeiroEstagio", { usarArte: true });
  t("emissario sem Fuuinjutsu 8 recusa sem debitar PK",
    r?.ok === false && /Fuuinjutsu/.test(r.motivo ?? "")
    && pk(a) === 30);
  a.system.pericias.fuuinjutsu.valor = 8;
  const r2 = await a.usarSubAcaoLote4("kamijutsu", "emissarioDivino",
    "primeiroEstagio", { usarArte: true });
  t("emissario com pre-reqs debita 10 PK, area 36 m pela Arte",
    r2?.ok !== false && pk(a) === 20
    && /36 m/.test(ultimoCard()));
}
// 6. Nintaijutsu (H1 p.61): Forca 2 + Velocista + Ataque em
// Movimento no uso; com os tres, Forca Bruta custo zero.
{
  const a = ator([container("nintaijutsu", 5, ["forcaBruta"])]);
  const r = await a.usarEfeitoClaHijutsu("forcaBruta",
    { nivelUsado: 1 });
  t("nintaijutsu sem Velocista/Ataque em Movimento recusa",
    r?.ok === false && /Velocista/.test(r.motivo ?? "")
    && chakra(a) === 60);
  const b = ator([container("nintaijutsu", 5, ["forcaBruta"]),
    talento("velocista"), talento("ataqueEmMovimento")]);
  const r2 = await b.usarEfeitoClaHijutsu("forcaBruta",
    { nivelUsado: 1 });
  t("nintaijutsu com pre-reqs usa, Forca Bruta custo zero",
    r2?.ok !== false && chakra(b) === 60);
}
// 7. Vertente Jiton: schema + executor espelho Hibon (fixa, so
// mestre corrige), gate Terceiro Olho so Sakin no uso e sub-acao.
{
  t("schema vertenteJiton choices sakin/satetsu",
    /vertenteJiton/.test(itemData) && /VERTENTES_JITON|\"sakin\"/
      .test(itemData));
  const jiton = container("jiton2", 5, ["terceiroOlho"]);
  const a = ator([jiton]);
  t("definirVertenteJiton existe", typeof a.definirVertenteJiton
    === "function");
  const r = await a.definirVertenteJiton?.("satetsu");
  t("vertente guarda no container",
    r?.ok === true && jiton.system.vertenteJiton === "satetsu"
    && a.vertenteJiton?.() === "satetsu");
  const jogador = { isGM: false, id: "jog", active: true,
    targets: new Set() };
  game.users.set(jogador.id, jogador);
  a.ownership = { jog: 3 };
  game.user = jogador;
  const r2 = await a.definirVertenteJiton?.("sakin");
  t("jogador nao troca vertente fixa",
    r2?.ok === false && jiton.system.vertenteJiton === "satetsu");
  game.user = gm;
  const r3 = await a.usarEfeitoClaHijutsu("terceiroOlho",
    { nivelUsado: 3 });
  t("terceiro olho com vertente Satetsu guardada recusa",
    r3?.ok === false && /Sakin/.test(r3.motivo ?? "")
    && chakra(a) === 60);
  const r4 = await a.usarSubAcaoLote4("jiton2", "terceiroOlho",
    "uso", {});
  t("terceiro olho via sub-acao tambem recusa Satetsu",
    r4?.ok === false && /Sakin/.test(r4.motivo ?? ""));
  const r5 = await a.definirVertenteJiton?.("sakin");
  t("mestre corrige vertente", r5?.ok === true
    && jiton.system.vertenteJiton === "sakin");
  const r6 = await a.usarEfeitoClaHijutsu("terceiroOlho",
    { nivelUsado: 3 });
  t("terceiro olho libera na vertente Sakin", r6?.ok !== false);
  const semContainer = ator([]);
  const r7 = await semContainer.definirVertenteJiton?.("sakin");
  t("vertente sem container Jiton recusa nomeando",
    r7?.ok === false && /Jiton/.test(r7.motivo ?? ""));
}
// 8. Juuinka Ceu/Terra (H1 p.57): selo guardado fixo (so mestre
// corrige), beneficio so no Ni; opts nao cunham selo.
{
  const a = ator([talento("juuinkaIchi"), talento("juuinkaNi")]);
  t("definirJuuinkaSelo existe", typeof a.definirJuuinkaSelo
    === "function");
  const r = await a.definirJuuinkaSelo?.("ceu");
  t("selo Ceu guarda", r?.ok === true
    && a.juuinkaSelo?.() === "ceu");
  await a.definirJuuinkaBonus(["forca", "durezaCorpo"]);
  t("guardar bonus nao apaga o selo", a.juuinkaSelo?.() === "ceu");
  const jogador = { isGM: false, id: "jog2", active: true,
    targets: new Set() };
  game.users.set(jogador.id, jogador);
  a.ownership = { jog2: 3 };
  game.user = jogador;
  const r2 = await a.definirJuuinkaSelo?.("terra");
  t("jogador nao troca selo fixo",
    r2?.ok === false && a.juuinkaSelo?.() === "ceu");
  game.user = gm;
  await a.ativarModo("juuinka", { estagio: 1 });
  t("Ichi nao expoe beneficio Ceu/Terra",
    !a.bonusJuuinka()?.seloExtra);
  await a.ativarModo("juuinka", { estagio: 2 });
  const bonus = a.bonusJuuinka();
  t("Ni expoe seloExtra Ceu do plano (Voo 2, +3 m)",
    bonus?.seloExtra?.vooNivel === 2
    && bonus?.seloExtra?.deslocamentoExtraMetros === 3);
  t("card do Ni anuncia asas/Voo do Selo do Ceu",
    /Céu|Ceu/.test(ultimoCard()) && /Voo/.test(ultimoCard()));
  const b = ator([talento("juuinkaIchi"), talento("juuinkaNi")]);
  await b.definirJuuinkaBonus(["forca", "durezaCorpo"]);
  await b.ativarModo("juuinka", { estagio: 1, selo: "terra" });
  await b.ativarModo("juuinka", { estagio: 2, selo: "terra" });
  t("opts selo forjada nao cunha beneficio Terra",
    !b.bonusJuuinka()?.seloExtra
    && !/cauda/i.test(ultimoCard()));
  const c = ator([]);
  const r3 = await c.definirJuuinkaSelo?.("ceu");
  t("selo sem Juuinka na ficha recusa nomeando",
    r3?.ok === false && /Juuinka/.test(r3.motivo ?? ""));
}
// 9. Fonte unica: executor le os planos, sem copiar numero.
t("documents consome planoKamijutsuH1/planoNintaijutsuH1",
  /planoKamijutsuH1/.test(docs) && /planoNintaijutsuH1/.test(docs));
console.log(`frente1-r37: ${ok}/${total}`);
if (ok !== total) process.exit(1);
