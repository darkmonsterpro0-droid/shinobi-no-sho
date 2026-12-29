// Dúvida 13 (Ricardo, 2026-12-26): Ouro Reluzente (H2 p.66-67)
// efeito de ação sem custo detalhado = nível usado (LB p.86);
// Gedō Reanimação (H1 p.73-74) controle contínuo sem custo de
// ativação — corpos pagam os próprios custos.
// Antes: plano Ouro custo null + nota "custo não consta" apesar do
// débito pela regra geral; Gedō sem fórmula/custo conhecido.
import * as auto from "./module/automacao.mjs";
import * as cfg from "./module/config.mjs";
import { planoOuroReluzente } from "./module/automacao-planos.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";

let ok = 0, total = 0;
const t = (cond, msg) => { total++; if (cond) ok++; else console.log("FALHA:", msg); };
const d = (origem, id) => auto.DESCRITORES.find(
  (x) => x.origem.id === origem && x.snsId.endsWith("." + id));
const efeito = (origem, id) => EFEITOS_HIJUTSU[origem].find((e) => e.id === id);

// Fonte única de custo (config): decisão explícita, sem contradição.
t(cfg.CUSTO_FORMULA_EFEITO_RESTRITO.ouroReluzente === "nivelUsado",
  `tabela Ouro nivelUsado (${cfg.CUSTO_FORMULA_EFEITO_RESTRITO.ouroReluzente})`);
t(cfg.CUSTO_FORMULA_EFEITO_RESTRITO.gedoReanimacao === "fixo:0",
  `tabela Gedō fixo:0 (${cfg.CUSTO_FORMULA_EFEITO_RESTRITO.gedoReanimacao})`);
t(!cfg.CUSTO_PROPRIO_TEXTO_RESTRITO.has("gedoReanimacao"),
  "Gedō fora do conjunto custo-próprio/sem fórmula");

// Ouro: descritor/preview/plano/executor concordam no nível usado.
const dOuro = d("jiton2", "ouroReluzente");
t(dOuro?.custo.formula === "nivelUsado" && dOuro?.custo.conhecido === true,
  `descritor Ouro fórmula/conhecido (${dOuro?.custo.formula}/${dOuro?.custo.conhecido})`);
t(dOuro?.fechamento === "consequencia", `Ouro consequência restritos 2026-12-26 (${dOuro?.fechamento})`);
t(/nível usado/i.test(dOuro?.nota ?? "") && !/custo não consta/i.test(dOuro?.nota ?? ""),
  `nota Ouro nível usado sem 'não consta' (${dOuro?.nota})`);
const efOuro = efeito("jiton2", "ouroReluzente");
t(cfg.previewUsoEfeitoRestrito(efOuro, { nivelUsado: 7, comprado: 7 }).chakra === 7,
  "preview Ouro Nv7 cobra 7");
t(cfg.previewUsoEfeitoRestrito(efOuro, { nivelUsado: 4, comprado: 10 }).chakra === 4,
  "preview Ouro Nv4 (comprado 10) cobra 4");
t(planoOuroReluzente(4).custoChakra === 4
  && planoOuroReluzente(7).custoChakra === 7
  && planoOuroReluzente(10).custoChakra === 10,
  "plano Ouro custo = nível usado 4/7/10");
t(planoOuroReluzente(99).custoChakra === 10 && planoOuroReluzente(1).custoChakra === 4,
  "plano Ouro preso à faixa do efeito 4-10");
const loteOuro = auto.planoLote4H1H2("jiton2", "ouroReluzente",
  { nivelUsado: 7, espirito: 10 });
t(loteOuro?.custoChakra === 7
  && loteOuro.subAcoes[0]?.custoChakra === 7
  && loteOuro.subAcoes[0]?.executor === "fechado",
  "lote4 Ouro debita 7 fechado");
t(/custo 7 de chakra \(nível usado/i.test(loteOuro.linhas.join(" "))
  && !/não consta|não debita/i.test(loteOuro.linhas.join(" ")),
  `linhas Ouro explicam custo (${loteOuro.linhas.join(" | ")})`);

// Gedō: sem custo de ativação explícito; cena segue assistida.
const dGedo = d("rinnegan", "gedoReanimacao");
t(dGedo?.custo.formula === "fixo:0" && dGedo?.custo.conhecido === true,
  `descritor Gedō fixo:0/conhecido (${dGedo?.custo.formula}/${dGedo?.custo.conhecido})`);
t(dGedo?.executor === "assistido" && dGedo?.fechamento === "assistido",
  "Gedō segue assistido (controle/cena), custo fechado não inventa consequência");
t(/sem custo de ativação/i.test(dGedo?.nota ?? "")
  && /corpos pagam/i.test(dGedo?.nota ?? ""),
  `nota Gedō sem custo/corpos pagam (${dGedo?.nota})`);
const pvGedo = cfg.previewUsoEfeitoRestrito(efeito("rinnegan", "gedoReanimacao"),
  { nivelUsado: 7, comprado: 7 });
t(pvGedo.chakra === 0 && pvGedo.chakraVariavel === false,
  `preview Gedō chakra 0 fixo (${pvGedo.chakra}/${pvGedo.chakraVariavel})`);
const loteGedo = auto.planoLote4H1H2("rinnegan", "gedoReanimacao",
  { nivelUsado: 7, espirito: 10 });
t(loteGedo?.custoChakra === 0, `lote4 Gedō custo 0 (${loteGedo?.custoChakra})`);
t(loteGedo.subAcoes.length === 2
  && loteGedo.subAcoes.every((s) => s.custoChakra === 0 && s.executor === "fechado"),
  "subações Gedō custo 0 fechado (card 'sem custo', sem débito)");
t(/sem custo de ativação/i.test(loteGedo.linhas.join(" "))
  && /ações e custos.*próprio corpo/i.test(loteGedo.linhas.join(" ")),
  `linhas Gedō explicam sem custo (${loteGedo.linhas.join(" | ")})`);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
