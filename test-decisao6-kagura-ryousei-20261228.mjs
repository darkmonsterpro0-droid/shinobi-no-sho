// Decisão 6 (Ricardo, 2026-12-28): Kagura sem custo mesmo;
// Senpou Ryousei custo = custo da invocação (GAS p.20, print).
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { planoSenjutsuRestrito } from "./module/automacao.mjs";
import { custoChakraKuchiyose, ncMaximoKuchiyose }
  from "./module/config.mjs";

let ok = 0, total = 0;
const t = (nome, fn) => { total++; try { fn(); ok++; console.log("ok", nome); }
  catch (e) { console.log("FAIL", nome, String(e.message).slice(0, 240)); } };
const fonte = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ry = (o = {}) => planoSenjutsuRestrito("senpouRyouseiNoJutsu",
  { nivelKuchiyose: 7, nivelSenjutsu: 1, vigor: 11, espirito: 10,
    criaturas: [{ nc: 14 }], ...o });

t("Ryousei 1 criatura NC14: custo da invocacao 14 (Kuchiyose usado 7)", () => {
  const p = ry();
  assert.equal(p.ok, true, p.avisos.join(" "));
  assert.equal(p.nivelUsadoInvocacao, 7);
  assert.equal(p.custoChakra, custoChakraKuchiyose(7));
  assert.equal(p.custoChakra, 14);
  assert.ok(ncMaximoKuchiyose(7, 1) >= 14);
  assert.match(p.linhas.join(" "), /custo da invocacao/i);
  assert.doesNotMatch(p.linhas.join(" "), /nao consta|não consta/i);
});

t("Ryousei NC15-16 sobe usado p/ 8 e cobra 16; NC17 usado 9 cobra 18", () => {
  assert.equal(ry({ nivelKuchiyose: 8, criaturas: [{ nc: 15 }] }).custoChakra, 16);
  assert.equal(ry({ nivelKuchiyose: 8, criaturas: [{ nc: 16 }] }).custoChakra, 16);
  const p17 = ry({ nivelKuchiyose: 9, criaturas: [{ nc: 17 }] });
  assert.equal(p17.nivelUsadoInvocacao, 9);
  assert.equal(p17.custoChakra, 18);
});

t("Ryousei 2 criaturas NC14 (Nv2): teto -2 pede usado 8, cobra 16", () => {
  const p = ry({ nivelKuchiyose: 8, nivelSenjutsu: 2,
    criaturas: [{ nc: 14 }, { nc: 14 }] });
  assert.equal(p.ok, true, p.avisos.join(" "));
  assert.equal(p.nivelUsadoInvocacao, 8);
  assert.equal(p.custoChakra, 16);
  assert.ok(ncMaximoKuchiyose(8, 2) >= 14);
});

t("Ryousei sem Kuchiyose p/ o NC recusa nomeando, sem custo chutado", () => {
  const p = ry({ nivelKuchiyose: 7, criaturas: [{ nc: 16 }] });
  assert.equal(p.ok, false);
  assert.match(p.avisos.join(" "), /Kuchiyose 8/);
  const p2 = ry({ nivelKuchiyose: 7, nivelSenjutsu: 2,
    criaturas: [{ nc: 14 }, { nc: 14 }] });
  assert.equal(p2.ok, false);
  assert.match(p2.avisos.join(" "), /Kuchiyose 8/);
});

t("Ryousei sem criatura identificavel recusa (nada de NC14 cunhado)", () => {
  const p = ry({ criaturas: [] });
  assert.equal(p.ok, false);
  assert.equal(p.custoChakra, null);
});

t("opts forjadas nao cunham custo menor", () => {
  const p = ry({ custoChakra: 1, custo: 1, nivelUsadoInvocacao: 1,
    nivelUsado: 1 });
  assert.equal(p.custoChakra, 14);
});

t("executor cobra o plano, card sem 'nao consta', desfazer pelo pago", () => {
  const doc = fonte("./module/documents.mjs");
  const i = doc.indexOf("async _usarSenjutsuRestritoInterno");
  const trecho = doc.slice(i, doc.indexOf("async usarCriacaoLivre", i));
  assert.match(trecho, /plano\.custoChakra/);
  assert.match(trecho, /gastarChakra\(custo\)/);
  assert.doesNotMatch(trecho, /não consta — nada debitado/);
  assert.match(trecho, /custoChakra: custo/);
  assert.match(doc.slice(0, i), /_comTravaAtor\("senjutsu-restrito"/);
});

t("tile HUD mostra custo da invocacao antes de pagar (preview=cobranca)", () => {
  const hud = fonte("./module/hud/combat-hud.mjs");
  const tpl = fonte("./templates/hud/kuchiyose.hbs");
  assert.match(hud, /custoRyousei/);
  assert.match(tpl, /kuchiyose\.senjutsuRestrito\.custoRyousei/);
  assert.match(tpl, /ChakraMinusculo/);
});

t("Kagura: sem custo confirmado, nenhum debito inventado", () => {
  const doc = fonte("./module/documents.mjs");
  assert.doesNotMatch(doc, /Kagura ativo: custo não consta, não cobra — TODO/);
  assert.match(doc, /Kagura[^.]*sem custo/i);
});

t("catalogo Ryousei nao diz mais custo nao consta", () => {
  const ef = fonte("./module/efeitos-hijutsu.mjs");
  const i = ef.indexOf('"senpouRyouseiNoJutsu"');
  const trecho = ef.slice(i, i + 2600);
  assert.doesNotMatch(trecho, /não consta estruturado/);
  assert.match(trecho, /[Cc]usto da [Ii]nvocação/);
});

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
