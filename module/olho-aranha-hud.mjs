/**
 * olho-aranha-hud.mjs — superfície do Olho de Aranha
 * (Frente 3 R47, gancho R46; H2 p. 34). O executor
 * (documents) grava o estado pago no ativar/manter, cobra
 * o Perito visual declarado (olhoVisual em
 * rollAtributo/rollPericia de Percepção) pelo custo do
 * plano antes de rolar, não acumula com Perito comprado
 * e concede Mira Apurada com Grau de Dano mínimo do
 * plano; aqui só estado/declaração em texto visível
 * (nunca só cor/title), sem copiar número do livro:
 * custo/grau vêm do plano injetado, bônus do Perito de
 * quem monta o contexto. Sem posse escolhida, null e
 * nenhum bloco (flag forjada sem posse não cunha — o
 * estado ativo é relido do executor). Sem página/fonte
 * na UI. A declaração vale só p/ o próximo teste de
 * Percepção: quem chama guarda o toggle e limpa após
 * rolar, p/ não cobrar de novo sem o jogador declarar.
 */
const inteiro = (v) => typeof v === "number" && Number.isFinite(v)
  ? Math.floor(v) : null;

/** Estado do bloco, ou null sem posse/plano/loc.
 * `entrada`: posse/estado/chakra lidos da ficha por quem
 * monta o contexto + plano já calculado + bônus do
 * Perito; `loc(chave, reserva)` localiza. */
export function estadoOlhoAranhaHud(entrada, loc) {
  const plano = entrada?.plano;
  if (entrada?.temOlho !== true || !plano
    || typeof loc !== "function") return null;
  const fmt = (chave, reserva, valores = {}) =>
    loc(chave, reserva).replace(/\{(\w+)\}/g,
      (_, nome) => String(valores[nome] ?? ""));
  const ativo = entrada.ativo === true;
  const declarado = entrada.declarado === true;
  const chakraAtual = inteiro(entrada.chakraAtual) ?? 0;
  const custoAtivar = inteiro(plano.custoChakra) ?? 0;
  const custoVisual = inteiro(
    plano.custoChakraPorTesteVisual) ?? 0;
  const motivo = !ativo
    ? fmt("SHINOBI.Loc.OlhoMotivoInativo",
      "Ative o Olho de Aranha antes (ação parcial, "
      + "{custo} de chakra) para declarar o teste visual.",
      { custo: custoAtivar })
    : chakraAtual < custoVisual
      ? fmt("SHINOBI.Loc.OlhoMotivoSemChakra",
        "Sem chakra para o teste visual: custa {custo}, "
        + "saldo {saldo}.",
        { custo: custoVisual, saldo: chakraAtual })
      : "";
  const titulo = loc("SHINOBI.Loc.OlhoTitulo",
    "Olho de Aranha");
  const estadoTexto = ativo
    ? loc("SHINOBI.Loc.OlhoEstadoAtivo",
      "Olho de Aranha ativo (ativação paga; dura até o "
      + "fim da cena).")
    : fmt("SHINOBI.Loc.OlhoEstadoInativo",
      "Olho de Aranha não está ativo — ativar/manter é "
      + "ação parcial e consome {custo} de chakra.",
      { custo: custoAtivar });
  const detalheTexto = fmt("SHINOBI.Loc.OlhoDetalhe",
    "Perito visual +{bonus} em testes de Percepção · "
    + "{custo} de chakra por teste · com Mira Apurada, "
    + "Grau de Dano mínimo {grau} ao acertar.",
    { bonus: inteiro(entrada.bonusPerito) ?? 0,
      custo: custoVisual,
      grau: inteiro(plano.grauDanoMinimoMiraApurada) ?? 0 });
  const notaTexto = loc("SHINOBI.Loc.OlhoNota",
    "Declare o teste visual antes de rolar Percepção: "
    + "vale só para o próximo teste de Percepção e não "
    + "acumula com Perito já comprado na perícia (nesse "
    + "caso, nada é cobrado).");
  const rotuloDeclaracao = loc(
    "SHINOBI.Loc.OlhoDeclararRotulo",
    "Declarar teste visual do Olho de Aranha");
  const estadoDeclaracao = declarado
    ? loc("SHINOBI.Loc.OlhoDeclarado",
      "declarado para o próximo teste")
    : loc("SHINOBI.Loc.OlhoNaoDeclarado", "não declarado");
  return { titulo, ativo, declarado, estadoTexto,
    detalheTexto, notaTexto, rotuloDeclaracao,
    estadoDeclaracao, custoAtivar, custoVisual,
    // Declarado pode desdeclarar mesmo bloqueado: o
    // toggle nunca trava o jogador no estado cobrado.
    bloqueada: !!motivo && !declarado, motivo,
    ariaLabel: [rotuloDeclaracao, estadoDeclaracao,
      estadoTexto, detalheTexto, notaTexto, motivo]
      .filter(Boolean).join(" — ") };
}

/** Contexto do ator p/ HUD/ficha: posse e estado ativo
 * relidos do executor (posse escolhida + flag paga);
 * sem ator/planos/loc, null (nada cunhado). */
export function contextoOlhoAranhaHud(actor, planosMod, loc,
    { declarado = false, bonusPerito = 0 } = {}) {
  if (!actor || !planosMod || typeof loc !== "function"
    || typeof actor._temEfeitoEscolhido !== "function")
    return null;
  const temOlho = actor._temEfeitoEscolhido(
    "olhoDeAranha") === true;
  if (!temOlho) return null;
  const ativo = typeof actor._olhoDeAranhaAtivo === "function"
    ? actor._olhoDeAranhaAtivo() === true
    : actor._flagAptidao?.("olhoDeAranhaAtivo") === true;
  return estadoOlhoAranhaHud({ temOlho, ativo,
    declarado: declarado === true,
    chakraAtual: actor.system?.recursos?.chakra?.value ?? 0,
    bonusPerito,
    plano: planosMod.planoOlhoDeAranha() }, loc);
}

/** O ator tem o Olho escolhido? (p/ disparar a carga
 * lazy dos planos só p/ quem tem o bloco.) */
export const temOlhoAranha = (actor) =>
  typeof actor?._temEfeitoEscolhido === "function"
  && actor._temEfeitoEscolhido("olhoDeAranha") === true;
