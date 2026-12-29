// Frente 1 rodada 4 (código) 2026-12-28 — reproduz antes:
// executores paga-e-card/estado sem gate dono/mestre nem trava
// anti-duplo-clique (estranho gastava chakra alheio; duplo clique
// pagava 2×), card/rolagem-only sem gate (estranho postava/rolava
// como o ator alheio, idem Guia na R3) e saneamento de entrada
// (Preparar com não-string lançava; Furtividade em Grupo com
// resultados não-array lançava e Dif sem escape; label da Falha
// de Inteligência sem escape no flavor).
import assert from "node:assert";
import { readFileSync } from "node:fs";
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 160)); } };
const corpo = (nome, n = 900) => {
  const i = doc.indexOf(`async ${nome}(`);
  assert.ok(i >= 0, `${nome} existe`);
  return doc.slice(i, i + n);
};

// 1. Paga/estado: gate + trava (wrapper+Interno da casa).
for (const nome of ["usarOukashou", "rollHiraishinDorai",
  "rollSangoshou", "rollEspelhoAgua", "rollEbulicao",
  "rollMantoLava", "rollVulcao", "rollAceleracaoVapor",
  "rollForcaVapor", "rollSoproAcido", "rollBolhaFlutuante",
  "rollAreiaSuspensa", "rollRashoumon", "rollRashoumonDefesa",
  "rollCorteChakra", "rollHadan", "rollNekozume",
  "rollAnularTecnica", "rollDefenderComTecnica",
  "rollFintarFlechas", "definirPostura", "estabilizar",
  "rollCorrida"]) {
  t(`${nome} gate + trava`, () => {
    const c = corpo(nome, 700);
    assert.match(c, /_motivoGateUso\(this\)/);
    assert.match(c, /_comTravaAtor\(/);
    assert.ok(doc.includes(`async _${nome}Interno(`),
      `_${nome}Interno existe`); });
}

// 2. Card/rolagem-only e ataques sem estado/limite: gate
// dono/mestre (sem trava — repetir é outra ação, sistema não
// conta ações por decisão vigente).
for (const nome of ["rollHiraishinNiNoDan",
  "rollPotenciaBesta", "rollTesteDominio",
  "rolarConfuso", "simularTeste", "rollAvaliar",
  "rollConcentracaoAvaliar", "rollAuxiliarAliado",
  "rollDesarmeDistancia", "rollFlechadaJoelho",
  "rollPuxarProjetil", "rollAtaqueFurtivo", "rollDeslocamento",
  "rollEvadir", "rollSuperarTecnica", "rollPassoSeguro",
  "rollPreparar", "rollSacarArma", "rollRecuar",
  "rollLocalizar", "rollOcultarArma", "rollImpedirSelos",
  "rollSeguirPasso", "rollCorteRapido", "rollYojinbo",
  "rollIaigiri", "rollApararLamina", "postarFalhaInteligencia",
  "postarFurtividadeGrupo", "postarComboElementos",
  "rollEsquivaDeRisco", "rollIdentificarDisparo",
  "rollBloqueioGunFu", "rollGunFuGolpear", "rollCambalhota",
  "rollInvestida", "rollLancarProjetil", "rollRebaterProjetil",
  "rollGolpeMisericordia", "rollAmarrar",
  "rollManobraEspecial"]) {
  t(`${nome} gate dono/mestre`, () =>
    assert.match(corpo(nome, 700), /_motivoGateUso\(this\)/)); }

// 2b. R24: exclusivos Jinchuuriki — trava no wrapper e gate
// dono/mestre na fonte única _efeitoJinchuuriki (gate redundante
// por wrapper foi deletado; semântica idêntica, provada no R24).
for (const nome of ["rollCasuloFios", "rollCaudaMorta",
  "rollCuraRaposa", "rollAreiaEspecial", "rollDefesaRapida",
  "rollArmaduraAreia", "rollTerceiroOlho", "rollPrisaoAreia",
  "rollPiramide", "rollKagenade", "rollTintaPolvo"]) {
  t(`${nome} trava + gate na fonte única`, () => {
    const c = corpo(nome, 700);
    assert.match(c, /_comTravaAtor\(/);
    assert.match(c, /_efeitoJinchuuriki\(/);
    const i = doc.indexOf("_efeitoJinchuuriki(bijuuId, efeitoId) {");
    assert.ok(i >= 0, "_efeitoJinchuuriki existe");
    assert.match(doc.slice(i, i + 400), /_motivoGateUso\(this\)/); });
}

// 3. Saneamento: entrada forjada não lança nem injeta HTML.
t("rollPreparar não-string não lança", () =>
  assert.match(corpo("rollPreparar", 900),
    /typeof acao !== "string"|typeof acao === "string"/));
t("postarFurtividadeGrupo resultados/Dif saneados", () => {
  const c = corpo("postarFurtividadeGrupo", 1400);
  assert.match(c, /Array\.isArray\(resultados\)/);
  assert.match(c, /escaparHtmlChat\(dif|inteiroGravado\(dif|Number\.isFinite/); });
t("postarFalhaInteligencia label escapado", () =>
  assert.match(corpo("postarFalhaInteligencia", 700),
    /escaparHtmlChat\(typeof label/));
t("rollCorrida vooRapido só pela flag paga", () => {
  const c = corpo("_rollCorridaInterno", 700);
  assert.match(c, /_flagKami\("vooRapido"\) === true/);
  assert.doesNotMatch(c, /usarEspirito \|\|/); });

t("usarMedicina kit debitado com relida honesta", () =>
  assert.match(corpo("_usarMedicinaInterno", 2600),
    /usosRestantesKit[\s\S]{0,500}mesa confere|kit não foi debitado/));

console.log(`${ok}/${total}`); if (ok < total) process.exit(1);
