import assert from "node:assert";
import { planoComandarParceiro } from "./module/automacao-planos.mjs";
import { planoConsequenciaRestrito, ajustarConsequenciaPorImunidades }
  from "./module/restritos-consequencia.mjs";
import { avisosPoderesIdentidadeNivel } from "./module/config.mjs";
let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 160)); } };

// (1) Comandar Parceiro LB p.269: declaração, sem contar ações.
t("declaracao 2 padroes divide base/fixo p/ cima, dreno intacto", () => {
  const p = planoComandarParceiro({ acoesPadraoDeclaradas: 2,
    danoBase: 7, danoFixo: 5, drenoChakra: 4 });
  assert.equal(p.divisorDano, 2); assert.equal(p.danoBase, 4);
  assert.equal(p.danoFixo, 3); assert.equal(p.drenoChakra, 4); });
t("declaracao 3 padroes divide por 3", () => {
  const p = planoComandarParceiro({ acoesPadraoDeclaradas: 3, danoBase: 7 });
  assert.equal(p.divisorDano, 3); assert.equal(p.danoBase, 3); });
t("sem declaracao nao divide (sistema nao conta acoes)", () => {
  const p = planoComandarParceiro({ danoBase: 7 });
  assert.equal(p.divisorDano, 1); assert.equal(p.danoBase, 7);
  assert.equal(p.declarado, false); });
t("isento declarado nao divide (clone de oleo H1 p.13-14)", () => {
  const p = planoComandarParceiro({ acoesPadraoDeclaradas: 2,
    danoBase: 7, isento: true });
  assert.equal(p.divisorDano, 1); assert.equal(p.danoBase, 7); });
t("legado numerico preservado", () => {
  assert.equal(planoComandarParceiro(1).divisorDano, 2);
  assert.equal(planoComandarParceiro(0).divisorDano, 1); });

// (2) Imunidades no plano de consequência.
const planoDano = () => planoConsequenciaRestrito("mei", "ondaQueimante",
  { comprado: 6, nivelUsado: 6, espirito: 10 });
t("suika imune dano suiton, secundarios ficam", () => {
  const base = planoConsequenciaRestrito("hozuki", "afogar",
    { comprado: 6, nivelUsado: 6, espirito: 10 });
  const p = ajustarConsequenciaPorImunidades(base,
    { passivasAlvo: ["suika"], origemId: "hozuki", efeitoId: "afogar",
      elemento: "suiton", sufocamentoAfogamento: true });
  assert.equal(p.sufocamento, null);
  assert.ok(!p.condicoes.some((c) => c.id === "sufocamento")); });
t("suika metade dano base katon p/ cima", () => {
  const p = ajustarConsequenciaPorImunidades(planoDano(),
    { passivasAlvo: ["suika"], elemento: "katon" });
  assert.equal(p.danoBase, Math.ceil(planoDano().danoBase / 2)); });
t("suika dobro dano base raiton", () => {
  const p = ajustarConsequenciaPorImunidades(planoDano(),
    { passivasAlvo: ["suika"], elemento: "raiton" });
  assert.equal(p.danoBase, planoDano().danoBase * 2); });
t("sensibilidade auditiva anula exclusivo ototon inteiro", () => {
  const base = planoConsequenciaRestrito("jingokuon", "explosaoSonora",
    { comprado: 7, nivelUsado: 7, espirito: 10 });
  const p = ajustarConsequenciaPorImunidades(base,
    { passivasAlvo: ["sensibilidadeAuditiva"], origemId: "jingokuon",
      efeitoId: "explosaoSonora" });
  assert.equal(p.danoFixo, 0); assert.deepEqual(p.condicoes, []);
  assert.equal(p.resistencia, null); });
t("surdo imune exclusivo ototon (H2 p.50-51)", () => {
  const base = planoConsequenciaRestrito("jingokuon", "badalarDoSino",
    { comprado: 6, nivelUsado: 6, espirito: 10 });
  const p = ajustarConsequenciaPorImunidades(base,
    { origemId: "jingokuon", efeitoId: "badalarDoSino", alvoSurdo: true });
  assert.deepEqual(p.condicoes, []); });
t("armadura ossea veta fratura; shurado veta flanqueado no bloqueio", () => {
  const base = { ...planoDano(), condicoes: [{ id: "fratura" },
    { id: "flanqueado" }, { id: "caido" }] };
  const p = ajustarConsequenciaPorImunidades(base,
    { passivasAlvo: ["armaduraOssea", "shurado"],
      defesaBloqueio: true, bracosShurado: true });
  assert.deepEqual(p.condicoes.map((c) => c.id), ["caido"]); });
t("transmissao visual veta finta/flanco, super-acelerada passa", () => {
  const base = { ...planoDano(), condicoes: [{ id: "fintado" },
    { id: "flanqueado" }] };
  const ctx = { passivasAlvo: ["transmissaoVisual"],
    transmissaoVisualAtiva: true, vinculadoVeOrigem: true };
  assert.deepEqual(ajustarConsequenciaPorImunidades(base, ctx)
    .condicoes, []);
  assert.deepEqual(ajustarConsequenciaPorImunidades(base,
    { ...ctx, fintaSuperAcelerada: true }).condicoes.map((c) => c.id),
    ["fintado"]); });

// (3) Restrição de elemento + Samurai: aviso na validação existente.
const item = (type, system, name = "x") => ({ type, system, name });
t("suika + katon comprado avisa restricao (H1 p.10-12)", () => {
  const avisos = avisosPoderesIdentidadeNivel({ nc: 20, espirito: 12,
    items: [item("jutsu", { efeitoRestritoId: "suika", origemId: "hozuki",
        origemTipo: "cla" }, "Suika"),
      item("jutsu", { poderId: "katon", nivelComprado: 4 }, "Katon"),
      item("jutsu", { poderId: "suiton", nivelComprado: 4 }, "Suiton")] });
  assert.ok(avisos.some((a) => /Restrição de Elemento/.test(a)
    && /Katon/.test(a)), avisos.join(" | ")); });
t("yuki hyouton + suiton/fuuton nao avisa, raiton avisa", () => {
  const base = [item("hijutsu", { claId: "yuki" }, "Yuki"),
    item("jutsu", { poderId: "suiton", nivelComprado: 4 }, "Suiton"),
    item("jutsu", { poderId: "fuuton", nivelComprado: 4 }, "Fuuton")];
  const sem = avisosPoderesIdentidadeNivel({ nc: 20, espirito: 12, items: base });
  assert.ok(!sem.some((a) => /Restrição de Elemento/.test(a)), sem.join(" | "));
  const com = avisosPoderesIdentidadeNivel({ nc: 20, espirito: 12,
    items: [...base, item("jutsu", { poderId: "raiton", nivelComprado: 4 }, "Raiton")] });
  assert.ok(com.some((a) => /Restrição de Elemento/.test(a)), com.join(" | ")); });
t("samurai + poder comum comprado avisa (H1 p.75)", () => {
  const avisos = avisosPoderesIdentidadeNivel({ nc: 20, espirito: 12,
    items: [item("hijutsu", { hijutsuId: "samurai" }, "Samurai"),
      item("jutsu", { poderId: "katon", nivelComprado: 4 }, "Katon")] });
  assert.ok(avisos.some((a) => /Samurai/.test(a) && /poder comum/i.test(a)),
    avisos.join(" | ")); });
console.log(`${ok}/${total}`); if (ok < total) process.exit(1);
