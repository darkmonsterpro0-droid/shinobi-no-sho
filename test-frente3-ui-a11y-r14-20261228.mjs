// Frente 3 R14 — UI/a11y/i18n (loop 2026-12-28 rodada 14).
// Reproduz os ganchos da R13:
// (1) acao do catálogo crua na superfície ({{e.acao}}/{{jutsu.acao}}/
//     {{s.acao}}/{{t.acao}}/{{ferramenta.acao}}/{{u.acao}}/
//     {{apt.acao}}/{{a.acao}} + prévia + ficha do item) vazava
//     "Padrão/Movimento/…" em en no texto, aria-label, title e
//     data-custo-acao — o helper da R13 só cobria selo/prévia-base.
// (2) bloco ficha.* da ficha do item: contexto montava subtítulo,
//     selos, referência, opções de enum, estados e textos de
//     escolha/uso em PT fixo (item-sheet.mjs), vazando em en.
// (3) vizinho a11y: selos/custos onde a acao aparece (.item-custo
//     12px da ficha, .hud-custo das cartas 10px, subtítulo/selos
//     do item, header-subtitulo, hud-subtitulo da Personagem)
//     tinham fonte fixa e não acompanhavam 112/125%.
// Correção na superfície (contexto/template/CSS): catálogo,
// documents/executores e valores gravados intactos; composto de
// conteúdo ("Padrão (concentração)", "Ver texto") passa intacto.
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
const ator = ler("./module/sheets/actor-sheet.mjs");
const item = ler("./module/sheets/item-sheet.mjs");

// (1a) HUD: todo contexto de exibição localiza a acao com o helper.
for (const trecho of [
  "acao: localizarCustoAcaoHud(e.acao, locHud)",
  "acao: localizarCustoAcaoHud(s.acao, locHud)",
  "acao: localizarCustoAcaoHud(sc.acao ?? \"\", locHud)",
  "acao: localizarCustoAcaoHud(x.acao, locHud)",
  "acao: rotuloCustoAcaoHud(\"padrao\", locHud), snsId: \"\"",
  "acao: localizarCustoAcaoHud(i.system?.acao || efeitoComum?.acao || \"\", locHud)",
  "acao: localizarCustoAcaoHud(detalhe.acao ?? \"\", locHud)",
  "acao: localizarCustoAcaoHud(typeof actor.acaoEfetivaFerramenta",
  "acao: localizarCustoAcaoHud(t.acao, locHud)",
  "acao: localizarCustoAcaoHud(e.acao ?? \"\", locHud)",
  "acao: localizarCustoAcaoHud(s.acao ?? \"\", locHud)"
]) assert.ok(hud.includes(trecho), `HUD localiza: ${trecho}`);
for (const cru of ["acao: e.acao,", "acao: s.acao })", "acao: x.acao })",
  "acao: \"Padrão\", snsId", "acao: detalhe.acao ?? \"\", efeito:",
  "maoEsquerda = maosHud.esquerda?.name ?? \"Livre\"",
  "custoTexto: t.custoChakra === null ? \"mesa\""])
  assert.ok(!hud.includes(cru), `HUD sem cru: ${cru}`);
// Prévia: acao do catálogo/modo/ferramenta localizada (base já era).
const previa = hud.slice(hud.indexOf("\n  _previaDoBotaoHud(botao) {"),
  hud.indexOf("\n  _itemDoBotao(botao) {"));
for (const trecho of ["acao: localizarCustoAcaoHud(p.execucao.acao, locHud)",
  "acao: localizarCustoAcaoHud(basico.acao, locHud)",
  "acao: localizarCustoAcaoHud(efeito.acao, locHud)",
  "acao: localizarCustoAcaoHud(modo.ativacao ?? \"\", locHud)"])
  assert.ok(previa.includes(trecho), `prévia localiza: ${trecho}`);

// (1b) Ficha do ator: montar/entrada/sentidos/samurai/mão/custo.
assert.match(ator, /from "\.\.\/rotulo-custo-acao-hud\.mjs"/,
  "ficha do ator importa helper");
for (const trecho of [
  "acao: localizarCustoAcaoHud(e.acao, locFicha)",
  "efeito: { ...e, acao: localizarCustoAcaoHud(e.acao, locFicha)",
  "acao: localizarCustoAcaoHud(s.acao ?? \"\", locFicha)",
  "acao: localizarCustoAcaoHud(a.acao ?? \"\", locFicha)",
  "maoEsquerda = maosFicha.esquerda?.name ?? locFicha("])
  assert.ok(ator.includes(trecho), `ator localiza: ${trecho}`);
assert.ok(!ator.includes('custoTexto: pv ? (pv.chakra === null ? "Chakra variável"'),
  "ator sem Chakra variável/Nv crus no custoTexto");

// (1c) Ficha do item: execucaoTexto é a fonte única da linha de
// execução; ferramenta/hijutsu/poder/efeito-restrito localizam.
assert.match(item, /from "\.\.\/rotulo-custo-acao-hud\.mjs"/,
  "ficha do item importa helper");
assert.ok(item.includes(
  "localizarCustoAcaoHud(texto(acao), locOu)"),
  "execucaoTexto localiza a acao");
assert.ok(item.includes("ficha.catalogoAcao = localizarCustoAcaoHud(det?.acao ?? \"\", locOu)"),
  "ferramenta expõe catalogoAcao localizada (catálogo intacto)");
const ferramenta = ler("./templates/item/ferramenta.hbs");
assert.ok(!ferramenta.includes("ficha.catalogo.acao"),
  "template ferramenta sem catalogo.acao crua");
assert.ok(ferramenta.includes("ficha.catalogoAcao"),
  "template ferramenta usa catalogoAcao");
for (const cru of ["acao: e.acao ?? \"ver texto\"",
  "acao: efeito?.acao ?? \"ver texto\"",
  "detalhe: juntar([texto(e.acao),"])
  assert.ok(!item.includes(cru), `item sem cru: ${cru}`);

// (2) Bloco ficha.*: chaves novas pt!=en, placeholders idênticos,
// todas fiadas em item-sheet/ator/HUD (zero morta nesta rodada).
const novas = {
  FichaFonte: ["Fonte", "Source"],
  FichaNota: ["Nota", "Note"],
  FichaRequisitos: ["Requisitos", "Requirements"],
  FichaVestir: ["Vestir", "Donning"],
  FichaNaoConstaLivro: ["Não consta no livro", "Not listed in the book"],
  FichaNotaAutomacao: ["Nota de automação", "Automation note"],
  FichaCatalogoDesconhecido: ["Catálogo desconhecido", "Unknown catalog"],
  FichaCatalogoDesconhecidoDica: [
    "Id sem entrada no catálogo em código — confira o vínculo (arrastar do compêndio) ou trate como item manual.",
    "Id with no entry in the code catalog — check the link (drag from the compendium) or treat it as a manual item."],
  FichaCatalogoVinculoFonte: [
    "Vínculo com o catálogo em código ({fonte}). Trocar o vínculo é pelo diálogo de escolha/arrastar do compêndio, não digitando o id.",
    "Link to the code catalog ({fonte}). Change the link through the choice dialog/dragging from the compendium, not by typing the id."],
  FichaCatalogoVinculo: [
    "Vínculo com o catálogo em código.",
    "Link to the code catalog."],
  FichaNaoConstaOpcao: ["— não consta —", "— not listed —"],
  FichaArma: ["Arma", "Weapon"],
  FichaArmaClasse: ["Arma {classe}", "Weapon — {classe}"],
  FichaArmaEspecial: ["Arma Especial", "Special Weapon"],
  FichaArmaFogo: ["Arma de Fogo", "Firearm"],
  FichaArmadura: ["Armadura {tipo}", "Armor — {tipo}"],
  FichaArmaduraNome: ["Armadura", "Armor"],
  FichaFerramentaUtilitaria: ["Ferramenta Shinobi Utilitária", "Shinobi Utility Tool"],
  FichaDispositivoKugutsu: ["Dispositivo de Kugutsu", "Kugutsu Device"],
  FichaItemGenerico: ["Item genérico", "Generic item"],
  FichaAptidaoRestrita: ["Aptidão restrita", "Restricted feat"],
  FichaEfeitoPoderComum: ["Efeito de poder comum", "Common power effect"],
  FichaTecnica: ["Técnica", "Technique"],
  FichaTecnicaRestrita: ["{origem} · Técnica restrita", "{origem} · Restricted technique"],
  FichaClaContainer: ["Clã (container)", "Clan (container)"],
  FichaClaNome: ["Clã {nome}", "Clan {nome}"],
  FichaDanoBase: ["Dano base: {dano}", "Base damage: {dano}"],
  FichaDanoBaseCc: ["Dano base CC: Força ÷ 2 {dano}", "Base melee damage: Strength ÷ 2 {dano}"],
  FichaDanoBaseCd: ["Dano base CD: Destreza ÷ 2 {dano}", "Base ranged damage: Dexterity ÷ 2 {dano}"],
  FichaDanoBaseDes: ["Dano base: Destreza ÷ 2 {dano}", "Base damage: Dexterity ÷ 2 {dano}"],
  FichaDanoBaseFor: ["Dano base: Força ÷ 2 {dano}", "Base damage: Strength ÷ 2 {dano}"],
  FichaCcOuCd: ["CC ou CD", "Melee or ranged"],
  FichaADistanciaCd: ["À distância (CD)", "Ranged"],
  FichaCorpoACorpoCc: ["Corpo a corpo (CC)", "Melee"],
  FichaAlcanceValor: ["Alcance {valor}", "Range {valor}"],
  FichaPorCompartimento: ["{n} por compartimento", "{n} per compartment"],
  FichaSemPenalidade: ["{nome} sem penalidade", "{nome} without penalty"],
  FichaClasseNaoConstaGuia: [
    "não consta no Guia Avançado (GAS p. 56–58)",
    "not listed in the Advanced Guide (GAS pp. 56–58)"],
  FichaAlcanceFogo: ["{base} m", "{base} m"],
  FichaAlcanceFogoDes: [" + {porDes}×Destreza", " + {porDes}×Dexterity"],
  FichaCurtaDistancia: ["Curta distância", "Short range"],
  FichaCurtaDistanciaTexto: [
    "alvo a até {alcance} m: +{dano} de dano de arma",
    "target up to {alcance} m away: +{dano} weapon damage"],
  FichaCurtaDistanciaDes: [" (+{dano} com Destreza 12)", " (+{dano} with Dexterity 12)"],
  FichaAmbidestria: ["Ambidestria", "Ambidexterity"],
  FichaAmbidestriaTexto: ["pode ser usada com Ambidestria", "can be used with Ambidexterity"],
  FichaDestrezaMinima: ["Destreza mínima", "Minimum Dexterity"],
  FichaArmasFogoServe: ["Armas de fogo (GAS p. 56–58)", "Firearms (GAS pp. 56–58)"],
  FichaCustoSlotConforme: [
    "conforme o slot (Leve 10 / Padrão 20 Ryos)",
    "by slot (Light 10 / Standard 20 Ryos)"],
  FichaSemSlotEspecial: ["sem slot (Especial)", "no slot (Special)"],
  FichaSlot: ["slot {slot}", "slot {slot}"],
  FichaRestrita: ["Restrita", "Restricted"],
  FichaGuerreiroDepende: [
    "For ou Des 8 (Leves) ou 10 (demais) — depende da categoria",
    "Str or Dex 8 (Light) or 10 (others) — depends on the category"],
  FichaGuerreiroExigido: ["For ou Des {n} ({nome})", "Str or Dex {n} ({nome})"],
  FichaNivelPrefixo: ["Nível {n}: ", "Level {n}: "],
  FichaSensorSemVariante: [
    "Sem variante escolhida vale o Sensor normal (legado); Sensor Limitado (solo/olfato) é opção na compra (LB p. 83).",
    "With no variant chosen the normal Sensor applies (legacy); Limited Sensor (ground/smell) is a purchase option (LB p. 83)."],
  FichaVarianteEmUso: [
    "Variante em uso: {nome} — ligar/usar na ficha ou no HUD (sentidos).",
    "Variant in use: {nome} — toggle/use it on the sheet or HUD (senses)."],
  FichaEscolhaPendenteSemBonus: [
    "Escolha pendente — sem bônus até escolher.",
    "Choice pending — no bonus until you choose."],
  FichaTextoAntigoPreservado: [
    " Texto antigo preservado: \"{texto}\".",
    " Old text preserved: \"{texto}\"."],
  FichaPeritoEstado: [
    "+{bonus} de precisão nos testes de {nome} — já somado no total da Principal e nas rolagens.",
    "+{bonus} accuracy on {nome} tests — already included in the Main total and rolls."],
  FichaResistenciaMaiorEstado: [
    "Refazer um teste de resistência de {nome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — botão no chat após rolar {nome}.",
    "Reroll a just-made {nome} resistance test, accepting the second roll (no critical failure on the first) — chat button after rolling {nome}."],
  FichaPericiaInataEstado: [
    "Refazer um teste de {nome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — re-rolagem ainda manual.",
    "Reroll a just-made {nome} test, accepting the second roll (no critical failure on the first) — reroll still manual."],
  FichaRefazerIniciativa: ["Refazer Iniciativa", "Reroll Initiative"],
  FichaUsoCenaDisponivel: ["1×/cena — disponível", "1×/scene — available"],
  FichaUsoCenaUsada: ["1×/cena — já usada nesta cena", "1×/scene — already used this scene"],
  FichaUsoRodadaDisponivel: ["1×/rodada — disponível", "1×/round — available"],
  FichaUsoRodadaUsada: ["1×/rodada — já usada nesta rodada", "1×/round — already used this round"],
  FichaAtivarModo: ["Ativar modo", "Activate mode"],
  FichaDesativarModo: ["Desativar modo", "Deactivate mode"],
  FichaLigado: ["ligado", "on"],
  FichaDesligado: ["desligado", "off"],
  FichaModeloTecnicasGanhas: ["Técnicas ganhas por nível", "Techniques gained per level"],
  FichaModeloEfeitosEscolhidos: ["Efeitos escolhidos (1 por nível)", "Chosen effects (1 per level)"],
  FichaTamanhoValor: ["tamanho {tamanho}", "size {tamanho}"],
  FichaEscolhaTecnicasGanhasUm: ["{n} técnica ganha por nível", "{n} technique gained per level"],
  FichaEscolhaTecnicasGanhas: ["{n} técnicas ganhas por nível", "{n} techniques gained per level"],
  FichaEscolhaResumo: ["{escolhidos} de {nivel} {rotulo}", "{escolhidos} of {nivel} {rotulo}"],
  FichaEscolhaUm: ["escolha", "choice"],
  FichaEscolhas: ["escolhas", "choices"],
  FichaPendenteFaltam: [" — pendente: faltam {n}", " — pending: {n} missing"],
  FichaExcedente: [" — excedente de {n}", " — {n} over the limit"],
  FichaEstadoAcimaNivel: ["acima do nível", "above the level"],
  FichaEstadoGanhaPorNivel: ["ganha por nível", "gained per level"],
  FichaEstadoSubstituida: ["substituída por nível maior", "replaced by a higher level"],
  FichaEstadoEscolhido: ["escolhido", "chosen"],
  FichaEstadoDisponivel: ["disponível", "available"],
  FichaEstadoPosseSeparada: ["posse separada (talento)", "separate possession (feat)"],
  FichaEstadoEscolhaPendente: ["escolha pendente", "choice pending"],
  FichaEstadoNaoEscolhido: ["não escolhido", "not chosen"],
  FichaEstadoPorNivel: ["por nível", "per level"],
  FichaChakraVariavelVerTexto: ["chakra variável (ver texto)", "variable chakra (see text)"],
  FichaChakraValor: ["{n} chakra", "{n} chakra"],
  FichaVitalidadeValor: ["{n} Vitalidade", "{n} Vitality"],
  FichaSelosMao: ["selos de mão", "hand seals"],
  FichaSemSelos: ["sem selos", "no seals"],
  FichaTecnicaAtual: ["Técnica atual", "Current technique"],
  FichaTecnicasGanhas: ["Técnicas ganhas", "Gained techniques"],
  FichaDisponiveisEscolhaPendente: [
    "Disponíveis — escolha pendente (faltam {n})",
    "Available — choice pending ({n} missing)"],
  FichaEscolhidosEDisponiveis: ["Escolhidos e disponíveis", "Chosen and available"],
  FichaSubstituidaTitulo: ["Substituída por nível maior", "Replaced by a higher level"],
  FichaPoderesEscolhidosDisponiveis: [
    "Poderes — escolhidos e disponíveis", "Powers — chosen and available"],
  FichaEscolhaPendenteTitulo: ["Escolha pendente", "Choice pending"],
  FichaProximoDesbloqueio: ["Próximo desbloqueio — Nv {n}", "Next unlock — Lv {n}"],
  FichaNiveisSeguintes: ["Níveis seguintes", "Following levels"],
  FichaTesteCc: ["CC — corpo-a-corpo / toque", "Melee — close combat / touch"],
  FichaTesteCd: ["CD — à distância", "Ranged — distance"],
  FichaTesteNenhum: ["nenhum — pessoal / suporte", "none — personal / support"],
  FichaDanoCorporal: ["corporal — (For÷2) + arma", "physical — (Str÷2) + weapon"],
  FichaDanoDistancia: ["distância — (Des÷2) + arma", "ranged — (Dex÷2) + weapon"],
  FichaDanoNinpou: ["ninpou — (Esp÷2) + nível", "ninpou — (Spi÷2) + level"],
  FichaDanoFixo: ["fixo", "fixed"],
  FichaCustoRegraGeral: [
    "Regra geral: custo = nível usado ({n}).",
    "General rule: cost = level used ({n})."],
  FichaCustoProprioCatalogo: [
    "Custo próprio do efeito no catálogo; o campo Custo de Chakra do item só vale fora do catálogo.",
    "The effect's own catalog cost; the item's Chakra Cost field only applies outside the catalog."],
  FichaCustoExplicitoItem: [
    "Custo explícito do item (técnica com custo próprio).",
    "Explicit item cost (technique with its own cost)."],
  FichaCustoRegraGeralPreencha: [
    "Regra geral: custo = nível usado ({n}). Preencha o custo explícito só se a técnica tiver custo próprio.",
    "General rule: cost = level used ({n}). Fill in the explicit cost only if the technique has its own cost."],
  FichaEvolucao: ["Evolução: {texto}", "Evolution: {texto}"],
  FichaSelosValor: ["selos: {valor}", "seals: {valor}"],
  FichaTipoPoderRestritoOpcao: ["Poder Restrito", "Restricted Power"],
  FichaTipoAptidoesRestritasOpcao: ["Aptidões Restritas", "Restricted Feats"],
  FichaTipoPoderEAptidoesOpcao: ["Poder + Aptidões", "Power + Feats"],
  FichaTipoPoderEAptidoes: ["Poder + aptidões", "Power + feats"],
  FichaTipoNaoConsta: ["tipo não consta", "type not listed"],
  FichaEscolhaPendenteEfeito: [
    "Escolha pendente — nenhum efeito rola até escolher.",
    "Choice pending — no effect rolls until you choose."],
  FichaEscolhaEfeitosUm: [
    "{n} efeito escolhido de {total} desbloqueado por nível.",
    "{n} effect chosen of {total} unlocked per level."],
  FichaEscolhaEfeitos: [
    "{n} efeitos escolhidos de {total} desbloqueados por nível.",
    "{n} effects chosen of {total} unlocked per level."],
  FichaEscolhaEfeitosTotalUm: [
    "{n} efeitos escolhidos de {total} desbloqueado por nível.",
    "{n} effects chosen of {total} unlocked per level."],
  FichaVerTexto: ["ver texto", "see text"],
  FichaNenhumModoAtivo: ["— nenhum modo ativo —", "— no active mode —"],
  FichaPresencaBijuu: ["Presença Bijuu", "Bijuu Presence"],
  FichaMantoBijuu: ["Manto Bijuu", "Bijuu Cloak"],
  FichaModoBijuu: ["Modo Bijuu", "Bijuu Mode"],
  FichaFormaBijuu: ["Forma Bijuu", "Bijuu Form"],
  FichaModoKurama: ["Modo Kurama", "Kurama Mode"],
  FichaEscolherPar: ["— escolher o par —", "— choose the pair —"],
  FichaExecucaoAlcance: ["alcance {valor}", "range {valor}"],
  FichaExecucaoAlvo: ["alvo {valor}", "target {valor}"],
  FichaExecucaoDuracao: ["duração {valor}", "duration {valor}"],
  FichaAcimaNivelHijutsu: [
    "Acima do nível do hijutsu (Nv {n}) — ainda não disponível",
    "Above the hijutsu level (Lv {n}) — not yet available"],
  FichaDisponivel: ["Disponível", "Available"],
  FichaAptidaoNome: ["Aptidão {nome}", "Feat {nome}"],
  FichaParMangekyou: ["Par do Mangekyou: {nome}", "Mangekyou pair: {nome}"],
  FichaParMangekyouEscolhido: ["Par do Mangekyou escolhido", "Mangekyou pair chosen"],
  FichaPontosKami: ["Pontos Kami (PK) — 3 × Espírito", "Kami Points (PK) — 3 × Spirit"],
  FichaModoJogarMotivo: [
    "Modo Jogar: troque para Editar para alterar.",
    "Play mode: switch to Edit to change."],
  FichaSemPermissaoEdicao: ["Sem permissão de edição.", "No edit permission."],
  FichaEnumSimples: ["Simples", "Simple"],
  FichaEnumMarcial: ["Marcial", "Martial"],
  FichaEnumLeve: ["Leve", "Light"],
  FichaEnumMediana: ["Mediana", "Medium"],
  FichaEnumLonga: ["Longa", "Long"],
  FichaEnumPesada: ["Pesada", "Heavy"],
  FichaEnumArremesso: ["Arremesso", "Thrown"],
  FichaEnumDisparo: ["Disparo", "Ranged"],
  FichaEnumExplosivo: ["Explosivo", "Explosive"],
  FichaEnumMinusculo: ["Minúsculo", "Minuscule"],
  FichaEnumDiminuto: ["Diminuto", "Diminutive"],
  FichaEnumMiudo: ["Miúdo", "Tiny"],
  FichaEnumPequeno: ["Pequeno", "Small"],
  FichaEnumMedio: ["Médio", "Medium"],
  FichaEnumGrande: ["Grande", "Large"],
  FichaEnumEnorme: ["Enorme", "Huge"],
  FichaEnumImenso: ["Imenso", "Immense"],
  FichaEnumColossal: ["Colossal", "Colossal"],
  FichaEnumIncrivel: ["Incrível", "Incredible"],
  FichaEnumCorte: ["Corte", "Slashing"],
  FichaEnumPerfuracao: ["Perfuração", "Piercing"],
  FichaEnumEsmagamento: ["Esmagamento", "Bludgeoning"],
  FichaEnumFogo: ["Fogo", "Fire"],
  FichaEnumCortePerfuracao: ["Corte/Perfuração", "Slashing/Piercing"],
  FichaEnumArmaduraLeve: ["Armadura Leve", "Light Armor"],
  FichaEnumArmaduraPesada: ["Armadura Pesada", "Heavy Armor"],
  FichaAtributoEspirito: ["Espírito", "Spirit"],
  FichaAtributoInteligencia: ["Inteligência", "Intelligence"],
  FichaAcaoMovimento: ["Ação de Movimento", "Movement Action"],
  FichaAcaoCompleta: ["Ação Completa", "Full Action"],
  FichaAcaoLivre: ["Ação Livre", "Free Action"],
  FichaConcentracao: ["Concentração", "Concentration"],
  MaoLivre: ["Livre", "Free"],
  CustoMesa: ["mesa", "table"],
  CustoSemCusto: ["sem custo", "no cost"]
};
const fontes = [item, ator, hud].join("\n");
for (const [nome, [pt, en]] of Object.entries(novas)) {
  const chave = `SHINOBI.Loc.${nome}`;
  assert.equal(P[chave], pt, `pt ${chave}`);
  assert.equal(E[chave], en, `en ${chave}`);
  const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[chave]), ph(E[chave]), `placeholders ${chave}`);
  assert.ok(fontes.includes(chave), `${nome} fiada (zero morta)`);
}
// Literais PT de superfície fora da reserva locOu/locFicha somem.
const itemSemReserva = item.replace(
  /loc(?:Ou|Fmt)\("SHINOBI\.[^"]+",\s*"(?:[^"\\]|\\.)*"(?:,\s*\{[^}]*\})?\)/g,
  "loc()");
for (const literal of ['ref("Fonte"', 'ref("Nota"', 'ref("Requisitos"',
  'ref("Vestir"', '"Catálogo desconhecido"', '"— não consta —"',
  '`Dano base', '"CC ou CD"', '"À distância (CD)"', '`Alcance ${',
  'sem penalidade`', '"Arma de Fogo"', '"Ferramenta Shinobi Utilitária"',
  '"Dispositivo de Kugutsu"', '"Item genérico"', '"Aptidão restrita"',
  '"Efeito de poder comum"', 'subtitulo = "Técnica"',
  '"Técnicas ganhas por nível"', '"chakra variável (ver texto)"',
  '"selos de mão"', '"sem selos"', '"Escolha pendente"',
  '"Próximo desbloqueio', '"Níveis seguintes"', '"— escolher o par —"',
  '"Modo Jogar: troque', '"Sem permissão de edição."',
  'const ROTULO_ACAO_FICHA = { padrao: "Ação Padrão"',
  '"1×/cena — disponível"', '"Desativar modo"', '"Ativar modo"',
  '`Nv ${', '"ver texto"', '"— nenhum modo ativo —"',
  '"Clã (container)"', '`Clã ${']) {
  assert.ok(!itemSemReserva.includes(literal),
    `ficha do item sem literal ${literal}`);
}

// (3) CSS camada R14: selos/custos escalam com a fonte do jogador.
const css = ler("./styles/sistema.css");
const r14 = css.slice(css.indexOf("Frente 3 R14"));
assert.ok(r14.length > 0, "camada CSS R14 existe");
for (const regra of [
  /\.item-custo\{font-size:calc\(12px \* var\(--sns-escala-fonte,1\)\)\}/,
  /\.hud-custo\{font-size:calc\(10px \* var\(--sns-escala-fonte,1\)\)\}/,
  /\.item-subtitulo\{font-size:calc\(10px \* var\(--sns-escala-fonte,1\)\)\}/,
  /\.header-subtitulo\{font-size:calc\(11px \* var\(--sns-escala-fonte,1\)\)\}/,
  /\.hud-subtitulo\{font-size:calc\(10\.5px \* var\(--sns-escala-fonte,1\)\)\}/
]) assert.match(r14, regra, `CSS R14 ${regra}`);
assert.match(r14, /@media \(forced-colors:active\)/,
  "CSS R14 forced-colors dos selos");

// Invariantes: nenhum template ganhou alvo/iniciativa/contagem;
// data-custo-acao segue sempre interpolado (nunca PT cru no HTML).
for (const dir of ["hud", "actor", "item"]) {
  for (const f of readdirSync(new URL(`./templates/${dir}/`, import.meta.url))) {
    const tpl = ler(`./templates/${dir}/${f}`);
    for (const m of tpl.matchAll(/data-custo-acao="([^"]*)"/g))
      assert.ok(m[1].includes("{{"), `${dir}/${f} data-custo-acao interpolado`);
  }
}

console.log(`frente3-r14 ok (acao do catálogo localizada na superfície; bloco ficha.* por chave (${Object.keys(novas).length} chaves novas); selos escalam)`);
