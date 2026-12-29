// Frente 3 R7 — UI/a11y/i18n (loop 2026-12-28 rodada 7).
// Reproduz: (1) as 71 chaves Loc da R6 sem fiação em sheets/HUD
// (economia/recompensa/picker na ficha; descanso/boneco/fallback/
// pílulas/Queda/Medicina/Simular no HUD) — en vazava PT fixo;
// (2) PT hardcoded vizinho no mesmo escopo: "Dificuldade" e "Nv"
// do picker/simular, anúncio de carta/recursos do HUD, "comp."/
// "PdM"/"— escolher —"/"Des" nos templates e content:"Ficha de
// Shinobi" 9,28px no CSS (fora do i18n); (3) texto pequeno:
// custo das básicas de Modos 10px fixo (0-8-1 vencia a camada R1),
// título de grupo de Equipamentos 10px, abas da ficha sem escala;
// (4) Escape minimiza, mas a aba focada minimizada (não-1ª) ficava
// tabindex=-1 (roving perdia a entrada) e sem aria-keyshortcuts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const pt = JSON.parse(ler("./lang/pt-BR.json"));
const en = JSON.parse(ler("./lang/en.json"));
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(pt), E = plano(en);
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
for (const k of Object.keys(P).filter((x) => x.startsWith("SHINOBI.Loc."))) {
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `placeholders ${k}`);
}
const ficha = ler("./module/sheets/actor-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const escopo = ficha + hud;
// 1: as 71 chaves da R6 fiadas em sheets/HUD
const chaves71 = `Participantes Creditar Adicionar Todos Catalogo NaFicha
ServicoParenteses DaVilaFragmento ItemRotulo EconomiaQtd EconomiaTotalRyos
SemPrecoEconomia EconomiaCustoTotal EconomiaRecebeTotal EconomiaEncontrados
NenhumItemEncontrado SemEquipamentoVender EscolhaAoMenosParticipante
RyosPorShinobiUm RyosPorShinobiVarios PickerTitulo PickerSoNc
PickerItensLegenda PickerNenhumVisivel PickerVisiveisUm PickerVisiveisVarios
PickerSelecioneUm PickerPackFalha PickerSemPack PickerSelecioneVisivel
PickerEntradaNaoEncontrada PickerCategoriaAptidao PickerCategoriaPoder
PickerCategoriaEquipamento HorasDescanso DescansoNota DanoBonecoTitulo
DanoBonecoLabel DanoBonecoNota QuantidadeChakraTitulo TamanhoAlvoTitulo
CustoTecnicaDefendidaTitulo PilulasNota QuedaAltura QuedaAmortecer
QuedaAcrobacia QuedaAtletismoSalto QuedaSemTeste QuedaMortal QuedaNota
MedicinaUso MedicinaPrimeirosSocorros MedicinaCuidadosProlongados
MedicinaTratarDoenca MedicinaTratarVeneno MedicinaCirurgia Paciente
MedicinaSiMesmo MedicinaAlvoMirado MedicinaDifLabel MedicinaSalaCirurgica
MedicinaNota MedicinaMirePaciente SimularPericia SimularModo
SimularMeioDado SimularUmDado SimularDoisDados SobPressao
SimularFalharPenalidade SimularNota`.split(/\s+/);
assert.equal(chaves71.length, 71, "71 chaves R6");
for (const k of chaves71) {
  assert.ok(P[`SHINOBI.Loc.${k}`], `pt ${k}`);
  assert.ok(escopo.includes(`SHINOBI.Loc.${k}`), `fiação ${k} em sheets/HUD`);
}
// PT fixo dos diálogos fiados não sobra (comentário/valor interno fora)
for (const padrao of [
  /<legend>Participantes<\/legend>/, /ok: \{ label: "Creditar" \}/,
  /ok: \{ label: "Adicionar" \}/, /label="Catálogo"/, /label="Na ficha"/,
  /" \(serviço\)"/, /", da vila"/, /<label>Item <select/,
  /Total de Ryos: \$\{/, /"Sem preço definido/,
  /item\(ns\) encontrado\(s\)/, /"Nenhum item encontrado\."/,
  /"Sem equipamento na ficha para vender\."/,
  /"Escolha ao menos um participante\."/, /Ryos por shinobi \(/,
  /title: "Compêndio filtrado — adicionar à ficha"/,
  /Só até o limite do NC/, />Itens do compêndio</,
  /"Nenhum item visível com esses filtros/,
  /"item visível" : "itens visíveis"/, /" Selecione um item para adicionar\."/,
  /warn\("Compêndio filtrado:/, /<label>Horas de descanso/,
  /8 h = descanso completo/, /title \|\| "Dano ao boneco"/,
  /<label>Dano causado ao boneco/, /Vai integral à vítima/,
  /title \|\| "Quantidade de chakra"/, /title \|\| "Tamanho do alvo"/,
  /title \|\| "Custo da técnica defendida"/, /Ação parcial; cada uma recupera/,
  /<label>Altura da queda/, /Amortecer Queda \(ação livre\)/,
  />Acrobacia<\/option>/, /Atletismo \(queda de salto\)/, />Sem teste</,
  /Queda mortal \(precipício/, /1 de dano fixo por metro/,
  /<label>Uso <select/, /Primeiros socorros \(Dif 16/,
  /Cuidados prolongados \(Dif 12/, /Tratar doença \(Dif/,
  /Tratar veneno \(Dif/, /Cirurgia \(Dif do mestre\)/,
  /<label>Paciente <select/, /Si mesmo \(−4\)/, /Alvo mirado \(T\)/,
  /Dif \(doença\/veneno\/cirurgia\)/, /Sala de equipamentos cirúrgicos/,
  /Sem kit de medicamentos/, /warn\("Medicina: mire/,
  /<label>Perícia <select/, /<label>Modo <select/,
  /Meio-dado = 4/, /Simular 1 dado = 8/, /Simular 2 dados = 16/,
  /> Sob pressão</, /Falhar tem penalidade/, /Não simula em combate/,
  /<label>Dificuldade <input/, /· Nv \$\{/
]) assert.doesNotMatch(escopo, padrao, String(padrao));
// categoria do picker: valor interno PT estável, rótulo localizado
assert.match(ficha, /categoriaPicker/);
assert.match(ficha, /rotuloCategoriaPicker|PickerCategoria/);
// 2: chaves novas do resíduo vizinho, PT exato, en traduzido
const novas = {
  FichaDeShinobi: "Ficha de Shinobi", CompAbrev: "comp.",
  PdM: "PdM", DesAbrev: "Des",
  CartaAbertaAnuncio: "Carta {nome} aberta",
  CartaMinimizadaAnuncio: "Carta {nome} minimizada",
  RecursosAnuncio: "Vitalidade {vit} de {vitMax}, Chakra {chakra} de {chakraMax}"
};
for (const [k, v] of Object.entries(novas)) {
  assert.equal(P[`SHINOBI.Loc.${k}`], v, `pt ${k}`);
  assert.ok(E[`SHINOBI.Loc.${k}`] && E[`SHINOBI.Loc.${k}`] !== v, `en ${k}`);
}
assert.ok(hud.includes("SHINOBI.Loc.CartaAbertaAnuncio"), "anúncio aberta");
assert.ok(hud.includes("SHINOBI.Loc.CartaMinimizadaAnuncio"), "anúncio minimizada");
assert.ok(hud.includes("SHINOBI.Loc.RecursosAnuncio"), "anúncio recursos");
assert.doesNotMatch(hud, /`Carta \$\{nomeCartaHud\(carta\)\} (aberta|minimizada)`/);
assert.doesNotMatch(hud, /`Vitalidade \$\{/);
// templates: resíduo PT fora de localize
const equip = ler("./templates/actor/equipamentos.hbs");
assert.doesNotMatch(equip, /\}\} comp\.</);
assert.ok(equip.includes('localize "SHINOBI.Loc.CompAbrev"'), "comp. localizado");
const header = ler("./templates/actor/header.hbs");
const principal = ler("./templates/actor/principal.hbs");
assert.doesNotMatch(header, />PdM\s*\n/);
assert.doesNotMatch(principal, /<strong>PdM /);
assert.ok(header.includes('localize "SHINOBI.Loc.PdM"'), "PdM header");
assert.ok(principal.includes('localize "SHINOBI.Loc.PdM"'), "PdM principal");
assert.ok(header.includes('localize "SHINOBI.Loc.FichaDeShinobi"'), "subtítulo localizado");
const hijutsu = ler("./templates/item/hijutsu.hbs");
assert.doesNotMatch(hijutsu, /— escolher —/);
assert.ok(hijutsu.includes('localize "SHINOBI.Loc.EscolherOpcao"'), "escolher localizado");
const armaFogo = ler("./templates/item/arma-fogo.hbs");
assert.doesNotMatch(armaFogo, /· Des \{\{/);
assert.ok(armaFogo.includes('localize "SHINOBI.Loc.DesAbrev"'), "Des localizado");
// 3+4: CSS camada R7 + foco roving/atalho do Escape
const css = ler("./styles/sistema.css");
// regra antiga segue no arquivo; camada R7 (html+, por último) vence
assert.equal((css.match(/content: "Ficha de Shinobi"/g) ?? []).length, 1);
const ini = css.indexOf("Frente 3 R7");
assert.ok(ini >= 0, "camada R7 existe");
const r7 = css.slice(ini);
assert.match(r7, /hud-basicas>button \.hud-custo\{[^}]*font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)/);
assert.match(r7, /hud-equip-grupo\{[^}]*font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)/);
assert.match(r7, /sheet-titulo-sub\{[^}]*font-size:calc\(10px \* var\(--sns-escala-fonte,1\)\)/);
assert.match(r7, /sheet-titulo-nome::after\{content:none\}/);
assert.match(r7, /sheet-tabs button\{[^}]*--sns-escala-fonte/);
assert.match(r7, /@media \(forced-colors:active\)/);
assert.match(r7, /prefers-reduced-motion:reduce/);
assert.match(hud, /aria-keyshortcuts/);
assert.match(hud, /tabIndex = x === alvoAbaHud \? 0 : -1|tabIndex = .*cartaAba === cartaId \? 0 : -1/);
console.log("frente3-r7 ok");
