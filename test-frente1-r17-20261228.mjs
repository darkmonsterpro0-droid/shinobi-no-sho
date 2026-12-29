// Frente 1 R17 2026-12-28 — ganchos R16 do lado executor.
// Livro conferido no PDF (LB, offset 0, pp.174-180):
// 1. Vontade do Fogo (p.174): até 2 Kage Bunshin verdadeiros,
//    Vit 1/5, Duro de Matar neles, nenhum outro clone na cena.
//    planoClone já consome vontadeDoFogo (R16), executor não
//    passava — teto/recusa não valiam no clique.
// 2. Maximizar (p.175): escolha Mokuton/Suiton na compra;
//    Potencializar no elemento escolhido = todos os benefícios.
//    resolverMetaTecnica consome ctx.maximizarPoder (R16),
//    executor não passava — e card/ctx forjado não pode cunhar:
//    recalcula da ficha/posse em _previa/_consumirMetaTecnica.
// 3. Shin Susenju (p.179): 5 Chakra Senjutsu (não comum),
//    Modo Eremita + Golem Nv10, Flechas Nv9 + Maximizar.
//    Preview não debitava comum (R16); ninguém debitava os 5.
// 4. Mokuton (p.176): Doton e Suiton 1 grátis, Canhão deles
//    com nível de Mokuton, evoluir separado, restrição de
//    elemento (só Mokuton/Suiton/Doton).
// 5. Vizinhos: usarCriacaoLivre posta card sem trava (duplo
//    clique duplica); repararMarionete grava+posta sem trava.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
globalThis.ChatMessage = { getSpeaker: () => ({}) };
globalThis.Roll = class {};
globalThis.ui = { notifications: { warn() {}, info() {} } };
globalThis.game = { user: { isGM: true },
  i18n: { localize: (s) => s }, messages: [],
  actors: new Map(), scenes: new Map(),
  settings: { get: () => false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: {} };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};
function atorStub({ items = [], flags = {}, system = {} } = {}) {
  const a = Object.create(ShinobiActor.prototype);
  a.id = "a1"; a.uuid = "Actor.a1"; a.name = "Teste";
  a.type = "personagem"; a.items = items;
  a.flags = { "shinobi-no-sho": flags };
  a.system = { recursos: { chakra: { value: 50, max: 50 },
      vitalidade: { value: 51, max: 51 } },
    recursosEspeciais: { senjutsu: { value: 7, max: 10 } },
    claHijutsu: {}, ...system };
  a.pericia = () => 0; a.atributo = () => 10;
  a.modoAtivo = () => false;
  a.update = async (u) => { for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
  return a;
}
const talento = (aptidaoId, extra = {}) => ({ id: `i-${aptidaoId}`,
  type: "talento", name: aptidaoId,
  system: { aptidaoId, nivel: 1, ...extra } });
const container = (claId, efeitosEscolhidos, nivel = 8, extra = {}) =>
  ({ id: `c-${claId}`, type: "hijutsu", name: claId,
    system: { claId, nivel, efeitosEscolhidos,
      escolhaDefinida: true, ...extra } });
const poderComum = (poderId, nivelComprado) =>
  ({ id: `p-${poderId}`, type: "jutsu", name: poderId,
    system: { poderId, efeitoId: "", nivelComprado } });

// 1. Vontade: executor passa vontadeDoFogo ao planoClone (2x:
// criação nova + retomada não paga) e Duro de Matar vale p/
// quem tem Vontade no container (concessão p.174).
const clones = trecho(doc, "async _criarClonesInterno(",
  "async dispensarClones(");
t("criarClones passa vontadeDoFogo da posse ao planoClone (p.174)",
  (clones.match(/vontadeDoFogo:/g) ?? []).length >= 2
  && clones.includes("_temEfeitoEscolhido(\"vontadeDoFogo\")"));
const sarutobi = atorStub({ items: [
  container("sarutobi", ["vontadeDoFogo"])] });
t("posse Vontade no container provada (não só talento)",
  sarutobi._temEfeitoEscolhido?.("vontadeDoFogo") === true);
t("Duro de Matar grátis da Vontade no container (p.174)",
  sarutobi.temAptidao("duroDeMatar") === true);
t("sem Vontade, sem Duro cunhado",
  atorStub().temAptidao("duroDeMatar") === false);

// 2. Maximizar no clique: Potencializar armado (opção dano)
// em técnica Senju (Mokuton) com área+alcance = todos juntos.
const metaFlags = { metaAtivas: [{ id: "potencializar",
  opcao: "dano" }] };
const ctxMeta = { custo: 5, poderId: "senju",
  efeitoId: "daijurin", dano: true, temArea: true,
  temAlcanceDistancia: true, duracao: "Instantânea" };
const senjuMax = atorStub({ flags: metaFlags, items: [
  container("senju", ["maximizar", "mokuton"], 8)] });
const previa = senjuMax._previaMetaTecnica(ctxMeta);
t("Maximizar Mokuton: dano+1, área x2, alcance x2 juntos (p.175)",
  previa.danoBaseDelta === 1 && previa.areaMultiplicador === 2
  && previa.alcanceMultiplicador === 2);
const semMax = atorStub({ flags: metaFlags, items: [
  container("senju", ["mokuton"], 8)] });
const previaSem = semMax._previaMetaTecnica(
  { ...ctxMeta, maximizarPoder: "senju" });
t("ctx forjado sem posse não cunha Maximizar",
  previaSem.areaMultiplicador === 1
  && previaSem.alcanceMultiplicador === 1);
const suitonMax = atorStub({ flags: metaFlags, items: [
  talento("maximizar", { escolha: { tipo: "maximizarPoder",
    valor: "suiton" } }), poderComum("suiton", 6),
  container("senju", ["mokuton"], 8)] });
const previaSuiton = suitonMax._previaMetaTecnica(
  { ...ctxMeta, poderId: "suiton", efeitoId: "canhao" });
t("escolha gravada Suiton vale no Suiton (p.175)",
  previaSuiton.areaMultiplicador === 2
  && previaSuiton.alcanceMultiplicador === 2);
const previaSuitonSenju = suitonMax._previaMetaTecnica(ctxMeta);
t("escolha Suiton não vaza p/ Mokuton/Senju",
  previaSuitonSenju.areaMultiplicador === 1);
const ambosMax = atorStub({ flags: metaFlags, items: [
  talento("maximizar"), poderComum("suiton", 6),
  container("senju", ["mokuton"], 8)] });
t("Maximizar c/ Mokuton+Suiton sem escolha gravada não cunha",
  ambosMax._previaMetaTecnica(ctxMeta).areaMultiplicador === 1);

// 3. Shin: débito dos 5 CS no fluxo restrito, recusa nomeando
// custo/página, rollback, nunca chakra comum no lugar.
const restrito = trecho(doc, "async _usarEfeitoClaHijutsuInterno(",
  "async usarEfeitoPk(");
t("Shin cobra 5 Chakra Senjutsu no pagamento (p.179)",
  restrito.includes("senpouShinSusenju")
  && restrito.includes("custoSenjutsu")
  && restrito.includes("gastarRecursoEspecial(\"senjutsu\""));
t("recusa sem saldo nomeia 5 Chakra Senjutsu + página",
  restrito.includes("erroSenjutsu")
  && /Chakra Senjutsu insuficientes.*5.*179/.test(restrito));
t("rollback devolve senjutsu (delta conhece o recurso)",
  trecho(doc, "async _devolverRecursoDeltaInterno(",
    "async pagarVitalidade(").includes("senjutsu"));
t("meta do Shin enxerga dano/área/alcance+custo CS (Maximizar p.179)",
  (restrito.match(/senpouShinSusenju" \? 5 : 0/g) ?? []).length >= 1
  && restrito.includes("custo + custoSenjutsu")
  && (restrito.match(/efeitoId === "senpouShinSusenju"/g) ?? [])
    .length >= 3);
const devolve = atorStub();
await devolve._devolverRecursoDelta({ senjutsu: 5 });
t("devolver delta senjutsu soma com teto no máximo (7+5→10)",
  devolve.system.recursosEspeciais.senjutsu.value === 10);

// 4. Concessão Mokuton (p.176): nível derivado, sem item novo.
const mokuton = atorStub({ items: [
  container("senju", ["mokuton"], 8)] });
t("Doton 1 grátis derivado do Mokuton (p.176)",
  mokuton.nivelPoderComum("doton") === 1);
t("Suiton 1 grátis derivado do Mokuton (p.176)",
  mokuton.nivelPoderComum("suiton") === 1);
t("Katon não é concedido (restrição de elemento, p.176)",
  mokuton.nivelPoderComum("katon") === 0);
const mokutonSuiton3 = atorStub({ items: [
  container("senju", ["mokuton"], 8), poderComum("suiton", 3)] });
t("Suiton evoluído separado vale o maior (3 > 1 grátis)",
  mokutonSuiton3.nivelPoderComum("suiton") === 3);
t("nível Mokuton lido do container (Canhão Doton/Suiton)",
  mokuton._nivelMokuton?.() === 8);
t("sem Mokuton, sem concessão",
  atorStub().nivelPoderComum("doton") === 0);
const usoComum = trecho(doc, "const comprado = typeof actor.nivelPoderComum",
  "const grupo = typeof actor.gruposPoderes");
t("Canhão Doton/Suiton usa nível Mokuton no comprado (p.176)",
  usoComum.includes("_nivelMokuton") && usoComum.includes("canhao"));
t("compra de outro elemento avisa restrição Mokuton (p.176)",
  trecho(doc, "async _atualizarPoderInterno(",
    "async sincronizarTecnicas(").includes("Restrição de Elemento"));

// 5. Vizinhos: trava anti-duplo-clique.
let cards = 0;
ShinobiActor._criarMensagemChat = async () => { cards++;
  await new Promise((r) => setTimeout(r, 10)); };
const criador = atorStub();
const [r1, r2] = await Promise.all([
  criador.usarCriacaoLivre({}), criador.usarCriacaoLivre({})]);
t("usarCriacaoLivre duplo clique posta 1 card só",
  cards === 1 && [r1, r2].filter((r) => r.ok).length === 1);
const marionete = Object.assign(
  Object.create(ShinobiActor.prototype),
  { id: "m1", uuid: "Actor.m1", type: "marionete",
  name: "Marionete", system: { marionete: { mecanismos: 1,
    tamanho: "Média", absorcaoAtual: 0 } },
  update: async function (u) {
    this.system.marionete.absorcaoAtual =
      u["system.marionete.absorcaoAtual"];
    await new Promise((r) => setTimeout(r, 10)); } });
cards = 0;
const marionetista = atorStub();
await Promise.all([marionetista.repararMarionete(marionete),
  marionetista.repararMarionete(marionete)]);
t("repararMarionete duplo clique posta 1 card só", cards === 1);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
