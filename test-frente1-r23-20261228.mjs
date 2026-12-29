// Frente 1 R23 2026-12-28 — ganchos R22 no executor:
// (1) rollMagenEfeito: novo genjutsu cancela o anterior sem
//     comparar Dif (LB p.235) removendo condição/vínculo (e
//     secundárias carimbadas); Notar só Fantasma/Compulsão —
//     Aflição sem botão nem rolagem (p.235).
// (2) Consumir multiAlvoSemPenalidadeDif (Desorientar Nv6 sem
//     −(1+n) decisão 18; fórmula vigente intacta nos demais) e
//     repetivelNaCena (efeito bem-sucedido não engana de novo
//     na cena, salvo Êxtase/Atordoar — p.235).
// (3) Exclusivos Bijuu custo 0/null: executor não cunha custo;
//     onde a descrição implica custo não fechado (Armadura
//     "custo normal", Prisão "pagar novamente", Kagenade null
//     "custo do Sensha 1 + Baika"), card nomeia não debitado.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { cards.push(d);
    return { ...d, id: `msg${cards.length}` }; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
globalThis.game = { user: { isGM: true, id: "mestre", targets: [] },
  i18n: { localize: (s) => s }, messages: [],
  actors: new Map(), scenes: new Map(), users: [],
  settings: { get: () => false } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const doc = readFileSync(new URL("./module/documents.mjs",
  import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

let seqEfeito = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u)) {
    let o = a; const p = k.split(".");
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (id, extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id, uuid: `Actor.${id}`, name: id,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { mestre: 3 },
    system: { nivel: 8,
      atributos: { int: { valor: 12 }, esp: { valor: 10 } },
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  a.createEmbeddedDocuments = async (tipo, dados) => dados.map((d) => {
    const e = { ...d, id: `ef${++seqEfeito}` };
    e.delete = async () => { a.effects.delete(e.id); };
    e.update = aplicarUpdate(e);
    a.effects.set(e.id, e); return e; });
  a.deleteEmbeddedDocuments = async (tipo, ids) => {
    for (const i of ids) a.effects.delete(i); return ids; };
  a.aliadosNaCena = () => [];
  a.resiste = false; a.rolagens = 0;
  a.rollTeste = async () => { a.rolagens++;
    return { sucesso: a.resiste, roll: { total: a.resiste ? 30 : 3 } }; };
  return a;
};
const mirar = (...alvos) => {
  game.user.targets = alvos.map((actor) => ({ actor })); };
const condicoes = (a) => [...a.effects.values()]
  .map((e) => e.flags?.["shinobi-no-sho"]?.condicao?.id);

// (1a) Sobreposição: vítima sob Confundir Dif 25; novo Amedrontar
// Dif 15 (menor) aplica e cancela o anterior (LB p.235).
{
  const conj = ator("conj1"), vit = ator("vit1");
  mirar(vit);
  let r = await conj.rollMagenEfeito("confundir", 2,
    { dif: 25, custo: 2 });
  t("confundir aplica confuso com vínculo",
    condicoes(vit).join() === "confuso"
    && vit.vinculosGenjutsu().length === 1);
  r = await conj.rollMagenEfeito("amedrontar", 2,
    { dif: 15, custo: 2 });
  t("novo genjutsu de Dif menor não é barrado pela Dif vigente",
    r.resultados[0].resistiu === false);
  t("anterior removido, só o novo fica",
    condicoes(vit).join() === "assustado"
    && vit.vinculosGenjutsu().length === 1
    && vit.vinculosGenjutsu()[0].vinculo.dif === 15);
  t("resultado nomeia a sobreposição",
    /cancelad/i.test(r.resultados[0].nota ?? ""));
}
// (1b) Secundária carimbada sai junto: Segurar Nv10
// (agarrado+vínculo, indefeso secundária) → Confundir.
{
  const conj = ator("conj2"), vit = ator("vit2");
  mirar(vit);
  await conj.rollMagenEfeito("segurar", 10, { dif: 20, custo: 10 });
  t("segurar Nv10: agarrado+indefeso",
    condicoes(vit).sort().join() === "agarrado,indefeso");
  await conj.rollMagenEfeito("confundir", 2, { dif: 15, custo: 2 });
  t("sobreposição remove secundária órfã (indefeso)",
    condicoes(vit).join() === "confuso");
}
// (1c) Resistiu ao novo: anterior permanece.
{
  const conj = ator("conj3"), vit = ator("vit3");
  mirar(vit);
  await conj.rollMagenEfeito("confundir", 2, { dif: 20, custo: 2 });
  vit.resiste = true;
  const r = await conj.rollMagenEfeito("amedrontar", 2,
    { dif: 15, custo: 2 });
  t("resistiu ao novo: anterior intacto",
    r.resultados[0].resistiu === true
    && condicoes(vit).join() === "confuso");
}
// (1d) Notar em Aflição: card sem botão Notar; rolagem recusada
// sem contar tentativa. Compulsão mantém botão.
{
  const conj = ator("conj4"), vit = ator("vit4");
  mirar(vit);
  const antes = cards.length;
  await conj.rollMagenEfeito("amedrontar", 2, { dif: 15, custo: 2 });
  const cardAfl = cards.slice(antes)
    .find((c) => c.flags?.["shinobi-no-sho"]?.tipo === "genjutsu");
  t("Aflição: card sem botão Notar, com Kai",
    !!cardAfl && !cardAfl.content.includes("data-sns-notar-genjutsu")
    && cardAfl.content.includes("data-sns-kai-genjutsu"));
  const rolAntes = vit.rolagens;
  const rn = await vit.notarGenjutsu();
  t("Aflição: notarGenjutsu recusa sem rolar/contar",
    rn === null && vit.rolagens === rolAntes
    && vit.vinculosGenjutsu()[0].vinculo.tentativasNotar === 0);
  const vit5 = ator("vit5"); mirar(vit5);
  const antes2 = cards.length;
  await conj.rollMagenEfeito("confundir", 2, { dif: 15, custo: 2 });
  const cardComp = cards.slice(antes2)
    .find((c) => c.flags?.["shinobi-no-sho"]?.tipo === "genjutsu");
  t("Compulsão: card mantém botão Notar",
    !!cardComp && cardComp.content.includes("data-sns-notar-genjutsu"));
}
// (2a) Desorientar Nv6 multi-alvo sem penalidade; Nv3 com
// −(1+n) decisão 18; demais efeitos idem −(1+n).
{
  const conj = ator("conj6"), v1 = ator("v61"), v2 = ator("v62");
  mirar(v1, v2);
  let r = await conj.rollMagenEfeito("desorientar", 6,
    { dif: 20, custo: 6 });
  t("Desorientar Nv6: 2 alvos, Dif sem redução (20)",
    r.resultados.length === 2
    && r.resultados.every((x) => x.dif === 20 && !x.assistido));
  const v3 = ator("v63"), v4 = ator("v64"); mirar(v3, v4);
  r = await conj.rollMagenEfeito("desorientar", 3,
    { dif: 20, custo: 3 });
  t("Desorientar Nv3: Dif −(1+2)=17 (decisão 18)",
    r.resultados.length === 2 && r.resultados.every((x) => x.dif === 17));
  const v5 = ator("v65"), v6 = ator("v66"); mirar(v5, v6);
  r = await conj.rollMagenEfeito("confundir", 2,
    { dif: 20, custo: 2 });
  t("Confundir multi: Dif −(1+2)=17 (decisão 18)",
    r.resultados.every((x) => x.dif === 17));
}
// (2b) repetivelNaCena: Confundir bem-sucedido não engana de
// novo na cena (sem rolar); Atordoar/Êxtase repetem; reset de
// cena limpa a marca.
{
  const conj = ator("conj7"), vit = ator("vit7");
  mirar(vit);
  await conj.rollMagenEfeito("confundir", 2, { dif: 15, custo: 2 });
  // libertou (Kai/mesa): condição sai, marca da cena fica
  for (const e of [...vit.effects.values()]) await e.delete();
  const rolAntes = vit.rolagens;
  let r = await conj.rollMagenEfeito("confundir", 2,
    { dif: 15, custo: 2 });
  t("repetir Confundir na cena: não engana, sem rolar/aplicar",
    r.resultados[0].imune === true && vit.rolagens === rolAntes
    && condicoes(vit).length === 0
    && /cena/i.test(r.resultados[0].nota ?? ""));
  r = await conj.rollMagenEfeito("atordoar", 5, { dif: 15, custo: 5 });
  t("Atordoar repetível: aplica", condicoes(vit).includes("atordoado"));
  for (const e of [...vit.effects.values()]) await e.delete();
  r = await conj.rollMagenEfeito("atordoar", 5, { dif: 15, custo: 5 });
  t("Atordoar de novo na cena: aplica outra vez",
    condicoes(vit).includes("atordoado")
    && r.resultados[0].imune !== true);
  t("reset de cena limpa a marca Magen",
    /"magenEfeitosCena"/.test(doc.slice(
      doc.indexOf("flags de rodada"), doc.indexOf("flags de rodada") + 3000)));
}
// (2c) Efeito que a vítima resistiu pode repetir (só o
// bem-sucedido não engana de novo).
{
  const conj = ator("conj8"), vit = ator("vit8");
  mirar(vit); vit.resiste = true;
  await conj.rollMagenEfeito("confundir", 2, { dif: 15, custo: 2 });
  vit.resiste = false;
  const r = await conj.rollMagenEfeito("confundir", 2,
    { dif: 15, custo: 2 });
  t("resistido antes: repetir rola e aplica",
    r.resultados[0].resistiu === false
    && condicoes(vit).join() === "confuso");
}
// Vizinhos: gate do conjurador e trava anti-duplo-clique.
{
  const conj = ator("conj9"), vit = ator("vit9");
  mirar(vit);
  game.user.isGM = false; game.user.id = "estranho";
  const r = await conj.rollMagenEfeito("confundir", 2,
    { dif: 15, custo: 2 });
  t("estranho não usa Magen em ator alheio (gate)",
    r?.ok === false && condicoes(vit).length === 0);
  game.user.isGM = true; game.user.id = "mestre";
  const [a, b] = await Promise.all([
    conj.rollMagenEfeito("confundir", 2, { dif: 15, custo: 2 }),
    conj.rollMagenEfeito("confundir", 2, { dif: 15, custo: 2 })]);
  t("duplo-clique concorrente: só um aplica",
    [a, b].filter((x) => x?.ok && !x.assistido).length === 1
    && vit.vinculosGenjutsu().length === 1);
}
// (3) R24: Armadura/Prisão fecharam custo = nível usado
// (LB p.86) e debitam; Kagenade segue não consta, sem débito.
const itemJin = (nivel, bijuu, modo) => ({ id: "jin1",
  type: "hijutsu", name: "Jinchuuriki",
  system: { hijutsuId: "jinchuuriki", nivel, bijuu,
    modoJinchuuriki: modo, efeitosEscolhidos: [],
    escolhaDefinida: true } });
for (const [nome, nivel, bijuu, modo, metodo] of [
  ["ArmaduraAreia", 3, "ichibi", "presenca", "rollArmaduraAreia"],
  ["PrisaoAreia", 5, "ichibi", "presenca", "rollPrisaoAreia"]]) {
  const a = ator(`bij-${nome}`,
    { items: [itemJin(nivel, bijuu, modo)] });
  const antes = cards.length;
  await a[metodo]();
  const card = cards.slice(antes).at(-1);
  t(`${nome}: debita nível usado e card nomeia custo (R24)`,
    a.system.recursos.chakra.value === 50 - nivel
    && a.system.recursos.vitalidade.value === 40
    && new RegExp(`${nivel} de Chakra|${nivel} chakra`, "i")
      .test(card?.content ?? ""));
}
{
  const a = ator("bij-Kagenade",
    { items: [itemJin(5, "sanbi", "forma")] });
  const antes = cards.length;
  await a.rollKagenade();
  const card = cards.slice(antes).at(-1);
  t("Kagenade: card nomeia custo não fechado/não debitado",
    /não debitou|não consta/i.test(card?.content ?? "")
    && a.system.recursos.chakra.value === 50
    && a.system.recursos.vitalidade.value === 40);
}
// Vizinho: Kai automático Bijuu (H1 p.24) remove vínculo real
// (flags.condicao.genjutsu) + secundária carimbada.
{
  const conj = ator("conj10"), vit = ator("vit10",
    { items: [itemJin(10, "hachibi", "forma")] });
  mirar(vit);
  await conj.rollMagenEfeito("segurar", 10, { dif: 20, custo: 10 });
  const r = await vit.kaiAutomaticoBijuu();
  t("Kai automático Bijuu remove genjutsu+secundária",
    r?.removidas >= 1 && condicoes(vit).length === 0);
}
// Fonte: nota antiga de maior Dif removida do executor.
t("executor sem 'Dif maior prevalece'",
  !doc.includes("Dif maior prevalece"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
