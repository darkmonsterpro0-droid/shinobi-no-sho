// Frente 1 R40 2026-12-28 — consumir planoSamuraiH1/
// planoSenninkaH1 no executor (liberacao %, bonus continuo
// H1 pp.75-82), categoria Especialista Defesa Ativa/
// Karamatsu fonte unica, vizinhos gate/trava/rollback.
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

// ---- R40 ----
const fonte = ler("./module/documents.mjs");
const senninka = (nivel = 6) => container("senninka", nivel,
  ["senninkaNivel1", "senninkaNivel5"]);
const flag = (a, n) => a.flags["shinobi-no-sho"][n];

// 1. Liberacao % pelo plano (H1 pp.80-81): parcial ate metade,
// movimento acima; custo 1/nivel liberado; forjado recusa.
{
  const a = ator([senninka(6)]);
  t("liberarSenninka existe", typeof a.liberarSenninka === "function");
  if (typeof a.liberarSenninka === "function") {
    const r1 = await a.liberarSenninka({ nivelLiberado: 3 });
    t("liberar 3/6 = 75% parcial custo 3",
      r1?.ok === true && r1.percentual === 75
      && r1.acao === "parcial" && chakra(a) === 77
      && flag(a, "senninkaLiberado")?.nivelLiberado === 3);
    const r2 = await a.liberarSenninka({ nivelLiberado: 4 });
    t("liberar 4/6 = 100% movimento custo 4",
      r2?.ok === true && r2.percentual === 100
      && r2.acao === "movimento" && chakra(a) === 73);
    const antes = chakra(a);
    const r3 = await a.liberarSenninka({ nivelLiberado: 99 });
    t("liberar acima do nivel recusa sem gastar",
      r3?.ok === false && chakra(a) === antes);
    const r4 = await a.liberarSenninka({ nivelLiberado: true });
    t("liberar nivel forjado (boolean) recusa sem gastar",
      r4?.ok === false && chakra(a) === antes);
  }
}
// 2. Segundo estagio (Nv5+, H1 p.81): +2, continuo incluso fora
// do limite de pagos, repetir continuo recusa, continuo nao
// expira no inicio do turno (pagos expiram).
{
  const a = ator([senninka(6)]);
  if (typeof a.liberarSenninka === "function") {
    const semEscolha = await a.liberarSenninka(
      { nivelLiberado: 4, segundoEstagio: true });
    t("segundo estagio sem continuo escolhido recusa sem gastar",
      semEscolha?.ok === false && chakra(a) === 80);
    const parcial = await a.liberarSenninka(
      { nivelLiberado: 2, segundoEstagio: true,
        continuoId: "durezaCorpo" });
    t("segundo estagio sem Primeiro completo recusa",
      parcial?.ok === false && chakra(a) === 80);
    const r = await a.liberarSenninka(
      { nivelLiberado: 4, segundoEstagio: true,
        continuoId: "durezaCorpo" });
    t("segundo estagio custo 4+2, continuo gravado",
      r?.ok === true && chakra(a) === 74
      && flag(a, "senninkaLiberado")?.continuoId === "durezaCorpo"
      && (flag(a, "senninkaBonusAtivos") ?? [])
        .includes("durezaCorpo"));
    const repete = await a.usarBonusSenninka("durezaCorpo");
    t("pagar continuo ja ativo recusa sem gastar",
      repete?.ok === false && chakra(a) === 74);
    for (const b of ["forca", "precisaoAtaque", "precisaoDefesa",
      "dificuldadeTecnica"]) await a.usarBonusSenninka(b);
    t("4 pagos + continuo coexistem (continuo fora do limite)",
      (flag(a, "senninkaBonusAtivos") ?? []).length === 5
      && chakra(a) === 70);
    const quinto = await a.usarBonusSenninka("danoBase");
    t("5o pago recusa no limite 4", quinto?.ok === false);
  } else t("segundo estagio (sem executor)", false);
}
// 3. Ganho Chakra +3/nivel vem do plano, nao copiado.
t("ganho chakraCena consome planoSenninkaH1",
  /chakraCenaGanho/.test(fonte) && !/const ganho = 3 \* nivel/.test(fonte));
t("executor consome planoSamuraiH1 e planoSenninkaH1",
  /planoSamuraiH1\(/.test(fonte) && /planoSenninkaH1\(/.test(fonte));
// 4. Rollback bonus: flag falha devolve o chakra.
{
  const a = ator([senninka(6)]);
  a._setFlagAptidao = async () => { throw new Error("flag"); };
  let erro = null;
  try { await a.usarBonusSenninka("forca"); } catch (e) { erro = e; }
  t("bonus flag falha: chakra devolvido (retry nao paga 2x)",
    chakra(a) === 80);
}
// 5. Lamina de Chakra: gate dono/mestre (vizinhos tem).
{
  const a = ator([talento("sabreSamurai")]);
  a.ownership = {};
  game.user = { isGM: false, id: "outro", active: true,
    targets: new Set() };
  const r = await a.rollLaminaChakra();
  game.user = gm;
  t("lamina sem dono/mestre recusa sem gastar",
    r === false && chakra(a) === 80
    && flag(a, "laminaChakraAtiva") !== true);
}
// 6. Especialista Defesa Ativa/Karamatsu: categoria exposta na
// validacao (fonte unica), bonus relido.
{
  const a = ator([containerCla("kaguya", 5,
      ["karamatsuNoMai", "armaduraOssea", "artesaoDeOssos"]),
    talento("karamatsuNoMai"), talento("artesaoDeOssos"),
    talento("armaduraOssea")], { vig: 10 });
  const chave = a.tecnicasDefensivasCompradas()
    .find((x) => x.efeitoId === "karamatsuNoMai")?.chave;
  const v = a.validarTecnicaDefensiva(chave, { contraPoder: false });
  t("validacao expoe categoria Especialista Shikotsumyaku (decisao 28)",
    v.valida === true
    && JSON.stringify(v.categoriasEspecialistaCc)
      === JSON.stringify(["shikotsumyaku"])
    && typeof v.bonusEspecialistaCc === "number");
}
// 7. Defender com Tecnica direto: card/rolagem falha devolve.
t("defender direto tem rollback do custo",
  /_rollDefenderComTecnicaInterno[\s\S]{0,4000}_devolverRecursoDelta/
    .test(fonte.slice(fonte.indexOf("_rollDefenderComTecnicaInterno"))));
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
