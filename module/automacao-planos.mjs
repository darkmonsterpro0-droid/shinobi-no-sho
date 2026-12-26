/**
 * automacao-planos.mjs — contas fechadas plano* só de teste/macro
 * (onda 83, fatiado de automacao.mjs verbatim, sem mudar regra).
 *
 * FORA do grafo estático do main: nenhum módulo do sistema importa
 * este arquivo estaticamente, então os ~152 KB não são parseados na
 * carga do Foundry. Quem precisa: automacao.carregarPlanos()
 * (dynamic import) ou import direto deste módulo (testes/macros).
 * Os 16 plano* usados síncronos pelo sistema (runtime +
 * linhasPlanoEfeito + descritorAreaEfeito) ficam em automacao.mjs.
 * Módulo puro: sem Foundry, testável em Node.
 */
import {
  danoBaseEbulicao, difEbulicao, nivelMinimoEbulicao, espacosCoracaoJiongu, danoArmaNekozume, difEscapeSangoshou, durezaCorais, absorcaoCorais, custoEspelhoAgua, alcanceYouton, tamanhoYouton, bonusForcaVapor, custoForcaVapor, bonusAgiAceleracaoVapor, deslocamentoBolhaFlutuante, planoAreiaSelada
} from "./config.mjs";
export { planoAreiaSelada };

// Onda 149: saneamento de automacao.mjs (cópia local, sem ciclo).
// Número finito/string decimal; flag só true.
const dec = (v, padrao = 0) => {
  const n = typeof v === "number" ? v : typeof v === "string"
    && /^[+-]?\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.max(-1e9, Math.min(1e9, n)) : padrao;
};
const sim = (v) => v === true;

export function planoComandarParceiro(parceiros = 0) {
  const n = Math.floor(dec(parceiros));
  if (n < 0 || n > 2) return null;
  return { parceiros: n, divisorDano: n + 1, iniciativaPropria: false,
    fonte: "LB p. 269" };
}

export function planoHaremu(opcoes = {}) {
  const { clones = 0, executando = 0 } = opcoes ?? {};
  const permitido = dec(clones) >= 4 && dec(executando) >= 2; // onda 175
  return { permitido, clonesMinimos: 4, executandoMinimos: 2,
    motivo: permitido ? null
      : "Haremu exige pelo menos 4 clones e 2 executando (GAS p. 43–44)." };
}

export function planoHitokugutsu(mecanismos = 0,
  prestidigitacao = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  return { slotsParcial: 2, difCirurgia: 26,
      falhaDestroi: 4, vitalidadeReceptaculo: 2 * mec,
      bonusDeslocamentoCorpoLeve: 3,
      ejetar: { usosPorCena: 2, usosPorRodada: 1, alcance: 10,
        custoChakraDefensivo: 1 }, parcial: { preRequisitos: { kugutsu: true,
        ninjaMedico: true, mecanismos: 16, medicina: 16,
        ocultismo: 16 },
      dispositivosNoCorpo: { maximoSlots: 2, slots: ["padrao", "leve"],
        usoConsomeAcaoDoPersonagem: true, regras: "kugutsu" } },
    completa: { preRequisitos: { kugutsu: true, ninjaMedico: true,
        fuuinjutsu: 9, mecanismos: 18, medicina: 18, ocultismo: 18 },
      evoluiAutomaticaSemCusto: true,
      transformaCorpoInteiro: ["cadaver", "siProprio"],
      criar: { cirurgia: "medicina", cirurgiaDif: 26,
        selamento: "umaSemana", falhaPor4OuMais: "destroiCorpoOuMorte",
        segueRegrasKugutsuComExcecoes: true } },
    viva: { receptaculo: { somenteMarioneteComum: true,
        emMarioneteHumana: false, controlaComoPj: true,
        deixaDeSerHumano: true, eterno: true },
      atributosSubstituidos: {
        agilidade: "prestidigitacaoTestesEDeslocamento",
        forca: "mecanismosSomenteTestes",
        vigor: "mecanismosSomenteTestes", demaisMantidos: true,
        evolucaoContinua: true },
      vitalidade: { total: 2 * mec,
        atacavelDiretoSomenteSe: ["absorcaoZero", "indefeso"] },
      imunidades: ["envenenamento", "fadiga", "cansaco", "velhice",
        "fome", "sede", "sono", "dor", "sangramento",
        "condicoesFisicasHumanas"],
      corpoLeve: { caboDeAcoComoApoio: true, voo: mec,
        bonusDeslocamentoMetros: 3, bonusSaltosMetros: 3,
        consideradoAlado: false },
      ejetar: { usosPorCena: 2, maximoPorRodada: 1,
        distanciaMaximaMetros: 10, acao: "livre", usoDefensivo: true,
        custoChakraDefensivo: 1, evitaAtaqueSemTeste: true,
        marioneteAbandonadaDestruida: true,
        entreAkahigiMantemAbsorcaoUnica: true,
        somenteOndeCenaPermite: true } } };
}

export function planoCorpoDeFios(nivel) {
  const nivel2 = (dec(nivel)) >= 2;
  return { tempoEspacoCoracao: nivel2 ? "1 rodada completa"
      : "1 cena + 1 hora", nivel2 };
}

export function planoEstrangular(mecanismos) {
  const m = Math.max(0, Math.floor(dec(mecanismos)));
  return { difSufocamento: 8 + m, danoFixoSufocamento: m,
    grapplingMesa: true };
}

export function planoTalentoNatural(inteligencia, espirito) {
  return { preRequisitoAtendido: Math.max(dec(inteligencia),
      dec(espirito)) >= 6,
    efeitosGratuitos: 1, incluiEvolucoes: true,
    exclusivoElemento: false };
}

export function planoTecnicaAvancada() {
  return { aptidoesTecnica: 2, exigePreRequisitos: true };
}

export function planoAprendizagemRapida(nivelVersatilidade, compras = 1) {
  const c = Math.max(0, Math.floor(dec(compras)));
  return { preRequisitoAtendido: (dec(nivelVersatilidade)) >= 5,
    versatilidadesExtras: c, poderesVersateisNovos: 2 * c,
    tetoCompras: null };
}

export function planoAgarrarAgressivo(ccAtacante) {
  return { difVigorNaoAgarrada: 2 + (dec(ccAtacante)),
    danoIgualAtaque: true, grapplingMesa: true };
}

export function planoImobilizacao(forca, manutencoes = 1) {
  const m = Math.max(1, Math.floor(dec(manutencoes, 1)));
  return { preRequisitoForca: 13, rodadasAgarramento: 1,
    acaoManter: "padrão", acaoMelhorar: "movimento",
    difSufocamento: 7 + (dec(forca)),
    penalidadePrecisaoVigor: 1 - m,
    danoFixo: "precisão de Força, sem bônus de Força",
    grapplingMesa: true };
}

export function planoCircoDeLaser(nivelUsado) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  return { lasers: n, danoBasePorLaser: 2,
    danoBaseRefazer: n >= 9 ? 2 : 1, refazerIntegralNv9: true };
}

export function planoNendoBunshinVolatil(nivelUsado) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  // v3.62.0 (Onda 53): completa a conta — Clone/Kibaku 5/Inflamável
  // 8, completa/pessoal/contínua, detona c/ Katon/Kibaku instantâneo
  // alcance comum, faísca CD do criador, técnica metade, Raiton dissipa.
  return { preRequisitoClone: true, preRequisitoKibakuNendo: 5,
    preRequisitoInflamavel: 8, acao: "completa", alcance: "pessoal",
    duracao: "continua", custoChakra: n + 3, custoArgila: n,
    inflamavelNivel: 8, inflamavelModo: "continuo",
    detonaCom: ["katon", "kibakuNendo"], detonaDuracao: "instantanea",
    detonaAlcance: "comumPoder", danoExplosao: "padraoKibakuNendo",
    faiscaTeste: "cdCriador", alvosDefesa: true,
    tecnicaAcertaExplosaoAutomatica: true, danoBaseTecnicaFracao: 0.5,
    dissipadoPorRaitonSemExplodir: true };
}

export function planoGenkaiHakuri(nivelUsado, espirito, nivelJinton = 0) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  const esp = Math.max(0, dec(espirito));
  // v3.61.0 (Onda 52): completa a conta — sustentada 1 ataque,
  // preparar sem Técnica Acelerada, Super Acelerado isento do −2,
  // Destruição Avançada Nv 10 (meta na preparação/misericórdia).
  const avancada = (dec(nivelJinton)) >= 10;
  return { alcance: 5 + esp, diametroEsfera: 0.5 * esp,
    danoBase: n + esp, custoChakra: n, penalidadeDefesa: -2,
    acoesPadrao: 2, duracao: "sustentada1Ataque",
    tecnicaAceleradaPrepara: false, superAceleradoIsento: true,
    metaAptidoes: avancada, metaNaPreparacao: avancada,
    misericordiaImpedido: avancada,
    morteInstantaneaIndefeso: avancada };
}

export function planoStraight(forca) {
  const f = Math.max(0, dec(forca));
  return { avancoMinimo: 10, distanciaArremesso: 10 + 2 * f,
    alvoCai: true, bonusAgilidadeFintaNv6: 2 };
}

export function planoKageKubishibari(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  return { alvosSimultaneos: Math.floor(Math.max(0, dec(espirito)) / 6),
    custoChakra: n, danoFixoSufocamento: n };
}

export function planoShinranshin(nivelPoder, inteligencia) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  return { alcance: 10 + 2 * Math.max(0, dec(inteligencia)),
    custoChakra: n, duracao: "concentração" };
}

export function planoShokaichuu(lidarComAnimais) {
  const l = Math.max(0, Math.floor(dec(lidarComAnimais)));
  return { grupos: l, insetosPorGrupo: 100, raioMetros: 20,
    retornoTurno: 5, custoChakra: 0 };
}

export function planoRinkaichuu(lidarComAnimais, gruposTransferidos) {
  const l = Math.max(0, Math.floor(dec(lidarComAnimais)));
  return { gruposMax: l,
    danoFixoTurno: Math.max(0, Math.floor(dec(gruposTransferidos))),
    difVigor: 7 + l };
}

export function planoTenketsuByakugan(nivelJuuken) {
  const n = Math.max(0, Math.floor(dec(nivelJuuken)));
  return { difVigor: 7 + 2 * n, chakraSelado: 2 };
}

/** Mangekyou (LB p. 183–184): 10 Pontos de Visão (ambos os
 * olhos), ofuscado a cada 3 perdidos; não regenera — exceção:
 * Descanso do Sharingan após zerar a 1ª vez (24h sem usar)
 * regenera até 5, mantendo ofuscado −3; zerar a 2ª vez cega;
 * Eterno não paga visão nem sofre Perdendo a Visão. */
export function planoMangekyouVisao(pontosVisao, opts = {}) {
  const p = Math.max(0, Math.floor(dec(pontosVisao)));
  const eterno = opts && typeof opts === "object" && opts.eterno === true;
  return { pontosVisaoMax: 10, pontosVisao: p,
    ofuscado: eterno ? 0 : p <= 1 ? 3 : p <= 4 ? 2 : p <= 7 ? 1 : 0,
    regeneraSemDescanso: false, descansoMaximo: 5,
    custoVisao: eterno ? 0 : null };
}

export function planoJiraikenExplosao(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  const e = Math.max(0, Math.floor(dec(espirito)));
  return { areaMetros: e, dano: n + e / 2 + 2, dif: n + e / 2 + 9, custoChakra: n };
}

export function planoGedoNarakaMaior(chakraGasto, espirito) {
  const c = Math.max(0, Math.floor(dec(chakraGasto)));
  const maximo = Math.max(0, Math.floor(dec(espirito)));
  return { vitalidade: Math.min(3 * c, maximo), maximo };
}

export function planoChibakuTensei(espirito, cd) {
  const e = Math.max(0, Math.floor(dec(espirito)));
  const c = Math.max(0, Math.floor(dec(cd)));
  return { custoChakra: 10, alturaMetros: 75, alcanceMetros: 100,
    difResistencia: 11 + c, absorcaoEsfera: 5 * e,
    absorcaoPlanetoide: 10 * e, difEscapar: 27, danoFixoQueda: 40 };
}

export function planoTentaculoFios(ocultismo) {
  const o = Math.max(0, Math.floor(dec(ocultismo)));
  const custo = Math.ceil(o / 2);
  return { alcanceMetros: 10 + o, alcanceTerraMetros: 5 + o / 2,
    custoChakra: custo, custoAumento: 2 * custo,
    tentaculosAdicionais: o / 2, dureza: 2 + o, danoArmaBonus: 3 };
}

export function planoSenninkaNivel1(nivelPoder, nivelLiberado, bonus) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  // Onda 218: liberado é % do poder (25%/nível) — teto 4 = 100%.
  const l = Math.min(n, 4, Math.max(0, Math.floor(dec(nivelLiberado))));
  // Onda 188: bônus preso ao bonusMax (99 cobrava por bônus
  // impossível); legítimo inalterado.
  const bonusMax = Math.min(n, 4);
  const b = Math.min(bonusMax, Math.max(0, Math.floor(dec(bonus))));
  return { custoChakra: l + b, porcentagem: 25 * l,
    bonusMax, acao: l * 2 <= n ? "parcial" : "movimento" };
}

export function planoNintaijutsu(nivelUsado, forca) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  const metade = Math.ceil(Math.max(0, dec(forca)) / 2);
  return { danoBase: n + metade, difResistencia: 7 + n + metade,
    avancoMinimo: 10 };
}

export function planoEbulicao(nivelUsado, ebulicao2 = false) {
  ebulicao2 = sim(ebulicao2);
  const nivelMinimo = nivelMinimoEbulicao(ebulicao2);
  const n = Math.max(nivelMinimo, Math.floor(dec(nivelUsado)));
  return { custoChakra: n, difResistencia: difEbulicao(n, ebulicao2),
    danoBase: danoBaseEbulicao(n, ebulicao2), nivelMinimo };
}

// v3.46.0 (Onda 37) lote 27 — contas fechadas (leitura; executor
// segue assistido). Armadura de Raios (H1 p. 64–65): dureza = nível,
// desloc. +5m/nível, dano +1 (Nv2)/+2 (Nv3), custo 4/6/8
// (Nv1 = 4 no catálogo, H1 p. 64-65 — Onda 84).
export function planoArmaduraRaios(nivel) {
  const n = Math.min(3, Math.max(1, Math.floor(dec(nivel, 1))));
  return { durezaCorpo: n, deslocamento: 5 * n,
    bonusDano: Math.max(0, n - 1), custoChakra: 2 * n + 2 };
}

// Bakushou (H2 p. 20–21): dureza da barreira = nível + 1/2 Espírito.
export function planoBakushou(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  const e = Math.max(0, Math.floor(dec(espirito)));
  return { dureza: n + e / 2 };
}

// Enmaku (H2 p. 20): círculo 30+3m/Espírito de diâmetro, altura
// 1m/Espírito, duração e custo = nível do poder.
export function planoEnmaku(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  const e = Math.max(0, Math.floor(dec(espirito)));
  return { diametro: 30 + 3 * e, altura: e, duracaoTurnos: n, custoChakra: n };
}

// Sawarabi no Mai (H1 p. 17): lanças dureza 2/Vigor, dano 1/Vigor,
// Dif dos testes 9+Vigor.
export function planoSawarabi(vigor) {
  const v = Math.max(0, Math.floor(dec(vigor)));
  return { dureza: 2 * v, danoBase: v, difResistencia: 9 + v };
}

// Armadura Óssea (H1 p. 15): dureza de corpo 1 (Vigor 10: 2; 14: 3).
export function planoArmaduraOssea(vigor) {
  const v = Math.max(0, Math.floor(dec(vigor)));
  return { durezaCorpo: v >= 14 ? 3 : v >= 10 ? 2 : 1 };
}

// v3.47.0 (Onda 38) lote 28 — contas fechadas (leitura; executor
// segue assistido). Lariat (H1 p. 63): dano comum +1, continuar
// correndo ≥5m; evolução Nv 8 +1/5m antes do ataque, máx. +3
// (separado: o livro não diz se soma ao +1 — não somar inventado).
export function planoLariat(nivelUsado, forca, metrosAntes = 0) {
  const m = Math.max(0, Math.floor(dec(metrosAntes)));
  return { danoBase: planoNintaijutsu(nivelUsado, forca).danoBase + 1,
    bonusDano: 1, continuarCorrendoMinimo: 5,
    bonusEvolucaoNv8: Math.min(3, Math.floor(m / 5)) };
}

// Linger Bomb (H1 p. 64): dano comum com Força integral (sem
// divisão) e sem bônus de dano de qualquer tipo.
export function planoLingerBomb(nivelUsado, forca) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  const f = Math.max(0, Math.floor(dec(forca)));
  return { danoBase: n + f, bonusDano: 0 };
}

// Guillotine Drop (H1 p. 64): dano comum; falhar no Vigor =
// atordoado e caído por 1 turno. Reverse Chop (H1 p. 64): mesmas
// regras, nunca menos que Grau 3 de dano.
export function planoGuillotineDrop(nivelUsado, forca) {
  return { danoBase: planoNintaijutsu(nivelUsado, forca).danoBase,
    atordoadoECaidoTurnos: 1 };
}

export function planoReverseChop(nivelUsado, forca) {
  return { ...planoGuillotineDrop(nivelUsado, forca), grauDanoMinimo: 3 };
}

// Karamatsu no Mai (H1 p. 15–16): custo 1/4 do Vigor, dureza
// extra = Vigor, dano fixo contra desarmado = Vigor (+metade se
// já agarrando o usuário), +2 de precisão contra agarrar desarmado.
export function planoKaramatsu(vigor) {
  const v = Math.max(0, Math.floor(dec(vigor)));
  return { custoChakra: v / 4, durezaExtra: v, danoFixoDesarmado: v,
    danoFixoAgarrando: v * 1.5, precisaoContraAgarrar: 2 };
}

// Tsubaki no Mai (H1 p. 16): 3 ataques no mesmo alvo, defesa do
// alvo −1 no 2º e −2 no 3º, desloc. extra até 5m ao abater,
// distância mínima de 3m do alvo.
export function planoTsubaki() {
  return { ataques: 3, penalidadeDefesaAlvo: [0, -1, -2],
    deslocamentoExtraAoAbater: 5, distanciaMinimaAlvo: 3 };
}

// Tessenka no Mai (H1 p. 17): Tsuru dano de arma +4, alcance 4m;
// Hana dano de arma +6, alcance corpo a corpo 2m (bônus do
// Artesão de Ossos já incluso nos dois).
export function planoTessenka() {
  return { tsuru: { bonusDanoArma: 4, alcance: 4 },
    hana: { bonusDanoArma: 6, alcance: 2 } };
}

// v3.48.0 (Onda 39) lote 29 — contas fechadas (leitura; executor
// segue assistido). Hell Stab (H1 p. 63–64) = Lâmina de Raios
// Nv 5/7/9 (LB p. 109) com Força no dano comum do Nintaijutsu;
// Nv 7 ignora qualquer dureza exceto Fuuton (metade da Raiton —
// sem número fechado, null); Nv 9 Crítico Aprimorado + Domínio do
// Raio grátis p/ este efeito.
export function planoHellStab(nivelUsado, forca) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  // Dúvida 14 (Ricardo, 2026-12-26): parcial (preparar), como
  // Lâmina de Raios Nv 5 (LB p. 109; remissão H1 p. 63–64).
  return { acao: "parcial", preparar: true,
    danoBase: planoNintaijutsu(n, forca).danoBase,
    ignoraDurezaPontos: n >= 7 ? null : 1,
    ignoraQualquerDurezaExcetoFuuton: n >= 7,
    criticoAprimorado: n >= 9, dominioDoRaioGratis: n >= 9 };
}

// Yanagi no Mai (H1 p. 16): pré-req. Acrobacia 6; Ataque Giratório
// (com Múltiplo, todos giratórios); arma de osso leve usa Destreza
// no lugar da Força no cálculo de dano.
export function planoYanagi() {
  return { preRequisitoAcrobacia: 6, ataqueGiratorio: true,
    multiploTodosGiratorios: true, destrezaArmaOssoLeve: true };
}

// Artesão de Ossos (H1 p. 14–15): criação leve/mediana ação parcial
// e 1/2 de Vitalidade, longa/pesada ação de movimento e 4; arma de
// osso dureza +2, dano de arma +1, dura 1 cena; Teshi Sendan 1 de
// Vitalidade, alcance 20m, dano base = Destreza.
export function planoArtesaoOssos(categoria, destreza) {
  const c = String(categoria ?? "").trim().toLowerCase();
  const pesada = ["longa", "pesada"].includes(c);
  return { custoVitalidade: pesada ? 4 : c === "mediana" ? 2 : 1,
    acao: pesada ? "movimento" : "parcial", bonusDureza: 2,
    bonusDanoArma: 1, duracaoCenas: 1,
    teshiSendan: { custoVitalidade: 1, alcance: 20,
      danoBase: Math.max(0, Math.floor(dec(destreza))) } };
}

// v3.49.0 (Onda 40) lote 30 — contas fechadas (leitura; executor
// segue assistido). Predador Aquático (H1 p. 8): dureza de corpo 1
// (Vigor 8: 2; Vigor 12: 3), deslocamento na água dobrado.
export function planoPredadorAquatico(vigor, deslocamento = 0) {
  const v = Math.max(0, Math.floor(dec(vigor)));
  return { durezaCorpo: v >= 12 ? 3 : v >= 8 ? 2 : 1,
    deslocamentoAgua: 2 * Math.max(0, dec(deslocamento)),
    respiraDebaixoAgua: true };
}

// Prisão do Tubarão (H1 p. 9): esfera 2× tamanho comum, redoma
// dureza 0 e absorção 6/nível usado; sair nadando Atletismo Dif
// Padrão, prender a respiração Vigor Dif Padrão −2.
export function planoPrisaoDoTubarao(nivelUsado, difPadrao) {
  const dif = Math.floor(dec(difPadrao));
  return { dureza: 0,
    absorcao: 6 * Math.max(0, Math.floor(dec(nivelUsado))),
    multiplicadorArea: 2, difAtletismo: dif, difVigorRespiracao: dif - 2 };
}

// Kuchiyose: Tubarão + Ataque do Cardume (H1 p. 9–10): até 8 ao
// mesmo tempo, tamanho máx. Grande; cardume = 1 teste de CC com a
// maior precisão dentre eles, sem dano.
export function planoCardumeTubaroes(precisoes = []) {
  const lista = (Array.isArray(precisoes) ? precisoes : []).map((p) => dec(p));
  return { maximoTubaroes: 8, tamanhoMaximo: "Grande", testesCC: 1,
    precisao: lista.length ? Math.max(...lista) : null, dano: 0 };
}

// Suika (H1 p. 10–12): PS = 3× Vigor; Hidratar recupera
// 5+2× Vigor/noite; metade do dano base Katon/fogo, dobro
// Raiton/elétrico; 1 PS substitui 1 chakra de Suiton e, pago só
// com PS, +2 de dano (incompatível Domínio da Água/Energizar).
export function planoSuika(vigor) {
  const v = Math.max(0, Math.floor(dec(vigor)));
  return { pontosSuika: 3 * v, recuperacaoHidratar: 5 + 2 * v,
    multiplicadorDanoKaton: 0.5, multiplicadorDanoRaiton: 2,
    psPorChakraSuiton: 1, bonusDanoPagoSoComPs: 2 };
}

// Braço de Água (H1 p. 12): Espírito no lugar da Força (testes,
// Dif e dano corporal); Monstro de Água (H1 p. 13): +3 nesse
// Espírito e tamanho Enorme.
export function planoBracoMonstroAgua(espirito, monstro = false) {
  const e = Math.max(0, Math.floor(dec(espirito)));
  return { forcaEfetiva: e + (sim(monstro) ? 3 : 0),
    tamanho: sim(monstro) ? "Enorme" : null };
}

// Afogar (H1 p. 12–13): bolha absorção 1 (dureza comum do poder),
// sufocamento com dano fixo = dano base comum do poder.
export function planoAfogar(danoBaseComum) {
  return { absorcaoBolha: 1,
    danoFixoSufocamento: Math.max(0, Math.floor(dec(danoBaseComum))) };
}

// Clone de Óleo (H1 p. 13–14): Vitalidade 3× Espírito, explosão
// dano comum +2 (usuário imune via Suika), machado dano de arma
// +5, cresce 1 categoria/rodada após se deslocar.
export function planoCloneDeOleo(espirito, danoComum, danoArma) {
  const n = (x) => Math.max(0, Math.floor(dec(x)));
  return { vitalidade: 3 * n(espirito), danoExplosao: n(danoComum) + 2,
    danoMachado: n(danoArma) + 5, cresceCategoriasPorRodada: 1 };
}

// v3.50.0 (Onda 41) lote 31 — contas fechadas (leitura; executor
// segue assistido/mesa). Selos Especiais (H1 p. 18): 1 mão livre
// basta, sem −3 em combate próximo, Golpear defendido libera
// técnica padrão como movimento.
export function planoSelosEspeciais() {
  return { maosLivresMinimas: 1, penalidadePrecisaoCombateProximo: 0,
    tecnicaPadraoComoMovimentoAposGolpearDefendido: true };
}

// Congelamento (H1 p. 19): Vigor Dif Padrão −2 ou impedido até o
// final do próximo turno (só distância com acerto; sem Energizar/
// Criar Arma — contexto da mesa).
export function planoCongelamento(difPadrao) {
  return { difVigor: Math.floor(dec(difPadrao)) - 2,
    condicao: "impedido", duracao: "até o final do próximo turno" };
}

// Hyouton (H1 p. 19–20): alcance 10+2/Espírito, tamanho
// 1m/Espírito, dureza +2, Dif resistência +1, permanente derrete
// 1h/nível usado, Fuuton/Suiton grátis Nv 1.
export function planoHyouton(espirito, nivelUsado) {
  const n = (x) => Math.max(0, Math.floor(dec(x)));
  return { alcanceMetros: 10 + 2 * n(espirito),
    tamanhoMaximoMetros: n(espirito), durezaExtra: 2,
    bonusDifResistencia: 1, derreteHoras: n(nivelUsado),
    nivelGratuitoFuutonSuiton: 1 };
}

// Espelhos Demoníacos (H1 p. 20–21): 21 espelhos, cúpula diâmetro
// 1m/nível do poder, absorção 8/nível usado, dureza 0 (Nv 8: 2),
// custo 3/turno (Nv 8: 4), reflexo em 4 ou menos.
export function planoEspelhosDemonicos(nivelPoder, nivelUsado, evolucao8 = false) {
  const n = (x) => Math.max(0, Math.floor(dec(x)));
  return { espelhos: 21, diametroMetros: n(nivelPoder),
    absorcao: 8 * n(nivelUsado), dureza: sim(evolucao8) ? 2 : 0,
    custoChakraTurno: sim(evolucao8) ? 4 : 3, reflexoAte: 4 };
}

// Zekka Konzetsu (H2 p. 9): paralisado 1 min ao falar do segredo;
// remoção 1h, Fuuinjutsu 8+, Ocultismo Dif 30.
export function planoZekkaKonzetsu() {
  return { paralisiaMinutos: 1, remocaoHoras: 1,
    fuuinjutsuMinimoRemocao: 8, difOcultismoRemocao: 30 };
}

// Jigō Jubaku (H2 p. 10): libertar Espírito Dif 9+2×nível do
// poder, −1/turno subsequente; procurar Dif 9+Prestidigitação.
export function planoJigoJubaku(nivelPoder, turnosSubsequentes = 0, prestidigitacao = 0) {
  const n = (x) => Math.max(0, Math.floor(dec(x)));
  return { difLibertar: 9 + 2 * n(nivelPoder) - n(turnosSubsequentes),
    difProcurar: 9 + n(prestidigitacao) };
}

// Ura Shisō (H2 p. 10–11): esfera 15+3/Espírito, sair Dif
// 8+2×nível (−2 sem saber; Ocultismo Dif 25), custo 20, ritual 1h.
export function planoUraShiso(espirito, nivelPoder) {
  const n = (x) => Math.max(0, Math.floor(dec(x)));
  return { esferaMetros: 15 + 3 * n(espirito),
    difSair: 8 + 2 * n(nivelPoder), penalidadeSemSaber: -2,
    difOcultismo: 25, custoChakra: 20, ritualHoras: 1 };
}

// v3.51.0 (Onda 42) lote 32 — contas fechadas (leitura; executor
// segue assistido/mesa). Kujaku Myoho (H2 p. 15–16): alcance
// 10+2/Espírito, tamanho 2m/Espírito, +1 dano, 10 Pontos de Saúde,
// 1 PS por efeito; zerar perde 1 Vigor (e 3 Vitalidade) e reinicia.
export function planoKujakuMyoho(espirito) {
  const n = Math.max(0, Math.floor(dec(espirito)));
  return { alcanceMetros: 10 + 2 * n, tamanhoMaximoMetros: 2 * n,
    danoAdicional: 1, pontosSaude: 10, custoSaudeEfeito: 1,
    vigorPerdidoAoZerar: 1, vitalidadePerdidaAoZerar: 3 };
}

// Voo (H2 p. 16): +10m, perícia Voo = Espírito, custo 4; Nv 7
// toque e +4 de chakra para um 2º alvo.
export function planoKujakuVoo(espirito) {
  return { deslocamentoExtraMetros: 10,
    periciaVoo: Math.max(0, Math.floor(dec(espirito))),
    custoChakra: 4, custoChakraSegundoAlvoNv7: 4 };
}

// Cura (H2 p. 16–17): Vitalidade/rodada = nível + 1/2 Medicina
// (cima), +1 Perito: Medicina, +1 Perícia Inata: Medicina;
// 1 rodada cura sangramento; custo 2 PS + chakra = nível usado;
// não pode usar em si mesmo.
export function planoKujakuCura(nivel, medicina, opcoes = {}) {
  const { perito = false, inata = false } = opcoes ?? {};
  const n = Math.max(0, Math.floor(dec(nivel)));
  return { vitalidadePorRodada: n
      + Math.ceil(Math.max(0, dec(medicina)) / 2)
      + (sim(perito) ? 1 : 0) + (sim(inata) ? 1 : 0),
    curaSangramentoRodadas: 1, custoSaude: 2, custoChakra: n,
    emSiMesmo: false };
}

// Saimin (H2 p. 17): Dif 8+nível+1/2 Inteligência, 1 alvo por vez,
// custo 1 PS + 3 chakra, sem contato visual.
export function planoKujakuSaimin(nivel, inteligencia) {
  return { difResistencia: 8 + Math.max(0, Math.floor(dec(nivel)))
      + Math.max(0, dec(inteligencia)) / 2,
    alvosMaximos: 1, custoSaude: 1, custoChakra: 3,
    contatoVisual: false };
}

// Sacrifício (H2 p. 17): pagando 1 PS, +1 dano base (+2 no Nv 8)
// e +1 na dificuldade do efeito Kujaku Myoho.
export function planoKujakuSacrificio(nivel) {
  return { custoSaude: 1,
    danoBaseExtra: (dec(nivel)) >= 8 ? 2 : 1, bonusDif: 1 };
}

// Gen'ei (H2 p. 17–18): custo 0; morrendo na cena, volta como
// espírito após 2 turnos, perdendo 10 de chakra por turno.
export function planoKujakuGenei() {
  return { custoChakra: 0, voltaAposTurnos: 2,
    chakraPerdidoPorTurno: 10 };
}

// v3.52.0 (Onda 43) lote 33 — contas fechadas (leitura; executor
// segue assistido/mesa). Demolição (H2 p. 19): ignora 2 de dureza
// de objeto/barreira (Bakuton 7: 3); Nv 2 (Bakuton 8) também corpo.
export function planoDemolicao(nivelBakuton, nivelAptidao = 1) {
  const n = Math.max(0, Math.floor(dec(nivelBakuton)));
  return { ignoraDureza: n >= 7 ? 3 : 2,
    ignoraDurezaCorpo: n >= 8 && (dec(nivelAptidao)) >= 2,
    preRequisitoBakuton: 5 };
}

// Jiraiken (H2 p. 19–20): esfera raio = Espírito, dano nível +
// 1/2 Espírito + 2, custo = nível, área metade (integral opcional
// a partir do Bakuton 4); sem custo (Bakuton 2): dano metade, sem
// área e sem acumulação.
export function planoJiraiken(nivel, espirito,
  opcoes = {}) {
  const { semCusto = false, danoIntegralArea = false } = opcoes ?? {};
  const n = Math.max(0, Math.floor(dec(nivel)));
  const e = Math.max(0, Math.floor(dec(espirito)));
  const dano = n + e / 2 + 2;
  if (sim(semCusto) && n >= 2)
    return { raioMetros: 0, dano: dano / 2, danoArea: 0, custoChakra: 0 };
  return { raioMetros: e, dano,
    danoArea: sim(danoIntegralArea) && n >= 4 ? dano : dano / 2,
    custoChakra: n };
}

// Bakushou uso (H2 p. 20–21): custo = nível; parcial contra
// corpo-a-corpo/distância; movimento p/ redirecionar projétil com
// dano <= dureza (nível + 1/2 Espírito, planoBakushou).
export function planoBakushouUso(nivel, espirito, danoRecebido = null) {
  const { dureza } = planoBakushou(nivel, espirito);
  return { dureza,
    custoChakra: Math.max(0, Math.floor(dec(nivel))),
    acaoDefesa: "parcial",
    podeRedirecionar: danoRecebido !== null
      && (dec(danoRecebido)) <= dureza,
    acaoRedirecionar: "movimento" };
}

// Arsenal Completo (H2 p. 22–23): arsenal de 1 ou 2 compartimentos
// gera infinitas armas desse tamanho, 1 chakra/arma, ação parcial;
// Destreza 12: +1 Dano de Arma e só ele empunha sem penalidade.
export function planoArsenalCompleto(compartimentos, destreza) {
  const forte = (dec(destreza)) >= 12;
  return { compartimentos: Math.min(2,
      Math.max(1, Math.floor(dec(compartimentos, 1)))),
    custoChakraArma: 1, acao: "parcial",
    danoArmaBonus: forte ? 1 : 0, soEleSemPenalidade: forte };
}

// Mestre de Manobras (H2 p. 22–23): 2 aptidões de manobra por
// compra, até 3 compras, só utilizáveis armado.
export function planoMestreDeManobras(compras) {
  return { aptidoesManobra: 2 * Math.min(3,
      Math.max(0, Math.floor(dec(compras)))),
    comprasMaximas: 3, soArmado: true };
}

// Acuidade Perfeita (H2 p. 22): toda arma conta acurada; Destreza
// no lugar da Força no cálculo de dano com arma acurada.
export function planoAcuidadePerfeita(forca, destreza) {
  return { atributoDano: "destreza",
    valorDano: Math.max(0, Math.floor(dec(destreza))),
    todaArmaAcurada: true };
}

// v3.53.0 (Onda 44) lote 34 — contas fechadas (leitura; executor
// segue assistido/mesa). Arte de Combate (H2 p. 24): pré-req Arte 2,
// Perito/Inata: Arte gratuitas, dobro de Ryos no Sustento (Arte).
export function planoArteDeCombate(ryosSustento = 0) {
  return { preRequisitoArte: 2,
    aptidoesGratuitas: ["peritoArte", "periciaInataArte"],
    ryosSustento: 2 * Math.max(0, Math.floor(dec(ryosSustento))) };
}

// Desenhos Rastreadores (H2 p. 25–26): 1 desenho até o nível de
// Arte, 20m/desenho, 5 turnos, varredura 5 rodadas, custo 2;
// evolução Nv 7: 50m, varredura 2 turnos, custo 7, alvo sem testes.
export function planoDesenhosRastreadores(nivelPoder, arte) {
  const evol = (dec(nivelPoder)) >= 7;
  return { desenhos: Math.max(0, Math.floor(dec(arte))),
    alcanceMetros: evol ? 50 : 20, duracaoTurnos: 5,
    varreduraRodadas: evol ? 2 : 5, custoChakra: evol ? 7 : 2,
    alvoTesta: !evol };
}

// Névoa de Tinta (H2 p. 26): completa, custo 5; Furtividade livre
// sem cobertura e sem ataque oportuno (acaba sem cobertura no
// próximo turno ou ao agir ofensivamente — mesa).
export function planoNevoaDeTinta() {
  return { acao: "completa", custoChakra: 5, furtividadeAcao: "livre",
    semCobertura: true, ataqueOportuno: false };
}

// Selamento de Tinta (H2 p. 26–27): completa, 1 rodada, Arte Dif 21,
// custo 2× nível do Poder, alcance 1m; Nv 10: movimento imediato.
// Retirar: Fuuinjutsu = nível de quem selou, completa, mesmo custo.
export function planoSelamentoDeTinta(nivelPoder) {
  const n = Math.max(0, Math.floor(dec(nivelPoder)));
  const evol = n >= 10;
  return { acao: evol ? "movimento" : "completa",
    rodadas: evol ? 0 : 1, difArte: 21, custoChakra: 2 * n,
    alcanceMetros: 1, retirarFuuinjutsu: n, retirarAcao: "completa" };
}

// Pergaminho da Super Besta (H2 p. 27–28): pré-req Sumi Ninpou 4,
// 1×/cena, 1 ou 2 Desenhos Vivos (Vit 1, sem chakra), custo 2× nível.
export function planoPergaminhoSuperBesta(nivelUsado, desenhos = 1) {
  const n = Math.max(0, Math.floor(dec(nivelUsado)));
  return { usosPorCena: 1,
    desenhos: Math.min(2, Math.max(1, Math.floor(dec(desenhos, 1)))),
    vitalidade: 1, chakra: 0, custoChakra: 2 * n,
    preRequisitoSumiNinpou: 4 };
}

// Sumi Bushin (H2 p. 29): 1 chakra/clone; só 1 clone = sem
// penalidade de precisão em CC/Esquiva; Henge livre ao criar.
export function planoSumiBushin(clones = 1) {
  const c = Math.max(0, Math.floor(dec(clones)));
  return { custoChakra: c, penalidadePrecisao: c !== 1,
    hengeAcao: "livre" };
}

// v3.54.0 (Onda 45) lote 35 — contas fechadas (leitura; executor
// segue assistido/mesa). Resistência Insaciável (H2 p. 30): dureza
// de corpo 1 (Vigor 10: 2; Vigor 14: 3), todos os tipos de dano.
export function planoResistenciaInsaciavel(vigor) {
  const v = dec(vigor);
  return { durezaCorpo: v >= 14 ? 3 : v >= 10 ? 2 : 1,
    todosTiposDano: true };
}

// Ingestão de Chakra (H2 p. 30–31): pré-req Espírito 1, vítima
// Indefeso, padrão/concentração, drena 1/4 Espírito (cima)/turno;
// teto 1/2 do chakra total por 24h; parcial: 2 chakra = 1 Vit.
export function planoIngestaoChakra(espirito, chakraTotal) {
  return { preRequisitoEspirito: 1, exigeIndefeso: true,
    acao: "padrao", duracao: "concentracao",
    drenaPorTurno: Math.ceil(Math.max(0, dec(espirito)) / 4),
    tetoArmazenado: Math.max(0, dec(chakraTotal)) / 2,
    horasArmazenado: 24, custoChakraPorVitalidade: 2,
    acaoCurar: "parcial" };
}

// Rakanken (H2 p. 31): pré-req Força 4/Ingestão/Lutador, Punho de
// Ferro grátis; livre chakra = 1/2 Força → +4 Força/3 turnos;
// Ingestão de Força: mesmo custo, Grande 250kg–2t por cena;
// Supressão exige Força 6.
export function planoRakanken(forca) {
  const custo = Math.max(0, dec(forca)) / 2;
  return { preRequisitoForca: 4, aptidaoGratuita: "punhoDeFerro",
    acao: "livre", custoChakra: custo, bonusForca: 4,
    duracaoTurnos: 3, ingestaoForcaCustoChakra: custo,
    ingestaoForcaTamanho: "grande", levantaKgMin: 250,
    levantaKgMax: 2000, ingestaoForcaDuracao: "cena",
    supressaoForcaMinima: 6 };
}

// Terra Insaciável (H2 p. 31–32): pré-req Ingestão/Doton 6/
// Barreira 3, Barreira Nv 6 grátis; drena 1/4 Espírito (livro sem
// arredondamento) no início do turno do preso, abaixo de zero ok;
// Prisão Indestrutível 1×/turno parcial, 1×/barreira; só Doton.
export function planoTerraInsaciavel(espirito) {
  return { preRequisitoDoton: 6, preRequisitoBarreira: 3,
    barreiraGratuitaNivel: 6,
    drenaPorTurno: Math.max(0, dec(espirito)) / 4,
    momentoDreno: "inicioTurnoAlvo", podeAbaixoDeZero: true,
    prisaoVezesPorTurno: 1, prisaoAcao: "parcial",
    prisaoUsosPorBarreira: 1, soDotonElemental: true };
}

// Cortina de Poeira (H2 p. 32): Nv 4, parcial com Tremor (CC),
// custo 1/2 nível do Tremor, turnos = nível do Poder, Névoa Nv 2.
export function planoCortinaPoeira(nivelTremor, nivelPoder) {
  return { nivelEfeito: 4, acao: "parcial", teste: "CC",
    custoChakra: Math.max(0, dec(nivelTremor)) / 2,
    duracaoTurnos: Math.max(0, Math.floor(dec(nivelPoder))),
    segueNevoaNivel: 2 };
}

// Golem de Terra Insaciável (H2 p. 32): Nv 7, movimento, sem
// selos; ataque corporal drena 1/4 Espírito disperso; Nv 10
// Enorme, comandos livres.
export function planoGolemTerraInsaciavel(espirito, nivel) {
  const evol = (dec(nivel)) >= 10;
  return { nivelEfeito: 7, acao: "movimento", selos: false,
    drenaPorAtaqueCorporal: Math.max(0, dec(espirito)) / 4,
    chakraDisperso: true, evolucaoNv10: evol,
    tamanhoEnorme: evol, comandoLivre: evol };
}

// v3.55.0 (Onda 46) lote 36 — contas fechadas (leitura; executor
// segue assistido/mesa). Seis Braços (H2 p. 33): pré-req Destreza 4,
// 4 braços extras (3/lado), selos com 1 mão livre/lado, combate
// conta 2 braços, Especialista em 2 opções, Kinobori sem chakra.
export function planoSeisBracos() {
  return { preRequisitoDestreza: 4, bracosExtras: 4, bracosPorLado: 3,
    maosLivresPorLadoSelos: 1, bracosCombate: 2,
    especialistaOpcoes: 2, kinoboriCustoChakra: 0 };
}

// Ouro Pegajoso (H2 p. 33–34): pré-req Espírito 8/Kumo Ninpou 4,
// Criar Arma Nv 2 grátis c/ evoluções, arcos longo/composto,
// +1 dano e +2 Dureza; fundir no suor não consome chakra.
export function planoOuroPegajoso() {
  return { preRequisitoEspirito: 8, preRequisitoKumoNinpou: 4,
    criarArmaGratuitoNivel: 2, arcos: ["longo", "composto"],
    bonusDano: 1, bonusDureza: 2, custoFundirChakra: 0 };
}

// Olho de Aranha (H2 p. 34): pré-req Percepção 12/Espírito 8,
// ativar/manter parcial 1 chakra, Perito visual 1 chakra/teste,
// Mira Apurada com Grau de Dano mínimo 2.
export function planoOlhoDeAranha() {
  return { preRequisitoPercepcao: 12, preRequisitoEspirito: 8,
    acaoAtivarManter: "parcial", custoChakra: 1,
    custoChakraPorTesteVisual: 1, grauDanoMinimoMiraApurada: 2 };
}

// Kumo Soukei (H2 p. 37): pré-req Kumo Ninpou 1, padrão, custo 1,
// círculo 30m + 3m/Espírito de diâmetro; visão de chakra passa com
// metade do deslocamento; duração contínua.
export function planoKumoSoukei(espirito) {
  return { preRequisitoKumoNinpou: 1, acao: "padrao", custoChakra: 1,
    diametroMetros: 30 + 3 * Math.max(0, dec(espirito)),
    fracaoDeslocamentoVisaoChakra: 0.5, duracao: "continua" };
}

// Kumo Sausei Tekunikku (H2 p. 37–38): pré-req Kumo Ninpou 1,
// parcial, custo 0, permanente, exige Usar Arma; com flechas o
// alcance não é reduzido.
export function planoKumoSausei() {
  return { preRequisitoKumoNinpou: 1, acao: "parcial", custoChakra: 0,
    duracao: "permanente", exigeUsarArma: true,
    flechaSemReducaoAlcance: true };
}

// Kyodaigumo (H2 p. 36–37): pré-req Kuchiyose 6 (Aranhas), até
// Imenso; Chuva de Aranhas: padrão dela + movimento do invocador,
// 4 grupos de 10, 1 Vit, dano NC −3, alvo flanqueado.
export function planoKyodaigumo(nc) {
  return { preRequisitoKuchiyose: 6, tamanhoMaximo: "imenso",
    chuvaAcaoKyodaigumo: "padrao", chuvaAcaoInvocador: "movimento",
    grupos: 4, aranhasPorGrupo: 10, vitalidadeGrupo: 1,
    danoGrupo: Math.max(0, Math.floor(dec(nc))) - 3,
    alvoFlanqueado: true };
}

// v3.56.0 (Onda 47) lote 37 — contas fechadas (leitura; executor
// segue como está). Infligir Medo (H2 p. 39–40): Nv 2, padrão,
// custo = nível usado, Dif comum −2 (1 alvo; −1 −1/alvo extra),
// Assustado 2 rodadas (Nv 5 Amedrontado, Nv 7 Aterrorizado);
// quem falha fica imune até o fim da cena.
export function planoInfligirMedo(nivelUsado, alvos = 1) {
  const nivel = Math.max(0, Math.floor(dec(nivelUsado)));
  const n = Math.max(1, Math.floor(dec(alvos, 1)));
  return { nivelEfeito: 2, acao: "padrao", custoChakra: nivel,
    ajusteDif: -(n + 1),
    condicao: nivel >= 7 ? "aterrorizado"
      : nivel >= 5 ? "amedrontado" : "assustado",
    duracaoRodadas: 2, imuneAposFalhaCena: true };
}

// Braços de Serpente (H2 p. 40): Nv 4, parcial, custo 4, arma longa
// simples alcance 6m/dano 3, sem selos, contínua, Acuidade aplica.
export function planoBracosDeSerpente() {
  return { nivelEfeito: 4, acao: "parcial", custoChakra: 4,
    alcanceMetros: 6, danoArma: 3, selos: false,
    duracao: "continua", acuidade: true };
}

// Possessão da Serpente Branca (H2 p. 41): pré-req Ocultismo 2/
// Espírito 2, +1 compartimento no estômago (item até 1), sem
// penalidade 4 em vez de 3, Kawarimi parcial sem deslocar; Nv 2
// (Ocultismo/Medicina 10): Corpo Esguio e +1 uso de Kawarimi.
export function planoPossessaoSerpenteBranca() {
  return { preRequisitoOcultismo: 2, preRequisitoEspirito: 2,
    compartimentoExtra: 1, compartimentoItemMaximo: 1,
    compartimentosSemPenalidade: 4, kawarimiAcao: "parcial",
    kawarimiDesloca: false, nivel2PreRequisitoOcultismo: 10,
    nivel2PreRequisitoMedicina: 10, nivel2CorpoEsguio: true,
    nivel2UsosKawarimiExtras: 1 };
}

// Yamata no Jutsu (H2 p. 41–42): pré-req Ocultismo 11/Possessão/
// Hebi Ninpou 5, movimento, contínua, Enorme/Dureza 1/custo 5
// (Nv 2: Ocultismo 15/Hebi 7/Possessão 2, Imenso/Dureza 2/custo 7);
// só Hebi Ninpou, sem selos.
export function planoYamataNoJutsu(nivel = 1) {
  const nv2 = (dec(nivel, 1)) >= 2;
  return { preRequisitoOcultismo: 11, preRequisitoHebiNinpou: 5,
    acao: "movimento", duracao: "continua",
    tamanho: nv2 ? "imenso" : "enorme",
    durezaCorpo: nv2 ? 2 : 1, custoChakra: nv2 ? 7 : 5,
    soHebiNinpou: true, selos: false };
}

// Sōjasōsai no Jutsu (H2 p. 42): pré-req Hebi Ninpou 5, padrão,
// custo 10, toque/adjacente, CC vs Defesa, 2 rodadas agarrado;
// clone/alvo errado = Atordoado até o fim da cena, sem Clone
// Verdadeiro.
export function planoSojasosai() {
  return { preRequisitoHebiNinpou: 5, acao: "padrao", custoChakra: 10,
    alcance: "toque", teste: "CC vs Defesa", duracaoRodadas: 2,
    cloneOuAlvoErrado: "atordoadoFimCena", cloneVerdadeiro: false };
}

// v3.57.0 (Onda 48) lote 38 — contas fechadas (leitura; executor
// segue como está). Usar Armas de Jashin (H2 p. 43–44): Ocultismo
// 4/Força 4, preço 50–100 Ryos (mestre); lança +1/crít 14/dureza
// 20, Sucção (Força 8) 1 sangramento em grau 3; foice +2/6m/crít
// 14/2 comp./dureza 30/Força 10, Derrubar/Agarrar sem penalidade,
// Puxar movimento.
export function planoUsarArmasJashin() {
  return { preRequisitoOcultismo: 4, preRequisitoForca: 4,
    precoRyosMinimo: 50, precoRyosMaximo: 100,
    lanca: { danoArma: 1, criticoMinimo: 14, compartimentos: 1,
      dureza: 20, preRequisitoForca: 4, succaoPreRequisitoForca: 8,
      succaoGrauDano: 3, succaoSangramento: 1 },
    foice: { danoArma: 2, alcanceMetros: 6, criticoMinimo: 14,
      compartimentos: 2, dureza: 30, preRequisitoForca: 10,
      manobrasSemPenalidade: ["derrubar", "agarrar"],
      puxarAcao: "movimento" } };
}

// Ritual de Conexão (H2 p. 44–45): Ocultismo 8, variações corpo/
// boneco; sangue com 13 nos dados (12 com margem de crítico 13),
// grau 3 sem sangramento; Ritual Rápido movimento, sem ataque livre.
export function planoRitualConexaoJashin() {
  return { preRequisitoOcultismo: 8, variacoes: ["corpo", "boneco"],
    sangueResultadoDados: 13, sangueComMargemCritico13: 12,
    grauDanoSangue: 3, sangramentoSangue: false,
    ritualRapidoAcao: "movimento",
    ataqueLivreAposRitualRapido: false };
}

// Imortalidade (H2 p. 44–45): Vigor 10, imune Morrendo, combate
// Vit 0..−20, −21 decapitado vivo, Duro de Matar em críticos, cura
// de membros 1 dia/Iryou 8 (ou Costura de Membros Jiongu).
export function planoImortalidadeJashin() {
  return { preRequisitoVigor: 10, imuneMorrendo: true,
    vitalidadeMinimaCombate: -20, vitalidadeDecapitado: -21,
    duroDeMatarContraCriticos: true, curaMembrosDias: 1,
    curaMembrosIryouNinpou: 8 };
}

// Combatente Sádico (H2 p. 45): Ocultismo 12, 1 de 2 técnicas
// (Bastião Insano/Avanço Ofensivo); 2ª compra Ocultismo 16 pega a outra.
export function planoCombatenteSadico(compras = 1) {
  return { preRequisitoOcultismo: 12, opcoes: 2,
    tecnicas: Math.min(2, Math.max(1, Math.floor(dec(compras, 1)))),
    segundaCompraPreRequisitoOcultismo: 16 };
}

// Conexão-Corpo/Boneco (H2 p. 45–47): completa, custo 4, alcance
// 10m + 2m/Ocultismo, círculo 1m, sem selos, 1º turno livre e
// seguintes padrão, ignora Dureza de Corpo; boneco 1 comp.,
// absorção Mecanismos×3.
export function planoConexaoJashin(ocultismo, variacao = "corpo", mecanismos = 0) {
  const boneco = variacao === "boneco";
  return { acao: "completa", custoChakra: 4,
    alcanceMetros: 10 + 2 * Math.max(0, Math.floor(dec(ocultismo))),
    circuloDiametroMetros: 1, selos: false,
    primeiroTurnoAcao: "livre", turnosSeguintesAcao: "padrao",
    ignoraDurezaCorpo: true,
    bonecoCompartimentos: boneco ? 1 : null,
    bonecoAbsorcao: boneco
      ? 3 * Math.max(0, Math.floor(dec(mecanismos))) : null };
}

// Pontos Vitais (H2 p. 47): Medicina 6, padrão, custo 0, grau mín.
// 2 + 1 sangramento em ambos, 1×/ritual, só em si mesmo.
export function planoPontosVitaisJashin() {
  return { preRequisitoMedicina: 6, acao: "padrao", custoChakra: 0,
    grauDanoMinimo: 2, sangramento: 1, usosPorRitual: 1 };
}

// Bastião Insano (H2 p. 47): Vigor 8/Ocultismo 12, parcial, custo
// 0, inimigos −2 p/ acertar outro alvo até fim do combate, só 1
// aliado ativo (2º uso cancela o 1º).
export function planoBastiaoInsano() {
  return { preRequisitoVigor: 8, preRequisitoOcultismo: 12,
    acao: "parcial", custoChakra: 0,
    penalidadeAcertarOutroAlvo: -2, maximoAliadosAtivos: 1 };
}

// Avanço Ofensivo (H2 p. 47–48): CC 16, parcial, custo 0, Investida
// com ambas as armas Jashin +1 dano/+0,5 grau; defesa bem-sucedida
// = Defesa Debilitada −2 até o fim do próximo turno do usuário.
export function planoAvancoOfensivo() {
  return { preRequisitoCombateCorporal: 16, acao: "parcial",
    custoChakra: 0, bonusDano: 1, bonusGrauDano: 0.5,
    defesaDebilitada: -2 };
}

// v3.58.0 (Onda 49) lote 39 — contas fechadas (leitura; executor
// segue como está). Sensibilidade Auditiva (H2 p. 48–49): Percepção
// 4, imune a exclusivo de Ototon, acesso a Osekkai; Rastrear 8
// Sensor Limitado (Audição), Rastrear 12 contínua sem custo.
export function planoSensibilidadeAuditiva() {
  return { preRequisitoPercepcao: 4, imuneExclusivoOtoton: true,
    acessoOsekkai: true, sensorRastrearMinimo: 8,
    sensorContinuoRastrearMinimo: 12, sensorContinuoCustoChakra: 0 };
}

// Tubos de Ar (H2 p. 49): Destreza 6, alcance Médio 10m + 2m por
// Espírito, dano base +2, sem selos exceto exclusivos; Fuuton 1
// grátis, Canhão pelo nível de Ototon; Ataque Duplo metade do dano
// p/ cima; entupido grau 4, retirar padrão. Não combina com
// Kyoumei Supika (H2 p. 48).
export function planoTubosDeAr(espirito, danoComum = 0) {
  return { preRequisitoDestreza: 6,
    alcanceMetros: 10 + 2 * Math.max(0, Math.floor(dec(espirito))),
    bonusDanoBase: 2, selos: false, selosExclusivos: true,
    fuutonGratis: 1, canhaoFuutonNivel: "ototon",
    ataqueDuploDano: Math.ceil(Math.max(0, dec(danoComum)) / 2),
    entupidoGrauDano: 4, retirarEntupimentoAcao: "padrao",
    combinaKyoumeiSupika: false };
}

// Kyoumei Supika (H2 p. 49–50): Acuidade e Destreza 6 ou Força 6;
// arma marcial leve +2/crít 15-16/1 comp./500 Ryo/dureza 25; com
// custo (= efeito, pago antes) defesa básica por ≤2 ainda aplica o
// efeito sem o dano de Golpear.
export function planoKyoumeiSupika(custoEfeito = 0) {
  return { preRequisitoDestreza: 6, preRequisitoForca: 6,
    danoArma: 2, criticoMinimo: 15, compartimentos: 1,
    precoRyos: 500, dureza: 25, margemDefesaAplicaEfeito: 2,
    custoChakra: Math.max(0, Math.floor(dec(custoEfeito))) };
}

// Reverberação (H2 p. 50): Ototon 5, exclusivo escolhido ganha
// Área circular de diâmetro máximo 6m; combina com o alto-falante.
export function planoReverberacao() {
  return { preRequisitoOtoton: 5, areaDiametroMaximoMetros: 6,
    combinaAltoFalante: true };
}

// Ototon (H2 p. 50–51): Curto 5m + 1m/Espírito, tamanho 1m/Esp.,
// Dif de resistência +1; exclusivo não se defende com Bloqueio/
// tampar ouvidos, surdo é imune, Tom Dominante não acumula.
export function planoOtoton(espirito) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  return { alcanceMetros: 5 + esp, tamanhoMetros: esp,
    bonusDifResistencia: 1,
    efeitosPermitidos: ["canhao", "orbe", "raio", "barreira",
      "ricochete", "coluna", "flechas", "soproDestrutivo",
      "correnteza", "missil", "ondaExplosiva"],
    efeitosExclusivos: ["sonsDeGuizo", "explosaoSonora", "badalarDoSino"],
    surdoImuneExclusivo: true, bloqueioContraExclusivo: false,
    acumulaExclusivos: false };
}

// Sons de Guizo (H2 p. 51): Nv 3 padrão custo = nível usado (0 por
// guizos/projéteis), 1 turno, camuflagem parcial 25% + defesa
// debilitada; Nv 6 total 50% + fintado; Nv 9 desprevenido; Vigor
// Dif padrão −2 livre no início do turno; 6 projéteis Dif 13.
export function planoSonsDeGuizo(nivelUsado) {
  const nivel = Math.max(0, Math.floor(dec(nivelUsado)));
  return { nivelEfeito: 3, acao: "padrao", custoChakra: nivel,
    duracaoTurnos: 1, chanceFalhaAtaque: nivel >= 6 ? 50 : 25,
    condicao: nivel >= 9 ? "desprevenido"
      : nivel >= 6 ? "fintado" : "defesaDebilitada",
    ajusteDifVigor: -2, removerAcao: "livre", projeteis: 6,
    projeteisDifVigor: 13, projeteisCustoChakra: 0, projeteisDano: 0 };
}

// Explosão Sonora (H2 p. 51–52): Nv 4 padrão custo 4, dano 2 grau
// 2d8 ignorando dureza de corpo/absorção + tonto, Vigor Dif −2;
// Nv 7 custo/dano = nível + surdo até fim do próximo turno do
// usuário; Nv 10 grau mín. 2, 3 acertos/cena surdo permanente.
export function planoExplosaoSonora(nivelUsado) {
  const nivel = Math.max(0, Math.floor(dec(nivelUsado)));
  const evoluido = nivel >= 7;
  return { nivelEfeito: 4, acao: "padrao",
    custoChakra: evoluido ? nivel : 4, dano: evoluido ? nivel : 2,
    dadosGrau: "2d8", grauMinimo: nivel >= 10 ? 2 : null,
    ignoraDurezaCorpo: true, ignoraAbsorcaoArmadura: true,
    ajusteDifVigor: -2, condicao: "tonto",
    surdoAteFimProximoTurnoUsuario: evoluido,
    acertosSurdezPermanente: nivel >= 10 ? 3 : null };
}

// Badalar do Sino (H2 p. 52): Nv 6 padrão, sem custo detalhado
// na descrição = nível usado (regra geral LB p. 86), Vigor
// Dif −2, impedido 1 turno; Nv 8 +atordoado; Nv 10 paralisado.
export function planoBadalarDoSino(nivelUsado) {
  const nivel = Math.max(0, Math.floor(dec(nivelUsado)));
  return { nivelEfeito: 6, acao: "padrao", custoChakra: nivel,
    ajusteDifVigor: -2,
    condicoes: nivel >= 10 ? ["paralisado"]
      : nivel >= 8 ? ["impedido", "atordoado"] : ["impedido"],
    duracaoTurnos: nivel >= 10 ? 2 : 1 };
}

// Osekkai (H2 p. 52): completa, alcance 10m, concentração, sem
// selos; sem custo detalhado = nível usado (LB p. 86).
export function planoOsekkai(nivelUsado = 1) {
  return { acao: "completa",
    custoChakra: Math.max(1, Math.floor(dec(nivelUsado)) || 1),
    alcanceMetros: 10,
    duracao: "concentracao", selos: false };
}

// Onsei Sousa (H2 p. 52–53): Ototon 1, padrão, custo 1, Dif
// 9 + Nv Ototon + ½ Arte; em pergaminho contínuo, máx. 18s.
export function planoOnseiSousa(nivelOtoton, arte = 0) {
  return { preRequisitoOtoton: 1, acao: "padrao", custoChakra: 1,
    dificuldade: 9 + Math.max(0, Math.floor(dec(nivelOtoton)))
      + Math.max(0, dec(arte)) / 2,
    duracao: "concentracao", pergaminhoDuracao: "continua",
    pergaminhoSegundosMaximo: 18 };
}

// v3.59.0 (Onda 50) lote 40 — contas fechadas (leitura; executor
// segue como está). Jiongu (H2 p. 53–57): Corpo de Fios +
// Ocultismo/Medicina 10 (alternativo Ocultismo 3 só com permissão
// do mestre), compra única, Canhão Nv 1, espaços nos Nv 1/2/4/6/8
// até 5, nível elemental = Jiongu, exige coração do elemento, sem
// benefícios p/ Jiongu (só p/ o elemental, com coração).
export function planoJiongu(nivel) {
  return { preRequisitoOcultismo: 10, preRequisitoMedicina: 10,
    preRequisitoAlternativoOcultismo: 3,
    alternativoExigePermissaoMestre: true, comprasMaximas: 1,
    espacosCoracao: espacosCoracaoJiongu(
      Math.max(0, Math.floor(dec(nivel)))),
    coracoesMaximos: 5, efeitoNivel1: "canhao",
    nivelPoderElemental: "jiongu", exigeCoracaoDoElemento: true,
    beneficiosParaJiongu: false };
}

// Extração/alojamento (H2 p. 55–56): janela 10 rodadas, Dif
// 9 + rodadas + falhas, crítico 15–16, falha crítica mata o
// coração, Medicina 10+ fora de combate/pressão = automático;
// alojar cena+1h (Corpo de Fios Nv 2: rodada completa), analisar
// natureza 1 rodada, pergaminho 1 compartimento.
export function planoExtracaoCoracao(opcoes = {}) {
  const { rodadasAposMorte = 0,
    falhas = 0, medicina = 0, emCombate = false,
    sobPressao = false } = opcoes ?? {};
  const n = (v) => Math.max(0, Math.floor(dec(v)));
  return { janelaRodadas: 10,
    dificuldade: 9 + n(rodadasAposMorte) + n(falhas),
    criticoMinimo: 15, falhaCriticaMataCoracao: true,
    sucessoAutomatico: n(medicina) >= 10 && !sim(emCombate) && !sim(sobPressao),
    alojarTempo: "cenaE1Hora",
    alojarTempoCorpoDeFiosNv2: "rodadaCompleta",
    pergaminhoCompartimentos: 1, analisarNaturezaRodadas: 1 };
}

// Perda/sobrevida (H2 p. 56): crítico mata 1 coração; Vit 0 perde
// corações = grau de dano (2 se dano fixo), volta a 1 Vit sem
// sangramento, até restar 1 (o último morre com a personagem).
export function planoPerdaCoracoes(opcoes = {}) {
  const { grauDano = 0, danoFixo = false } = opcoes ?? {};
  return { criticoCoracoesPerdidos: 1,
    vitZeroCoracoesPerdidos: sim(danoFixo) ? 2
      : Math.max(0, Math.floor(dec(grauDano))),
    retornaVitalidade: 1, sangramento: false,
    coracoesMinimosRestantes: 1 };
}

// Corpo de Fios (H2 p. 57–58): planoCorpoDeFios já existia no
// motor (tempo de alojamento) — reusado, sem duplicar.
// Chakra Expandido Jiongu (H2 p. 58): +10% de chakra total por
// coração com natureza além do 1º, teto 40% (5 corações); coração
// sem natureza não conta; cumpre "Chakra Expandido".
export function planoChakraExpandidoJiongu(coracoesComNatureza) {
  const c = Math.min(5, Math.max(0,
    Math.floor(dec(coracoesComNatureza))));
  return { preRequisitoJiongu: 1, preRequisitoOcultismo: 2,
    bonusPercentual: 10 * Math.max(0, c - 1),
    bonusPercentualMaximo: 40, cumpreChakraExpandido: true };
}

// Membros Esticáveis (H2 p. 58–59): parcial, custo 2, alcance
// 10m + 1m/Ocultismo; impedido/terra metade (não cumulativo);
// puxar movimento; ataque oportuno só até 1m.
export function planoMembrosEsticaveis(ocultismo) {
  const o = Math.max(0, Math.floor(dec(ocultismo)));
  return { preRequisitoOcultismo: 3, acao: "parcial", custoChakra: 2,
    alcanceMetros: 10 + o, alcanceReduzidoMetros: 5 + o / 2,
    reducaoCumulativa: false, puxarAcao: "movimento",
    ataqueOportunoMaximoMetros: 1 };
}

// Costura de Membros (H2 p. 59): parcial+3 remove sangramento;
// cena (1h)+10 restaura membro; em si na mesma cena = padrão.
export function planoCosturaDeMembros() {
  return { preRequisitoMedicina: 10, sangramentoAcao: "parcial",
    sangramentoCustoChakra: 3, restaurarTempo: "cena1Hora",
    restaurarCustoChakra: 10, emSiMesmaCenaAcao: "padrao" };
}

// Tentáculo de Fios (H2 p. 60–61): parcial, custo ½ Ocultismo p/
// cima, alcance 10m + 1m/Ocultismo (metade impedido/terra), dano
// arma +3 esmagamento, dureza 2 + Ocultismo, perseguir a 5m+,
// apertar livre 1×/turno dano fixo = Força, aumento completa +
// custo dobrado c/ adicionais até ½ Ocultismo, recolher livre.
export function planoTentaculoDeFios(ocultismo, opcoes = {}) {
  const { forca = 0 } = opcoes ?? {};
  const o = Math.max(0, Math.floor(dec(ocultismo)));
  return { acao: "parcial", custoChakra: Math.ceil(o / 2),
    alcanceMetros: 10 + o, alcanceReduzidoMetros: 5 + o / 2,
    bonusDanoArma: 3, tipoDano: "esmagamento", dureza: 2 + o,
    perseguirMinimoMetros: 5, apertarAcao: "livre",
    apertarVezesPorTurno: 1,
    apertarDanoFixo: Math.max(0, Math.floor(dec(forca))),
    aumentoAcao: "completa", aumentoCustoMultiplicador: 2,
    tentaculosAdicionaisMaximos: Math.floor(o / 2),
    recolherAcao: "livre" };
}

// Hasukonsutoraku (H2 p. 61–62): padrão, 1 chakra e ≥1 coração
// por criatura (Jiongu 2, 2+ corações ativos); Vit = ⅕ da máxima,
// chakra dividido por criaturas+1; desfazer livre corpo a corpo,
// sacrifício padrão volta a 1 Vit sem sangramento.
export function planoHasukonsutoraku(opcoes = {}) {
  const { quantidade = 1,
    vitalidadeMaxima = 0 } = opcoes ?? {};
  const q = Math.max(0, Math.floor(dec(quantidade)));
  return { preRequisitoJiongu: 2, preRequisitoCoracoesAtivos: 2,
    acao: "padrao", custoChakraPorCriatura: 1,
    coracoesMinimosPorCriatura: 1,
    vitalidadePorCriatura: Math.max(0, dec(vitalidadeMaxima)) / 5,
    divisorChakra: q + 1, desfazerAcao: "livre",
    sacrificioAcao: "padrao", sacrificioRetornaVitalidade: 1 };
}

// v3.60.0 (Onda 51) lote 41 — contas fechadas (leitura; executor
// segue como está). Jiton II (H2 p. 63): substitui o Jiton do H1,
// escolha Sakin/Satetsu, Genialidade com 5 aptidões e 1 Especial,
// hijutsu Peso do Ouro (Sakin) ou Marca de Ferro (Satetsu).
export function planoJitonII() {
  return { substituiJitonH1: true, vertentes: ["sakin", "satetsu"],
    genialidadeAptidoes: ["talentoNaturalNinpou", "tecnicaAvancada",
      "capacidade", "controlePerfeito", "instintoDeBatalha"],
    aptidoesEspeciaisMaximas: 1,
    hijutsuPorVertente: { sakin: "pesoDoOuro", satetsu: "marcaDeFerro" } };
}

// Peso do Ouro (H2 p. 63–64): Sakin 5, +1 Dif; 3/6/9 pontos =
// lento/fatigado/exausto (não deixa inconsciente); identificar
// Ocultismo Dif 18 ou Percepção Dif 20, ação livre (aliado padrão,
// visão de chakra automático); livrar padrão ou movimento + Escapar
// Dif 18; Defesa Energizada Espírito 14, Armada Espírito 16.
export function planoPesoDoOuro(pontos = 0) {
  const n = Math.max(0, Math.floor(dec(pontos)));
  return { preRequisitoSakin: 5, bonusDificuldade: 1,
    condicao: n >= 9 ? "exausto" : n >= 6 ? "fatigado"
      : n >= 3 ? "lento" : null,
    limiares: { lento: 3, fatigado: 6, exausto: 9 },
    deixaInconsciente: false, identificarOcultismoDif: 18,
    identificarPercepcaoDif: 20, identificarAcao: "livre",
    identificarAliadoAcao: "padrao", visaoChakraAutomatico: true,
    livrarAcao: "padrao", livrarAlternativaAcao: "movimento",
    livrarEscaparDif: 18, defesaEnergizadaEspirito: 14,
    defesaArmadaEspirito: 16 };
}

// Aplicar pó de ouro (H2 p. 63–64): 1 ponto/grau de dano (efeito sem
// chakra: 1/2 graus), Prisão de Areia 4 ao acertar; ataque dedicado
// 3 compartimentos/custo 3/padrão aplica 3 (Técnica Acelerada vale);
// barreira tocada 1 (2 se quebrada); armadura ativa grau<4 aplica
// 4−grau.
export function planoAplicarPoDeOuro(opcoes = {}) {
  const { grauDano = 0,
    gastaChakra = true } = opcoes ?? {};
  const g = Math.max(0, Math.floor(dec(grauDano)));
  return { pontosPorDano: gastaChakra ? g : Math.floor(g / 2),
    pontosPrisaoDeAreia: 4,
    ataqueDedicado: { compartimentos: 3, custoChakra: 3,
      acao: "padrao", pontos: 3, tecnicaAcelerada: true },
    pontosBarreira: 1, pontosBarreiraQuebrada: 2,
    pontosArmadura: Math.max(0, 4 - g) };
}

// Marca de Ferro (H2 p. 64): Satetsu 5, +1 dano; grau 3+ marca
// (Magnetismo Avançado Espírito 16: grau 2+ e acelerado não imune;
// super-acelerado segue imune); finta livre com Prestidigitação;
// desmarca após o ataque atraído.
export function planoMarcaDeFerro(espirito = 0) {
  const avancado = (dec(espirito)) >= 16;
  return { preRequisitoSatetsu: 5, bonusDano: 1,
    grauMinimoMarca: avancado ? 2 : 3, fintaAcao: "livre",
    fintaPericia: "prestidigitacao", aceleradoImune: !avancado,
    superAceleradoImune: true, desmarcaAposAtaque: true,
    magnetismoAvancadoEspirito: 16 };
}

// Sakin (H2 p. 65): alcance médio 10m + 2m/Espírito, tamanho até
// 1m/Espírito, dureza +2, vantagem Katon/Sabaku e desvantagem
// Suiton, Fuuton/Doton 1 grátis com Canhão pelo nível de Sakin,
// só Jiton/Fuuton/Doton, Areia Especial obrigatória, Sabaku sem
// Armadura de Areia/Pirâmide.
export function planoSakin(espirito = 0) {
  const e = Math.max(0, Math.ceil(dec(espirito)));
  return { alcanceMetros: 10 + 2 * e, tamanhoMaximoMetros: e,
    durezaAdicional: 2, vantagemContra: ["katon", "sabaku"],
    desvantagemContra: ["suiton"], fuutonDotonGratis: 1,
    canhaoNivel: "sakin",
    elementosPermitidos: ["jiton2", "fuuton", "doton"],
    areiaEspecialObrigatoria: true,
    sabakuExcluidos: ["armaduraDeAreia", "piramide"] };
}

// Armadura de Pó de Ouro (H2 p. 66): padrão, custo 3, sem selos,
// contínua; dureza 2 (+1 a cada nível ímpar além do 3, máx. 4), só
// quebra se ignorar metade+ da dureza, regenerar movimento + 1
// compartimento; deslocamento −10m (mín. 1m), Esquiva −3, falha
// automática Agilidade/Acrobacia/Furtividade; Nv 6 dispensar livre
// e revestir parcial.
export function planoArmaduraPoDeOuro(nivel = 3) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  return { acao: "padrao", custoChakra: 3, selos: false,
    dureza: Math.min(4, 2 + Math.max(0, Math.floor((n - 3) / 2))),
    durezaMaxima: 4, quebraSeIgnorarMetadeDureza: true,
    regenerarAcao: "movimento", regenerarCompartimentos: 1,
    reducaoDeslocamentoMetros: 10, deslocamentoMinimoMetros: 1,
    esquivaPrecisao: -3,
    falhaAutomatica: ["agilidade", "acrobacia", "furtividade"],
    dispensarAcao: n >= 6 ? "livre" : "movimento",
    revestirAcao: n >= 6 ? "parcial" : "padrao" };
}

// Ouro Reluzente (H2 p. 66–67): completa (padrão montar a esfera +
// movimento lançar), exige 1 Bomba Luminosa, Agilidade/Prontidão
// Dif padrão ou ofuscado 3 turnos; Nv 7 esfera com diâmetro comum
// do poder, Nv 10 cego no 1º turno. Dúvida 13 (Ricardo,
// 2026-12-26): sem custo detalhado = nível usado (LB p. 86),
// preso à faixa do efeito (Nv 4-10).
export function planoOuroReluzente(nivel = 4) {
  const n = Math.max(4, Math.min(10, Math.floor(dec(nivel)) || 4));
  return { acao: "completa", custoChakra: n, bombasLuminosas: 1,
    teste: "agilidadeOuProntidao", dificuldade: "padrao",
    ofuscadoTurnos: 3, esferaDiametroComumNv7: n >= 7,
    cegoPrimeiroTurno: n >= 10 };
}

// Satetsu (H2 p. 67): alcance/tamanho como Sakin, dano +1, vantagem
// Katon e desvantagem Suiton, Fuuton/Doton 1 grátis com Canhão pelo
// Satetsu, Areia Especial obrigatória, Sabaku sem Armadura de
// Areia/Terceiro Olho/Pirâmide (Areia Selada permitida).
export function planoSatetsu(espirito = 0) {
  const e = Math.max(0, Math.ceil(dec(espirito)));
  return { alcanceMetros: 10 + 2 * e, tamanhoMaximoMetros: e,
    danoAdicional: 1, vantagemContra: ["katon"],
    desvantagemContra: ["suiton"], fuutonDotonGratis: 1,
    canhaoNivel: "satetsu",
    elementosPermitidos: ["jiton2", "fuuton", "doton"],
    areiaEspecialObrigatoria: true,
    sabakuExcluidos: ["armaduraDeAreia", "terceiroOlho", "piramide"] };
}

// Manto de Areia de Ferro (H2 p. 67–68): padrão, contínua, 1 chakra
// por turno, dureza 1 e não quebra (ignorar dureza passa sem
// desfazer), 3 compartimentos utilizáveis, desfaz sem ≥1 no fim do
// turno, sem impeditivo de movimentação.
export function planoMantoAreiaDeFerro() {
  return { acao: "padrao", duracao: "continua", custoChakraPorTurno: 1,
    dureza: 1, quebra: false, compartimentos: 3,
    compartimentosMinimosFimTurno: 1, impeditivoMovimento: false };
}

// Membros de Ferro (H2 p. 68–69): exige Manto, padrão/sustentada, 1
// chakra + 1 compartimento por membro, Grande dano de arma 3
// energizado sem manobras especiais, moldar livre; Nv 6 asas (Voo =
// Espírito, asa dano −1), Nv 8 Enorme dano 4, Nv 10 dano 6.
export function planoMembrosDeFerro(nivel = 4) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  const danoArma = n >= 10 ? 6 : n >= 8 ? 4 : 3;
  return { preRequisitoManto: true, acao: "padrao",
    duracao: "sustentada", custoChakraPorMembro: 1,
    compartimentosPorMembro: 1,
    tamanho: n >= 8 ? "enorme" : "grande", danoArma,
    energizado: true, manobrasEspeciais: false, moldarAcao: "livre",
    asas: n >= 6, vooPericia: "espirito", asaDanoArma: danoArma - 1 };
}

// Areia de Ferro Venenosa (H2 p. 69): Venefício 12, duração 1 mês,
// 2 doses e 2 minutos por compartimento, só toque/corrente
// sanguínea (Guia Avançado p. 51), 1 tipo de veneno por vez (dois
// se anulam), 3 compartimentos formam o Manto envenenado.
export function planoAreiaFerroVenenosa() {
  return { preRequisitoVeneficio: 12, duracao: "1 mes",
    dosesPorCompartimento: 2, minutosPorCompartimento: 2,
    metodosContagio: ["toque", "correnteSanguinea"],
    tiposSimultaneos: 1, compartimentosParaManto: 3 };
}

// v3.61.0 (Onda 52) lote 42 — contas fechadas (leitura; executor
// segue como está). Kakuran Taijutsu (H2 p. 70): For/Des 12,
// Acrobacia 12, Ponto Cego, 1 das 2 Especiais do Tensai, finta
// livre com Acrobacia, anula Visão Acelerada (Intuição fica), Usar
// Arma p/ Espadas; Nv 2 (Acrobacia 14) anula a Maior + Akurobatto.
export function planoKakuranTaijutsu(nivel = 1) {
  const n2 = (dec(nivel)) >= 2;
  return { preRequisitoForcaOuDestreza: 12, preRequisitoAcrobacia: 12,
    preRequisitoPontoCego: true, aptidoesEspeciaisTensai: 2,
    fintaAcao: "livre", fintaPericia: "acrobacia",
    anulaVisaoAcelerada: true, anulaIntuicao: false,
    usarArmaEspadasSuperVibrantes: true, nivel2Acrobacia: 14,
    anulaVisaoAceleradaMaior: n2, permiteAkurobatto: n2 };
}

// Espadas Super-Vibrantes (H2 p. 70–71): leve corte +0 a +6, 10m,
// crítico 15–16, 7 itens/2 compartimentos, 20 Ryos cada (7 juntas
// 100); +1 dano/arma adicional; Raiton ignora 2 de dureza;
// Energizar em todas pagando uma vez; Acuidade se aplica.
export function planoEspadasSuperVibrantes(quantidade = 1,
    energizadaRaiton = false) {
  const q = Math.min(7, Math.max(1, Math.floor(dec(quantidade, 1))));
  return { categoria: "leve", tipo: "corte", danoArma: q - 1,
    alcanceMetros: 10, criticoMinimo: 15, itens: 7, compartimentos: 2,
    precoCadaRyos: 20, precoSeteRyos: 100,
    ignoraDureza: sim(energizadaRaiton) ? 2 : 0,
    energizarCustoUnico: true, acuidade: true };
}

// Akurobatto (H2 p. 71): Rank A, Kakuran Taijutsu 2 + Saque Rápido,
// padrão/pessoal/instantânea/custo 0, até 7 espadas; 3+ sem bônus
// de dano exceto Dano Extra; Ataque Giratório; sem outras armas.
export function planoAkurobatto(quantidade = 3) {
  const q = Math.max(0, Math.floor(dec(quantidade)));
  return { preRequisitoKakuranTaijutsu: 2, preRequisitoSaqueRapido: true,
    rank: "A", acao: "padrao", alcance: "pessoal",
    duracao: "instantanea", custoChakra: 0, espadasMaximas: 7,
    semBonusDano: q >= 3, excecaoDanoExtra: true,
    ataqueGiratorio: true, incompativelOutrasArmas: true };
}

// Jinton (H2 p. 71, 75): Espírito 12 + Doton/Fuuton/Katon 5; opção
// 1 Maximizar (Senju, só Jinton/Doton) + Elemento Natural: Terra,
// opção 2 Fissão + Apagar Presença; grátis 1 nível nos três com
// Canhão pelo Jinton; só esses elementos; não segue Ninpou.
export function planoJinton() {
  return { preRequisitoEspirito: 12,
    preRequisitoElemento: ["doton", "fuuton", "katon"],
    preRequisitoElementoNivel: 5,
    opcao1: ["jinton", "maximizar", "elementoNaturalTerra"],
    maximizarSoJintonDoton: true,
    opcao2: ["jinton", "fissao", "apagarPresenca"],
    niveisGratis: { doton: 1, fuuton: 1, katon: 1 },
    canhaoNivel: "jinton",
    elementosPermitidos: ["jinton", "doton", "fuuton", "katon"],
    segueNinpou: false, tecnicaUnica: "genkaiHakuriNoJutsu" };
}

// Elemento Natural: Terra (H2 p. 71): Doton 1, novos efeitos de
// Doton e +1 de dano base em todas as técnicas de Doton.
export function planoElementoNaturalTerra() {
  return { preRequisitoDoton: 1, bonusDanoBaseDoton: 1,
    novosEfeitosDoton: true };
}

// Apagar Presença (H2 p. 71–72): Sensor + Rastrear 10 diferencia
// assinaturas e mede chakra; Supressão (Suiton/Jinton 5) camuflagem
// total, detectar Rastrear Dif 9 + Espírito, exceções Detecção pelo
// Solo/Visão de Chakra, concentração única com Sensor/Redução de
// Peso; Alcance Progressivo (Rastrear 14): 2 min/20 rodadas imóvel
// e concentrado, 50m por nível de Rastrear.
export function planoApagarPresenca(espirito = 0, rastrear = 0) {
  const e = Math.max(0, Math.floor(dec(espirito)));
  const r = Math.max(0, Math.floor(dec(rastrear)));
  return { preRequisitoSensor: true, preRequisitoRastrear: 10,
    diferenciaAssinaturas: true, medeQuantidadeChakra: true,
    supressaoRequer: ["suiton5", "jinton5"], camuflagemTotal: true,
    detectarRastrearDif: 9 + e,
    excecoes: ["deteccaoPeloSolo", "visaoDeChakra"],
    concentracaoUnicaCom: ["sensor", "reducaoDePeso"],
    alcanceProgressivoRastrear: 14, alcanceProgressivoMinutos: 2,
    alcanceProgressivoRodadas: 20, alcanceProgressivoMetros: 50 * r };
}

// Fissão (H2 p. 72–73): Espírito 16/Vigor 8, movimento, 12 de
// Vitalidade, sem selos, alternativa ao Kawarimi (um só), 1×/cena,
// máx. 1 duplicata, metade de Vitalidade/Chakra p/ cada, −2 Vigor/
// Força/Atletismo nos dois, comunicação mental sem compartilhar
// técnica mental, morte não afeta a outra, contínua até o fim da
// cena, descanso longo restaura máximos, Comandar Parceiro.
export function planoFissao() {
  return { preRequisitoEspirito: 16, preRequisitoVigor: 8,
    acao: "movimento", custoVitalidade: 12, selos: false,
    alternativaKawarimi: true, kawarimiMaximo: 1, usosPorCena: 1,
    duplicatasMaximas: 1, fracaoVitalidadeChakra: 0.5,
    penalidadeTestes: { vigor: -2, forca: -2, atletismo: -2 },
    comunicacaoMental: true, tecnicaMentalCompartilhada: false,
    morteAfetaOutra: false, duracao: "continuaAteFimDaCena",
    descansoLongoRestauraMaximos: true, comandarParceiro: true,
    divisaoDanoParceiro: true };
}

// Redução de Peso (H2 p. 73): parcial, pessoal/toque, sustentada, 5
// chakra/alvo, Voo = Espírito, criatura alada, máx. pessoas = nível
// do poder, só o usuário sustenta, golpes físicos −2 dano base;
// Aumentar Velocidade +10m com concentração e contato mantido;
// opção 2 não evolui nem usa velocidade; Nv 8 objetos (toque, área
// diâmetro comum, custo 8) e Defender com Técnica parcial, metade
// do Espírito, LM +2, reduz o dano comum de Doton.
export function planoReducaoDePeso(nivel = 5, espirito = 0) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  const e = Math.max(0, Math.floor(dec(espirito)));
  return { acao: "parcial", alcance: "pessoalOuToque",
    duracao: "sustentada", custoChakraPorAlvo: 5,
    vooPericia: "espirito", criaturaAlada: true, pessoasMaximas: n,
    somenteUsuarioSustenta: true, danoBaseGolpesFisicos: -2,
    velocidadeDeslocamentoMetros: 10,
    velocidadeConcentracaoContato: true, opcao2Evolui: false,
    opcao2Velocidade: false, objetosNv8: n >= 8,
    objetosCustoChakra: 8, defenderAcao: "parcial",
    defenderCustoChakra: Math.ceil(e / 2), defenderTeste: "lm+2",
    defenderReduzDanoComumDoton: true };
}

// Adição de Peso (H2 p. 73–74): Elemento Natural: Terra, movimento,
// pessoal/toque, sustentada, custo "ver texto" — null; Socos
// Pesados custo do Pele de Pedra não consta aqui — null, dureza de
// corpo extra 1 (total 2; Nv 9 total 3 sem Bloqueio contra), Socos
// de Pedra dano de arma +5; Aumentar Peso custo 4, padrão/toque,
// teste CC, sem dano, Sobrepeso na cena enquanto sustentado;
// Sobrepeso −3m e −1 precisão mobilidade/Força/Agilidade, 1×/cena
// por alvo, cumulativo com excesso de compartimentos.
export function planoAdicaoDePeso(nivel = 6) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  return { preRequisitoElementoNaturalTerra: true, acao: "movimento",
    alcance: "pessoalOuToque", duracao: "sustentada", custoChakra: null,
    socosPesadosCustoChakra: null, durezaCorpoExtra: 1,
    durezaCorpoTotal: n >= 9 ? 3 : 2, socosPedraDanoArma: 5,
    aumentarPesoCustoChakra: 4, aumentarPesoAcao: "padrao",
    aumentarPesoTeste: "cc", aumentarPesoDano: 0,
    sobrepesoDeslocamentoMetros: -3, sobrepesoPrecisao: -1,
    sobrepesoTestes: ["mobilidade", "forca", "agilidade"],
    sobrepesoUmaVezPorCenaAlvo: true,
    sobrepesoCumulativoCompartimentos: true,
    bloqueioContraSocosPesados: n < 9 };
}

// Golem de Pedra (H2 p. 74): movimento, pessoal, contínua, sem
// selos, custo não consta no bloco — null; Grande (Nv 10 Enorme,
// comando livre/contínua), dobro da dureza comum, precisão −3 com
// tamanho, ataque corporal dano comum −2, Comandar Parceiro direto
// sem instruções, sem mente (imune Genjutsu/mental), controle
// sustentado (sem controle imóvel/objeto), 1 por vez, ações
// próprias, só técnicas de Doton pelo golem, Restaurar livre 1×.
export function planoGolemDePedra(nivel = 7) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  return { acao: "movimento", alcance: "pessoal", duracao: "continua",
    selos: false, custoChakra: null,
    tamanho: n >= 10 ? "enorme" : "grande",
    multiplicadorDurezaComum: 2, penalidadePrecisao: -3,
    danoAtaqueCorporal: "danoComum-2", comandarParceiro: true,
    instrucoesNecessarias: false, semMente: true,
    imuneGenjutsuMental: true, controleDuracao: "sustentada",
    semControle: "imovelObjeto", golemsControladosMaximos: 1,
    acoesProprias: ["padrao", "movimento", "ataqueOportuno"],
    tecnicasPeloGolem: ["doton"], restaurarAcao: "livre",
    restaurarUsosPorGolem: 1, comandoAcao: n >= 10 ? "livre" : "parceiro" };
}

// v3.62.0 (Onda 53) lote 43 — contas fechadas (leitura; executor
// segue como está). Kibaku Nendo (H2 p. 76–77): Arte 4, perícia-
// chave Arte p/ alcance/dano/Dif, longo 15+3/Arte, tamanho 2m/Arte,
// +2 dano em todo efeito, fraqueza Raiton, Bombas de Argila = nível
// usado (30/compartimento, preparo diário custo nulo; repor no dia
// ≈ cena, tempo a cargo do mestre), efeitos permitidos, Doton grátis
// 1 c/ Canhão pelo nível de Kibaku, 2º elemento no Espírito 10.
export function planoKibakuNendo(arte = 0) {
  const a = Math.max(0, Math.floor(dec(arte)));
  return { preRequisitoArte: 4, periciaChave: "arte",
    parametrosPorArte: ["alcance", "dano", "difResistencia"],
    alcanceMetros: 15 + 3 * a, tamanhoMetros: 2 * a,
    danoAdicional: 2, fraquezaElemental: "raiton",
    bombasPorEfeito: "nivelUsado", bombasPorCompartimento: 30,
    preparoDiarioCustoMaterial: 0, reporNoDiaCenas: 1,
    reporTempoMestre: true,
    efeitosPermitidos: { canhao: 1, orbe: 2, imergir: 2, flechas: 3,
      coluna: 4, nuvem: 4, missil: 5, ondaExplosiva: 5,
      inflamavel: 5, algemar: 6, meteoros: 9 },
    imergirMeios: ["terra", "argila"],
    inflamavelDetonaCom: ["katon", "kibakuNendo"],
    inflamavelNegadoPor: "raiton", dotonGratis: 1,
    canhaoDotonNivel: "kibakuNendo", segundoElementoEspirito: 10 };
}

// Montaria (H2 p. 77–78): Lidar com Animais 4 ou Ciências Naturais
// 6 ou Mecanismo 6, padrão/toque/contínua, custo 5 e argila 1+,
// dureza 0, absorção 8/Arte, Grande 2 pessoas, deslocamento
// 10+½Arte+mod. de tamanho, precisões do dono c/ tamanho, sem
// ataque/mente; material de explosão de efeito de nível ≤ o dela
// c/ bombas bastantes (explode e some). Viagem: metade do custo
// (livro não arredonda — metade exata) e permanente, restante ao
// entrar em combate. Nv 5 Enorme 5 pessoas e Voo = Arte (Perito/
// Inata: Arte valem).
export function planoMontariaKibaku(nivel = 2, arte = 0,
    modificadorTamanho = 0, viagem = false) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  const a = Math.max(0, Math.floor(dec(arte)));
  const m = Math.floor(dec(modificadorTamanho));
  const enorme = n >= 5;
  return { preRequisito: { lidarAnimais: 4, cienciasNaturais: 6,
      mecanismo: 6 },
    acao: "padrao", alcance: "toque",
    duracao: sim(viagem) ? "permanente" : "continua",
    custoChakra: sim(viagem) ? 2.5 : 5,
    custoRestanteCombate: sim(viagem) ? 2.5 : 0, custoArgilaMinimo: 1,
    dureza: 0, absorcao: 8 * a,
    tamanho: enorme ? "enorme" : "grande",
    pessoasMaximas: enorme ? 5 : 2,
    deslocamentoMetros: 10 + a / 2 + m, precisoesDoDono: true,
    ataca: false, semMente: true,
    materialExplosaoNivelMaximo: "nivelMontaria",
    materialExplosaoDestroi: true,
    vooPericia: enorme ? a : null,
    vooBeneficiaPeritoInataArte: enorme };
}

// Mina Explosiva (H2 p. 78–79): texto/toque/círculo/contínua, dano
// e Dif de ativação remota padrões do poder, argila = nível usado,
// tarja explosiva (LB p. 134) sem adição por quantidade, meta-
// aptidões (Potencializar gasta movimento na explosão), lançar exige
// kunai, ativação automática a 2m como remota até a distância comum
// do poder. Nv 6 múltiplas: completa, locais até o nível, 15m, sem
// kunai, 1 ativação remota/rodada, sem local ocupado, sem encadear.
export function planoMinaExplosiva(nivel = 3) {
  const n = Math.max(0, Math.floor(dec(nivel)));
  const multiplas = n >= 6;
  return { acao: "texto", alcance: "toque", area: "circulo",
    duracao: "continua", dano: "padraoPoder",
    difAtivacaoRemota: "padraoPoder", custoArgila: n,
    segueTarjaExplosiva: true, adicaoPorQuantidade: false,
    metaAptidoes: true, potencializarAcao: "movimento",
    lancarExigeKunai: !multiplas, ativacaoAutomaticaMetros: 2,
    ativacaoRemotaAte: "distanciaComumPoder",
    multiplasAcao: multiplas ? "completa" : null,
    multiplasLocaisMaximos: multiplas ? n : null,
    multiplasAlcanceMetros: multiplas ? 15 : null,
    ativacoesRemotasPorRodada: multiplas ? 1 : null,
    localOcupadoProibido: multiplas, detonacaoEncadeia: false };
}

// Boca de Moldagem (H2 p. 79–80): Arte 12 + Kibaku Nendo 6, ação
// completa c/ matéria-prima (qualquer argila/barro), Bombas =
// 2×Arte (+4 Perito: Arte, +4 Perícia Inata: Arte, cumuláveis);
// 1 compartimento de matéria-prima basta p/ 10 usos.
export function planoBocaDeMoldagem(arte = 0, peritoArte = false,
    inataArte = false) {
  const a = Math.max(0, Math.floor(dec(arte)));
  return { preRequisitoArte: 12, preRequisitoKibakuNendo: 6,
    acao: "completa",
    bombasCriadas: 2 * a + (sim(peritoArte) ? 4 : 0) + (sim(inataArte) ? 4 : 0),
    materiaPrima: "qualquerArgilaOuBarro",
    compartimentoMateriaPrimaUsos: 10 };
}

// Nendo Bunshin (H2 p. 80): Clone + Kibaku Nendo 1, padrão/pessoal/
// contínua, 1 chakra por clone e argila 1+, material e ponto de
// ativação de qualquer efeito Kibaku c/ bombas mínimas dentro
// (destrói o clone, exceto Algemar); Raiton dissipa sem explodir.
export function planoNendoBunshin(quantidade = 1) {
  const q = Math.max(0, Math.floor(dec(quantidade)));
  return { preRequisitoClone: true, preRequisitoKibakuNendo: 1,
    acao: "padrao", alcance: "pessoal", duracao: "continua",
    custoChakra: q, custoArgilaMinimoPorClone: 1,
    materialPontoAtivacao: true, destruidoAoAtivar: true,
    excecaoAlgemar: true, dissipadoPorRaitonSemExplodir: true };
}

// v3.63.0 (Onda 54) lote 44 — contas fechadas (leitura; executor
// segue como está). Kuchiyose: Doninha (H2 p. 80–81): até Médio,
// Agi/Esp/Des, Fuuton, foices (corte), Usar Arma só Foice.
export function planoKuchiyoseDoninha() {
  return { tamanhoMaximo: "medio",
    atributosPrincipais: ["agi", "esp", "des"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    poderes: ["fuuton"], tecnicas: ["kirikiriMai"],
    tiposAtaque: [{ nome: "foices", tipoDano: "corte" }],
    usarArmaSomente: "foice" };
}

// Kirikiri Mai (H2 p. 80–82): Kuchiyose 6 (Doninhas)+Fuuton 6+
// Potencializar, completa/instantânea, alcance da técnica; custo
// invocação (invocador) + efeito (criatura); doninha NC 12+ Médio;
// técnica à distância, instantânea, ação máx. padrão, mesmo limite
// (Nv 6 ↔ NC 12); 3 bônus Potencializar + 0,5 grau (LB p. 74);
// para no ponto final, entra em combate depois; 1×/cena mesmo c/ 2.
export function planoKirikiriMai() {
  return { preRequisitoKuchiyoseDoninhas: 6, preRequisitoFuuton: 6,
    preRequisitoPotencializar: true, acao: "completa",
    alcance: "tecnicaUsada", duracao: "instantanea",
    custoInvocacaoQuemPaga: "invocador",
    custoEfeitoQuemPaga: "criatura", ncMinimoDoninha: 12,
    tamanhoDoninha: "medio", tecnicaAlcance: "distancia",
    tecnicaDuracao: "instantanea", tecnicaAcaoMaxima: "padrao",
    mesmoLimitePoder: true, exemploLimite: { nivelEfeito: 6, nc: 12 },
    bonusPotencializar: 3, grauDanoAdicional: 0.5,
    paraNoPontoFinal: true, entraEmCombateDepois: true,
    usosPorCena: 1 };
}

// Kuchiyose: Marisco (H2 p. 82): unitário 1/cena, Int/Esp/Vig, sem
// poder, batida de corpo (esmagamento); Hozuki só comum, restrito
// só sem outro clã/hijutsu.
export function planoKuchiyoseMarisco() {
  return { invocacaoUnitaria: true, maximoPorCena: 1,
    atributosPrincipais: ["int", "esp", "vig"],
    pericias: ["furtividade", "prontidao", "procurar"],
    poderes: [], tecnicas: ["magenKijouNoRoukaku"],
    tiposAtaque: [{ nome: "batidaDeCorpo", tipoDano: "esmagamento" }],
    hozukiSomenteComum: true,
    restritoSomenteSemOutroClaOuHijutsu: true };
}

// Magen: Kijou no Roukaku (H2 p. 82–83): Kuchiyose 5 (Marisco)+
// Miragem da criatura, padrão/1m/sustentada/5, só NC 10+; Névoa
// Nv 5 c/ chakra do marisco, Miragem livre após em qualquer área
// dentro da névoa, Kai não desfaz c/ névoa ativa, marisco e
// invocador imunes à própria Névoa.
export function planoMagenKijouNoRoukaku(nc = 0) {
  const n = Math.max(0, Math.floor(dec(nc)));
  return { preRequisitoKuchiyoseMarisco: 5,
    preRequisitoMiragemCriatura: true, acao: "padrao",
    alcanceMetros: 1, duracao: "sustentada", custoChakra: 5,
    ncMinimoMarisco: 10, podeUsar: n >= 10, nevoaNivel: 5,
    nevoaChakraDe: "marisco", miragemAcaoAposNevoa: "livre",
    miragemArea: "dentroDaNevoa", kaiDesfazComNevoaAtiva: false,
    imunesNevoaPropria: ["marisco", "invocador"] };
}

// Kuchiyose: Salamandra (H2 p. 82–84): unitária 1/cena, até
// Enorme, For/Agi/Int/Vig, cauda (esmagamento). Veneno: 1 comp.
// por categoria acima de Médio, só NC 12+, parâmetros Venefício
// do invocador, define ao invocar; expelir = Venenoso Fuuton
// (LB p. 106) sem limite de nível de categoria, gasta 1, espera
// 2 rodadas; engolido exposto a 1 comp., Vigor fracasso automático
// dentro, comp. não gasta. Kuchiyose 10 hijutsu: Cat. VII (GAS
// p. 62) só NC 20.
export function planoKuchiyoseSalamandra(nc = 0, tamanho = "medio") {
  const n = Math.max(0, Math.floor(dec(nc)));
  const acima = { grande: 1, enorme: 2 }[String(tamanho).toLowerCase()] ?? 0;
  return { invocacaoUnitaria: true, maximoPorCena: 1,
    tamanhoMaximo: "enorme",
    atributosPrincipais: ["for", "agi", "int", "vig"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    poderes: [], tecnicas: ["dokugiri", "imergirNv2", "engolimento"],
    tiposAtaque: [{ nome: "batidaComCauda", tipoDano: "esmagamento" }],
    compartimentosVeneno: n >= 12 ? acima : 0, ncMinimoVeneno: 12,
    venenoParametrosDe: "veneficioInvocador",
    defineVenenoAoInvocar: true, expelirSegue: "venenosoFuuton",
    expelirLimiteNivelCategoria: false, expelirGastaCompartimentos: 1,
    expelirEsperaRodadas: 2, engolidoExpostoCompartimentos: 1,
    engolidoResistenciaVigor: "fracassoAutomatico",
    engolidoGastaCompartimento: false,
    venenoCategoriaVII: { kuchiyoseHijutsu: 10, ncMinimo: 20 } };
}

// Dokugiri (H2 p. 83): Kuchiyose 6 (Salamandra)+Venefício 10,
// padrão/cone 1m por Inteligência/instantânea/5.
export function planoDokugiri(inteligencia = 0) {
  const i = Math.max(0, Math.floor(dec(inteligencia)));
  return { preRequisitoKuchiyoseSalamandra: 6,
    preRequisitoVeneficio: 10, acao: "padrao", area: "cone",
    coneMetros: i, duracao: "instantanea", custoChakra: 5 };
}

// Engolimento (H2 p. 83–85): Imergir (NC 12+), completa/pessoal,
// imersa + Furtividade bem-sucedida em alvo acima, substitui Falsa
// Decapitação; vítima 1 categoria menor, Atordoada só p/ soltar,
// inalvejável dentro; início do turno padrão Força×Força ou
// Escapar Dif 9+Força; falha = dano fixo Venefício do invocador;
// sucesso Força c/ corte/perfuração = dano da arma, grau pelos
// dados do teste de Força.
export function planoEngolimento(forcaSalamandra = 0, veneficio = 0) {
  const f = Math.max(0, Math.floor(dec(forcaSalamandra)));
  const v = Math.max(0, Math.floor(dec(veneficio)));
  return { preRequisitoImergir: true, ncMinimo: 12, acao: "completa",
    alcance: "pessoal", exigeImergida: true,
    exigeFurtividadeBemSucedida: true,
    alvoPosicao: "imediatamenteAcima",
    substitui: "falsaDecapitacaoImergir", vitimaCategoriasMenor: 1,
    vitimaCondicao: "atordoada", vitimaSoAgeParaSoltar: true,
    vitimaAlvejavelDentro: false, soltarQuando: "inicioTurnoVitima",
    soltarAcao: "padrao", soltarOpcoes: ["forcaContraForca", "escapar"],
    difEscapar: 9 + f, danoFixoAoFalhar: v,
    sucessoForcaComCorteOuPerfuracao: "danoArmaVitima",
    grauDanoDe: "dadosTesteForca" };
}

// Kuchiyose: Tartaruga (H2 p. 85): For/Per/Int/Vig, Atletismo só
// nadar, sem poder, Pele de Pedra (Doton máx. NC, dureza comum =
// Espírito)/Tadayou/Kinobori; casco dureza 1 (NC 12+ 2, NC 16+ 3)
// não acumulável c/ Pele de Pedra; casco esmagamento, mordida
// perfuração.
export function planoKuchiyoseTartaruga(nc = 0) {
  const n = Math.max(0, Math.floor(dec(nc)));
  return { atributosPrincipais: ["for", "per", "int", "vig"],
    pericias: ["atletismoSomenteNadar", "cienciaNatural", "cultura",
      "ocultismo", "procurar"],
    poderes: [], tecnicas: ["peleDePedra", "tadayou", "kinobori"],
    peleDePedraNivel: "maximoPermitidoNc",
    peleDePedraDurezaComum: "espirito",
    cascoDurezaCorpo: n >= 16 ? 3 : n >= 12 ? 2 : 1,
    cascoAcumulaPeleDePedra: false,
    tiposAtaque: [{ nome: "batidaDeCasco", tipoDano: "esmagamento" },
      { nome: "mordida", tipoDano: "perfuracao" }] };
}

// v3.64.0 (Onda 55) lote 45 — contas fechadas (leitura; executor
// segue como está). Kugutsu controle (H2 p. 85–86): pré-req
// Mecanismos 4+Engenheiro; sacar/invocar livre qualquer quantidade,
// selar Média Fuuinjutsu 3/Grande 5, liberar 1 chakra cada,
// desinvocar/guardar livre; conectar parcial 1 cada sustentada, sem
// outra técnica/poder exceto Henge/Kawarimi/Imergir; sem controle =
// indefeso; Pequena/Média sob controle não toca o chão; controle
// Médio 10+2/Esp, deslocamento 10+½ Prestidigitação p/ cima,
// ataques à distância Curto 5+1/Esp.
export function planoKugutsuControle(espirito = 0, prestidigitacao = 0,
  quantidade = 1) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const prest = Math.max(0, Math.floor(dec(prestidigitacao)));
  const q = Math.max(0, Math.floor(dec(quantidade)));
  return { preRequisitoMecanismos: 4, preRequisitoEngenheiro: true,
    sacarOuInvocarAcao: "livre", sacarQuantidade: "qualquer",
    selarMediaFuuinjutsu: 3, selarGrandeFuuinjutsu: 5,
    liberarChakraPorMarionete: 1, liberarChakraTotal: q,
    desinvocarOuGuardarAcao: "livre", conectarAcao: "parcial",
    conectarChakraPorMarionete: 1, conectarChakraTotal: q,
    conectarDuracao: "sustentada", outraTecnicaOuPoder: false,
    excecoesTecnica: ["henge", "kawarimi", "imergir"],
    semControle: "objetoIndefeso",
    pequenaEMediaSobControleTocamChao: false,
    alcanceControleMetros: 10 + 2 * esp,
    deslocamentoMetros: 10 + Math.ceil(prest / 2),
    alcanceAtaqueDistanciaMetros: 5 + esp };
}

// Kugutsu combate (H2 p. 86–88): transfere ações; perícias só
// Agi/Des via Prestidigitação c/ visão plena; base 1, mais só
// Kurohigi; ataque CD; defesa dispositivo/Antecipar/Evadir/Ajudar
// Aliado; reage c/ cada uma em área, decide antes; oportuno
// 1/rodada p/ todas; projétil a 1m −3; alado metade sem flanquear;
// manobras exceto as 5; condições humanas não, movimento sim;
// levantar caída livre; compartilha reduções; mãos impedidas quebra.
export function planoKugutsuCombate() {
  return { moverAcao: "movimentoDoMarionetista",
    atacarAcao: "padraoDoMarionetista", trocarAcoesParaMoverASi: true,
    pericias: ["acrobacia", "escapar", "furtividade", "prestidigitacao"],
    testePericiaDe: "prestidigitacaoUsuario", exigeVisaoPlena: true,
    marionetesBase: 1, maisSomenteCom: "kurohigi", ataqueTeste: "cd",
    ataqueIncluiManobrasCorpoACorpo: true,
    defesa: ["dispositivo", "antecipar", "evadir", "ajudarAliado"],
    defesaHabilidadesDe: "marionetista",
    reageComCadaUmaESiEmArea: true, decideAntesDaRolagem: true,
    ataquesOportunosPorRodadaTodas: 1,
    projetilA1mPenalidadePrecisao: -3, aladoAlcancesMetade: true,
    aladoFlanqueia: false, marionetistaAladoSemLimitacao: true,
    manobrasExceto: ["investida", "atrasarIniciativa",
      "lutarNaDefensiva", "passoSeguro", "sacarArma"],
    condicoesHumanas: false, condicoesMovimento: true,
    levantarCaidaAcao: "livre", compartilhaReducoes: true,
    maosImpedidasQuebraFios: true };
}

// Jutsus aplicáveis + Possessão (H2 p. 88–89): Henge/Kawarimi/
// Imergir conta uso do marionetista; possuir 1 chakra, exige
// capacidade p/ mais uma além das conectadas, um por vez; objeto
// médio ou menor; corpo Espírito no lugar da Força, só Punho de
// Ferro; aliado ações/precisão do marionetista, dano da ficha dele,
// perde movimento, padrão antes +1, Dif. Inteligência ≤ 4; inimigo
// Derrubar/Desarmar/Empurrar só puxar CD −2 inalterável, Agarrar só
// capangas.
export function planoKugutsuPossessao(conectadas = 0, capacidade = 0,
  diferencaInteligencia = 0) {
  const con = Math.max(0, Math.floor(dec(conectadas)));
  const cap = Math.max(0, Math.floor(dec(capacidade)));
  const dif = Math.abs(Math.floor(dec(diferencaInteligencia)));
  return { jutsusAplicaveis: ["henge", "kawarimi", "imergir"],
    usoContaNaCenaDoMarionetista: true, conectarChakra: 1,
    exigeCapacidadeAdicional: true, podePossuir: cap >= con + 1,
    maximoPossuidosPorVez: 1, objetoTamanhoMaximo: "medio",
    objetoMesmoCustoAcao: true,
    objetoAtaque: "cdArmaImprovisadaAteAlcanceControle",
    corpoDano: "corporalPadraoEspiritoNoLugarDaForca",
    corpoAptidoesEPoderes: false, corpoExcecao: "punhoDeFerro",
    aliadoAcoesEPrecisaoDe: "marionetista", aliadoDanoDe: "fichaAliado",
    aliadoTecnicasDeDanoCustoAcao: false,
    aliadoPerdeAcaoMovimento: true, aliadoPadraoAntesBonusPrecisao: 1,
    aliadoConsideradoMarionete: true, aliadoSofreOportuno: true,
    aliadoDiferencaInteligenciaMaxima: 4, aliadoSincroniaOk: dif <= 4,
    inimigoManobras: ["derrubar", "desarmar", "empurrarSomentePuxar"],
    inimigoTeste: "cd-2", inimigoPrecisaoAlteravel: false,
    inimigoAgarrarSomenteCapangas: true };
}

// Linhas de chakra (H2 p. 89): cc vê perto, não prolongamento;
// Visão de Chakra vê toda; não atravessa estrutura; energizado/
// drena corta; corte cc × defensiva do marionetista, outra
// distância × defensiva da marionete.
export function planoLinhasChakraKugutsu() {
  return { oponenteCorpoACorpoVePertoDaMarionete: true,
    oponenteVeProlongamento: false, visaoDeChakraVeToda: true,
    atravessaEstruturas: false, quebraAoTentarAtravessar: true,
    cortadaPor: ["energizado", "drenaChakra"],
    corteCorpoACorpoContra: "defensivaMarionetista",
    corteOutraDistanciaContra: "defensivaMarionete" };
}

// Construção (H2 p. 89–92): peso 1/3 comp., Grande só pergaminho;
// dureza 1, absorção 5×Mec (−5/+5), reparo Kit 4h restaura tudo;
// dano ceil(Mec/2)+arma; aptidões PP próprios requisito=Mecanismos
// CC→CD só aquela, recupera PP; dispositivo padrão instantânea,
// chakra antes; slots/trocas/custos/venda/recarga Vila/Genin.
export function planoConstrucaoMarionete(mecanismos = 0,
  tamanho = "media", danoArma = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const t = String(tamanho).toLowerCase();
  const grande = t === "grande", pequena = t === "pequena";
  return { tamanhos: ["pequena", "media", "grande"],
    compartimentosCarregada: grande ? null : pequena ? 1 : 3,
    grandeSomentePergaminho: true, durezaCorpo: 1,
    absorcao: Math.max(0, 5 * mec + (grande ? 5 : pequena ? -5 : 0)),
    inutilizavelAbsorcao: 0, reparoKit: "kitFerramentas",
    reparoHorasCada: 4, reparoRestauraAbsorcao: "toda",
    reparoCustoAdicional: 0, reparoTambemTrocaDispositivos: true,
    danoBase: Math.ceil(mec / 2) + Math.max(0, Math.floor(dec(danoArma))),
    acoesGastamChakra: "somenteSeTextoDisser",
    aptidoesPontosDePoderDe: "marionetista",
    aptidaoRequisitoAtributoOuPericia: "mecanismos",
    aptidaoRequisitoCcVira: "cd", aptidaoSomenteAquelaMarionete: true,
    recuperaPpSeDestruidaPerdidaAposentada: true,
    dispositivoAcaoPadrao: "padraoInstantaneaSalvoDescricao",
    dispositivoChakraAntesDosTestes: true,
    slots: { leve: 1, padrao: grande ? 3 : pequena ? 1 : 2, pesado: 1 },
    tresPadraoValemUmPesado: true, slotMaiorValeMenor: true,
    doisPesadosIguais: false, slotExtraCompartimentos: 1,
    custoEsqueletoRyos: grande ? 900 : pequena ? 300 : 600,
    custoSlotsRyos: { leve: 10, padrao: 20, pesado: 30 },
    aumentarTamanhoRyosPorTamanho: 300, diminuirTamanhoRyos: 0,
    venderPor: "metadeDoPreco",
    recargaLimitadoDe: "vilaSemCustoMaterial",
    geninPrimeiraMarionete: "normalmenteConcedida" };
}

// v3.65.0 (Onda 56) lote 46 — contas fechadas (leitura; executor
// segue como está). Dispositivos defesa/armazenamento (H2 p. 92–95):
// Armadura dureza/controle Curto, Armazém 3/6/9, Baú Mec 10/Dif
// 9+Mec/capacidade/alojar Mec 16, Dama dano fixo Mec, Divisão livre,
// Escudo dureza Mec sem área, Parede só Grande dureza 2+Mec chakra
// Mec/2 LM+2 até 3 médias.
export function planoDispositivosDefesaKugutsu(mecanismos = 0,
  espirito = 0, tamanho = "media") {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const t = String(tamanho).toLowerCase();
  const porTamanho = { pequena: 3, media: 6, grande: 9 };
  return { armadura: { slot: "pesado",
      durezaExtra: mec >= 14 ? 2 : 1, durezaTotal: mec >= 14 ? 3 : 2,
      alcanceControleMetros: 5 + esp },
    armazem: { slot: "pesado",
      compartimentos: porTamanho[t] ?? 6, porTamanho,
      porOuRetirarAcao: "movimento", alojaCriaturas: false,
      alojaPergaminhos: false, alojaMarionetes: false },
    bau: { slot: "pesado", requerMecanismos: 10, abrirAcao: "padrao",
      fecharAcao: "livre", manterPresosAcao: "padraoInicioTurnoMarionete",
      orificiosIndefeso: true, golpeMisericordia: "facasOcultasUmAlvo",
      escaparForcaDif: 9 + mec, escaparZerandoAbsorcao: true,
      capacidadeMesmoTamanho: 1, capacidadePorTamanhoSuperior: 3,
      alojarUsuarioMecanismos: 16, podeAlojarUsuario: mec >= 16,
      alojarUsuarioAcao: "livre", alojarDuracao: "permanente",
      deslocamentoAlojadoMetros: 10, maximoMarionetesComBau: 1 },
    damaFerro: { slot: "pesado", durezaInterna: 2,
      golpeMisericordia: false, danoFixo: mec,
      danoMomentos: ["aprisionada", "inicioTurnoVitima"],
      regrasDeBau: true, veneno: true },
    divisaoCorpo: { slot: "pesado", separarAcao: "livre",
      fogePrisaoEAgarramentoSemTeste: true, atacaOuDefende: false,
      excecaoAtaque: "facasOcultas", voltaAoNormal: "fimDoTurno" },
    escudoChakra: { slot: "padrao", diametroMetros: 2, dureza: mec,
      manobra: "defenderComTecnica", uso: "reacao",
      defende: ["si", "marionete", "aliado"], defendeArea: false,
      excedenteNaAbsorcao: true, durezaNaoReduz: true,
      moverEDefenderAcao: "movimento", moverEDefenderChakra: 2,
      exigeAdjacenteAoProtegido: true },
    parede: { slot: "pesado", somenteGrande: true, diametroMetros: 3,
      dureza: 2 + mec, manobra: "defenderComTecnica", defendeArea: true,
      chakra: mec / 2, acao: "movimento", teste: "lm+2",
      maximoCriaturasMediasAtras: 3, incluiMarionetista: true,
      excedenteNaAbsorcao: true } };
}

// Dispositivos de ataque (H2 p. 93–95): Bombas/Cabo/Cápsula/Chakra
// Cortante/Facas/Jato/Kousen/Lança-chamas/Membro Elástico/Projéteis
// — dano/usos/áreas por Mec, Dif 9+Mec das Facas, penalidade do
// Membro −2 (Mec 12: −1).
export function planoDispositivosAtaqueKugutsu(mecanismos = 0,
  espirito = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const esp = Math.max(0, Math.floor(dec(espirito)));
  return { bombas: { slot: "leveOuPadrao", usosPorSlot: 5,
      padraoEsferaDiametroMetros: 5 + mec, fumacaVenenosa: true },
    caboAco: { slot: "padrao", danoArma: 2, alcanceMetros: 5 + esp,
      doisSlotsAlcanceExtraMetros: mec, veneno: true },
    capsulaPergaminho: { slot: "leveOuPadrao", compartimentosLeve: 1,
      compartimentosPadrao: 3, acao: "mesmaDoSelado",
      chakraDe: "marionetista", parametrosDe: "conjurador" },
    chakraCortante: { slot: "padrao", energizado: true,
      danoArma: mec >= 8 ? 3 : 2, ignoraDureza: mec >= 8 ? 1 : 0 },
    facasOcultas: { slot: "padrao", danoArma: 2,
      primeiraVezProntidaoDif: 9 + mec, falhaFicaFintado: true,
      doisSlotsAlcanceMetros: 5, doisSlotsDanoArma: 3,
      doisSlotsComDivisaoCorpo: false,
      alcanceNaoAfetaOportunoNemPenalidadeProximo: true, veneno: true },
    jatoAgua: { slot: "leveOuPadrao", danoArma: 3, usosPorSlot: 5,
      padraoIgnoraDureza: mec >= 8 ? 2 : 0,
      linhaComprimentoMetros: mec >= 10 ? mec : 0 },
    kousenDupla: { slot: "padrao", marionetes: 2,
      distanciaMaximaEntreMetros: 3, semRestricaoMovimento: true,
      acao: "completaDeAmbas",
      linhaAlcanceMetros: Math.min(5 + esp, 10 + 2 * esp), danoArma: 3,
      bonusPrecisao: 1, paramNoFimDoAlcance: true,
      penalidadesInvestidaEmAmbas: true, veneno: true },
    lancaChamas: { slot: "leveOuPadrao", danoArma: 3, usosPorSlot: 5,
      padraoConeMetros: mec >= 8 ? mec : 0 },
    membroElastico: { slot: "padrao", danoArma: 2,
      bloquearProjetil: "reacaoCd",
      doisSlotsManobrasDistanciaPenalidadePrecisao: mec >= 12 ? -1 : -2,
      lutadorAlteraPenalidade: false },
    projeteis: { slot: "leveOuPadrao", danoArma: 1, usosPorSlot: 10,
      padraoAreaDiametroMetros: mec >= 8 ? mec : 0,
      padraoDanoArma: 2, veneno: true } };
}

// Dispositivos especiais (H2 p. 93–95): Robusto +3 até teto Mec+3
// recarga 2; Maquinário 2 chakra/bônus até fim da rodada; Armada
// dispensa slots, For/Des→Mecanismos, exceto arcos/Leque Gigante.
export function planoDispositivosEspeciaisKugutsu(mecanismos = 0,
  danoBaseAtual = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const base = Math.max(0, Math.floor(dec(danoBaseAtual)));
  return { dispositivoRobusto: { requerMecanismos: 10,
      slotPadraoAdicional: 1, bonusDano: 3, tetoDanoBase: mec + 3,
      danoBaseResultante: Math.min(base + 3, mec + 3),
      recargaRodadas: 2, controlaOutrasNaRodadaDoUso: false },
    maquinarioAvancado: { slot: "pesado", acao: "movimento",
      chakraPorBonus: 2, bonusDanoBase: 1,
      bonusAlcanceDistanciaMetros: 15, ambosBonusChakra: 4,
      duracao: "fimDaRodada" },
    marioneteArmada: { dispensaTodosSlots: true,
      empunhaArmasEDesarmado: true,
      preRequisitoForcaOuDestrezaVira: "mecanismos",
      sacarERecuperarArmaAcao: "livre", veneno: true,
      armas: "simplesEMarciais", excetoArmas: ["arcos", "lequeGigante"],
      aptidoesManobraExceto: ["apanharObjetos", "bloquearArma",
        "contragolpe", "estiloZuiQuan"] } };
}

// v3.66.0 (Onda 57) lote 47 — contas fechadas (leitura; executor
// segue como está). Estrangular/Kurohigi (H2 p. 96–97): Dif 8+Mec,
// dano fixo Mec; Kurohigi compra única cumulativa Nv1–4 (controla
// 1/2/3/4, age 1/1/2/3, dispositivos +0/+1/+2/+3, Média→Grande).
export function planoEstrangularKurohigi(mecanismos = 0,
  nivelKurohigi = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const nivel = Math.max(0, Math.min(4,
    Math.floor(dec(nivelKurohigi))));
  const niveis = [
    { nivel: 1, preRequisitos: { kugutsu: true, prestidigitacao: 6,
        mecanismos: 6 }, controla: 1, agePorRodada: 1,
      bonusDanoDispositivosTotal: 0, tamanhoMaximo: "media" },
    { nivel: 2, preRequisitos: { kugutsu: true, prestidigitacao: 10 },
      controla: 2, agePorRodada: 1, bonusDanoDispositivosTotal: 1,
      tamanhoMaximo: "media",
      danoDivididoPor: "acoesPadraoQueCausamOuTentamDano" },
    { nivel: 3, preRequisitos: { kugutsu: true, prestidigitacao: 12,
        mecanismos: 12 }, controla: 3, agePorRodada: 2,
      bonusDanoDispositivosTotal: 2, tamanhoMaximo: "grande",
      escolheQuaisAgemPorRodada: true,
      alemDeAgir: ["deslocar", "antecipar", "evadir"],
      maximoGrandesControladas: 1, demaisMenoresQueGrande: true },
    { nivel: 4, preRequisitos: { kugutsu: true, prestidigitacao: 14 },
      controla: 4, agePorRodada: 3, bonusDanoDispositivosTotal: 3,
      tamanhoMaximo: "grande",
      alemDeAgir: ["deslocar", "antecipar", "evadir"] }];
  const atual = nivel ? niveis[nivel - 1] : null;
  return { estrangular: { exclusivoMarionete: true,
      requerMecanismos: 12, gatilho: "agarrarComSucesso",
      comeca: "imediatamenteMantendoAgarrar", condicao: "agarrado",
      sufocamentoDif: 8 + mec, sufocamentoDanoFixo: mec,
      mantemRegrasAgarrarESufocamento: true },
    kurohigi: { compraUnica: true, cumulativo: true,
      tamanhoSemKurohigi: "pequena", niveis,
      atual: atual ? { nivel, controla: atual.controla,
        agePorRodada: atual.agePorRodada,
        bonusDanoDispositivosTotal: atual.bonusDanoDispositivosTotal,
        tamanhoMaximo: atual.tamanhoMaximo }
        : { nivel: 0, controla: 1, agePorRodada: 1,
            bonusDanoDispositivosTotal: 0, tamanhoMaximo: "pequena" } } };
}

// Shirohigi/Akahigi (H2 p. 97–98): 10 médias 3 aptidões grátis,
// 2 grupos completa dano base Mec/+1 defesa; 100 conjunto único
// 40 chakra raio 10+2×Esp absorção 10×Mec Prontidão 9+Prest.
export function planoShirohigiAkahigi(mecanismos = 0,
  prestidigitacao = 0, espirito = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const prest = Math.max(0, Math.floor(dec(prestidigitacao)));
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const raio = 10 + 2 * esp;
  return { shirohigi: { preRequisitos: { kurohigi: true,
        mecanismos: 16, prestidigitacao: 16, ocultismo: 16 },
      maximoMedias: 10, pergaminhos: 1,
      custoInvocacao: "deCadaMarionete", aptidoesGratisCada: 3,
      beneficiosAcoesKurohigi: true,
      grupos: { quantidade: 2, iguais: true,
        papeis: ["ofensivo", "defensivo"], ambosNaMesmaRodada: true,
        acao: "completa", exigeSemRestricaoMovimento: true },
      acaoOfensiva: { moveEAtaca: true, alvos: 1, danoBase: mec,
        alvoFlanqueado: true },
      acaoDefensiva: { moveParaPertoDe: ["si", "aliado"],
        bonusPrecisaoDefesa: 1,
        reacoes: ["esquivar", "antecipar", "bloquear"],
        duracao: "fimDaRodada",
        perdeSeAliadoSairDoDeslocamentoDasMarionetes: true } },
    akahigi: { preRequisitos: { shirohigi: true, mecanismos: 18,
        prestidigitacao: 18, ocultismo: 18 },
      usosPorCena: 1, marionetes: 100,
      comDispositivosOuAptidoes: false, pergaminhos: 1,
      raioMetros: raio, custoChakra: 40,
      conjunto: { unico: true, tamanho: "media", durezaCorpo: 1,
        absorcao: 10 * mec, controlaOutrasAoMesmoTempo: false },
      atacar: { acao: "completa", area: "circuloRaioControle",
        raioMetros: raio, danoBase: mec, veneno: true,
        escolheAlvosNaArea: true, prontidaoDif: 9 + prest,
        falhaFicaDesprevenido: true },
      defender: { teste: "antecipar",
        danoNaAbsorcaoTotalDoConjunto: true } } };
}

// v3.67.0 (Onda 58) lote 48 — contas fechadas (leitura; executor
// segue como está). Marionete Morta (H2 p. 100): mantém poderes/
// aptidões do corpo, sem sentidos/alterar corpo, 1/cena.
export function planoMarioneteMorta() {
  return { criacao: { origem: "cadaver", selaChakraDoCorpo: true,
      tambemComumComCadaver: true },
    mantem: { poderesInclRestritos: true, niveisInalteraveis: true,
      chakraEPrecisoesDe: "marionetista", aptidoesDeTecnicas: true,
      aptidoesRestritas: true,
      outrasAptidoesSomente: "compativeisListaKugutsu" },
    restricoes: { sentidosFisicos: false, sentidosMentais: false,
      alterarCorpo: false, exemploVedado: "baikaNinpou",
      maximoPorCena: 1, mesmaRodadaComOutras: false,
      excecaoBau: { marionetistaDentroDoBau: true,
        somenteMoveComBau: true, usaDispositivosDoBau: false } } };
}

// Guia rápido/exemplos (H2 p. 101–102): sacar livre, conectar
// parcial 1 chakra, controle 10+2Esp, distância 5+1Esp, dureza 1,
// absorção 5×Mec, dano Mec/2+arma; exemplos médias.
export function planoGuiaRapidoKugutsu(mecanismos = 0, espirito = 0) {
  const mec = Math.max(0, Math.floor(dec(mecanismos)));
  const esp = Math.max(0, Math.floor(dec(espirito)));
  return { guia: { ncDe: 4, ncAteAproximado: 10,
      emDuvidaPrevalece: "textoDeRegras" },
    acoes: { sacar: "livre",
      conectar: { acao: "parcialSustentada", chakraPorMarionete: 1 },
      alcanceControleMetros: 10 + 2 * esp,
      alcanceDistanciaMetros: 5 + esp,
      movimentacao: "transfereAcaoMovimento",
      ataque: "transfereAcaoPadraoPrecisoesCdDoPj",
      defesa: ["antecipar", "evadir",
        "defenderComTecnicaSeDispositivo"] },
    valores: { durezaCorpo: 1, absorcao: 5 * mec,
      danoBase: Math.floor(mec / 2),
      danoMais: "danoDeArmaDoDispositivo",
      manobrasExceto: ["investida", "atrasarIniciativa",
        "lutarNaDefensiva", "passoSeguro", "sacarArma"],
      aptidoesPagamCom: "pontosDePoderDoPj" },
    exemplos: [
      { id: "ofensiva", tamanho: "media",
        aptidoes: ["especialistaDispositivos", "pontoCego"] },
      { id: "equilibrada", tamanho: "media",
        aptidoes: ["especialistaDispositivos", "lutador"] },
      { id: "suporte", tamanho: "media",
        aptidoes: ["lutador", "pontoCego", "duroDeMatar"] }],
    exemplosUsosRestauramEmVila: true };
}

// Lista de dispositivos (H2 p. 103) + Kuroi Kaminari/Mateki início
// (H2 p. 104–105): crítico Raiton −2 por +2 chakra; flauta dureza
// 20, ilusão 10+2Arte.
export function planoListaKuroiMateki(arte = 0) {
  const a = Math.max(0, Math.floor(dec(arte)));
  const d = (id, tipo, usos = null, danoArma = null, veneno = false) =>
    ({ id, tipo, usos, danoArma, veneno });
  return { dispositivos: [
      d("armadura", "pesado"), d("armazem", "pesado"),
      d("bau", "pesado"), d("bombas", "leveOuPadrao", 5, null, true),
      d("caboAco", "padrao", null, "+2", true),
      d("capsulaPergaminho", "leveOuPadrao", "1/3"),
      d("chakraCortante", "padrao", null, "+2"),
      d("damaFerro", "padrao", null, null, true),
      d("dispositivoRobusto", "semSlot"),
      d("divisaoCorpo", "pesado"), d("escudoChakra", "padrao"),
      d("facasOcultas", "padrao", null, "+2(+3)", true),
      d("jatoAgua", "leveOuPadrao", 5, "+3"),
      d("kousenDupla", "padrao", null, "+3", true),
      d("lancaChamas", "leveOuPadrao", 5, "+3"),
      d("maquinarioAvancado", "pesado"),
      d("marioneteArmada", "semSlots", null, null, "dependeDaArma"),
      d("membroElastico", "padrao", null, "+2", true),
      d("parede", "pesado"),
      d("projeteis", "leveOuPadrao", 10, "+1/+2", true)],
    kuroiKaminari: { tipo: "aptidaoEspecialTensai",
      preRequisitos: { raiton: 5, dominioDoRaio: true },
      maximoEspeciais: 2, nivel2NaoContaNoLimite: true,
      custoChakraAdicional: 2, margemCriticoRaiton: -2,
      exemplo: "15-16Para13-16",
      cumulativoComLaminaDeRaiosNv9: false, afetaEnergizar: false },
    mateki: { aptidoesRestritas: ["flautista", "ilusoesAvancadas"],
      invocacaoExclusiva: "dokiKuchiyoseComum",
      flautista: { preRequisitos: { inteligencia: 4, fascinar: true },
        flauta: { dureza: 20, quebraSomenteDurezaZero: true,
          atacarExigeEspecificarAlvo: true, penalidadeAtaque: -3,
          tratadaComoArmaEmpunhada: true, precoVilaGrandeRyos: 10,
          recriarComCriarArmaMaterialSolido: true },
        ilusoes: { periciaChave: "arteEmVezDeInteligencia",
          selosDeMao: false, duasMaosOcupadas: true,
          alvoImpedirSelos: false, alcanceMetros: 10 + 2 * a,
          surdoImune: true,
          fascinarSonoroRepeteMesmoAlvoPorCena: true } } } };
}

// v3.68.0 (Onda 59) lote 49 — contas fechadas (leitura; executor
// segue como está). Ilusões Avançadas (H2 p. 105–106): Dif 9+Arte,
// Fascinar multi-alvo −(1+alvos), cancelar dano mínimo Arte, novos
// usos 5 chakra alcance 10+2Arte.
export function planoMatekiAvancado(arte = 0) {
  const a = Math.max(0, Math.floor(dec(arte)));
  const uso = (id, acao, duracao, somenteCapanga, extra = {}) =>
    ({ id, acao, duracao, somenteCapanga, ...extra });
  return { preRequisitos: { arte: 9, flautista: true,
      ilusaoProfunda: true },
    dificuldade: 9 + a, dificuldadeIncluiIlusaoProfunda: true,
    fascinarMultiAlvo: (alvos) => {
      const n = Math.max(1, Math.floor(dec(alvos, 1)));
      return n <= 1 ? 0 : -(1 + n); },
    cancelar: { regras: "genjutsuNormalLB235", danoMinimo: a },
    novosUsos: { custoChakra: 5, alcanceMetros: 10 + 2 * a,
      teste: "inteligencia", efeitos: [
        uso("conseguirInformacao", "umaRodada", "continua", false),
        uso("alterarAtitude", "umaRodada", "continua", true),
        uso("nocautear", "padrao", "instantanea", true),
        uso("paralisar", "padrao", "continua", false,
          { nivelEfeito: "maiorPermitidoCampanha",
            custo: "nivelDoEfeitoRestringirMagen" }),
        uso("controlarMente", "padrao", "continua", true)] } };
}

// Doki (H2 p. 106–107): Int 0 imune mental, controle por melodia,
// combate −1, tripla máx 2×nível (3 criaturas −1), até Enorme.
export function planoDoki(kuchiyose = 0) {
  const k = Math.max(0, Math.floor(dec(kuchiyose)));
  return { mente: { inteligencia: 0,
      falhaAutomaticaInteligencia: true, fala: false,
      imuneGenjutsuEMental: true, minimoInteligenciaNC: false,
      pontosSobrandoRedistribuem: true },
    controle: { comandarExigeFlauta: true,
      semFlauta: "imovelSomenteDefende",
      concentracaoCombateProximo: false,
      furtividadeEFintaCom: "arteDoInvocador",
      penalidadeDanoParceiroNessasAcoes: false,
      penalidadeCombate: -1, penalidadeUsualParceiro: -3 },
    invocacao: { tipo: "kuchiyoseComum", nivelMaximoUma: 2 * k,
      nivelMaximoTres: 2 * k - 1, tamanhoMaximo: "enorme",
      senjutsuPreRequisito: false },
    ficha: { atributosPrincipais: ["forca", "destreza", "agilidade",
        "percepcao"],
      pericias: ["acrobacia", "atletismo", "escapar", "prontidao",
        "procurar"], poderes: [],
      aptidoes: ["ataqueAtordoante", "ataqueEmMovimento",
        "ataqueGiratorio", "ataquePoderoso", "contragolpe",
        "derrubarAgressivo", "desarmeAgressivo", "especialista",
        "furtividadeAgil", "guerreiro", "lutador", "periciaInata",
        "perito", "pontoCego", "reflexos", "resistenciaMaior",
        "usarArma", "velocista"],
      tecnicas: ["tadayou", "kinobori"] } };
}

// Makyo no Ran (H2 p. 107–108) + Mei início (H2 p. 108–109):
// verme 6m dano Kuchiyose+Arte/2 (+1 Perito/Inata); escolha
// Futton/Youton, corrosivo 2 fixo, sufocante = Domínio de Fogo,
// Dupla Linhagem ganha Nv1 do outro + básico faltante.
export function planoMakyoMei(kuchiyose = 0, arte = 0,
  peritoOuInataArte = false) {
  const k = Math.max(0, Math.floor(dec(kuchiyose)));
  const a = Math.max(0, Math.floor(dec(arte)));
  const bonus = sim(peritoOuInataArte) ? 1 : 0;
  return { makyo: { rank: "B", preRequisito: { kuchiyoseDoki: 5 },
      acao: "parcial", duracao: "continua", custoChakra: 5,
      executor: "usuarioMateki", alvo: "umOuMaisDokiNaCena",
      ncMinimoDoki: 9, alcanceVermeMetros: 6,
      dano: k + a / 2 + bonus, bonusPeritoOuInataArte: bonus,
      bloqueavel: false, atravessaSuperficiesFisicas: true,
      ignoraDurezaEAbsorcao: true,
      reduzDurezaAbsorcaoObjeto: false },
    mei: { escolha: { poderesRestritos: ["futton", "youton"],
        compraSomenteEscolhidoEBasicosQueOFormam: true,
        outroSomenteComDuplaLinhagem: true,
        aptidoesRestritas: ["futtonSufocante", "youtonCorrosivo",
          "duplaLinhagem"] },
      youtonCorrosivo: { preRequisito: { youton: 5 },
        danoFixoPorTurnoEmContato: 2,
        efeitos: ["danoContinuo", "restringente", "cargaDeLava",
          "ondaQueimante"] },
      futtonSufocante: { preRequisito: { futton: 5 },
        regras: "dominioDeFogoLB73", somenteEfeitosFutton: true },
      duplaLinhagem: { preRequisitos: { espirito: 10,
          futtonOuYouton: 5 },
        ganhaNivel1OutroRestrito: true, ganhaBasicoFaltante: true,
        evoluiOutroNormalmente: true,
        trocaEfeitosDisponiveisParaAmbos: true,
        parametroNivelMaior: true, trocaExclusivos: false,
        beneficiosAptidaoCompartilhados: true } } };
}

// v3.69.0 (Onda 60) lote 50 — contas fechadas (leitura; executor
// segue como está). Youton (H2 p. 109–111): alcance 15+3Esp,
// tamanho 2m/Esp, +1 dano, desvantagem contra Suiton, Doton/Katon
// grátis 1 (Canhão com nível Youton); exclusivos Carga de Lava
// Nv2/7, Onda Queimante Nv3/6, Petrificação Nv6/9.
export function planoYouton(espirito = 0) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 15 + 3 * esp,
      tamanhoMetros: 2 * esp, danoAdicional: 1,
      desvantagemContra: "suiton",
      basicosGratis: { doton: 1, katon: 1 },
      canhaoBasicosComNivel: "youton",
      elementosPermitidos: ["youton", "doton", "katon"],
      outroElementoSomenteComDuplaLinhagem: true },
    efeitosPermitidos: [ef("canhao", 1), ef("danoContinuo", 2),
      ef("orbe", 2), ef("restringente", 2), ef("raio", 2),
      ef("flechas", 3), ef("barreira", 3), ef("lanca", 3),
      ef("ricochete", 3), ef("coluna", 4), ef("energizar", 4),
      ef("soproDestrutivo", 4), ef("correnteza", 5),
      ef("ondaExplosiva", 5), ef("missil", 5), ef("tremor", 2),
      ef("desastre", 9)],
    cargaDeLava: { nivel: 2, acao: "padrao", alvo: "unico",
      duracao: "continua", compartimentosPreenchidosPorCarga: 1,
      quebrarTodas: { acao: "parcial", teste: "forcaOuEscapar",
        dif: "comumDoPoder" },
      quebrarUma: { acao: "padrao", cargasPorAcao: 1 },
      evolucaoNv7: { penalidadeDeslocamentoMetros: -2,
        cargas: "grauDeDanoDoAtaque+1" } },
    ondaQueimante: { nivel: 3, acao: "padrao", alvo: "unico",
      dano: "nivelUsadoDoPoder", duracaoTurnos: 3,
      danoFixoPorTurno: "igualAoDanoBase",
      evitarFixo: { teste: "vigor", dif: "padrao-2",
        acao: "reacao" },
      aposSolidificar: { viraCargaDeLavaNivel: 2,
        seEvoluidaNivel: 7 },
      evolucaoNv6: { danoBase: "comumDoPoder",
        danoFixoAlterado: false } },
    petrificacao: { nivel: 6, acao: "padrao", alvo: "unico",
      dano: "comumDoPoder", duracao: "continua",
      resistir: { teste: "vigor", dif: "padrao-2",
        seFalhar: "impedido" },
      libertar: { acao: "padrao",
        opcoes: ["destruirRegiaoDurezaComum",
          "forcaOuEscaparDifComum", "efeitoSemMobilidadeDosPes"] },
      areaReduzDurezaSemProtegerAlvo: true,
      evolucaoNv9: { area: "cone", tamanho: "comumDoPoder" } } };
}

// Futton (H2 p. 111–113): alcance 10+2Esp, tamanho 2m/Esp (cima),
// +2 dano, +1 Dif resistência, Katon/Suiton grátis 1 (Canhão com
// nível Futton); exclusivos Sopro Concentrado Nv2/7 e Neblina
// Ácida Nv6/8/10 (concentração máx. nível/2, fração exata fica).
export function planoFutton(espirito = 0, nivelPoder = 0) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const nv = Math.max(0, Math.floor(dec(nivelPoder)));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 10 + 2 * esp,
      tamanhoMetros: 2 * esp, tamanhoArredondaParaCima: true,
      danoAdicional: 2, bonusDificuldadeResistencia: 1,
      basicosGratis: { katon: 1, suiton: 1 },
      canhaoBasicosComNivel: "futton",
      elementosPermitidos: ["katon", "suiton", "futton"],
      outroElementoSomenteComDuplaLinhagem: true },
    efeitosPermitidos: [ef("canhao", 1), ef("orbe", 2),
      ef("nevoa", 2), ef("raio", 2), ef("danoContinuo", 2),
      ef("projetar", 2), ef("flechas", 3), ef("ricochete", 3),
      ef("coluna", 4), ef("nuvem", 4), ef("soproDestrutivo", 4),
      ef("missil", 5), ef("correnteza", 5), ef("inflamavel", 5),
      ef("ondaExplosiva", 5), ef("cegante", 5)],
    soproConcentrado: { nivel: 2, acao: "padrao", alvo: "unico",
      dano: "comumDoPoder", duracao: "instantanea",
      selosDeMao: false, penalidadeCombateProximo: false,
      bloqueavel: false,
      excecaoBloqueio: "armaEspecialQueBloqueiaTecnicas",
      ignoraDurezaObjetoBarreira: 2, ignoraDurezaCorpo: 1,
      evolucaoNv7: { ignoraTodaDureza: true,
        destroiAbsorcaoAntesDoDano: "metade",
        opcaoMetadeCusto: { perdeBeneficios: true,
          bonusDanoPermitido: "somenteElementalFutton" } } },
    neblinaAcida: { nivel: 6, acao: "padrao", alcance: "pessoal",
      area: "esferaRaioComumDoPoder", dano: "comumDoPoder",
      duracao: "instantaneaOuConcentracao",
      ignoraCoberturaComFresta: true,
      defendidaPorBarreiraNv3: false,
      defesa: "jogadaDefensivaContraCD",
      intoxicacao: { teste: "vigor", dif: "comumDoPoder-2",
        refazNoFimDoTurnoAteSucessos: 3,
        danoVitalidadePorFalha: 2, reduzidoPorDurezaCorpo: false,
        maximoSimultaneas: 1 },
      concentracao: { raioExtraMetrosPorTurno: 5,
        reataque: { momento: "inicioDoTurno", acao: "padrao",
          alvos: "todosNaArea" },
        danoAPartirDoSegundoAtaque: "metade",
        metadeAcumulavel: false, turnosMaximos: nv / 2 },
      evolucaoNv8: { turnosMaximos: nv,
        danoIntoxicacaoVitalidade: 3,
        penalidadeDefensivaSemVedarOuSair: -1,
        vedarCom: "barreiraNv6" },
      evolucaoNv10: { danoDiminuiAPartirDoSegundoAtaque: false,
        danoIntoxicacaoVitalidade: "nivelUsadoDoPoder/2" } } };
}

// v3.70.0 (Onda 61) lote 51 — contas fechadas (leitura; executor
// segue como está). Nan no Kaizou (H2 p. 113–115): até 2 aptidões
// especiais diferentes (Nv2 não conta), só Tensai sem clã, ambas
// juntas não; Extração Esp/4 turno (evoluída Esp12: Esp/3), extra
// até metade do chakra total por 24h; Manipulação contorcionista
// +1/−1, Vigor Dif 4+CC com Agarrar Agressivo, chaves For 12.
// Fração exata fica fração (livro não declara arredondamento).
export function planoNanNoKaizou(opcoes = {}) {
  const { espirito = 0, chakraTotal = 0,
  cc = 0 } = opcoes ?? {};
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const total = Math.max(0, Math.floor(dec(chakraTotal)));
  const c = Math.max(0, Math.floor(dec(cc)));
  const chave = (condicao) => ({ preRequisito: { forca: 12 },
    via: "imobilizacaoAlvoFalhaVigor", condicao,
    ate: "iryouNinjutsuOuHospital1Semana" });
  return { compra: { maxAptidoesEspeciaisDiferentes: 2,
      nivel2ContaNoLimite: false, requerTensaiSemCla: true,
      ambasJuntasPermitidas: false },
    extracaoEnergetica: { preRequisito: { espirito: 6 },
      alvo: "indefesoOuFonte", acao: "padrao", duracao: "concentracao",
      chakraPorTurno: esp / 4, chakraExtraMaximo: total / 2,
      expiraHoras: 24,
      abaixoDeZero: { morteSeDrenadoMaiorOuIgualA:
        "metadeDaReservaNatural" },
      juinjutsu: { ativaImediatamente: true, chakraConcedido: 20,
        mesmoSemAptidoesDoSelo: true,
        semControleDoSeloFicaSensitivaAoControleDeQuemAplicou: true },
      nivel2AgarrarESugar: { preRequisitos: { aptidao: "lutador",
          cc: 15 },
        via: ["agarrar", "contatoFisicoUmTurnoImobilizado"] },
      drenagemEvoluida: { preRequisito: { espirito: 12 },
        chakraPorTurno: esp / 3 } },
    manipulacaoFisica: { preRequisitos: { aptidao: "lutador",
        vigor: 4 },
      corpoEsguioGratis: "GAS p. 8",
      agarramentoContorcionista: { agarrarDesarmado: true,
        bonusPrecisao: 1, penalidadeDefesaAteProximoTurno: -1,
        impossivel: ["combateDefensivo", "lutaNaDefensiva"],
        comAgarrarAgressivo: { testeVigorParaImpedirAgarradoDif:
          4 + c } },
      nivel2: { preRequisito: { cc: 15 },
        imobilizacaoGratisSemPreRequisitos: "GAS p. 15",
        contorcionismoViolento: { agarrarAgressivoDesarmado: true,
          bonusDano: 2 } },
      chaveDePerna: chave("lento"),
      chaveDeBraco: chave("ataqueDebilitado-1AoDependerDoBraco"),
      quebraDePescoco: { preRequisito: { forca: 12 },
        alvo: "capangaAgarrado", efeito: "morteImediata" } } };
}

// Ranton (H2 p. 115–118): alcance 15+3Esp, tamanho 1m/Esp (cima),
// +1 dano, Raiton/Suiton grátis 1 (Canhão com nível Ranton), gesto
// obrigatório das duas mãos; exclusivos Feixe de Luz Nv5, Nuvem
// Tempestuosa Nv6/8/10, Circo de Laser Nv7/9 e Estroboscópico.
export function planoRanton(espirito = 0, nivelPoder = 0) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const nv = Math.max(0, Math.floor(dec(nivelPoder)));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 15 + 3 * esp,
      tamanhoMetros: esp, tamanhoArredondaParaCima: true,
      danoAdicional: 1, basicosGratis: { raiton: 1, suiton: 1 },
      canhaoBasicosComNivel: "ranton",
      elementosPermitidos: ["ranton", "raiton", "suiton"],
      kuroiKaminariSomenteBeneficia: "raiton",
      gestoObrigatorio: { ambasAsMaos: true,
        umaMaoSoMesmoComMestreDosSelos: false } },
    efeitosPermitidos: [ef("canhao", 1), ef("orbe", 2),
      ef("raio", 2), ef("flechas", 3), ef("ricochete", 3),
      ef("coluna", 4), ef("nuvem", 4), ef("soproDestrutivo", 4),
      ef("energizar", 4), ef("missil", 5), ef("ondaExplosiva", 5),
      ef("descarga", 6), ef("meteoros", 9)],
    feixeDeLuz: { nivel: 5, acao: "padrao", alcance: "comumDoPoder",
      area: "linha", dano: "comumDoPoder", duracao: "instantanea",
      ignoraDurezaBarreiraObjeto: 2,
      barreiraDefendeSemSerDestruida: { grauDeDanoAtrasDaBarreira: 1 } },
    nuvemTempestuosa: { nivel: 6, preRequisitos: ["raio", "nuvem"],
      acao: "padrao", alcance: "comumDoPoder", alvo: "ambiente",
      area: "circuloDiametroDobroDoPadrao", duracao: "concentracao",
      propriedades: "nuvemLB100",
      descarga: { vezesPorTurno: 1, momento: "manterConcentracao",
        efeito: "raioRantonMesmoNivelUsado", alvo: "dentroDaArea",
        danoBase: "metade" },
      evolucaoNv8: { alvosAdicionais: Math.floor(nv / 3) },
      evolucaoNv10: { durezaAdicional: 3, danoFixo: "dobrado" } },
    circoDeLaser: { nivel: 7, acao: "completa",
      alcance: "comumDoPoder", alvo: "umaOuMaisCriaturas",
      danoBasePorLaser: 2, lasers: nv, duracao: "instantanea",
      refazerAposEsquivaOuAntecipar: { danoBase: "metade",
        alvoRefazDefesa: false },
      todosOsLasersNumAlvo: { teste: "prontidao",
        dif: "comumDoPoder", seFalhar: "fintado",
        ignoraCoberturasPreExistentes: true },
      evolucaoNv9: { refazerDano: "integral" } },
    efeitoEstroboscopio: { preRequisito: { ranton: 6 },
      gatilho: "causarDanoEfeitoRantonADistanciaComTesteDeAcerto",
      naoAplica: ["energizar"],
      resistir: { teste: "vigor", dif: "padrao-2",
        seFalhar: "camuflagemParcialContraInimigos",
        duracao: "ateFimDoProximoTurnoDaVitima" },
      nivel2: { preRequisito: { ranton: 10 },
        seFalhar: "camuflagemTotal" } } };
}

// v3.71.0 (Onda 62) lote 52 — contas fechadas (leitura; executor
// segue como está). Rinbo: Hengoku (H2 p. 119–120): sombra padrão
// máx 2m (Nv2 até 4 a 5m), fuga reação auto/inerte 3 turnos, criar
// 1×/cena; sombra sem custo (decisão Ricardo 2026-12-26). Shakuton (H2 p. 120–123):
// alcance 10+2Esp, +2 dano, fraqueza Suiton; Mumificar Vigor
// Dif padrão−2/Sangramento; Kajousatsu Nv3/6/9 esferas/concentração.
export function planoRinboHengoku(nivel = 1) {
  const nv2 = Math.floor(dec(nivel)) >= 2;
  return { preRequisitos: { hijutsu: "rinnegan", caminho: "gedou",
      aptidao: "cloneVerdadeiro", espirito: 20, ocultismo: 20 },
    limitacao: { perdeReanimacaoCaminhoExterno: "paraSempre",
      corposReanimadosSaemDoControleImediatamente: true },
    sombra: { acaoCriar: "padrao", base: "kageBunshin",
      redutorPrecisao: false,
      usaTodosPoderesEAptidoesDoUsuario: true,
      divisaoDanoParceiro: false,
      distanciaMaximaMetros: nv2 ? 5 : 2, maxSombras: nv2 ? 4 : 1,
      maisDeUmaSemTecnicasOfensivas: true,
      maisDeUmaSegueRegrasParceiro: true,
      usuarioMove: "sombraGastaAcoesNecessariasParaVoltar",
      custoChakra: 0 },
    presenca: { intangivelEInvisivelExceto:
        ["sensorSenjutsu", "rinnegan"],
      alvosConsideradosDesprevenidos: true,
      mesmoContraLutarAsCegas: true,
      aoAtacar: { tangivelMomentaneamente: true,
        sentidaPorSensoresNormais: true,
        atacavelCom: ["acaoPreparada", "reacoes"] },
      sensorIndicaPosicao: { acao: "movimento",
        momento: "imediatamente",
        aliadosAtacamCom: "camuflagemTotal",
        chanceFalhaPorcento: 50 } },
    fugaParaLimbo: { acao: "reacao",
      efeito: "puxaUsuarioParaLimbo", defesa: "sucessoAutomatico",
      rolaTestes: false, sombraInerteTurnos: 3,
      proibidoComQualquerSombraInerte: true },
    limiteUso: { criarSombrasVezesPorCena: 1,
      criarMaximoNaMesmaAcao: true },
    avisoLivro: "desaconselhadoJogadorRecomendadoPdMImportante" };
}

export function planoShakuton(espirito = 0, nivelPoder = 0) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const nv = Math.max(0, Math.floor(dec(nivelPoder)));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 10 + 2 * esp, tamanhoMetros: esp,
      danoBaseAdicional: 2, fraquezaElemental: "suiton",
      basicosGratis: { katon: 1, fuuton: 1 },
      canhaoBasicosComNivel: "shakuton",
      elementosPermitidos: ["shakuton", "katon", "fuuton"] },
    efeitosPermitidos: [ef("canhao", 1), ef("orbe", 2),
      ef("raio", 2), ef("flechas", 3), ef("coluna", 4),
      ef("energizar", 4), ef("nuvem", 4), ef("soproDestrutivo", 4),
      ef("missil", 5), ef("ondaExplosiva", 5),
      ef("meteorosKaton", 9)],
    mumificar: { preRequisito: { shakuton: 5 },
      gatilho: "causarDanoEfeitoShakuton",
      resistir: { teste: "vigor", dif: "padrao-2",
        seFalhar: "sangramento1Nivel",
        danoImediatoInicioTurnoVitima: 2 },
      somenteEfeitosComTesteDeAcerto: true, incluiEnergizar: true,
      danoDivididoOuCumulativo: "sangramentoUmaVezNoMesmoAlvo" },
    kajousatsu: { nivel: 3, acao: "completa",
      alcance: "comumDoPoder", area: "verTexto",
      dano: "comumDoPoder", duracao: "concentracao",
      concentracaoMaxTurnos: 4, custoChakraPorNivelUsado: 1,
      esferas: 1,
      esfera: { diametroMetros: 0.5, quadradosGrid: 1,
        durezaImaginaria: "comumDoPoder" },
      aptidoesDeTecnica: "nenhumaExcetoMumificar",
      ataque: { teste: "cdContraDefesaDoAlvo",
        seSucesso: "alvoPodeDarPassoLivreSemAtaquesOportunos",
        seNaoSair: "danoComumDoPoder",
        bloqueioSomente: ["armaEspecialAntiTecnica",
          "armaEnergizadaSuiton"] },
      mover: { aPartirDoTurno: 2,
        momento: "gastarPadraoManterConcentracao",
        destino: "dentroDoAlcanceDoPoder" },
      ocupanteDoLocal: { inicioTurnoUsuario: "danoImediatoSemDefesa",
        entraNoLocal: "danoSemDefesa", grauDeDano: "2d8" },
      defensiva: { acao: "movimento", manobra: "defenderComTecnica",
        precisao: "cdNoLugarDeLM", alvo: "usuarioOuAliadoNoAlcance",
        sucesso: "esferaInterceptaEReduzDanoPelaDurezaImaginaria",
        durezaZero: "esferaDesaparece",
        movimentoInterceptacaoCausaDano: false,
        nuncaTerminaNaPosicaoDeOutraPessoa: true },
      evolucaoNv6: { esferas: nv / 2, concentracaoMaxTurnos: 5,
        nuncaMesmoEspaco: true,
        criaturaGrandeOuMaior: { danosNaoSomam: true,
          aumentoDanoBasePorEsfera: 1 } },
      evolucaoNv9: { concentracaoMaxTurnos: 6, duracao: "sustentada",
        outroDanoDoUsuario: "reduzidoAZero",
        mover: { escolheMomentoDoTurno: true, vezesPorTurno: 1,
          somenteNoProprioTurno: true } } } };
}

// v3.72.0 (Onda 63) lote 53 — contas fechadas (leitura; executor
// segue como está). Shouton (H2 p. 123–127): alcance 10+2Esp,
// +2 dureza/+1 Dif, exclusivos Nv4/6/7/8/10 e clone Vit 1/5;
// custos de Prisão/Aprimorar/Labirinto não constam. Souma no
// Jutsu (H2 p. 127–130): parasita −2, Combate Conjunto ½For+½For,
// Vida Partilhada grau+1 divide, Destruição Dif 9+VigorParasita.
export function planoShouton(espirito = 0, nivelPoder = 0,
  rastrear = 0, vitalidade = 0) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const nv = Math.max(0, Math.floor(dec(nivelPoder)));
  const ras = Math.max(0, Math.floor(dec(rastrear)));
  const vit = Math.max(0, Math.floor(dec(vitalidade)));
  return { base: { alcanceMetros: 10 + 2 * esp, tamanhoMetros: esp,
      durezaAdicional: 2, difResistenciaAdicional: 1,
      efeitosPermitidos: ["todosNinpou", "imergirDoton",
        "peleDePedraDoton"],
      basicosGratis: { doton: 1 }, canhaoBasicosComNivel: "shouton",
      elementosPermitidos: ["shouton", "doton"],
      vantagemElementalSobre: ["doton", "fuuton", "suiton"],
      desvantagemElementalContra: ["kikaiNinpou", "raiton"],
      materiaEfetivaContra: "plasma" },
    aptidoesRestritas: {
      barreiraRegenerativa: { preRequisito: { shouton: 5 },
        momento: "rodadaSeguinteSeResistirAteComecoDoTurno",
        acao: "livre", efeito: "renovaDurezaDaBarreira",
        vezesPorBarreira: 1 },
      cristalizacao: { preRequisitos: { shouton: 7,
          aptidao: "congelamento" },
        gatilho: "atingirAlvoCongeladoNaRodadaAnterior",
        acao: "livre", custoChakra: 4, grauDanoAdicional: 1,
        grauDanoMaximo: 4,
        somente: "tecnicaShoutonComAcertoContraDefesa" },
      cristalGuiado: { preRequisito: { shouton: 5 },
        gatilho: "inimigoEvitarAtaqueADistanciaShouton",
        refazer: "ataqueEDefesaACadaRodada",
        exigeConcentracao: true, custoChakraPorRodada: 2,
        precisaoDefesaOponentePorNovoTeste: 1 },
      congelamento: { preRequisito: { shouton: 6 },
        remissao: "H1 Cla Yuki p. 18" } },
    esferaDeCristal: { nivel: 4, acao: "padrao",
      alcanceMetros: 50 * ras,
      alvo: "umaCriaturaComAssinaturaConhecida",
      duracao: "concentracao", custoChakra: 2,
      usuarioDesprevenidoEnquantoUsa: true },
    prisaoCristalina: { nivel: 6, acao: "padrao", alcanceMetros: 1,
      alvo: "unico", duracao: "concentracao",
      base: "prisaoDeAguaNv3", contatoMantido: false,
      custoChakra: "naoConsta",
      evolucaoNv9: { alcance: "comumDoPoder",
        alvos: Math.floor(nv / 2),
        alternativa: "todosCapangasNoAlcance" } },
    prisma: { nivel: 7,
      preRequisitos: { barreira: 6, aptidao: "barreiraRegenerativa" },
      acao: "completa", alcance: "pessoal", duracao: "concentracao",
      custoChakra: "7+ataques", barreiraRegenerativaVezes: 2,
      ataque: { acao: "livre", vezesPorTurno: 1, efeito: "canhao" } },
    aprimorarTecnica: { nivel: 8, acao: "padrao",
      area: "circuloTamanhoComumDoPoder", duracao: "sustentada",
      pilares: 5, durezaPilar: "comumDoPoder",
      beneficio: { aptidao: "tecnicaPoderosa",
        melhoramentosPotencializar: 1, escolha: "jogador" },
      alcanca: ["usuario", "amistosas", "prestativas"],
      duraEnquantoPilaresIntactos: true, custoChakra: "naoConsta" },
    labirinto: { nivel: 10, preRequisito: { barreira: 9 },
      acao: "completa", area: "meiaEsferaDiametroComumDoPoder",
      duracao: "sustentada", dureza: "comumDoPoder+3",
      camuflagemTotal: ["usuario", "clonesDeCristal"],
      byakugan: { teste: "percepcao", dif: "comumDoPoder",
        sucesso: "negaCamuflagemAteFimDoTurno" },
      navegar: { acao: "completaPorTurno", teste: "rastrear",
        dif: "comumDoPoder", sucessosParaSair: 2,
        sucessoCriticoParaSair: 1 },
      destruir: "quebrarTodaADureza", custoChakra: "naoConsta" },
    suishouBunshin: { preRequisitos: { shouton: 1, aptidao: "clone" },
      acao: "padrao", duracao: "continua", alcance: "pessoal",
      custoChakraPorClone: 1, vitalidadeClone: vit / 5,
      fundeComCristais: "imergirDoton",
      diferenciamDoUsuario: ["rinnegan", "byakugan"] } };
}

export function planoSoumaNoJutsu(opcoes = {}) {
  const { vigorHospedeiro = 0,
  vigorParasita = 0, forcaHospedeiro = 0, forcaParasita = 0,
  nc = 0 } = opcoes ?? {};
  const vigH = Math.max(0, Math.floor(dec(vigorHospedeiro)));
  const vigP = Math.max(0, Math.floor(dec(vigorParasita)));
  const forH = Math.max(0, Math.floor(dec(forcaHospedeiro)));
  const forP = Math.max(0, Math.floor(dec(forcaParasita)));
  const nivel = Math.max(0, Math.floor(dec(nc)));
  return { nivel1: { preRequisito: { vigor: 2 },
      compra: "somenteCriacao",
      parasita: { reducaoAtributosHabilidadesPericias: 2, minimo: 0,
        contaNoLimitePenalidadePrecisao: false,
        vitalidadeEChakraComVigorEEspiritoReduzidos: 2 },
      fusao: { fundir: "movimento", separar: "livre" },
      separados: "regraParceiroLB269",
      juntos: { parasitaAcoesFisicas: "somenteAuxiliarHospedeiro",
        parasitaAcoesMentaisEPerceptivas: true,
        danoSomenteNoHospedeiro: true,
        condicaoFisicaDoParasitaEspelhadaNoHospedeiro: true },
      combateConjunto: { manobra: "golpearDeAmbos",
        danoLetal: forH / 2 + forP / 2, danoDeArma: false,
        contaComoPunhoDeFerroParaPreRequisitos: true,
        aptidoesDesarmadoBeneficiamExceto: ["danoExtra"],
        penalidadeDanoParceiro: false },
      anatomiaGemea: { atletismo: 2, disfarce: -4, procurar: 1,
        prontidao: 1 } },
    nivel2: { preRequisito: { vigor: 8 },
      duasVisoes: { podeSerFlanqueado: false },
      vidaPartilhada: { grauDanoAdicional: 1, divideIgualmente: true,
        sangramentoAoAumentarGrau: false,
        exemploBase10Grau3: { hospedeiro: 20, parasita: 20 } },
      membrosEscondidos: { requer: "pontoCego", finta: 1,
        fintaComPrestidigitacaoNoLugarDeAgilidade: true },
      poderPartilhado: "mesmosPoderesNiveisETecnicasDoHospedeiro",
      comboElementosGemeos: { requer: "espiritoOuInteligencia12",
        difAdicional: 2, danoAdicional: 3, divisaoParceiro: false,
        fundidosOuSeparados: true } },
    nivel3: { preRequisito: { vigor: 12 },
      ataqueOculto: { acao: "padraoDoParasita",
        gatilho: "inimigoSucessoDefesasBasicas",
        defesas: ["bloqueio", "esquiva", "antecipar"],
        danoAfetadoRegraParceiros: true, comManobras: false,
        incompativelComCombateConjunto: true },
      destruicaoParasita: { teste: "ataqueCCDoParasita",
        exigeSeparados: true,
        inicioTurnoParasita: { teste: "vigor", dif: 9 + vigP,
          seFalharPerdeVitalidade: vigP },
        controlaAcoesDoNovoHospedeiro: false,
        custoChakra: vigH / 2, chakraDoParasita: true,
        somenteSeAtaqueSucesso: true,
        vidaPartilhadaValeParaInimigoExcetoDestruicao: true,
        remocao: { danoGrau: [3, 4], autoDanoFixo: 2 * nivel,
          ignoraDurezaDeCorpo: true, semVidaPartilhada: true },
        usosPorCena: 1, erroNaoGastaUso: true } },
    regeneracaoGemea: { preRequisitos: { vigor: 4, soumaNoKou: 1 },
      beneficio: "regeneracaoLB193SomenteFundidos",
      hibernacao: { horas: 2,
        vitalidadeRecuperada: 10 + 2 * vigP,
        parasitaSemAcoes: true,
        hospedeiroPerdeBonusSoumaNoKou: true,
        fichasInalteradasParasitaMantemReducao2: true } } };
}

export function planoTessenjutsu(espirito = 0) {
  const esp = Math.max(0, Math.floor(dec(espirito)));
  return { base: { poderRecomendado: "fuuton",
      invocacaoRecomendada: "doninhaKuchiyoseComum",
      aptidoesRestritas: ["mestreDosLeques", "brisaDeNavalha",
        "capacidadeDosVentos"] },
    mestreDosLeques: { preRequisitos: { destreza: 6, fuuton: 3 },
      recebeSemPreRequisitos: ["usarArmaMarcialLequeGigante",
        "especialistaArmasLongas", "maestriaFuuton"],
      amortecerQueda: { requer: "portandoLequeGigante",
        acao: "livre", custoChakra: 1, negaTodoDanoDeQueda: true },
      lequeRefletor: { requer: { fuuton: 4 },
        apanharObjetosAoBloquearComLequeGigante: true,
        bloquearProjeteisComPrecisaoCD: true },
      lequeVoador: { requer: { fuuton: 4 }, efeito: "flutuarGAS54",
        semPrecisarFuuton5: true } },
    brisaDeNavalha: { preRequisitos: { espirito: 10, fuuton: 5 },
      efeito: "laminaDeVento7SemNivelNecessario",
      danoBasePorLamina: 3, laminas: Math.floor(esp / 2),
      custoChakra: Math.ceil(esp / 2), alcanceETamanho: "fuuton",
      fuuton7: "recebeLaminaDeVento7AlemDoEfeitoEscolhido",
      fuuton10: "evoluiAutomaticamenteSemEscolhaRegrasComuns" },
    capacidadeDosVentos: {
      preRequisito: "espiritoOuInteligencia12",
      comLequeGigante: { metaAptidoesComoAcaoParcialParaFuuton:
        ["potencializar", "tecnicaPoderosa"] },
      lequeAfiado: { requer: "afiarNoLequeGigante",
        danoDeArmaDe: 4, danoDeArmaPara: 5 },
      maximizar: { requer: "espiritoOuInteligencia15",
        recebe: "maximizarLB175SomenteFuuton",
        potencializarComoParcial: false } } };
}

export function planoZetsuSeitai(opcoes = {}) {
  const { espirito = 0, chakraTotal = 0,
  nivelMokuton = 0 } = opcoes ?? {};
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const chakra = Math.max(0, Math.floor(dec(chakraTotal)));
  const mokuton = Math.max(0, Math.floor(dec(nivelMokuton)));
  return { base: { usoAconselhado: "somentePdMReskinJogavel",
      exigencia: "anatomiaZetsuNaCriacao", senjutsu: false,
      poderRestrito: "mokutonEfeitosExtrasParaZetsu" },
    anatomiaZetsu: {
      nivel1: { imuneASangramento: true,
        precisaComerOuDormir: false,
        moldarCorpo: { requer: { disfarce: 10 }, limite: "narrador",
          precisaoSairAgarramentoEAlgemas: 2,
          incluiEfeitoAlgemar: true },
        armasNaturais: { requer: "usarArma",
          iguaisA: "armaCorpoACorpoNaoEspecialQueSabeUsar",
          custoVitalidade: 1, custoChakra: 0 } },
      nivel2: { preRequisito: { vigor: 8 },
        devorarCorpo: { minutosConcentracao: 10,
          ganha: "chakraRestanteDoCorpo", chakraIndefinido: 10,
          tetoChakra: chakra * 1.5, excessoPerdidoAposHoras: 8 },
        recuperarFerimentos: { acao: "parcial",
          vitalidadePorChakra: "1Por2" } },
      nivel3: { preRequisito: { vigor: 12 },
        transmitirChakra: { toque: true, alvos: "naoHostis",
          taxaPorRodada: esp / 2, exigeConcentracao: true },
        transplante: { somentePdM: true,
          requer: { aptidao: "cloneZetsu", medicina: 12 },
          duracao: "umaCena", curaDoenca: true,
          substituiMembrosEOrgaos: true,
          alvoRecebe: "anatomiaZetsuNivel1" } } },
    cloneZetsu: { preRequisito: { aptidao: "clone" },
      funcionaComo: "mokuBunshin",
      evoluiCom: ["cloneNivel2", "cloneVerdadeiro"],
      clonePerfeitoSubstituiOriginal: true,
      morteDoPrincipal: "cloneAssumeSemAumentoInstantaneoVitChakra",
      cloneReserva: { requer: { vigor: 12 },
        custoVitalidadePermanente: 3, custoChakraPermanente: 5,
        recuperaSeAssumirOuVoltarAosAtivos: true } },
    elementosIrrestritos: {
      preRequisitos: { espirito: 10, mokuton: 5 },
      nivelGratisNosCincoBasicos: 1,
      canhaoBasicosComNivel: "mokuton",
      podeComprarNiveisNosBasicos: true,
      limiteAfinidadeElementalLB89: false },
    efemeroptero: { nivel: 5,
      preRequisito: "imergirDotonOuMokuton",
      acao: "1MinutoEConcentracaoOuPadrao", alcanceMetros: 50 * esp,
      duracao: "concentracaoOuInstantanea", custoChakra: [5, 1],
      deslocamentoSubterraneoPorRodadaMetros: 50 * esp,
      custoAdicionalDeslocamento: 0,
      imergirPerfeito: { acao: "padrao", custoChakra: 1,
        atravessaMeioSolido: true,
        suscetivelAtaquesOportunos: false } },
    chuvaDeEsporo: { nivel: 7,
      preRequisitos: ["transmissor", "nuvem", "selarChakraMokuton",
        "cloneZetsu"],
      acao: "completa", alcance: "pessoal",
      area: "diametroComumDoPoder", duracao: "continua",
      custoChakra: mokuton,
      teste: "cdContraTodosNaAreaDefesasNormais",
      drenaChakraPorTurno: mokuton / 2,
      progressao: { turnos1: "esporosAtacaveisDurezaComumDoPoder",
        turnos3: "impedido", turnos8: "indefeso",
        turnos10: "clonesZetsuComChakraAbsorvido" },
      recolherChakra: { toque: "normalmenteCC", acao: "padrao" },
      deixaChakraNegativo: false,
      drenarModoEremitaKuchiyose: "transformadoEmPedraMorre",
      evolucaoNv10: { impedidoAposTurnos: 1, indefesoAposTurnos: 5,
        drenaAteMatarPorChakraNegativo: true } } };
}

export function planoArmasEspeciaisH2(opcoes = {}) {
  const { espirito = 0, nivelCC = 0,
  vigorVitima = 0, chakraTotal = 0 } = opcoes ?? {};
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const cc = Math.max(0, Math.floor(dec(nivelCC)));
  const vig = Math.max(0, Math.floor(dec(vigorVitima)));
  const chakra = Math.max(0, Math.floor(dec(chakraTotal)));
  const absorcao = 5 + 2 * vig;
  return { bastaoDeYagura: {
      base: { danoArma: 3, alcanceMetros: 2, critico: "15-16",
        itensPorComp: 1, compartimentos: 2,
        tipoDano: "esmagamento", tipo: "longa",
        preRequisito: "forcaOuDestreza10", acuidadeAplica: true },
      espelhoDAgua: { requer: "suitonOuSanbiSuiton5",
        usaSemPossuirEfeito: true,
        seJaPossuiAcao: "movimentoEmVezDePadrao" },
      reposicionar: { aoAcertarMoveMetros: 1, direcao: "qualquer",
        testeEvitar: { atributo: "vigor", dif: 2 + cc } },
      bastaoDeSuiton: {
        efeitosSemSelosDeMao: ["suiton", "sanbiSuiton"],
        bonusDanoBase: 1, bonusDureza: 1, bonusDifTestes: 1 } },
    tesouros: {
      base: { quantidade: 5,
        proficiencia: "umaCompraUsarArmaTesourosSeisCaminhos",
        preRequisitoComum:
          "forOuDes10EEsp10ChakraExpandidoOuEsp16ResistenciaMaiorEspirito",
        consumoChakraTemporario: chakra * 0.1,
        consumoAcumulaEntreTesouros: false,
        semPreRequisitos: "chakraZeradoEDesmaia" },
      bashousen: { danoArma: 0, alcanceMetros: null, critico: null,
        itensPorComp: 1, compartimentos: 1, tipo: "medianaUmaMao",
        cincoElementos: { efeitosNinpouComQualquerBasico: true,
          elementoPrecisaTerEfeitoDisponivel: true,
          consomeAcaoDoEfeito: true },
        semSelosDeMao: true, semConcentracaoCombateProximo: true,
        potencializarSemComprar: true,
        bloquearChakra: "qualquerTecnicaInclAreaIndestrutivel",
        energizavel: true, acuidadeAplica: true },
      koukinjou: { danoArma: 3, alcanceMetros: 6, critico: "15-16",
        itensPorComp: 2, compartimentos: 1,
        tipoDano: "esmagamento", tipo: "medianaUmaMao",
        punhoDeFerro: "enrolarNosPunhosUsaDanoDeArmaPunhoDeFerro",
        manobrasDeBraco: true,
        kotodamaExposto: {
          gatilho: "acertarGolpearOuBloquearAtaqueDesarmado",
          duraAte: "fimProximoTurnoUsuarioOuSerAtacado",
          defesaFixa: 9, dureza: 0, absorcao,
          destruidoDanoFixo: absorcao,
          exposicoesPorCenaPorPessoa: 1 },
        maosLivresQuandoNaoAtaca: true,
        energizavel: true, acuidadeAplica: true },
      shichiseiken: { danoArma: 3, alcanceMetros: null,
        critico: "15-16", itensPorComp: 2, compartimentos: 1,
        tipoDano: "corte", tipo: "medianaUmaMao",
        amaldicoarKotodama: {
          gatilho: "kotodamaAcertadoPelaShichiseiken",
          palavraMaisUsadaOuHomofona:
            "indefesaUmaRodadaParaSelamento",
          aoFalar: { dado: "1d8", ativaEm: [1, 2], chance: 0.25 },
          rodadaInteiraQuietaAtiva: true,
          saberCondicoes: { pericia: "ocultismo", dif: 23 } },
        dobraDePrata: { bonusPrestidigitacaoEsconder: 2,
          dobrarOuDesdobrarAcao: "parcial",
          comSaqueRapidoAcao: "livre",
          penalidadeDefesaPrimeiroAtaqueAposDesdobrar: -2,
          somentePrimeiraVezNaCena: true },
        energizavel: true, acuidadeAplica: true },
      benihisago: { danoArma: 0, alcanceMetros: 5 + esp,
        critico: null, itensPorComp: 2, compartimentos: 1,
        tipo: "medianaUmaMao",
        selarAlvo: { alvo: "indefesoNoAlcance", acao: "completa",
          mantemIndefesoAteProximoTurno: true,
          testeNoFimProximoTurno: { atributo: "forcaOuEscapar",
            dif: 9 + esp },
          falhaAutomaticaSeIndefesoDaShichiseiken: true,
          alvosPorVez: 1, limiteTotalSelados: null,
          exigeConcentracao: true,
          perderConcentracao: "cancelaEFalhaSelamento" },
        interiorDoPote: "definidoPeloMestre",
        reverterSelamento: { acao: "completa",
          retira: "quantosEQuaisAlvosSeladosQuiser" } },
      kohakuNoJouhei: { arma: false, usarArma: false,
        uso: "ferramentaDePlotDoNarrador",
        sela: "mesmoAmbienteENomeDoAlvoDitoPeloPortador" } } };
}

export function planoRashoumon(opcoes = {}) {
  const { atributo = 0, nivel = 1,
  portoes = 1 } = opcoes ?? {};
  const atr = Math.max(0, Math.floor(dec(atributo)));
  const nv = Math.min(3, Math.max(1, Math.floor(dec(nivel, 1))));
  const maxPortoes = nv === 3 ? 5 : nv === 2 ? 3 : 1;
  const qtd = Math.min(maxPortoes,
    Math.max(1, Math.floor(dec(portoes, 1))));
  const durezaTotal = atr + (nv === 3 ? 3 : nv === 2 ? 2 : 0);
  return { base: { preRequisito: "espiritoOuInteligencia8",
      aptidaoComum: true, segueRegrasKuchiyose: false,
      acao: "movimento", alcanceMetros: 5 + atr,
      paredeLarguraEAlturaMetros: atr / 2, duracao: "continua",
      custoChakra: atr / 2,
      precisaEspacoEntreUsuarioEInimigo: true,
      defesa: { teste: "lm", bonusPrecisao: 2,
        custoPagoAntesDoTeste: true },
      destruida: "protegidosSofremDiferencaAposDureza",
      permaneceAte: "fimDaCena",
      abrirFecharFace: { acao: "livre", vezesPorRodada: 1 } },
    durezaTotal, maxPortoes,
    nivel2: { preRequisito: "espiritoOuInteligencia12",
      bonusDureza: 2, maxPortoes: 3,
      invocarTodosAcao: "movimento",
      formacaoTrianguloEscapaSoPorCima: true,
      durezaPorPortao: durezaTotal / qtd,
      defesaContraCDParaAprisionaveis: true,
      umPortaoAcao: "parcial" },
    nivel3: { preRequisito: "espiritoOuInteligencia18",
      bonusDureza: 3, acumulaComNivel2: false, maxPortoes: 5,
      portoesRecebemDanoNaDureza: false,
      naoDestruiu: "danoIgnoradoDurezaSeMantem",
      invocarTodosAcao: "movimento",
      disposicao: "qualquerQueUsuarioDesejar",
      durezaPorPortao: durezaTotal / qtd,
      defesaContraCDParaAprisionaveis: true,
      umPortaoAcao: "parcial" } };
}

export function planoPoderesBijuuGas(opcoes = {}) {
  const { espirito = 0, nivel = 1,
  custoTecnicaAnulada = 0, difPadrao = 0 } = opcoes ?? {};
  const esp = Math.max(0, Math.floor(dec(espirito)));
  const nv = Math.max(1, Math.floor(dec(nivel, 1)));
  return { base: { paraNaoJinchuuriki: true, preRequisitoEspirito: 4,
      genialidadeAptidoes: ["talentoNaturalSoNinpou", "tecnicaAvancada",
        "capacidade", "controlePerfeito", "instintoDeBatalha"],
      limiteEspeciais: { aoiKaton: 2, sanbiSuiton: 1, yonbiYouton: 1,
        gobiFutton: 1, rokubiSuiton: 1 } },
    aoiKaton: { funcionaComo: "katon", desvantagemContraSuiton: false,
      dominioDoFogoGratisUsandoNivel: 5,
      tecnicasDependentesDeJinchuuriki: false,
      nekozume: { nivelMin: 4, acao: "parcial", duracao: "sustentada",
        custoChakra: 4, selosDeMao: false,
        danoArma: danoArmaNekozume(nv), bonusDanoMeioEspirito: esp / 2,
        tipoDano: "corte",
        criticoAprimoradoGratisComPreRequisitos: true,
        armaEspecialManobrasExcetoLongasOuPesadas: true,
        contaComoParaPreRequisitos: ["guerreiro", "lutador", "especialista"],
        ambidestria: false } },
    sanbiSuiton: { funcionaComo: "suiton", aptidoesTecnicaSuiton: true,
      sangosho: { nivelMin: 4, acao: "padrao", alcance: "toque",
        dano: null, condicoes: ["lento", "debilitado"],
        duracaoCondicoes: "restoDaCena",
        testeLibertar: { atributo: "forca", dif: difEscapeSangoshou(nv),
          aPartirDoTurno: 2, momento: "inicioDoTurno" },
        corais: { absorcao: absorcaoCorais(), dureza: durezaCorais(nv) },
        evolucaoNv6: "impedido", evolucaoNv10:
          "indefesoSeNaoLivrarAteFimDoSegundoTurno" },
      espelhoDAgua: { nivelMin: 5, acao: "padrao",
        duracao: "instantanea", manobra: "anularTecnica",
        anula: ["corpoACorpo", "toque", "projetil", "areaEmLinha"],
        qualquerNivelOuDano: true,
        custoChakra: custoEspelhoAgua(dec(custoTecnicaAnulada)) } },
    yonbiYouton: { base: { trataComo: "ninpou",
        alcanceMetros: alcanceYouton(esp),
        tamanhoMaximoMetros: tamanhoYouton(esp), danoAdicional: 2,
        desvantagemContra: "suiton", nivelGratis: { doton: 1, katon: 1 },
        canhaoDotonKatonUsaNivelYouton: true,
        elementosPermitidos: ["youton", "doton", "katon"],
        efeitosPermitidos: ["canhao", "orbe", "flechas", "coluna",
          "soproDestrutivo", "raio", "energizarSoPunho", "missil",
          "ondaExplosiva", "ricochete", "tremorDoton"] },
      mantoDeLava: { nivelMin: 5, preRequisito: "energizar",
        acao: "movimento", duracao: "sustentada",
        queimadura: { dano: "comumDoPoder", grau: 1,
          naoAplicaSeJaSofreuDanoNaAcao: true },
        ataqueCorporal: { opcoes: ["energizarYouton", "danoComumDoPoder"],
          custoChakra: nv },
        bloquearComArmaComum: "falhaAutomaticaEDestroiArma",
        bloquearComMaosNuas: "falhaAutomatica",
        danoIndireto: { gatilho: "defendeuEsquivaOuAnteciparComSucesso",
          teste: { atributo: "vigor",
            dif: Math.floor(dec(difPadrao)) - 2 },
          ataqueMultiplo: "umaVezSoSeErrarTodos", grau: 1,
          evolucaoNv8Grau: 2 },
        areaSuitonCancela: true },
      vulcao: { nivelMin: 10, acao: "completa", focos: 6,
        diametroFocoMetros: 10, segue: "meteorosKatonLB108",
        tremorNv4Junto: { acao: "livre", pagaCustoChakra: true },
        testesAcerto: 1, defesasDoAlvo: 2 } },
    gobiFutton: { segueNinpou: false,
      elementosPermitidos: ["futton", "suiton", "katon"],
      vaporRequer: "armaduraAVapor",
      ebulicao: { nivelMin: 2, acao: "padrao",
        area: "meiaEsferaOuCirculo2m", duracao: "instantanea",
        custoChakra: nv, nivelUsadoMin: nivelMinimoEbulicao(false),
        nivelUsadoMax: nv, testeAcerto: false,
        evitar: { atributos: ["agilidade", "prontidao"],
          dif: difEbulicao(nv, false),
          impedidoOuSemDeslocamentoNaoTesta: true },
        danoBase: danoBaseEbulicao(nv, false), dadosGrau: 2,
        ebulicao2: { requerNivel: 4, bonusDif: 1, bonusDanoBase: 2,
          nivelUsadoMin: nivelMinimoEbulicao(true) } },
      aceleracaoVapor: { nivelMin: 5, acao: "parcial",
        duracao: "sustentada", custoChakra: 3,
        penalidadeArmaduraPesada: false, acelerado: true,
        evolucaoNv8BonusAgilidade: bonusAgiAceleracaoVapor(nv) },
      forcaVapor: { nivelMin: 5, acao: "parcial", duracao: "sustentada",
        custoChakra: custoForcaVapor(5), bonusForca: bonusForcaVapor(5),
        aplicaEm: ["testesAtributo", "danoDesarmado"],
        juntoComAceleracaoAcao: "livrePagandoCustos",
        evolucoes: { nv7: { bonusForca: bonusForcaVapor(7),
            custoChakra: custoForcaVapor(7) },
          nv9: { bonusForca: bonusForcaVapor(9),
            custoChakra: custoForcaVapor(9) },
          nv10: { bonusForca: bonusForcaVapor(10),
            custoChakra: custoForcaVapor(10) } } } },
    rokubiSuiton: { funcionaComo: "suiton",
      tecnicasDeBolhas: { requer: "sopradorDeBolhas", selosDeMao: false,
        alvoDeImpedirSelos: false, podeSerDesarmado: true,
        bonusDano: 1, bonusDifResistencia: 1, dominioDaAgua: false,
        criacaoLivreEComunsComoBolhas: true },
      bolhaDeTinta: { nivelMin: 2, acao: "padrao", alvos: 1,
        dano: "comumDoPoder", cegoTurnos: 1,
        segundaVezNaCenaSucessoAutomaticoDoAlvo: true,
        evolucaoNv5: { maxAlvos: Math.floor(nv / 2),
          distanciaMaximaEntreAlvosMetros: 4 } },
      soproAcido: { nivelMin: 4, acao: "padrao", area: "cone",
        dano: "comumDoPoder", segue: "soproDestrutivoComEvolucoes" },
      bolhaSufocante: { nivelMin: 5, acao: "padrao", alcance: "toque",
        area: "circulo", duracao: "continua",
        sufocamentoDanoFixo: "danoComumDoPoder",
        libertar: "causarQualquerDanoABolhaDurezaComum" },
      bolhaFlutuante: { nivelMin: 7, preRequisito: "barreira6",
        acao: "completa", duracao: "concentracao", custoChakra: 3,
        maxPessoas: 2, periciaVooTemporaria: esp,
        deslocamentoMetros: deslocamentoBolhaFlutuante(nv),
        dureza: "dobroDoPadrao", atacarDeDentroDestroi: true,
        impedidoNaoCai: true, destruidaCai: true } } };
}

export function planoVeneficioGas(opcoes = {}) {
  const { veneficio = 0, categoria = 0 } = opcoes ?? {};
  const ven = Math.max(0, Math.floor(dec(veneficio)));
  const categorias = [
    { categoria: 0, preRequisitoVeneficio: 4, difFabricacao: 12, difTestesBase: 9 },
    { categoria: 1, preRequisitoVeneficio: 6, difFabricacao: 14, difTestesBase: 10 },
    { categoria: 2, preRequisitoVeneficio: 8, difFabricacao: 16, difTestesBase: 11 },
    { categoria: 3, preRequisitoVeneficio: 10, difFabricacao: 18, difTestesBase: 12 },
    { categoria: 4, preRequisitoVeneficio: 12, difFabricacao: 20, difTestesBase: 13 },
    { categoria: 5, preRequisitoVeneficio: 14, difFabricacao: 22, difTestesBase: 14 },
    { categoria: 6, preRequisitoVeneficio: 16, difFabricacao: 24, difTestesBase: 15 },
    { categoria: "especial", preRequisitoVeneficio: 20, difFabricacao: 30, difTestesBase: "difDokujutsu" }];
  const cat = categorias.find((c) => c.categoria === categoria)
    ?? categorias[0];
  return { base: { preRequisito: "quimico",
      reconhecer: { acao: "padrao", dif: "doVeneno",
        parcial: { acao: "parcial", precisao: -3 },
        falhaMargemMenorQue2: "sabeQueEVenenoSemEfeitos",
        laboratorioSimulaDados: 2, repetirNaCena: false } },
    fabricar: { idealSimulaDados: 2, idealTeste: false, minutos: 10,
      maxCompartimentos: 1, dosesPorCompartimento: 15,
      difFabricacao: cat.difFabricacao, adversoBonusDif: 4,
      bombasFumacaPorCompartimento: 6 },
    antidoto: { acao: "parcial", efeitoAposRodadas: 1,
      momento: "inicioProximoTurnoDeQuemAdministrou",
      soVenenoEspecifico: true, removePenalidades: true,
      fatigadoDaProximaCenaAte: "dormirOuTratamentoMedico" },
    contagio: { ingestao: { inicio: "10minutos" },
      inalacao: { inicioTurnos: 4,
        prenderRespiracao: { pericia: "cienciaNatural", acao: "livre",
          veneficioTreinadoSucessoAutomatico: true,
          depoisTesteSufocamentoInicioTurnos: true } },
      toque: { inicioTurnos: 3, exigeAtaqueComSucessoEDano: true,
        identificar: { pericia: "cienciaNatural", acao: "livre",
          veneficioTreinadoSucessoAutomatico: true } },
      correnteSanguinea: { inicio: "imediato", grauMinimoGolpe: 3 } },
    resistencia: { atributo: "vigor",
      momento: "inicioDeCadaTurnoDaVitima",
      difTestes: typeof cat.difTestesBase === "number"
        ? cat.difTestesBase + ven / 2 : cat.difTestesBase,
      efeitosComecamNaPrimeiraFalha: true, sucessosParaEncerrar: 3,
      regraTresSucessosCategoria7: false,
      retornoAposEncerrar: "aposFimDaCena",
      reexposicao: { acao: "livre", falhaPerdeUmSucesso: true,
        sucessoNaoContaParaTres: true },
      penalidadesAfetamResistencia: false },
    bombaFumacaVenenosa: { soInalacao: true,
      identificar: { pericia: "cienciasNaturais", acao: "reacao",
        dif: "igualResistencia", veneficioTreinadoSemTeste: true },
      prenderRespiracaoAcao: "livre", depoisVigorSufocamento: "LB278" },
    armaVenenosa: { correnteSanguineaTipos: ["corte", "perfuracao"],
      toqueTiposExtra: ["contusao", "manoplas"],
      dosesPorArmaOuCompartimentoProjeteis: 1, prepararMinutos: 1,
      concentracaoTotal: true, duracaoMeses: 1,
      energizarDestroiExcetoDokujutsu: true },
    categorias,
    mistura: { misturarDiferentes: false, duasBombasDiferentes: false,
      misturaSemEfeito: true, umVenenoPorPessoa: true,
      maiorCategoriaVence: true, mesmaCategoria: "umDadoDecide" } };
}

export function planoEspelhoAgua(custoTecnicaAnulada) {
  return { custoChakra: Math.max(3,
    Math.floor(dec(custoTecnicaAnulada))) };
}
