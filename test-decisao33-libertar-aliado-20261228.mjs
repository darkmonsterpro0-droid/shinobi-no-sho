// Decisão 33 (Ricardo 2026-12-28): libertador rola manobra —
// LB p.268 "Libertar um aliado: ... você realiza os mesmos
// testes desta manobra para agarrar o inimigo e separá-lo da
// vítima agarrada" (manobra especial CC-2 vs defesa, LB p.267).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
const docs = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const main = ler("./module/main.mjs");

// HUD: bônus de tamanho contra o agarrador, não o aliado marcado.
t("hud tamanho vs agarrador", hud.includes("c.tamanhoAlvo = Math.max(0, indiceTamanho(")
  && hud.includes("agarradorTamanhoId"));
// Fluxo: efeito nomeia libertar, não "fica Agarrado".
t("efeito fluxo libertar", docs.includes("libertarAgarre: ataque.libertarAgarreParId")
  && docs.includes("separa o agarrador da vítima agarrada"));
// Direto: sucesso nomeia separar; falha nomeia e mantém.
t("direto sucesso separa", docs.includes("libertou o aliado"));
t("direto falha nomeia", docs.includes("não conseguiu libertar o aliado"));
// Cartão do soltar com libertador + Desfazer restaura par.
t("cartao libertador", docs.includes("Libertar Aliado")
  && docs.includes("data-sns-desfazer-libertar"));
t("handler desfazer", main.includes("data-sns-desfazer-libertar")
  && docs.includes("restaurarParAgarreChat"));
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
