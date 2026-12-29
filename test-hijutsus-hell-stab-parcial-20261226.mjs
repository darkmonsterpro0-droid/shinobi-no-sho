// Dúvida 14 (Ricardo, 2026-12-26): Hell Stab (H1 p.63-64)
// categoria = Parcial (preparar), como Lâmina de Raios Nv 5
// (LB p.109: Nv5 preparar vira ação Parcial), pela remissão do
// próprio texto ("mesmo funcionamento da Lâmina de Raios Nv 5").
// Antes: categoriaAcao null, sem aba do HUD, subação "ver texto".
import * as auto from "./module/automacao.mjs";
import { planoHellStab } from "./module/automacao-planos.mjs";

let ok = 0, total = 0;
const t = (cond, msg) => { total++; if (cond) ok++; else console.log("FALHA:", msg); };
const d = auto.DESCRITORES.find(
  (x) => x.origem.id === "nintaijutsu" && x.snsId.endsWith(".hellStab"));

// Descritor: categoria parcial fechada, aba Parcial do HUD.
t(d?.categoriaAcao === "parcial",
  `categoriaAcao parcial (${d?.categoriaAcao})`);
t(d?.categoriasAcao?.includes("parcial"),
  `categoriasAcao inclui parcial (${d?.categoriasAcao})`);
t(d?.grupoHud === "parcial" && d?.subgrupoHud === "poder",
  `HUD aba Parcial/poder (${d?.grupoHud}/${d?.subgrupoHud})`);
t(d?.custo.acao === "parcial", `custo.acao parcial (${d?.custo.acao})`);
t(d?.custo.formula === "nivelUsado" && d?.fechamento === "debito",
  `custo nível usado, fechado-débito (${d?.custo.formula}/${d?.fechamento})`);
t(/parcial \(preparar\)/i.test(d?.nota ?? "")
  && !/categoria não consta|mesa confere/i.test(d?.nota ?? ""),
  `nota parcial preparar sem 'não consta' (${d?.nota})`);

// Plano puro declara a categoria decidida.
t(planoHellStab(5, 10).acao === "parcial"
  && planoHellStab(5, 10).preparar === true,
  `plano acao parcial/preparar (${JSON.stringify(planoHellStab(5, 10))})`);
t(planoHellStab(9, 10).acao === "parcial",
  "plano Nv9 segue parcial (evolui como Lâmina Nv9)");

// Lote4: subação nomeia Parcial (preparar), custo = nível usado,
// linha explica sem 'ação não consta — mesa confere'.
for (const n of [5, 7, 9]) {
  const lote = auto.planoLote4H1H2("nintaijutsu", "hellStab",
    { nivelUsado: n, forca: 10, espirito: 10 });
  t(lote?.subAcoes[0]?.acao === "Parcial (preparar)"
    && lote.subAcoes[0].custoChakra === n
    && lote.subAcoes[0].executor === "fechado",
    `lote4 Nv${n} subação Parcial (preparar) custo ${n} `
    + `(${lote?.subAcoes[0]?.acao}/${lote?.subAcoes[0]?.custoChakra})`);
  t(new RegExp(`Lâmina de Raios Nv ${n}`).test(lote.linhas.join(" "))
    && /parcial \(preparar\)/i.test(lote.linhas.join(" "))
    && !/ação não consta|mesa confere/i.test(lote.linhas.join(" ")),
    `lote4 Nv${n} linha parcial sem 'não consta' (${lote.linhas.join(" | ")})`);
}

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
