// Frente 3 R35 2026-12-28 — ganchos R34 de UI:
// (1) flags do capanga Parceiro (LB p.281) migram p/ schema
//     system.pdm.* tri-estado (null = nao declarado; leitura
//     das 3 fontes da consolidacao R31 nao quebra: schema
//     false inicial mascararia a flag legada) + Vitalidade
//     declarada altera o maximo EXIBIDO na ficha NPC (so
//     declarada; capanga comum nao muda o maximo).
// (2) Exclusivas Bijuu no HUD: custo/modo lidos do plano
//     planoBijuuExclusivasH1 (R34 Gobi->Kyuubi sem consumidor
//     na superficie; Forca-Vapor caia em "custo nao consta"
//     debitando custoForcaVapor no executor), modo exigido/
//     Restricao de Uso em texto visivel + aria, bloqueado
//     por modo com motivo visivel e desabilitado focavel;
//     modo atual localizado (id cru vazava em en) +
//     beneficios sincronos existentes (dureza do modo,
//     Potencia Maior, Kurama do plano).
// (3) Auditoria a11y/i18n das superficies tocadas.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(JSON.parse(ler("./lang/pt-BR.json")));
const E = plano(JSON.parse(ler("./lang/en.json")));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const helper = ler("./module/localizar-motivo.mjs");
// R36: chaves JinBeneficio* migraram p/ o helper unico do
// resumo do modo (HUD+ficha consomem) — fonte do assert.
const resumoJin = ler("./module/sheets/jin-modo-resumo.mjs");
const dados = ler("./module/data/actor.mjs");
const tplJin = ler("./templates/hud/jinchuuriki.hbs");
const tplHeader = ler("./templates/actor/header.hbs");
const css = ler("./styles/sistema.css");

// i18n paridade/placeholders/chaves novas.
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const NOVAS = ["CapangaVitMaxDeclarada", "JinExigeModo",
  "JinRestricaoUsoGobi", "JinBeneficioDureza",
  "JinBeneficioPotenciaMaior", "JinBeneficioKurama"];
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && (helper + hud + ficha + tplJin + tplHeader + resumoJin).includes(nome));
}

// (1) Schema tri-estado: null nao mascara flag legada na
// leitura documents (bool() so aceita boolean; vit so
// inteiro). initial false/0 quebraria a fonte legada.
const blocoPdm = dados.slice(dados.indexOf("schema.pdm"));
t("schema pdm parceiro/falha tri-estado nullable",
  /parceiro: new fields\.BooleanField\(\{[^}]*nullable: true[^}]*initial: null/.test(blocoPdm)
  && /falhaExplicita: new fields\.BooleanField\(\{[^}]*nullable: true[^}]*initial: null/.test(blocoPdm));
t("schema pdm vitalidadeDeclarada nullable 2..999",
  /vitalidadeDeclarada: new fields\.NumberField\(\{[^}]*nullable: true[^}]*initial: null[^}]*min: 2[^}]*max: 999/.test(blocoPdm));
t("template grava system.pdm.*, nao flags",
  tplHeader.includes('name="system.pdm.parceiro"')
  && tplHeader.includes('name="system.pdm.vitalidadeDeclarada"')
  && tplHeader.includes('name="system.pdm.falhaExplicita"')
  && !tplHeader.includes("flags.shinobi-no-sho.pdmCapanga"));
t("ficha le declaracao unificada (3 fontes, sem duplicar)",
  ficha.includes("_declaracaoCapangaLB"));
t("limpar Vit declarada grava null explicito",
  ficha.includes('"system.pdm.vitalidadeDeclarada"')
  && /vitalidadeDeclarada.*null|null.*vitalidadeDeclarada/s.test(ficha));
// Maximo exibido: so Parceiro+declarada; meter/aria/pct
// acompanham o exibido; nota visivel (nunca so title/cor).
t("maximo exibido so com declarada do Parceiro",
  ficha.includes("vitalidadeMaxExibida")
  && ficha.includes("vitalidadeDeclarada")
  && tplHeader.includes("vitalidadeMaxExibida")
  && tplHeader.includes("CapangaVitMaxDeclarada"));
t("meter usa maximo exibido",
  /vitalidadeMaxMeter = maxMeter\(context\.vitalidadeMaxExibida/.test(ficha)
  || /vitalidadeMaxMeter.*vitalidadeMaxExibida/.test(ficha));

// (2) Helper comportamental das exclusivas (plano real).
const lang = { atual: P };
globalThis.game = { i18n: { localize: (k) => lang.atual[k] ?? k } };
const mod = await import("./module/localizar-motivo.mjs");
t("helper exporta estadoExclusivoJinH1",
  typeof mod.estadoExclusivoJinH1 === "function");
const planoEx = { gobiFutton: { restricaoUso: true,
    aceleracaoVapor: { custoChakra: 3 },
    forcaVapor: { custoChakra: 5 } },
  rokubi: { bolhaFlutuante: { custoChakra: 2 },
    corrosao: { formaExigida: true } },
  hachibi: { tornado: { formaExigida: true } },
  sangoshou: { modoExigido: "modo" },
  vulcao: { formaExigida: true },
  tsunoori: { formaExigida: true, custoChakra: 4 },
  kyuubi: { modoKurama: { custoChakra: 10 } } };
if (typeof mod.estadoExclusivoJinH1 === "function") {
  const fv = mod.estadoExclusivoJinH1(planoEx, "forcaVapor", "");
  t("Forca-Vapor custo do plano (nao 'nao consta')",
    fv.custoPlano === 5 && fv.restricaoUso === true
    && fv.bloqueadoModo === false);
  const fvManto = mod.estadoExclusivoJinH1(planoEx, "forcaVapor", "manto");
  t("Forca-Vapor com Manto bloqueia nomeando restricao",
    fvManto.bloqueadoModo === true && !!fvManto.motivo
    && !/H1 p\./.test(fvManto.motivo));
  const bolha = mod.estadoExclusivoJinH1(planoEx, "bolhaFlutuante", "forma");
  t("Bolha Flutuante Jin custo 2 do plano, sem trava de modo",
    bolha.custoPlano === 2 && bolha.bloqueadoModo === false);
  const corr = mod.estadoExclusivoJinH1(planoEx, "corrosaoLesma", "modo");
  t("Corrosao fora da Forma bloqueia exigindo Forma",
    corr.bloqueadoModo === true
    && corr.motivo.includes(P["SHINOBI.Loc.JinModoForma"]));
  const corrOk = mod.estadoExclusivoJinH1(planoEx, "corrosaoLesma", "forma");
  t("Corrosao na Forma libera", corrOk.bloqueadoModo === false);
  const kurama = mod.estadoExclusivoJinH1(planoEx, "modoKurama", "manto");
  t("Modo Kurama exige Presenca, custo 10 do plano",
    kurama.bloqueadoModo === true && kurama.custoPlano === 10
    && kurama.motivo.includes(P["SHINOBI.Loc.JinModoPresenca"]));
  const sango = mod.estadoExclusivoJinH1(planoEx, "sangoshou", "forma");
  t("Sangoshou exige Modo (Forma nao basta, executor idem)",
    sango.bloqueadoModo === true);
  const outro = mod.estadoExclusivoJinH1(planoEx, "tintaPolvo", "");
  t("exclusivo sem plano nao cunha custo/trava",
    outro.custoPlano === null && outro.bloqueadoModo === false);
  lang.atual = E;
  const fvEn = mod.estadoExclusivoJinH1(planoEx, "forcaVapor", "manto");
  t("motivo restricao localizado en (sem PT vazando)",
    fvEn.motivo === E["SHINOBI.Loc.JinRestricaoUsoGobi"]);
  lang.atual = P;
}
t("HUD le planoBijuuExclusivasH1 (fonte existente)",
  hud.includes("planoBijuuExclusivasH1")
  && hud.includes("estadoExclusivoJinH1"));
t("tile exclusivo: modo/motivo visivel + aria + focavel",
  tplJin.includes("e.modosTexto") && tplJin.includes("e.motivoModo")
  && /role="note"[^>]*>\{\{e\.motivoModo\}\}/.test(tplJin)
  && tplJin.includes("data-motivo"));
t("modo atual localizado, nao id cru",
  tplJin.includes("jinchuuriki.modoAtualTexto")
  && !tplJin.includes("{{jinchuuriki.modoAtual}}"));
t("beneficios do modo em texto visivel",
  tplJin.includes("jinchuuriki.beneficiosModoTexto")
  && hud.includes("beneficiosModoTexto"));

// (3) CSS camada R35: escala/forced-colors/reduced-motion
// nas superficies novas; Principal ~20,6px intocada.
t("camada CSS R35 presente", css.includes("Frente 3 rodada 35"));
const camada = css.slice(css.indexOf("Frente 3 rodada 35"));
t("R35 escala fonte + forced-colors + reduced-motion",
  camada.includes("--sns-escala-fonte")
  && camada.includes("forced-colors")
  && camada.includes("prefers-reduced-motion"));
t("R35 nao mexe alvo Principal", !/principal[^{]*\{[^}]*20[.,]6/.test(camada));

// Invariantes: sem alvo/iniciativa/contagem no HUD jin,
// fichario intacto (nenhuma carta nova).
t("sem carta nova no HUD", !hud.includes('"capanga"')
  || !/CARTAS_HUD[^;]*capanga/.test(hud));

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
