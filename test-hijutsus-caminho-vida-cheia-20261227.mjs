// Caminho da Vida (H1 p.75; decisão Ricardo 2026-12-27):
// revivido volta com Vitalidade cheia. Antes: subação só postava
// card, consequência da mesa, sem gate de 1 chakra nem reviver.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const automacao = await import("./module/automacao.mjs");
const docs = ler("./module/documents.mjs");
const reg = ler("../REGISTRO-AUTOMACOES-COMPLETAS-HIJUTSUS.md");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

const plano = automacao.planoLote4H1H2("rinnegan", "gedoCaminhoDaVida",
  { nivelUsado: 10, espirito: 20 });
const sub = plano.subAcoes.find((s) => s.id === "uso");
t("subação completa sem custo de chakra (só exige ter 1)",
  sub?.acao === "Completa" && sub?.custoChakra === 0 && sub?.executor === "fechado");
t("plano fecha Vitalidade cheia (decisão Ricardo)",
  plano.linhas.some((l) => /Vitalidade cheia/.test(l))
  && /Vitalidade cheia/.test(sub?.nota ?? ""));
t("plano sem consequência da mesa / não consta",
  !plano.linhas.some((l) => /consequência da mesa|não consta/.test(l))
  && !/consequência da mesa/.test(sub?.nota ?? ""));

const i = docs.indexOf("async usarSubAcaoLote4");
const trecho = docs.slice(i, docs.indexOf("async usarSenjutsuRestrito", i));
t("executor exige ao menos 1 de chakra sem cobrar",
  /gedoCaminhoDaVida/.test(trecho) && /chakra.*< 1|chakraAtual < 1/.test(trecho));
t("executor revive marcados T com Vitalidade cheia",
  /_atoresMarcados\(\)/.test(trecho)
  && /system\.recursos\.vitalidade\.value/.test(trecho)
  && /vitalidade\?\.max/.test(trecho));
t("executor remove inconsciente do revivido e mata o usuário (dá a vida)",
  /removerCondicao\?\.\("inconsciente"\)|removerCondicao\("inconsciente"\)/.test(trecho)
  && /-21/.test(trecho));
t("sem marcado recusa sem matar o usuário",
  /Marque.*reviv|nenhum.*marcado/i.test(trecho));
t("card nomeia revividos e Vitalidade cheia",
  /revividos/.test(trecho) && /Vitalidade cheia/.test(trecho));
t("registro anota decisão para revisar sempre",
  /Caminho da Vida.*cheia resolvida|Vitalidade cheia/.test(reg));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
