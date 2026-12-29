// Decisao 16 (Ricardo 2026-12-28): "So via pilula" —
// penalidade do Controle de Caloria (LB pp.153-155) so cai
// no caminho da pilula colorida ("se voce usou atraves das
// pilulas coloridas, no final do ultimo turno voce sofrera
// as penalidades", LB p.154). Queima sem pilula encerra sem
// penalidade automatica.
// Antes: desativar modoChou penalizava sempre (verde fatigado,
// amarelo exausto, vermelho teste/inconsciente), mesmo sem
// pilula; so a nota de morte da vermelha olhava viaPilula.
import { readFileSync } from "node:fs";
globalThis.Actor = class {}; globalThis.Item = class {};
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true };
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s, format: (s, d) =>
    s.replace(/\{(\w+)\}/g, (_, k) => d?.[k] ?? "") },
  messages: [], actors: new Map(), scenes: new Map(),
  combats: new Map(), settings: { get: () => false },
  combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {}; globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const cartoes = [];
globalThis.ChatMessage = { getSpeaker: () => ({}),
  create: async (d) => { cartoes.push(d); return d; } };
globalThis.Roll = class { async evaluate() { this.total = 10; return this; } };
const { ShinobiActor } = await import("./module/documents.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };

let seq = 0;
const ator = ({ nivelChou = "verde", viaPilula, vig = 14,
  testePassa = false } = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  const modo = { ativo: true, nivelChou };
  if (viaPilula !== undefined) modo.viaPilula = viaPilula;
  Object.assign(a, { id: `d16-${++seq}`, name: `Ator${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": { modos: { modoChou: modo } } },
    ownership: { gm: 3 }, system: {} });
  a.uuid = `Actor.${a.id}`;
  a.marcadas = []; a.testes = 0;
  a._gravarModos = async (m) => {
    a.flags["shinobi-no-sho"].modos = m; };
  a._marcarCondicao = async (c) => { a.marcadas.push(c); };
  a.atributo = () => vig;
  a.rollAtributo = async () => { a.testes++;
    return { sucesso: testePassa }; };
  game.actors.set(a.id, a); return a;
};
const encerrar = (a, opts = {}) =>
  a._desativarModoInternoSemSync("modoChou", opts);

// Sem pilula: encerra sem penalidade, sem teste, nos 3 niveis.
for (const nivel of ["verde", "amarelo", "vermelho"]) {
  const a = ator({ nivelChou: nivel, viaPilula: false });
  const r = await encerrar(a);
  t(`sem pilula ${nivel}: ok`, r.ok === true);
  t(`sem pilula ${nivel}: nenhuma condicao`, a.marcadas.length === 0);
  t(`sem pilula ${nivel}: nenhum teste de Vigor`, a.testes === 0);
  t(`sem pilula ${nivel}: modo saiu`,
    !a.flags["shinobi-no-sho"].modos.modoChou);
}
// Legado sem viaPilula gravado = sem pilula (so true conta).
{
  const a = ator({ nivelChou: "amarelo" });
  await encerrar(a);
  t("legado sem viaPilula: sem penalidade", a.marcadas.length === 0);
}
// viaPilula forjado nao-true ("true"/1) nao cunha penalidade.
for (const falso of ["true", 1]) {
  const a = ator({ nivelChou: "verde", viaPilula: falso });
  await encerrar(a);
  t(`viaPilula=${JSON.stringify(falso)}: sem penalidade`,
    a.marcadas.length === 0);
}
// Reset de cena sem pilula tambem nao penaliza.
{
  const a = ator({ nivelChou: "vermelho", viaPilula: false });
  await encerrar(a, { silencioso: true, resetCena: true });
  t("reset cena sem pilula: sem penalidade/teste",
    a.marcadas.length === 0 && a.testes === 0);
}
// Via pilula intacto: verde fatigado, amarelo exausto.
{
  const a = ator({ nivelChou: "verde", viaPilula: true });
  await encerrar(a);
  t("pilula verde: fatigado", a.marcadas.join() === "fatigado");
  const b = ator({ nivelChou: "amarelo", viaPilula: true });
  await encerrar(b);
  t("pilula amarelo: exausto", b.marcadas.join() === "exausto");
}
// Via pilula vermelho: teste Vigor Dif 23 / Vigor 16 / morte nota.
{
  const a = ator({ nivelChou: "vermelho", viaPilula: true, vig: 14 });
  cartoes.length = 0;
  await encerrar(a);
  t("pilula vermelho falhou: inconsciente + teste",
    a.marcadas.join() === "inconsciente" && a.testes === 1);
  t("pilula vermelho: nota de morte no cartao",
    cartoes.some((c) => String(c.content).includes("morrerá após 24 horas")));
  const b = ator({ nivelChou: "vermelho", viaPilula: true,
    vig: 14, testePassa: true });
  await encerrar(b);
  t("pilula vermelho passou: so exausto",
    b.marcadas.join() === "exausto" && b.testes === 1);
  const c = ator({ nivelChou: "vermelho", viaPilula: true, vig: 16 });
  await encerrar(c);
  t("pilula vermelho Vigor 16: exausto sem teste",
    c.marcadas.join() === "exausto" && c.testes === 0);
}
// Desativar de novo (ja encerrado) nao penaliza fantasma.
{
  const a = ator({ nivelChou: "verde", viaPilula: true });
  await encerrar(a);
  const r = await encerrar(a);
  t("segundo encerrar: recusa sem nova penalidade",
    r.ok === false && a.marcadas.length === 1);
}
// Texto da ativacao nao promete penalidade sem pilula.
{
  const doc = readFileSync(new URL("./module/documents.mjs",
    import.meta.url), "utf8");
  t("ativacao: penalidade so anunciada via pilula",
    !doc.includes('sustentada (cena)"}; ao encerrar:'));
}
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
