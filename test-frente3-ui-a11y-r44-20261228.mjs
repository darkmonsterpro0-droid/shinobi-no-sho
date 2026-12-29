// Frente 3 R44 2026-12-28 — ganchos R43 de UI/a11y/i18n:
// (1) Tile concedido Bakuton (H2 p.19): executor
//     usarPoderConcedidoBakuton pronto na R43 (Doton/Raiton,
//     teto = nivel Bakuton), mas nenhuma superficie chamava —
//     Canhao concedido so por item materializado/macro.
// (2) regrasGerais H2 no quadrado de Equipamentos: plano H2
//     (Lanca/Foice/Espadas) nao tem tipoEspecial/preRequisito,
//     entao nunca entrava no quadrado; e a chave unica era o
//     texto H1 (mostraria regra errada p/ arma H2).
// (3) Nome das tecnicas de armas especiais em en: nota ja
//     localizada na R43, nome seguia PT no botao/aria-label.
// Auditoria vizinha: title-only, estado so cor, alvo <32px
// fora da Principal, fonte fixa sem escala, forced-colors/
// reduced-motion nas superficies tocadas.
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
const tplPoderes = ler("./templates/hud/poderes.hbs");
const tplEquip = ler("./templates/hud/equipamentos.hbs");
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

// (1) Executor existente (so leitura): Doton/Raiton, teto Bakuton.
t("executor concedido Bakuton existe (so leitura)",
  docs.includes("async usarPoderConcedidoBakuton(poderId, opts = {})")
  && docs.includes("nivelOrigem: () => this._nivelBakuton()"));
const { planoArmaEspecialH1, planoArmaEspecialH2 }
  = await import("./module/automacao.mjs");
const { efeitoComumPorId, previewUsoPoderComum }
  = await import("./module/config.mjs");
const helperConc = existsSync(new URL(
  "./module/concedido-bakuton-hud.mjs", import.meta.url))
  ? await import("./module/concedido-bakuton-hud.mjs") : {};
const tilesBakuton = helperConc.tilesConcedidosBakutonHud ?? (() => []);
t("helper puro do tile Bakuton existe",
  typeof helperConc.tilesConcedidosBakutonHud === "function");
// Preview real do Canhao (mesma conta do executor/item.usar).
const efeitoCanhao = efeitoComumPorId("canhao");
const previewReal = (poderId, nivelUsado, teto) =>
  previewUsoPoderComum(efeitoCanhao, { nivelUsado,
    comprado: teto, poderDonoId: poderId, espirito: 6 });
const ctxBakuton = (extra = {}) => ({ nivelBakuton: 6,
  donos: [], nivelUsadoInformado: null, saldoChakra: 20,
  acaoCanhao: efeitoCanhao?.acao ?? "Padrão",
  preview: previewReal, loc: locPt, ...extra });
const tiles6 = tilesBakuton?.(ctxBakuton()) ?? [];
t("sem Bakuton nao ha tile; forjado nao cunha",
  tilesBakuton(ctxBakuton({ nivelBakuton: 0 })).length === 0
  && tilesBakuton(null).length === 0
  && tilesBakuton(ctxBakuton({ nivelBakuton: "6" })).length === 0);
t("Doton+Raiton concedidos, id unico por origem (sem colidir Mokuton)",
  tiles6.length === 2
  && tiles6.map((x) => x.poderId).join() === "doton,raiton"
  && tiles6.every((x) => x.id === `concedido-bakuton-${x.poderId}`
    && x.origemConcedido === "bakuton"));
t("teto = nivel Bakuton; caixa informada clampada (99->6, 2->2)",
  tiles6.length === 2 && tiles6.every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 6)
  && tilesBakuton(ctxBakuton({ nivelUsadoInformado: 99 }))
    .every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 6)
  && tilesBakuton(ctxBakuton({ nivelUsadoInformado: 2 }))
    .every((x) => x.efeitosConcedidos[0].nivelUsadoEfetivo === 2));
t("custo/saldo/dano do preview real (preview = executor)",
  tiles6.length === 2 && tiles6.every((x) => {
    const c = x.efeitosConcedidos[0];
    const pv = previewReal(x.poderId, 6, 6);
    return c.custoChakra === pv.chakra
      && c.saldoChakra === 20 && c.danoBase === pv.danoBase
      && c.desabilitado === false; }));
t("sem saldo bloqueia com motivo (desabilitado focavel na superficie)",
  tiles6.length === 2 && tilesBakuton(ctxBakuton({ saldoChakra: 1 }))
    .every((x) => x.efeitosConcedidos[0].desabilitado === true));
t("dono materializado nao duplica tile (padrao Mokuton)",
  tilesBakuton(ctxBakuton({ donos: ["doton"] }))
    .map((x) => x.poderId).join() === "raiton"
  && tilesBakuton(ctxBakuton({ donos: ["doton", "raiton"] }))
    .length === 0);
t("nome/chip pt sem pagina; en traduzido",
  tiles6[0]?.name.includes("Bakuton")
  && tiles6[0]?.rotuloChip.includes("6")
  && !/H2|p\. 19/.test(tiles6[0]?.name + tiles6[0]?.rotuloChip)
  && (() => { const en = tilesBakuton(ctxBakuton({ loc: locEn }));
    return en[0].name !== tiles6[0]?.name
      && /granted/i.test((en[0]?.name ?? "") + (en[0]?.rotuloChip ?? "")); })());
t("HUD monta tile Bakuton lendo nivel da ficha (sem numero copiado)",
  hud.includes("tilesConcedidosBakutonHud")
  && hud.includes("_nivelBakuton")
  && hud.includes("previewUsoPoderComum"));
t("handler HUD delega ao executor Bakuton, sem segundo caminho",
  hud.includes("usarPoderConcedidoBakuton(")
  && hud.includes("dataset.origemConcedido")
  && tplPoderes.includes("data-origem-concedido")
  && !/#onUsarConcedidoMokuton[\s\S]{0,1400}(gastarChakra|_devolverRecursoDelta|setFlag)/
    .test(hud));
t("ficha Poderes: tile Bakuton clicavel delegando ao executor",
  ficha.includes("tilesConcedidosBakutonHud")
  && ficha.includes("usarConcedidoBakutonFicha")
  && ficha.includes("usarPoderConcedidoBakuton(")
  && tplFichaPoderes.includes("concedidosBakutonFicha")
  && tplFichaPoderes.includes('data-action="usarConcedidoBakutonFicha"')
  && tplFichaPoderes.includes("data-motivo"));
t("motivos do executor concedido localizados (origem/fonte ficam)",
  (() => { const fonte = ler("./module/localizar-motivo.mjs");
    return fonte.includes("MotivoExecutorConcedidoSo")
      && fonte.includes("MotivoExecutorConcedidoExige")
      && fonte.includes("MotivoExecutorConcedidoEfeito"); })());

// (2) regrasGerais H2 no quadrado de Equipamentos.
const helperArma = await import("./module/arma-especial-hud.mjs");
const regrasHud = helperArma.regrasGeraisArmaEspecialHud;
const planosH2 = ["lancaRetratil", "foiceDeJashin",
  "espadasSuperVibrantes"].map((id) =>
  planoArmaEspecialH2(id, { forca: 12, quantidadeEspadas: 7 }));
t("regrasGerais H2: pt identico ao plano sem fonte, por arma",
  planosH2.every((plano) => {
    const semFonte = plano.regrasGerais
      .replace(/\s*\((?:H1|H2|LB|GAS)[^)]*\)\.?$/, ".");
    return regrasHud(plano, locPt) === semFonte
      && !/H2 p\./.test(regrasHud(plano, locPt)); }));
t("regrasGerais H2 en traduzido e distinto do texto H1",
  planosH2.every((plano) => regrasHud(plano, locEn)
      !== regrasHud(plano, locPt)
    && regrasHud(plano, locEn)
      !== E["SHINOBI.Loc.ArmaEspecialRegrasGerais"]));
t("regrasGerais H1 intacto (chave/texto da R42)",
  (() => { const plano = planoArmaEspecialH1("samehada",
      { forca: 12, espirito: 12, inteligencia: 12,
        chakraTotal: 100 });
    return regrasHud(plano, locPt)
      === P["SHINOBI.Loc.ArmaEspecialRegrasGerais"]; })());
t("contexto: plano so com regrasGerais entra no quadrado, dedup",
  hud.includes("plano?.regrasGerais")
  && /regrasGeraisArmaEspecialHud = \[\]/.test(hud)
  && tplEquip.includes("{{#each regrasGeraisArmaEspecialHud"));

// (3) Nome das tecnicas de armas especiais em en.
const nomeHud = helperArma.nomeTecnicaArmaEspecialHud;
t("helper de nome localizado existe", typeof nomeHud === "function");
const armasH1 = ["samehada", "kubikiribocho", "kiba", "nuibari",
  "kabutowari", "shibuki", "hiramekarei", "gunbai", "kusanagi"];
const tecnicas = [
  ...armasH1.flatMap((id) => planoArmaEspecialH1(id,
    { forca: 12, espirito: 12, inteligencia: 12,
      chakraTotal: 100 }).tecnicas),
  ...planosH2.flatMap((p) => p.tecnicas)];
t("catalogo enumerado: 51 tecnicas", tecnicas.length === 51);
t("nome pt identico ao plano em todas",
  tecnicas.every((tec) => nomeHud?.(tec, locPt) === tec.nome));
t("nome en traduzido em todas (sem vazar PT)",
  tecnicas.every((tec) => nomeHud?.(tec, locEn)
    && nomeHud(tec, locEn) !== tec.nome));
t("HUD usa nome localizado no botao/aria (executor pelo id)",
  hud.includes("nomeTecnicaArmaEspecialHud")
  && tplEquip.includes("data-tecnica-id=\"{{t.id}}\""));

// Auditoria vizinha das superficies tocadas.
const ini = css.indexOf("Frente 3 rodada 44");
t("camada CSS R44 existe", ini >= 0);
const camada = ini >= 0 ? css.slice(ini) : "";
t("CSS R44: alvo 32px, escala, foco, forced-colors, reduced-motion",
  camada.includes(".concedido-bakuton-ficha")
  && camada.includes("min-height:32px")
  && camada.includes("var(--sns-escala-fonte")
  && camada.includes(":focus-visible")
  && camada.includes("forced-colors")
  && camada.includes("prefers-reduced-motion")
  && !/font-size:\s*\d+px/.test(camada));
t("sem title-only/estado so cor nas superficies novas",
  tplFichaPoderes.includes("concedido-bakuton-ficha")
  && !/concedido-bakuton-ficha[^>]*title=/.test(tplFichaPoderes));

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
