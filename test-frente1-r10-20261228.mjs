// Frente 1 R10 2026-12-28 — ganchos R9 + vizinhos.
// Reproduz antes:
// 1. Tick Chuva de Esporos Nv10 (H2 p.135): plano marca
//    drenaAlemDoSaldo, mas o executor do tick capa no saldo
//    (Math.min(saldo, dreno)) — nunca mata por chakra negativo
//    (LB p.260: drenado abaixo de zero >= metade da reserva
//    natural mata; ex. reserva 40 -> 20 abaixo de zero).
// 2. Suishou Bunshin (H2 pp.126-127): linha do plano lote4 só
//    fecha Vit do clone (1/5 p/ cima) com ctx.vitalidade;
//    documents não passa vitalidade máx. em nenhum chamador.
// 3. Zetsu (H2 p.132): Anatomia obrigatória na criação e nunca
//    Senjutsu — sem gate no executor (usar efeito Zetsu sem
//    Anatomia escolhida; Modo Eremita/Senjutsu restrito livres).
// Vizinhos (mesma família R4/R9): rollFintar sem gate dono/
// mestre e sem trava (rollFintarFlechas ganhou os dois na R4;
// duplo clique rola 2x e reaplica Fintado; estranho rola finta
// em nome alheio) e sofrerSangramento (botão HUD) sem gate/
// trava (macro estranha drena Vit alheia 2xacúmulos, repetível).
import { readFileSync } from "node:fs";
import { planoLote4H1H2 } from "./module/automacao.mjs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1. Tick restrito honra drenaAlemDoSaldo
const tick = trecho(doc, '"Restritos Tick"', '"GAS Faltantes"');
t("tick lê drenaAlemDoSaldo do flag", tick.includes("drenaAlemDoSaldo"));
t("tick acumula excedente abaixo de zero (não capa e esquece)",
  /chakraAbaixoDeZero|abaixoDeZero/.test(tick));
t("tick mata quando acumulado >= metade da reserva (LB p.260)",
  /reserva/.test(tick) && tick.includes("-21"));
t("tick sem drenaAlemDoSaldo segue capando no saldo (Nv<10)",
  tick.includes("Math.min(saldo"));

// 2. Vitalidade máxima no ctx lote4 (Suishou 1/5 p/ cima)
const chamadoresLote4 = [...doc.matchAll(/planoLote4H1H2\(/g)].length;
const comVitalidade = [...doc.matchAll(/planoLote4H1H2\([\s\S]{0,700}?vitalidade:/g)].length;
t(`todo chamador lote4 passa vitalidade (${comVitalidade}/${chamadoresLote4})`,
  chamadoresLote4 >= 4 && comVitalidade === chamadoresLote4);
const linhaSuishou = planoLote4H1H2("shouton", "suishouBunshin",
  { nivelUsado: 7, espirito: 10, vitalidade: 51 })?.linhas.join(" ") ?? "";
t("linha Suishou fecha Vit clone ceil(51/5)=11 com ctx",
  linhaSuishou.includes("Vitalidade do clone 11"));

// 3. Gates Zetsu no executor
t("detecção Zetsu/Anatomia numa fonte só",
  /_ehZetsu|_temAnatomiaZetsu/.test(doc));
t("nivelSenjutsu zera p/ Zetsu (nunca Senjutsu, H2 p.132)",
  trecho(doc, "nivelSenjutsu() {", "bonusHachimon")
    .includes("Zetsu"));
t("Modo Eremita recusa Zetsu com motivo do livro",
  trecho(doc, 'if (id === "modoEremita")', 'if (id === "juuinka")')
    .includes("Zetsu"));
t("Senjutsu restrito recusa Zetsu antes de cobrar",
  trecho(doc, "_usarSenjutsuRestritoInterno", "usarCriacaoLivre")
    .includes("Zetsu"));
t("efeito Zetsu sem Anatomia escolhida recusa no uso",
  trecho(doc, "async usarEfeitoClaHijutsu", "const subIdUso")
    .includes("anatomiaZetsu"));

// Vizinhos: rollFintar gate+trava (espelho rollFintarFlechas R4)
const fintar = trecho(doc, "async rollFintar(", "_fintaInclusaAtaque");
t("rollFintar com gate dono/mestre", fintar.includes("_motivoGateUso"));
t("rollFintar com trava anti-duplo-clique",
  fintar.includes("_comTravaAtor"));
t("trava ocupada não marca finta usada (retorna null)",
  /ok === false|ok: false/.test(fintar) && fintar.includes("return null"));

// Vizinhos: sofrerSangramento gate+trava (botão HUD, só dono/mestre)
const sang = trecho(doc, "async sofrerSangramento", "migrarCondicoesToken");
t("sofrerSangramento com gate dono/mestre",
  sang.includes("usuarioPodeControlarAtor") || sang.includes("_motivoGateUso"));
t("sofrerSangramento com trava anti-duplo-clique",
  sang.includes("_comTravaAtor"));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
