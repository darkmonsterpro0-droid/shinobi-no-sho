import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Frente 3 (2026-12-28) — UI/a11y existentes. Teste ANTES da correção:
// cada assert reproduz um achado conhecido no código atual.
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const camada = css.slice(css.lastIndexOf("Frente 3 — a11y"));
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// 1. Subaba de ação (Ataque/Manobras/Poder/Ações/Aptidões): aria-controls
//    era montado de dataset.divisaoEquipamento (inexistente ali) antes de
//    dataset.divisaoAcao existir -> "shinobi-hud-painel-equipamento-undefined".
ok(!hud.includes('b.setAttribute("aria-controls", `shinobi-hud-painel-equipamento-${b.dataset.divisaoEquipamento}`);\n        b.dataset.divisaoAcao'),
  "subaba de ação ainda monta aria-controls de dataset inexistente (undefined)");
ok(/data-divisao-acao[\s\S]{0,400}aria-controls", "shinobi-hud-painel"/.test(hud)
  || hud.includes('b.setAttribute("aria-controls", "shinobi-hud-painel")'),
  "subaba de ação não aponta para o painel único #shinobi-hud-painel");

// 2. Modos/Equipamentos: template só põe aria-controls quando o painel do
//    grupo existe; o JS reaplicava sem condição, recriando referência morta
//    p/ grupo vazio. Correção: só com painel no DOM, senão remove.
ok((hud.match(/removeAttribute\?\.\("aria-controls"\)/g) ?? []).length >= 2,
  "Modos/Equipamentos não removem aria-controls quando o painel não existe");

// 3. Escape minimiza a carta aberta (antes só fechava a prévia de hover).
ok(/Escape[\s\S]{0,600}_alternarCartaHud\(this\._abaHud\)/.test(hud),
  "Escape não minimiza a carta aberta do fichário");
ok(/Escape[\s\S]{0,600}(input|textarea|select|isContentEditable)/.test(hud),
  "Escape da carta não protege campo editável (nível usado)");

// 4. Contraste alto alcança o Atlas: camada final com especificidade que
//    vence as redefinições .shinobi-no-sho{--atlas-*} das ondas seguintes,
//    p/ SO (prefers-contrast, guard padrao) e escolha manual "alto".
ok(camada.length > 100, "camada final Frente 3 ausente");
ok(/prefers-contrast:\s*more/.test(camada) && camada.includes('data-sns-contraste="alto"'),
  "contraste alto (SO + manual) não está na camada final");
ok(/html\[data-sns-contraste="alto"\] \.shinobi-no-sho[^{]*\{[^}]*--atlas-tinta:#000/.test(camada),
  "variáveis Atlas não reforçadas com especificidade vencedora");

// 5. forced-colors do HUD inteiro: abas do fichário, subabas, selos de
//    custo/equipado e estado selecionado por Highlight (não só a carta).
ok(/@media \(forced-colors:active\)/.test(camada)
  && camada.includes(".hud-fichario-aba") && camada.includes(".hud-custo")
  && camada.includes("Highlight"),
  "forced-colors não cobre abas/subabas/selos do HUD");

// 6. Texto de 10px: selo/custo do HUD, chat e ficha fora da Principal
//    sobem p/ 11px escalando com a fonte do jogador; Principal mantém a
//    densidade decidida (só escala quando a fonte ampliada já rola).
ok(/\.hud-custo[^{]*\{[^}]*font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)/.test(camada),
  "selo de custo do HUD continua 10px fixo sem escalar");
ok(/\.principal[^{]*\{[^}]*font-size:calc\(10px \* var\(--sns-escala-fonte,1\)\)/.test(camada)
  || camada.includes("marca-aptidao"),
  "texto 10px da Principal não escala com a fonte ampliada");

// 7. Sensor/estado pulsante: reduced-motion (SO sem "completo" explícito
//    e escolha manual reduzido) mata animação também na carta Sensores e
//    no selo crítico; estado ativo do sensor tem sinal além de cor.
ok(/prefers-reduced-motion:reduce/.test(camada) && camada.includes('[data-carta="sensores"]'),
  "reduced-motion não cobre a carta Sensores na camada final");
ok(/hud-sentidos[^}]*aria-pressed="true"[^}]*\{[^}]*(underline|font-weight:800)/.test(camada),
  "sensor ativo sem sinal além de cor");

console.log(`test-frente3-ui-a11y: ${n}/${n}`);
