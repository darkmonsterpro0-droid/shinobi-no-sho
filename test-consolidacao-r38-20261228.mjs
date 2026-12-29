// Consolidacao R38 — gancho cruzado F1xF2: planoRinneganH1
// ganhou chikushodo/tendo/gedo (F2, H1 pp.69-75) depois que a
// F1 ligou o gate dos Caminhos pp.67-69; sem consumir, Chikusho-
// do/Tendo/Gedo/Maiores usavam sem pre-requisito. E os motivos
// novos da F1 (Hell Stab/Armadura/Defesa Ativa/Caminho/Arsenal/
// Alterar natureza) vazavam PT cru em en na notificacao.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => ({ ...d, update: async () => {} }) };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  } return o;
};
const EN = plano(JSON.parse(ler("./lang/en.json")));
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => EN[s] ?? s }, messages: [],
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
const { localizarMotivoExecutor } =
  await import("./module/localizar-motivo.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const ator = (items = [], extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r38c-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      atributos: { esp: { valor: extra.esp ?? 10 } },
      pericias: { ocultismo: { valor: extra.ocultismo ?? 0 },
        concentracao: { valor: 0 }, mecanismos: { valor: 0 } },
      recursos: { chakra: { value: 60, max: 60 },
        vitalidade: { value: 60, max: 60 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  return a;
};
const container = (escolhidos = ["rinneganAptidao"],
    escolhaDefinida = true) => ({ id: `c${++seq}`,
  type: "hijutsu", name: "rinnegan",
  system: { hijutsuId: "rinnegan", nivel: 10,
    efeitosEscolhidos: escolhidos, escolhaDefinida } });
const ninpou = (nivel) => ({ id: `n${++seq}`, type: "jutsu",
  name: "Rinne Ninpou",
  system: { poderId: "ninpou", nivel, nivelComprado: nivel } });
const gate = (a, id, nome = id) =>
  a._motivoGateKamijutsuNintaijutsu(container(), { id, nome });

// 1. Caminhos pp.69-75 sem pre-requisito recusam nomeando.
{
  const a = ator();
  t("chikushodo sem Ocultismo 16/Rinne Ninpou 7 recusa",
    /Ocultismo 16/.test(gate(a, "chikushodo", "Chikushōdō"))
    && /Rinne Ninpou 7/.test(gate(a, "chikushodo", "Chikushōdō")));
  t("tendo sem Ocultismo 16/Rinne Ninpou 8 recusa",
    /Ocultismo 16/.test(gate(a, "tendoRepelir", "Tendō"))
    && /Rinne Ninpou 8/.test(gate(a, "tendoRepelir", "Tendō")));
  t("gedo sem Ocultismo 18/Espirito 18 recusa",
    /Ocultismo 18/.test(gate(a, "gedoReceptor", "Gedō"))
    && /Espírito 18/.test(gate(a, "gedoReceptor", "Gedō")));
  for (const id of ["gedoCaminhosMaiores", "gedoNarakaMaior",
      "gedoCaminhoDaVida", "gedoMazo"])
    t(`${id} (Maior) sem Ocultismo 20/Espirito 20 recusa`,
      /Ocultismo 20/.test(gate(a, id)) && /Espírito 20/.test(gate(a, id)));
}
// 2. Com pre-requisito cumprido libera; legado nao cunha.
{
  const a = ator([ninpou(8)], { ocultismo: 20, esp: 20 });
  for (const id of ["chikushodo", "tendoAtrair", "gedoReanimacao",
      "gedoNarakaMaior", "gedoMazo"])
    t(`${id} com pre-requisito libera`, gate(a, id) === "");
  const legado = ator([ninpou(8)], { ocultismo: 20, esp: 20 });
  t("legado sem escolha definida nao cunha Rinnegan",
    legado._motivoGateKamijutsuNintaijutsu(
      container([], false), { id: "chikushodo", nome: "Chikushōdō" }) === "");
  const semRinne = ator([ninpou(8)], { ocultismo: 20, esp: 20 });
  const c = container([]);
  t("escolha definida sem Rinnegan nomeia a falta",
    /Rinnegan/.test(semRinne._motivoGateKamijutsuNintaijutsu(
      c, { id: "gedoReceptor", nome: "Gedō" })));
}
// 3. Motivos novos da F1 localizam em en (sem PT cru).
{
  const casos = [
    "Hell Stab exige Armadura de Raios (aptidão, H1 p. 63) — falta a aptidão na ficha, nada foi gasto.",
    "Armadura de Raios Nv 2 exige Nintaijutsu 6; Espírito 9 (H1 pp. 64–65) — nada foi gasto.",
    "Defesa Ativa só com a Armadura de Raios ativa (H1 p. 65) — ative o modo antes, nada foi gasto.",
    "Defesa Ativa é da Armadura de Raios ativa no Nv 2 (H1 p. 65) — use a sub-ação do nível ativo, nada foi gasto.",
    "Shuradō exige Ocultismo 12; Mecanismos 12 (H1 pp. 67–69) — nada foi gasto.",
    "Arsenal Humano requer Rinne Ninpou 6 (H1 p. 67) — o Rinne Ninpou da ficha está no nível 3, nada foi gasto.",
    "Arsenal Humano usa o Rinne Ninpou até o nível 8 da ficha (H1 p. 67) — nível usado fora disso, nada foi gasto.",
    "Alterar natureza exige o poder Rinne Ninpou anotado na ficha (H1 pp. 65–67) — nada foi gasto."
  ];
  for (const motivo of casos) {
    const saida = localizarMotivoExecutor(motivo);
    t(`localiza: ${motivo.slice(0, 42)}...`,
      saida !== motivo && !/\{/.test(saida)
      && !/nada foi gasto|exige|falta/.test(saida));
  }
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
