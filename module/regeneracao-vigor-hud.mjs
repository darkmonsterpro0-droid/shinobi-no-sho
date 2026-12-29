/**
 * regeneracao-vigor-hud.mjs — tile da Regeneração de Vigor
 * (H2 pp. 13–14) na carta Aptidões do HUD (Frente 3 R43,
 * gancho R42). O plano (planoRegeneracaoVigor) e o executor
 * (documents usarTecnicaAptidao) decidem pré-requisito, custo,
 * dano e cura; aqui a superfície só formata nota/estado/
 * motivo em texto visível (nunca só cor/title), sem copiar
 * número do livro, sem exibir alvo no HUD (mirar com T é do
 * Foundry; adjacência é da cena) e sem página na UI.
 */
const inteiro = (v) => Number.isFinite(v) ? Math.floor(v) : 0;

/** Estado do tile, ou null sem a aptidão/plano/loc.
 * ctx: {tem, vigor, espirito, planoInicial, planoManutencao}
 * — planos lidos da fonte única por quem monta o contexto. */
export function estadoRegeneracaoVigorHud(ctx, loc) {
  if (!ctx?.tem || typeof loc !== "function"
    || !ctx.planoInicial || !ctx.planoManutencao) return null;
  const ini = ctx.planoInicial, man = ctx.planoManutencao;
  const pre = ini.preRequisitos ?? {};
  const faltas = [];
  if (inteiro(ctx.vigor) < inteiro(pre.vigor))
    faltas.push(loc("SHINOBI.Loc.RegeneracaoVigorFaltaVigor",
      "Vigor {n}").replace("{n}", inteiro(pre.vigor)));
  if (inteiro(ctx.espirito) < inteiro(pre.espirito))
    faltas.push(loc("SHINOBI.Loc.RegeneracaoVigorFaltaEspirito",
      "Espírito {n}").replace("{n}", inteiro(pre.espirito)));
  const bloqueada = faltas.length > 0;
  const nota = loc("SHINOBI.Loc.RegeneracaoVigorNota",
    "Mire (T) o aliado adjacente (a 1 m) que vai morder; "
    + "sem aliado mirado, nada é gasto. "
    + "A adjacência é da cena.");
  const estadoTexto = loc("SHINOBI.Loc.RegeneracaoVigorEstado",
    "Mordida inicial: {custo} de chakra e {dano} de dano fixo "
    + "em você; o aliado recupera {curaVit} de Vitalidade e "
    + "{curaChakra} de chakra. Manutenção por concentração: "
    + "{custoManutencao} de chakra, sem dano, cura de novo no "
    + "fim de cada turno. O chakra pode ficar negativo.")
    .replace("{custo}", inteiro(ini.custoChakra))
    .replace("{dano}", inteiro(ini.danoFixo))
    .replace("{curaVit}", inteiro(ini.curaVitalidade))
    .replace("{curaChakra}", inteiro(ini.curaChakra))
    .replace("{custoManutencao}", inteiro(man.custoChakra));
  const motivo = bloqueada
    ? loc("SHINOBI.Loc.RegeneracaoVigorMotivoPre",
      "Falta {faltas} para usar — nada foi gasto.")
      .replace("{faltas}", faltas.join(", "))
    : "";
  const mordidaTexto = loc("SHINOBI.Loc.RegeneracaoVigorMordida",
    "Mordida inicial ({custo} de chakra, {dano} de dano fixo em você)")
    .replace("{custo}", inteiro(ini.custoChakra))
    .replace("{dano}", inteiro(ini.danoFixo));
  const manutencaoTexto = loc(
    "SHINOBI.Loc.RegeneracaoVigorManutencao",
    "Manutenção por concentração ({custo} de chakra, sem dano)")
    .replace("{custo}", inteiro(man.custoChakra));
  const aria = (rotulo) => [rotulo, nota, motivo]
    .filter(Boolean).join(" — ");
  return { bloqueada, nota, estadoTexto, motivo,
    mordidaTexto, manutencaoTexto,
    ariaMordida: aria(mordidaTexto),
    ariaManutencao: aria(manutencaoTexto) };
}

/** Modo do botão → opts exatas do executor. Só "manutencao"
 * cunha a opção; qualquer outro valor é a mordida inicial. */
export function optsRegeneracaoVigorHud(modo) {
  return modo === "manutencao" ? { opcao: "manutencao" } : {};
}
