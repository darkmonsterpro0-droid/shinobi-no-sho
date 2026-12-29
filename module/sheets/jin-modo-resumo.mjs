/**
 * sheets/jin-modo-resumo.mjs — resumo do modo Jinchuuriki
 * vigente em texto (Frente 3 R36, H1 pp.24–25, 51–52).
 * Uma composição só p/ HUD e ficha: os números vêm do
 * helper síncrono do executor
 * (`actor._beneficiosModoJinchuuriki()`, R35) e do resumo
 * (`bonusPotenciaMaior`) — nenhum número copiado aqui.
 * Modo forjado/sem modo (beneficios.modo vazio) não cunha
 * benefício nem restrição. Estado em texto, nunca só cor.
 */
export const resumoModoJinTexto = (entrada, loc) => {
  const b = entrada?.beneficios;
  if (!b?.modo || typeof loc !== "function") return "";
  const partes = [];
  if (b.durezaCorpo > 0) partes.push(
    loc("SHINOBI.Loc.JinBeneficioDureza", "dureza de corpo {n}")
      .replace("{n}", b.durezaCorpo));
  if (b.modo === "kurama") {
    partes.push(loc("SHINOBI.Loc.JinBeneficioKurama",
      "Agilidade +{agi}; Potência da Besta Maior +{pot}; Sensor de Emoções Negativas; Transformação Parcial permitida")
      .replace("{agi}", b.bonusAgilidade ?? "")
      .replace("{pot}", entrada.bonusPotenciaMaior ?? ""));
  } else {
    if (b.bonusAgilidade > 0) partes.push(
      loc("SHINOBI.Loc.JinBeneficioAgilidade", "Agilidade +{n}")
        .replace("{n}", b.bonusAgilidade));
    if (b.modo === "forma" && entrada.bonusPotenciaMaior > 0)
      partes.push(loc("SHINOBI.Loc.JinBeneficioPotenciaMaior",
        "Potência da Besta Maior +{n}")
        .replace("{n}", entrada.bonusPotenciaMaior));
  }
  if (b.acelerado) partes.push(
    loc("SHINOBI.Loc.JinBeneficioAcelerado", "acelerado"));
  if (b.bonusDanoTecnicas > 0) partes.push(
    loc("SHINOBI.Loc.JinBeneficioTecnicas", "técnicas +{n} de dano")
      .replace("{n}", b.bonusDanoTecnicas));
  if (b.podeSelos === false) partes.push(
    loc("SHINOBI.Loc.JinBeneficioSelosProibidos",
      "selos de mão proibidos"));
  if (b.bloqueiaProjetil) partes.push(
    loc("SHINOBI.Loc.JinBeneficioBloqueiaProjetil",
      "bloqueia técnicas projéteis"));
  return partes.join(" · ");
};
