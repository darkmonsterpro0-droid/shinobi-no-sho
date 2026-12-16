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
    kawarimiUsado: false,
    hachimonUsosNaCena: 0, hachimonFechadoEm: null,
    recargasRapidas: 0, utilitaristaUsado: false,
    ataqueOportunoUsado: false, fintarUsada: false,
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
    // v3.3.0 — sem permissão, NÃO muta actor.flags local: o cliente
    // divergia dos outros lendo um estado que nunca sincronizou.
    // Quem chamou mantém o estado em memória e sabe que não gravou.
    return false;
  }
}

/** Nova rodada: ações/limites da rodada voltam; cena (Kawarimi etc.) fica. */
export function resetarRodadaEstado(e, round, combatId = e.combatId) {
  e.combatId = combatId; e.round = round;
  e.recargasRapidas = 0; e.utilitaristaUsado = false;
  e.ataqueOportunoUsado = false; e.fintarUsada = false;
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
 * Quem executa efeitos de turno neste cliente: UM dono único —
 * o primeiro mestre ativo (menor id, determinístico entre
 * clientes); sem mestre ativo, o dono do ator. v3.3.0: com 2+
 * mestres ativos todos executavam (cobrança dupla, auditoria §6).
 */
export function clienteExecutaTurno(actor, gameRef = globalThis.game) {
  const user = gameRef?.user;
  if (!user) return false;
  const mestres = [...(gameRef.users ?? [])]
    .filter((u) => u.active && u.isGM)
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  if (mestres.length) return user.id === mestres[0].id;
  return !!actor?.isOwner;
}
