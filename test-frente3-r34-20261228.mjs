// Frente 3 R34 2026-12-28 — (a) Retirada Rapida/Trespassar
// concedidos pela Tsubaki no Mai (H1 p.16) no HUD: executor
// R32 aceita so com pre-requisitos da danca, UI nao prometia.
// Causas reproduzidas: lista fixa do HUD nao incluia o
// concedido (nem Retirada comprada); handler preferia
// usarDescritor (recusa concedido, nao executa ataque extra);
// classificarItemHud marcava defesa/fora pelo descritor e a
// vista compacta escondia o botao em toda carta.
// (b) Auditoria R18-R33: custo do uso so em dataset/title,
// foco perdido ao cancelar dialogo na ficha, stepper de
// quantidade/recurso-extra de volta a 24px por camada de
// design posterior a camada a11y de 32px.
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
const fluxo = ler("./module/hud/fluxo-uso.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const helper = ler("./module/localizar-motivo.mjs");
const tpl = ler("./templates/hud/aptidoes.hbs");
const css = ler("./styles/sistema.css");

// i18n: paridade, placeholders, chaves novas usadas pt!=en.
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const NOVAS = ["UsoTsubakiConcedido", "UsoTrespassarNv2",
  "UsoTrespassarRodada", "UsoRetiradaBonusDisponivel",
  "UsoRetiradaBonusUsado"];
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas e usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && (helper + hud + ficha).includes(nome));
}

// Helper comportamental: estado do uso concedido espelha o
// executor (comprada vale; concedida so com a danca liberada;
// danca travada mostra bloqueado com motivo nomeado).
const lang = { atual: P };
globalThis.game = { i18n: { localize: (k) => lang.atual[k] ?? k } };
const mod = await import("./module/localizar-motivo.mjs");
t("helper exporta estadoUsoTsubaki",
  typeof mod.estadoUsoTsubaki === "function");
const MOTIVO = "Pré-requisito não cumprido (H1 p. 16): falta "
  + "Agilidade 8; Ataque Múltiplo (aptidão) — nada foi gasto.";
const ator = ({ propria = false, danca = true, motivo = null } = {}) => ({
  temAptidao: () => propria,
  temTalentoId: (id) => danca && id === "tsubakiNoMai",
  _motivoPreRequisitoH1: () => motivo });
if (typeof mod.estadoUsoTsubaki === "function") {
  for (const id of ["retiradaRapida", "trespassar"]) {
    const vale = mod.estadoUsoTsubaki(ator(), id);
    t(`${id} concedido liberado mostra sem bloquear`,
      vale.mostra === true && vale.bloqueado === false
      && vale.concedido === true && !vale.motivo);
    const travado = mod.estadoUsoTsubaki(
      ator({ motivo: MOTIVO }), id);
    t(`${id} danca travada mostra bloqueado com motivo`,
      travado.mostra === true && travado.bloqueado === true
      && /Agilidade 8/.test(travado.motivo)
      && !/H1 p\.|nada foi gasto/.test(travado.motivo));
    const comprada = mod.estadoUsoTsubaki(
      ator({ propria: true, motivo: MOTIVO }), id);
    t(`${id} comprada vale mesmo com danca travada`,
      comprada.mostra === true && comprada.bloqueado === false
      && comprada.concedido === false);
    const sem = mod.estadoUsoTsubaki(
      ator({ danca: false }), id);
    t(`${id} sem danca nem compra nao mostra`,
      sem.mostra === false);
  }
  t("id fora do concedido nao mostra",
    mod.estadoUsoTsubaki(ator(), "dePe").mostra === false);
  t("ator sem metodos nao quebra render",
    mod.estadoUsoTsubaki({}, "trespassar").mostra === false
    && mod.estadoUsoTsubaki(null, "trespassar").mostra === false);
  lang.atual = E;
  const travadoEn = mod.estadoUsoTsubaki(
    ator({ motivo: MOTIVO }), "trespassar");
  t("en motivo sem PT generico",
    /Prerequisite not met/.test(travadoEn.motivo)
    && /\(feat\)/.test(travadoEn.motivo)
    && !/Pré-requisito|falta/.test(travadoEn.motivo));
  lang.atual = P;
}
// Superficie nao copia pre-requisito/numero da danca.
t("helper sem pre-requisitos da danca copiados",
  !/Agilidade 8|Artesão de Ossos/.test(helper));

// Classificacao da carta: uso direto aparece (Retirada em
// Movimento+Parcial; reacao declarada cai na Padrao, sem
// orfanar); descritor de defesa comum segue fora da carta.
const { classificarItemHud } =
  await import("./module/hud/fluxo-uso.mjs");
const classe = (id, custosAcao = "") => classificarItemHud({
  acao: "usarAptidaoCombate", secao: "hud-aptidoes",
  dataset: { snsId: `sns.aptidao.${id}`, aptidao: id,
    usoDireto: "1", custosAcao }, custos: [] });
t("Retirada classifica Movimento (acao, nao fora)",
  classe("retiradaRapida", "movimento parcial").aba === "movimento"
  && classe("retiradaRapida", "movimento parcial").tipo === "acao");
for (const id of ["trespassar", "dePe", "rolamento",
  "oportunistaNv2"])
  t(`${id} uso direto classifica Padrao`,
    classe(id).aba === "padrao" && classe(id).tipo === "acao");
t("sem usoDireto descritor de defesa segue sem carta",
  classificarItemHud({ acao: "usarAptidaoCombate",
    secao: "hud-aptidoes",
    dataset: { snsId: "sns.aptidao.trespassar" },
    custos: [] }).aba === null);
t("fluxo sem alvo/iniciativa/contagem no uso direto",
  !/usoDireto[^;]*(target|iniciativa)/i.test(fluxo));

// HUD contexto/handler/template.
t("HUD monta concedidos pelo helper do executor",
  /estadoUsoTsubaki\(actor, id\)/.test(hud));
t("HUD estado/custo no botao (concedido/Nv2/bonus cena)",
  NOVAS.every((n) => hud.includes(n)));
t("handler uso direto vai ao executor, nao ao descritor",
  /dataset\.usoDireto[\s\S]{0,160}usarAptidaoCombate/.test(hud));
t("template: disabled+data-motivo+aria+custo/estado visiveis",
  /u\.bloqueado/.test(tpl) && /data-motivo="\{\{u\.motivo\}\}"/.test(tpl)
  && /aria-label="\{\{u\.ariaLabel\}\}"/.test(tpl)
  && /hud-custo">\{\{u\.custoAcao\}\}/.test(tpl)
  && /u\.estadoTexto/.test(tpl) && /u\.motivo/.test(tpl)
  && /data-uso-direto/.test(tpl)
  && /data-custos-acao="\{\{u\.custosAcao\}\}"/.test(tpl));
t("template sem dica so em title no uso",
  !/title="\{\{u\.nome\}\}"/.test(tpl));

// Foco pos-dialogo na ficha: cancelar nao perde o lugar.
for (const acao of ["usarEfeitoClaHijutsu", "comprarItem",
  "venderItem", "guardarNoCompartimento", "removerItem",
  "pickerCompendio", "removerDispositivo", "evoluirPorExp"])
  t(`ficha devolve foco pos-dialogo (${acao})`,
    new RegExp(`devolverFocoDialogo\\(this\\.element,\\s*"(?:${acao})"\\)`)
      .test(ficha)
    || new RegExp(`devolverFocoDialogo\\(this\\.element,[^)]*${acao}`)
      .test(ficha));

// CSS camada R34: alvo 32px do uso/steppers, escala, foco,
// forced-colors, reduced-motion; Principal intocada.
const iCamada = css.indexOf("Frente 3 rodada 34");
const camada = iCamada >= 0 ? css.slice(iCamada) : "";
t("camada CSS R34 existe", camada.length > 0);
t("CSS uso/estado palavras inteiras e escala fonte",
  /hud-uso-estado/.test(camada) && /overflow-wrap:normal/.test(camada)
  && /--sns-escala-fonte/.test(camada));
t("CSS alvo 32px uso/stepper/recurso-extra",
  /quantidade-rapida button/.test(camada)
  && /recurso-extra-chip button/.test(camada)
  && (camada.match(/min-height:32px/g) ?? []).length >= 2);
t("CSS foco/forced-colors/reduced-motion",
  /:focus-visible/.test(camada) && /forced-colors/.test(camada)
  && /prefers-reduced-motion/.test(camada));
t("CSS R34 nao toca Principal nem nuvens",
  !/principal|nuvem/i.test(camada));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
