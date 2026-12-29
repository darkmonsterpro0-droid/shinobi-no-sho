// Loop rodada 2 frente 2 (livros) 2026-12-28 — reproduz antes de
// corrigir: absoluto somado como delta (Sawarabi H1 p.17; Souma
// H2 p.129-130), teto de grupos Rinkaichuu (LB p.146-147) e
// citações de página do Ninpou novo (GAS p.48-56).
import assert from "node:assert";
import { planoPassivasH1H2, contextoPassivasH1H2,
  planoEfeitoNinpouNovo } from "./module/automacao.mjs";
import { planoBuffRestrito, ajustarBuffComPassivas,
  ajustarPlanoComPassivas } from "./module/restritos-consequencia.mjs";

let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 200)); } };
const ator = (origem, id, cla = false) => ({ items: [{ type: "hijutsu",
  system: cla ? { claId: origem, efeitosEscolhidos: [id] }
    : { hijutsuId: origem, efeitosEscolhidos: [id] } }] });
const passivas = (a, uso) =>
  planoPassivasH1H2(a, contextoPassivasH1H2(a, uso));

// Sawarabi (H1 p.17): dano base = Vigor e dureza = 2xVigor são os
// parâmetros absolutos da técnica (plano de consequência/buff já
// os traz); passiva não pode somar de novo no buff (36, não 66).
t("sawarabi dureza/dano absolutos nao somam no buff", () => {
  const a = ator("kaguya", "sawarabiNoMai", true);
  const p = passivas(a, { origemId: "kaguya",
    efeitoId: "sawarabiNoMai", vigor: 18 });
  assert.equal(p.totais.dureza ?? 0, 0);
  assert.equal(p.totais.danoBase ?? 0, 0);
  assert.equal(p.absolutos.dureza, 36);
  assert.equal(p.absolutos.danoBase, 18);
  const buff = ajustarBuffComPassivas(
    planoBuffRestrito("kaguya", "sawarabiNoMai", { vigor: 18 }),
    p, { efeitoId: "sawarabiNoMai" });
  assert.equal(buff.durezaImaginaria, 36);
});
t("sawarabi linha nao chama dureza de Dif absoluta", () => {
  const a = ator("kaguya", "sawarabiNoMai", true);
  const p = passivas(a, { origemId: "kaguya",
    efeitoId: "sawarabiNoMai", vigor: 18 });
  assert.ok(!p.linhas.some((l) => /Dureza.*Dif absoluta/.test(l)),
    p.linhas.join(" | "));
});

// Souma Destruição Parasita (H2 p.129-130): Vigor Dif 9+Vigor do
// Parasita é Dif absoluta do teste novo, não delta na Dif alheia.
t("souma nv3 dif absoluta nao soma na dif do plano", () => {
  const a = ator("souma", "soumaNoKouNv3");
  // Decisao 14: Destruicao Parasita exige separados (H2 p.129).
  a.flags = { "shinobi-no-sho": { soumaEstado: "separado" } };
  const p = passivas(a, { origemId: "souma",
    efeitoId: "soumaNoKouNv3", vigor: 12,
    cena: { destruicaoParasita: true } });
  assert.equal(p.totais.difResistencia ?? 0, 0);
  assert.equal(p.absolutos.difResistencia, 21);
  const plano = ajustarPlanoComPassivas(
    { resistencia: { dif: 20 }, nota: "x" }, p, {});
  assert.equal(plano.resistencia.dif, 20);
});

// Rinkaichuu (LB p.146-147): 1 grupo por nível de Lidar com
// Animais; cena informada não cunha grupo além do teto.
t("rinkaichuu dano fixo capado por lidar com animais", () => {
  const a = ator("aburame", "rinkaichuu", true);
  const p = passivas(a, { origemId: "aburame",
    efeitoId: "rinkaichuu", lidarComAnimais: 12,
    cena: { gruposRinkaichuu: 99 } });
  assert.equal(p.totais.danoFixo, 12);
  assert.equal(p.absolutos.difResistencia, 19);
});

// Citações GAS Ninpou novo: Cegante p.52-53, Flutuar p.54-55,
// Purificar p.50, Desastre p.55-56 (página impressa).
t("citacoes ninpou novo gas conferem com impressa", () => {
  const linha = (id) => planoEfeitoNinpouNovo(id,
    { nivelUsado: 5, espirito: 10 }).linhas.join(" ");
  assert.match(linha("cegante"), /GAS p\. 52-53/);
  assert.match(linha("flutuar"), /GAS p\. 54-55/);
  assert.match(linha("purificar"), /GAS p\. 50\)/);
  assert.match(linha("desastre"), /GAS p\. 55-56/);
});

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
