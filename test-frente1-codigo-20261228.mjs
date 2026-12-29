// Frente 1 (código) 2026-12-28 — reproduz antes de corrigir:
// executores Jinchuuriki/agarre sem trava, área fail-open,
// card afirmando sem gravar, lost update marionete/ejeção/
// minutos/evolução, NaN e coerção forjada, kit por quantidade.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { temKitPericia } from "./module/dialogo-pericia.mjs";
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 160)); } };
const corpo = (nome, n = 4000) => {
  const i = doc.indexOf(`async ${nome}(`);
  assert.ok(i >= 0, `${nome} existe`);
  return doc.slice(i, i + n);
};

// Kit: quantidade "0"/true/[1] não é kit; "2"/ausente legado é.
const atorKit = (qtd) => ({ items: [{ system:
  { equipamentoId: "kitFerramentas", quantidade: qtd } }] });
t("kit quantidade 0 nao conta", () =>
  assert.equal(temKitPericia(atorKit(0), "mecanismos"), false));
t("kit quantidade '0' nao conta", () =>
  assert.equal(temKitPericia(atorKit("0"), "mecanismos"), false));
t("kit quantidade true/[1] nao conta", () => {
  assert.equal(temKitPericia(atorKit(true), "mecanismos"), false);
  assert.equal(temKitPericia(atorKit([1]), "mecanismos"), false); });
t("kit quantidade 2/'2'/ausente conta", () => {
  assert.equal(temKitPericia(atorKit(2), "mecanismos"), true);
  assert.equal(temKitPericia(atorKit("2"), "mecanismos"), true);
  assert.equal(temKitPericia(atorKit(undefined), "mecanismos"), true); });

// Área Jinchuuriki fail-closed + card honesto.
t("area jinchuuriki resistencia desconhecida nao aplica condicao", () => {
  const c = corpo("_aplicarAreaJinchuuriki", 3500);
  assert.match(c, /let resistiu = resistencia \? null : false/);
  assert.match(c, /condicaoFalha && resistiu === false/);
  assert.doesNotMatch(c, /let resistiu = false/); });
t("area jinchuuriki dano que falha nao afirma aplicado", () => {
  const c = corpo("_aplicarAreaJinchuuriki", 3500);
  assert.match(c, /dano não aplicado|não foi aplicado|mesa aplica/); });
t("area jinchuuriki condicao que falha avisa no card", () => {
  const c = corpo("_aplicarAreaJinchuuriki", 3500);
  assert.match(c, /condição não aplicada|não aplicada — mesa|mesa marca/); });

// Travas anti-duplo-clique (padrão P1-7: wrapper + Interno).
for (const nome of ["kaiAutomaticoBijuu", "rollOndaChakra",
  "rollBracoChakra", "rollDisparoChakra", "rollBijuudama",
  "rollTransformacaoParcial", "rollPoDePrata", "rollRedeDeFios",
  "rollCorrosaoLesma", "rollTsunoori", "rollTornadoPolvo",
  "rollSelamentoPolvo", "rollModoKurama", "aplicarAgarre",
  "soltarAgarre", "tentarSeSoltar", "imobilizarAgarre",
  "estrangularAgarre", "ejetarReceptaculo",
  "registrarMinutosSenjutsu", "evoluirNC", "evoluirPorExp"]) {
  t(`trava ${nome}`, () => {
    assert.match(corpo(nome, 500), /_comTravaAtor\(/);
    assert.ok(doc.includes(`_${nome}Interno(`)
      || doc.includes(`_${nome.replace(/^roll/, "roll")}Interno(`),
      `interno de ${nome}`); });
}
t("kai bijuu gate de controle + conta so delete que pousou", () => {
  const c = corpo("_kaiAutomaticoBijuuInterno", 1800);
  assert.match(c, /usuarioPodeControlarAtor\(this\)/);
  // R23: vínculo mora em flags.condicao.genjutsu; remoção pela
  // fonte única, que só conta delete que pousou.
  assert.match(c, /_removerGenjutsuAnteriores\(\s*this\.vinculosGenjutsu\(\)/);
  const h = corpo("_removerGenjutsuAnteriores", 1800);
  assert.match(h, /try \{ await efeito\.delete\(\); removidas\+\+/); });
t("soltar agarre sem remover nao posta card de soltou", () => {
  const c = corpo("_soltarAgarreInterno", 3000);
  assert.match(c, /if \(!removidos\)/); });

// Marionete: NaN/lost update/card sem gravar.
t("dano marionete saneia valor e serializa", () => {
  const c = corpo("sofrerDanoMarionete", 2000);
  assert.match(c, /inteiroGravado\(valor\)/);
  assert.match(c, /_serializarRecurso/);
  assert.doesNotMatch(c, /Math\.max\(0, valor \?\? 0\)/); });
t("reparar marionete gate + confere gravacao antes do card", () => {
  const c = corpo("repararMarionete", 2000);
  assert.match(c, /usuarioPodeControlarAtor\(marionete\)/);
  assert.match(c, /absorcaoAtual\) !== max|absorcaoAtual !== max/); });

// Ejeção/minutos: snapshot forjado não cunha nem perde update.
t("ejecao saneia contador e devolve chakra se nao gravar", () => {
  const c = corpo("_ejetarReceptaculoInterno", 2500);
  assert.match(c, /inteiroGravado\(.*ejeccoesCena/);
  assert.match(c, /_devolverRecursoDelta/); });
t("minutos senjutsu saneia sem Number() coagindo", () => {
  const c = corpo("_registrarMinutosSenjutsuInterno", 1500);
  assert.match(c, /inteiroGravado\(minutos\)/);
  assert.doesNotMatch(c, /Number\(minutos\)/); });

t("trava instalarDispositivo + lista saneada + relida", () => {
  assert.match(corpo("instalarDispositivo", 400), /_comTravaAtor\(/);
  const c = corpo("_instalarDispositivoInterno", 1600);
  assert.match(c, /Array\.isArray\(this\.system\.marionete\?\.dispositivos\)/);
  assert.match(c, /nao foi gravado|não foi gravado/); });
t("trava criarConjuntoAkahigi + rollback se create falhar", () => {
  assert.match(corpo("criarConjuntoAkahigi", 400), /_comTravaAtor\(/);
  const c = corpo("_criarConjuntoAkahigiInterno", 3500);
  assert.match(c, /_devolverRecursoDelta\(\{ chakra: custo \}\)/); });
for (const nome of ["equiparArma", "vestirArmadura", "removerArmadura"]) {
  t(`trava+posse ${nome}`, () => {
    assert.match(corpo(nome, 400), /_comTravaAtor\("equipamento"/);
    assert.match(corpo(`_${nome}Interno`, 900), /_itemDoInventario/); });
}
t("vestir armadura absorcao saneada sem NaN", () => {
  const c = corpo("_vestirArmaduraInterno", 2200);
  assert.match(c, /inteiroGravado\(item\.system\?\.absorcao\)/);
  assert.doesNotMatch(c, /const abs = item\.system\?\.absorcao \?\? 0/); });
console.log(`${ok}/${total}`); if (ok < total) process.exit(1);
