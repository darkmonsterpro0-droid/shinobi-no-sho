/**
 * hud/estado-combate.mjs — estado de combate persistente (v2.59.0).
 * Antes vivia na instância do HUD (fechar apagava, mestre não via);
 * agora vive em flag do ator, sincroniza entre clientes e sobrevive
 * ao HUD fechado. Tracking lembra, nunca trava (decisão do Ricardo).
 */
export const FLAG_ESTADO_COMBATE = "hudEstadoCombate";

export function estadoCombatePadrao() {
  return {
    combatId: null, round: null, ultimoTurnoProcessado: null,
    acoesGastas: { padrao: false, movimento: false, parcial: false, completa: false },
    historicoAcoes: [],
    kawarimiUsado: false,
    hachimonUsosNaCena: 0, hachimonFechadoEm: null,
    recargasRapidas: 0, utilitaristaUsado: false, avaliacaoAtiva: null,
    ataqueOportunoUsado: false, fintarUsada: false, passoSeguroUsado: false,
    modoInvestida: null, penalidadeInvestida: false,
    alvosLocalizados: [], concentracaoEremita: false
  };
}

export function normalizarEstadoCombate(bruto) {
  // v2.63.0 — migração segura: só chaves conhecidas sobrevivem
  // (estado legado com campo morto não volta p/ flag ao gravar);
  // valores válidos são preservados como estão.
  const padrao = estadoCombatePadrao();
  const e = { ...padrao };
  for (const chave of Object.keys(padrao)) {
    if (bruto && chave in bruto) e[chave] = bruto[chave];
  }
  e.acoesGastas = { ...padrao.acoesGastas };
  for (const chave of Object.keys(padrao.acoesGastas)) {
    if (bruto?.acoesGastas && chave in bruto.acoesGastas) {
      e.acoesGastas[chave] = !!bruto.acoesGastas[chave];
    }
  }
  e.historicoAcoes = Array.isArray(e.historicoAcoes) ? e.historicoAcoes.filter((a) => a in e.acoesGastas) : [];
  e.alvosLocalizados = Array.isArray(e.alvosLocalizados) ? [...new Set(e.alvosLocalizados)] : [];
  return e;
}

export function lerEstadoCombate(actor) {
  return normalizarEstadoCombate(actor?.flags?.["shinobi-no-sho"]?.[FLAG_ESTADO_COMBATE] ?? null);
}

export async function gravarEstadoCombate(actor, estado) {
  if (!actor) return false;
  const limpo = normalizarEstadoCombate(estado);
  try { await actor.setFlag("shinobi-no-sho", FLAG_ESTADO_COMBATE, limpo); return true; }
  catch {
    actor.flags = { ...(actor.flags ?? {}), "shinobi-no-sho": { ...(actor.flags?.["shinobi-no-sho"] ?? {}), [FLAG_ESTADO_COMBATE]: limpo } };
    return false;
  }
}

/** Nova rodada: ações/limites da rodada voltam; cena (Kawarimi etc.) fica. */
export function resetarRodadaEstado(e, round, combatId = e.combatId) {
  e.combatId = combatId; e.round = round;
  e.acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
  e.historicoAcoes = [];
  e.recargasRapidas = 0; e.utilitaristaUsado = false; e.avaliacaoAtiva = null;
  e.ataqueOportunoUsado = false; e.fintarUsada = false; e.passoSeguroUsado = false;
  e.modoInvestida = null; e.alvosLocalizados = [];
  return e;
}

/** Cena nova / combate encerrado: tudo volta, inclusive 1×/cena. */
export function resetarCenaEstado(e) {
  const novo = estadoCombatePadrao();
  for (const k of Object.keys(novo)) e[k] = novo[k];
  return e;
}

/** Chave de execução única do início de turno. */
export function chaveTurno(combat, combatente) {
  if (!combat?.id || !combatente?.id) return null;
  return `${combat.id}:${combat.round ?? 0}:${combat.turn ?? 0}:${combatente.id}`;
}

/**
 * Quem executa efeitos de turno neste cliente: o mestre ativo, se
 * houver; senão o dono do ator. Evita cobrança dupla com vários
 * clientes com o mesmo ator aberto.
 */
export function clienteExecutaTurno(actor, gameRef = globalThis.game) {
  const user = gameRef?.user;
  if (!user) return false;
  const gmAtivo = [...(gameRef.users ?? [])].some((u) => u.active && u.isGM);
  if (gmAtivo) return !!user.isGM;
  return !!actor?.isOwner;
}
