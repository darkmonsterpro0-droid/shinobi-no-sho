// Frente 3 R45 2026-12-28 — gancho R44 de UI/a11y/i18n:
// (1) Tile concedido Mokuton (Doton/Suiton, LB p.176) na
//     ficha Poderes: HUD ja tinha chip/tile, ficha nao —
//     Canhao concedido Mokuton so pelo HUD/item/macro.
//     Builder Mokuton inline no HUD duplicava a regra do
//     helper puro Bakuton da R44 (dois builders, thermo R44).
// (2) Auditoria vizinha R41-R44: motivo "Sem chakra" do
//     tile concedido no HUD so em title/aria (ficha ja tem
//     visivel); handler HUD exigia executor Mokuton ate p/
//     Bakuton e avisava origem errada sem executor; foco
//     pos-dialogo ausente nos handlers concedidos HUD/ficha
//     (dialogo interno do executor derruba foco p/ body).
import { readFileSync, readdirSync, existsSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const planoJson = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") planoJson(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = planoJson(JSON.parse(ler("./lang/pt-BR.json")));
const E = planoJson(JSON.parse(ler("./lang/en.json")));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const tplHudPoderes = ler("./templates/hud/poderes.hbs");
const tplFichaPoderes = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const locPt = (chave, reserva) => P[chave] ?? reserva;
const locEn = (chave, reserva) => E[chave] ?? reserva;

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

// (1) Executor existente (so leitura): Doton/Suiton, teto Mokuton.
t("executor concedido Mokuton existe (so leitura)",
  docs.includes("async usarPoderConcedidoMokuton(poderId, opts = {})")
  && docs.includes("nivelOrigem: () => this._nivelMokuton()"));
const { efeitoComumPorId, previewUsoPoderComum }
  = await import("./module/config.mjs");
const helperConc = existsSync(new URL(
  "./module/concedido-bakuton-hud.mjs", import.meta.url))
  ? await import("./module/concedido-bakuton-hud.mjs") : {};
const tilesMokuton = helperConc.tilesConcedidosMokutonHud
  ?? (() => []);
const tilesBakuton = helperConc.tilesConcedidosBakutonHud
  ?? (() => []);
t("helper puro unificado: Mokuton + Bakuton no mesmo builder",
  typeof helperConc.tilesConcedidosMokutonHud === "function"
  && typeof helperConc.tilesConcedidosBakutonHud === "function"
  && typeof helperConc.tilesConcedidosHud === "function");
const efeitoCanhao = efeitoComumPorId("canhao");
const previewReal = (poderId, nivelUsado, teto) =>
  previewUsoPoderComum(efeitoCanhao, { nivelUsado,
    comprado: teto, poderDonoId: poderId, espirito: 6 });
const ctxMokuton = (extra = {}) => ({ nivelMokuton: 7,
  donos: [], nivelUsadoInformado: null, saldoChakra: 20,
  acaoCanhao: efeitoCanhao?.acao ?? "Padrão",
  preview: previewReal, loc: locPt, ...extra });
const tiles7 = tilesMokuton(ctxMokuton());
t("sem Mokuton nao ha tile; forjado nao cunha",
  tilesMokuton(ctxMokuton({ nivelMokuton: 0 })).length === 0
  && tilesMokuton(null).length === 0
  && tilesMokuton(ctxMokuton({ nivelMokuton: "7" })).length === 0
  && tilesMokuton(ctxMokuton({ nivelMokuton: 7.5 })).length === 0);
t("Doton+Suiton concedidos, id legado sem colidir Bakuton",
  tiles7.length === 2
  && tiles7.map((x) => x.poderId).join() === "doton,suiton"
  && tiles7.every((x) => x.id === `concedido-${x.poderId}`
    && x.origemConcedido === "mokuton"
    && x.efeitosConcedidos[0].origemConcedido === "mokuton")
  && tilesBakuton({ nivelBakuton: 7, donos: [],
      nivelUsadoInformado: null, saldoChakra: 20,
      acaoCanhao: "Padrão", preview: previewReal, loc: locPt })
    .every((b) => !tiles7.some((m) => m.id === b.id)));
t("teto = nivel Mokuton (13->10); caixa clampada (99->7, 2->2)",
  tiles7.every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 7)
  && tilesMokuton(ctxMokuton({ nivelMokuton: 13 }))
    .every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 10
      && x.rotuloChip.includes("(10)"))
  && tilesMokuton(ctxMokuton({ nivelUsadoInformado: 99 }))
    .every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 7)
  && tilesMokuton(ctxMokuton({ nivelUsadoInformado: 2 }))
    .every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 2));
t("custo/saldo/dano do preview real (preview = executor)",
  tiles7.length === 2 && tiles7.every((x) => {
    const c = x.efeitosConcedidos[0];
    const pv = previewReal(x.poderId, 7, 7);
    return c.custoChakra === pv.chakra
      && c.saldoChakra === 20 && c.danoBase === pv.danoBase
      && c.desabilitado === false; }));
t("sem saldo bloqueia; semSaldo injetado manda (queima HUD)",
  tilesMokuton(ctxMokuton({ saldoChakra: 1 }))
    .every((x) => x.efeitosConcedidos[0].desabilitado === true)
  && tilesMokuton(ctxMokuton({ saldoChakra: 0,
      semSaldo: () => false }))
    .every((x) => x.efeitosConcedidos[0].desabilitado === false));
t("dono materializado nao duplica tile",
  tilesMokuton(ctxMokuton({ donos: ["doton"] }))
    .map((x) => x.poderId).join() === "suiton"
  && tilesMokuton(ctxMokuton({ donos: ["doton", "suiton"] }))
    .length === 0);
t("nome/chip pt sem pagina; en traduzido",
  tiles7[0]?.name.includes("Mokuton")
  && tiles7[0]?.rotuloChip.includes("7")
  && !/LB|p\. ?176/.test(tiles7[0]?.name + tiles7[0]?.rotuloChip)
  && (() => { const en = tilesMokuton(ctxMokuton({ loc: locEn }));
    return en[0].name !== tiles7[0]?.name
      && /granted/i.test((en[0]?.name ?? "") + (en[0]?.rotuloChip ?? "")); })());
t("origem forjada no builder generico nao cunha tile",
  (helperConc.tilesConcedidosHud?.({ origem: "katon",
    nivelOrigem: 7, donos: [], saldoChakra: 20,
    preview: previewReal, loc: locPt }) ?? [1]).length === 0);
t("HUD Mokuton pelo helper (builder inline deletado)",
  hud.includes("tilesConcedidosMokutonHud")
  && hud.includes("_nivelMokuton")
  && !hud.includes("containerMokuton")
  && !hud.includes("nivelCanhaoConc"));
t("ficha Poderes: tile Mokuton clicavel delegando ao executor",
  ficha.includes("tilesConcedidosMokutonHud")
  && ficha.includes("concedidosMokutonFicha")
  && ficha.includes("usarConcedidoMokutonFicha")
  && ficha.includes("usarPoderConcedidoMokuton(")
  && tplFichaPoderes.includes("concedidosMokutonFicha")
  && tplFichaPoderes.includes('data-action="usarConcedidoMokutonFicha"')
  && tplFichaPoderes.includes("ConcedidosMokutonTitulo")
  && tplFichaPoderes.includes("data-motivo"));
t("handler ficha sem segundo caminho de debito",
  !/#onUsarConcedidoFicha[\s\S]{0,1600}(gastarChakra|_devolverRecursoDelta|setFlag)/
    .test(ficha)
  && ficha.includes("usarPoderConcedidoBakuton("));
t("titulo da secao Mokuton pt/en",
  P["SHINOBI.Loc.ConcedidosMokutonTitulo"] === "Concedidos pelo Mokuton"
  && E["SHINOBI.Loc.ConcedidosMokutonTitulo"] === "Granted by Mokuton");

// (2) Auditoria vizinha R41-R44.
const linhaConcHud = tplHudPoderes.split("\n")
  .find((l) => l.includes("concedido-mokuton-hud")) ?? "";
t("HUD concedido: motivo visivel em texto, sem title-only",
  linhaConcHud.includes("concedido-motivo")
  && linhaConcHud.includes('{{localize "SHINOBI.SemChakra"}}')
  && !/concedido-mokuton-hud[^>]*title=/.test(tplHudPoderes)
  && linhaConcHud.includes("data-motivo"));
const iniHandlerHud = hud.indexOf(
  "#onUsarConcedidoMokuton(event, target)");
const handlerHud = hud.slice(iniHandlerHud,
  hud.indexOf("#onExecutorR19", iniHandlerHud));
t("HUD sem executor: aviso da origem do botao, sem exigir Mokuton",
  handlerHud.includes("ConcedidoBakutonSemExecutor")
  && handlerHud.includes("ConcedidoSemExecutor")
  && !handlerHud.includes(
    'typeof actor.usarPoderConcedidoMokuton !== "function"'));
t("foco pos-dialogo: handlers concedidos HUD e ficha devolvem",
  handlerHud.includes("_devolverFocoDialogoHud")
  && /#onUsarConcedidoFicha[\s\S]{0,1600}devolverFocoDialogo\(this\.element/
    .test(ficha));
t("sem pagina/fonte na UI do jogador (tile ficha/HUD)",
  !/p\. ?176|LB p/.test(tplFichaPoderes.split("concedidosMokutonFicha")[1] ?? "")
  && !/concedido-mokuton-ficha[^>]*title=/.test(tplFichaPoderes));

// CSS camada R45.
const ini = css.indexOf("Frente 3 rodada 45");
t("camada CSS R45 existe", ini >= 0);
const camada = ini >= 0 ? css.slice(ini) : "";
t("CSS R45: alvo 32px, escala, foco, forced-colors, reduced-motion",
  camada.includes(".concedido-mokuton-ficha")
  && camada.includes(".concedido-motivo")
  && camada.includes("min-height:32px")
  && camada.includes("var(--sns-escala-fonte")
  && camada.includes(":focus-visible")
  && camada.includes("forced-colors")
  && camada.includes("prefers-reduced-motion")
  && !/font-size:\s*\d+px/.test(camada));

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
