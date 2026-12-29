// Venenos GAS p.73-86: condição nomeada estruturada + contágio provado
// + P1-1 (veneno-dano whitelist) + P2-1 (usarVeneno aplicado honesto).
import { readFileSync } from "node:fs";
const A = await import("./module/automacao.mjs");
const EC = await import("./module/hud/estado-combate.mjs");
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const est = (venenoId, extra = {}) => ({ venenoId, efeitoAtivo: true,
  encerrado: false, falhas: 1, sucessos: 0, ...extra });

// P1-1: subetapa veneno-dano sobrevive à normalização (retry não dobra)
const norm = EC.normalizarEstadoCombate({ etapasInicioTurno: {
  chave: "combate1:2:ator1", feitas: ["Veneno"], concentracao: false,
  sub: { "veneno-dano": { valor: 0, faixa: "x" },
    "veneno-resistencia": { sucesso: false, total: 9 } } } });
t("P1-1 veneno-dano na whitelist", norm.etapasInicioTurno?.sub?.["veneno-dano"]?.valor === 0);
const normRuim = EC.normalizarEstadoCombate({ etapasInicioTurno: {
  chave: "combate1:2:ator1", feitas: [], sub: { "veneno-dano": true } } });
t("P1-1 veneno-dano forjado sem valor cai",
  !("veneno-dano" in (normRuim.etapasInicioTurno?.sub ?? {})));

// Condição nomeada por veneno (livro p.80-86), só com efeito ativo
t("condicaoVenenoGas existe", typeof A.condicaoVenenoGas === "function");
const c = (id, extra) => A.condicaoVenenoGas?.(id, est(id, extra));
t("Ocular Menor ofuscado", c("venenoOcularMenor")?.condicao === "ofuscado");
t("Alucinógeno Menor confuso", c("venenoAlucinogenoMenor")?.condicao === "confuso");
t("Letárgico fatigado", c("venenoLetargico")?.condicao === "fatigado");
t("Paralisante tonto (não paralisado)", c("venenoParalisante")?.condicao === "tonto");
t("Alucinógeno confuso", c("venenoAlucinogeno")?.condicao === "confuso");
t("Debilitante Superior exausto", c("venenoDebilitanteSuperior")?.condicao === "exausto");
t("Ocular Superior cego", c("venenoOcularSuperior")?.condicao === "cego");
t("sem efeito ativo não aplica", A.condicaoVenenoGas?.("venenoLetargico",
  est("venenoLetargico", { efeitoAtivo: false })) === null);
t("encerrado não aplica", A.condicaoVenenoGas?.("venenoLetargico",
  est("venenoLetargico", { encerrado: true })) === null);
t("veneno sem condição nomeada = null (assistido)",
  c("venenoDebilitante") === null && c("venenoOcular") === null
  && c("venenoDeCoceira") === null);
// Soníferos: inconsciente só no limiar de falhas (6/5/4)
t("Sonífero Menor 5 falhas ainda não",
  c("soniferoMenor", { falhas: 5 }) === null);
t("Sonífero Menor 6 falhas inconsciente",
  c("soniferoMenor", { falhas: 6 })?.condicao === "inconsciente");
t("Sonífero 5 falhas inconsciente",
  c("sonifero", { falhas: 5 })?.condicao === "inconsciente");
t("Sonífero Superior 4 falhas inconsciente",
  c("soniferoSuperior", { falhas: 4 })?.condicao === "inconsciente");
// Especiais: paralisado 1º turno (Escorpião/Salamandra), 3 falhas
// paralisado, turno seguinte inconsciente + Vit 0
t("Escorpião penalidade completa -3/10 turno",
  A.penalidadesVeneno("venenoDoEscorpiaoVermelho")?.geral === -3
  && A.penalidadesVeneno("venenoDoEscorpiaoVermelho")?.danoTurno === 10);
t("Escorpião 1ª falha paralisado 1 turno",
  c("venenoDoEscorpiaoVermelho")?.condicao === "paralisado"
  && c("venenoDoEscorpiaoVermelho")?.turnos === 1);
t("Salamandra 1ª falha paralisado 1 turno",
  c("venenoDaSalamandraNegra")?.condicao === "paralisado"
  && c("venenoDaSalamandraNegra")?.turnos === 1);
t("1º turno já aplicado não reaplica",
  c("venenoDaSalamandraNegra", { falhas: 1, paralisiaPrimeiroTurno: true }) === null);
t("Morte Rubra 2 falhas sem condição", c("morteRubra", { falhas: 2 }) === null);
t("Morte Rubra 3 falhas paralisado",
  c("morteRubra", { falhas: 3 })?.condicao === "paralisado");
t("Especial turno seguinte inconsciente+Vit0",
  c("morteRubra", { falhas: 3, progressaoEspecial: "paralisado" })?.condicao === "inconsciente"
  && c("morteRubra", { falhas: 3, progressaoEspecial: "paralisado" })?.vitZero === true);
// Categoria Especial: Dif Dokujutsu 8+Venefício, vence mistura, sem 3 sucessos
const esp = A.planoUsoVeneno("morteRubra", { meio: "correnteSanguinea", veneficio: 20 });
t("Especial Dif Dokujutsu", esp.ok && esp.difResistencia === 28 && esp.categoria === 7);
t("Especial vence mistura cat6",
  A.resolverMisturaVenenos(["venenoOcularSuperior", "morteRubra"]).venenoId === "morteRubra");
let eEsp = A.estadoVenenoInicial(esp);
for (let i = 0; i < 3; i++) eEsp = A.transicaoVeneno(eEsp, { tipo: "resistencia", sucesso: true });
t("Especial sem regra dos 3 sucessos", eEsp.encerrado === false);
// Contágio provado: corrente grau3+ genérico, grau2+ Dokujutsu (p.75/p.9)
const prova = (grau, extra = {}) => A.planoUsoVeneno("venenoParalisante",
  { meio: "correnteSanguinea", veneficio: 12,
    prova: { acertou: true, grau, causouDano: true, tipoArma: "perfuração", ...extra } });
t("corrente grau2 genérico não contagia", prova(2).ok === false);
t("corrente grau3 contagia provado", prova(3).ok === true && prova(3).contagioProvado === true);
t("corrente grau2 Dokujutsu contagia", prova(2, { dokujutsu: true }).ok === true);
t("corrente esmagamento não injeta", prova(3, { tipoArma: "esmagamento" }).ok === false);
t("corrente sem acerto não contagia", prova(3, { acertou: false }).ok === false);
const toque = (extra = {}) => A.planoUsoVeneno("venenoLetargico",
  { meio: "toque", veneficio: 10, prova: { acertou: true, causouDano: true, ...extra } });
t("toque acerto+dano contagia", toque().ok === true);
t("toque sem dano não contagia (genérico)", toque({ causouDano: false }).ok === false);
t("toque Dokujutsu basta acertar",
  toque({ causouDano: false, dokujutsu: true }).ok === true);
t("sem prova segue uso manual da mesa (não inventa)",
  A.planoUsoVeneno("venenoParalisante", { meio: "correnteSanguinea" }).contagioProvado === false);
// Executor em produção: sincroniza condição, remove ao encerrar, P2 honesto
t("documents sincroniza condição do veneno",
  /_sincronizarCondicaoVeneno/.test(docs) && /condicaoVenenoGas/.test(docs));
t("condição do veneno marcada p/ remoção própria",
  /venenoId/.test(docs.slice(docs.indexOf("async _aplicarCondicaoInterno"),
    docs.indexOf("async _aplicarCondicaoInterno") + 6000)));
const iUsar = docs.indexOf("async usarVeneno(");
const trechoUsar = docs.slice(iUsar, iUsar + 2600);
t("P2 usarVeneno aplicado:false sem gravar",
  /aplicado: false/.test(trechoUsar) && /não foi aplicado|não gravou/.test(trechoUsar));
t("ataque envenenado contagia com prova do acerto",
  /prova:/.test(docs) && /usarVeneno\(/.test(docs.slice(docs.indexOf("async rollAtaque"),
    docs.indexOf("async rollAtaque") + 30000)));
console.log(`venenos condição/contágio: ${ok}/${total}`);
if (ok !== total) process.exit(1);
