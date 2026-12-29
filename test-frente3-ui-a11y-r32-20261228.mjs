// Frente 3 R32 — UI/a11y/i18n (loop 2026-12-28 rodada 32).
// Ganchos R31: (a) superfície HUD p/ planejar combate
// (LB p.282, executor planejarCombateLB só registra no card,
// sem criar ator/cena); (b) marcar missão em cidade distante/
// fora do país na ficha (rank efetivo D→C, LB pp.286–287,
// sem expor custo — economia fora); (c) diálogos internos de
// item.usar sem retorno de foco — helper único em janela.mjs
// aplicado nos chamadores (HUD/ficha ator/ficha item), sem
// tocar documents.mjs (Frente 1); (d) fontesAdicionais de
// camuflagem e corpo/multi no diálogo de dureza.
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
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
for (const chave of Object.keys(P))
  assert.equal(ph(P[chave]), ph(E[chave]),
    `placeholders idênticos: ${chave}`);
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const fichaItem = ler("./module/sheets/item-sheet.mjs");
const janela = ler("./module/janela.mjs");
const tplManobras = ler("./templates/hud/manobras.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const corpoDe = (src, marca) => {
  const i = src.indexOf(marca);
  assert.ok(i >= 0, `existe: ${marca}`);
  return src.slice(i, src.indexOf("\n  }", i));
};

// (a) Planejar combate: ação + botão com aria, delega ao
// executor com as opts exatas, sem ler alvo/iniciativa.
ok(/planejarCombateLB: CombatHud\.#onPlanejarCombateLB/.test(hud),
  "ação planejarCombateLB registrada");
ok(/data-action="planejarCombateLB"/.test(tplManobras)
  && /PlanejamentoAria/.test(tplManobras),
  "botão planejar combate com aria completo");
const planejar = corpoDe(hud, "static async #onPlanejarCombateLB");
ok(/actor\.planejarCombateLB\(\{/.test(planejar)
  && /ncJogadores/.test(planejar)
  && /quantidadeJogadores/.test(planejar)
  && /grupoTemArea/.test(planejar),
  "delega ao executor com nc/qtd/área");
ok(!/_alvoMarcado|game\.user\.targets|iniciativa/i.test(planejar),
  "planejar não lê alvo nem iniciativa");
ok(/_devolverFocoDialogoHud\(/.test(planejar),
  "retorno de foco no diálogo de planejamento");
ok(/fieldset/.test(planejar) && /legend/.test(planejar),
  "fieldset/legend no diálogo de planejamento");

// (b) Missão fora do país na ficha: caixa declarada, prévia
// pelo plano puro (rank efetivo/encontro/quem pode), opts ao
// executor, sem custo exposto.
const missao = corpoDe(ficha, "static async #onRecompensaMissao");
ok(/name="foraDoPais"/.test(missao)
  && /MissaoForaDoPais/.test(missao),
  "caixa fora do país/cidade distante no diálogo");
ok(/planoMissaoLB\(/.test(missao),
  "prévia pelo planoMissaoLB (sem segundo caminho)");
ok(/creditarRecompensaMissao\(r\.rank, participantes, \{ foraDoPais/.test(missao),
  "foraDoPais chega ao executor");
ok(!/custo/i.test(missao), "custo da missão não exposto (economia fora)");
ok(/devolverFocoDialogo\(/.test(missao),
  "retorno de foco no diálogo de missão");

// (c) Helper único de retorno de foco em janela.mjs e uso
// nos chamadores de item.usar (diálogos internos dele).
ok(/export function devolverFocoDialogo\(/.test(janela),
  "helper único devolverFocoDialogo em janela.mjs");
ok(/devolverFocoDialogo\(this\.element/.test(hud),
  "HUD delega ao helper único");
const usarHud = corpoDe(hud, "static async #onUsarJutsu");
ok(/await item\.usar\(/.test(usarHud)
  && usarHud.indexOf("_devolverFocoDialogoHud",
    usarHud.indexOf("await item.usar(")) > 0,
  "HUD devolve foco após item.usar (diálogos internos)");
const usarFicha = corpoDe(ficha, "static async #onUsarItem");
ok(/devolverFocoDialogo\(this\.element/.test(usarFicha),
  "ficha do ator devolve foco após item.usar");
const usarItemFicha = corpoDe(fichaItem, "static async #onUsarItem");
ok(/devolverFocoDialogo\(this\.element/.test(usarItemFicha),
  "ficha do item devolve foco após item.usar");
// Helper não rouba foco já num controle conectado.
const helper = janela.slice(janela.indexOf(
  "export function devolverFocoDialogo"));
ok(/isConnected/.test(helper.slice(0, 900))
  && /details:not\(\[open\]\)/.test(helper.slice(0, 900)),
  "helper não rouba foco e não foca em details fechado");

// (d) fontesAdicionais + corpo/multi na dureza.
const cena = corpoDe(hud, "_cenaDeclaradaHud() {");
ok(/fontesAdicionais/.test(cena),
  "cena declarada saneia fontesAdicionais");
const declarar = corpoDe(hud, "static async #onDeclararCenaLB");
ok(/fonteAdicionalTipo/.test(declarar)
  && /fonteAdicionalOrigem/.test(declarar),
  "diálogo declara segunda fonte de camuflagem");
const dureza = corpoDe(hud, "static async #onDurezaObjetoLB");
ok(/"corpo"/.test(dureza) && /DurezaAlvoCorpo/.test(dureza),
  "alvo corpo no diálogo de dureza");
ok(/multiAtaque/.test(dureza) && /fontesDureza/.test(dureza),
  "multi-ataque e fontes de dureza delegados ao executor");

// i18n: chaves novas pt≠en, usadas, sem title nos blocos.
const novas = ["PlanejamentoBotao", "PlanejamentoAria",
  "PlanejamentoTitulo", "PlanejamentoNota",
  "PlanejamentoNcJogadores", "PlanejamentoQtdJogadores",
  "PlanejamentoGrupoArea", "MissaoForaDoPais",
  "MissaoRankEfetivo", "MissaoEncontro", "MissaoQuemPodeB",
  "MissaoQuemPodeS", "CamuflagemFonteAdicional",
  "CamuflagemFonteAdicionalOrigem", "CenaResumoFonteAdicional",
  "DurezaAlvoCorpo", "DurezaFontesCorpoNota", "DurezaFonte1",
  "DurezaFonte2", "DurezaMultiAtaque"];
const fontes = hud + ficha + tplManobras;
for (const chave of novas) {
  const cheia = `SHINOBI.Loc.${chave}`;
  ok(P[cheia] && E[cheia] && P[cheia] !== E[cheia],
    `chave nova pt≠en: ${chave}`);
  ok(fontes.includes(chave), `chave usada: ${chave}`);
}
ok(!/title=/.test(planejar) && !/title=/.test(missao),
  "sem dica só em title nos diálogos novos");

// CSS rodada 32: alvo/escala/foco/forced-colors/motion.
ok(/rodada 32/.test(css) && /forced-colors/.test(
  css.slice(css.indexOf("rodada 32"))),
  "camada CSS rodada 32 com forced-colors");
ok(/prefers-reduced-motion/.test(css.slice(css.indexOf("rodada 32"))),
  "camada CSS rodada 32 com reduced-motion");

console.log(`frente3-r32: ${n} asserções verdes; `
  + `i18n ${Object.keys(P).length}/${Object.keys(E).length}`);
