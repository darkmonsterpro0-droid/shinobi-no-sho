// Decisão 5 (Ricardo, 2026-12-28): Brisa de Navalha no lugar
// normal da Lâmina de Vento; antes de Fuuton 7 usa a aptidão,
// no 7+ usa o padrão, exceto receber/evoluir sem gastar escolha.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import {
  efeitoComumPorId, planoBrisaDeNavalha, estadoEscolhaPoderComum,
  opcoesEscolhaNivelPoder, previewUsoPoderComum, custoChakraEfeito
} from "./module/config.mjs";
import { planoPassivasH1H2, contextoPassivasH1H2 }
  from "./module/automacao.mjs";

let ok = 0, total = 0;
const t = (nome, fn) => { total++; try { fn(); ok++; console.log("ok", nome); }
  catch (e) { console.log("FAIL", nome, String(e.message).slice(0, 220)); } };
const fonte = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const lamina = efeitoComumPorId("laminaDeVento");

t("plano: sem aptidao ou Fuuton abaixo do pre-requisito nao concede", () => {
  assert.equal(planoBrisaDeNavalha({ temAptidao: false, nivelFuuton: 6, espirito: 10 }), null);
  assert.equal(planoBrisaDeNavalha({ temAptidao: true, nivelFuuton: 4, espirito: 10 }), null);
});

t("plano: Fuuton 5-6 usa aptidao Esp/2", () => {
  assert.deepEqual(
    (({ versao, laminas, danoBase, custoChakra, tier }) =>
      ({ versao, laminas, danoBase, custoChakra, tier }))(
      planoBrisaDeNavalha({ temAptidao: true, nivelFuuton: 6, espirito: 11 })),
    { versao: "aptidao", laminas: 5, danoBase: 15, custoChakra: 6, tier: 0 });
});

t("plano: Fuuton 7+ usa padrao e so concede receber/evoluir", () => {
  const p7 = planoBrisaDeNavalha({ temAptidao: true, nivelFuuton: 7, espirito: 20, nivelUsado: 7 });
  assert.equal(p7.versao, "padrao");
  assert.equal(p7.laminas, 7);
  assert.equal(p7.danoBase, 9);
  assert.equal(p7.custoChakra, 7);
  assert.equal(p7.recebeSemEscolha, true);
  assert.equal(p7.evoluiSemEscolha, false);
  const p10 = planoBrisaDeNavalha({ temAptidao: true, nivelFuuton: 10, espirito: 20, nivelUsado: 8 });
  assert.equal(p10.danoBase, 10);
  assert.equal(p10.custoChakra, 8);
  assert.equal(p10.tier, 1);
  assert.equal(p10.evoluiSemEscolha, true);
});

t("estado: Fuuton 6 com Brisa conhece Lamina sem gastar vaga", () => {
  const e = estadoEscolhaPoderComum("fuuton", {
    nivel: 6, escolhas: [], temBrisaDeNavalha: true });
  assert.ok(e.escolhidos.includes("laminaDeVento"));
  assert.ok(e.conhecidos.includes("laminaDeVento"));
  assert.deepEqual(e.gratuitos, ["laminaDeVento"]);
  assert.equal(e.faltam, 6);
  assert.equal(e.preenchidos, 0);
  assert.ok(!e.acima.includes("laminaDeVento"));
  assert.equal(e.aprendidos.find((a) => a.efeitoId === "laminaDeVento")?.tier, 0);
});

t("estado: sem Brisa nada muda; Fuuton 10 evolui sem vaga", () => {
  const sem = estadoEscolhaPoderComum("fuuton", { nivel: 6, escolhas: [] });
  assert.ok(!sem.escolhidos.includes("laminaDeVento"));
  const e10 = estadoEscolhaPoderComum("fuuton", {
    nivel: 10, escolhas: [], temBrisaDeNavalha: true });
  assert.equal(e10.aprendidos.find((a) => a.efeitoId === "laminaDeVento")?.tier, 1);
  assert.equal(e10.faltam, 10);
});

t("picker: com Brisa nao oferece aprender nem evoluir Lamina", () => {
  const ctx = { aptidoes: [{ id: "brisaDeNavalha" }, { id: "energizar" }],
    efeitosPegos: ["energizar"], atributos: {}, pericias: {}, poderes: {} };
  for (const slot of [7, 10]) {
    const ops = opcoesEscolhaNivelPoder("fuuton", {
      slot, escolhasAnteriores: slot === 10
        ? [{ nivel: 7, efeitoId: "laminaDeVento", tier: 0 }] : [], ctx });
    assert.ok(!ops.some((o) => o.efeitoId === "laminaDeVento"), `slot ${slot}`);
  }
  const sem = opcoesEscolhaNivelPoder("fuuton", { slot: 7,
    escolhasAnteriores: [], ctx: { ...ctx, aptidoes: [] } });
  assert.ok(sem.some((o) => o.efeitoId === "laminaDeVento" && o.tier === 0));
});

t("preview/custo: antes do 7 exibe e cobra aptidao", () => {
  const pv = previewUsoPoderComum(lamina, { comprado: 6, espirito: 11,
    poderDonoId: "fuuton", brisaDeNavalha: true });
  assert.equal(pv.nivelUsado, 6);
  assert.equal(pv.minimo, 6);
  assert.equal(pv.chakra, 6);
  assert.equal(pv.danoBase, 15);
  assert.equal(pv.brisaVersao, "aptidao");
  assert.equal(pv.laminas, 5);
  assert.equal(custoChakraEfeito(lamina, 6,
    { brisaDeNavalha: true, comprado: 6, espirito: 11 }), 6);
});

t("preview/custo: no 7+ volta ao padrao mesmo com aptidao", () => {
  const pv = previewUsoPoderComum(lamina, { nivelUsado: 7, comprado: 10,
    espirito: 20, poderDonoId: "fuuton", brisaDeNavalha: true });
  assert.equal(pv.chakra, 7);
  assert.equal(pv.danoBase, 9);
  assert.equal(pv.brisaVersao, "padrao");
  assert.equal(custoChakraEfeito(lamina, 7,
    { brisaDeNavalha: true, comprado: 10, espirito: 20 }), 7);
  const sem = previewUsoPoderComum(lamina, { nivelUsado: 7, comprado: 7,
    espirito: 20, poderDonoId: "fuuton" });
  assert.equal(sem.chakra, 7);
  assert.equal(sem.danoBase, 9);
  assert.equal(sem.brisaVersao, null);
});

const atorBrisa = (nivelFuuton) => ({ items: [
  { type: "hijutsu", system: { hijutsuId: "tessenjutsu",
    efeitosEscolhidos: ["brisaDeNavalha"] } },
  ...(nivelFuuton ? [{ type: "jutsu", system: { poderId: "fuuton",
    efeitoId: "", nivelComprado: nivelFuuton } }] : [])
] });
const passivas = (a, uso) =>
  planoPassivasH1H2(a, contextoPassivasH1H2(a, uso));

t("passiva: Fuuton 6 soma delta da aptidao sem cena declarada", () => {
  const p = passivas(atorBrisa(6), { origemId: "fuuton",
    efeitoId: "laminaDeVento", nivelUsado: 6, espirito: 10 });
  // base comum no executor: 6+2=8; aptidao: 5 laminas x3=15.
  assert.equal(p.totais.danoBase, 7);
});

t("passiva: Fuuton 7+ nao soma aptidao nem com cena forjada", () => {
  for (const nivelFuuton of [7, 10]) {
    const p = passivas(atorBrisa(nivelFuuton), { origemId: "fuuton",
      efeitoId: "laminaDeVento", nivelUsado: nivelFuuton, espirito: 20,
      cena: { brisaNavalha: true } });
    assert.equal(p.totais.danoBase ?? 0, 0, `Fuuton ${nivelFuuton}`);
  }
});

t("passiva: sem Fuuton relido nao cunha versao da aptidao", () => {
  const p = passivas(atorBrisa(0), { origemId: "fuuton",
    efeitoId: "laminaDeVento", nivelUsado: 6, espirito: 10,
    cena: { brisaNavalha: true } });
  assert.equal(p.totais.danoBase ?? 0, 0);
});

t("integracao: posse relida alimenta estado/preview/executor/HUD/ficha", () => {
  const docs = fonte("./module/documents.mjs");
  const hud = fonte("./module/hud/combat-hud.mjs");
  const ficha = fonte("./module/sheets/actor-sheet.mjs");
  const dialogo = fonte("./module/dialogo-poder.mjs");
  assert.match(docs, /_temBrisaDeNavalha\(\)/);
  assert.match(docs, /temBrisaDeNavalha: this\._temBrisaDeNavalha\(\)/);
  assert.match(docs, /brisaDeNavalha: temBrisaDeNavalha/);
  assert.match(hud, /brisaDeNavalha: actor\?\._temBrisaDeNavalha\?\.\(\) === true/);
  assert.match(hud, /temBrisaDeNavalha: actor\?\._temBrisaDeNavalha\?\.\(\) === true/);
  assert.match(ficha, /brisaDeNavalha: this\.actor\._temBrisaDeNavalha\?\.\(\) === true/);
  assert.match(dialogo, /brisaDeNavalha: actor\._temBrisaDeNavalha\?\.\(\) === true/);
});

t("integracao: ficha injeta linha sem item e nao oferece remover", () => {
  const ficha = fonte("./module/sheets/actor-sheet.mjs");
  const tpl = fonte("./templates/actor/poderes.hbs");
  assert.match(ficha, /semItemMaterializado/);
  assert.match(tpl, /data-efeito-id="\{\{jutsu\.system\.efeitoId\}\}"/);
  assert.match(tpl, /\{\{#unless jutsu\.semRemover\}\}/);
});

t("i18n: rotulo da versao da aptidao existe pt=en", () => {
  const pt = JSON.parse(fonte("./lang/pt-BR.json"));
  const en = JSON.parse(fonte("./lang/en.json"));
  assert.ok(pt.SHINOBI.Loc.BrisaNavalhaAptidao);
  assert.ok(en.SHINOBI.Loc.BrisaNavalhaAptidao);
});

console.log(`${ok}/${total}`);
if (ok < total) process.exit(1);
