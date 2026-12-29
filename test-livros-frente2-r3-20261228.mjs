// Loop rodada 3, Frente 2 (livros). Regra geral de arredondamento
// LB p.27: divisão não exata arredonda para cima, qualquer
// parâmetro (precisão, alcance, dano...), exceto Limite de
// Poder/Perícia (p/ baixo). Planos devolviam Dif/custo/dano/
// alcance fracionários. Ebulição: nível usado mín. 2, mín. 4 com
// Ebulição 2 (GAS p.104-105) — plano de consequência não impunha.
import assert from "node:assert";
const A = await import("./module/automacao.mjs");
const R = await import("./module/restritos-consequencia.mjs");
const L = await import("./module/lb-onda2.mjs");
let ok = 0, total = 0;
const t = (nome, fn) => { total++; try { fn(); ok++; }
  catch (e) { console.log("FALHA:", nome, "-", e.message); } };

// Veneno categoria 5, Venefício 9: Dif 14 + ½Venefício (GAS p.76)
// = 14 + 5 (cima) = 19, não 18.5.
t("veneno Dif arredonda p/ cima", () => {
  assert.equal(A.planoUsoVeneno("venenoOcular",
    { veneficio: 9 }).difResistencia, 19);
  assert.equal(A.planoReconhecerVeneno("venenoOcular",
    { veneficio: 9 }).dif, 19);
});
// Haremu/Oiroke: Dif 9/7 + ½NC + ½Disfarce (GAS p.43-44), cada
// metade p/ cima: NC9/Disfarce8 -> Haremu 9+5+4=18, Oiroke 16.
t("haremu/oiroke Dif arredonda p/ cima", () => {
  assert.equal(A.difHaremu(9, 8), 18);
  assert.equal(A.planoTecnicaAptidao("oirokeNoJutsu",
    { ncAlvo: 9, disfarce: 8 }).dif, 16);
  assert.equal(A.difHaremu(10, 10), 19); // par: não muda
});
// Kyoudo Nv1: dano ½Esp + Iryou, custo ½Esp (LB p.81).
t("kyoudo dano/custo inteiros", () => {
  const e = A.estadoKyoudo({ nivel: 1, espirito: 9, iryou: 2 });
  assert.equal(e.danoBase, 7); assert.equal(e.custoChakra, 5);
  const o = A.planoOukashou({ nivelKyoudo: 2, espirito: 11, iryou: 2 });
  assert.equal(o.custoChakra, 6); assert.equal(o.danoArea, 7);
});
// Regeneração de Vigor: custo ½Esp (¼ manutenção), cura chakra
// ½Esp (H2 p.14).
t("regeneracao vigor custo/cura inteiros", () => {
  const r = A.planoRegeneracaoVigor(9);
  assert.equal(r.custoChakra, 5); assert.equal(r.curaChakra, 5);
  assert.equal(A.planoRegeneracaoVigor(9,
    { manutencao: true }).custoChakra, 3);
});
// Crítico Desarme à Distância: arma a ½Destreza (GAS p.32);
// Elbow Nv5 afasta metade de 5+Força (H1 p.63); alcance contra
// alado pela metade (LB p.271) — alcance arredonda p/ cima.
t("alcances fracionarios arredondam p/ cima", () => {
  assert.equal(A.criticoEspecialManobra("desarmeDistancia",
    { destreza: 9 }).distanciaArma, 5);
  assert.equal(A.planoElbow(8, 5).distanciaSePassarNv5, 7);
  assert.equal(L.alcanceContraAlado({ alcance: 15,
    alvoAlado: true }).alcanceEfetivo, 8);
});
// Ebulição (GAS p.104-105): usado mín. 2; com poder Nv4+
// (Ebulição 2) mín. 4, Dif+1, dano+2. Comprado 10 usando 2 ->
// efetivo 4: Dif 8+8+1=17, dano 8+2=10.
t("ebulicao nivel usado minimo do livro", () => {
  const p = R.planoConsequenciaRestrito("gobiFutton", "ebulicao",
    { comprado: 10, nivelUsado: 2 });
  assert.equal(p.nivelUsado, 4);
  assert.equal(p.resistencia.dif, 17); assert.equal(p.danoBase, 10);
  const q = R.planoConsequenciaRestrito("gobiFutton", "ebulicao",
    { comprado: 3, nivelUsado: 1 });
  assert.equal(q.nivelUsado, 2);
  assert.equal(q.resistencia.dif, 12); assert.equal(q.danoBase, 4);
  const r = R.planoConsequenciaRestrito("gobiFutton", "ebulicao",
    { comprado: 10, nivelUsado: 7 });
  assert.equal(r.nivelUsado, 7);
  assert.equal(r.resistencia.dif, 23); assert.equal(r.danoBase, 16);
});
// Mesma classe: deslocamento Domínio do Vento metade (LB p.73),
// alcance Raigou Esp+½Concentração (GAS p.44-45), dureza do
// filamento Kageyose nível+½Int (LB p.171-172).
t("vento/raigou/kageyose arredondam p/ cima", () => {
  assert.equal(A.deslocamentoDominioVento(15), 8);
  assert.equal(A.alcanceRaigou(10, 9), 15);
  assert.equal(A.planoKageyose(5, 9).durezaFilamento, 10);
});
console.log(`livros frente2 r3: ${ok}/${total}`);
if (ok !== total) process.exit(1);
