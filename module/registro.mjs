/**
 * registro.mjs — Fundações do estudo dos 10 sistemas (v3.2.0)
 * ---------------------------------------------------------------------------
 * Lições aplicadas (estudo-10-sistemas-foundry.md §4, ordem de retorno):
 *  1. Registro canônico de ações: actionId estável consumido por
 *     ficha/HUD/favoritos/macros — handler é detalhe, nunca identidade.
 *  3. snsId estável derivado dos ids já guardados (nunca do nome
 *     exibido/traduzido) + validador de itens de compêndio.
 *  5. Migrações numeradas e idempotentes com versão de schema.
 *  8/11. ligarUmaVez: listener idempotente (re-render não acumula).
 * Módulo puro: sem Foundry, testável em Node.
 */

const A = (actionId, handler, custoAcao, divisao, rotulo) =>
  Object.freeze({ actionId, handler, custoAcao, divisao, rotulo });

/** Ações canônicas do combate/jogo. Nova ação = dado novo aqui +
 * handler existente; ficha/HUD/favorito referenciam o actionId. */
export const ACOES_CANONICAS = Object.freeze([
  A("sns.ataque.arma", "atacarArma", "padrao", "ataque", "Atacar com arma"),
  A("sns.ataque.corpo-a-corpo", "atacarCC", "padrao", "ataque", "Ataque corpo a corpo"),
  A("sns.ataque.disparo", "dispararArmaFogo", "padrao", "ataque", "Disparar"),
  A("sns.ataque.manobra-especial", "manobraEspecial", "padrao", "manobra", "Manobra especial"),
  A("sns.manobra.fintar", "fintar", "padrao", "manobra", "Fintar"),
  A("sns.manobra.roubar", "roubar", "padrao", "manobra", "Roubar"),
  A("sns.defesa.esquiva", "defenderEsquiva", "reacao", "defesa", "Esquiva"),
  A("sns.defesa.bloqueio", "defenderBloqueio", "reacao", "defesa", "Bloqueio"),
  A("sns.defesa.antecipar", "defenderAntecipar", "reacao", "defesa", "Antecipar"),
  A("sns.modo.alternar", "alternarModo", "livre", "modo", "Alternar modo"),
  A("sns.modo.aptidao", "alternarModoAptidao", "livre", "modo", "Alternar modo de aptidão"),
  A("sns.modo.investida", "modoInvestida", "movimento", "modo", "Investida"),
  A("sns.postura.defensiva", "lutarDefensiva", "livre", "modo", "Lutar na Defensiva"),
  A("sns.postura.defesa-total", "defesaTotal", "padrao", "modo", "Defesa Total"),
  A("sns.postura.mira-apurada", "mirarApurada", "movimento", "modo", "Mira Apurada"),
  A("sns.aptidao.usar", "usarAptidao", "varia", "aptidao", "Usar aptidão"),
  A("sns.aptidao.combate", "usarAptidaoCombate", "varia", "aptidao", "Usar aptidão de combate"),
  A("sns.rolagem.atributo", "rollAtributo", "livre", "rolagem", "Rolar atributo"),
  A("sns.rolagem.pericia", "rollPericia", "livre", "rolagem", "Rolar perícia"),
  A("sns.rolagem.social", "rollSocial", "livre", "rolagem", "Rolar social"),
  A("sns.equipamento.equipar", "equiparArmaHud", "livre", "equipamento", "Equipar"),
  A("sns.equipamento.quantidade", "ajustarQuantidade", "livre", "equipamento", "Ajustar quantidade"),
  A("sns.recurso.ajustar", "ajustarRecurso", "livre", "recurso", "Ajustar recurso"),
  A("sns.recurso.descansar", "descansar", "livre", "recurso", "Descansar"),
  A("sns.iniciativa.refazer", "refazerIniciativa", "livre", "rolagem", "Refazer iniciativa")
]);

const POR_ID = new Map(ACOES_CANONICAS.map((a) => [a.actionId, a]));
const POR_HANDLER = new Map(ACOES_CANONICAS.map((a) => [a.handler, a]));
export const acaoCanonicaPorId = (id) => POR_ID.get(String(id ?? "")) ?? null;
export const acaoCanonicaPorHandler = (handler) => POR_HANDLER.get(String(handler ?? "")) ?? null;

/** Valida o registro; retorna lista de problemas (vazia = íntegro). */
export function validarRegistroAcoes(acoes = ACOES_CANONICAS) {
  const problemas = [];
  const ids = new Set(), handlers = new Set();
  for (const a of acoes) {
    if (!/^sns\.[a-z0-9.-]+$/.test(a.actionId ?? "")) problemas.push(`actionId invalido: ${a.actionId}`);
    if (ids.has(a.actionId)) problemas.push(`actionId duplicado: ${a.actionId}`);
    ids.add(a.actionId);
    if (!a.handler) problemas.push(`sem handler: ${a.actionId}`);
    if (handlers.has(a.handler)) problemas.push(`handler duplicado: ${a.handler}`);
    handlers.add(a.handler);
    if (!a.custoAcao || !a.divisao || !a.rotulo) problemas.push(`incompleta: ${a.actionId}`);
  }
  return problemas;
}

/** Escape de texto do usuário p/ HTML (chat/card/diálogo) — o único
 * do sistema; config/dialogo/automacao reusam daqui. Nome de
 * ator/item é entrada do usuário: `<b>x</b>` nunca vira marcação. */
export function escaparHtml(texto) {
  return String(texto ?? "").replace(/[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/**
 * Identidade estável do item a partir dos ids JÁ guardados no
 * sistema (poderId/aptidaoId/hijutsuId/...). Nome nunca entra:
 * renomear/traduzir não desliga mecânica (bug Shikigami). Sem id
 * guardado = null (legado a migrar uma vez, não adivinhar).
 * v3.3.0 (frente C): efeitoId entra ANTES de poderId — item de
 * efeito legado guarda os dois e colidia com o poder/e os irmãos
 * no validador (auditoria-50/regras-qualidade §4); tipos que o
 * validador não enxergava (arma de fogo/ferramenta/dispositivo/
 * origem restrita/bijuu/espécie) ganham identidade pelos campos
 * que o schema já guarda (data/item.mjs).
 */
export function snsIdDeItem(item = {}) {
  const s = item.system ?? {};
  const limpo = (v) => String(v ?? "").trim();
  // v3.18.0 — snsId explícito no schema (armas/equipamentos/marionetes
  // do compêndio, sem campo de catálogo próprio) vence a derivação;
  // formato inválido NÃO vira identidade (cai na derivação/legado).
  if (/^sns\.[a-z0-9.-]+$/.test(limpo(s.snsId))) return limpo(s.snsId);
  if (limpo(s.kuchiyose?.especie)) return `sns.invocacao.${limpo(s.kuchiyose.especie)}`;
  if (limpo(s.efeitoId)) {
    return limpo(s.poderId)
      ? `sns.efeito.${limpo(s.poderId)}.${limpo(s.efeitoId)}`
      : `sns.efeito.${limpo(s.efeitoId)}`;
  }
  if (limpo(s.efeitoRestritoId)) return `sns.efeito-restrito.${limpo(s.efeitoRestritoId)}`;
  if (limpo(s.poderId)) return `sns.poder.${limpo(s.poderId)}`;
  if (limpo(s.basicoId)) return `sns.basico.${limpo(s.basicoId)}`;
  if (limpo(s.aptidaoId)) return `sns.aptidao.${limpo(s.aptidaoId)}`;
  if (limpo(s.hijutsuId)) return `sns.hijutsu.${limpo(s.hijutsuId)}`;
  if (limpo(s.claId)) return `sns.cla.${limpo(s.claId)}`;
  if (limpo(s.armaFogoId)) return `sns.arma-fogo.${limpo(s.armaFogoId)}`;
  if (limpo(s.ferramentaId)) return `sns.ferramenta.${limpo(s.ferramentaId)}`;
  if (limpo(s.dispositivoId)) return `sns.dispositivo.${limpo(s.dispositivoId)}`;
  if (limpo(s.armaId)) return `sns.arma.${limpo(s.armaId)}`;
  if (limpo(s.equipamentoId)) return `sns.equipamento.${limpo(s.equipamentoId)}`;
  if (limpo(s.origemTipo) && limpo(s.origemId)) {
    return `sns.origem.${limpo(s.origemTipo)}.${limpo(s.origemId)}`;
  }
  if (limpo(s.bijuu)) return `sns.bijuu.${limpo(s.bijuu).toLowerCase()}`;
  if (limpo(s.especieId)) return `sns.especie.${limpo(s.especieId)}`;
  if (limpo(s.marioneteId)) return `sns.marionete.${limpo(s.marioneteId)}`;
  return null;
}

/** v3.18.0 — Identidade de catálogo do ATOR (invocação pela espécie,
 * marionete de exemplo pelo snsId explícito). Shinobi/NPC do jogador
 * não têm identidade de catálogo: null honesto, nunca pelo nome. */
export function snsIdDeAtor(ator = {}) {
  const s = ator.system ?? {};
  const limpo = (v) => String(v ?? "").trim();
  if (/^sns\.[a-z0-9.-]+$/.test(limpo(s.snsId))) return limpo(s.snsId);
  if (limpo(s.kuchiyose?.especie)) return `sns.invocacao.${limpo(s.kuchiyose.especie)}`;
  if (limpo(s.marioneteId)) return `sns.marionete.${limpo(s.marioneteId)}`;
  return null;
}

const ICONES_GENERICOS = ["aura.svg", "item-bag.svg", "mystery-man.svg"];

/** Validador de pack (build): duplicado, ícone genérico/ausente,
 * sem snsId. Retorna problemas legíveis; vazio = íntegro.
 * v3.3.0: nome duplicado NO MESMO pack (item.pack/_pack/packId,
 * quando o chamador informa) — classe "Rinnegan ×2" da auditoria;
 * sem pack informado não acusa (nome igual em packs distintos é
 * legítimo). Escolha de poder com efeitoId repetido também acusa. */
export function validarItensCompendio(itens = []) {
  const problemas = [];
  const vistos = new Map();
  const nomesPorPack = new Map();
  for (const item of itens) {
    const nome = item?.name ?? "(sem nome)";
    const id = snsIdDeItem(item);
    if (!id) problemas.push(`${nome}: sem snsId (identidade so pelo nome)`);
    else if (vistos.has(id)) problemas.push(`${nome}: snsId duplicado ${id} (tambem em ${vistos.get(id)})`);
    else vistos.set(id, nome);
    const pack = String(item?.pack ?? item?._pack ?? item?.packId ?? "").trim();
    if (pack) {
      const chave = `${pack}::${String(item?.type ?? "")}::${String(nome).trim().toLowerCase()}`;
      if (nomesPorPack.has(chave)) {
        problemas.push(`${nome}: nome duplicado no pack ${pack} (tambem em ${nomesPorPack.get(chave)})`);
      } else nomesPorPack.set(chave, nome);
    }
    const escolhas = item?.system?.escolhasPoder;
    if (Array.isArray(escolhas)) {
      const efeitos = escolhas.map((e) => String(e?.efeitoId ?? "").trim()).filter(Boolean);
      if (new Set(efeitos).size !== efeitos.length) {
        problemas.push(`${nome}: escolhasPoder com efeitoId duplicado`);
      }
    }
    const img = String(item?.img ?? "");
    if (!img) problemas.push(`${nome}: sem icone`);
    else if (ICONES_GENERICOS.some((g) => img.endsWith(g))) problemas.push(`${nome}: icone generico ${img}`);
  }
  return problemas;
}

/**
 * Migrações numeradas: cada uma idempotente, roda uma vez por
 * mundo (só mestre), versão gravada em setting de mundo. As
 * migrações históricas (poderes/identidade/condições) viram a
 * nº 1 — comportamento igual, agora com versão e ordem.
 */
export const MIGRACOES = Object.freeze([
  Object.freeze({ versao: 1, nome: "identidades-e-poderes-legados",
    descricao: "migrarPoderes + identidade aptidoes/poderes + condicoes token (historico, idempotente)" }),
  // v3.3.0 frente C: a nº 1 carimbava antes de migrar e ignorava
  // token não vinculado/ActorDelta — mundo já carimbado em 1 roda
  // o mesmo conjunto idempotente uma vez, agora com portão real.
  Object.freeze({ versao: 2, nome: "portao-real-e-actor-delta",
    descricao: "mesmo conjunto historico idempotente, aguardado, carimbo so apos sucesso, incluindo atores sinteticos de token nao vinculado" }),
  // v3.18.0 Onda 9: carimba system.snsId onde a identidade já é
  // derivável (item embutido e ator), com aviso prévio e relatório
  // por ator sussurrado ao mestre. Idempotente: quem já tem, fica.
  Object.freeze({ versao: 3, nome: "identidade-snsid-explicita",
    descricao: "system.snsId explicito onde derivavel (item/ator), aviso previo + relatorio por ator ao mestre" })
]);
export const VERSAO_SCHEMA = MIGRACOES[MIGRACOES.length - 1].versao;
export const migracoesPendentes = (versaoAtual = 0) =>
  MIGRACOES.filter((m) => m.versao > (Number(versaoAtual) || 0));

/**
 * Listener idempotente: liga uma vez por elemento+chave; re-render
 * do mesmo nó (chat/HUD parcial) não acumula handler — a classe
 * de bug "listener change acumulando" do estudo §3.11.
 */
export function ligarUmaVez(elemento, chave, evento, handler) {
  if (!elemento?.addEventListener || !elemento.dataset) return false;
  const marca = `snsLigado${String(chave).replace(/[^a-zA-Z0-9]/g, "")}`;
  if (elemento.dataset[marca]) return false;
  elemento.dataset[marca] = "1";
  elemento.addEventListener(evento, handler);
  return true;
}

/**
 * v3.19.0 (Onda 10) — Escopo de listeners com AbortController:
 * idempotente por elemento+evento+chave (re-render do mesmo nó não
 * acumula), abortar() remove TODOS de uma vez ao fechar a janela.
 * Elemento novo (part recriada) liga de novo; mesmo elemento com
 * chave diferente é handler distinto de propósito (ex.: gate e
 * prévia no clique da raiz do HUD).
 */
export function criarEscopoListeners() {
  const controlador = typeof AbortController === "function"
    ? new AbortController() : null;
  const ligados = new WeakMap();
  let tamanho = 0, abortado = false;
  return {
    get signal() { return controlador?.signal ?? null; },
    get tamanho() { return tamanho; },
    get abortado() { return abortado; },
    ligar(elemento, evento, handler, opcoes = {}) {
      if (abortado || !elemento?.addEventListener || typeof handler !== "function")
        return false;
      const { chave = "", capture = false, passive, once } =
        typeof opcoes === "boolean" ? { capture: opcoes } : (opcoes ?? {});
      const marca = `${evento}|${capture ? "c" : ""}|${chave}`;
      let marcas = ligados.get(elemento);
      if (!marcas) { marcas = new Set(); ligados.set(elemento, marcas); }
      if (marcas.has(marca)) return false;
      marcas.add(marca); tamanho++;
      elemento.addEventListener(evento, handler,
        { capture: !!capture, passive, once, signal: controlador?.signal });
      return true;
    },
    abortar() {
      if (abortado) return;
      abortado = true;
      try { controlador?.abort(); } catch { /* já abortado */ }
    }
  };
}

/**
 * Portão real de migração (v3.3.0, auditoria-50 §3): aguarda cada
 * migração pendente em ordem e carimba a versão SOMENTE após todas
 * terem sucesso. Erro = sem carimbo, resultado {ok:false, erro} —
 * a próxima abertura tenta de novo (migrações são idempotentes).
 * Sem pendentes: não aplica nem carimba (históricas fora do portão
 * não rodam toda abertura). Quem chama avisa o mestre no erro.
 */
export async function executarMigracoes({ versaoAtual = 0, aplicar, gravarVersao } = {}) {
  const pendentes = migracoesPendentes(versaoAtual);
  if (!pendentes.length) return { ok: true, aplicadas: [], pendentes: [] };
  const aplicadas = [];
  try {
    for (const migracao of pendentes) {
      await aplicar(migracao);
      aplicadas.push(migracao.versao);
    }
    await gravarVersao(VERSAO_SCHEMA);
  } catch (erro) {
    return { ok: false, aplicadas, pendentes: pendentes.map((m) => m.versao), erro };
  }
  return { ok: true, aplicadas, pendentes: pendentes.map((m) => m.versao) };
}

/**
 * Atores que a migração em massa precisa enxergar: atores do mundo
 * + atores sintéticos de token NÃO vinculado (ActorDelta — migrar
 * neles grava no delta, sem tocar o ator base). Token vinculado é
 * o próprio ator base: fora, p/ não migrar duas vezes. Dedupe por
 * uuid (fallback id+nome). Aceita coleção Foundry (iterável ou
 * .contents) e objetos planos (teste).
 */
export function coletarAtoresMigracao({ atores = [], cenas = [] } = {}) {
  const lista = (colecao) => {
    if (!colecao) return [];
    if (Array.isArray(colecao)) return colecao;
    if (Array.isArray(colecao.contents)) return colecao.contents;
    try { return [...colecao]; } catch { return []; }
  };
  const vistos = new Set();
  const resultado = [];
  const incluir = (ator) => {
    if (!ator) return;
    const chave = ator.uuid ?? `${ator.id ?? ""}:${ator.name ?? ""}`;
    if (vistos.has(chave)) return;
    vistos.add(chave);
    resultado.push(ator);
  };
  for (const ator of lista(atores)) incluir(ator);
  for (const cena of lista(cenas)) {
    for (const token of lista(cena?.tokens)) {
      // actorLink true = mesmo documento do ator base (já incluído);
      // false = sintético próprio do token (ActorDelta). Sem a flag,
      // o dedupe por uuid descarta o ator base repetido.
      if (token?.actorLink === true) continue;
      incluir(token?.actor ?? null);
    }
  }
  return resultado;
}

/**
 * Decisão pura de reivindicação (claim) de transação de chat:
 * só reivindica quem lê o estado esperado; estado processando/
 * aplicado/desfeito barra o segundo clique/cliente. Quem chama
 * PERSISTE o claim (msg.update) ANTES de aplicar o efeito — o
 * segundo cliente que lê depois vê "processando" e não duplica.
 * Limite honesto: Foundry não tem compare-and-swap; dois clientes
 * reivindicando no mesmo instante ainda têm janela residual.
 */
export function reivindicarTransacao(transacao, estadoEsperado, estadoNovo, token, agora = Date.now()) {
  const expirado = transacao?.estado === "processando"
    && transacao.estadoAnterior === estadoEsperado
    && Number.isFinite(transacao.claimEm) && agora - transacao.claimEm > 120000;
  if (!transacao || (transacao.estado !== estadoEsperado && !expirado)) {
    return { ok: false, transacao: transacao ?? null };
  }
  return { ok: true, transacao: { ...transacao, estado: estadoNovo,
    estadoAnterior: estadoEsperado, claimEm: agora, token: token ?? null } };
}

/**
 * Desfazer dano por DELTA registrado (v3.3.0, auditoria-50 #25):
 * devolve só o que a aplicação tirou (absorvido na Absorção,
 * restante na Vitalidade, Sangrando somado) sobre os valores
 * ATUAIS — cura/dano/gasto intermediário sobrevive. Teto opcional
 * de Vitalidade/Absorção é respeitado quando informado. Cartão
 * legado sem `resultado` cai no snapshot absoluto (compatível).
 */
export function desfazerDanoPorDelta({ atual = {}, resultado = null, snapshot = null,
  maxVitalidade = null, maxAbsorcao = null } = {}) {
  const teto = (valor, max) => (Number.isFinite(max) && max > 0 ? Math.min(valor, max) : valor);
  if (!resultado || !Number.isFinite(Number(resultado.valor))) {
    if (!snapshot) return null;
    return { modo: "snapshot",
      absorcao: snapshot.absorcao ?? 0,
      vitalidade: snapshot.vitalidade ?? 0,
      acumulosSangrando: snapshot.acumulosSangrando ?? 0,
      restaurarIndefeso: !!snapshot.indefeso };
  }
  const absorvido = Math.max(0, Number(resultado.absorvido) || 0);
  const naVitalidade = Math.max(0, (Number(resultado.valor) || 0) - absorvido);
  return { modo: "delta",
    absorcao: teto((atual.absorcao ?? 0) + absorvido, maxAbsorcao),
    vitalidade: teto((atual.vitalidade ?? 0) + naVitalidade, maxVitalidade),
    acumulosSangrando: Math.max(0,
      (atual.acumulosSangrando ?? 0) - Math.max(0, Number(resultado.sangrando) || 0)),
    restaurarIndefeso: (Number(resultado.indefesoEncerrado) || 0) > 0 };
}

/**
 * Um hijutsu por personagem (LB p. 29): clã OU no máximo 1 tipo de
 * hijutsu, salvo permissão do próprio hijutsu. Exceções modeladas
 * com fonte: Hachimon/Senjutsu podem acompanhar UM outro tipo;
 * Hibon Ninpou + Tensai é par permitido. Terceiro tipo volta a
 * avisar (a exceção antiga suprimia tudo se qualquer exceptuado
 * estivesse presente). Só AVISA — regra opcional do mestre pode
 * permitir 2+ (LB p. 29); nunca bloqueia nem apaga (legado).
 * TODO: demais permissões próprias citadas em catálogo (ex.:
 * Trabalho Duro) não constam como par fechado — não inventar.
 */
export const EXCECOES_HIJUTSU = Object.freeze({
  acompanhamUmOutro: Object.freeze(["hachimon", "senjutsu"]),
  paresPermitidos: Object.freeze([Object.freeze(["hibon", "tensai"])]),
  fonte: "LB p. 29"
});

export function validarTiposHijutsu({ tipos = [], cla = "" } = {}) {
  const porChave = new Map();
  for (const t of tipos ?? []) {
    const bruto = String(t?.id ?? "").trim().toLowerCase();
    const id = { hachimontonkou: "hachimon", hibonninpou: "hibon" }[bruto] ?? bruto;
    const nome = String(t?.nome ?? t?.id ?? "").trim();
    const chave = id || nome.toLowerCase();
    if (chave && !porChave.has(chave)) porChave.set(chave, { id, nome: nome || chave });
  }
  const distintos = [...porChave.values()];
  const nomes = distintos.map((t) => t.nome).join(", ");
  const avisos = [];
  const claTexto = String(cla ?? "").trim();
  if (claTexto && distintos.length > 0) {
    avisos.push(`Clã (${claTexto}) e Hijutsu (${nomes}) no mesmo personagem: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre.`);
  } else if (distintos.length > 1) {
    const ids = distintos.map((t) => t.id);
    const parPermitido = distintos.length === 2 && EXCECOES_HIJUTSU.paresPermitidos
      .some((par) => par.every((id) => ids.includes(id)));
    const acompanhado = distintos.length === 2
      && ids.some((id) => EXCECOES_HIJUTSU.acompanhamUmOutro.includes(id));
    if (!parPermitido && !acompanhado) {
      avisos.push(`Mais de um tipo de Hijutsu (${nomes}): sem clã, no máximo 1 tipo, salvo se a regra do hijutsu permitir — ex.: Hachimon, Senjutsu acompanham um outro; Hibon Ninpou com Tensai é permitido (LB p. 29).`);
    }
  }
  return { ok: avisos.length === 0, avisos, tipos: distintos };
}

/**
 * Relatório somente-leitura de legado >1 hijutsu / clã+hijutsu:
 * lista quem avisa, sem apagar item nem bloquear nada. Aceita
 * objetos planos {nome|name, cla, tipos:[{id,nome}]} — quem chama
 * monta a partir dos atores (documents/main).
 */
export function relatorioLegadoHijutsu(atores = []) {
  const relatorio = [];
  for (const ator of atores ?? []) {
    const resultado = validarTiposHijutsu({ tipos: ator?.tipos ?? [], cla: ator?.cla ?? "" });
    if (!resultado.ok) {
      relatorio.push({ nome: ator?.nome ?? ator?.name ?? "(sem nome)",
        cla: String(ator?.cla ?? "").trim(),
        tipos: resultado.tipos.map((t) => t.nome),
        avisos: resultado.avisos });
    }
  }
  return relatorio;
}

/**
 * v3.18.0 — Payload de chat v1 (dano/fluxo): flags tipadas com
 * histórico de eventos, SEM HTML anexado (content/html/descricao
 * nunca entram — o cartão se redesenha dos dados; HTML guardado
 * envelhece e é vetor de card forjado). Legado sem v/historico
 * continua legível: registrarEventoChat cria o histórico na hora.
 */
const CHAVES_HTML_CHAT = new Set(["content", "html", "descricao", "flavor"]);
const semHtmlChat = (dados = {}) => Object.fromEntries(
  Object.entries(dados ?? {}).filter(([k]) => !CHAVES_HTML_CHAT.has(k)));
export function novoPayloadChat(tipo, dados = {}, agora = Date.now()) {
  return { ...semHtmlChat(dados), v: 1, tipo: String(tipo ?? ""),
    historico: [{ evento: "criado", em: agora }] };
}
export function registrarEventoChat(payload = {}, evento, dados = {}, agora = Date.now()) {
  const base = payload && typeof payload === "object" ? payload : {};
  const historico = Array.isArray(base.historico) ? base.historico : [];
  return { ...semHtmlChat(base), v: 1,
    historico: [...historico, { evento: String(evento ?? ""), em: agora, ...semHtmlChat(dados) }] };
}

/**
 * v3.18.0 — Anti-card-forjado: o AUTOR da mensagem tem que controlar
 * o ATACANTE declarado nas flags (dono) ou ser o mestre. Exceções
 * documentadas: (1) mestre — inclusive macro executada pelo mestre,
 * que no Foundry autora como mestre; (2) macro de jogador só vale
 * para atacante que ele controla (autora como ele); (3) legado sem
 * atacante resolvível/autor: não barra aqui, o gate de clique antigo
 * (dono da vítima/defensor) continua decidindo.
 */
export function conferirAutorCard({ autor = null, atacante = null, defensor = null } = {}) {
  if (!autor || (!atacante && !defensor)) return { ok: true, motivo: "legado-sem-referencia" };
  if (autor.isGM) return { ok: true, motivo: "mestre-ou-macro-do-mestre" };
  const controla = (ator) => {
    if (!ator) return false;
    if (typeof ator.testUserPermission === "function") {
      try { if (ator.testUserPermission(autor, "OWNER")) return true; } catch { /* ownership */ }
    }
    const own = ator.ownership ?? {};
    return (Number(own[autor.id] ?? own.default ?? 0) || 0) >= 3;
  };
  if (controla(atacante)) return { ok: true, motivo: "dono-do-atacante" };
  if (controla(defensor)) return { ok: true, motivo: "dono-do-defensor" };
  return { ok: false, motivo: "autor-nao-controla-atacante-nem-defensor" };
}
