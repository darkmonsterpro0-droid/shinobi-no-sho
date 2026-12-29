// Dúvida 10 (2026-12-26): Ricardo decidiu — Energizar
// Venenoso (Dokujutsu*, GAS p.10) custa 3 de chakra, igual
// ao Energizar comum (LB p.97, custo 3 fixo), em qualquer
// nível usado. Dose/veneno segue item da mesa.
import * as A from "./module/automacao.mjs";
import * as C from "./module/config.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond, extra = "") => { total++;
  if (cond) ok++; else console.log("FALHOU:", nome, extra); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");

const efeito = EFEITOS_HIJUTSU.dokujutsu.find((e) => e.id === "energizarVenenoso");
check("efeito existe no Dokujutsu", !!efeito);
check("fórmula é fixo:3 (fonte única)",
  C.formulaCustoEfeitoRestrito(efeito) === "fixo:3",
  C.formulaCustoEfeitoRestrito(efeito));
for (const n of [1, 4, 7, 10]) {
  const pv = C.previewUsoEfeitoRestrito(efeito,
    { nivelUsado: n, comprado: 10, origemId: "dokujutsu" });
  check(`preview Nv usado ${n}: chakra 3`, pv.chakra === 3, JSON.stringify(pv));
  check(`linhasPlano Nv ${n}: custo 3 (tile HUD/card)`,
    A.linhasPlanoEfeito("energizarVenenoso", { nivelUsado: n }).custoChakra === 3);
}
const desc = A.descritorPorSnsId(
  "sns.efeito-restrito.hijutsu-dokujutsu.energizarVenenoso");
check("descritor com fórmula fixo:3 e custo conhecido",
  desc?.custo?.formula === "fixo:3" && desc?.custo?.conhecido === true,
  JSON.stringify(desc?.custo));
check("executor debita pvRestrito.chakra (preview = cobrança)",
  /let custo = planoHipnose \? planoHipnose\.custo\s*\n?\s*: pvRestrito\.chakra/.test(docs));
check("comentário velho 'não debita inventado' saiu do executor",
  !/Energizar Venenoso\) sem custo no livro nao debita/.test(docs));
check("HUD tile lê linhasPlanoEfeito (custo 3 sem segundo caminho)",
  /linhasPlanoEfeito\(e\.id/.test(hud));
check("descrição não diz mais custo não consta sem a decisão",
  !/Custo de chakra não consta no livro\."/.test(
    readFileSync(new URL("./module/efeitos-hijutsu.mjs", import.meta.url), "utf8")
      .slice(0, 2000)));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
