// Ricardo 2026-12-26: sangramentos somam ao serem ativados
// novamente. Livro: LB p.258 "Ter mais de um acerto crítico
// acumula sangramentos"; LB p.278 múltiplos efeitos ao mesmo
// tempo (x2 = 4 Vit/turno, x3 = 6).
// Antes da correção: FALHA nos caminhos de ativação manual —
// Token HUD (toggleStatusEffect do núcleo) desligava a condição
// no segundo clique e _marcarCondicao era no-op se já vigente.
// Núcleo (aplicarSangrando/aplicarCondicao/HUD +/−/dano) já somava.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");

// Núcleo já soma (regressão): aplicarSangrando adiciona ao total.
const aplicar = docs.slice(docs.indexOf("async aplicarSangrando"),
  docs.indexOf("async reduzirSangrando"));
check("aplicarSangrando soma ao total vigente",
  /acumulosSangrando\(\) \+ q/.test(aplicar));
check("aplicarCondicao sangrando roteia p/ aplicarSangrando",
  /id === "sangrando"[\s\S]{0,300}aplicarSangrando/.test(docs));

// Token HUD: reativar soma +1 em vez de alternar/desligar;
// desativar explícito (active:false) e overlay seguem o núcleo.
const iniToggle = docs.indexOf("async toggleStatusEffect");
check("toggleStatusEffect sobrescrito no ator", iniToggle >= 0);
if (iniToggle >= 0) {
  const corpo = docs.slice(iniToggle, iniToggle + 1800);
  check("só intercepta sns-sangrando",
    corpo.includes('"sns-sangrando"'));
  check("reativar soma via aplicarSangrando(1)",
    corpo.includes("aplicarSangrando(1)"));
  check("active:false / overlay delegam ao núcleo (super)",
    /active === false/.test(corpo) && corpo.includes("super.toggleStatusEffect"));
  check("retorna estado resultante (acúmulos > 0)",
    /acumulosSangrando\(\) > 0/.test(corpo));
}

// Marcação interna genérica: marcar Sangrando de novo soma,
// não é no-op quando já vigente.
const iniMarcar = docs.indexOf("async _marcarCondicaoInterno");
const corpoMarcar = docs.slice(iniMarcar, iniMarcar + 1200);
check("_marcarCondicao sangrando soma via aplicarSangrando(1)",
  /canonico === "sangrando"[\s\S]{0,200}aplicarSangrando\(1\)/.test(corpoMarcar));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
