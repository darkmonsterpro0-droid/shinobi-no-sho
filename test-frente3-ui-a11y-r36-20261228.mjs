// Frente 3 R36 2026-12-28 — ganchos R35 de UI:
// (1) Resumo do modo Jinchuuriki completo na superficie
//     (HUD+ficha): acelerado/selos proibidos/+N tecnicas/
//     Agi/bloqueio projetil lidos do helper sincrono
//     _beneficiosModoJinchuuriki (R35 F1), sem numero
//     copiado na UI; modo forjado nao mostra beneficio.
// (2) Vertente do Jiton: sem campo no schema do container
//     nem consumidor no executor -> nao cunhar seletor;
//     nota honesta visivel no item + gancho no relatorio.
// (3) Auditoria: motivo do tile Jin no aria-label (antes
//     so title/data-motivo/nota solta), requer-nivel no
//     aria, CSS R36 escala/palavras/forced/reduced.
import { readFileSync, existsSync } from "node:fs";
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
const itemSheet = ler("./module/sheets/item-sheet.mjs");
const tplJin = ler("./templates/hud/jinchuuriki.hbs");
const tplApt = ler("./templates/actor/aptidoes.hbs");
const tplHij = ler("./templates/item/hijutsu.hbs");
const css = ler("./styles/sistema.css");
const helperPath = "./module/sheets/jin-modo-resumo.mjs";
const helper = existsSync(new URL(helperPath, import.meta.url))
  ? ler(helperPath) : "";

// i18n paridade/placeholders/chaves novas usadas.
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const NOVAS = ["JinBeneficioAcelerado", "JinBeneficioSelosProibidos",
  "JinBeneficioTecnicas", "JinBeneficioAgilidade",
  "JinBeneficioBloqueiaProjetil", "JitonVertenteNaoGuardada"];
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && (helper + hud + ficha + itemSheet + tplHij).includes(nome));
}

// (1) Helper puro comportamental: numeros vem do objeto
// de beneficios (executor), nunca literais da UI.
let resumo = null;
try { resumo = (await import(helperPath)).resumoModoJinTexto; }
catch { resumo = null; }
t("helper resumoModoJinTexto exportado", typeof resumo === "function");
const locPt = (chave, reserva) => P[chave] ?? reserva;
const locEn = (chave, reserva) => E[chave] ?? reserva;
if (resumo) {
  const modo = resumo({ beneficios: { modo: "modo",
    bonusAgilidade: 2, acelerado: true, bloqueiaProjetil: true,
    podeSelos: false, bonusDanoTecnicas: 0, durezaCorpo: 2 },
    bonusPotenciaMaior: 0 }, locPt);
  t("Modo: acelerado+selos+Agi do helper em texto",
    /acelerado/.test(modo) && /selos de mão proibidos/.test(modo)
    && /Agilidade \+2/.test(modo) && /dureza de corpo 2/.test(modo));
  const forma = resumo({ beneficios: { modo: "forma",
    bonusAgilidade: 0, acelerado: false, bloqueiaProjetil: true,
    podeSelos: false, bonusDanoTecnicas: 2, durezaCorpo: 3 },
    bonusPotenciaMaior: 5 }, locPt);
  t("Forma: +2 tecnicas do helper, sem acelerado/Agi",
    /técnicas \+2/.test(forma) && !/acelerado/.test(forma)
    && !/Agilidade/.test(forma)
    && /Potência da Besta Maior \+5/.test(forma));
  const mantoEn = resumo({ beneficios: { modo: "manto",
    bonusAgilidade: 0, acelerado: true, bloqueiaProjetil: true,
    podeSelos: true, bonusDanoTecnicas: 0, durezaCorpo: 1 },
    bonusPotenciaMaior: 0 }, locEn);
  t("Manto en sem PT vazando",
    /accelerated/.test(mantoEn) && !/selos|dureza/.test(mantoEn));
  const kurama = resumo({ beneficios: { modo: "kurama",
    bonusAgilidade: 2, acelerado: true, bloqueiaProjetil: true,
    podeSelos: true, bonusDanoTecnicas: 0, durezaCorpo: 3 },
    bonusPotenciaMaior: 4 }, locPt);
  t("Kurama: Agi/potencia do helper+resumo, acelerado",
    /Agilidade \+2/.test(kurama)
    && /Potência da Besta Maior \+4/.test(kurama)
    && /acelerado/.test(kurama) && !/selos de mão proibidos/.test(kurama));
  t("forjado/sem modo nao cunha beneficio",
    resumo({ beneficios: { modo: "", bonusAgilidade: 2,
      acelerado: true, podeSelos: false, bonusDanoTecnicas: 2,
      durezaCorpo: 3 }, bonusPotenciaMaior: 4 }, locPt) === ""
    && resumo({}, locPt) === "" && resumo(null, locPt) === "");
  t("numero nao copiado: helper sem literal de beneficio",
    !/bonusAgilidade:\s*\d|bonusDanoTecnicas:\s*\d|durezaCorpo:\s*\d/
      .test(helper));
}
// HUD e ficha consomem o mesmo helper (sem segunda verdade).
t("HUD usa helper + _beneficiosModoJinchuuriki",
  hud.includes("resumoModoJinTexto")
  && hud.includes("_beneficiosModoJinchuuriki"));
t("ficha usa helper + _beneficiosModoJinchuuriki",
  ficha.includes("resumoModoJinTexto")
  && ficha.includes("_beneficiosModoJinchuuriki"));
t("ficha aptidoes mostra modo atual + beneficios em texto",
  tplApt.includes("jinchuuriki.modoAtualTexto")
  && tplApt.includes("jinchuuriki.beneficiosModoTexto"));
t("HUD mantem modo/beneficios em texto visivel",
  tplJin.includes("jinchuuriki.modoAtualTexto")
  && tplJin.includes("jinchuuriki.beneficiosModoTexto"));

// (2) Jiton: nota honesta, nenhum seletor cunhado.
t("item jiton2 ganha nota de vertente nao guardada",
  itemSheet.includes("jitonVertenteNota")
  && itemSheet.includes('"jiton2"')
  && tplHij.includes("ficha.jitonVertenteNota")
  && tplHij.includes('role="note"'));
t("sem seletor de vertente cunhado sem executor",
  !tplHij.includes("vertenteJiton")
  && !itemSheet.includes("definirVertente"));

// (3) Auditoria: aria do tile nomeia motivo/requer.
t("aria exclusivo inclui motivoModo",
  /aria-label="\{\{e\.nome\}\}.*\{\{#if e\.motivoModo\}\} — \{\{e\.motivoModo\}\}/
    .test(tplJin));
t("aria tecnica/exclusivo inclui requer nivel",
  (tplJin.match(/aria-label="\{\{[te]\.nome\}\}.*RequerNv/g) ?? [])
    .length >= 2);
const camada = css.slice(css.lastIndexOf("rodada 36"));
t("CSS R36 escala 112/125 + palavras inteiras",
  camada.includes("--sns-escala-fonte")
  && camada.includes("overflow-wrap:normal"));
t("CSS R36 forced-colors + reduced-motion + foco",
  camada.includes("forced-colors")
  && camada.includes("prefers-reduced-motion")
  && camada.includes(":focus-visible"));
t("CSS R36 nao toca alvo da ficha inicial",
  !/principal/i.test(camada));

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
