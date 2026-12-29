// Decisao 11 (Ricardo 2026-12-28): Cura Arriscada (GAS p.39) —
// soma acima de 16 continua 4x (teto, nao extrapola); metade da
// taxa impar arredonda pra cima (LB p.27).
// Antes: soma 17+ = null ("nao consta") e metade fracionaria.
globalThis.Actor = class {}; globalThis.Item = class {};
const { planoCuraArriscada, multiplicadorCuraArriscada } =
  await import("./module/automacao.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
const plano = (somaDados, taxa = 7, extra = {}) => planoCuraArriscada({
  taxa, somaDados, efeitoId: "shousen", temAptidao: true, ...extra });

// Faixas do livro intactas
t("soma 2-3 dano igual a taxa", plano(2).dano === 7 && plano(3).dano === 7
  && plano(2).cura === 0);
t("soma 9-11 cura 2x", plano(9).cura === 14 && plano(11).cura === 14);
t("soma 12-14 cura 3x", plano(12).cura === 21 && plano(14).cura === 21);
t("soma 15-16 cura 4x", plano(15).cura === 28 && plano(16).cura === 28);

// Decisao 11: teto 4x acima de 16, sem extrapolar
t("soma 17 continua 4x", multiplicadorCuraArriscada(17) === 4
  && plano(17).ok && plano(17).cura === 28);
t("soma 24 continua 4x (sem 5x)", plano(24).multiplicador === 4
  && plano(24).cura === 28);
t("soma forjada absurda nao cunha alem do teto",
  plano(999).multiplicador === 4 && plano(999).cura === 28);
t("multiplicador forjado nas opts e ignorado",
  plano(5, 7, { multiplicador: 99 }).multiplicador === 0.5);

// Decisao 11: metade pra cima
t("taxa 7 soma 5 cura 4 (metade pra cima)",
  plano(5).cura === 4 && plano(8).cura === 4 && plano(4).cura === 4);
t("taxa par metade exata", plano(5, 8).cura === 4);
t("linha mostra o valor arredondado, sem 'nao consta'",
  /cura .* = 4/.test(plano(5).linhas[0])
  && !/nao consta/.test(plano(5).linhas[0]));

// Travas vigentes intactas
t("soma invalida recusa", !plano(1).ok && !plano(0).ok
  && multiplicadorCuraArriscada(1) === null);
t("sem aptidao recusa", !plano(15, 7, { temAptidao: false }).ok);
t("so Shousen", !planoCuraArriscada({ taxa: 7, somaDados: 15,
  efeitoId: "iryouCura", temAptidao: true }).ok);
t("nunca Tecnica Acelerada",
  !plano(15, 7, { tecnicaAcelerada: true }).ok);
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
