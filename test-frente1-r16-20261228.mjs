// Frente 1 R16 2026-12-28 — ganchos R15 (Nara) + vizinhos.
// Livro (LB, offset 0, conferido R15 pp.168-173):
// 1. Kage Shibari/Mane: silenciosa sob camuflagem/cobertura/
//    furtivo = -3 Esquiva/Antecipar, sem outras defesas; lenta
//    às vistas = -3 precisão CD do usuário (p.169). Shuriken:
//    -2 Esquiva/Antecipar se intenção desconhecida (pp.170-171).
//    Fato da cena = declaração (padrão Correnteza R8), nunca
//    automático. Consumidor no fluxo CD existente.
// 2. Escapar do vínculo: ação padrão da vítima, Força Dif
//    9+nível usado+½Int do usuário (p.169, todas as técnicas
//    do poder; Kage Nui Costurar sem Escapar, p.172).
//    Kubishibari escapado volta ao Mane/Shibari; totalmente
//    livre = fatigada até fim do próximo turno dela (p.171).
// 3. Shikakyu no Jutsu: +2 iniciativa (p.165) nos derivados
//    (fonte única, ao lado Diligente/Acelerado/Surdo).
// 4. Vizinhos: rollBolhaTinta (gasta chakra, trava sem gate) e
//    tentarSeSoltar (rola/remove agarre sem gate) no padrão
//    dono/mestre das rodadas anteriores.
import { readFileSync } from "node:fs";
import { planoConsequenciaRestrito }
  from "./module/restritos-consequencia.mjs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
const ator = ler("./module/data/actor.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};
const ctx = { comprado: 6, nivelUsado: 5, inteligencia: 7,
  espirito: 6, forca: 5, cc: 8 };
const dif = 9 + 5 + Math.ceil(7 / 2); // 18

// 2a. Plano declara Dif de escape fechada (p.169).
for (const id of ["kageShibari", "kageMane", "kagezukami",
  "kageManeShuriken", "kageyose"])
  t(`${id} escapeNara Dif ${dif} (9+nível+½Int, p.169)`,
    planoConsequenciaRestrito("nara", id, ctx)
      .escapeNara?.dif === dif);
t("kageNui sem escape (Costurar sem Escapar, p.172)",
  !planoConsequenciaRestrito("nara", "kageNui", ctx).escapeNara);
const kubi = planoConsequenciaRestrito("nara", "kageKubishibari", ctx);
t("kubishibari tick carrega Dif de escape (p.171)",
  kubi.tick?.difEscapeNara === dif);
t("shibari/zukami/shuriken vínculo c/ concentração (libera ao quebrar)",
  ["kageShibari", "kagezukami", "kageManeShuriken"].every((id) =>
    planoConsequenciaRestrito("nara", id, ctx)
      .vinculoUsuario === true));

// 1. Declaração da cena -> card -> fluxo, saneada por efeito.
t("diálogo restrito oferece silenciosa/lenta/intenção (declaração)",
  doc.includes("naraSilenciosa") && doc.includes("naraLenta")
  && doc.includes("naraIntencaoDesconhecida"));
const flags = trecho(doc, "_ataqueFlagsFluxo(opts = {}) {",
  "_preparoDoFluxo(");
t("flag naraCena saneada (whitelist por efeito, card forjado não cunha)",
  flags.includes("naraCena") && flags.includes("silenciosa")
  && flags.includes("intencaoDesconhecida"));
const aplicar = trecho(doc, "static async _aplicarEfeitoPoderChat(msg) {",
  "v2.59.0 — Efeitos de início de turno");
t("Aplicar passa declaração do card ao fluxo CD",
  aplicar.includes("naraCena") && aplicar.includes("passivasCena"));

// 1b. Consumidor: validarDefesa/modificador + lenta no CD.
const validar = trecho(doc, "validarDefesa(atacante, tipo, opts = {}) {",
  "_difEsquivaFluxo(");
t("silenciosa barra outras defesas (só Esquiva/Antecipar, p.169)",
  validar.includes("naraCena") && validar.includes("silenciosa"));
const modDef = trecho(doc, "_modificadorDefesaCondicoes(atacante, tipo, opts = {}) {",
  "validarDefesa(atacante, tipo, opts = {}) {");
t("-3 silenciosa / -2 intenção em Esquiva/Antecipar no modificador",
  modDef.includes("naraCena") && modDef.includes("-3")
  && modDef.includes("-2"));
t("lenta -3 precisão CD na entrada do fluxo (fonte única)",
  doc.includes("_naraLentaAplicada") || doc.includes("naraLenta"));
const opcoes = trecho(doc, "_opcoesDefesaPrompt(defensor, habilidadeId, ataque) {",
  "_temDefesaAliadoValida(");
t("prompt de defesa passa naraCena à validação",
  opcoes.includes("naraCena"));

// 2b. Executor de escape da vítima.
const conseq = trecho(doc, "static async _aplicarConsequenciaRestrita(",
  "static async aplicarEfeitoPoderChat(");
t("consequência grava escapeNara na condição da vítima",
  conseq.includes("escapeNara"));
t("aplicarCondicao guarda escapeNara saneado na flag",
  doc.includes("escapeNara:") || doc.includes("opts.escapeNara"));
const escape = trecho(doc, "async escaparVinculoNara(",
  "async imobilizarAgarre(")
  || trecho(doc, "escaparVinculoNara", "tentarSeSoltar");
t("escaparVinculoNara existe com gate+trava (ação da vítima)",
  escape.includes("_motivoGateUso") && escape.includes("_comTravaAtor"));
t("escape rola Força contra a Dif gravada",
  /rollAtributo\("for"/.test(escape) && escape.includes("dif"));
t("escape sucesso remove só a condição do vínculo",
  escape.includes("removerCondicao") && escape.includes("efeitoVinculo"));
t("kubishibari escapado: volta ao vínculo ou fatigada 1 turno (p.171)",
  escape.includes("kageKubishibari") && escape.includes("fatigado"));

// 3. +2 iniciativa Shikakyu nos derivados (p.165).
t("derivados somam +2 iniciativa com AE shikakyuNoJutsu próprio",
  ator.includes("shikakyuNoJutsu") && ator.includes("iniciativaBonus"));
t("composição de iniciativa expõe shikakyu",
  /iniciativaComposicao:[\s\S]{0,300}shikakyu/.test(ator));

// 4. Vizinhos gate dono/mestre.
const bolha = trecho(doc, "async rollBolhaTinta(opts = {}) {",
  "async _rollBolhaTintaInterno(");
t("rollBolhaTinta gate dono/mestre + trava (gasta chakra)",
  bolha.includes("_motivoGateUso") && bolha.includes("_comTravaAtor"));
const soltar = trecho(doc, "async tentarSeSoltar(parId, modo = \"cc\") {",
  "async _tentarSeSoltarInterno(");
t("tentarSeSoltar gate dono/mestre + trava",
  soltar.includes("_motivoGateUso") && soltar.includes("_comTravaAtor"));

console.log(`frente1-r16: ${ok}/${total}`);
if (ok !== total) process.exit(1);
