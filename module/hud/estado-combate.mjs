/**
 * hud/estado-combate.mjs — estado de combate persistente (v2.59.0).
 * Antes vivia na instância do HUD (fechar apagava, mestre não via);
 * agora vive em flag do ator, sincroniza entre clientes e sobrevive
 * ao HUD fechado. Tracking lembra, nunca trava (decisão do Ricardo).
 */
export const FLAG_ESTADO_COMBATE = "hudEstadoCombate";

// Onda 231 — fronteira segura (idem fluxo-uso): getter hostil na
// flag/documento cai no padrão, não derruba turno/HUD de todos.
const tentarEstado = (fn, padrao) => { try { return fn(); } catch { return padrao; } };

export function estadoCombatePadrao() {
  return {
    combatId: null, round: null, ultimoTurnoProcessado: null,
    // Onda 78 — conjunto (limitado) das chaves já processadas NESTE
    // combate: mestre voltar/avançar turno não recobra tick/manutenção.
    turnosProcessados: [],
    // Onda 58 — progresso do início de turno em andamento
    // ({chave, feitas, concentracao, sub}); ultimoTurnoProcessado só
    // marca quando TODAS as etapas passam (etapa que falha é
    // refeita na próxima entrada, sem repetir as feitas). Onda 62 —
    // `sub` guarda as subetapas internas já aplicadas de cada etapa
    // (ex.: decremento do Hachimon antes do gasto de Vitalidade):
    // retry retoma da subetapa que faltou, sem repetir a aplicada.
    etapasInicioTurno: null,
    kawarimiUsado: false,
    hachimonUsosNaCena: 0, hachimonFechadoEm: null,
    recargasRapidas: 0, utilitaristaUsado: false,
    ataqueOportunoUsado: false, fintarUsada: false,
    modoInvestida: null, penalidadeInvestida: false, danoNaoLetal: false,
    alvosLocalizados: [], concentracaoEremita: false,
    // Onda 78 — chave do turno em que a concentração começou; ela só
    // completa em chave POSTERIOR (início do próximo turno do ator).
    concentracaoEremitaApos: null,
    // v3.77.332 — espera do Zui Quan (GAS p. 32–33): 2 turnos.
    zuiQuanEsperaTurnos: 0,
    // v3.77.357 (P0#5) — contadores que documents.mjs já gravava
    // (descanso do Tendō / turnos Jinchuuriki) fora da whitelist:
    // a normalização descartava e a mescla recusava a gravação.
    descansoTendoTurnos: 0, jinchuurikiTurnos: 0
  };
}

// Estabilidade 2026-12-27 (P1-1) — fonte única das etapas do
// início de turno: executor (documents.mjs) e normalizador leem
// daqui; etapa nova fora da lista era descartada na gravação e o
// retry reaplicava o tick (regressão aconteceu 2×).
export const ETAPAS_INICIO_TURNO = Object.freeze([
  "Sangrando", "Morrendo", "Sufocamento", "Veneno",
  "Bônus Senjutsu", "Modo Eremita", "Hachimon", "Expirações LB",
  "Posturas", "Descanso Tendo", "Jinchuuriki", "Senninka",
  "Ninpou Novo", "Restritos Tick", "GAS Faltantes", "Magen"]);

// Onda 89 — subetapas conhecidas do início de turno (documents.mjs)
// com valores pequenos: flag forjada com chave/string gigante virava
// bloat persistido a cada gravação do estado (aberto da onda 86).
const SUB_ETAPAS = new Set(["veneno-resistencia", "veneno-dano", "jinchuuriki-dano",
  "zui-espera-decremento", "tendo-decremento", "jinchuuriki-fechar",
  "ninpou-novo-dano", "magen-transicao", "sangrando-dano", "morrendo-dano",
  "sufocamento-teste", "sufocamento-dano", "eremita-intencao",
  "eremita-ativado", "hachimon-plano", "hachimon-decremento",
  "hachimon-gasto", "hachimon-fechar", "hachimon-fechado-em",
  // P1-1: ticks GAS com subetapa própria (retry não recobra).
  "gas-bolha-dano", "gas-desastre-ataque", "gas-kong-alongar"]);
// P1-1: subetapa dinâmica do tick restrito, uma por AE
// (tick-restrito-<id do efeito>); só booleana e com teto de
// quantidade — chave forjada não vira bloat persistido.
const SUB_TICK_RESTRITO = /^tick-restrito-[A-Za-z0-9_-]{1,64}$/;
// Onda 155 — faixa sã por campo de subetapa: plano/teste forjado na
// flag tickava 99999 de dano / Hachimon eterno (idem sufocamento
// onda 107). Dano do portão ≤10 (Nv7 poder 10), duração ≤5 turnos.
const FAIXAS_SUB = {
  "sufocamento-teste": { dano: [0, 9999], dif: [0, 99] },
  "hachimon-plano": { restantes: [-1, 4], danoPorTurno: [0, 10],
    nivel: [0, 8], nivelPoder: [0, 10], turnosFadiga: [1, 4] }
};
// Onda 173 — forma de cada subetapa: só intenção/decremento/fechar/
// fechado-em são booleanas (true); plano/teste/ativado/dano são
// objeto com campo numérico obrigatório. Booleano/incompleto forjado
// (hachimon-plano: true) fechava o portão e marcava cansaço sem
// plano, ou pulava o tick — cai e a etapa refaz do estado real.
const SUB_BOOLEANAS = new Set(["zui-espera-decremento",
  "tendo-decremento", "jinchuuriki-fechar", "eremita-intencao",
  "hachimon-decremento", "hachimon-fechar", "hachimon-fechado-em",
  "gas-desastre-ataque", "gas-kong-alongar"]);
const SUB_CAMPOS_NUMERICOS = {
  "sangrando-dano": ["valor"], "morrendo-dano": ["valor"],
  "jinchuuriki-dano": ["valor"], "ninpou-novo-dano": ["valor"],
  "veneno-dano": ["valor"],
  "magen-transicao": ["valor"],
  "sufocamento-dano": ["valor"], "hachimon-gasto": ["valor"],
  "gas-bolha-dano": ["valor"],
  "sufocamento-teste": ["dano"],
  // Só `restantes` decide fechar × cobrar; plano parcial antigo
  // (fixture onda 89) sem dano/nivel não fecha indevido.
  "hachimon-plano": ["restantes"]
};
function normalizarSubEtapas(sub) {
  if (!sub || typeof sub !== "object" || Array.isArray(sub)) return {};
  const limpo = {};
  let ticksRestritos = 0;
  for (const [chave, valor] of Object.entries(sub)) {
    if (SUB_TICK_RESTRITO.test(chave)) {
      if (valor === true && ticksRestritos < 32) {
        limpo[chave] = true; ticksRestritos++;
      }
      continue;
    }
    if (!SUB_ETAPAS.has(chave)) continue;
    if (SUB_BOOLEANAS.has(chave)) {
      if (valor === true) limpo[chave] = true;
      continue;
    }
    if (!valor || typeof valor !== "object" || Array.isArray(valor)) continue;
    const entrada = {};
    for (const [k, v] of Object.entries(valor).slice(0, 16)) {
      if (!k || k.length > 64) continue; // onda 92: chave gigante = bloat
      // Onda 206: campo de faixa só numérico (nivel "8" cunhava o
      // 8º portão) e cansacoSuprimido só array (true/5 lançava no
      // for do fechamento e o retry travava p/ sempre).
      if (FAIXAS_SUB[chave]?.[k] && typeof v !== "number") continue;
      if (k === "cansacoSuprimido" && !Array.isArray(v)) continue;
      if (typeof v === "boolean" || v === null) entrada[k] = v;
      else if (typeof v === "number" && Number.isFinite(v)) {
        const [min, max] = FAIXAS_SUB[chave]?.[k] ?? [-99999, 99999];
        entrada[k] = Math.min(max, Math.max(min, v));
      }
      else if (typeof v === "string") entrada[k] = v.slice(0, 64);
      else if (Array.isArray(v)) entrada[k] = v
        .filter((c) => ["fatigado", "exausto"].includes(c)).slice(0, 2);
    }
    if (chave === "eremita-ativado" && typeof entrada.ok !== "boolean")
      continue;
    if ((SUB_CAMPOS_NUMERICOS[chave] ?? [])
      .some((k) => typeof entrada[k] !== "number")) continue;
    limpo[chave] = entrada;
  }
  return limpo;
}

function normalizarEstadoCombateInterno(bruto) {
  // v2.63.0 — migração segura: só chaves conhecidas sobrevivem
  // (estado legado com campo morto não volta p/ flag ao gravar).
  // Onda 86 — tipo também é conferido: flag forjada/corrompida com
  // "false" (string truthy) ligava concentração/Kawarimi, contador
  // "2"+1 virava "21" e feitas string virava conjunto de letras
  // (retry recobrava etapa). Inválido volta ao padrão do campo.
  const padrao = estadoCombatePadrao();
  const e = { ...padrao };
  const fonte = bruto && typeof bruto === "object" && !Array.isArray(bruto)
    ? bruto : {};
  for (const chave of Object.keys(padrao)) {
    if (chave in fonte) e[chave] = fonte[chave];
  }
  const idOk = (v) => typeof v === "string" && v && v.length <= 64 ? v : null;
  // Onda 134: só number|string (Symbol/objeto lançava no Number()).
  // Onda 155: string só decimal ("0x2"/"1e2" coagia via Number()).
  const decimal = (v) => typeof v === "number" ? Number.isFinite(v)
    : typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v);
  const intOk = (v, max = 9999) => decimal(v)
    ? Math.min(max, Math.max(0, Math.floor(Number(v)))) : null;
  e.combatId = idOk(e.combatId);
  e.round = intOk(e.round);
  for (const chave of ["kawarimiUsado", "utilitaristaUsado",
    "ataqueOportunoUsado", "fintarUsada", "penalidadeInvestida",
    "concentracaoEremita", "danoNaoLetal"]) e[chave] = e[chave] === true;
  e.hachimonUsosNaCena = intOk(e.hachimonUsosNaCena, 999) ?? 0;
  e.zuiQuanEsperaTurnos = Math.min(2, intOk(e.zuiQuanEsperaTurnos, 2) ?? 0);
  e.descansoTendoTurnos = intOk(e.descansoTendoTurnos, 999) ?? 0;
  e.jinchuurikiTurnos = intOk(e.jinchuurikiTurnos, 9999) ?? 0;
  e.recargasRapidas = intOk(e.recargasRapidas, 999) ?? 0;
  e.alvosLocalizados = Array.isArray(e.alvosLocalizados)
    ? [...new Set(e.alvosLocalizados.filter((v) => idOk(v)))].slice(0, 128) : [];
  const mi = e.modoInvestida;
  // Onda 89: distância/resultado presos a faixa (1e308 forjado).
  const faixa = (v) => decimal(v)
    ? Math.min(9999, Math.max(-9999, Number(v))) : null;
  e.modoInvestida = mi && typeof mi === "object" && !Array.isArray(mi)
    && faixa(mi.distancia) !== null && faixa(mi.distancia) >= 0
    ? { distancia: faixa(mi.distancia), resultadoCorrida: faixa(mi.resultadoCorrida) } : null;
  const hf = e.hachimonFechadoEm;
  e.hachimonFechadoEm = hf && typeof hf === "object" && !Array.isArray(hf)
    && idOk(hf.combatId)
    ? { combatId: hf.combatId, round: intOk(hf.round) ?? 0,
        turn: intOk(hf.turn) ?? 0 } : null;
  e.ultimoTurnoProcessado = normalizarChaveTurno(e.ultimoTurnoProcessado);
  e.concentracaoEremitaApos = normalizarChaveTurno(e.concentracaoEremitaApos);
  const processados = Array.isArray(e.turnosProcessados)
    ? e.turnosProcessados.map(normalizarChaveTurno).filter(Boolean) : [];
  if (e.ultimoTurnoProcessado && !processados.includes(e.ultimoTurnoProcessado))
    processados.push(e.ultimoTurnoProcessado);
  e.turnosProcessados = [...new Set(processados)].slice(-128);
  const etapas = e.etapasInicioTurno;
  const chaveEtapas = etapas && typeof etapas === "object"
    ? normalizarChaveTurno(etapas.chave) : null;
  e.etapasInicioTurno = chaveEtapas ? {
    chave: chaveEtapas,
    // Onda 155: só etapas conhecidas (feitas forjada pulava o tick).
    feitas: Array.isArray(etapas.feitas)
      ? [...new Set(etapas.feitas.filter((v) =>
          ETAPAS_INICIO_TURNO.includes(v)))] : [],
    concentracao: etapas.concentracao === true,
    sub: normalizarSubEtapas(etapas.sub)
  } : null;
  return e;
}

function lerEstadoCombateInterno(actor) {
  return normalizarEstadoCombate(actor?.flags?.["shinobi-no-sho"]?.[FLAG_ESTADO_COMBATE] ?? null);
}

// Onda 58 — fila de gravação por ator: turno, HUD e Kawarimi
// gravam a MESMA flag; sem serializar, a escrita lenta de um
// atropelava a mescla do outro (lost update de
// ultimoTurnoProcessado fazia o turno reprocessar).
const filasGravarEstado = new WeakMap();

/**
 * Grava o estado na flag, serializado por ator. Com
 * `{ mesclar: true }`, `estado` é parcial: relê a flag dentro da
 * fila e aplica só as chaves dadas (HUD grava só o que mudou, sem
 * atropelar o que o turno gravou) e devolve o estado mesclado.
 * Sem mesclar, substitui inteiro e devolve true. Falha = false:
 * quem chamou aborta (não aplica efeito sem marcar).
 */
function enfileirarGravarEstado(actor, executar) {
  const anterior = filasGravarEstado.get(actor) ?? Promise.resolve();
  const tarefa = anterior.then(executar);
  // A fila sobrevive a uma tarefa que rejeite (setFlag já é tratado;
  // isto cobre erro inesperado sem travar as próximas gravações).
  filasGravarEstado.set(actor, tarefa.catch(() => {}));
  return tarefa;
}

export function gravarEstadoCombate(actor, estado, { mesclar = false } = {}) {
  // Onda 106: ator não-objeto quebrava a fila WeakMap (set lança).
  if (!actor || (typeof actor !== "object" && typeof actor !== "function"))
    return Promise.resolve(false);
  // Onda 95: mescla não-objeto não finge salvar o estado atual.
  if (mesclar && (!estado || typeof estado !== "object" || Array.isArray(estado)))
    return Promise.resolve(false);
  return tentarEstado(() => enfileirarGravarEstado(actor, async () => {
    const padrao = estadoCombatePadrao();
    const limpo = normalizarEstadoCombate(mesclar
      ? { ...lerEstadoCombate(actor), ...(estado ?? {}) } : estado);
    try {
      // Onda 89 — mescla grava SÓ as chaves parciais: objeto inteiro
      // relido neste cliente atropelava a chave que outro cliente
      // (HUD do dono × turno do mestre) gravou no meio (lost update
      // entre clientes; a fila acima só serializa neste cliente).
      if (mesclar && typeof actor.update === "function") {
        const parcial = {};
        // Onda 107: só chave própria do padrão — "__proto__"/
        // "constructor" passavam no `in` (herdadas) e iam p/ o update.
        for (const chave of Object.keys(estado ?? {}))
          if (Object.hasOwn(padrao, chave))
            parcial[`flags.shinobi-no-sho.${FLAG_ESTADO_COMBATE}.${chave}`] = limpo[chave];
        // Onda 92: mescla só com chave desconhecida não finge salvar.
        if (!Object.keys(parcial).length) return false;
        await actor.update(parcial);
      } else await actor.setFlag("shinobi-no-sho", FLAG_ESTADO_COMBATE, limpo);
      // Onda 101: relida honesta — update/setFlag que resolve sem
      // aplicar (outro cliente/permissão) não finge marca gravada;
      // quem chamou aborta/retry em vez de cobrar sem marcar.
      const relido = lerEstadoCombate(actor);
      const chavesRelida = mesclar ? Object.keys(estado ?? {}) : Object.keys(limpo);
      if (chavesRelida.some((chave) => Object.hasOwn(padrao, chave)
        && JSON.stringify(relido[chave] ?? null) !== JSON.stringify(limpo[chave] ?? null)))
        return false;
    } catch {
      // v3.3.0 — sem permissão, NÃO muta actor.flags local: o cliente
      // divergia dos outros lendo um estado que nunca sincronizou.
      // Quem chamou mantém o estado em memória e sabe que não gravou.
      return false;
    }
    return mesclar ? limpo : true;
  }), Promise.resolve(false));
}

/**
 * Onda 62 — grava parcial do estado (mescla, na mesma fila) JUNTO
 * com campos do ator num único update: efeito e marca de progresso
 * pousam ou falham juntos. Sem isso, efeito aplicado + marca que
 * falha fazia o retry da etapa cobrar o efeito de novo. Falha =
 * false (nada aplicado; quem chamou aborta/retry depois).
 */
export function gravarEstadoCombateComCampos(actor, parcial, campos = {}) {
  return tentarEstado(() => gravarEstadoCombateComCamposInterno(actor, parcial, campos),
    Promise.resolve(false));
}
function gravarEstadoCombateComCamposInterno(actor, parcial, campos = {}) {
  if (!actor || (typeof actor !== "object" && typeof actor !== "function")
    || typeof actor.update !== "function") return Promise.resolve(false);
  // Onda 106: parcial/campos não-objeto não aplica efeito sem marca
  // (idem mescla da onda 95: parcial "lixo" gravava só os campos).
  if (!parcial || typeof parcial !== "object" || Array.isArray(parcial)
    || !campos || typeof campos !== "object" || Array.isArray(campos))
    return Promise.resolve(false);
  // Onda 107: parcial vazio/só chave desconhecida gravava o efeito
  // SEM marca — retry da etapa cobrava o dano de novo (idem onda 92
  // na mescla). Sem marca conhecida, nada grava.
  const padrao = estadoCombatePadrao();
  if (!Object.keys(parcial).some((chave) => Object.hasOwn(padrao, chave)))
    return Promise.resolve(false);
  return enfileirarGravarEstado(actor, async () => {
    const limpo = normalizarEstadoCombate(
      { ...lerEstadoCombate(actor), ...(parcial ?? {}) });
    try {
      // Onda 89: idem mescla — só as chaves parciais do estado.
      // Onda 107: campos não escrevem direto na flag de estado
      // (atropelava a normalização/marca com valor forjado).
      const prefixoEstado = `flags.shinobi-no-sho.${FLAG_ESTADO_COMBATE}`;
      const chaves = {};
      for (const [caminho, valor] of Object.entries(campos))
        if (caminho !== prefixoEstado && !caminho.startsWith(`${prefixoEstado}.`))
          chaves[caminho] = valor;
      for (const chave of Object.keys(parcial ?? {}))
        if (Object.hasOwn(padrao, chave))
          chaves[`flags.shinobi-no-sho.${FLAG_ESTADO_COMBATE}.${chave}`] = limpo[chave];
      await actor.update(chaves);
      // Onda 101: idem relida — efeito+marca que não pousaram não
      // fingem sucesso (retry cobraria a etapa de novo).
      const relido = lerEstadoCombate(actor);
      if (Object.keys(parcial ?? {}).some((chave) => Object.hasOwn(padrao, chave)
        && JSON.stringify(relido[chave] ?? null) !== JSON.stringify(limpo[chave] ?? null)))
        return false;
      // Onda 221: relida também dos CAMPOS do efeito — update que
      // pousava só a marca (estado) e não o gasto fingia sucesso e
      // o retry pulava a cobrança. Comparação canônica (ordem de
      // chave do objeto gravado não é diferença).
      const canonico = (v) => v && typeof v === "object"
        ? Array.isArray(v) ? `[${v.map(canonico).join(",")}]`
          : `{${Object.keys(v).sort()
              .map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(",")}}`
        : JSON.stringify(v) ?? "undefined";
      for (const [caminho, valor] of Object.entries(chaves)) {
        if (caminho.startsWith(prefixoEstado)) continue;
        let relidoCampo = actor;
        for (const parte of caminho.split("."))
          relidoCampo = relidoCampo?.[parte];
        if (canonico(relidoCampo) !== canonico(valor)) return false;
      }
    } catch { return false; }
    return limpo;
  });
}

/** Nova rodada: ações/limites da rodada voltam; cena (Kawarimi etc.) fica.
 * Onda 139: voltar a rodada (mestre corrigindo o tracker) não é
 * rodada nova — limites não refilam e `round` guarda o teto já
 * visto, senão avançar de volta refilava outra vez. Combate novo
 * (id diverso) ou rodada maior reseta como antes; combate
 * reiniciado zera o teto em limparChavesCombateReiniciado. */
export function resetarRodadaEstado(e, round, combatId = e.combatId) {
  if (combatId === e.combatId && typeof round === "number"
    && typeof e.round === "number" && round <= e.round) return e;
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

/** Onda 78 — chave legada tinha o índice do turno (combat:round:turn:
 * combatente): combatente entrando/saindo deslocava o índice e o
 * mesmo turno recobrava. Normaliza p/ combat:round:combatente. */
export function normalizarChaveTurno(chave) {
  if (typeof chave !== "string" || !chave) return null;
  const partes = chave.split(":");
  const normalizada = partes.length === 4
    ? `${partes[0]}:${partes[1]}:${partes[3]}` : chave;
  // Onda 86: só o formato cunhado por chaveTurno (id:rodada:ator);
  // "lixo"/"a:b" na flag não vira turno processado/concentração devida.
  // Onda 116: identidade do sintético (cena_token_ator) passa de 64.
  return /^[A-Za-z0-9_-]{1,64}:\d{1,6}:[A-Za-z0-9_-]{1,80}$/.test(normalizada)
    ? normalizada : null;
}

/** Onda 116 — identidade estável do ator do combatente p/ a chave:
 * uuid sem os tipos (Actor.X → X; Scene.S.Token.T.Actor.X → S_T_X,
 * sintético é outro ator), senão actorId/id do ator, senão o próprio
 * combatente (stub/legado). null = sem identidade utilizável. */
function identidadeTurno(combatente) {
  const uuid = combatente?.actor?.uuid;
  if (typeof uuid === "string" && uuid) {
    const partes = uuid.split(".");
    const ids = partes.filter((_, i) => i % 2 === 1);
    if (ids.length && ids.every((v) => /^[A-Za-z0-9_-]{1,64}$/.test(v))) {
      const identidade = ids.join("_");
      if (identidade.length <= 80) return identidade;
    }
    return null;
  }
  const id = combatente?.actorId ?? combatente?.actor?.id ?? combatente?.id;
  return typeof id === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
}

/** Chave de execução única do início de turno (sem índice: rodada +
 * ATOR identificam o turno — onda 116: combatente apagado e
 * reentrado na mesma rodada, ou token vinculado duplicado do mesmo
 * ator, recobrava tick/manutenção com a chave por combatente). */
function chaveTurnoInterno(combat, combatente) {
  // Onda 89: id com ":" ou rodada não-inteira cunhava chave que a
  // normalização rejeitava ao gravar — turno nunca marcava e cada
  // updateCombat recobrava tick/manutenção. Inválida = null (não roda).
  const idOk = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v);
  const rodada = combat?.round ?? 0;
  const identidade = identidadeTurno(combatente);
  if (!idOk(combat?.id) || !identidade
    || !Number.isInteger(rodada) || rodada < 0 || rodada > 999999) return null;
  return `${combat.id}:${rodada}:${identidade}`;
}

/** Onda 116 — chave do formato anterior (por combatente), só p/
 * reconhecer turno/manutenção já marcados antes da troca de formato
 * (atualização no meio do combate não recobra). */
function chaveTurnoLegadaInterno(combat, combatente) {
  const idOk = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v);
  const rodada = combat?.round ?? 0;
  if (!idOk(combat?.id) || !idOk(combatente?.id)
    || !Number.isInteger(rodada) || rodada < 0 || rodada > 999999) return null;
  return `${combat.id}:${rodada}:${combatente.id}`;
}

/** Onda 78 — registra a chave no conjunto do combate (limitado a
 * 128; combate novo recomeça o conjunto). Devolve o conjunto novo. */
function registrarTurnoProcessadoInterno(estado, chave) {
  const atual = Array.isArray(estado?.turnosProcessados)
    ? estado.turnosProcessados.map(normalizarChaveTurno).filter(Boolean) : [];
  const normalizada = normalizarChaveTurno(chave);
  if (!normalizada) return [...new Set(atual)].slice(-128);
  const mesmoCombate = atual
    .filter((k) => k.startsWith(`${normalizada.split(":")[0]}:`));
  return [...new Set([...mesmoCombate, normalizada])].slice(-128);
}

/**
 * Quem executa efeitos de turno neste cliente: UM dono único —
 * o primeiro mestre ativo (menor id, determinístico entre
 * clientes); sem mestre ativo, o dono único (menor id). v3.3.0: com 2+
 * mestres ativos todos executavam (cobrança dupla, auditoria §6).
 */
function clienteExecutaTurnoInterno(actor, gameRef = globalThis.game) {
  const user = gameRef?.user;
  if (!user) return false;
  // Onda 89: users pode ser Collection/Map (values()) ou array (stub).
  // Onda 106: users não-iterável não lança no hook de turno.
  let listaUsuarios = [];
  try {
    listaUsuarios = [...(gameRef.users?.values?.() ?? gameRef.users ?? [])];
  } catch { listaUsuarios = []; }
  const ativos = listaUsuarios.filter((u) => u?.active);
  // Onda 139: menor id por código — localeCompare varia com o
  // idioma do cliente e dois clientes podiam eleger executores
  // diferentes (cobrança dupla ou nenhuma).
  const porId = (a, b) => String(a.id) < String(b.id) ? -1
    : String(a.id) > String(b.id) ? 1 : 0;
  const mestres = ativos.filter((u) => u.isGM).sort(porId);
  if (mestres.length) return user.id === mestres[0].id;
  // Onda 78 — sem mestre, dono ÚNICO determinístico (menor id entre
  // os donos ativos): 2+ donos executavam o turno em dobro. Sem
  // lista de usuários (stub), isOwner continua valendo.
  // Onda 134: permissão que lança/não-função não derruba o turno
  // de todos (ownership forjada num cliente).
  const donos = ativos.filter((u) => {
    if (u.isGM || typeof actor?.testUserPermission !== "function") return false;
    try { return !!actor.testUserPermission(u, "OWNER"); } catch { return false; }
  })
    .sort(porId);
  if (donos.length) return user.id === donos[0].id;
  return !ativos.length && !!actor?.isOwner;
}

// Onda 231 — exports seguros (getter hostil = padrão).
export function normalizarEstadoCombate(bruto) {
  return tentarEstado(() => normalizarEstadoCombateInterno(bruto), estadoCombatePadrao());
}
export function lerEstadoCombate(actor) {
  return tentarEstado(() => lerEstadoCombateInterno(actor), estadoCombatePadrao());
}
export function clienteExecutaTurno(actor, gameRef) {
  return tentarEstado(() => clienteExecutaTurnoInterno(actor, gameRef), false);
}
export function chaveTurno(combat, combatente) {
  return tentarEstado(() => chaveTurnoInterno(combat, combatente), null);
}
export function chaveTurnoLegada(combat, combatente) {
  return tentarEstado(() => chaveTurnoLegadaInterno(combat, combatente), null);
}
export function registrarTurnoProcessado(estado, chave) {
  return tentarEstado(() => registrarTurnoProcessadoInterno(estado, chave), []);
}
