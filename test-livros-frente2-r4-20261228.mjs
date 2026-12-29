// Loop rodada 4, Frente 2 (livros). Capítulos: LB Aptidões
// pp.61-84 e Kuchiyose pp.224-233 (+ GAS listas pp.46-48).
// Bug 1: Domínio da Água (LB p.72-73) — "Um efeito melhorado por
// essa aptidão não gera novos pontos de água"; o plano gerava e
// gastava no mesmo uso em área (saldo não caía).
// Bug 2: Iwa Bunshin (LB p.79) — Vitalidade = 1/5 da Vit do
// usuário; divisão não exata arredonda p/ cima (LB p.27), o
// plano devolvia fração (Vit 23 -> 4.6).
import assert from "node:assert";
const A = await import("./module/automacao.mjs");
let ok = 0, total = 0;
const t = (nome, fn) => { total++; try { fn(); ok++; }
  catch (e) { console.log("FALHA:", nome, "-", e.message); } };

t("dominio agua: efeito melhorado nao gera pontos", () => {
  const d = A.planoDominioAptidao("dominioDaAgua",
    { poderId: "suiton", emArea: true, nivelUsado: 4, pontosAgua: 6 });
  assert.equal(d.bonusDano, 1);
  assert.equal(d.pontosGastos, 4);
  assert.equal(d.pontosGerados, 0); // saldo 6-4=2, nao 6
});
t("dominio agua: sem bonus, area gera; exemplo do livro", () => {
  // LB p.73: Suiton 6 em area acumula 6; depois efeito Nv4 gasta 4
  // (+1 dano, sem gerar); efeito Nv3 sem bonus gera 3 -> saldo 5.
  const g = A.planoDominioAptidao("dominioDaAgua",
    { poderId: "suiton", emArea: true, nivelUsado: 6, pontosAgua: 0 });
  assert.equal(g.bonusDano, 0); assert.equal(g.pontosGerados, 6);
  const m = A.planoDominioAptidao("dominioDaAgua",
    { poderId: "suiton", emArea: false, nivelUsado: 4, pontosAgua: 6 });
  assert.equal(m.bonusDano, 1); assert.equal(m.pontosGerados, 0);
  const n = A.planoDominioAptidao("dominioDaAgua",
    { poderId: "suiton", emArea: true, nivelUsado: 3, pontosAgua: 2 });
  assert.equal(n.bonusDano, 0); assert.equal(n.pontosGerados, 3);
});
t("iwa bunshin vitalidade inteira p/ cima", () => {
  const c = A.planoClone({ tipo: "iwa", quantidade: 1, chakra: 5,
    vitalidade: 23, vitalidadeMax: 23 });
  assert.equal(c.ok, true);
  assert.equal(c.clone.vitalidade, 5); // 23/5=4.6 -> 5 (LB p.27)
  const exato = A.planoClone({ tipo: "iwa", quantidade: 1, chakra: 5,
    vitalidade: 25, vitalidadeMax: 25 });
  assert.equal(exato.clone.vitalidade, 5);
});
t("guardas aptidoes LB ja corretas", () => {
  // Fascinar Dif 6+Int, custo 3, alcance 5 (LB p.80).
  const f = A.planoTecnicaAptidao("fascinar", { inteligencia: 9 });
  assert.equal(f.dif, 15); assert.equal(f.custoChakra, 3);
  assert.equal(f.alcanceMaximo, 5);
  // Miragem: 1 chakra/categoria; medio Int8, grande 12, enorme 16.
  assert.equal(A.planoTecnicaAptidao("miragem",
    { inteligencia: 8, categoriaTamanho: 2 }).custoChakra, 2);
  assert.equal(A.planoTecnicaAptidao("miragem",
    { inteligencia: 8, categoriaTamanho: 3 }).ok, false);
  // Trabalho Duro: +5 deslocamento / +1 demais (LB p.83-84).
  assert.equal(A.bonusTrabalhoDuro(
    { seletor: "deslocamento" }, "deslocamento"), 5);
  assert.equal(A.bonusTrabalhoDuro(
    { seletor: "danoBase" }, "danoBase"), 1);
  // Dominios: Fogo Dif 7+2Nv (+2 fechado); Terra teto = nivel.
  assert.equal(A.difDominioFogo(5), 17);
  assert.equal(A.difDominioFogo(5, true), 19);
  assert.equal(A.durezaExtraDominioTerra(9, 4), 4);
  // Kage: chakra dividido, maior fracao com o usuario (LB p.79).
  const k = A.planoClone({ tipo: "kage", quantidade: 2, chakra: 20,
    vitalidade: 30, vitalidadeMax: 30 });
  assert.equal(k.clone.chakra, 6); assert.equal(k.chakraUsuarioDepois, 8);
  assert.equal(k.custoVitalidade, 6);
});
t("guardas kuchiyose tecnicas especie", () => {
  const cao = A.planoTecnicasEspecie("cao", { nc: 12 });
  const tsuiga = cao.tecnicas.find((x) => x.id === "kuchiyoseDotonTsuigaNoJutsu");
  assert.equal(tsuiga.custoChakra, 10);
  assert.equal(tsuiga.consequencia.duracaoTurnos, 2);
  const lesma = A.planoTecnicasEspecie("lesma",
    { nc: 14, tamanho: "enorme", espirito: 10 });
  const kat = lesma.tecnicas.find((x) => x.id === "katsuyuDaibunretsu");
  assert.equal(kat.custoChakra, 6);
  assert.equal(kat.consequencia.miniLesmasMax, 24); // NC+10 enorme
});
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
