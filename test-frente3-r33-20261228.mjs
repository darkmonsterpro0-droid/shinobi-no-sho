// Frente 3 R33 2026-12-28 — visibilidade dos gates H1 (R32 F1)
// na ficha/HUD: tile/botao fechado mostra estado em texto,
// desabilitado focavel (disabled+data-motivo -> tornarMotivoFocavel)
// com motivo nomeando a falta, aria completo, sem prometer o que
// o executor recusa. Fonte unica: actor._motivoPreRequisitoH1 /
// _concedidoH1Vale (documents, intocado); superficie so localiza.
// Congelamento: executor nao expoe motivo/booleano (limiar so em
// _passivasFluxo) — texto condicional honesto, sem duplicar o 6;
// gancho exato no relatorio FRENTE3.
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
const fichaItem = ler("./module/sheets/item-sheet.mjs");
const helper = ler("./module/localizar-motivo.mjs");
const tplHud = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const tplItem = ler("./templates/item/efeito-restrito.hbs");
const css = ler("./styles/sistema.css");

// i18n: paridade, placeholders, chaves novas usadas pt!=en.
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const NOVAS = ["PreReqH1Estado", "MotivoExecutorPreRequisitoH1",
  "PreReqH1Vigor", "PreReqH1Agilidade", "PreReqH1Acrobacia",
  "PreReqH1ForcaOuDestreza", "PreReqH1Destreza", "PreReqH1Efeito",
  "ConcedidoH1Inativo"];
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && (P[k] !== E[k] || nome === "PreReqH1Vigor")
    && (helper + hud + ficha + fichaItem).includes(nome));
}

// Helper comportamental: localiza motivo do executor sem
// pagina na superficie, nomeando faltas; en sem PT generico.
const lang = { atual: P };
globalThis.game = { i18n: { localize: (k) => lang.atual[k] ?? k } };
const mod = await import("./module/localizar-motivo.mjs");
t("helper exporta estadoGateH1", typeof mod.estadoGateH1 === "function");
const atorGate = (motivo) => ({
  _motivoPreRequisitoH1: () => motivo,
  _concedidoH1Vale: () => false,
  temTalentoId: (id) => id === "laminaDaLua",
  temAptidao: () => false });
const MOTIVO = "Pré-requisito não cumprido (H1 p. 9): falta "
  + "Prisão de Água Nv 9; Reserva de Água — nada foi gasto.";
if (typeof mod.estadoGateH1 === "function") {
  const pt = mod.estadoGateH1(atorGate(MOTIVO), "prisaoDoTubarao");
  t("pt nomeia faltas sem pagina", /Prisão de Água/.test(pt)
    && /Reserva de Água/.test(pt) && !/H1 p\./.test(pt)
    && !/nada foi gasto/.test(pt));
  lang.atual = E;
  const en = mod.estadoGateH1(atorGate(MOTIVO), "prisaoDoTubarao");
  t("en sem PT generico, Lv localizado", /Prerequisite not met/.test(en)
    && /missing/.test(en) && /Lv 9/.test(en)
    && !/Pré-requisito|falta/.test(en));
  const danca = mod.estadoGateH1(atorGate(
    "Pré-requisito não cumprido (H1 p. 17): falta Vigor 16; "
    + "Tessenka no Mai — nada foi gasto."), "sawarabiNoMai");
  t("en atributo localizado com numero do executor",
    /Vigor 16/.test(danca) && /Tessenka/.test(danca));
  const esp = mod.estadoGateH1(atorGate(
    "Pré-requisito não cumprido (H1 p. 20): falta Ataque em "
    + "Movimento (aptidão); Imergir (efeito) — nada foi gasto."),
    "espelhosDemonicos");
  t("en (aptidao)/(efeito) localizados",
    /\(feat\)/.test(esp) && /\(effect\)/.test(esp));
  t("sem motivo = sem estado (nao promete nem trava)",
    mod.estadoGateH1(atorGate(null), "prisaoDoTubarao") === "");
  t("ator sem metodo do executor nao quebra render",
    mod.estadoGateH1({}, "prisaoDoTubarao") === ""
    && mod.estadoGateH1(null, "prisaoDoTubarao") === "");
  // Concedido Lamina inativo nomeia pre de compra do catalogo
  // (numero vem do catalogo, nao copiado na superficie).
  const lam = mod.estadoGateH1(atorGate(null), "laminaDaLua");
  t("Lamina concedidos inativos nomeados (Acuidade/Dominio)",
    /Acuidade|Finesse/.test(lam) && /Domínio do Raio|Lightning/.test(lam)
    && /\d/.test(lam));
  const lamVale = mod.estadoGateH1({ ...atorGate(null),
    _concedidoH1Vale: () => true }, "laminaDaLua");
  t("Lamina com pre cumprido sem estado", lamVale === "");
  const cong = mod.estadoGateH1(atorGate(
    "Pré-requisito não cumprido (H1 p. 19): falta Hyouton Nv 6"
    + " — nada foi gasto."), "congelamento");
  t("Congelamento nomeia falta do executor sem bloquear",
    /Hyouton/.test(cong)
    && mod.gateH1Bloqueia(atorGate(
      "Pré-requisito não cumprido (H1 p. 19): falta Hyouton Nv 6"
      + " — nada foi gasto."), "congelamento") === false);
  lang.atual = P;
  t("notificacao do clique localizada com fonte",
    /H1 p\. 9/.test(mod.localizarMotivoExecutor(MOTIVO))
    && /Reserva de Água/.test(mod.localizarMotivoExecutor(MOTIVO)));
  lang.atual = E;
  t("notificacao en sem PT generico",
    /Prerequisite not met/.test(mod.localizarMotivoExecutor(MOTIVO)));
  lang.atual = P;
}
// Superficie nao duplica regra/numero do gate.
t("helper sem limiares do gate copiados",
  !/Vigor 16|Hyouton 6|Des 3|Raiton 5|Nv 9|Nv 8/.test(helper));
t("helper le a fonte do executor",
  /_motivoPreRequisitoH1/.test(helper)
  && /_concedidoH1Vale/.test(helper));

// HUD: container + cla sem container + subacoes lote4.
t("HUD monta preReqH1Texto do executor",
  (hud.match(/estadoGateH1\(actor, e\.id\)/g) ?? []).length >= 2);
t("HUD desabilita tile fechado (desabilitado inclui gate)",
  /desabilitado:[^,]*preReqH1/.test(hud)
  || /preReqH1Texto \|\|/.test(hud));
t("template HUD: motivo visivel + disabled/data-motivo/aria",
  /e\.preReqH1Texto/.test(tplHud)
  && /data-motivo="\{\{#if e\.preReqH1Bloqueia\}\}\{\{e\.preReqH1Texto\}\}/.test(tplHud)
  && /aria-label=.*e\.preReqH1Texto/.test(tplHud));
t("template HUD subacao lote4 desabilitada com motivo",
  /s\.preReqH1Texto/.test(tplHud)
  && /usarSubAcaoLote4[^>]*disabled/.test(tplHud.replace(/\n/g, " ")));
t("HUD sem alvo/iniciativa/contagem no gate novo",
  !/estadoGateH1[^;]*(target|iniciativa)/i.test(hud));

// Ficha ator: efeitos restritos + tecnicas restritas.
t("ficha monta preReqH1Texto (efeitos e tecnicas)",
  /estadoGateH1\(this\.actor, e\.id\)/.test(ficha)
  && /estadoGateH1\(this\.actor, efeitoId\)/.test(ficha));
t("template ficha: motivo visivel + disabled/data-motivo/aria",
  /e\.preReqH1Texto/.test(tplFicha)
  && /jutsu\.preReqH1Texto/.test(tplFicha)
  && /\{\{#if e\.preReqH1Bloqueia\}\} disabled title="\{\{e\.preReqH1Texto\}\}" data-motivo="\{\{e\.preReqH1Texto\}\}"/.test(tplFicha));

// Ficha item: estado nao diz Disponivel com gate fechado;
// botao Usar desabilitado focavel com motivo, nao some.
t("item-sheet estado pelo gate do executor",
  /estadoGateH1\(actor, efeito\?\.id/.test(fichaItem));
t("template item Usar disabled+data-motivo+aria com motivo",
  /ficha\.preReqH1Texto/.test(tplItem)
  && /disabled/.test(tplItem) && /data-motivo/.test(tplItem));

// CSS rodada 33: estado em texto, alvo, escala, foco,
// forced-colors, reduced-motion; Principal intocada na camada.
const iCamada = css.indexOf("Frente 3 rodada 33");
const camada = iCamada >= 0 ? css.slice(iCamada) : "";
t("camada CSS R33 existe", camada.length > 0);
t("CSS motivo quebra palavras inteiras e escala fonte",
  /pre-req-h1/.test(camada) && /overflow-wrap:normal/.test(camada)
  && /--sns-escala-fonte/.test(camada));
t("CSS alvo 32px/foco/forced-colors/reduced-motion",
  /min-height:32px/.test(camada) && /:focus-visible/.test(camada)
  && /forced-colors/.test(camada)
  && /prefers-reduced-motion/.test(camada));
t("CSS R33 nao toca Principal nem nuvens",
  !/principal|nuvem/i.test(camada));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
