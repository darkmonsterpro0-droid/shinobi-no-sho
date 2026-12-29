// Loop R19 Frente 2 (livros) — LB Hijutsus pp.201-207:
// Dokujutsu (revisão GAS pp.8-10 prevalece) + Hachimon Tonkou
// pp.202-207 + Estilo da Lótus p.207. Taijutsu/Gouken pp.207-212
// fora por decisão de Ricardo. Teste reproduzindo antes.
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
const { planoDokujutsu } = await import("./module/automacao.mjs");
const { portaoHachimon, HACHIMON_PORTOES } =
  await import("./module/config.mjs");
const { EFEITOS_HIJUTSU } = await import("./module/efeitos-hijutsu.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };
let seq = 0;
function atorStub({ items = [], flags = {}, system = {},
  effects = [] } = {}) {
  const a = Object.create(ShinobiActor.prototype);
  a.id = `a${++seq}`; a.uuid = `Actor.${a.id}`; a.name = "Teste";
  a.type = "personagem"; a.items = items;
  a.flags = { "shinobi-no-sho": { ...flags } };
  a.effects = new Map(effects.map((e) => [e.id, e]));
  a.system = { atributos: { esp: { valor: 10 }, vig: { valor: 8 } },
    recursos: { chakra: { value: 50, max: 50 },
      vitalidade: { value: 51, max: 51 } },
    recursosEspeciais: {}, claHijutsu: {}, ...system };
  a.update = async (u) => { for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
  a.deleteEmbeddedDocuments = async (_t, ids) => {
    for (const id of ids) a.effects.delete(id); };
  a.createEmbeddedDocuments = async (_t, dados) => {
    for (const d of dados) { const id = `e${++seq}`;
      a.effects.set(id, { id, ...d,
        update: async (u) => Object.assign(a.effects.get(id), u) }); }
    return dados; };
  return a;
}
const hijutsu = (hijutsuId, nivel) => ({ id: `h-${hijutsuId}-${++seq}`,
  type: "hijutsu", name: hijutsuId,
  system: { hijutsuId, nivel, nivelComprado: nivel } });
const vit = (a) => a.system.recursos.vitalidade.value;
const modo = (a) => a.flags["shinobi-no-sho"].modos?.hachimon;

// --- Já correto: Dokujutsu GAS pp.8-10 (prevalece s/ LB 201-202)
const doku = planoDokujutsu({ veneficio: 10, temQuimico: true,
  nivelUsado: 5 });
t("dokujutsu Ven10/Nv5: alcance 30, tamanho 10, Dif veneno 18, "
  + "Dif poder 19, dano 10, fabricação 12 (GAS pp.8-9)",
  doku.alcanceMetros === 30 && doku.tamanhoMetros === 10
  && doku.difVeneno === 18 && doku.difPoder === 19
  && doku.danoBase === 10 && doku.veneficioFabricacao === 12
  && doku.preRequisitoOk === true);
t("dokujutsu 16 efeitos permitidos GAS pp.9-10 (incl. Cegante)",
  doku.efeitosPermitidos.length === 16
  && doku.efeitosPermitidos.includes("cegante")
  && doku.efeitosPermitidos.includes("purificar"));
t("dokujutsu pré-req Venefício 4 + Químico (GAS p.8, não LB 6)",
  planoDokujutsu({ veneficio: 3, temQuimico: false })
    .preRequisitoOk === false
  && planoDokujutsu({ veneficio: 4, temQuimico: true })
    .preRequisitoOk === true);
t("catálogo dokujutsu 2 efeitos; hachimon 10 (poder+8+lotus)",
  EFEITOS_HIJUTSU.dokujutsu.length === 2
  && EFEITOS_HIJUTSU.hachimon.length === 10);

// --- Já correto: tabela dos portões LB pp.205-207
t("portões 1-8 For/Agi/dano/duração do livro",
  HACHIMON_PORTOES.map((p) => p.danoPorTurno
    ?? `${p.danoPorTurnoPorNivel}/nv`).join()
    === "3,2,3,4,5,6,1/nv,0"
  && portaoHachimon(7, 9).forca === 9
  && portaoHachimon(8, 9).forca === 18
  && portaoHachimon(1, 5).duracao === 2
  && portaoHachimon(2, 5).duracao === 5);

// --- BUG 1: liberar gradualmente aumentando (LB p.203) era
// recusado pela trava genérica "já está ativo".
const a = atorStub({ items: [hijutsu("hachimon", 5)] });
const r1 = await a.ativarModo("hachimon", { nivel: 2 });
t("abrir Kyuumon: ok, -2 Vit imediato, 5 turnos (pp.203,206)",
  r1.ok === true && vit(a) === 49 && modo(a)?.turnosRestantes === 5);
const r2 = await a.ativarModo("hachimon", { nivel: 4 });
t("subir p/ Shoumon gradualmente: ok, duração total intacta, "
  + "sem 2º débito no mesmo turno, 1 uso na cena (p.203)",
  r2.ok === true && modo(a)?.nivel === 4
  && modo(a)?.turnosRestantes === 5 && vit(a) === 49
  && a.flags["shinobi-no-sho"].estadoCombate?.hachimonUsosNaCena
    !== 2);
const r3 = await a.ativarModo("hachimon", { nivel: 3 });
t("reduzir gradualmente recusa sem mexer (p.203: fecha todos)",
  r3.ok === false && modo(a)?.nivel === 4 && vit(a) === 49);
const r4 = await a.ativarModo("hachimon", { nivel: 4 });
t("reabrir mesmo portão recusa (já ativo nesse nível)",
  r4.ok === false && modo(a)?.nivel === 4);

// --- BUG 2: Ataque Pesado cobra só turnos FUTUROS (LB
// pp.204-205: 1º turno grau 4 de duração 5; dano dos futuros).
const b = atorStub({ items: [hijutsu("hachimon", 5)] });
await b.ativarModo("hachimon", { nivel: 2 }); // -2, restantes 5
const pesado = await b.ativarAtaquePesado();
t("pesado no 1º turno: grau 4, dano futuro 2x4=8 (não 2x5)",
  pesado.ok === true && pesado.grauMinimo === 4
  && pesado.danoFuturo === 8 && vit(b) === 51 - 2 - 8);
const c = atorStub({ items: [hijutsu("hachimon", 5)] });
await c.ativarModo("hachimon", { nivel: 3 }); // -3
c.flags["shinobi-no-sho"].modos.hachimon.turnosRestantes = 2;
const pesado2 = await c.ativarAtaquePesado();
t("pesado com 2 restantes (1 futuro): grau 1, dano 3x1=3",
  pesado2.ok === true && pesado2.grauMinimo === 1
  && pesado2.danoFuturo === 3 && vit(c) === 51 - 3 - 3);
const d = atorStub({ items: [hijutsu("hachimon", 5)] });
await d.ativarModo("hachimon", { nivel: 3 });
d.flags["shinobi-no-sho"].modos.hachimon.turnosRestantes = 1;
const pesado3 = await d.ativarAtaquePesado();
t("pesado no último turno: 0 futuros, grau 0, dano 0",
  pesado3.ok === true && pesado3.grauMinimo === 0
  && pesado3.danoFuturo === 0 && vit(d) === 51 - 3);

console.log(`frente2-r19: ${ok}/${total}`);
if (ok !== total) process.exit(1);
