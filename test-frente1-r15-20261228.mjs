// Frente 1 R15 2026-12-28 — ganchos R14 (Inuzuka) + vizinhos.
// Livro conferido no PDF (LB, offset 0):
// 1. Tsuuga (p.166): atropelar com investida, "causa dano igual
//    a um ataque com garras"; Vigor Dif 2+CC é só "para não ser
//    derrubado" — quem resiste sofre o dano, só não cai.
//    Garouga (p.167) = Tsuuga +6; Ooiga (p.167) = Tsuuga
//    +nível do poder. Plano declara danoMesmoResistindo (R14),
//    mas o executor pulava quem resistiu (continue) e o dano
//    do fluxo nasce só da consequência (danoBase 0 no fluxo).
//    Nikudan (p.152): dano vai pelo rollAtaque dedicado, Vigor
//    só derrubar — plano sem danoBase/flag, nada a consumir.
//    Kaiten ofensivo (pp.160-161)/Kuushou (p.161): plano só
//    declara caído (dano juuken é do ataque), sem flag.
// 2. Shikakyu no Jutsu (p.165): contínua, garras/mordida letal
//    (Força÷2)+dano de arma 1 (Nv4:2, Nv5:3, Nv6:4 máx.),
//    +1 Intimidação, +2 iniciativa. Forma desarmada não
//    existia no seletor (só nota do buff). Exige Hakken
//    (gateado R14 em TECNICA_APTIDAO_REQUERIDA).
// 3. Vizinho: selecionarAtaqueDesarmado grava flag e cobra
//    Nekozume (4 chakra, GAS p.100) com trava, mas sem gate
//    dono/mestre (padrão equipar R14).
import { readFileSync } from "node:fs";
import { planoConsequenciaRestrito }
  from "./module/restritos-consequencia.mjs";
import { TECNICA_APTIDAO_REQUERIDA } from "./module/config.mjs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// Planos: flag só onde o livro manda dano mesmo resistindo.
const ctx = { comprado: 8, nivelUsado: 8, forca: 7, cc: 9 };
t("tsuuga/garouga/ooiga declaram danoMesmoResistindo (pp.166-167)",
  ["tsuuga", "garouga", "ooigaGatenga"].every((id) =>
    planoConsequenciaRestrito("inuzuka", id, ctx)
      .danoMesmoResistindo === true));
t("nikudan sem danoBase/flag no plano (dano é do ataque, p.152)",
  !planoConsequenciaRestrito("akimichi", "nikudanSensha", ctx)
    .danoBase
  && !planoConsequenciaRestrito("akimichi", "nikudanSensha", ctx)
    .danoMesmoResistindo);
t("kaiten/kuushou sem flag (plano só caído, pp.160-161)",
  !planoConsequenciaRestrito("hyuuga", "hakkeshouKaiten", ctx)
    .danoMesmoResistindo
  && !planoConsequenciaRestrito("hyuuga", "hakkeKuushou", ctx)
    .danoMesmoResistindo);
t("shikakyu exige Hakken (p.165, gate R14 intacto)",
  TECNICA_APTIDAO_REQUERIDA.shikakyuNoJutsu === "hakkenNoJutsu");

// 1. Executor consome a flag: resistiu não pula o dano, mas
//    caído (condições de falha) continua só na falha, e as
//    demais consequências (dreno/sangrando/cura/transferência)
//    não vazam para quem resistiu só por causa da flag.
const conseq = trecho(doc, "static async _aplicarConsequenciaRestrita(",
  "static async aplicarEfeitoPoderChat(");
t("executor lê danoMesmoResistindo do plano",
  conseq.includes("danoMesmoResistindo"));
t("continue de quem resistiu respeita a flag",
  /resistiu && !plano\.condicoesSucesso\?\.length[\s\S]{0,200}danoMesmo/.test(conseq)
  || /!danoMesmoResistindo/.test(conseq));
t("dreno/sangrando/cura/transferência barrados no resistiu+flag",
  (conseq.match(/!danoMesmoResistindo/g) ?? []).length >= 3
  || conseq.includes("soDanoMesmoResistindo"));

// 2. Forma desarmada Shikakyu no padrão Juuken/Nekozume:
//    só com o efeito contínuo ativo (AE próprio), dano
//    ½Força↑ + danoArmaShikakyu(nível do poder), letal.
const formas = trecho(doc, "ataquesDesarmadosDisponiveis() {",
  "ataqueDesarmado() {");
t("forma shikakyu listada nas disponíveis (p.165)",
  formas.includes('id: "shikakyu"'));
t("forma exige AE shikakyuNoJutsu ativo do próprio usuário",
  formas.includes("shikakyuNoJutsu") && formas.includes("disabled"));
t("dano da forma = ½Força↑ + danoArmaShikakyu, letal (p.165)",
  formas.includes("danoArmaShikakyu") && /letal: true/.test(
    formas.slice(formas.indexOf('id: "shikakyu"'))));
t("fluxo aceita formaDesarmadaId shikakyu (whitelist)",
  doc.includes('"basico", "potenciaBesta", "nekozume", "juuken", "shikakyu"')
  || doc.includes('"shikakyu"]'));

// 3. Vizinho: selecionar forma com gate dono/mestre.
const selecionar = trecho(doc, "async selecionarAtaqueDesarmado(id) {",
  "async _selecionarAtaqueDesarmadoInterno(id) {")
  + trecho(doc, "async _selecionarAtaqueDesarmadoInterno(id) {",
    "/**\n   * v2.15.0");
t("selecionarAtaqueDesarmado gate dono/mestre + trava",
  selecionar.includes("_motivoGateUso")
  && selecionar.includes("_comTravaAtor"));

console.log(`frente1-r15: ${ok}/${total}`);
if (ok !== total) process.exit(1);
