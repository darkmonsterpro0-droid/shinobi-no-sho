// Frente 3 R37 2026-12-28 — ganchos R36 de UI:
// (1) Vertente Jiton: sem schema/executor de escolha ->
//     nota honesta + decisao pendente (fixa x trocavel,
//     so mestre corrige na proposta); tile bloqueado pela
//     prova de vertente oposta (executor R36) desabilita
//     com motivo visivel localizado, sem pagina na UI.
// (2) Extras Shikigami/Kamijutsu (requerAptidaoId, R36 F2)
//     e Nintaijutsu: efeito ESCOLHIDO com gate fechado
//     sumia da ficha/HUD (efeitoClaHijutsuVisivel=false)
//     sem motivo; agora aparece desabilitado focavel,
//     motivo em texto + aria-label, custo do plano/preview
//     (custo 0 do Forca Bruta nao some do tile).
// (3) Vizinha: aria-label completo (acao/custo), i18n.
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
const loc = ler("./module/localizar-motivo.mjs");
const tplHud = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const tplHij = ler("./templates/item/hijutsu.hbs");
const tplEfeito = ler("./templates/item/efeito-restrito.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const dataItem = ler("./module/data/item.mjs");

// i18n paridade/placeholders/chaves novas usadas.
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const NOVAS = ["GateAptidaoRequerida", "GateVertenteJiton",
  "MotivoExecutorVertenteJiton"];
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k] && loc.includes(nome));
}
t("nota Jiton sinaliza decisao pendente fixa x trocavel",
  /decisão pendente/.test(P["SHINOBI.Loc.JitonVertenteNaoGuardada"] ?? "")
  && /só o mestre corrige/.test(P["SHINOBI.Loc.JitonVertenteNaoGuardada"] ?? "")
  && /pending decision/.test(E["SHINOBI.Loc.JitonVertenteNaoGuardada"] ?? ""));
// Schema/executor da F1 pousaram na rodada: seletor ligado
// ao executor (espelho Hibon), nunca botao que nao grava.
t("schema+executor vertente presentes (F1)",
  dataItem.includes("vertenteJiton") && docs.includes("definirVertenteJiton"));
t("seletor vertente aria-pressed + check + motivo travado",
  tplFicha.includes('data-action="definirVertenteJiton"')
  && tplFicha.includes('aria-pressed="{{o.ativa}}"')
  && tplFicha.includes("✓") && tplFicha.includes("JitonVertenteTravadoMotivo")
  && tplFicha.includes("data-motivo"));
t("handler chama executor definirVertenteJiton",
  ficha.includes("this.actor.definirVertenteJiton(vertente)"));
for (const nome of ["JitonVertenteTitulo", "JitonVertenteAtual",
    "JitonVertentePendente", "JitonVertenteFixa",
    "JitonVertenteTravadoMotivo", "JitonVertenteSakin",
    "JitonVertenteSatetsu", "JitonVertenteAtualEstado"]) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && (ficha + itemSheet + tplFicha).includes(nome));
}

// Helper comportamental (fonte unica do gate na superficie).
let gate = null, vertente = null, localizar = null;
try {
  const m = await import("./module/localizar-motivo.mjs");
  gate = m.estadoGateAptidaoRequerida;
  vertente = m.motivoVertenteJitonTexto;
  localizar = m.localizarMotivoExecutor;
} catch { /* reproduz: helper ainda nao existe */ }
t("helper estadoGateAptidaoRequerida exportado",
  typeof gate === "function");
t("helper motivoVertenteJitonTexto exportado",
  typeof vertente === "function");
const atorSem = { items: [],
  system: { claHijutsu: { legado: false } } };
const atorCom = { items: [{ type: "talento",
    name: "Shikigami no Mai — Nível 1",
    system: { aptidaoId: "shikigamiNoMaiNivel1" } }],
  system: { claHijutsu: { legado: false } } };
const atorLegado = { items: [],
  system: { claHijutsu: { legado: true } } };
const extra = { id: "orbe", nome: "Orbe", acao: "Padrão",
  requerAptidaoId: "shikigamiNoMaiNivel1" };
const nomeReq = "Shikigami no Mai (Dança dos Espíritos de Papel) — Nível 1";
const comI18n = (dic, fn) => {
  globalThis.game = { i18n: { localize: (k) => dic[k] ?? k } };
  try { return fn(); } finally { delete globalThis.game; }
};
if (gate) {
  const fechado = comI18n(P, () => gate(atorSem, extra, nomeReq));
  t("gate fecha sem Shikigami, motivo nomeia a aptidao",
    fechado.bloqueia === true && fechado.texto.includes(nomeReq)
    && /sem essa aptidão/.test(fechado.texto));
  const fechadoEn = comI18n(E, () => gate(atorSem, extra, nomeReq));
  t("gate en sem PT vazando",
    /requires/.test(fechadoEn.texto)
    && !/sem essa|não usa/.test(fechadoEn.texto));
  t("gate abre com a aptidao possuida",
    gate(atorCom, extra, nomeReq).bloqueia === false);
  t("gate nao bloqueia legado (mesma regra do visivel)",
    gate(atorLegado, extra, nomeReq).bloqueia === false);
  t("sem requerAptidaoId nao bloqueia (Nintaijutsu)",
    gate(atorSem, { id: "forcaBruta", acao: "Padrão" }).bloqueia === false);
  t("aptidao em si nao se bloqueia",
    gate(atorSem, { id: "shikigamiNoMaiNivel1", acao: "Aptidão",
      requerAptidaoId: "shikigamiNoMaiNivel1" }).bloqueia === false);
}
if (vertente) {
  const atorSatetsu = { _motivoVertenteJiton: () =>
    "Este efeito é só da vertente Sakin do Jiton II (H1 p. 53; H2 pp. 65/67) e a ficha prova a vertente oposta — uso recusado, nada foi gasto." };
  const texto = comI18n(P, () =>
    vertente(atorSatetsu, {}, "terceiroOlho"));
  t("vertente: motivo visivel sem pagina/fonte na UI",
    /Sakin/.test(texto) && !/p\. 53|H2/.test(texto));
  const textoEn = comI18n(E, () =>
    vertente(atorSatetsu, {}, "terceiroOlho"));
  t("vertente en sem PT vazando",
    /branch/.test(textoEn) && !/vertente|ficha prova/.test(textoEn));
  t("sem prova de vertente oposta nao bloqueia",
    vertente({ _motivoVertenteJiton: () => "" }, {},
      "terceiroOlho") === "");
  const notif = comI18n(E, () => localizar(
    "Este efeito é só da vertente Sakin do Jiton II (H1 p. 53; H2 pp. 65/67) e a ficha prova a vertente oposta — uso recusado, nada foi gasto."));
  t("notificacao do executor localizada em en",
    /Sakin/.test(notif) && !/vertente|nada foi gasto/.test(notif));
}

// Superficies consomem o helper (nao copiam regra/numero).
for (const [nome, fonte] of [["HUD", hud], ["ficha", ficha],
    ["item", itemSheet]]) {
  t(`${nome} usa estadoGateAptidaoRequerida`,
    fonte.includes("estadoGateAptidaoRequerida"));
}
t("HUD+ficha usam motivoVertenteJitonTexto",
  hud.includes("motivoVertenteJitonTexto")
  && ficha.includes("motivoVertenteJitonTexto"));
// Escolhido com gate fechado nao some: filtro inclui o
// bloqueado escolhido/disponivel nas duas superficies.
t("HUD inclui escolhido bloqueado pelo gate",
  /efeitoClaHijutsuVisivel\(e, \{ \.\.\.posseClaHijutsu\(actor\), container: i \}\)\s*\|\|/.test(hud)
  || hud.includes("gateAptidaoBloqueiaEscolhido"));
t("ficha inclui escolhido bloqueado pelo gate",
  ficha.includes("gateAptidaoBloqueiaEscolhido")
  || /efeitoClaHijutsuVisivel\(e, \{ \.\.\.posseFicha, container \}\)\s*\|\|/.test(ficha));
// Motivo no campo que os templates ja mostram (texto +
// aria-label + disabled focavel com data-motivo).
t("templates mostram motivo em texto e aria",
  tplHud.includes("pre-req-h1") && tplHud.includes("e.preReqH1Texto")
  && tplFicha.includes("e.preReqH1Texto")
  && tplEfeito.includes("ficha.preReqH1Texto"));
// Custo 0 (Forca Bruta) visivel no tile do HUD.
t("custo 0 nao some do tile HUD (includeZero)",
  tplHud.includes("includeZero=true"));
// aria-label completo: acao/custo no botao rolavel.
t("aria-label HUD inclui acao e custo",
  /aria-label="\{\{localize "SHINOBI\.Rolar"\}\} \{\{e\.nome\}\} — \{\{e\.acao\}\}/.test(tplHud));
t("aria-label ficha inclui custo",
  /aria-label="\{\{localize "SHINOBI\.Rolar"\}\} \{\{e\.nome\}\} — \{\{e\.acao\}\} · \{\{e\.custoTexto\}\}/.test(tplFicha));
// Item container: estado do extra nomeia o gate.
t("item container estado nomeia gate",
  itemSheet.includes("gateAptidao.texto"));
// CSS camada R37: escala/palavras/foco/forced/reduced.
t("CSS R37 gate aptidao/vertente",
  css.includes("Frente 3 rodada 37")
  && css.includes("--sns-escala-fonte")
  && /rodada 37[\s\S]*forced-colors/.test(css)
  && /rodada 37[\s\S]*prefers-reduced-motion/.test(css));

// Custo do extra no tile = preview/plano (nivel usado),
// nunca numero copiado na UI; Forca Bruta custo 0 do catalogo.
try {
  const cfg = await import("./module/config.mjs");
  const aut = await import("./module/automacao.mjs");
  const extras = cfg.efeitosDeHijutsu("kamijutsu")
    .filter((e) => e.requerAptidaoId === "shikigamiNoMaiNivel1");
  t("extras Shikigami sao os 4 do catalogo",
    extras.map((e) => e.id).sort().join(",")
      === "algemar,barreira,orbe,prisaoDeAgua");
  t("custo preview = plano lote4 (nivel usado)",
    extras.every((e) =>
      cfg.previewUsoEfeitoRestrito(e,
        { nivelUsado: 6, comprado: 6, origemId: "kamijutsu" })?.chakra
      === aut.planoLote4H1H2("kamijutsu", e.id,
        { nivelUsado: 6 })?.custoChakra));
  const fb = cfg.efeitosDeHijutsu("nintaijutsu")
    .find((e) => e.id === "forcaBruta");
  t("Forca Bruta custo 0 do catalogo/plano",
    fb?.custoChakra === 0
    && aut.planoNintaijutsuH1({ nivel: 1 }).forcaBruta.custoChakra === 0);
} catch { t("custo extra/plano importavel", false); }

console.log(`\n${ok}/${total} verdes`);
process.exit(ok === total ? 0 : 1);
