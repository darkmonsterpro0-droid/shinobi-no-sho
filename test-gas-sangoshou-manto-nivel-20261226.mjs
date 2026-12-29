// R5 (Ricardo, 2026-12-26): Sangoshou (GAS p.101-102) e
// Manto de Lava (GAS p.102-103, Youton basico do Yonbi, nao
// manto Bijuu) sem custo detalhado no bloco = custo igual ao
// nivel usado (regra geral LB p.86), nao fixo 4/5.
// Antes: catalogo/descritor fixo 4/5 (nivel minimo) e os
// executores dedicados rollSangoshou/rollMantoLava nao
// debitavam nada ("nao consta" no comentario).
import * as auto from "./module/automacao.mjs";
import * as cfg from "./module/config.mjs";
import { planoConsequenciaRestrito, planoBuffRestrito } from "./module/restritos-consequencia.mjs";
import { readFileSync } from "node:fs";

let ok = 0, total = 0;
const t = (cond, msg) => { total++; if (cond) ok++; else console.log("FALHA:", msg); };
const d = (origem, id) => auto.DESCRITORES.find(
  (x) => x.origem.id === origem && x.snsId.endsWith("." + id));
const efeitoBijuu = (poder, id) => cfg.PODERES_BIJUU
  .find((p) => p.id === poder)?.efeitos.find((e) => e.id === id);
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const corpoDe = (ini, fim) => {
  const a = docs.indexOf(ini), b = docs.indexOf(fim, a);
  return a >= 0 && b > a ? docs.slice(a, b) : "";
};

// Fonte unica de custo (config): decisao explicita nivelUsado.
t(cfg.CUSTO_FORMULA_EFEITO_RESTRITO.sangoshou === "nivelUsado",
  `tabela Sangoshou nivelUsado (${cfg.CUSTO_FORMULA_EFEITO_RESTRITO.sangoshou})`);
t(cfg.CUSTO_FORMULA_EFEITO_RESTRITO.mantoLava === "nivelUsado",
  `tabela Manto nivelUsado (${cfg.CUSTO_FORMULA_EFEITO_RESTRITO.mantoLava})`);

// Catalogo nao fixa 4/5: formula manda, descricao diz nivel usado.
for (const [poder, id, min] of [["sanbiSuiton", "sangoshou", 4],
    ["yonbiYouton", "mantoLava", 5]]) {
  const e = efeitoBijuu(poder, id);
  t(e && e.custoChakra === null && e.nivelMin === min,
    `catalogo ${id} sem custo fixo, nivelMin ${min} (${e?.custoChakra})`);
  t(/custo[^.]*n[ií]vel usado/i.test(e?.descricao ?? "")
    && !/custo[^.]*: [45]\b/i.test(e?.descricao ?? ""),
    `descricao ${id} custo = nivel usado (${e?.descricao?.slice(-160)})`);
  // Preview = executor: nivel usado, nao o minimo fixo.
  const pvMin = cfg.previewUsoEfeitoRestrito(
    { ...e, nivel: min }, { nivelUsado: min, comprado: 10 });
  const pv7 = cfg.previewUsoEfeitoRestrito(
    { ...e, nivel: min }, { nivelUsado: 7, comprado: 10 });
  const pv10 = cfg.previewUsoEfeitoRestrito(
    { ...e, nivel: min }, { nivelUsado: 10, comprado: 10 });
  t(pvMin.chakra === min && pv7.chakra === 7 && pv10.chakra === 10,
    `preview ${id} cobra nivel usado ${min}/7/10 (${pvMin.chakra}/${pv7.chakra}/${pv10.chakra})`);
  const desc = d(poder, id);
  t(desc?.custo.formula === "nivelUsado" && desc?.custo.chakra === null
    && desc?.custo.conhecido === true,
    `descritor ${id} formula nivelUsado sem fixo (${desc?.custo.formula}/${desc?.custo.chakra})`);
  const modChakra = (desc?.modificadores ?? [])
    .find((m) => m.seletor === "chakra");
  t(modChakra && /n[ií]vel usado/i.test(String(modChakra.valor ?? modChakra.texto ?? ""))
    || /n[ií]vel usado/i.test(JSON.stringify(modChakra ?? {})),
    `modificador ${id} chakra nivel usado (${JSON.stringify(modChakra)})`);
}

// Consequencia: nota fecha R5, sem "custo nao muda".
const ctx = { nivelUsado: 7, comprado: 7, atributos: { espirito: 10 } };
for (const [origem, id] of [["sanbiSuiton", "sangoshou"],
    ["yonbiYouton", "mantoLava"]]) {
  const plano = id === "mantoLava" ? planoBuffRestrito(origem, id, ctx) : planoConsequenciaRestrito(origem, id, ctx);
  t(plano && /custo[^.]*= n[ií]vel usado/i.test(plano.nota ?? "")
    && !/custo n[aã]o muda/i.test(plano.nota ?? ""),
    `nota ${id} R5 resolvida (${plano?.nota})`);
}

// Executores dedicados debitam o nivel usado antes do efeito,
// recusam sem chakra e nomeiam o custo no card/retorno.
const sango = corpoDe("async rollSangoshou(", "/**\n   * Espelho");
t(sango.length > 0 && /gastarChakra\(nivel\)/.test(sango)
  && /SemChakra/.test(sango) && /custo: nivel/.test(sango)
  && !/n[aã]o consta no\s*\n?\s*\*?\s*livro — o sistema n[aã]o debita/i.test(sango),
  "rollSangoshou debita nivel usado, sem 'nao debita'");
const manto = corpoDe("async rollMantoLava(", "/**\n   * Vulc");
t(manto.length > 0 && /gastarChakra\(nivel\)/.test(manto)
  && /SemChakra/.test(manto) && /custo: nivel/.test(manto)
  && !/n[aã]o consta no livro — o sistema n[aã]o\s*\n?\s*\*?\s*debita/i.test(manto),
  "rollMantoLava debita nivel usado, sem 'nao debita'");

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
