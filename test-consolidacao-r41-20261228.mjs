// Consolidacao R41 — ganchos cruzados F1xF2xF3:
// F2: Elemento Natural Fuuton +2 adicionais (H2 p.8) —
// executor ainda fazia max(base,2) inline;
// F2 expôs passo/teto do Lariat — sonda da UI cai;
// F3: liberarSenninka warn cru duplicava o localizado;
// F1: aviso novo do card de arma especial localizar.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const docs = ler("./module/documents.mjs");
const lariat = ler("./module/lariat-distancia-ficha.mjs");
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  } return o;
};
const EN = plano(JSON.parse(ler("./lang/en.json")));
const PT = plano(JSON.parse(ler("./lang/pt-BR.json")));
globalThis.game = { i18n: { localize: (s) => EN[s] ?? s } };
const { localizarMotivoExecutor } =
  await import("./module/localizar-motivo.mjs");
const { estadoLariatDistancia } =
  await import("./module/lariat-distancia-ficha.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

// Fuuton: executor consome a funcao da fonte unica.
t("executor importa ignoraDurezaElementoNaturalFuuton",
  docs.includes("ignoraDurezaElementoNaturalFuuton"));
t("sem max(base,2) inline do Fuuton",
  !docs.includes('elementoNaturalFuuton")) ? 2 : 0'));

// Lariat: sonda cai, campos do plano.
t("sem sonda no helper Lariat",
  !lariat.includes("10000") && !lariat.includes("lerEvolucao"));
t("helper le passo/teto do plano",
  lariat.includes("passoBonusEvolucaoNv8Metros")
  && lariat.includes("tetoBonusEvolucaoNv8"));
const est = estadoLariatDistancia(8);
t("estado Lariat Nv8 passo/teto/base",
  est?.passoMetros === 5 && est?.tetoBonus === 3
  && est?.bonusBase === 1 && est?.nivelEvolucao === 8);
t("estado Lariat abaixo da evolucao null",
  estadoLariatDistancia(7) === null);

// Senninka: recusa sem warn cru (handler localiza o motivo).
const trecho = docs.slice(docs.indexOf("_liberarSenninkaInterno"),
  docs.indexOf("usarBonusSenninka"));
t("recusa Senninka sem warn cru",
  !trecho.includes("const recusa = (motivo) => { ui.notifications.warn"));

// Motivo novo F1: card de arma especial localizado.
const motivo = "Samehada aplicado, mas o cartão não pôde ser criado — confira antes de clicar de novo.";
const loc = localizarMotivoExecutor(motivo);
t("motivo card arma especial em en",
  loc !== motivo && loc.includes("Samehada")
  && !loc.includes("cartão"));
t("chave pt=en do motivo novo",
  !!PT["SHINOBI.Loc.MotivoExecutorArmaEspecialCard"]
  && !!EN["SHINOBI.Loc.MotivoExecutorArmaEspecialCard"]);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
