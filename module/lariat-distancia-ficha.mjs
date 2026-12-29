/**
 * lariat-distancia-ficha.mjs — campo de distância do Lariat
 * (Frente 3 R39, gancho R38). O executor já aceita a distância
 * declarada da cena (opts.distanciaAntesMetros, documents
 * _ctxKamijutsu → plano) e sem distância não cunha bônus;
 * faltava a superfície declarar. Padrão da casa p/ fato da
 * cena na linha do efeito: Correnteza R8 / Nara R17.
 *
 * Nenhum número copiado: nível da evolução, passo, teto e
 * bônus base são campos de planoNintaijutsuH1 (fonte única,
 * expostos na R41; a sonda caiu). Sem página/fonte na UI.
 */
import { planoNintaijutsuH1 } from "./automacao.mjs";

/** Estado do campo p/ o nível comprado do container: null
 * abaixo da evolução (sem campo, nada cunhado); senão os
 * números do plano p/ a superfície formatar o texto.
 * R41: campos expostos no plano, sonda caiu. */
export function estadoLariatDistancia(nivelComprado) {
  if (typeof nivelComprado !== "number"
    || !Number.isFinite(nivelComprado)) return null;
  const lariat = planoNintaijutsuH1({ nivel: nivelComprado })
    .efeitos?.lariat;
  if (!lariat || nivelComprado < lariat.nivelEvolucaoBonusNv8)
    return null;
  return { nivelEvolucao: lariat.nivelEvolucaoBonusNv8,
    passoMetros: lariat.passoBonusEvolucaoNv8Metros,
    bonusPorPasso: planoNintaijutsuH1({
      nivel: nivelComprado,
      distanciaAntesMetros: lariat.passoBonusEvolucaoNv8Metros })
      .efeitos.lariat.bonusEvolucaoNv8,
    tetoBonus: lariat.tetoBonusEvolucaoNv8,
    bonusBase: lariat.bonusBase };
}

/** Valor bruto do campo → distância declarada ou undefined
 * (vazio/inválido/negativo = não declarada, executor não
 * cunha bônus). Zero declarado vale (bônus zero do plano). */
export function distanciaDeclaradaLariat(bruto) {
  if (bruto === null || bruto === undefined
    || (typeof bruto === "string" && !bruto.trim()))
    return undefined;
  const n = Number(bruto);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
}

/** Nota localizada da superfície: modelo i18n com
 * {nivel}/{bonus}/{passo}/{teto}/{base} do plano. */
export function notaLariatDistancia(estado, modelo) {
  if (!estado || typeof modelo !== "string") return "";
  return modelo
    .replace("{nivel}", estado.nivelEvolucao)
    .replace("{bonus}", estado.bonusPorPasso)
    .replace("{passo}", estado.passoMetros)
    .replace("{teto}", estado.tetoBonus)
    .replace("{base}", estado.bonusBase);
}
