// Dúvida 7 (2026-12-26): Ricardo decidiu — Ilusão Musical
// (GAS p.36–37): a Dif é calculada usando Arte como parâmetro
// e recebendo −1. Exemplo do livro: Magen 8 + nível do poder
// + ½ Arte (sem redução por múltiplos alvos). Encantar
// 6+Int vira 6+Arte−1; Fascinar idem. Antes: só o −1 entrava
// e o parâmetro Arte ia na nota do card.
import * as A from "./module/automacao.mjs";
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond, extra = "") => { total++;
  if (cond) ok++; else console.log("FALHOU:", nome, extra); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const musical = (ctx) => A.resolverMetaTecnica(
  [{ id: "ilusaoMusical", opcao: "musical" }], ctx);

// Encantar: plano 6+Int(+Profunda) -> 6+Arte−1(+Profunda).
{
  const plano = A.planoTecnicaAptidao("encantar",
    { inteligencia: 6, ilusaoProfunda: true });
  const r = musical({ custo: 3, poderId: "encantar", efeitoId: "encantar",
    resistencia: true, arte: 11, inteligencia: 6, ilusaoProfunda: true });
  check("encantar consome musical", r.consumir.includes("ilusaoMusical"));
  check("encantar Dif final 6+Arte−1+Profunda = 17",
    plano.dif + r.difResistenciaDelta === 17,
    `plano ${plano.dif} delta ${r.difResistenciaDelta}`);
  check("encantar ilusaoMusical.dif estruturada 17",
    r.ilusaoMusical?.dif === 17, JSON.stringify(r.ilusaoMusical));
  check("encantar raio 5+Arte", r.ilusaoMusical?.raio === 16);
}
// Fascinar: 6+Int -> 5+Arte (sem Profunda no plano base aqui).
{
  const plano = A.planoTecnicaAptidao("fascinar", { inteligencia: 8 });
  const r = musical({ custo: 3, poderId: "fascinar", efeitoId: "fascinar",
    resistencia: true, arte: 11, inteligencia: 8 });
  check("fascinar Dif final 5+Arte = 16",
    plano.dif + r.difResistenciaDelta === 16,
    `plano ${plano.dif} delta ${r.difResistenciaDelta}`);
}
// Magen: exemplo GAS p.37 — 8 + nível + ½ Arte (↑).
{
  const r = musical({ custo: 6, poderId: "magen", efeitoId: "extase",
    resistencia: true, arte: 11, inteligencia: 12,
    nivelUsado: 6, ilusaoProfunda: true });
  check("magen Dif musical 8+6+ceil(11/2)=20",
    r.ilusaoMusical?.dif === 20, JSON.stringify(r.ilusaoMusical));
  // Base do livro (R22): 9+6+ceil(12/2) = 21, Ilusão Profunda já
  // inclusa no 9 (LB p. 234; exemplo p. 238).
  check("magen delta leva base 21 -> 20", 21 + r.difResistenciaDelta === 20,
    `delta ${r.difResistenciaDelta}`);
  check("magen musical sem redução multi-alvo (flag)",
    r.ilusaoMusical?.semReducaoMultiAlvo === true);
}
// Flauta Demoníaca (Mateki Ilusões Avançadas): Dif já é 9+Arte;
// musical troca parâmetro (já Arte) e −1 -> 8+Arte.
{
  const r = musical({ custo: 5, poderId: "mateki",
    efeitoId: "ilusoesAvancadas", resistencia: true, arte: 11,
    inteligencia: 6 });
  check("flauta consome musical", r.consumir.includes("ilusaoMusical"),
    JSON.stringify(r.notas));
  check("flauta Dif musical 8+Arte = 19", r.ilusaoMusical?.dif === 19,
    JSON.stringify(r.ilusaoMusical));
}
// Miragem: sem Dif de resistência no livro — emanação vale,
// nenhuma Dif inventada.
{
  const r = musical({ custo: 1, poderId: "miragem", efeitoId: "miragem",
    arte: 11, inteligencia: 8 });
  check("miragem consome musical (emanação)",
    r.consumir.includes("ilusaoMusical"));
  check("miragem sem Dif inventada", r.ilusaoMusical?.dif == null,
    JSON.stringify(r.ilusaoMusical));
}
// Puro difIlusaoMusical estruturado + compat numérica antiga.
check("puro magen", A.difIlusaoMusical({ tecnicaId: "magen", arte: 11,
  inteligencia: 12, nivelUsado: 6, ilusaoProfunda: true })?.dif === 20);
check("puro encantar combate −6 mantido",
  A.difIlusaoMusical({ tecnicaId: "encantar", arte: 11, inteligencia: 6,
    ilusaoProfunda: true, emCombate: true })?.dif === 11);
check("puro arte forjada saneada",
  Number.isFinite(A.difIlusaoMusical({ tecnicaId: "encantar",
    arte: "0x99", inteligencia: 6 })?.dif));
// Executor: contexto leva inteligencia/nivel/profunda e Magen
// musical não reduz multi-alvo nem usa Ilusão Fluida.
check("documents contexto musical completo",
  /inteligencia: actor\.atributo\("int"\)/.test(docs)
  && /ilusaoMusical\?\.dif/.test(docs));
check("documents rollMagen honra musical",
  /semReducaoMultiAlvo|ilusaoMusical/.test(
    docs.slice(docs.indexOf("async rollMagenEfeito"),
      docs.indexOf("async rollMagenEfeito") + 3000)));
// Não aplicável segue recusando sem consumir.
{
  const fora = musical({ custo: 5, poderId: "katon", efeitoId: "canhao",
    dano: true, arte: 11, inteligencia: 6 });
  check("fora de genjutsu não consome",
    !fora.consumir.includes("ilusaoMusical"));
}
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
