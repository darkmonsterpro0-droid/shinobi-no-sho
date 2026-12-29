/**
 * daikiga-hud.mjs — bloco Daikiga (Fome Insaciável) no HUD
 * Poder e na ficha Poderes (Frente 3 R46, gancho R45). O
 * executor usarDaikiga (documents, H2 pp.30–32) decide
 * posse, pré-requisitos, drenos, saldo armazenado com teto
 * e expiração, custos e rollback a partir dos planos puros
 * (planoIngestaoChakra/planoRakanken/planoTerraInsaciavel,
 * fora do grafo estático — carga lazy com cache abaixo);
 * aqui a superfície só formata estado/saldo/motivo em texto
 * visível (nunca só cor/title), sem copiar número do livro:
 * todo valor vem do plano injetado ou da flag relida com o
 * mesmo clamp do executor. Sem aptidão ativa escolhida,
 * null e nenhum bloco. Sem página/fonte na UI; alvo não é
 * exibido (marcar com T é do Foundry, nota em texto).
 * Cortina/Golem já rolam na grade do container pelo mesmo
 * executor de efeito — sem botão duplicado aqui.
 */
const inteiro = (v) => typeof v === "number" && Number.isFinite(v)
  ? Math.floor(v) : null;

// Planos fora do grafo estático (Onda 83): carga lazy uma
// vez, cache p/ HUD/ficha montarem o contexto síncrono;
// quem chama re-renderiza quando a carga termina.
let planosCache = null;
let planosPromessa = null;
export const planosDaikigaCache = () => planosCache;
export function carregarPlanosDaikiga() {
  planosPromessa ??= import("./automacao-planos.mjs")
    .then((mod) => { planosCache = mod; return mod; })
    .catch(() => null);
  return planosPromessa;
}

/** Estado do bloco, ou null sem aptidão ativa/plano/loc.
 * `entrada`: escolhidos/atributos/saldos/flags lidos da
 * ficha por quem monta o contexto + planos já calculados;
 * `loc(chave, reserva)` localiza. */
export function estadoDaikigaHud(entrada, loc) {
  const esc = entrada?.escolhidos ?? {};
  const temIngestao = esc.ingestaoDeChakra === true;
  const temRakanken = esc.rakanken === true;
  const temTerra = esc.terraInsaciavel === true;
  const planoIng = entrada?.planoIngestao;
  if ((!temIngestao && !temRakanken && !temTerra)
    || typeof loc !== "function" || !planoIng) return null;
  const fmt = (chave, reserva, valores = {}) =>
    loc(chave, reserva).replace(/\{(\w+)\}/g,
      (_, nome) => String(valores[nome] ?? ""));
  const espirito = inteiro(entrada.espirito) ?? 0;
  const forca = inteiro(entrada.forca) ?? 0;
  const chakraAtual = inteiro(entrada.chakraAtual) ?? 0;
  const vitAtual = inteiro(entrada.vitalidadeAtual) ?? 0;
  const vitMax = inteiro(entrada.vitalidadeMax) ?? vitAtual;

  // Saldo armazenado: mesmo clamp/expiração do executor
  // (teto/horas do plano; sem relógio do mundo, sem expirar
  // na superfície — a mesa confere, executor idem).
  const bruto = entrada.saldoFlag;
  const agora = inteiro(entrada.agoraWorldTime);
  const expira = inteiro(bruto?.expiraWorldTime);
  const expirado = agora !== null && agora > 0
    && expira !== null && expira > 0 && agora >= expira;
  const teto = inteiro(planoIng.tetoArmazenado) ?? 0;
  const saldo = expirado ? 0 : Math.min(teto,
    Math.max(0, inteiro(bruto?.saldo) ?? 0));
  const saldoTexto = expirado
    ? fmt("SHINOBI.Loc.DaikigaSaldoExpirado",
      "Chakra armazenado expirado — saldo {saldo}/{teto}.",
      { saldo, teto })
    : fmt("SHINOBI.Loc.DaikigaSaldo",
      "Chakra armazenado: {saldo}/{teto} (por {horas}h; "
      + "excedente disperso)",
      { saldo, teto, horas: planoIng.horasArmazenado });

  const opcoes = [];
  const add = (opcao) => opcoes.push({ nota: "", motivo: "",
    bloqueada: false, ...opcao,
    ariaLabel: [opcao.rotulo, opcao.detalhe, opcao.nota,
      opcao.motivo].filter(Boolean).join(" — ") });

  if (temIngestao) {
    const faltaEsp = espirito < planoIng.preRequisitoEspirito;
    add({ efeitoId: "ingestaoDeChakra", subId: "",
      rotulo: loc("SHINOBI.Loc.DaikigaIngestaoRotulo",
        "Ingestão de Chakra — drenar"),
      detalhe: fmt("SHINOBI.Loc.DaikigaIngestaoDetalhe",
        "Padrão/concentração · drena {drena} por turno",
        { drena: planoIng.drenaPorTurno }),
      nota: loc("SHINOBI.Loc.DaikigaIngestaoNota",
        "Marque a vítima Indefeso com T; ao absorver, pode "
        + "curar um ferimento permanente (não membro perdido)."),
      bloqueada: faltaEsp,
      motivo: faltaEsp
        ? fmt("SHINOBI.Loc.DaikigaIngestaoFaltaEspirito",
          "Exige Espírito {n} — Espírito atual {atual}.",
          { n: planoIng.preRequisitoEspirito, atual: espirito })
        : "" });
    const custoVit = inteiro(planoIng.custoChakraPorVitalidade) ?? 0;
    const vitFalta = Math.max(0, vitMax - vitAtual);
    const quantidadeMax = custoVit > 0
      ? Math.min(Math.floor(saldo / custoVit), vitFalta) : 0;
    const motivoCurar = vitFalta <= 0
      ? loc("SHINOBI.Loc.DaikigaCurarVitCheia",
        "Vitalidade já está no máximo.")
      : quantidadeMax < 1
        ? fmt("SHINOBI.Loc.DaikigaCurarSemSaldo",
          "Sem chakra armazenado suficiente: recuperar 1 "
          + "custa {custo}, saldo {saldo}.",
          { custo: custoVit, saldo })
        : "";
    add({ efeitoId: "ingestaoDeChakra", subId: "curarVitalidade",
      rotulo: loc("SHINOBI.Loc.DaikigaCurarRotulo",
        "Recuperar Vitalidade (parcial)"),
      detalhe: fmt("SHINOBI.Loc.DaikigaCurarDetalhe",
        "{custo} de chakra armazenado por 1 de Vitalidade "
        + "· saldo {saldo}", { custo: custoVit, saldo }),
      precisaQuantidade: true,
      quantidadeRotulo: loc(
        "SHINOBI.Loc.DaikigaCurarQuantidade",
        "Vitalidade a recuperar"),
      quantidadeMax: Math.max(1, quantidadeMax),
      bloqueada: !!motivoCurar, motivo: motivoCurar });
  }

  const estados = [];
  const planoRak = entrada.planoRakanken;
  if (temRakanken && planoRak) {
    const faltas = [];
    if (forca < planoRak.preRequisitos.forca)
      faltas.push(fmt("SHINOBI.Loc.DaikigaFaltaForca",
        "Força {n}", { n: planoRak.preRequisitos.forca }));
    if (!temIngestao)
      faltas.push(loc("SHINOBI.Loc.DaikigaFaltaIngestao",
        "Ingestão de Chakra"));
    if (entrada.temLutador !== true)
      faltas.push(loc("SHINOBI.Loc.DaikigaFaltaLutador",
        "Lutador"));
    const motivoPre = faltas.length
      ? fmt("SHINOBI.Loc.DaikigaFaltaPre",
        "Falta {faltas} para usar — nada foi gasto.",
        { faltas: faltas.join(", ") }) : "";
    const semChakra = !motivoPre
      && chakraAtual < planoRak.custoChakra;
    add({ efeitoId: "rakanken", subId: "forca",
      rotulo: fmt("SHINOBI.Loc.DaikigaRakankenRotulo",
        "Rakanken — +{bonus} de Força",
        { bonus: planoRak.bonusForca }),
      detalhe: fmt("SHINOBI.Loc.DaikigaRakankenDetalhe",
        "Livre · {custo} de chakra · até o fim do {turnos}º turno",
        { custo: planoRak.custoChakra,
          turnos: planoRak.duracaoTurnos }),
      bloqueada: !!motivoPre || semChakra,
      motivo: motivoPre || (semChakra
        ? fmt("SHINOBI.Loc.DaikigaSemChakra",
          "Sem chakra: custa {custo}, saldo {saldo}.",
          { custo: planoRak.custoChakra, saldo: chakraAtual })
        : "") });
    const semArmazenado = !motivoPre
      && saldo < planoRak.ingestaoForcaCustoChakra;
    add({ efeitoId: "rakanken", subId: "ingestaoForca",
      rotulo: loc("SHINOBI.Loc.DaikigaIngestaoForcaRotulo",
        "Ingestão de Força — levantar como Grande"),
      detalhe: fmt("SHINOBI.Loc.DaikigaIngestaoForcaDetalhe",
        "Livre · {custo} de chakra armazenado · "
        + "{min} kg–{max} kg por uma cena",
        { custo: planoRak.ingestaoForcaCustoChakra,
          min: planoRak.levantaKgMin,
          max: planoRak.levantaKgMax }),
      bloqueada: !!motivoPre || semArmazenado,
      motivo: motivoPre || (semArmazenado
        ? fmt("SHINOBI.Loc.DaikigaIngestaoForcaSemSaldo",
          "Sem chakra armazenado suficiente: custa {custo}, "
          + "saldo {saldo} (chakra comum não paga).",
          { custo: planoRak.ingestaoForcaCustoChakra, saldo })
        : "") });
    const rakFlag = entrada.rakankenFlag;
    const turnosRestantes = inteiro(rakFlag?.turnosRestantes) ?? 0;
    if (turnosRestantes > 0)
      estados.push(fmt("SHINOBI.Loc.DaikigaRakankenEstado",
        "Rakanken ativo: +{bonus} de Força, {turnos} turno(s) "
        + "restante(s).",
        { bonus: inteiro(rakFlag?.bonusForca)
            ?? planoRak.bonusForca, turnos: turnosRestantes }));
    if (forca >= planoRak.supressao.forcaMinima)
      estados.push(loc("SHINOBI.Loc.DaikigaSupressaoNota",
        "Supressão: Bloqueio contra qualquer corpo a corpo "
        + "(salvo ignora Dureza/Absorção), imune a Soco "
        + "Agarrado, bloqueia Chute Inverso."));
    if (entrada.ingestaoForcaFlag)
      estados.push(fmt(
        "SHINOBI.Loc.DaikigaIngestaoForcaEstado",
        "Ingestão de Força ativa nesta cena: levantamento "
        + "como Grande ({min} kg–{max} kg).",
        { min: inteiro(entrada.ingestaoForcaFlag.levantaKgMin)
            ?? planoRak.levantaKgMin,
          max: inteiro(entrada.ingestaoForcaFlag.levantaKgMax)
            ?? planoRak.levantaKgMax }));
  }

  const planoTerra = entrada.planoTerra;
  if (temTerra && planoTerra) {
    const faltas = [];
    if (!temIngestao)
      faltas.push(loc("SHINOBI.Loc.DaikigaFaltaIngestao",
        "Ingestão de Chakra"));
    if ((inteiro(entrada.nivelDoton) ?? 0)
      < planoTerra.preRequisitos.doton)
      faltas.push(fmt("SHINOBI.Loc.DaikigaFaltaDoton",
        "Doton Nv {n}", { n: planoTerra.preRequisitos.doton }));
    const motivoPre = faltas.length
      ? fmt("SHINOBI.Loc.DaikigaFaltaPre",
        "Falta {faltas} para usar — nada foi gasto.",
        { faltas: faltas.join(", ") }) : "";
    add({ efeitoId: "terraInsaciavel", subId: "drenar",
      rotulo: loc("SHINOBI.Loc.DaikigaTerraRotulo",
        "Terra Insaciável — drenar a redoma"),
      detalhe: fmt("SHINOBI.Loc.DaikigaTerraDetalhe",
        "Concentração tocando a Barreira · drena {drena} "
        + "de cada preso", { drena: planoTerra.drenaPorTurno }),
      nota: loc("SHINOBI.Loc.DaikigaTerraNota",
        "Marque com T quem está dentro da redoma; o dreno "
        + "pode deixar o chakra abaixo de zero."),
      bloqueada: !!motivoPre, motivo: motivoPre });
    const jaAplicada = Array.isArray(entrada.prisaoFlag)
      && entrada.prisaoFlag.includes("atual");
    const motivoPrisao = motivoPre || (jaAplicada
      ? loc("SHINOBI.Loc.DaikigaPrisaoJaAplicada",
        "Já aplicada nesta barreira.") : "");
    add({ efeitoId: "terraInsaciavel",
      subId: "prisaoIndestrutivel",
      rotulo: loc("SHINOBI.Loc.DaikigaPrisaoRotulo",
        "Prisão Indestrutível — renovar a dureza"),
      detalhe: fmt("SHINOBI.Loc.DaikigaPrisaoDetalhe",
        "Parcial · paga de novo o custo da Barreira "
        + "Nv {nivel} · 1× por barreira",
        { nivel: planoTerra.prisaoBarreiraNivel }),
      precisaRodadaSeguinte: true,
      rodadaRotulo: loc("SHINOBI.Loc.DaikigaPrisaoRodada",
        "Já é a rodada seguinte à Barreira que enjaula"),
      bloqueada: !!motivoPrisao, motivo: motivoPrisao });
  }

  // R47 — Cortina de Poeira (H2 p.32): campo do nível do
  // Tremor declarado no bloco; o tile da Cortina lê o
  // campo e passa nivelTremor ao executor (que clamp
  // 1..Doton e cobra metade pelo plano). Padrão = o do
  // executor sem declaração (container clampado ao
  // Doton), custo mostrado = planoCortina injetado.
  // Sem Terra/plano, nenhum campo; faltas nomeadas
  // bloqueiam (mesmos pré-requisitos do executor).
  let cortinaTremor = null;
  const planoCortina = entrada.planoCortina;
  if (temTerra && planoTerra && planoCortina) {
    const nivelMax = Math.max(1,
      inteiro(entrada.nivelDoton) ?? 1);
    const nivelPadrao = Math.max(1, Math.min(nivelMax,
      inteiro(entrada.nivelTremorPadrao) ?? nivelMax));
    const faltas = [];
    if (!temIngestao)
      faltas.push(loc("SHINOBI.Loc.DaikigaFaltaIngestao",
        "Ingestão de Chakra"));
    if (entrada.temLutarAsCegasOuSensor === false)
      faltas.push(loc(
        "SHINOBI.Loc.ExigenciaLutarAsCegasSensor",
        "Lutar às Cegas ou habilidade de sensor"));
    if (entrada.temTremorAprendido === false)
      faltas.push(loc("SHINOBI.Loc.ExigenciaTremorDoton",
        "efeito Tremor de Doton"));
    const motivo = faltas.length
      ? fmt("SHINOBI.Loc.DaikigaFaltaPre",
        "Falta {faltas} para usar — nada foi gasto.",
        { faltas: faltas.join(", ") }) : "";
    const rotulo = loc(
      "SHINOBI.Loc.DaikigaCortinaTremorRotulo",
      "Cortina de Poeira — nível do Tremor");
    const nota = fmt("SHINOBI.Loc.DaikigaCortinaTremorNota",
      "Junto do Tremor (CC em vez de CD); no nível "
      + "mostrado custa {custo} de chakra — declare o "
      + "nível e use a Cortina de Poeira.",
      { custo: inteiro(planoCortina.custoChakra) ?? 0 });
    cortinaTremor = { rotulo, nota, motivo,
      bloqueada: !!motivo, nivelMin: 1, nivelMax,
      nivelPadrao,
      custoPadrao: inteiro(planoCortina.custoChakra) ?? 0,
      ariaLabel: [rotulo, nota, motivo]
        .filter(Boolean).join(" — ") };
  }

  return { titulo: loc("SHINOBI.Loc.DaikigaTitulo",
      "Daikiga — Fome Insaciável"),
    saldo, teto, expirado, saldoTexto,
    estadoTexto: estados.join(" "), opcoes, cortinaTremor };
}

/** Contexto do ator p/ HUD/ficha: lê escolhidos/flags/
 * atributos da ficha e calcula os planos injetados.
 * Sem ator/planos/loc, null (nada cunhado). */
export function contextoDaikigaHud(actor, planosMod, loc) {
  if (!actor || !planosMod || typeof loc !== "function"
    || typeof actor._temEfeitoEscolhido !== "function")
    return null;
  const escolhidos = {
    ingestaoDeChakra: actor._temEfeitoEscolhido(
      "ingestaoDeChakra") === true,
    rakanken: actor._temEfeitoEscolhido("rakanken") === true,
    terraInsaciavel: actor._temEfeitoEscolhido(
      "terraInsaciavel") === true };
  if (!escolhidos.ingestaoDeChakra && !escolhidos.rakanken
    && !escolhidos.terraInsaciavel) return null;
  const flag = (id) => typeof actor._flagAptidao === "function"
    ? actor._flagAptidao(id) : null;
  const espirito = actor.atributo?.("esp") ?? 0;
  const forca = actor.atributo?.("for") ?? 0;
  const recursos = actor.system?.recursos ?? {};
  // R47 — padrão do Tremor = padrão do executor sem
  // declaração: nível do container Daikiga clampado ao
  // Doton; pré-requisitos da Cortina relidos da ficha.
  const nivelDoton = actor.nivelPoderComum?.("doton") ?? 0;
  const container = [...(actor.items ?? [])].find((i) =>
    i?.type === "hijutsu"
    && i?.system?.hijutsuId === "daikiga") ?? null;
  const nivelContainer = inteiro(container?.system?.nivel);
  const nivelTremorPadrao = Math.max(1, Math.min(
    Math.max(1, nivelDoton), nivelContainer ?? nivelDoton));
  return estadoDaikigaHud({ escolhidos, espirito, forca,
    chakraAtual: recursos.chakra?.value ?? 0,
    chakraMax: recursos.chakra?.max ?? 0,
    vitalidadeAtual: recursos.vitalidade?.value ?? 0,
    vitalidadeMax: recursos.vitalidade?.max ?? 0,
    temLutador: actor.temAptidao?.("lutador") === true,
    nivelDoton, nivelTremorPadrao,
    temLutarAsCegasOuSensor:
      actor.temAptidao?.("lutarAsCegas") === true
      || actor.temTalentoId?.("lutarAsCegas") === true
      || actor.temSensor?.() === true,
    temTremorAprendido: typeof
      actor._nivelEfeitoComumAprendido === "function"
      ? !!actor._nivelEfeitoComumAprendido("tremor", "doton")
      : null,
    saldoFlag: flag("chakraArmazenadoDaikiga"),
    agoraWorldTime: globalThis.game?.time?.worldTime,
    rakankenFlag: flag("rakankenAtivoDaikiga"),
    ingestaoForcaFlag: flag("ingestaoForcaDaikiga"),
    prisaoFlag: flag("prisaoIndestrutivelDaikiga"),
    planoIngestao: planosMod.planoIngestaoChakra(espirito,
      recursos.chakra?.max ?? 0),
    planoRakanken: planosMod.planoRakanken(forca),
    planoTerra: planosMod.planoTerraInsaciavel(espirito),
    planoCortina: planosMod.planoCortinaPoeira(
      nivelTremorPadrao, nivelContainer ?? nivelTremorPadrao) },
    loc);
}

/** O ator tem aptidão ativa Daikiga? (p/ disparar a carga
 * lazy dos planos só p/ quem tem o bloco.) */
export const temDaikigaAtivo = (actor) =>
  typeof actor?._temEfeitoEscolhido === "function"
  && ["ingestaoDeChakra", "rakanken", "terraInsaciavel"]
    .some((id) => actor._temEfeitoEscolhido(id) === true);
