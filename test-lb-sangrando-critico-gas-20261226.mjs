// Ricardo 2026-12-26 (explicação do zero + regra opcional GAS):
// crítico letal = 1 nível de Sangrando por cada 4 de dano base
// (mín. 1), acumulando de todas as formas (outro crítico, Sucção,
// ativação manual etc. somam no total vigente).
// Regra opcional GAS p.96-97 ligada: a QUANTIDADE é pelo tipo de
// dano da arma — Corte 1/4 (Cimitarra 1/3, GAS p.61),
// Esmagamento/Perfuração 1 + Debilitado; outro tipo/sem tipo segue
// o padrão 1/4. Mesmo crítico não conta duas vezes (padrão ×
// especialização é a mesma quantidade, não soma); fontes distintas
// somam (Sucção +1 à parte, H2 p.43-44).
// Antes: sem "outra penalidade" crítico era só +1 mesmo com base 20,
// e Esmagamento/Perfuração não aumentavam Sangrando anterior.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const cfg = readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8");

let niveis = null, efeito = null;
try {
  ({ niveisSangrandoCritico: niveis } =
    await import("./module/lb-resistencia.mjs"));
  ({ efeitoCriticoEspecializado: efeito } =
    await import("./module/config.mjs"));
} catch { /* reproduz */ }
check("puro niveisSangrandoCritico existe", typeof niveis === "function");
if (niveis) {
  const base = { critico: true, letal: true };
  // Padrão (opcional desligada): 1 por cada 4 de dano base, mín. 1.
  check("padrão base 20: 5", niveis({ ...base, danoBase: 20 }) === 5);
  check("padrão base 9: 2", niveis({ ...base, danoBase: 9 }) === 2);
  check("padrão base 8: 2", niveis({ ...base, danoBase: 8 }) === 2);
  check("padrão base 5: 1", niveis({ ...base, danoBase: 5 }) === 1);
  check("padrão base 3: 1 (crítico letal sempre sangra)",
    niveis({ ...base, danoBase: 3 }) === 1);
  check("padrão base 0: 1", niveis({ ...base, danoBase: 0 }) === 1);
  check("sem penalidade extra também 1/4 (gate removido)",
    niveis({ ...base, danoBase: 20, penalidadeExtra: false }) === 5);
  // Opcional GAS ligada: quantidade pelo tipo de dano da arma.
  const gas = { ...base, especializacaoAtiva: true };
  check("GAS Corte base 20: 5",
    niveis({ ...gas, danoBase: 20, tipoDano: "Corte" }) === 5);
  check("GAS Corte base 3: 1 (mínimo do crítico letal)",
    niveis({ ...gas, danoBase: 3, tipoDano: "Corte" }) === 1);
  check("GAS Cimitarra base 20: 6 (1 por 3)",
    niveis({ ...gas, danoBase: 20, tipoDano: "Corte",
      armaId: "cimitarra" }) === 6);
  check("GAS Esmagamento base 20: 1",
    niveis({ ...gas, danoBase: 20, tipoDano: "Esmagamento" }) === 1);
  check("GAS Perfuração base 20: 1",
    niveis({ ...gas, danoBase: 20, tipoDano: "Perfuração" }) === 1);
  check("GAS outro tipo base 20: padrão 5",
    niveis({ ...gas, danoBase: 20, tipoDano: "Fogo" }) === 5);
  check("GAS sem tipo base 20: padrão 5",
    niveis({ ...gas, danoBase: 20 }) === 5);
  check("opcional desligada Esmagamento base 20: padrão 5",
    niveis({ ...base, danoBase: 20, tipoDano: "Esmagamento",
      especializacaoAtiva: false }) === 5);
  // Gates e anti-forja.
  check("não-letal: 0", niveis({ critico: true, letal: false,
    danoBase: 20 }) === 0);
  check("sem crítico: 0", niveis({ critico: false, letal: true,
    danoBase: 20 }) === 0);
  check("base forjada não cunha (string/NaN → 1)",
    niveis({ ...base, danoBase: "20" }) === 1
    && niveis({ ...base, danoBase: NaN }) === 1);
  check("especializacaoAtiva só boolean true",
    niveis({ ...base, danoBase: 20, tipoDano: "Esmagamento",
      especializacaoAtiva: "true" }) === 5);
  check("tipo forjado não vira Esmagamento",
    niveis({ ...gas, danoBase: 20, tipoDano: { toString: () => "Esmagamento" } }) === 5);
  check("armaId forjado não vira Cimitarra",
    niveis({ ...gas, danoBase: 20, tipoDano: "Corte",
      armaId: ["cimitarra"] }) === 5);
}
if (efeito) {
  check("efeito Corte base 3: Sangrando 1 (mínimo)",
    efeito("Corte", 3)?.sangrando === 1);
  check("efeito Corte base 9: 2; Cimitarra base 9: 3",
    efeito("Corte", 9)?.sangrando === 2
    && efeito("Corte", 9, { armaId: "cimitarra" })?.sangrando === 3);
  check("efeito Esmagamento/Perfuração: 1 + Debilitado",
    efeito("Esmagamento", 20)?.sangrando === 1
    && /Ataque Debilitado/.test(efeito("Esmagamento", 20)?.efeito ?? "")
    && efeito("Perfuração", 20)?.sangrando === 1
    && /Defesa Debilitada/.test(efeito("Perfuração", 20)?.efeito ?? ""));
}
check("config não diz mais que Esmagamento/Perfuração não acumulam",
  !/Sangrando 1 \(não acumula\)/.test(cfg));

// Executor: sem gate de penalidade extra; tipo/arma chegam ao puro
// nos 3 caminhos de fluxo/direto; disparo e misericórdia também
// carregam a quantidade (antes caíam no padrão +1 da proposta).
check("gate penalidadeExtra removido do executor",
  !docs.includes("_penalidadeExtraCritico")
  && !docs.includes("penalidadeExtra"));
check("chamadores passam tipoDano/armaId ao cálculo",
  (docs.match(/tipoDano:/g) ?? []).length >= 3
  && /_sangramentoCritico\(\{ critico/.test(docs));
check("disparo carrega sangramentoCritico calculado",
  /async rollDisparo\([\s\S]{0,9000}const sangDisparo = acertou \? niveisSangrandoCritico\(/.test(docs)
  && docs.includes("sangramentoCritico: sangDisparo"));
check("misericórdia carrega sangramentoCritico calculado",
  /async rollGolpeMisericordia\([\s\S]{0,9000}const sangMisericordia = niveisSangrandoCritico\(/.test(docs)
  && docs.includes("sangramentoCritico: sangMisericordia"));
// Aplicar: mesmo crítico não dobra (max padrão×especialização),
// Sucção soma à parte; aplicarSangrando soma ao total vigente.
check("aplicar: max(critico, especializacao) + Sucção",
  /Math\.max\([\s\S]{0,400}sangramentoEspecializacao[\s\S]{0,200}\+ \(p\.sangramentoNiveis === 1/.test(docs));
check("aplicarSangrando soma ao total vigente (acumula)",
  /acumulosSangrando\(\) \+ q/.test(docs));
// Card exibe a quantidade >1 e o anti-forja confere essa frase.
check("card exibe Sangrando N níveis (1 por 4 de dano base)",
  docs.includes("níveis (1 por 4 de dano base"));
check("anti-forja confere a frase dos níveis",
  /sangramentoDivergente[\s\S]{0,700}níveis \(1 por 4 de dano base/.test(docs));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
