// Frente 3 R47 2026-12-28 — ganchos R46 de UI/a11y/i18n:
// (1) Olho de Aranha (H2 p.34): executor R46 cobra o Perito
// visual declarado (olhoVisual) e guarda o estado pago, mas
// nao havia superficie — estado invisivel e declaracao
// inalcancavel jogando. (2) Cortina de Poeira (H2 p.32):
// executor aceita opts.nivelTremor, sem campo p/ declarar.
// (3) Auditoria R41-R46 no caminho: pericia bloqueada nas
// rolagens com motivo so em title/data-motivo.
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
const tplRol = ler("./templates/hud/rolagens.hbs");
const tplHud = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const locPt = (chave, reserva) => P[chave] ?? reserva;
const locEn = (chave, reserva) => E[chave] ?? reserva;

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

// Executor existente (so leitura): declaracao e estado pago.
t("executor olhoVisual/estado existe (so leitura)",
  docs.includes("olhoVisual = false")
  && docs.includes("_olhoDeAranhaAtivo()")
  && docs.includes("custoChakraPorTesteVisual"));

const planos = await import("./module/automacao-planos.mjs");
const { PERITO_BONUS } = await import("./module/config.mjs");
const helperOlho = existsSync(new URL(
  "./module/olho-aranha-hud.mjs", import.meta.url))
  ? await import("./module/olho-aranha-hud.mjs") : {};
const estadoOlho = helperOlho.estadoOlhoAranhaHud ?? (() => null);
const contextoOlho = helperOlho.contextoOlhoAranhaHud
  ?? (() => null);
t("helper puro Olho existe (estado + contexto + posse)",
  typeof helperOlho.estadoOlhoAranhaHud === "function"
  && typeof helperOlho.contextoOlhoAranhaHud === "function"
  && typeof helperOlho.temOlhoAranha === "function");

const entradaOlho = (extra = {}) => ({
  temOlho: true, ativo: true, declarado: false,
  chakraAtual: 10, bonusPerito: PERITO_BONUS,
  plano: planos.planoOlhoDeAranha(), ...extra });
const olho = estadoOlho(entradaOlho(), locPt);
t("sem posse nao ha bloco; forjado nao cunha",
  estadoOlho(entradaOlho({ temOlho: false }), locPt) === null
  && estadoOlho(null, locPt) === null
  && estadoOlho(entradaOlho({ plano: null }), locPt) === null);
t("estado ativo em texto, custo/bonus/grau do plano e do Perito",
  /ativo/i.test(olho?.estadoTexto ?? "")
  && olho?.custoVisual
    === planos.planoOlhoDeAranha().custoChakraPorTesteVisual
  && new RegExp(`\\+${PERITO_BONUS}`).test(olho?.detalheTexto ?? "")
  && /Grau de Dano mínimo 2/.test(olho?.detalheTexto ?? "")
  && olho?.bloqueada === false && olho?.motivo === "");
t("inativo: bloqueado com motivo visivel sem pagina",
  (() => { const e2 = estadoOlho(entradaOlho({ ativo: false }),
      locPt);
    return e2?.bloqueada === true
      && /não está ativo/.test(e2?.estadoTexto ?? "")
      && /parcial/.test(e2?.motivo ?? "")
      && !/H2|p\./.test(e2?.motivo ?? ""); })());
t("ativo sem chakra p/ o teste: motivo com custo e saldo",
  (() => { const e2 = estadoOlho(entradaOlho({ chakraAtual: 0 }),
      locPt);
    return e2?.bloqueada === true
      && /custa 1/.test(e2?.motivo ?? "")
      && /saldo 0/.test(e2?.motivo ?? ""); })());
t("declarado pode desdeclarar mesmo sem chakra (nao trava)",
  estadoOlho(entradaOlho({ declarado: true, chakraAtual: 0 }),
    locPt)?.bloqueada === false);
t("nota: proximo teste, nao acumula com Perito comprado",
  /próximo teste/.test(olho?.notaTexto ?? "")
  && /não acumula/.test(olho?.notaTexto ?? ""));
t("en: bloco Olho sem PT vazando",
  (() => { const e2 = estadoOlho(entradaOlho({ ativo: false }),
      locEn);
    const texto = [e2?.titulo, e2?.estadoTexto, e2?.detalheTexto,
      e2?.notaTexto, e2?.rotuloDeclaracao, e2?.motivo,
      e2?.ariaLabel].join(" ");
    return /Spider Eye/.test(texto)
      && !/Olho de Aranha|Percepção|próximo|não está|saldo/
        .test(texto); })());

const atorOlho = (extra = {}) => ({
  _temEfeitoEscolhido: (id) => id === "olhoDeAranha",
  _olhoDeAranhaAtivo: () => true,
  _flagAptidao: () => true,
  system: { recursos: { chakra: { value: 10, max: 20 } } },
  ...extra });
t("contexto do ator le posse/estado do executor, sem cunhar",
  contextoOlho(atorOlho(), planos, locPt,
    { bonusPerito: PERITO_BONUS })?.ativo === true
  && contextoOlho(atorOlho({
      _temEfeitoEscolhido: () => false,
      _olhoDeAranhaAtivo: () => true }), planos, locPt,
    { bonusPerito: PERITO_BONUS }) === null
  && contextoOlho(null, planos, locPt, {}) === null
  && helperOlho.temOlhoAranha?.(atorOlho()) === true);

// Superficies Olho: HUD rolagens (onde Percepcao rola) +
// ficha Poderes; toggle aria-pressed focavel bloqueado com
// motivo visivel; handlers so declaram (olhoVisual) e
// delegam a rollAtributo/rollPericia, sem gastar na UI.
t("HUD rolagens: bloco Olho com estado e toggle acessivel",
  tplRol.includes("olhoAranhaHud")
  && tplRol.includes('data-action="alternarOlhoVisualHud"')
  && tplRol.includes("aria-pressed")
  && tplRol.includes("olho-aranha-motivo")
  && !/olho[^>]*title=/.test(tplRol));
t("ficha Poderes: secao Olho com estado e toggle acessivel",
  tplFicha.includes("olhoAranhaFicha")
  && tplFicha.includes('data-action="alternarOlhoVisualFicha"')
  && tplFicha.includes("aria-pressed")
  && tplFicha.includes("olho-aranha-motivo"));
t("HUD declara olhoVisual so em Percepcao e limpa apos rolar",
  hud.includes("olhoVisual")
  && /_olhoVisualDeclarado/.test(hud)
  && hud.includes("alternarOlhoVisualHud"));
t("ficha declara olhoVisual so em Percepcao e limpa apos rolar",
  ficha.includes("olhoVisual")
  && /_olhoVisualDeclarado/.test(ficha)
  && ficha.includes("alternarOlhoVisualFicha"));
t("superficie nao gasta nem grava flag do Olho",
  !/olhoDeAranhaAtivo/.test(hud + ficha));

// Tremor/Cortina no bloco Daikiga (helper R46 estendido).
const helperDaikiga = await import("./module/daikiga-hud.mjs");
const entradaDaikiga = (extra = {}) => ({
  escolhidos: { ingestaoDeChakra: true, rakanken: false,
    terraInsaciavel: true },
  espirito: 9, forca: 7, chakraAtual: 20, chakraMax: 40,
  vitalidadeAtual: 10, vitalidadeMax: 30, temLutador: true,
  nivelDoton: 8, nivelTremorPadrao: 6,
  temLutarAsCegasOuSensor: true, temTremorAprendido: true,
  saldoFlag: { saldo: 9, expiraWorldTime: 200000 },
  agoraWorldTime: 100000,
  rakankenFlag: null, ingestaoForcaFlag: null, prisaoFlag: null,
  planoIngestao: planos.planoIngestaoChakra(9, 40),
  planoRakanken: planos.planoRakanken(7),
  planoTerra: planos.planoTerraInsaciavel(9),
  planoCortina: planos.planoCortinaPoeira(6, 8),
  ...extra });
const daikiga = helperDaikiga.estadoDaikigaHud(
  entradaDaikiga(), locPt);
t("campo Tremor: padrao/teto/custo lidos do plano e do Doton",
  daikiga?.cortinaTremor?.nivelPadrao === 6
  && daikiga?.cortinaTremor?.nivelMax === 8
  && daikiga?.cortinaTremor?.custoPadrao
    === planos.planoCortinaPoeira(6, 8).custoChakra
  && /Tremor/.test(daikiga?.cortinaTremor?.rotulo ?? "")
  && daikiga?.cortinaTremor?.bloqueada === false);
t("campo Tremor clampado ao Doton (executor idem)",
  helperDaikiga.estadoDaikigaHud(entradaDaikiga({
    nivelTremorPadrao: 99,
    planoCortina: planos.planoCortinaPoeira(8, 8) }), locPt)
    ?.cortinaTremor?.nivelPadrao === 8);
t("sem Terra nao ha campo Tremor; sem plano idem",
  helperDaikiga.estadoDaikigaHud(entradaDaikiga({
    escolhidos: { ingestaoDeChakra: true } }), locPt)
    ?.cortinaTremor == null
  && helperDaikiga.estadoDaikigaHud(entradaDaikiga({
    planoCortina: null }), locPt)?.cortinaTremor == null);
t("faltas da Cortina nomeadas e bloqueiam o campo",
  (() => { const e2 = helperDaikiga.estadoDaikigaHud(
      entradaDaikiga({ temLutarAsCegasOuSensor: false,
        temTremorAprendido: false }), locPt);
    return e2?.cortinaTremor?.bloqueada === true
      && /Lutar às Cegas/.test(e2?.cortinaTremor?.motivo ?? "")
      && /Tremor/.test(e2?.cortinaTremor?.motivo ?? "")
      && !/H2|p\./.test(e2?.cortinaTremor?.motivo ?? ""); })());
t("en: campo Tremor sem PT vazando",
  (() => { const e2 = helperDaikiga.estadoDaikigaHud(
      entradaDaikiga({ temTremorAprendido: false }), locEn);
    const texto = [e2?.cortinaTremor?.rotulo,
      e2?.cortinaTremor?.nota, e2?.cortinaTremor?.motivo,
      e2?.cortinaTremor?.ariaLabel].join(" ");
    return /Tremor level/.test(texto)
      && !/nível|Cortina de Poeira|Falta|chakra por/.test(texto); })());
t("templates: campo Tremor no bloco HUD e ficha, motivo visivel",
  tplHud.includes("data-daikiga-nivel-tremor")
  && tplFicha.includes("data-daikiga-nivel-tremor")
  && tplHud.includes("cortinaTremor")
  && tplFicha.includes("cortinaTremor"));
t("handlers Cortina passam nivelTremor declarado ao executor",
  /nivelTremor/.test(hud) && /nivelTremor/.test(ficha)
  && hud.includes("data-daikiga-nivel-tremor")
  && ficha.includes("data-daikiga-nivel-tremor"));

// Auditoria no caminho: pericia bloqueada nas rolagens com
// motivo visivel dentro do botao (nao so title/data-motivo).
t("rolagens: motivo da pericia bloqueada visivel no botao",
  tplRol.includes("rolagem-pericia-motivo"));

// Motivos do executor do Olho localizados na notificacao.
const { localizarMotivoExecutor } = await import(
  "./module/localizar-motivo.mjs");
globalThis.game = { i18n: { localize: (chave) => {
  const v = E[chave];
  return v ?? chave; } } };
t("motivos Olho do executor localizados em en, fonte mantida",
  /not active/.test(localizarMotivoExecutor(
    "Olho de Aranha não está ativo: ativar/manter é ação parcial e consome 1 de chakra (H2 p. 34) — nada foi gasto."))
  && /costs 1 chakra/.test(localizarMotivoExecutor(
    "Chakra insuficiente: Perito visual do Olho de Aranha custa 1 de chakra por teste (H2 p. 34) — nada foi gasto."))
  && /Perception/.test(localizarMotivoExecutor(
    "Olho de Aranha: Perito visual vale só em teste envolvendo Percepção (H2 p. 34) — nada foi gasto.")));
delete globalThis.game;

// CSS camada R47: alvo 32px, escala, foco, forced-colors,
// reduced-motion; Principal intocada.
t("CSS R47 olho/tremor 32px escala foco forced-colors motion",
  css.includes("Frente 3 rodada 47")
  && /\.olho-aranha-declarar\{[^}]*min-height:32px/.test(css)
  && css.includes("var(--sns-escala-fonte,1)")
  && /olho-aranha-declarar:focus-visible/.test(css)
  && /forced-colors:active\)\{[^}]*olho-aranha/.test(css)
  && /prefers-reduced-motion:reduce\)\{[^}]*olho-aranha/.test(css));

console.log(`frente3-r47: ${ok}/${total}`);
if (ok !== total) process.exit(1);
