// Frente 3 R31 — UI/a11y/i18n (loop 2026-12-28 rodada 31).
// Ganchos R30: (a) superfície HUD p/ declarar camuflagem da
// cena (LB p.273), objeto alvo/dureza (LB pp.274–275) e
// assustado-sem-afastar (LB p.276) — opts exatas do executor
// (documents, só leitura); sem declaração = comportamento
// atual. (b) Ficha NPC: Parceiro/Vit declarada ao planoCapanga,
// faixa de dano/precisões do capanga, seletor de estilo PdM
// simplificado limitado a ESTILOS_PDM_LB (LB pp.279–287;
// estilo forjado não cunha). (c) Auditoria vizinha nas
// superfícies novas: title, PT em en, cor só, alvo, escala,
// forced-colors/reduced-motion.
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
const tplManobras = ler("./templates/hud/manobras.hbs");
const tplHeader = ler("./templates/actor/header.hbs");
const tplPrincipal = ler("./templates/actor/principal.hbs");
const css = ler("./styles/sistema.css");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const corpoDe = (src, marca) => {
  const i = src.indexOf(marca);
  assert.ok(i >= 0, `existe: ${marca}`);
  return src.slice(i, src.indexOf("\n  }", i));
};

// (a) Cena declarada: ações, grupo nas Manobras, estado em
// texto, sem alvo/iniciativa/contagem no bloco novo.
for (const acao of ["declararCenaLB", "durezaObjetoLB",
  "limparCenaLB"])
  ok(new RegExp(`${acao}: CombatHud\\.#on`).test(hud),
    `ação ${acao} registrada`);
ok(/data-action="declararCenaLB"/.test(tplManobras)
  && /CenaDeclaradaAria/.test(tplManobras),
  "botão declarar cena com aria completo");
ok(/data-action="durezaObjetoLB"/.test(tplManobras)
  && /DurezaObjetoAria/.test(tplManobras),
  "botão dureza com aria completo");
ok(/cenaDeclaradaHud/.test(hud) && /cenaDeclaradaHud/.test(tplManobras),
  "contexto/estado da cena declarada nas Manobras");
const blocoCenaTpl = tplManobras.slice(
  tplManobras.indexOf("GrupoCenaDeclarada"));
ok(!/iniciativa|data-alvo|alvoMarcado/i.test(blocoCenaTpl),
  "sem alvo/iniciativa exibidos no bloco da cena");
ok(!/title=/.test(blocoCenaTpl),
  "dica do bloco novo não mora só em title");

// Declaração guardada na sessão, carimbada p/ o ator; helper
// devolve só opts que o executor consome, saneadas.
const helper = corpoDe(hud, "  _cenaDeclaradaHud() {");
for (const opt of ["camuflagemLB", "objetoAlvo",
  "assustadoSemAfastar", "defensorAssustadoSemAfastar"])
  ok(helper.includes(opt), `helper passa opts.${opt}`);
ok(/actorChave/.test(helper) && /_chaveAtorHud/.test(helper),
  "declaração carimbada p/ o ator (troca não herda)");
ok(/"parcial", "total"/.test(helper)
  && /"ambiente", "escuridao", "individual"/.test(helper),
  "tipo/origem da camuflagem saneados (forjado não cunha)");
ok(/localizouAproximado/.test(helper)
  && /avisadoPorSensor/.test(helper) && /sensor/.test(helper)
  && /ataqueEmArea/.test(helper)
  && /percentualAreaCamuflagem/.test(helper)
  && /defensorNaoVeAtacante/.test(helper),
  "localização/Sensor/área/desprevenido declarados");
ok(/estadoObjeto/.test(helper) && /exemploId/.test(helper)
  && /dureza/.test(helper),
  "objeto alvo: estado/exemplo da tabela/dureza do mestre");
ok(/DUREZA_OBJETOS_EXEMPLOS_LB/.test(hud),
  "exemplos de dureza vêm do catálogo (número não copiado)");

// Fiação: CC/CD fluxo+direto, investida, manobra especial e
// testes de atributo/perícia recebem a declaração; sem ela,
// spread de undefined = opts como antes.
const fiacoes = hud.match(/\.\.\.this\._cenaDeclaradaHud\(\)/g) ?? [];
ok(fiacoes.length >= 6,
  `declaração viaja nos ataques/manobras (${fiacoes.length} sítios)`);
ok(/rollAtributo\(id, \{ assustadoSemAfastar/.test(hud)
  && /rollPericia\(id, \{[^}]*assustadoSemAfastar/.test(hud),
  "assustado-sem-afastar nos testes de atributo/perícia");

// Diálogos: fieldset/legend + nota, foco devolvido, delega.
const declarar = corpoDe(hud, "#onDeclararCenaLB(");
ok(declarar.includes("<fieldset") && declarar.includes("<legend")
  && declarar.includes("aria-describedby"),
  "diálogo da cena agrupado fieldset/legend + nota associada");
ok(declarar.includes("_devolverFocoDialogoHud"),
  "declarar cena devolve foco ao gatilho");
ok(/CenaDeclaradaNota/.test(declarar),
  "nota honesta (sem declarar = atual; cego entra sozinho)");
const dureza = corpoDe(hud, "#onDurezaObjetoLB(");
ok(dureza.includes("resolverDurezaObjetoLB"),
  "diálogo de dureza delega ao executor");
ok(dureza.includes("_devolverFocoDialogoHud")
  && dureza.includes("<fieldset"),
  "dureza agrupada e devolve foco");
for (const campo of ["alvo", "estadoObjeto", "exemploId",
  "dureza", "danoBase", "danoFixo", "absorcao", "grauDano",
  "nomeObjeto"])
  ok(dureza.includes(campo), `dureza declara ${campo}`);

// (b) Ficha NPC: estilo vira seletor do catálogo (legado
// fora da lista preservado como opção atual, sem cunhar).
ok(/ESTILOS_PDM_LB/.test(ficha) && /pdmEstilos/.test(ficha),
  "contexto monta estilos do catálogo ESTILOS_PDM_LB");
ok(/<select name="system\.pdm\.estilo"/.test(tplHeader),
  "estilo PdM é seletor, não texto livre");
ok(!/<input name="system\.pdm\.estilo"/.test(tplHeader),
  "texto livre de estilo removido");
ok(/pdmEstiloForaLista/.test(ficha)
  && /pdmEstiloForaLista/.test(tplHeader),
  "estilo legado/forjado preservado como opção atual");
ok(/aria-label="\{\{localize "SHINOBI\.Loc\.EstiloPdM"\}\}"/.test(tplHeader),
  "seletor de estilo com nome acessível completo");

// Capanga Parceiro/Vit/falha: flags declaradas (schema pdm
// não tem os campos; data/ é de outra frente), só no Editar,
// passadas ao plano puro; faixa/precisões exibidas.
ok(/planoCapanga/.test(ficha) && /pdmCapanga/.test(ficha),
  "ficha passa Parceiro/Vit ao planoCapanga");
for (const campo of ["parceiro", "vitalidadeDeclarada",
  "falhaExplicita"])
  ok(ficha.includes(campo), `plano recebe ${campo}`);
// R35: declaração migrou p/ schema system.pdm.*
// (tri-estado); flags legadas seguem lidas pelo executor.
ok(/system\.pdm\.parceiro/.test(tplHeader)
  && /system\.pdm\.vitalidadeDeclarada/.test(tplHeader)
  && /system\.pdm\.falhaExplicita/.test(tplHeader),
  "declaração do capanga no schema system.pdm no cabeçalho");
ok(/pdmCapanga/.test(ficha.slice(ficha.indexOf("modoJogarSubmit"))),
  "declaração do capanga só grava no Editar (guard Jogar)");
ok(/danoFaixa/.test(tplPrincipal)
  && /precisaoAtaqueSugerida/.test(tplPrincipal)
  && /precisaoDefesaSugerida/.test(tplPrincipal),
  "faixa de dano e precisões separadas exibidas");
ok(/CapangaParceiroNota/.test(tplPrincipal),
  "nota honesta: executor ainda não distingue Parceiro");
ok(/atributosEstilo/.test(tplPrincipal),
  "atributos do estilo simplificado exibidos (catálogo)");

// (c) CSS rodada 31 + i18n das chaves novas.
const i31 = css.lastIndexOf("Frente 3 rodada 31");
ok(i31 >= 0, "camada CSS da rodada 31 existe");
const css31 = css.slice(i31);
for (const marca of ["cena-declarada-hud", "cena-grupo",
  "cena-opcao", "pdm-capanga-ficha", "min-height:32px",
  "--sns-escala-fonte", "forced-colors", "CanvasText",
  "prefers-reduced-motion", ":focus-visible",
  "tabular-nums"])
  ok(css31.includes(marca), `CSS rodada 31: ${marca}`);
ok(!/font-size:\s*\d+px/.test(css31.replace(
  /calc\(\d+(\.\d+)?px \* var\(--sns-escala-fonte/g, "")),
  "fonte nova só na escala 112/125%");
const novas = Object.keys(P).filter((k) =>
  /^SHINOBI\.Loc\.(Cena|Camuflagem|Objeto|Dureza|Assustado|Capanga|Estilo|GrupoCena)/.test(k));
ok(novas.length >= 30, `chaves novas da rodada (${novas.length})`);
const fontes = hud + ficha + tplManobras + tplHeader + tplPrincipal;
for (const chave of novas) {
  const curta = chave.split(".").pop();
  ok(fontes.includes(curta), `chave usada (sem morta): ${chave}`);
  ok(P[chave] !== E[chave], `pt≠en (sem PT vazando): ${chave}`);
}

// Invariantes vizinhos.
ok(/montariaLB: CombatHud\.#onMontariaLB/.test(hud),
  "montaria R30 intacta");
ok(!/nuvem/i.test(blocoCenaTpl), "sem nuvens no bloco novo");

console.log(`frente3 R31: ${n} asserções verdes; `
  + `i18n ${Object.keys(P).length}/${Object.keys(E).length}; `
  + `chaves novas ${novas.length}`);
