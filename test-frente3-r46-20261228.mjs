// Frente 3 R46 2026-12-28 — gancho R45 de UI/a11y/i18n:
// tile/subacoes Daikiga + saldo armazenado visivel (executor
// usarDaikiga pronto na R45, H2 pp.30-32). Aptidoes ativas
// (Ingestao/Rakanken/Terra) eram chip sem botao no HUD/ficha:
// executor inalcancavel jogando, saldo invisivel. Cortina/Golem
// ja rolam na grade do container; custo do tile da Cortina
// divergia do executor (metade do nivel usado x metade do
// Tremor). Auditoria vizinha R41-R45: motivo das acoes
// especiais R19 e do bonus Senjutsu so em title; faltas do
// Rakanken vazando PT em en; motivos Daikiga restantes sem
// localizacao.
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

// Executor existente (so leitura): subacoes e saldo 24h.
t("executor usarDaikiga existe (so leitura)",
  docs.includes("async usarDaikiga(efeitoId, opts = {})")
  && docs.includes('"curarVitalidade"')
  && docs.includes('"ingestaoForca"')
  && docs.includes('"prisaoIndestrutivel"'));

const planos = await import("./module/automacao-planos.mjs");
const helper = existsSync(new URL("./module/daikiga-hud.mjs",
  import.meta.url))
  ? await import("./module/daikiga-hud.mjs") : {};
const estado = helper.estadoDaikigaHud ?? (() => null);
const contexto = helper.contextoDaikigaHud ?? (() => null);
t("helper puro Daikiga existe (estado + contexto do ator)",
  typeof helper.estadoDaikigaHud === "function"
  && typeof helper.contextoDaikigaHud === "function"
  && typeof helper.carregarPlanosDaikiga === "function");

const entrada = (extra = {}) => ({
  escolhidos: { ingestaoDeChakra: true, rakanken: true,
    terraInsaciavel: true },
  espirito: 9, forca: 7, chakraAtual: 20, chakraMax: 40,
  vitalidadeAtual: 10, vitalidadeMax: 30, temLutador: true,
  nivelDoton: 8,
  saldoFlag: { saldo: 9, expiraWorldTime: 200000 },
  agoraWorldTime: 100000,
  rakankenFlag: null, ingestaoForcaFlag: null, prisaoFlag: null,
  planoIngestao: planos.planoIngestaoChakra(9, 40),
  planoRakanken: planos.planoRakanken(7),
  planoTerra: planos.planoTerraInsaciavel(9),
  ...extra });
const op = (est, efeitoId, subId = "") =>
  est?.opcoes?.find((o) => o.efeitoId === efeitoId
    && (o.subId ?? "") === subId);

const est = estado(entrada(), locPt);
t("sem aptidao escolhida nao ha bloco; forjado nao cunha",
  estado(entrada({ escolhidos: {} }), locPt) === null
  && estado(entrada({ escolhidos: { resistenciaInsaciavel: true } }),
    locPt) === null
  && estado(null, locPt) === null);
t("saldo visivel em texto: saldo/teto/horas do plano",
  /9\/20/.test(est?.saldoTexto ?? "")
  && /24h/.test(est?.saldoTexto ?? "")
  && est?.saldo === 9 && est?.teto === 20);
t("saldo expirado pelo relogio do mundo vira 0 com texto",
  (() => { const e2 = estado(entrada({ agoraWorldTime: 300000 }),
    locPt);
    return e2?.saldo === 0 && /expir/i.test(e2?.saldoTexto ?? "")
      && op(e2, "ingestaoDeChakra", "curarVitalidade")?.bloqueada
      === true; })());
t("saldo forjado acima do teto e clampado (executor idem)",
  estado(entrada({ saldoFlag: { saldo: 999,
    expiraWorldTime: 200000 } }), locPt)?.saldo === 20);
t("Ingestao drenar: detalhe do plano, nota T/Indefeso, livre",
  /drena 3/.test(op(est, "ingestaoDeChakra")?.detalhe ?? "")
  && /Indefeso/.test(op(est, "ingestaoDeChakra")?.nota ?? "")
  && op(est, "ingestaoDeChakra")?.bloqueada === false);
t("Ingestao sem Espirito do plano: bloqueada com motivo visivel",
  (() => { const e2 = estado(entrada({ espirito: 0,
      planoIngestao: planos.planoIngestaoChakra(0, 40),
      planoTerra: planos.planoTerraInsaciavel(0) }), locPt);
    const o = op(e2, "ingestaoDeChakra");
    return o?.bloqueada === true && /Espírito 1/.test(o?.motivo ?? "")
      && !/H2|p\./.test(o?.motivo ?? ""); })());
t("Curar Vitalidade: custo do plano, quantidade maxima real",
  (() => { const o = op(est, "ingestaoDeChakra",
      "curarVitalidade");
    return o?.bloqueada === false && o?.precisaQuantidade === true
      && o?.quantidadeMax === 4
      && /2 de chakra armazenado por 1/.test(o?.detalhe ?? ""); })());
t("Curar sem saldo / Vitalidade cheia: motivo visivel sem pagina",
  (() => { const sem = op(estado(entrada({
      saldoFlag: { saldo: 1, expiraWorldTime: 200000 } }), locPt),
      "ingestaoDeChakra", "curarVitalidade");
    const cheia = op(estado(entrada({ vitalidadeAtual: 30 }),
      locPt), "ingestaoDeChakra", "curarVitalidade");
    return sem?.bloqueada === true && /saldo 1/.test(sem?.motivo ?? "")
      && cheia?.bloqueada === true
      && /máximo/.test(cheia?.motivo ?? ""); })());
t("Rakanken forca: custo/bonus/turnos do plano, Supressao em texto",
  (() => { const o = op(est, "rakanken", "forca");
    return o?.bloqueada === false && /\+4/.test(o?.rotulo ?? "")
      && /4 de chakra/.test(o?.detalhe ?? "")
      && /Supressão/.test(est?.estadoTexto ?? ""); })());
t("Rakanken ativo: estado em texto com turnos restantes",
  /Rakanken ativo/.test(estado(entrada({
    rakankenFlag: { bonusForca: 4, turnosRestantes: 2 } }), locPt)
    ?.estadoTexto ?? ""));
t("Rakanken sem pre-requisitos: faltas nomeadas, bloqueado",
  (() => { const e2 = estado(entrada({ forca: 3,
      temLutador: false,
      planoRakanken: planos.planoRakanken(3) }), locPt);
    const o = op(e2, "rakanken", "forca");
    return o?.bloqueada === true && /Força 4/.test(o?.motivo ?? "")
      && /Lutador/.test(o?.motivo ?? ""); })());
t("Rakanken sem chakra comum: motivo com custo e saldo",
  (() => { const o = op(estado(entrada({ chakraAtual: 2 }),
      locPt), "rakanken", "forca");
    return o?.bloqueada === true
      && /custa 4, saldo 2/.test(o?.motivo ?? ""); })());
t("Ingestao de Forca: custo armazenado/kg do plano; sem saldo bloqueia",
  (() => { const o = op(est, "rakanken", "ingestaoForca");
    const sem = op(estado(entrada({
      saldoFlag: { saldo: 2, expiraWorldTime: 200000 } }), locPt),
      "rakanken", "ingestaoForca");
    return o?.bloqueada === false
      && /250 kg/.test(o?.detalhe ?? "")
      && sem?.bloqueada === true
      && /chakra comum não paga/.test(sem?.motivo ?? ""); })());
t("Terra drenar: dreno do plano, nota redoma/abaixo de zero",
  /drena 3/.test(op(est, "terraInsaciavel", "drenar")?.detalhe ?? "")
  && /abaixo de zero/.test(
    op(est, "terraInsaciavel", "drenar")?.nota ?? ""));
t("Terra sem Doton do plano: bloqueada nomeando a falta",
  (() => { const o = op(estado(entrada({ nivelDoton: 5 }),
      locPt), "terraInsaciavel", "drenar");
    return o?.bloqueada === true
      && /Doton Nv 6/.test(o?.motivo ?? ""); })());
t("Prisao: rodada seguinte declarada, ja aplicada bloqueia",
  (() => { const o = op(est, "terraInsaciavel",
      "prisaoIndestrutivel");
    const ja = op(estado(entrada({ prisaoFlag: ["atual"] }),
      locPt), "terraInsaciavel", "prisaoIndestrutivel");
    return o?.precisaRodadaSeguinte === true
      && o?.bloqueada === false
      && ja?.bloqueada === true
      && /Já aplicada/.test(ja?.motivo ?? ""); })());
t("en: bloco inteiro sem PT vazando",
  (() => { const e2 = estado(entrada({ forca: 3,
      temLutador: false, nivelDoton: 5,
      planoRakanken: planos.planoRakanken(3) }), locEn);
    const texto = [e2.titulo, e2.saldoTexto, e2.estadoTexto,
      ...e2.opcoes.flatMap((o) => [o.rotulo, o.detalhe,
        o.nota, o.motivo, o.ariaLabel,
        o.quantidadeRotulo ?? "", o.rodadaRotulo ?? ""])]
      .join(" ");
    return /Stored chakra/.test(texto)
      && !/armazenado|Vitalidade|Força|rodada|redoma|saldo|Falta/
        .test(texto); })());

// Contexto do ator (mock): le escolhidos/flags/atributos sem
// inventar; sem executor de leitura, null.
const atorMock = (extra = {}) => ({
  _temEfeitoEscolhido: (id) => ["ingestaoDeChakra", "rakanken",
    "terraInsaciavel"].includes(id),
  _flagAptidao: (id) => ({
    chakraArmazenadoDaikiga: { saldo: 9, expiraWorldTime: null },
    rakankenAtivoDaikiga: null, ingestaoForcaDaikiga: null,
    prisaoIndestrutivelDaikiga: null })[id] ?? null,
  atributo: (id) => ({ esp: 9, for: 7 })[id] ?? 0,
  temAptidao: (id) => id === "lutador",
  nivelPoderComum: (id) => id === "doton" ? 8 : 0,
  system: { recursos: { chakra: { value: 20, max: 40 },
    vitalidade: { value: 10, max: 30 } } },
  ...extra });
t("contexto do ator monta o bloco pelos planos injetados",
  contexto(atorMock(), planos, locPt)?.saldo === 9
  && contexto(null, planos, locPt) === null
  && contexto(atorMock(), null, locPt) === null);

// Superficies: HUD Poder + ficha Poderes, handler delegando
// ao executor sem segundo caminho (sem gastar/flag na UI).
t("HUD: bloco Daikiga no template Poder com motivo visivel",
  tplHud.includes("daikigaHud")
  && tplHud.includes('data-action="usarDaikiga"')
  && tplHud.includes("daikiga-opcao-motivo")
  && !/daikiga[^>]*title=/.test(tplHud));
t("ficha: secao Daikiga em Poderes com motivo visivel",
  tplFicha.includes("daikigaFicha")
  && tplFicha.includes('data-action="usarDaikigaFicha"')
  && tplFicha.includes("daikiga-opcao-motivo"));
t("handlers delegam a usarDaikiga sem debitar na superficie",
  hud.includes("usarDaikiga: CombatHud.#onUsarDaikiga")
  && ficha.includes("usarDaikigaFicha: ShinobiSheet.#onUsarDaikigaFicha")
  && (hud.match(/actor\.usarDaikiga\(/g) ?? []).length >= 1
  && (ficha.match(/this\.actor\.usarDaikiga\(/g) ?? []).length >= 1
  && !/usarDaikiga[\s\S]{0,900}(_setFlagAptidao|gastarChakra|pagarVitalidade)/
    .test(hud.slice(hud.indexOf("#onUsarDaikiga")))
  && hud.includes("quantidadeVitalidade")
  && hud.includes("rodadaSeguinte"));
t("contexto HUD/ficha pelo helper (planos lazy, sem copiar numero)",
  hud.includes("contextoDaikigaHud")
  && ficha.includes("contextoDaikigaHud")
  && hud.includes("carregarPlanosDaikiga")
  && ficha.includes("carregarPlanosDaikiga"));

// Cortina: custo do tile HUD = executor (metade do Tremor
// clampado ao Doton/container, nao metade do nivel usado).
t("tile Cortina: custo espelha o executor, nao o nivel usado",
  /cortinaDePoeira[\s\S]{0,400}nivelPoderComum\?\.\("doton"\)/
    .test(hud));

// Vizinhos R41-R45: motivo so em title corrigido.
t("acoes especiais R19: motivo visivel dentro do botao",
  /executor-r19[\s\S]{0,600}executor-r19-motivo/.test(tplHud)
  && !/executor-r19[^>]*title=/.test(tplHud));
t("bonus Senjutsu sem chakra: motivo visivel, sem title-motivo",
  /bonusSenjutsu[\s\S]{0,700}SemChakraSenjutsuMotivo[\s\S]{0,200}<\/span>/
    .test(tplHud)
  && !/disabled title="\{\{localize "SHINOBI\.Loc\.SemChakraSenjutsuMotivo/
    .test(tplHud));

// Motivos do executor localizados (notificacao pt/en).
globalThis.game = { i18n: { localize: (chave) =>
  E[chave] ?? chave } };
const { localizarMotivoExecutor, localizarExigenciaGate }
  = await import("./module/localizar-motivo.mjs");
const motivosEn = [
  "Ingestão de Chakra: informe quanta Vitalidade recuperar (parcial, 2 de chakra armazenado por 1 de Vitalidade — H2 p. 31).",
  "Ingestão de Chakra: faltam 3 de chakra armazenado — recuperar 2 de Vitalidade custa 4 do armazenado (saldo 1; H2 p. 31); nada foi gasto.",
  "Ingestão de Chakra: Vitalidade já está no máximo — nada foi gasto (H2 p. 31).",
  "Ingestão de Chakra: a vítima precisa estar Indefeso (H2 p. 30) — Goblin não está; nada foi drenado.",
  "Ingestão de Chakra: Goblin está sem chakra drenável neste turno (H2 pp. 30–31).",
  "Ingestão de Força: faltam 2 de chakra armazenado — custa 4 do armazenado (saldo 2; chakra comum não paga — H2 p. 31); nada foi gasto.",
  "Rakanken: chakra insuficiente — custa 4 (metade da Força 7, livre) por +4 de Força até o fim do 3º turno (H2 p. 31); nada foi gasto.",
  "Terra Insaciável: pré-requisitos não atendidos — falta Doton Nv 6 (H2 p. 31); nada foi gasto.",
  "Prisão Indestrutível: só a partir da rodada seguinte à Barreira Doton Nv 6 que enjaula — declare a rodada seguinte p/ renovar a dureza (parcial, 1×/turno, 1×/barreira; H2 pp. 31–32); nada foi gasto.",
  "Prisão Indestrutível: chakra insuficiente — renovar a dureza paga de novo o custo da Barreira Nv 6 (6 de chakra; H2 pp. 31–32); nada foi gasto.",
  "Cortina de Poeira: pré-requisitos não atendidos — falta Terra Insaciável, Lutar às Cegas ou habilidade de sensor, efeito Tremor de Doton (H2 p. 32); nada foi gasto.",
  "resistenciaInsaciavel: sem uso ativo Daikiga aqui (H2 pp. 29–32)."
];
t("motivos Daikiga do executor localizados em en (sem PT cru)",
  motivosEn.every((m) => {
    const r = localizarMotivoExecutor(m);
    return r !== m && !/armazenado|Vitalidade|rodada|barreira|falta/
      .test(r);
  }));
t("faltas Rakanken/Terra traduzidas (sem PT vazando em en)",
  !/Ingestão|Lutador|Força/.test(localizarExigenciaGate(
    "Força 4, Ingestão de Chakra, Lutador"))
  && !/Insaciável|Cegas|efeito/.test(localizarExigenciaGate(
    "Terra Insaciável, Lutar às Cegas ou habilidade de sensor, efeito Tremor de Doton")));

// CSS camada R46: alvo 32px, escala, foco, forced-colors,
// reduced-motion; Principal intocada.
t("CSS R46 Daikiga (32px/escala/foco/forced-colors/motion)",
  css.includes("Frente 3 rodada 46")
  && /daikiga-opcao\{[^}]*min-height:32px/.test(css)
  && /daikiga[^}]*var\(--sns-escala-fonte/.test(css)
  && css.includes(".daikiga-opcao:focus-visible")
  && /forced-colors:active\)\{[^}]*daikiga/.test(css)
  && /prefers-reduced-motion:reduce\)\{[^}]*daikiga/.test(css));

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
