// Frente 1 rodada 3 (código) 2026-12-28 — reproduz antes:
// executores sem gate/trava/relida fora das rodadas 1-2:
// prepararEnvenenarArma/mirarApurada/definirSelecaoKuchiyose/
// definirJuuinkaBonus/atualizarPoder+evoluirPoder/
// garantirAcessoEfeitoRestrito/rollAtaqueOportuno (limite fura
// concorrente)/rollPrestarAjuda/rollAtrasarIniciativa/
// protegerDoDesastre/soltarArmaDaMao/ativarBunbunBaika e
// card-only do Guia sem gate (reconhecerVeneno etc.) + queda.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); }
  catch (e) { console.log("FAIL", n, String(e.message).slice(0, 160)); } };
const corpo = (nome, n = 3000) => {
  const i = doc.indexOf(`async ${nome}(`);
  assert.ok(i >= 0, `${nome} existe`);
  return doc.slice(i, i + n);
};

// 1. Envenenar Arma: estranho preparava em ator alheio; duplo
// clique postava 2 cards; flag que não gravava lançava solto.
t("prepararEnvenenarArma gate + trava + honesto", () => {
  const c = corpo("prepararEnvenenarArma", 500);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /_comTravaAtor\("envenenar-arma"/);
  assert.match(corpo("_prepararEnvenenarArmaInterno", 2200),
    /catch[\s\S]{0,300}não foi gravad|não gravou/); });

// 2. Mira Apurada: duplo clique 2 cards; flag sem gravar lançava.
t("mirarApurada trava + honesto", () => {
  assert.match(corpo("mirarApurada", 500), /_comTravaAtor\("mira-apurada"/);
  assert.match(corpo("_mirarApuradaInterno", 1600),
    /catch[\s\S]{0,300}não foi gravad|não gravou/); });

// 3. Seleção Kuchiyose: estranho gravava; falha lançava no clique.
t("definirSelecaoKuchiyose gate + honesto", () => {
  const c = corpo("definirSelecaoKuchiyose", 900);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /catch[\s\S]{0,300}não foi gravad|não gravou|selecaoKuchiyoseIds\(\)/); });

// 4. Juuinka: escolha de criação concorrente — duas diferentes
// passavam (atual null dos dois lados), última vencia.
t("definirJuuinkaBonus trava + honesto", () => {
  assert.match(corpo("definirJuuinkaBonus", 500),
    /_comTravaAtor\("juuinka-bonus"/);
  assert.match(corpo("_definirJuuinkaBonusInterno", 1400),
    /catch[\s\S]{0,300}não foi gravad|não gravou/); });

// 5. Poder: estranho criava/editava item de poder alheio; duplo
// clique criava 2 itens/técnicas e perdia escolhas.
t("atualizarPoder gate + trava poder-edicao", () => {
  const c = corpo("atualizarPoder", 600);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /_comTravaAtor\("poder-edicao"/); });
t("evoluirPoder gate + mesma trava + interno direto", () => {
  const c = corpo("evoluirPoder", 900);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /_comTravaAtor\("poder-edicao"/);
  assert.match(c, /_atualizarPoderInterno\(/); });

// 6. Container restrito: check-then-create concorrente duplicava.
t("garantirAcessoEfeitoRestrito gate + trava", () => {
  const c = corpo("garantirAcessoEfeitoRestrito", 600);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /_comTravaAtor\("efeito-restrito"/); });

// 7. Ataque Oportuno: limite/rodada lia snapshot e gravava depois
// do ataque com catch mudo — concorrente furava o limite.
t("rollAtaqueOportuno gate + trava + flag honesta", () => {
  const c = corpo("rollAtaqueOportuno", 600);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /_comTravaAtor\("ataque-oportuno"/);
  assert.match(corpo("_rollAtaqueOportunoInterno", 5200),
    /limite não foi gravad|não foi gravado.*limite|mesa conta/); });

// 8. Prestar Ajuda: sem gate; afirmava +bônus no líder mesmo sem
// gravar ajudaPendente nele (sem permissão = catch mudo).
t("rollPrestarAjuda gate + bônus só se gravou", () => {
  const c = corpo("rollPrestarAjuda", 3400);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /ajudaPendente[\s\S]{0,400}mesa soma|não foi gravad/); });

// 9. Atrasar Iniciativa: sem gate; card afirmava reduzida mesmo
// com tracker/flag sem gravar.
t("rollAtrasarIniciativa gate + card honesto", () => {
  const c = corpo("rollAtrasarIniciativa", 4200);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /não gravou|não foi gravada|mesa ajusta/); });

// 10. Proteger do Desastre: sem gate em quem rola; sucesso afirmado
// sem reler a flag da vítima (sem permissão = catch mudo).
t("protegerDoDesastre gate + relida honesta", () => {
  const c = corpo("protegerDoDesastre", 1800);
  assert.match(c, /_motivoGateUso\(this\)/);
  assert.match(c, /protegidoTurno[\s\S]{0,500}mesa marca|não foi gravad/); });

// 11. Soltar arma (desarme): update que resolvia sem aplicar
// retornava a arma como soltada.
t("soltarArmaDaMao relida equipada", () => {
  const c = corpo("soltarArmaDaMao", 700);
  assert.match(c, /equipada !== false|equipada === false/); });

// 12. Bunbun Baika: check modoAtivo sem trava — duplo clique
// postava ativado 2x; gravação que falhava lançava solta.
t("ativarBunbunBaika trava + honesto", () => {
  assert.match(corpo("ativarBunbunBaika", 500),
    /_comTravaAtor\("bunbun-baika"/);
  assert.match(corpo("_ativarBunbunBaikaInterno", 1600),
    /catch[\s\S]{0,300}não foi gravad|não gravou/); });

// 13. Card-only/rolagem do Guia e queda sem gate: estranho rolava
// e postava card como o ator alheio (vizinhos já têm gate).
for (const nome of ["reconhecerVeneno", "usarApanharObjeto",
  "usarLutarAsCegasNv2", "usarArmadilhaMecanico", "usarPlanoGuia",
  "sofrerQueda"]) {
  t(`${nome} gate dono/mestre`, () =>
    assert.match(corpo(nome, 700), /_motivoGateUso\(this\)/)); }

console.log(`${ok}/${total}`); if (ok < total) process.exit(1);
