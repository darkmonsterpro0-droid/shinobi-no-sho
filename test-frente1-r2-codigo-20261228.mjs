// Frente 1 rodada 2 (código) 2026-12-28 — reproduz antes:
// rollback Combo com assinatura errada, executores sem trava
// (Nekozume/Bônus Senjutsu/Falha Pólvora/marionete/arma especial/
// tesouro/semente/Lâmina/Bolha Tinta/Notar/Kai), quantidade
// forjada contando equipada, card afirmando sem gravar
// (postura/semente/desconectar/possessão/cego/sufocante/manto/
// vapor/diálogo efeitos), paga+card sem rollback, cura fora da
// fila de recurso do paciente.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const dlg = readFileSync(new URL("./module/dialogo-poder.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 160)); } };
const corpo = (nome, n = 5000, fonte = doc) => {
  const i = fonte.indexOf(`async ${nome}(`);
  assert.ok(i >= 0, `${nome} existe`);
  return fonte.slice(i, i + n);
};

// 1. Combo: _devolverRecursoDelta(delta objeto) — string não devolve.
t("combo rollback devolve objeto {chakra}", () => {
  assert.doesNotMatch(doc, /_devolverRecursoDelta\("chakra"/);
  assert.match(corpo("executarComboElementos", 9000),
    /_devolverRecursoDelta\(\{ chakra: v\.custoPrincipal \}\)/); });

// 2. Quantidade forjada não conta equipada; legado/import conta.
t("quantidadeItemPositiva saneada", () => {
  const c = doc.slice(doc.indexOf("static quantidadeItemPositiva"), doc.indexOf("static quantidadeItemPositiva") + 500);
  assert.match(c, /inteiroGravado\(q\)/);
  assert.doesNotMatch(c, /Number\(q\) > 0/); });
t("selecionarAtaqueDesarmado trava + relida + rollback nekozume", () => {
  assert.match(corpo("selecionarAtaqueDesarmado", 400), /_comTravaAtor\(/);
  const c = corpo("_selecionarAtaqueDesarmadoInterno", 1600);
  assert.match(c, /ataqueDesarmado.*!== id|flags\?\.\["shinobi-no-sho"\]\?\.ataqueDesarmado !== id/);
  // R33: custo da forma (GAS 4 / Jinchuuriki 0) — rollback
  // devolve o pago real, nao 4 cravado.
  assert.match(c, /forma\.custoChakra \?\? 4/);
  assert.match(c, /_devolverRecursoDelta\(\{ chakra: custoForma \}\)/); });

// 3. Bônus Senjutsu: mesmo bônus concorrente gastava 2 pontos.
t("usarBonusSenjutsu trava", () =>
  assert.match(corpo("usarBonusSenjutsu", 1400), /_comTravaAtor\("bonus-senjutsu"/)); // decisão 20: delegação energia LB antes da trava

// 4. Falha de Pólvora: posse + trava + só afirma se gravou.
t("aplicarFalhaPolvora trava+posse+relida", () => {
  assert.match(corpo("aplicarFalhaPolvora", 500), /_comTravaAtor\(/);
  const c = corpo("_aplicarFalhaPolvoraInterno", 2600);
  assert.match(c, /_itemDoInventario/);
  assert.match(c, /danificada\) !== true|ligadoGravado\(item\.system\?\.danificada\)/);
  assert.match(c, /não foi gravad|não gravou|mesa marca/); });

// 5. Marionete: desconectar/possessão/ataque cargas.
t("desconectarMarionete trava kugutsu + relida", () => {
  assert.match(corpo("desconectarMarionete", 400), /_comTravaAtor\("kugutsu"/);
  assert.match(corpo("_desconectarMarioneteInterno", 1200),
    /conectada !== false|conectada === false/); });
t("usarPossessaoKugutsu trava kugutsu + relida flag", () => {
  assert.match(corpo("usarPossessaoKugutsu", 400), /_comTravaAtor\("kugutsu"/);
  assert.match(corpo("_usarPossessaoKugutsuInterno", 3000),
    /possessaoKugutsu.*alvoId|getFlag.*possessaoKugutsu/); });
t("rollAtaqueMarionete trava cargas + relê dispositivos", () => {
  assert.match(corpo("rollAtaqueMarionete", 500), /_comTravaAtor\(/);
  const c = corpo("_rollAtaqueMarioneteInterno", 9000);
  assert.match(c, /Array\.isArray\(m\.dispositivos\)/);
  assert.match(c, /dispositivosAtuais|relidos|atuais\.map/); });

t("usarDispositivoKugutsu lista forjada nao lanca", () =>
  assert.match(corpo("_usarDispositivoKugutsuInterno", 1200),
    /Array\.isArray\(m\.dispositivos\)/));
// 6. Arma especial / Tesouro: estado 1x sem trava furava.
t("usarTecnicaArmaEspecial trava + quantidade legada + relida estado", () => {
  assert.match(corpo("usarTecnicaArmaEspecial", 500), /_comTravaAtor\(/);
  const c = corpo("_usarTecnicaArmaEspecialInterno", 6000);
  assert.match(c, /quantidadeItemPositiva\(i\)/);
  assert.match(c, /mesmoValorGravado\(item\.getFlag/);
  assert.match(c, /_devolverRecursoDelta\(\{ chakra: trans\.chakraRestaurado \}\)/); });
t("rollTecnicaTesouro trava + quantidade legada + relida", () => {
  assert.match(corpo("rollTecnicaTesouro", 500), /_comTravaAtor\(/);
  const c = corpo("_rollTecnicaTesouroInterno", 6000);
  assert.match(c, /quantidadeItemPositiva\(i\)/);
  assert.match(c, /mesmoValorGravado\(item\.getFlag/);
  assert.match(c, /_serializarRecurso/); });

// 7. Semente/postura: card/info só se gravou.
t("marcarSementeTransmissora trava no alvo + relida", () => {
  const c = corpo("marcarSementeTransmissora", 2200);
  assert.match(c, /_comTravaAlvo\(alvo, "semente-transmissora"/);
  assert.match(c, /sementeTransmissora \?\? null\) !== novo/); });
t("definirPostura relida honesta", () => {
  const c = corpo("definirPostura", 1600);
  assert.match(c, /system\?\.postura !== valida|postura\(\) !== valida/);
  assert.match(c, /não foi gravada|não gravou/); });

// 8. Lâmina/Corte/Hadan.
t("rollLaminaChakra trava + rollback flag + card nao derruba", () => {
  assert.match(corpo("rollLaminaChakra", 400), /_comTravaAtor\("lamina-chakra"/);
  const c = corpo("_rollLaminaChakraInterno", 2200);
  assert.match(c, /_devolverRecursoDelta\(\{ chakra: custoLamina \}\)/); });
for (const nome of ["rollCorteChakra", "rollHadan"]) {
  t(`${nome} rollback se ataque lanca`, () =>
    assert.match(corpo(nome, 2600), /catch.*\n.*_devolverRecursoDelta\(\{ chakra: custo \}\)/s)); }

// 9. Bijuu/GAS estado + paga-e-card.
t("bolha tinta contador saneado + trava + cego honesto", () => {
  assert.match(corpo("rollBolhaTinta", 400), /_comTravaAtor\(/);
  const c = corpo("_rollBolhaTintaInterno", 6000);
  assert.match(c, /inteiroGravado\(mapaTinta\[chaveTinta\]\)/);
  assert.match(c, /cegoAplicado|condição não aplicada|mesa marca/); });
t("bolha sufocante estado honesto no card", () => {
  const c = corpo("rollBolhaSufocante", 3200);
  assert.match(c, /estadoGravado|sem permissão.*mesa|mesa aplica/); });
for (const [nome, flag] of [["rollMantoLava", "mantoLavaAtivo"],
  ["rollAceleracaoVapor", "aceleracaoVaporAtivo"],
  ["rollForcaVapor", "forcaVaporAtivo"]]) {
  t(`${nome} flag que falha devolve chakra`, () => {
    const c = corpo(nome, 4200);
    assert.match(c, new RegExp(flag));
    assert.match(c, /catch.*_devolverRecursoDelta|_devolverRecursoDelta.*\n.*return null/s); }); }
for (const nome of ["usarOukashou", "rollEspelhoAgua", "rollEbulicao",
  "rollBolhaFlutuante", "rollAreiaSuspensa", "rollRashoumon",
  "rollRashoumonDefesa", "rollHiraishinDorai", "rollSangoshou"]) {
  t(`${nome} rollback se card/rolagem lanca`, () =>
    assert.match(corpo(nome, 4600), /_devolverRecursoDelta\(\{ chakra:/)); }

// 10. Cura na fila do paciente.
t("rollCuraIryou serializa recurso do paciente", () =>
  assert.match(corpo("rollCuraIryou", 7000), /paciente\._serializarRecurso/));

// 11. Genjutsu notar/kai.
t("notarGenjutsu trava + tentativas saneadas + gravacao honesta", () => {
  assert.match(corpo("notarGenjutsu", 400), /_comTravaAtor\("genjutsu-notar"/);
  const c = corpo("_notarGenjutsuInterno", 4200);
  assert.match(c, /inteiroGravado\(vinculo\.tentativasNotar\)/);
  assert.match(c, /tentativa não foi gravada|não foi gravada.*tentativa|mesa conta/); });
t("rollKai trava na vitima", () =>
  assert.match(corpo("rollKai", 900), /_comTravaAlvo\(alvoAtor, "kai-genjutsu"/));

// 12. Diálogo efeitos: update sem aplicar não afirma salvo.
t("dialogo efeitos relida antes do sucesso", () => {
  const i = dlg.indexOf("efeitosEscolhidos\": ids");
  assert.ok(i >= 0);
  assert.match(dlg.slice(i, i + 900), /efeitosEscolhidosItem\(itemAtual\)/); });

console.log(`${ok}/${total}`); if (ok < total) process.exit(1);
