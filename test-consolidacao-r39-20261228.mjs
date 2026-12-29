// Consolidacao R39 — motivos novos da F1 (Defesa Ativa/
// Karamatsu/Tendo/Invocar/asas-cauda, H1 pp.15-16,57,65,69,71)
// vazavam PT cru em en; ganchos F2 p/ F1: Seguir Passo e
// sub-efeito do Impedir Selos (H1 p.78, sem compra propria),
// katana +1 do Iaido (H1 p.77, beneficio geral) entra no
// Yojinbo, fonte do Impedir Selos no executor era 77-78.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [], avisos = [];
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { const m = { ...d,
    update: async () => {} }; cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  } return o;
};
const EN = plano(JSON.parse(ler("./lang/en.json")));
const PT = plano(JSON.parse(ler("./lang/pt-BR.json")));
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => EN[s] ?? s }, messages: cards,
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
  Object.assign(a, { id: `r39c-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      atributos: { for: { valor: extra.forca ?? 6 },
        des: { valor: 8 }, esp: { valor: 10 } },
      pericias: { ocultismo: { valor: 0 },
        concentracao: { valor: 0 }, mecanismos: { valor: 0 } },
      recursos: { chakra: { value: 60, max: 60 },
        vitalidade: { value: 60, max: 60 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  return a;
};
const talento = (id) => ({ id: `t${++seq}`, type: "talento",
  name: id, system: { aptidaoId: id, talentoId: id } });

// 1. Motivos novos da F1 localizam em en (sem PT cru, sem
// placeholder sobrando); PT da chave identico ao de origem.
{
  const casos = [
    "Defender com Técnica só vale contra o uso de um poder inimigo (LB p. 266–267) — exceções: Defesa Ativa da Armadura de Raios ativa e Karamatsu no Mai (H1 p. 65, pp. 15–16).",
    "Pele de Pedra: Defender com Técnica só vale contra o uso de um poder inimigo (LB p. 266–267) — contra ataque físico, só Defesa Ativa/Karamatsu (H1 p. 65, pp. 15–16).",
    "Defesa Ativa só com a Armadura de Raios ativa (H1 p. 65) — ative o modo antes.",
    "Tempo de Descanso do Tendō: faltam 2 turno(s) para voltar a usar técnica do Caminho Deva (H1 p. 71).",
    "Tempo de Descanso do Tendō: faltam 2 turno(s) para voltar a usar técnica do Caminho Deva (H1 p. 71) — nada foi gasto.",
    "Invocar criatura do Caminho Animal usa o Kuchiyose grátis de nível igual ao Rinne Ninpou 7 (H1 p. 69) — nível usado fora disso, nada foi gasto.",
    "Asas do Selo do Céu não bloqueiam ataques originados ou modificados por poderes (H1 p. 57).",
    "Asas/cauda só no Juuinka - Ni ativo com selo do Céu/Terra guardado (H1 p. 57) — nada foi rolado.",
    "Cauda do Selo da Terra exige Força 12 para ser usada (H1 p. 57) — Força efetiva 6, nada foi rolado."
  ];
  for (const motivo of casos) {
    const saida = localizarMotivoExecutor(motivo);
    t(`localiza: ${motivo.slice(0, 42)}...`,
      saida !== motivo && !/\{/.test(saida)
      && !/só vale|faltam|nada foi|exige|não bloqueiam/.test(saida));
  }
  // PT identico: toda chave MotivoExecutor* nova reproduz a
  // origem (conferido pelas chaves usadas acima via pt/en).
  const novas = Object.keys(PT).filter((k) =>
    /MotivoExecutor(DefenderTecnica|DefesaAtivaSemModoFluxo|DescansoTendo|InvocarChikushodo|AsasBloqueioPoder|ArmaNaturalJuuinka)/.test(k));
  t("chaves novas existem em pt e en (9 motivos)",
    novas.length >= 8
    && novas.every((k) => EN[k] && EN[k] !== PT[k]));
}

// 2. Seguir Passo (H1 p.78): sub-efeito do Impedir Selos —
// libera sem item proprio; legado com item segue valendo;
// sem nenhum dos dois recusa nomeando o Impedir Selos.
{
  const soImpedir = ator([talento("impedirSelos")]);
  cards.length = 0;
  t("Seguir Passo libera so com Impedir Selos",
    await soImpedir.rollSeguirPasso() === true
    && cards.at(-1)?.flavor?.includes("Seguir Passo"));
  const legado = ator([talento("seguirPasso")]);
  t("Seguir Passo legado (item proprio) segue valendo",
    await legado.rollSeguirPasso() === true);
  const nenhum = ator([]);
  avisos.length = 0;
  t("sem Impedir nem legado recusa nomeando Impedir Selos",
    await nenhum.rollSeguirPasso() === false
    && /Impedir Selos/.test(avisos.at(-1) ?? ""));
  t("resumoSamurai temSeguirPasso com Impedir Selos",
    soImpedir.resumoSamurai().temSeguirPasso === true);
}

// 3. Fonte do Impedir Selos no executor: H1 p.78 (nao 77-78).
{
  const sem = ator([]);
  avisos.length = 0;
  await sem.rollImpedirSelos();
  t("aviso Impedir Selos cita H1 p. 78",
    /H1 p\. 78/.test(avisos.at(-1) ?? "")
    && !/77–78/.test(avisos.at(-1) ?? ""));
  const com = ator([talento("impedirSelos")]);
  cards.length = 0;
  await com.rollImpedirSelos();
  t("card Impedir Selos cita H1 p. 78",
    /H1 p\. 78/.test(cards.at(-1)?.flavor ?? "")
    && !/77–78/.test(cards.at(-1)?.flavor ?? ""));
}

// 4. Yojinbo + katana do Iaido (H1 p.77): +1 de dano sem
// Ambidestria; com Ambidestria ou sem katana, sem o +1.
{
  const captura = async (items, opts) => {
    const a = ator(items);
    let visto = null;
    a.rollAtaque = async (hab, o) => { visto = o; return {}; };
    await a.rollYojinbo(opts);
    return { a, visto };
  };
  const base = [talento("yojinbo"), talento("iaido")];
  const semKatana = await captura(base, { danoArma: 4 });
  const comKatana = await captura(base,
    { danoArma: 4, katana: true });
  const ambi = await captura([...base, talento("ambidestria")],
    { danoArma: 4, katana: true });
  t("Yojinbo katana sem Ambidestria: dano base +1",
    comKatana.visto.danoBase === semKatana.visto.danoBase + 1
    && /Katana: \+1/.test(comKatana.visto.nota));
  t("Yojinbo katana com Ambidestria: sem o +1",
    ambi.visto.danoBase === semKatana.visto.danoBase);
  t("Yojinbo mantem ajuste +0,5 de grau",
    comKatana.visto.ajusteGrau === 0.5);
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
