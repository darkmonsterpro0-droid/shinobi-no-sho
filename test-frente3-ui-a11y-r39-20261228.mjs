// Frente 3 R39 2026-12-28 — ganchos R38 de UI:
// (1) Campo de distancia do Lariat Nv8 (H1 p.63): executor
//     R38 aceita opts.distanciaAntesMetros, mas nenhuma
//     superficie declarava — bonus da evolucao inalcançavel.
// (2) Pre do Shikigami: se o plano expoe, tabela do helper
//     cai; se nao expoe, mantem e registra (condicional).
// (3) Vizinha: PT vazando em en (previa Dokujutsu), alvo
//     .nara-cena 24px fora da Principal, i18n paridade.
import { readFileSync, existsSync, readdirSync } from "node:fs";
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
const ficha = ler("./module/sheets/actor-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const tplHud = ler("./templates/hud/poderes.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const gateHelper = ler("./module/gate-kami-nintai-ficha.mjs");

// i18n paridade/placeholders/mortas (metodo das rodadas).
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const lerArvore = (dir, ext) => readdirSync(
  new URL(dir, import.meta.url), { recursive: true })
  .filter((f) => String(f).endsWith(ext))
  .map((f) => ler(`${dir}/${f}`)).join("\n");
const fontes = lerArvore("./module", ".mjs")
  + lerArvore("./templates", ".hbs");
t("zero chave morta (nome final aparece em module/templates)",
  Object.keys(P).every((k) => fontes.includes(k.split(".").at(-1))
    || ler("./system.json").includes(k)));

// (1) Helper puro do Lariat lendo o plano.
const helperExiste = existsSync(new URL(
  "./module/lariat-distancia-ficha.mjs", import.meta.url));
t("helper lariat-distancia-ficha existe", helperExiste);
const helper = helperExiste
  ? await import("./module/lariat-distancia-ficha.mjs") : {};
const { estadoLariatDistancia, distanciaDeclaradaLariat } = helper;
const { planoNintaijutsuH1, planoKamijutsuH1 } =
  await import("./module/automacao.mjs");
const est = estadoLariatDistancia?.(10);
t("estado le evolucao/passo/teto/base do plano (8/5/3/1)",
  est?.nivelEvolucao === 8 && est?.passoMetros === 5
  && est?.tetoBonus === 3 && est?.bonusBase === 1
  && est?.bonusPorPasso === 1);
t("estado confere com o plano (bonus no passo e no teto)",
  planoNintaijutsuH1({ nivel: est?.nivelEvolucao,
    distanciaAntesMetros: est?.passoMetros })
    .efeitos.lariat.bonusEvolucaoNv8 === est?.bonusPorPasso
  && planoNintaijutsuH1({ nivel: est?.nivelEvolucao,
    distanciaAntesMetros: 10000 })
    .efeitos.lariat.bonusEvolucaoNv8 === est?.tetoBonus
  && planoNintaijutsuH1({ nivel: est?.nivelEvolucao - 1,
    distanciaAntesMetros: 10000 })
    .efeitos.lariat.bonusEvolucaoNv8 === null);
t("sem nivel da evolucao: sem campo (null), nada cunhado",
  estadoLariatDistancia?.(7) === null
  && estadoLariatDistancia?.(0) === null
  && estadoLariatDistancia?.(null) === null
  && estadoLariatDistancia?.("8") === null);
t("distancia vazia/invalida/negativa = nao declarada",
  distanciaDeclaradaLariat?.("") === undefined
  && distanciaDeclaradaLariat?.(null) === undefined
  && distanciaDeclaradaLariat?.("abc") === undefined
  && distanciaDeclaradaLariat?.(-5) === undefined
  && distanciaDeclaradaLariat?.(Infinity) === undefined);
t("distancia declarada: piso, zero vale, texto numerico vale",
  distanciaDeclaradaLariat?.(17.9) === 17
  && distanciaDeclaradaLariat?.(0) === 0
  && distanciaDeclaradaLariat?.("12") === 12);
t("executor aceita distanciaAntesMetros (R38, so leitura)",
  docs.includes("distanciaAntesMetros: opts?.distanciaAntesMetros"));
t("HUD: campo na linha do Lariat + handler passa ao executor",
  tplHud.includes("data-lariat-distancia")
  && tplHud.includes("lariatDistancia")
  && hud.includes("distanciaDeclaradaLariat")
  && hud.includes("distanciaAntesMetros"));
t("ficha Poderes: campo na linha + handler passa ao executor",
  tplFicha.includes("data-lariat-distancia")
  && tplFicha.includes("lariatDistancia")
  && ficha.includes("distanciaDeclaradaLariat")
  && ficha.includes("distanciaAntesMetros"));
t("campo numerico rotulado, vazio permitido (sem required)",
  /data-lariat-distancia[^>]*type="number"|type="number"[^>]*data-lariat-distancia/
    .test(tplHud + tplFicha)
  && !(tplHud + tplFicha).includes("data-lariat-distancia required"));
for (const nome of ["LariatDistanciaRotulo", "LariatDistanciaNota",
    "LariatDistanciaAria"]) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas, sem pagina, usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && !/H1|p\.\s?\d/.test(P[k] + E[k])
    && (ficha + hud + tplFicha + tplHud).includes(nome));
}
t("nota declara soma nao-consta + sem distancia sem bonus",
  /não consta/.test(P["SHINOBI.Loc.LariatDistanciaNota"] ?? "")
  && /does not state/.test(E["SHINOBI.Loc.LariatDistanciaNota"] ?? "")
  && ph(P["SHINOBI.Loc.LariatDistanciaNota"] ?? "")
    === "base,bonus,nivel,passo,teto");
t("nenhum numero da evolucao copiado nas superficies",
  !/\+1[^<]{0,20}5\s?m|teto \+3|max\. \+3/.test(tplHud + tplFicha));

// (2) Shikigami: plano expoe pre? condicional honesto.
const planoKami = planoKamijutsuH1({});
// Pre do Shikigami = Kami Ninpou + Arte/Espirito no plano
// (julgamento.shikigamiNivel e pre DELE, nao do Shikigami).
const planoExpoeShikigami =
  /kamiNinpou|arteOuEspirito|shikigamiNoMai/i
    .test(JSON.stringify(planoKami));
if (planoExpoeShikigami) {
  t("plano expoe pre Shikigami: tabela do helper caiu",
    !gateHelper.includes("PRE_SHIKIGAMI"));
} else {
  t("plano nao expoe pre Shikigami: tabela minima mantida",
    gateHelper.includes("PRE_SHIKIGAMI")
    && gateHelper.includes("gancho"));
  const gate = await import("./module/gate-kami-nintai-ficha.mjs");
  const avisos = gate.avisosGateKamiNintai(
    [{ type: "hijutsu", name: "kamijutsu",
       system: { hijutsuId: "kamijutsu", nivel: 2,
         efeitosEscolhidos: [] } },
     { type: "talento", name: "shikigamiNoMaiNivel1",
       system: { aptidaoId: "shikigamiNoMaiNivel1" } }],
    { arte: 3, espirito: 5 });
  t("gate Shikigami segue avisando sem pre cumprido",
    avisos.some((a) =>
      a.chave === "SHINOBI.Loc.NotifShikigamiPreRequisitos"));
}

// (3) Vizinha.
t("previa Dokujutsu sem PT hardcoded no HUD (alcance localizado)",
  !hud.includes("2×Venefício")
  && (hud + tplHud).includes("PreviaDokuAlcance"));
t("en PreviaDokuResumo sem Veneficio acentuado vazando",
  !/Venefício/.test(E["SHINOBI.Loc.PreviaDokuResumo"] ?? "x"));
for (const nome of ["PreviaDokuAlcance"]) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k] && hud.includes(nome)
    && ph(P[k]) === "alcance,veneficio");
}
const camadaR39 = css.slice(css.indexOf("Frente 3 rodada 39"));
t("CSS R39: campo Lariat alvo>=32px fora da Principal",
  camadaR39.includes("lariat-distancia")
  && /min-height:32px/.test(camadaR39));
t("CSS R39: escala 112/125% (var --sns-escala-fonte)",
  /font-size:calc\([^)]*--sns-escala-fonte/.test(camadaR39));
t("CSS R39: .nara-cena volta a 32px (auditoria alvo)",
  /\.nara-cena\{[^}]*min-height:32px/.test(camadaR39));
t("CSS R39: foco visivel + forced-colors + reduced-motion",
  camadaR39.includes(":focus-visible")
  && camadaR39.includes("forced-colors:active")
  && camadaR39.includes("CanvasText")
  && camadaR39.includes("Highlight")
  && camadaR39.includes("prefers-reduced-motion:reduce"));
t("CSS R39: palavras inteiras, sem fonte fixa fora da escala",
  camadaR39.includes("word-break:normal")
  && !/font-size:(?!calc|max\()\d/.test(camadaR39));
t("nota Lariat em texto visivel (nunca so title/cor)",
  tplHud.includes("lariatDistancia.nota")
  && tplFicha.includes("lariatDistancia.nota"));
t("invariantes: sem nuvem/alvo/iniciativa novos no HUD",
  !/nuvem/i.test(tplHud) && !tplHud.includes("data-iniciativa"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
