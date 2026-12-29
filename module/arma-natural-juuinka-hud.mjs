/**
 * arma-natural-juuinka-hud.mjs — tile de asas/cauda do selo
 * Céu/Terra no HUD (Frente 3 R40, gancho R39). O executor
 * (documents armaNaturalJuuinka/rollAtaqueArmaNaturalJuuinka,
 * H1 p.57) já decide existência, tamanho, tipo, dano de arma
 * e Força mínima a partir do plano — aqui a superfície só
 * localiza e formata o estado em texto (nunca só cor/title),
 * sem copiar número do livro. Fora do Ni ativo com selo
 * guardado o executor devolve null e não há tile; id fora
 * de asas/cauda não cunha tile. Sem página/fonte na UI.
 */
const NOME_POR_ID = {
  asasJuuinka: ["ArmaNaturalJuuinkaAsasNome",
    "Asas do Selo do Céu"],
  caudaJuuinka: ["ArmaNaturalJuuinkaCaudaNome",
    "Cauda do Selo da Terra"]
};
const TAMANHO = {
  mediana: ["ArmaNaturalJuuinkaTamanhoMediana", "mediana"],
  pesada: ["ArmaNaturalJuuinkaTamanhoPesada", "pesada"]
};
const TIPO = {
  corte: ["ArmaNaturalJuuinkaTipoCorte", "corte"],
  esmagamento: ["ArmaNaturalJuuinkaTipoEsmagamento",
    "esmagamento"]
};

/** Estado do tile p/ o ator, ou null sem arma natural.
 * `loc(chave, reserva)` localiza (locHud da superfície). */
export function estadoArmaNaturalJuuinkaHud(actor, loc) {
  const arma = typeof actor?.armaNaturalJuuinka === "function"
    ? actor.armaNaturalJuuinka() : null;
  const nomeDef = arma ? NOME_POR_ID[arma.id] : null;
  if (!arma || !nomeDef || typeof loc !== "function")
    return null;
  const texto = (def, cru) => def
    ? loc(`SHINOBI.Loc.${def[0]}`, def[1]) : String(cru ?? "");
  const nome = texto(nomeDef, arma.nome);
  const detalhe = loc("SHINOBI.Loc.ArmaNaturalJuuinkaDetalhe",
    "{tamanho} · {tipo} · dano de arma {danoArma}")
    .replace("{tamanho}", texto(TAMANHO[arma.tamanho],
      arma.tamanho))
    .replace("{tipo}", texto(TIPO[arma.tipoDano], arma.tipoDano))
    .replace("{danoArma}", arma.danoArma);
  const danoBase = typeof actor.danoBaseCorporal === "function"
    ? actor.danoBaseCorporal(arma.danoArma) : null;
  const forcaAtual = typeof actor.atributo === "function"
    ? actor.atributo("for") : null;
  const bloqueada = !!arma.forcaMinima
    && typeof forcaAtual === "number"
    && forcaAtual < arma.forcaMinima;
  // Nota sempre em texto: asas nomeiam o que bloqueiam (e o
  // que não bloqueiam); cauda nomeia a Força exigida/efetiva.
  const nota = arma.id === "asasJuuinka"
    ? loc("SHINOBI.Loc.ArmaNaturalJuuinkaAsasNota",
      "Bloqueiam armado, desarmado e projétil; não bloqueiam "
      + "ataque originado ou modificado por poder.")
    : loc("SHINOBI.Loc.ArmaNaturalJuuinkaCaudaNota",
      "Exige Força {min} para ser usada — Força efetiva {atual}.")
      .replace("{min}", arma.forcaMinima)
      .replace("{atual}", forcaAtual);
  const ariaLabel = `${loc("SHINOBI.Loc.AtacarCom",
    "Atacar com")} ${nome} (CC), `
    + `${loc("SHINOBI.Loc.DanoBaseMinusculo", "dano base")} `
    + `${danoBase} — ${detalhe}. ${nota}`;
  return { id: arma.id, nome, detalhe, danoArma: arma.danoArma,
    danoBase, nota, bloqueada,
    motivo: bloqueada ? nota : "", ariaLabel };
}

/** R42 — Fato da cena declarado nas caixas do tile (padrão
 * Correnteza/Nara): só as opts exatas que o executor
 * rollAtaqueArmaNaturalJuuinka já aceita (investida,
 * flanqueando, camuflagemLB parcial — LB p.273; a origem da
 * camuflagem não é declarada na caixa, o executor aplica o
 * padrão dele). Só boolean true declara; forjado não cunha. */
export function optsDeclaradasArmaNaturalJuuinkaHud(declaracao) {
  const d = declaracao && typeof declaracao === "object"
    ? declaracao : {};
  return {
    ...(d.investida === true ? { investida: true } : {}),
    ...(d.flanqueando === true ? { flanqueando: true } : {}),
    ...(d.camuflagemParcial === true
      ? { camuflagemLB: { tipo: "parcial" } } : {})
  };
}
