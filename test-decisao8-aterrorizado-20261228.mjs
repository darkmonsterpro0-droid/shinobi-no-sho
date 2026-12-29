// Decisao 8 (Ricardo 2026-12-28): Aterrorizado so atordoado, sem -1
// de amedrontado em ataque/teste nem defesa (LB pp.276-277).
// Antes: ataque/teste aplicava -1, defesa excluia.
globalThis.Actor = class {}; globalThis.Item = class {};
const { penalidadesCondicaoAtaqueTeste, condicoesDerivadas } =
  await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
const soma = (st, escopo, opts) =>
  penalidadesCondicaoAtaqueTeste(st, escopo, opts)
    .reduce((s, i) => s + (i.valor ?? 0), 0);
const notas = (st, escopo, opts) =>
  penalidadesCondicaoAtaqueTeste(st, escopo, opts).map((i) => i.nota).join(" ");

for (const escopo of ["ataque-cc", "ataque-cd", "teste"]) {
  t(`aterrorizado sem -1 em ${escopo}`,
    soma(["sns-aterrorizado"], escopo) === 0
    && !/aterrorizado|amedrontado/i.test(notas(["sns-aterrorizado"], escopo)));
  t(`amedrontado sozinho mantem -1 em ${escopo}`,
    soma(["sns-amedrontado"], escopo) === -1);
  t(`amedrontado+aterrorizado sem -1 em ${escopo} (mais grave substitui)`,
    soma(["sns-amedrontado", "sns-aterrorizado"], escopo) === 0);
}
t("aterrorizado deriva atordoado",
  condicoesDerivadas(["sns-aterrorizado"])
    .some((d) => d.id === "atordoado" && d.de === "aterrorizado"));
t("assustado contextual intacto (-1 sem poder se afastar)",
  soma(["sns-assustado"], "teste", { assustadoSemAfastar: true }) === -1
  && soma(["sns-assustado"], "teste") === 0);
t("aterrorizado + fatigado: so o -1 do fatigado no ataque",
  soma(["sns-aterrorizado", "sns-fatigado"], "ataque-cc") === -1);
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
