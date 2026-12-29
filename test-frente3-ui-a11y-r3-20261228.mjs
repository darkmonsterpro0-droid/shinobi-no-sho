// Frente 3 rodada 3 (2026-12-28) — UI/a11y. Teste ANTES da correção:
// cada assert reproduz um achado novo (R1/R2 não cobriram), confirmado
// no código. Escopo: styles, templates, module/hud, main (só UI/a11y).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const hud = ler("./module/hud/combat-hud.mjs");
const main = ler("./module/main.mjs");
const css = ler("./styles/sistema.css");
const camada = css.slice(css.lastIndexOf("Frente 3 R3"));
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// 1. forced-colors: contêineres com forced-color-adjust:none das ondas
//    por carta venciam a camada final por especificidade (carta
//    [data-carta] 0-6-0 > .hud-carta 0-5-0): pergaminho preservado sob
//    texto forçado (CanvasText claro some no pergaminho claro).
//    Idem header-wrap, combate-chip, item-cabecalho, hud-rolagens,
//    picker-lista, item-descricao, condicao-mini, aviso, ryos-total,
//    tooltip e selo-estado — nenhum alcançado pela camada R1.
ok(/forced-colors:active/.test(camada)
  && /hud-carta\[data-carta\]/.test(camada)
  && /sheet-header-wrap/.test(camada)
  && /item-cabecalho/.test(camada)
  && /picker-lista/.test(camada)
  && /hud-previa-acao/.test(camada)
  && /forced-color-adjust:auto/.test(camada)
  && /background:Canvas/.test(camada),
  "forced-colors não alcança contêineres adjust:none (carta/header/item/picker/prévia)");

// 2. Movimento reduzido MANUAL (escolha do jogador, SO sem redução)
//    só alcançava .shinobi-no-sho *: botão do chat/diálogo mantinha
//    transition + transform no hover/active, prévia e tooltip idem.
ok(/data-sns-movimento="reduzido"\] :is\(\.chat-message/.test(camada)
  && /animation:none!important;transition:none!important/.test(camada)
  && /button:hover/.test(camada),
  "reduzido manual não para transição/hover de chat/diálogo/prévia");

// 3. Contraste alto não alcançava a prévia do HUD (mora no body, fora
//    de .shinobi-no-sho) e o título dela era 15px fixo (fonte do
//    jogador 112/125% não alcançava).
ok(/data-sns-contraste="alto"\] \.hud-previa-acao/.test(camada)
  && /hud-previa-titulo\{font-size:calc\(15px \* var\(--sns-escala-fonte/.test(camada),
  "contraste alto/fonte ampliada não alcançam a prévia do HUD");

// 4. Gate só-leitura do HUD: motivo "sem controle" só no title —
//    botão focável anunciava o nome sem o porquê e campo disabled
//    (select/input) nunca era ouvido (mesma família do checkbox R2).
ok(/snsGateRotulo/.test(hud),
  "gate sem-controle não compõe o motivo no aria-label (botão/campo)");

// 5. Fichário: setas moviam o foco sem atualizar o roving tabIndex
//    (subabas já faziam, onda 284): Tab de volta caía na carta aberta,
//    não na aba focada pelas setas.
const trechoFichario = hud.slice(hud.indexOf('chave: "fichario-aba"') - 700,
  hud.indexOf('chave: "fichario-aba"'));
ok(/x\.tabIndex = x === alvo \? 0 : -1/.test(trechoFichario),
  "setas do fichário não atualizam o roving tabIndex");

// 6. role=tablist das divisões continha o campo "Nv" (input dentro de
//    tablist = filho inválido; leitor anuncia edição dentro da lista
//    de abas). Wrapper display:contents mantém a grade idêntica.
ok(/hud-divisoes-abas/.test(hud) && /hud-divisoes-abas\{display:contents\}/.test(camada),
  "input de nível continua dentro do role=tablist das divisões");

// 7. Corpo rolável da carta sem foco de teclado: carta sem controle
//    focável (ou fim da lista) não rolava por teclado (região rolável
//    precisa ser focável — WCAG/axe scrollable-region-focusable).
ok(/corpo\.tabIndex = 0/.test(hud) && /hud-carta-corpo:focus-visible/.test(camada),
  "corpo rolável da carta não é focável por teclado");

// 8. Chat: botão consumido/resolvido/usado era disabled puro — fora do
//    Tab e sem motivo, fora do padrão travarBotao da onda 74 (focável,
//    aria-disabled, motivo no nome e no clique).
ok(!/botao\.disabled = true/.test(main),
  "botão de chat consumido/resolvido continua disabled puro sem motivo");

// 9. Fonte do catálogo só no hover de div não focável (arma de fogo/
//    ferramenta): teclado/leitor nunca alcançava o data-tooltip.
for (const f of ["./templates/item/arma-fogo.hbs", "./templates/item/ferramenta.hbs"]) {
  const t = ler(f);
  ok(/item-campo-leitura" tabindex="0" role="note"/.test(t),
    `${f}: campo com data-tooltip da fonte não é focável`);
}

// 10. Setas decorativas da cadeia de efeitos lidas pelo leitor
//     ("seta para a esquerda" antes do nome do efeito).
const restrita = ler("./templates/item/aptidao-restrita.hbs");
ok(/<span aria-hidden="true">←<\/span>/.test(restrita)
  && /<span aria-hidden="true">→<\/span>/.test(restrita),
  "setas ←/→ da cadeia sem aria-hidden");

console.log(`frente3 r3 ui/a11y: ${n}/${n}`);
