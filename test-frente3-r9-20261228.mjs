// Frente 3 R9 — UI/a11y/i18n (loop 2026-12-28 rodada 9).
// Reproduz: (a) motivos PT vazando em en — notificação "Algo falhou"
// via ui?.notifications (ponto cego do detector R8, que procurava
// "ui.notifications"), motivo de camuflagem total nascido no HUD,
// vetos da Investida e motivos de modo de manobra vindos do config
// prontos em PT p/ title/aria-label/data-motivo; (b) aba.title =
// rotulo duplicando o aria-label (idem title=rótulo nas abas da
// ficha e subabas do HUD quando habilitadas); (c) chips role="note"
// só-title como paradas de Tab não-interativas (foco não mostra
// title nem revela o sr-only; leitor lê no modo de navegação);
// (d) novo: título/summary display:none some da tecnologia
// assistiva (Grupo Padrão, grupos de Rolagens, Fintar, grupo de
// Equipamentos) e summary "Efeitos" com alvo de 28px (< 32 da casa).
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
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
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const item = ler("./module/sheets/item-sheet.mjs");
const config = ler("./module/config.mjs");
const css = ler("./styles/sistema.css");
const tpl = (dir) => readdirSync(new URL(`./templates/${dir}/`, import.meta.url))
  .filter((f) => f.endsWith(".hbs"))
  .map((f) => [f, ler(`./templates/${dir}/${f}`)]);
const templates = [...tpl("hud"), ...tpl("actor"), ...tpl("item")];

// (a1) nenhuma notificação com literal PT, inclusive ui?.notifications
for (const [nome, texto] of [["actor", ficha], ["item", item], ["hud", hud]]) {
  texto.split("\n").forEach((linha, i) => {
    if (!/notifications\??\.(warn|info|error)/.test(linha)) return;
    const semLoc = [...linha.matchAll(/"([^"]*)"|`([^`]*)`/g)]
      .map((m) => m[1] ?? m[2])
      .filter((x) => !x.startsWith("SHINOBI.")).join("|");
    assert.ok(!/[A-Za-zÀ-ú]{3,} [A-Za-zÀ-ú]{2,}|[à-úÀ-Ú]/.test(semLoc),
      `${nome}:${i + 1} notificação PT fixo: ${linha.trim().slice(0, 90)}`);
  });
}
// (a2) chaves novas: paridade de placeholders, en traduzido, fiadas,
// e PT idêntico ao texto de origem (config/HUD) — sem mudar o PT.
const NOVAS = [
  "NotifAcaoFalhouConferir", "NotifCamuflagemTotalLocalizar",
  "VetoInvestidaManobra", "VetoInvestidaAtaqueCc", "VetoInvestidaPoder",
  "VetoInvestidaEfeito", "VetoInvestidaDefesaTotal",
  "VetoInvestidaCombateDefensivo", "VetoInvestidaYojinbo",
  "VetoInvestidaSabre", "VetoInvestidaCorteRapido",
  "VetoInvestidaIaigiri", "VetoInvestidaHadan", "VetoInvestidaInvocar",
  "VetoInvestidaMarionete",
  "MotivoModoDefensivaUnica", "MotivoModoProgressivoExigeMultiplo",
  "MotivoModoProgressivoNaoCombina", "MotivoModoPoderosoNaoCombina",
  "MotivoModoSeguirSombraExtra", "MotivoModoDefensivoNaoCombina",
  "MotivoModoSeguirSombraExtraNomes", "MotivoModoSeguirSombraDerrubar",
  "MotivoModoSeguirSombraMultiplo", "MotivoModoChuteDuploExigeMultiplo",
  "MotivoModoChuteDuploExigeGiratorio", "MotivoModoSocoGanchoExigeMultiplo",
  "MotivoModoVoadoraExigeDerrubar", "MotivoModoMultiploUmaOutra",
  "MotivoModoOfensivaUnica"
];
const escopo = hud + ficha + item;
for (const nome of NOVAS) {
  const k = `SHINOBI.Loc.${nome}`;
  assert.ok(P[k], `chave existe ${k}`);
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `placeholders ${k}`);
  assert.notEqual(E[k], P[k], `en traduzido ${k}`);
  assert.ok(escopo.includes(k) || escopo.includes(`"${nome}"`),
    `fiação ${k} (chave ou nome no mapa da superfície)`);
  // PT preservado: cada trecho fora de {nomes} consta na origem.
  for (const trecho of P[k].split("{nomes}").map((s) => s.trim()).filter(Boolean))
    assert.ok(config.includes(trecho) || hud.includes(trecho)
      || ficha.includes(trecho) || item.includes(trecho),
      `PT de origem preservado ${k}: "${trecho.slice(0, 50)}"`);
}
// superfície mapeia, executor/config intactos: HUD não chama mais
// vetoInvestida/motivoModoManobra direto p/ o contexto (só no helper).
assert.match(hud, /const vetoInvestidaLocalizado = /);
assert.match(hud, /const localizarMotivoModoManobra = /);
assert.ok(!/context\.veto\w* = [^\n]*vetoInvestida\(/.test(hud),
  "contexto de veto passa pelo helper localizado");
assert.ok(!/\.vetado = [^\n]*vetoInvestida\(/.test(hud),
  "vetado de ferramenta/utilitário passa pelo helper localizado");
assert.match(hud, /m\.motivoModoManobra = [^\n]*localizarMotivoModoManobra\(/);
// (a3) prova dinâmica: todo motivo que o config gera p/ 1–2 modos
// ativos casa um padrão do HUD e reconstrói o PT exato pela chave;
// todo veto da Investida é o PT exato da sua chave.
const cfg = await import("./module/config.mjs");
const padroes = [...hud.matchAll(/\[\/(\^[^/]+)\/, "([A-Za-z]+)"\]/g)]
  .map((m) => [new RegExp(m[1]), m[2]]);
assert.equal(padroes.length, 15, "15 padrões de motivo de modo");
const idsModo = [...cfg.MODOS_MANOBRA_DETALHES.map((x) => x.id),
  "combateDefensivo"];
const motivos = new Set();
for (const a of idsModo) for (const b of idsModo) {
  const t = cfg.motivoModoManobra([a], b); if (t) motivos.add(t);
  for (const c of idsModo) {
    const u = cfg.motivoModoManobra([a, c], b); if (u) motivos.add(u);
  }
}
assert.ok(motivos.size > 100, `motivos gerados (${motivos.size})`);
for (const t of motivos) {
  const achou = padroes.find(([re]) => re.test(t));
  assert.ok(achou, `motivo sem padrão i18n: ${t}`);
  const m = achou[0].exec(t);
  assert.equal(P[`SHINOBI.Loc.${achou[1]}`].replace("{nomes}", m[1] ?? ""), t,
    `PT reconstruído: ${t}`);
}
for (const [acao, flags, nome] of [
  [{ tipo: "manobra", id: "fintar" }, {}, "VetoInvestidaManobra"],
  [{ tipo: "ataque", id: "cd" }, {}, "VetoInvestidaAtaqueCc"],
  [{ tipo: "poder" }, {}, "VetoInvestidaPoder"],
  [{ tipo: "efeito", id: "x" }, {}, "VetoInvestidaEfeito"],
  [{ tipo: "postura", id: "defesaTotal" }, {}, "VetoInvestidaDefesaTotal"],
  [{ tipo: "postura", id: "defensiva" }, { temCombateDefensivo: true },
    "VetoInvestidaCombateDefensivo"],
  [{ tipo: "samurai", id: "yojinbo" }, {}, "VetoInvestidaYojinbo"],
  [{ tipo: "samurai", id: "corteChakra" }, {}, "VetoInvestidaSabre"],
  [{ tipo: "samurai", id: "laminaChakra" }, {}, "VetoInvestidaSabre"],
  [{ tipo: "samurai", id: "corteRapido" }, {}, "VetoInvestidaCorteRapido"],
  [{ tipo: "samurai", id: "iaigiri" }, {}, "VetoInvestidaIaigiri"],
  [{ tipo: "samurai", id: "hadan" }, {}, "VetoInvestidaHadan"],
  [{ tipo: "invocar" }, {}, "VetoInvestidaInvocar"],
  [{ tipo: "marionete" }, {}, "VetoInvestidaMarionete"]
]) assert.equal(cfg.vetoInvestida(acao, flags), P[`SHINOBI.Loc.${nome}`],
  `veto PT exato ${nome}`);
assert.equal((hud.match(/vetoInvestida\(/g) ?? []).length, 1,
  "só o helper chama vetoInvestida no HUD");


// (b) title não duplica aria-label/rótulo visível
assert.ok(!/aba\.title = rotulo/.test(hud), "aba do fichário sem title duplicado");
assert.match(hud, /aba\.removeAttribute\?\.\("title"\)/,
  "title antigo da aba é limpo no render");
const tabs = ler("./templates/actor/tabs.hbs");
assert.ok(!/title="\{\{localize label\}\}"/.test(tabs),
  "aba da ficha sem title = rótulo visível");
for (const f of ["templates/hud/modos.hbs", "templates/hud/equipamentos.hbs"]) {
  const t = ler(`./${f}`);
  assert.ok(!/title="\{\{#if [^}]*\}\}\{\{localize/.test(t),
    `${f}: subaba habilitada sem title = rótulo (só o motivo quando vazia)`);
}

// (c) chip role="note" só-title fora do Tab; data-tooltip continua
// focável (tooltip do Foundry abre no foco e mostra a explicação).
let chipsFora = 0;
for (const [f, t] of templates) {
  for (const m of t.matchAll(/<span[^>]*role="note"[^>]*>/g)) {
    if (m[0].includes("data-tooltip")) continue;
    assert.ok(!m[0].includes('tabindex="0"'),
      `${f}: chip role=note só-title sem parada de Tab: ${m[0].slice(0, 110)}`);
    if (m[0].includes("hud-chip-info") || m[0].includes("hud-condicao-mini")
      || m[0].includes("sentido-passivo")) chipsFora++;
  }
}
assert.ok(chipsFora >= 10, `chips fora do Tab (${chipsFora})`);
const principal = ler("./templates/actor/principal.hbs");
assert.match(principal, /pericia-total" data-tooltip="[^"]*" tabindex="0"/,
  "pericia-total com data-tooltip segue focável");
assert.match(hud, /sinal\.textContent = on \? "−" : "\+"/, "Nome +/− intacto");

// (d) título/summary oculto visual vira só-leitor (não display:none
// p/ a tecnologia assistiva) + summary Efeitos com alvo de 32px.
const ini = css.indexOf("Frente 3 R9");
assert.ok(ini >= 0, "camada R9 existe");
const r9 = css.slice(ini);
for (const sel of ["hud-manobras>h3:first-of-type", "hud-rolagem-grupo>summary",
  "[data-fintar-bloco]>h4", "hud-equip-grupo"])
  assert.ok(r9.includes(sel), `R9 cobre ${sel}`);
assert.match(r9, /clip-path:inset\(50%\)/, "oculto visual = só-leitor");
assert.ok(!/\{[^}]*display:none/.test(r9), "R9 não esconde da AT");
assert.match(r9, /hud-estado details>summary\{[^}]*min-height:32px/,
  "summary Efeitos com alvo de 32px");
console.log(`frente3-r9 ok (${NOVAS.length} chaves novas, ${chipsFora} chips fora do Tab)`);
