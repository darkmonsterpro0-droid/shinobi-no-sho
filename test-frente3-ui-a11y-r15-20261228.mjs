// Frente 3 R15 — UI/a11y/i18n (loop 2026-12-28 rodada 15).
// Reproduz os ganchos da R14:
// (1) caixa "queimar calorias" (Corpulência, LB p.151) sumia sem
//     jutsus na vista ({{#if jutsus.length}} no template), embora
//     tile/Baika/manobra também paguem com o toggle (R14 F1).
// (2) chip de alcance não mostrava o custo do Progressivo do
//     Byakugan (metade do Rastrear p/ cima, LB p.159) antes do
//     clique e exibia o id cru ("padrao") em pt/en; Kagura/Apagar
//     Presença sem custo declarado: não consta, não inventar.
// (3) selos/subtítulo/slots de fichaAptidaoComum/fichaPoderComum/
//     fichaPoderRestrito (config.mjs) em PT fixo na ficha do item;
//     .poder-selo fora da escala 112/125% e do forced-colors Atlas.
// (4) vizinho: grupo de slots do hijutsu comparava estado já
//     localizado com PT ("escolha pendente") — em en caía em
//     "dentro"; título de grupo de slots 0.9rem fixo.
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
const ator = ler("./module/sheets/actor-sheet.mjs");
const item = ler("./module/sheets/item-sheet.mjs");
const css = ler("./styles/sistema.css");
const poderes = ler("./templates/hud/poderes.hbs");
const aptHud = ler("./templates/hud/aptidoes.hbs");
const aptFicha = ler("./templates/actor/aptidoes.hbs");

// (1) Caixa renderiza só com Corpulência, sem exigir jutsus.
assert.ok(poderes.includes(
  '{{#if temCorpulencia}}<div class="item hud-controles"><label><input type="checkbox" data-queimar-calorias'),
  "caixa queimar calorias sem guarda de jutsus");
assert.ok(!poderes.includes("{{#if jutsus.length}}<div class=\"item hud-controles\"><label><input type=\"checkbox\" data-queimar-calorias"),
  "sem {{#if jutsus.length}} escondendo a caixa");

// (2) Chip: helper de apresentação monta atual → próximo + custo
// declarado do próximo (custoChakra/custoSenjutsu do alcanceModos);
// sem custo declarado (Kagura/Apagar) nenhum número aparece.
const { textoChipAlcanceSentido, localizarSeloFichaItem,
  localizarSubtituloFichaItem, localizarSlotFichaItem } = await import(
  "./module/rotulo-custo-acao-hud.mjs");
assert.equal(typeof textoChipAlcanceSentido, "function",
  "helper textoChipAlcanceSentido existe");
const locEn = (chave, reserva) => E[chave] ?? reserva;
const locPt = (chave, reserva) => P[chave] ?? reserva;
const byakugan = { alcanceModo: "estendido", alcanceModos: [
  { id: "estendido", rotulo: "Estendido" },
  { id: "progressivo", rotulo: "Progressivo", custoChakra: 5 }] };
assert.equal(textoChipAlcanceSentido(byakugan, locPt),
  "Alcance: Estendido → Progressivo · 5 chakra",
  "chip pt mostra custo do Progressivo antes do clique");
assert.equal(textoChipAlcanceSentido(byakugan, locEn),
  "Range: Extended → Progressive · 5 chakra",
  "chip en localizado com custo");
assert.equal(textoChipAlcanceSentido(
  { ...byakugan, alcanceModo: "padrao" }, locPt),
  "Alcance: Padrão → Estendido", "sem id cru padrao, sem custo no Estendido");
assert.equal(textoChipAlcanceSentido(
  { ...byakugan, alcanceModo: "progressivo" }, locPt),
  "Alcance: Progressivo → Padrão", "sair do Progressivo é grátis (sem custo)");
const kagura = { alcanceModo: "estendido", alcanceModos: [
  { id: "estendido", rotulo: "Estendido" },
  { id: "progressivo", rotulo: "Progressivo" }] };
assert.equal(textoChipAlcanceSentido(kagura, locPt),
  "Alcance: Estendido → Progressivo",
  "Kagura sem custo declarado: nenhum custo inventado");
assert.equal(textoChipAlcanceSentido(
  { alcanceModo: "padrao", alcanceModos: [
    { id: "maximizado", rotulo: "Maximizado", custoSenjutsu: 2 }] }, locPt),
  "Alcance: Padrão → Maximizado · 2 Chakra Senjutsu",
  "custo declarado do Maximizado também aparece antes do clique");
for (const fonte of [hud, ator])
  assert.ok(fonte.includes("alcanceChipTexto: textoChipAlcanceSentido(s,"),
    "HUD e ficha do ator montam o chip pelo helper");
for (const tpl of [aptHud, aptFicha]) {
  assert.ok(tpl.includes("{{s.alcanceChipTexto}}"),
    "template usa alcanceChipTexto");
  assert.ok(!tpl.includes("{{s.alcanceModo}}"),
    "template sem id cru alcanceModo");
}

// (3) Selos/subtítulo/slots localizados na superfície da ficha do
// item (config/catálogo intactos), chaves novas pt+en, PT idêntico,
// placeholders idênticos, zero morta.
const novas = {
  FichaSeloNivelDe: ["Nível {n} de {max}", "Level {n} of {max}"],
  FichaSeloNivel: ["Nível {n}", "Level {n}"],
  FichaCategoriaGeral: ["Geral", "General"],
  FichaCategoriaTecnica: ["Técnica", "Technique"],
  FichaCategoriaManobra: ["Manobra", "Maneuver"],
  FichaCategoriaCombate: ["Combate", "Combat"],
  FichaCategoriaShinobi: ["Shinobi", "Shinobi"],
  FichaSeloModoShinobi: ["Modo Shinobi", "Shinobi Mode"],
  FichaSeloChakraTurno: ["1 chakra/turno", "1 chakra/turn"],
  FichaSeloPerguntaInicioTurno: ["Pergunta no início do turno",
    "Asks at the start of the turn"],
  FichaSeloModoDefesa: ["Modo de defesa", "Defense mode"],
  FichaSeloModoAtaque: ["Modo de ataque", "Attack mode"],
  FichaSeloAtaqueDefesa: ["1 de ataque + 1 de defesa",
    "+1 attack and +1 defense"],
  FichaSeloUsoDireto: ["Uso direto", "Direct use"],
  FichaSeloAcao: ["Ação", "Action"],
  FichaSeloDefesa: ["Defesa", "Defense"],
  FichaSeloControle: ["Controle", "Control"],
  FichaSeloModo: ["Modo", "Mode"],
  FichaSeloUso: ["Uso", "Use"],
  FichaSeloPassiva: ["Passiva", "Passive"],
  FichaSeloGenerica: ["Genérica: pode repetir p/ outra escolha",
    "Generic: can be taken again for another choice"],
  FichaSubtituloAptidaoShinobiModo: ["Aptidão Shinobi · Modo Shinobi",
    "Shinobi Feat · Shinobi Mode"],
  FichaSubtituloAptidaoTecnica: ["Aptidão de Técnica", "Technique Feat"],
  FichaSubtituloAptidaoManobra: ["Aptidão de Manobra", "Maneuver Feat"],
  FichaSubtituloAptidaoCategoria: ["Aptidão {categoria}",
    "{categoria} Feat"],
  FichaPoderComum: ["Poder comum", "Common power"],
  FichaSubtituloPoderComumTipo: ["Poder comum · {tipo}",
    "Common power · {tipo}"],
  FichaSeloEfeitosEscolhidos: ["Efeitos escolhidos", "Chosen effects"],
  FichaSlotsTecnicasGanhas: ["Técnicas ganhas", "Gained techniques"],
  FichaSlotsEscolhaNivel: ["Escolha de cada nível", "Choice at each level"],
  FichaSlotsEfeitosPoder: ["Efeitos do poder", "Power effects"],
  FichaSlotEscolhaPendente: ["escolha pendente", "choice pending"],
  FichaSlotEfeitoDesconhecido: ["efeito desconhecido", "unknown effect"],
  FichaSlotEstadoPendente: ["pendente", "pending"],
  FichaSlotEstadoEvolucao: ["evolução {n}", "evolution {n}"],
  FichaSlotEstadoAprendido: ["aprendido", "learned"],
  FichaSubtituloRestritoCla: ["{tipo} · Clã {nome}",
    "{tipo} · Clan {nome}"],
  AlcancePadrao: ["Padrão", "Standard"],
  AlcanceEstendido: ["Estendido", "Extended"],
  AlcanceProgressivo: ["Progressivo", "Progressive"],
  AlcanceMaximizado: ["Maximizado", "Maximized"]
};
const fontes = [hud, ator, item,
  ler("./module/rotulo-custo-acao-hud.mjs")].join("\n");
for (const [nome, [pt, en]] of Object.entries(novas)) {
  const chave = `SHINOBI.Loc.${nome}`;
  assert.equal(P[chave], pt, `PT idêntico: ${chave}`);
  assert.equal(E[chave], en, `EN: ${chave}`);
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(pt), ph(en), `placeholders: ${chave}`);
  assert.ok(fontes.includes(chave), `chave fiada (zero morta): ${chave}`);
}
// Superfície aplica nos três blocos (selos + subtítulo + slots).
for (const trecho of [
  "ficha.selos = comum.selos.map(localizarSeloFicha)",
  "subtitulo = localizarSubtituloFicha(comum.subtitulo)",
  "ficha.selos = comumPoder.selos.map(localizarSeloFicha)",
  "ficha.slots = comumPoder.slots.map(localizarSlotFicha)",
  "ficha.slotsRotulo = localizarSlotsRotuloFicha(comumPoder.slotsRotulo)",
  "subtitulo = localizarSubtituloFicha(comumPoder.subtitulo)",
  "ficha.selos = restrito.selos.map(localizarSeloFicha)",
  "ficha.slotsRotulo = localizarSlotsRotuloFicha(restrito.slotsRotulo)",
  "restrito.subtitulo)"])
  assert.ok(item.includes(trecho), `item localiza: ${trecho}`);

assert.equal(localizarSeloFichaItem({ rotulo: "Padrão" }, locEn).rotulo,
  "Standard", "selo de acao do catálogo localiza (helper R13)");
assert.equal(localizarSeloFichaItem({ rotulo: "Nível 2 de 3" }, locPt).rotulo,
  "Nível 2 de 3", "selo PT idêntico");
assert.equal(localizarSubtituloFichaItem("Poder comum · Ninjutsu", locEn),
  "Common power · Ninjutsu", "subtítulo poder en, tipo conteúdo intacto");
assert.deepEqual(localizarSlotFichaItem(
  { nome: "escolha pendente", estado: "evolução 2" }, locEn),
  { nome: "choice pending", estado: "evolution 2" }, "slot en");

// (4) Vizinhos: grupo do hijutsu por id de estado (não PT
// localizado); .poder-selo e título de grupo escalam e entram no
// forced-colors da camada R15.
assert.ok(!item.includes('estado === "escolha pendente"'),
  "grupo sem comparação com PT localizado");
assert.ok(item.includes('estadoId === "escolha-pendente"'),
  "grupo por estadoId estável");
const camada = css.slice(css.indexOf("Frente 3 R15"));
assert.ok(camada.length > 0, "camada CSS R15 existe");
assert.match(camada, /\.poder-selo\)\{font-size:calc\(10px \* var\(--sns-escala-fonte,1\)\)\}/,
  "poder-selo escala 112/125% como arma/aptidao-selo");
assert.match(camada, /\.poder-grupo-titulo\{font-size:calc\(0\.9rem \* var\(--sns-escala-fonte,1\)\)\}/,
  "título de grupo de slots escala");
assert.match(camada, /@media \(forced-colors:active\)\{[^}]*\.poder-selo/,
  "poder-selo em forced-colors Canvas/CanvasText");

console.log("frente3-r15 ok (calorias sem jutsus; chip Progressivo com custo; selos/subtítulo/slots localizados; poder-selo escala)");
