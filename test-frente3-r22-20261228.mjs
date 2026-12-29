// Frente 3 R22 — UI/a11y/i18n (loop 2026-12-28 rodada 22).
// Contratos lidos no executor R21 (documents.mjs/lb-onda2.mjs,
// fora do escopo F3, só leitura):
// (1) Hibon elemento: definirHibonElemento/hibonElemento guardam
//     system.elementoHibon no container hijutsu hibon; um dos 5
//     básicos; escolha fixa — só o mestre corrige; sem container
//     recusa. Faltava o seletor na aba Poderes.
// (2) Jinchuuriki chakra×Vitalidade: _pagarTecnicaJinchuuriki via
//     opts.pagarVitalidade só em Onda/Braço/Disparo/Bijuudama;
//     Controle Total veda Vitalidade; Cura em Frenesi (Kyuubi
//     Nv2+ sem CT) metade p/ cima. Transformação Parcial é
//     sempre chakra e efeitos exclusivos seguem só chakra —
//     sem seletor neles. Faltava o seletor nos tiles do HUD.
// (3) i18n paridade pt=en, chaves novas usadas e pt≠en; CSS da
//     superfície nova (alvo/foco/forced-colors/reduced-motion),
//     sem tocar a Principal.
import assert from "node:assert/strict";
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
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const tplJin = ler("./templates/hud/jinchuuriki.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Seletor de elemento do Hibon na ficha Poderes.
ok(ficha.includes("hibonElementoFicha"),
  "contexto da ficha carrega hibonElementoFicha");
ok(ficha.includes("definirHibonElemento: ShinobiSheet.#onDefinirHibonElemento"),
  "ação definirHibonElemento registrada na ficha");
ok(ficha.includes("this.actor.definirHibonElemento("),
  "handler chama o executor R21 (sem caminho novo)");
ok(ficha.includes("hibonElemento()"),
  "estado atual vem do executor hibonElemento()");
for (const el of ["doton", "fuuton", "katon", "raiton", "suiton"])
  ok(ficha.includes(`"${el}"`), `opção de elemento ${el} no contexto`);
ok(!/hibonElementoFicha[\s\S]{0,900}"ninpou"/.test(ficha),
  "Ninpou não é opção de elemento dos exclusivos");
ok(ficha.includes("isGM"),
  "contexto sabe se é mestre (só mestre corrige escolha fixa)");
const blocoEl = tplFicha.slice(tplFicha.indexOf("hibonElementoFicha"));
ok(blocoEl.includes('data-action="definirHibonElemento"')
  && blocoEl.includes("data-elemento="),
  "botões de elemento no template da ficha");
ok(blocoEl.includes("aria-pressed") && blocoEl.includes("hibon-elemento-opcao"),
  "elemento escolhido legível (aria-pressed), não só cor");
ok(blocoEl.includes("SHINOBI.Loc.HibonElementoAtual")
  && blocoEl.includes("SHINOBI.Loc.HibonElementoPendente"),
  "estado atual/pendente em texto visível");
ok(blocoEl.includes("SHINOBI.Loc.HibonElementoFixa"),
  "nota de escolha fixa/só mestre visível (não só title)");
ok(blocoEl.includes("disabled") && blocoEl.includes("data-motivo"),
  "opção travada p/ jogador traz motivo (disabled+data-motivo)");
ok(blocoEl.includes("SHINOBI.Loc.HibonElementoSemContainer"),
  "sem container: aviso em texto, sem botão morto");
ok(!/HibonElemento[^<]{0,120}p\.\s*\d/.test(blocoEl),
  "sem página/fonte no bloco do elemento");

// (2) Seletor chakra×Vitalidade nos tiles Jinchuuriki do HUD.
ok(hud.includes("podeVitalidade"),
  "contexto HUD marca técnicas que aceitam Vitalidade");
for (const id of ["ondaChakra", "bracoChakra", "disparoChakra", "bijuudama"])
  ok(hud.includes(`"${id}"`), `técnica aplicável ${id} no HUD`);
const conjuntoVit = hud.match(/VITALIDADE_JIN\s*=\s*new Set\(\[([^\]]*)\]\)/)?.[1] ?? "";
ok(["ondaChakra", "bracoChakra", "disparoChakra", "bijuudama"]
  .every((id) => conjuntoVit.includes(`"${id}"`))
  && !conjuntoVit.includes("transformacaoParcial")
  && !conjuntoVit.includes("potenciaBesta"),
  "seletor só nas 4 técnicas do executor (Parcial/Potência fora)");
ok(hud.includes("vitalidadeTexto"),
  "custo em Vitalidade preparado p/ texto do tile");
ok(hud.includes("Math.ceil") && hud.includes("kyuubi"),
  "Cura em Frenesi: metade p/ cima (Kyuubi) no texto");
ok(hud.includes("controleTotal"),
  "Controle Total considerado no seletor (veda Vitalidade)");
ok(tplJin.includes("data-pagar-vitalidade-jin"),
  "checkbox chakra×Vitalidade no tile Jinchuuriki");
ok(tplJin.includes("t.podeVitalidade"),
  "checkbox só nos tiles aplicáveis");
ok(tplJin.includes("t.vitalidadeTexto"),
  "custo/modo em Vitalidade visível no tile");
ok(tplJin.includes("SHINOBI.Loc.JinPagarVitalidade"),
  "rótulo do seletor localizado e visível");
ok(tplJin.includes("SHINOBI.Loc.JinVitalidadeVedadaControleTotal"),
  "motivo da vedação (Controle Total) em texto visível");
ok(tplJin.includes("disabled") && tplJin.includes("data-motivo"),
  "seletor vedado desabilitado com motivo");
const blocoEfeitos = tplJin.slice(tplJin.indexOf("EfeitosExclusivos"));
// R23: contrato mudou — exclusivos de custo fechado ganharam
// seletor (executor R22); asserção invertida.
ok(blocoEfeitos.includes("data-pagar-vitalidade-jin"),
  "efeitos exclusivos com seletor (R23, executor R22)");
for (const metodo of ["rollOndaChakra", "rollBracoChakra",
  "rollDisparoChakra", "rollBijuudama"])
  ok(new RegExp(`${metodo}\\(\\{[^}]*pagarVitalidade`).test(hud),
    `handler passa pagarVitalidade p/ ${metodo}`);
ok(hud.includes('closest(".item")'),
  "leitura do seletor escopada ao tile (não vaza p/ vizinho)");
ok(!tplJin.includes("alvo") && !tplJin.includes("iniciativa"),
  "sem alvo/iniciativa no HUD Jinchuuriki");

// (3) i18n novas usadas e pt≠en; CSS camada R22.
const novas = Object.keys(P).filter((k) => k.includes("HibonElemento")
  || k.includes("JinPagarVitalidade")
  || k.includes("JinVitalidade")
  || k.includes("JinCuraFrenesi"));
ok(novas.length >= 8, `chaves novas R22 (${novas.length})`);
for (const k of novas) {
  ok(P[k] !== E[k], `${k} pt≠en (sem PT vazando em en)`);
  ok(ficha.includes(k) || hud.includes(k) || tplFicha.includes(k)
    || tplJin.includes(k), `${k} usada (zero chave morta nova)`);
}
const camada = css.slice(css.indexOf("Frente 3 R22"));
ok(camada.length > 0, "camada CSS R22 existe");
ok(camada.includes(".hibon-elemento-opcao")
  && camada.includes(".jin-pagar-vitalidade")
  && camada.includes("min-height:32px"),
  "CSS R22 alvo 32px nas superfícies novas");
ok(camada.includes("--sns-escala-fonte"), "CSS R22 escala 112/125%");
ok(camada.includes("forced-colors:active") && camada.includes("CanvasText"),
  "CSS R22 forced-colors");
ok(camada.includes("prefers-reduced-motion:reduce"),
  "CSS R22 reduced-motion");
ok(camada.includes(":focus-visible"), "CSS R22 foco visível");
ok(!camada.includes(".principal"), "CSS R22 não toca a Principal");

console.log(`test-frente3-r22: ${n} asserções verdes`);
