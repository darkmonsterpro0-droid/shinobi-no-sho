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

import { snsIdValido, segmentoIdValido } from "./data/enums.mjs";
export { snsIdValido };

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

// Onda 154: texto/número forjado (macro/import) não lança nem cunha
// — string só decimal, como finitoOu do config (sem importar: ciclo).
const textoOu = (v) => (typeof v === "string" ? v : "");
const numeroOu = (v, padrao = NaN) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : padrao;
  if (typeof v !== "string" || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(v.trim()))
    return padrao;
  return Number(v.trim());
};
const ligadoOu = (v) => v === true || v === "true";
// Onda 223: getter que lança (import/macro forjado) fecha a leitura
// sem derrubar migração/validador/claim nem os demais itens.
const ler = (obj, chave) => { try { return obj?.[chave]; } catch { return undefined; } };

const POR_ID = new Map(ACOES_CANONICAS.map((a) => [a.actionId, a]));
const POR_HANDLER = new Map(ACOES_CANONICAS.map((a) => [a.handler, a]));
export const acaoCanonicaPorId = (id) => POR_ID.get(textoOu(id)) ?? null; // onda 193: [id] não resolve
export const acaoCanonicaPorHandler = (handler) => POR_HANDLER.get(textoOu(handler)) ?? null;

/** Valida o registro; retorna lista de problemas (vazia = íntegro). */
export function validarRegistroAcoes(acoes = ACOES_CANONICAS) {
  if (!Array.isArray(acoes)) return ["acoes nao-array"];
  const problemas = [];
  const ids = new Set(), handlers = new Set();
  for (const a of acoes) {
    try {
    if (!a || typeof a !== "object") { problemas.push("acao nao-objeto"); continue; }
    if (!/^sns\.[a-zA-Z0-9.-]+$/.test(textoOu(a.actionId))) problemas.push(`actionId invalido: ${textoOu(a.actionId)}`);
    // Onda 208: duplicado só de id/handler string válido — dois
    // sem handler inventavam "handler duplicado: " fantasma.
    if (textoOu(a.actionId) && ids.has(a.actionId)) problemas.push(`actionId duplicado: ${textoOu(a.actionId)}`);
    if (textoOu(a.actionId)) ids.add(a.actionId);
    if (!textoOu(a.handler)) problemas.push(`sem handler: ${textoOu(a.actionId)}`);
    if (textoOu(a.handler) && handlers.has(a.handler)) problemas.push(`handler duplicado: ${textoOu(a.handler)}`);
    if (textoOu(a.handler)) handlers.add(a.handler);
    if (!textoOu(a.custoAcao) || !textoOu(a.divisao) || !textoOu(a.rotulo)) problemas.push(`incompleta: ${textoOu(a.actionId)}`);
    } catch { problemas.push("acao ilegivel (getter)"); } // onda 223
  }
  return problemas;
}

/** Escape de texto do usuário p/ HTML (chat/card/diálogo) — o único
 * do sistema; config/dialogo/automacao reusam daqui. Nome de
 * ator/item é entrada do usuário: `<b>x</b>` nunca vira marcação. */
export function escaparHtml(texto) {
  // Onda 169: objeto sem toString (null-proto forjado) não derruba
  // o sink (chat/notificação) — vira texto vazio.
  let bruto;
  try { bruto = String(texto ?? ""); } catch { bruto = ""; }
  return bruto.replace(/[&<>"']/g,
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
  try { return snsIdDeItemInterno(item); } catch { return null; } // onda 223
}
function snsIdDeItemInterno(item = {}) {
  const s = (item && typeof item === "object" ? item.system : null) ?? {};
  const limpo = (v) => textoOu(v).trim(); // onda 169: campo não-string não lança
  // Onda 68 — segmento malformado (espaço/underscore/acento) não
  // cunha identidade; cai p/ próximo campo/explícito/legado.
  const seg = (v) => (segmentoIdValido(v) ? limpo(v) : "");
  const derivado = (() => {
    if (seg(s.kuchiyose?.especie)) return `sns.invocacao.${seg(s.kuchiyose.especie)}`;
    if (seg(s.efeitoId)) {
      return seg(s.poderId)
        ? `sns.efeito.${seg(s.poderId)}.${seg(s.efeitoId)}`
        : `sns.efeito.${seg(s.efeitoId)}`;
    }
    if (seg(s.efeitoRestritoId)) {
      // Onda 68 — origem entra na identidade, no MESMO formato do
      // descritor (automacao.mjs): sns.efeito-restrito.<tipo>-<origem>.<efeito>.
      // Sem campos de origem, recupera da trait `origem:<tipo>:<id>`
      // do pack; sem origem nenhuma, legado sem origem (não inventa).
      // Onda 238: origemTipo é vocabulário fechado (cla/hijutsu,
      // como na trait) — "CLA" normaliza, "foo" não cunha identidade.
      const tipoBruto = seg(s.origemTipo).toLowerCase();
      let tipo = ["cla", "hijutsu"].includes(tipoBruto) ? tipoBruto : "";
      let origem = seg(s.origemId);
      if (!tipo || !origem) {
        for (const t of (Array.isArray(s.traits) ? s.traits : [])) {
          const m = /^origem:(cla|hijutsu):([a-zA-Z0-9-]+)$/.exec(limpo(t));
          if (m) { tipo = m[1]; origem = m[2]; break; }
        }
      }
      return tipo && origem
        ? `sns.efeito-restrito.${tipo}-${origem}.${seg(s.efeitoRestritoId)}`
        : `sns.efeito-restrito.${seg(s.efeitoRestritoId)}`;
    }
    if (seg(s.poderId)) return `sns.poder.${seg(s.poderId)}`;
    if (seg(s.basicoId)) return `sns.basico.${seg(s.basicoId)}`;
    if (seg(s.aptidaoId)) return `sns.aptidao.${seg(s.aptidaoId)}`;
    if (seg(s.hijutsuId)) return `sns.hijutsu.${seg(s.hijutsuId)}`;
    if (seg(s.claId)) return `sns.cla.${seg(s.claId)}`;
    if (seg(s.armaFogoId)) return `sns.arma-fogo.${seg(s.armaFogoId)}`;
    if (seg(s.ferramentaId)) return `sns.ferramenta.${seg(s.ferramentaId)}`;
    if (seg(s.dispositivoId)) return `sns.dispositivo.${seg(s.dispositivoId)}`;
    if (seg(s.armaId)) return `sns.arma.${seg(s.armaId)}`;
    if (seg(s.equipamentoId)) return `sns.equipamento.${seg(s.equipamentoId)}`;
    if (["cla", "hijutsu"].includes(seg(s.origemTipo).toLowerCase())
      && seg(s.origemId)) {
      return `sns.origem.${seg(s.origemTipo).toLowerCase()}.${seg(s.origemId)}`;
    }
    if (seg(s.bijuu)) return `sns.bijuu.${seg(s.bijuu).toLowerCase()}`;
    if (seg(s.especieId)) return `sns.especie.${seg(s.especieId)}`;
    if (seg(s.marioneteId)) return `sns.marionete.${seg(s.marioneteId)}`;
    return null;
  })();
  // Reconciliação (Onda 68): identidade derivável do catálogo vence
  // snsId explícito divergente (carimbo velho/forjado não desliga a
  // mecânica do campo de catálogo). Explícito válido só manda onde
  // não há derivação (arma/equipamento/marionete do compêndio,
  // v3.18.0); formato inválido nunca vira identidade.
  if (derivado) return derivado;
  return snsIdValido(s.snsId) ? limpo(s.snsId) : null;
}

/** v3.18.0 — Identidade de catálogo do ATOR (invocação pela espécie,
 * marionete de exemplo pelo snsId explícito). Shinobi/NPC do jogador
 * não têm identidade de catálogo: null honesto, nunca pelo nome. */
export function snsIdDeAtor(ator = {}) {
  try { return snsIdDeAtorInterno(ator); } catch { return null; } // onda 223
}
function snsIdDeAtorInterno(ator = {}) {
  const s = (ator && typeof ator === "object" ? ator.system : null) ?? {};
  const limpo = (v) => textoOu(v).trim(); // onda 169: campo não-string não lança
  const seg = (v) => (segmentoIdValido(v) ? limpo(v) : "");
  // Mesma reconciliação do item: espécie/marioneteId derivável
  // vence explícito divergente; explícito vale sem derivação.
  if (seg(s.kuchiyose?.especie)) return `sns.invocacao.${seg(s.kuchiyose.especie)}`;
  if (seg(s.marioneteId)) return `sns.marionete.${seg(s.marioneteId)}`;
  // v3.77.358 lote C: Bijuu solta (npc do compêndio) guarda a
  // identidade em flags.bijuuId — sem isto as 9 ficavam sem snsId
  // (ratchet semSnsId 9/0). Só com bijuuSolta === true e segmento
  // válido; id forjado não cunha identidade.
  const flags = (ator && typeof ator === "object"
    ? ator.flags?.["shinobi-no-sho"] : null) ?? {};
  if (flags.bijuuSolta === true && seg(flags.bijuuId))
    return `sns.bijuu-solta.${seg(flags.bijuuId)}`;
  return snsIdValido(s.snsId) ? limpo(s.snsId) : null;
}

const ICONES_GENERICOS = ["aura.svg", "item-bag.svg", "mystery-man.svg"];

/**
 * Onda 77 — fonte única dos dois validadores de compêndio (este e
 * tools/validar-compendio-v3300.mjs, que importa daqui): teto
 * ratchet de aura.svg (clãs sem emblema no acervo; só desce) e a
 * exceção catalogada de homônimo no mesmo pack. Antes o registro
 * acusava toda aura e calava homônimo sem exceção, enquanto o
 * tools contava aura no ratchet e avisava o homônimo.
 */
export const TETO_AURA_COMPENDIO = 38;
export const EXCECOES_HOMONIMO_MESMO_PACK = Object.freeze([
  Object.freeze({
    nome: "Rinnegan",
    pack: "hijutsus-hijutsus-4-1b",
    entradas: Object.freeze([
      Object.freeze({ type: "hijutsu", campoId: "hijutsuId", id: "rinnegan" }),
      Object.freeze({ type: "talento", campoId: "aptidaoId", id: "rinneganAptidao" })
    ]),
    fonte: "H1 p. 65-67",
    motivo: "container hijutsu Rinnegan (H1 p. 65–75) × talento restrito Rinnegan, mesmo nome do livro"
  })
]);
const _normNomeValidador = (v) => textoOu(v).trim() // onda 193: [nome] não casa exceção
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\s+/g, " ");
/** Exceção que casa o par homônimo (pack/nome/tipo/id/fonte exatos). */
export function excecaoHomonimo(packNome, a, b) {
  try { return excecaoHomonimoInterno(packNome, a, b); } catch { return null; } // onda 223
}
function excecaoHomonimoInterno(packNome, a, b) {
  const limpo = (v) => textoOu(v).trim(); // onda 169: campo não-string não lança
  return EXCECOES_HOMONIMO_MESMO_PACK.find((ex) =>
    ex.pack === packNome
    && _normNomeValidador(a?.name) === _normNomeValidador(ex.nome)
    && _normNomeValidador(b?.name) === _normNomeValidador(ex.nome)
    && limpo(a?.system?.fonte) && limpo(b?.system?.fonte)
    && ex.entradas.every((esp) => [a, b].some((item) =>
      item?.type === esp.type && limpo(item?.system?.[esp.campoId]) === esp.id))
  ) ?? null;
}

/** Validador de pack (build): duplicado, ícone genérico/ausente,
 * sem snsId. Retorna problemas legíveis; vazio = íntegro.
 * v3.3.0: nome duplicado NO MESMO pack (item.pack/_pack/packId,
 * quando o chamador informa) — classe "Rinnegan ×2" da auditoria;
 * sem pack informado não acusa (nome igual em packs distintos é
 * legítimo). Escolha de poder com efeitoId repetido também acusa. */
export function validarItensCompendio(itens = [],
  opcoes = {}) {
  const tetoBruto = ler(opcoes, "tetoAura") ?? TETO_AURA_COMPENDIO; // onda 223
  // Onda 208: teto Symbol lançava e [0]/NaN furava o ratchet.
  const tetoAura = Math.max(0,
    Math.floor(numeroOu(tetoBruto, TETO_AURA_COMPENDIO)));
  if (!Array.isArray(itens)) return ["itens nao-array"];
  const problemas = [];
  const vistos = new Map();
  const nomesPorPack = new Map();
  let auras = 0;
  for (const item of itens) {
    try {
    const nome = textoOu(item?.name) || "(sem nome)";
    const explicito = textoOu(item?.system?.snsId).trim();
    if (explicito && !snsIdValido(explicito))
      problemas.push(`${nome}: snsId explicito invalido ${explicito}`);
    const id = snsIdDeItem(item);
    if (explicito && snsIdValido(explicito) && id && explicito !== id)
      problemas.push(`${nome}: snsId explicito divergente ${explicito} (catalogo deriva ${id})`);
    if (!id) problemas.push(`${nome}: sem snsId (identidade so pelo nome)`);
    else if (vistos.has(id)) problemas.push(`${nome}: snsId duplicado ${id} (tambem em ${vistos.get(id)})`);
    else vistos.set(id, nome);
    const pack = (textoOu(item?.pack) || textoOu(item?._pack) || textoOu(item?.packId)).trim();
    if (pack) {
      const chaveNome = `${pack}::${_normNomeValidador(nome)}`;
      for (const anterior of nomesPorPack.get(chaveNome) ?? []) {
        if (textoOu(anterior.type) === textoOu(item?.type))
          problemas.push(`${nome}: nome duplicado no pack ${pack} (tambem em ${textoOu(anterior.name)})`);
        else if (!excecaoHomonimo(pack, anterior, item))
          problemas.push(`${nome}: homônimo de tipo diferente no pack ${pack} sem exceção catalogada (tambem em ${textoOu(anterior.name)})`);
      }
      nomesPorPack.set(chaveNome,
        [...(nomesPorPack.get(chaveNome) ?? []), item]);
    }
    const escolhas = item?.system?.escolhasPoder;
    if (Array.isArray(escolhas)) {
      // Onda 79: duplicata é efeitoId+tier (aprender+evoluir coexistem).
      const efeitos = escolhas.map((e) => textoOu(e?.efeitoId).trim()
        ? `${textoOu(e.efeitoId).trim()}:${Math.max(0, Math.floor(numeroOu(e?.tier, 0)))}` : "")
        .filter(Boolean);
      if (new Set(efeitos).size !== efeitos.length) {
        problemas.push(`${nome}: escolhasPoder com efeitoId+tier duplicado`);
      }
    }
    const img = textoOu(item?.img);
    // Onda 238: genérico é basename exato (caixa/espaço não furam
    // o ratchet; "minha-aura.svg" próprio não é aura genérica).
    const baseImg = img.trim().split(/[\\/]/).pop().toLowerCase();
    if (!img.trim()) problemas.push(`${nome}: sem icone`);
    else if (baseImg === "aura.svg") {
      // Lacuna conhecida dentro do ratchet não é problema novo;
      // acima do teto, é (mesma conta do tools).
      if (++auras > tetoAura)
        problemas.push(`${nome}: icone generico ${img} (aura acima do ratchet ${tetoAura})`);
    }
    else if (ICONES_GENERICOS.includes(baseImg)) problemas.push(`${nome}: icone generico ${img}`);
    } catch { problemas.push("(sem nome): item ilegivel (getter)"); } // onda 223
  }
  return problemas;
}

/**
 * Migrações numeradas: cada uma idempotente, roda uma vez por
 * mundo (só mestre), versão gravada em setting de mundo. As
 * migrações históricas (poderes/identidade/condições) viram a
 * nº 1 — comportamento igual, agora com versão e ordem.
 */
const METODOS_HISTORICOS = Object.freeze(["migrarPoderes",
  "migrarIdentidadeAptidoes", "migrarIdentidadePoderes", "migrarCondicoesToken"]);
export const MIGRACOES = Object.freeze([
  Object.freeze({ versao: 1, nome: "identidades-e-poderes-legados",
    metodos: METODOS_HISTORICOS, carimbaSnsId: false,
    descricao: "migrarPoderes + identidade aptidoes/poderes + condicoes token (historico, idempotente)" }),
  // v3.3.0 frente C: a nº 1 carimbava antes de migrar e ignorava
  // token não vinculado/ActorDelta — mundo já carimbado em 1 roda
  // o mesmo conjunto idempotente uma vez, agora com portão real.
  Object.freeze({ versao: 2, nome: "portao-real-e-actor-delta",
    metodos: METODOS_HISTORICOS, carimbaSnsId: false,
    descricao: "mesmo conjunto historico idempotente, aguardado, carimbo so apos sucesso, incluindo atores sinteticos de token nao vinculado" }),
  // v3.18.0 Onda 9: carimba system.snsId onde a identidade já é
  // derivável (item embutido e ator), com aviso prévio e relatório
  // por ator sussurrado ao mestre. Idempotente: quem já tem, fica.
  Object.freeze({ versao: 3, nome: "identidade-snsid-explicita",
    metodos: Object.freeze([]), carimbaSnsId: true,
    descricao: "system.snsId explicito onde derivavel (item/ator), aviso previo + relatorio por ator ao mestre" })
]);
export const VERSAO_SCHEMA = MIGRACOES[MIGRACOES.length - 1].versao;
export const migracoesPendentes = (versaoAtual = 0) => {
  // Onda 238: schema é inteiro >= 0 — fracionário/negativo forjado
  // re-roda o conjunto idempotente em vez de pular versão e carimbar.
  const v = numeroOu(versaoAtual, 0);
  const atual = Number.isInteger(v) && v >= 0 ? v : 0;
  return MIGRACOES.filter((m) => m.versao > atual);
};

/**
 * Plano do executor a partir da LISTA do registro (Onda 68): quem
 * executa (main.mjs) não conhece versão nem método — cada migração
 * declara `metodos` (métodos do ator, idempotentes) e
 * `carimbaSnsId`; o plano deduplica métodos do conjunto pendente
 * (rodar o conjunto uma vez, Onda 45) e une o carimbo. Migração
 * sem executor declarado = erro alto, nada carimbado.
 */
export function planoMigracoes(pendentes = []) {
  if (!Array.isArray(pendentes))
    throw new Error("migração desconhecida: pendentes nao-array — sem executor declarado no registro, nada carimbado");
  const metodos = [];
  let carimbaSnsId = false;
  for (const m of pendentes) {
    // Onda 208: método não-string é migração desconhecida (o
    // executor chamaria ator[Symbol]); versao/nome Symbol na
    // mensagem lançavam TypeError mascarando o erro real.
    const metodosMigracao = ler(m, "metodos"); // onda 223: getter = desconhecida
    if (!Array.isArray(metodosMigracao)
      || metodosMigracao.some((metodo) => !textoOu(metodo)))
      throw new Error(`migração desconhecida ${numeroOu(ler(m, "versao"), NaN)}:${textoOu(ler(m, "nome"))} — sem executor declarado no registro, nada carimbado`);
    for (const metodo of metodosMigracao)
      if (!metodos.includes(metodo)) metodos.push(metodo);
    carimbaSnsId = carimbaSnsId || ler(m, "carimbaSnsId") === true;
  }
  return { metodos, carimbaSnsId };
}

/**
 * Listener idempotente: liga uma vez por elemento+chave; re-render
 * do mesmo nó (chat/HUD parcial) não acumula handler — a classe
 * de bug "listener change acumulando" do estudo §3.11.
 */
export function ligarUmaVez(elemento, chave, evento, handler) {
  if (typeof ler(elemento, "addEventListener") !== "function"
    || !ler(elemento, "dataset") || typeof ler(elemento, "dataset") !== "object"
    || typeof handler !== "function" || typeof chave !== "string"
    || typeof evento !== "string" || !evento) return false;
  // Onda 134: evento na marca — mesma chave em click e change
  // colidia e o 2º listener nunca ligava. Onda 169: chave codificada
  // (hex por code point) — "chat-aplicar" x "chataplicar" colidiam
  // ao apagar a pontuação e o 2º handler nunca ligava.
  // Onda 238: evento codificado igual à chave — "click!" e "click"
  // colidiam na marca apagando pontuação e o 2º nunca ligava.
  const codificar = (t) => [...t].map((c) =>
    c.codePointAt(0).toString(16).padStart(4, "0")).join("");
  const ev = codificar(evento), cod = codificar(chave);
  const marca = `snsLigado${ev.length}${ev}${cod.length}${cod}`;
  let jaLigado;
  try { jaLigado = elemento.dataset[marca]; } catch { return false; }
  if (jaLigado) return false;
  // Onda 208: marca antes de ligar, com desfazer na falha —
  // dataset congelado lançava DEPOIS de ligar (retry duplicava).
  try { elemento.dataset[marca] = "1"; } catch { return false; }
  try {
    elemento.addEventListener(evento, (eventoDom) => {
      // Clique de chat que lança/rejeita não some no console:
      // avisa o jogador (o claim/estado já foi liberado no resolver).
      // Onda 106: handler sync que lança também cai no catch
      // (Promise.resolve(handler()) lançava fora da promessa).
      Promise.resolve().then(() => handler(eventoDom)).catch((erro) => {
        console.error("Shinobi no Sho:", erro);
        globalThis.ui?.notifications?.warn("Algo falhou ao executar a ação — confira o estado antes de clicar de novo.");
      });
    });
  } catch {
    // Onda 106/208: nó que falhou retenta no re-render em vez de
    // ficar marcado sem listener.
    try { delete elemento.dataset[marca]; } catch { /* congelado */ }
    return false;
  }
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
      // Onda 193: evento/chave só string — Symbol lançava na marca
      // e ["click"] ligava evento coagido (idem ligarUmaVez).
      if (abortado || typeof ler(elemento, "addEventListener") !== "function" || typeof handler !== "function"
        || typeof evento !== "string" || !evento)
        return false;
      let chave = "", capture = false, passive, once;
      try { ({ chave = "", capture = false, passive, once } =
        typeof opcoes === "boolean" ? { capture: opcoes } : (opcoes ?? {})); }
      catch { return false; } // onda 223: getter em opcoes
      if (typeof chave !== "string") return false;
      const captura = ligadoOu(capture);
      const marca = `${evento}|${captura ? "c" : ""}|${chave}`;
      let marcas = ligados.get(elemento);
      if (!marcas) { marcas = new Set(); ligados.set(elemento, marcas); }
      if (marcas.has(marca)) return false;
      // Onda 238: once consumido libera a marca (religar no
      // re-render) e sai da conta; sem isso ficava marcado p/ sempre.
      const efetivo = once === true ? (ev) => {
        marcas.delete(marca); tamanho = Math.max(0, tamanho - 1);
        handler(ev);
      } : handler;
      try {
        elemento.addEventListener(evento, efetivo,
          { capture: captura, // onda 193: "false" não vira true no DOM
            passive: typeof passive === "boolean" ? passive : undefined,
            once: typeof once === "boolean" ? once : undefined,
            signal: controlador?.signal });
      } catch {
        // Onda 106: idem ligarUmaVez — falha não marca nem conta.
        return false;
      }
      marcas.add(marca); tamanho++;
      return true;
    },
    abortar() {
      if (abortado) return;
      abortado = true; tamanho = 0; // onda 238: nenhum listener ativo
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
export async function executarMigracoes(entrada = {}) {
  const versaoAtual = ler(entrada, "versaoAtual") ?? 0; // onda 223
  const aplicar = ler(entrada, "aplicar"), gravarVersao = ler(entrada, "gravarVersao");
  const pendentes = migracoesPendentes(versaoAtual);
  if (!pendentes.length) return { ok: true, aplicadas: [], pendentes: [] };
  const aplicadas = [];
  // Onda 238: aplicar/gravar que resolve false/{ok:false} é falha
  // declarada, não sucesso — carimbar por cima pulava a migração.
  const falhou = (r) => r === false
    || (r && typeof r === "object" && ler(r, "ok") === false);
  try {
    for (const migracao of pendentes) {
      if (falhou(await aplicar(migracao)))
        throw new Error(`migração ${migracao.versao} não aplicada (retorno de falha)`);
      aplicadas.push(migracao.versao);
    }
    if (falhou(await gravarVersao(VERSAO_SCHEMA)))
      throw new Error("versão de schema não gravada (retorno de falha)");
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
export function coletarAtoresMigracao(entrada = {}) {
  // Onda 223 (residual 213): getter name/uuid/contents/tokens/actor
  // lançava e a migração inteira caía; ator ilegível entra pela
  // chave vazia/é pulado sem derrubar os demais.
  const atores = ler(entrada, "atores") ?? [], cenas = ler(entrada, "cenas") ?? [];
  const lista = (colecao) => {
    // Onda 238: string é iterável de caracteres, não coleção de
    // atores/cenas/tokens — "ab" virava ator "a" na migração.
    if (!colecao || typeof colecao === "string") return [];
    if (Array.isArray(colecao)) return colecao;
    const contents = ler(colecao, "contents");
    if (Array.isArray(contents)) return contents;
    try { return [...colecao]; } catch { return []; }
  };
  const vistos = new Set(), vistosObj = new Set();
  const resultado = [];
  const incluir = (ator) => {
    if (!ator || typeof ator !== "object") return;
    if (vistosObj.has(ator)) return;
    // Onda 169: uuid só string; fallback JSON (id "a:b"+nome "c"
    // colidia com id "a"+nome "b:c" e um ator sumia da migração).
    // Onda 238: sem uuid/id/nome não há chave — distintos não somem
    // um no outro; repetido só dedupe pela identidade do objeto.
    const id = textoOu(ler(ator, "id")), nome = textoOu(ler(ator, "name"));
    const chave = textoOu(ler(ator, "uuid"))
      || (id || nome ? JSON.stringify([id, nome]) : "");
    if (chave && vistos.has(chave)) return;
    if (chave) vistos.add(chave);
    vistosObj.add(ator);
    resultado.push(ator);
  };
  for (const ator of lista(atores)) incluir(ator);
  for (const cena of lista(cenas)) {
    for (const token of lista(ler(cena, "tokens"))) {
      // actorLink true = mesmo documento do ator base (já incluído);
      // false = sintético próprio do token (ActorDelta). Sem a flag,
      // o dedupe por uuid descarta o ator base repetido.
      if (ler(token, "actorLink") === true) continue;
      incluir(ler(token, "actor") ?? null);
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
export function reivindicarTransacao(transacao, estadoEsperado, estadoNovo, token, agoraBruto = Date.now()) {
  try { return reivindicarInterno(transacao, estadoEsperado, estadoNovo, token, agoraBruto); }
  catch { return { ok: false, transacao: transacao ?? null }; } // onda 223
}
function reivindicarInterno(transacao, estadoEsperado, estadoNovo, token, agoraBruto = Date.now()) {
  // Onda 208: estado só string não-vazia, agora só decimal finito
  // e token só string — Symbol gravado na flag quebrava a
  // persistência e transacao primitiva era reivindicada por spread.
  const agora = numeroOu(agoraBruto, Date.now());
  if (!transacao || typeof transacao !== "object" || Array.isArray(transacao)
    || !textoOu(estadoEsperado) || !textoOu(estadoNovo))
    return { ok: false, transacao: transacao ?? null };
  // Onda 120: claimEm ausente/não-finito (legado/editado) ou
  // futuro além da tolerância de relógio também expira — antes
  // travava o cartão p/ sempre, sem botão que resolvesse.
  const expirado = transacao?.estado === "processando"
    && transacao.estadoAnterior === estadoEsperado
    && (!Number.isFinite(transacao.claimEm)
      || transacao.claimEm > agora + 120000
      || agora - transacao.claimEm > 120000);
  if (!transacao || (transacao.estado !== estadoEsperado && !expirado)) {
    return { ok: false, transacao: transacao ?? null };
  }
  return { ok: true, transacao: { ...transacao, estado: estadoNovo,
    estadoAnterior: estadoEsperado, claimEm: agora,
    token: textoOu(token) || null } };
}

/**
 * Desfazer dano por DELTA registrado (v3.3.0, auditoria-50 #25):
 * devolve só o que a aplicação tirou (absorvido na Absorção,
 * restante na Vitalidade, Sangrando somado) sobre os valores
 * ATUAIS — cura/dano/gasto intermediário sobrevive. Teto opcional
 * de Vitalidade/Absorção é respeitado quando informado. Cartão
 * legado sem `resultado` cai no snapshot absoluto (compatível).
 */
export function desfazerDanoPorDelta(entrada = {}) {
  try { return desfazerInterno(entrada); } catch { return null; } // onda 223
}
function desfazerInterno(entrada = {}) {
  const { resultado = null, snapshot = null,
    maxVitalidade = null, maxAbsorcao = null } = entrada ?? {};
  const atual = entrada?.atual ?? {};
  const teto = (valor, max) => (numeroOu(max, 0) > 0 ? Math.min(valor, numeroOu(max)) : valor);
  // Onda 238: dano/absorção/sangrando inteiros >= 0, absorvido nunca
  // passa do valor (cunhava Absorção); Vit negativa (morrendo) fica.
  const inteiro = (v) => Math.floor(numeroOu(v, 0));
  const naoNeg = (v) => Math.max(0, inteiro(v));
  if (!resultado || !Number.isFinite(numeroOu(resultado.valor))) {
    if (!snapshot) return null;
    return { modo: "snapshot",
      absorcao: teto(naoNeg(snapshot.absorcao), maxAbsorcao),
      vitalidade: teto(inteiro(snapshot.vitalidade), maxVitalidade),
      acumulosSangrando: naoNeg(snapshot.acumulosSangrando),
      restaurarIndefeso: ligadoOu(snapshot.indefeso) };
  }
  const valor = naoNeg(resultado.valor);
  const absorvido = Math.min(valor, naoNeg(resultado.absorvido));
  // v3.77.318 — delta real da Vitalidade (não-letal capado em 0,
  // LB p. 259–260) manda; legado sem o campo = valor - absorvido.
  const naVitalidade = resultado.deltaVitalidade === undefined
    || resultado.deltaVitalidade === null
    ? valor - absorvido
    : Math.min(valor - absorvido, naoNeg(resultado.deltaVitalidade));
  return { modo: "delta",
    absorcao: teto(naoNeg(atual.absorcao) + absorvido, maxAbsorcao),
    vitalidade: teto(inteiro(atual.vitalidade) + naVitalidade, maxVitalidade),
    acumulosSangrando: Math.max(0,
      naoNeg(atual.acumulosSangrando) - naoNeg(resultado.sangrando)),
    restaurarIndefeso: numeroOu(resultado.indefesoEncerrado, 0) > 0 };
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

export function validarTiposHijutsu(entrada = {}) {
  const tipos = ler(entrada, "tipos") ?? [], cla = ler(entrada, "cla") ?? ""; // onda 223
  const porChave = new Map();
  for (const t of (Array.isArray(tipos) ? tipos : [])) {
    // Onda 238: tipo em string plana (legado/import) também conta.
    const bruto = (typeof t === "string" ? t : textoOu(ler(t, "id")))
      .trim().toLowerCase();
    const ALIASES = { hachimontonkou: "hachimon", hibonninpou: "hibon" };
    const id = Object.hasOwn(ALIASES, bruto) ? ALIASES[bruto] : bruto; // onda 133
    const nome = (typeof t === "string" ? t
      : textoOu(ler(t, "nome")) || textoOu(ler(t, "id"))).trim();
    const chave = id || nome.toLowerCase();
    if (chave && !porChave.has(chave)) porChave.set(chave, { id, nome: nome || chave });
  }
  const distintos = [...porChave.values()];
  const nomes = distintos.map((t) => t.nome).join(", ");
  const avisos = [];
  const claTexto = textoOu(cla).trim();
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
  for (const ator of (Array.isArray(atores) ? atores : [])) {
    const resultado = validarTiposHijutsu(
      { tipos: ler(ator, "tipos") ?? [], cla: ler(ator, "cla") ?? "" }); // onda 223
    if (!resultado.ok) {
      relatorio.push({ nome: textoOu(ler(ator, "nome")) || textoOu(ler(ator, "name")) || "(sem nome)",
        cla: textoOu(ler(ator, "cla")).trim(),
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
// Onda 113/133: HTML e chave de protótipo fora do payload (flag
// gravada e relida/mesclada em outro cliente). Onda 169: a limpeza
// é recursiva de verdade — content/html/descricao/flavor aninhados
// em proposta/lista/HISTÓRICO relido também saem (antes só o topo
// perdia HTML e o histórico forjado atravessava intacto).
// Ciclo vira null; referência compartilhada (DAG) é preservada;
// profundidade além do teto vira null (flag forjada profunda não
// estoura a pilha de quem registra o evento).
const CHAVES_FORA_CHAT = new Set(["content", "html", "descricao", "flavor",
  "__proto__", "constructor", "prototype"]);
const limparChat = (valor, caminho = new Set(), profundidade = 0) => {
  // Onda 208: Symbol/BigInt/função não persistem em flag — null.
  if (typeof valor === "symbol" || typeof valor === "bigint"
    || typeof valor === "function") return null;
  // Onda 238: Infinity/NaN não persistem em flag — null na origem.
  if (typeof valor === "number" && !Number.isFinite(valor)) return null;
  if (!valor || typeof valor !== "object") return valor;
  if (profundidade > 32 || caminho.has(valor)) return null;
  caminho.add(valor);
  // Onda 223: getter que lança vira null na chave, resto preservado.
  const seguro = (lerValor) => { try { return lerValor(); } catch { return null; } };
  const limpo = Array.isArray(valor)
    ? valor.map((_, i) => limparChat(seguro(() => valor[i]), caminho, profundidade + 1))
    : Object.fromEntries(seguro(() => Object.keys(valor))?.filter(
        (k) => !CHAVES_FORA_CHAT.has(k))
      .map((k) => [k, limparChat(seguro(() => valor[k]), caminho, profundidade + 1)]) ?? []);
  caminho.delete(valor);
  return limpo;
};
const planoChat = (dados) =>
  dados && typeof dados === "object" && !Array.isArray(dados) ? dados : {};
const semHtmlChat = (dados = {}) => {
  const limpo = limparChat(planoChat(dados));
  return limpo && typeof limpo === "object" ? limpo : {}; // onda 223
};
export function novoPayloadChat(tipo, dados = {}, agoraBruto = Date.now()) {
  return { ...semHtmlChat(dados), v: 1, tipo: textoOu(tipo),
    historico: [{ evento: "criado", em: numeroOu(agoraBruto, Date.now()) }] }; // onda 208
}
export function registrarEventoChat(payload = {}, evento, dados = {}, agoraBruto = Date.now()) {
  const agora = numeroOu(agoraBruto, Date.now()); // onda 208
  const base = semHtmlChat(payload);
  const historico = Array.isArray(base.historico) ? base.historico : [];
  return { ...base, v: 1,
    // Onda 113: dados não sobrescrevem evento/em do registro.
    historico: [...historico.slice(-255), { ...semHtmlChat(dados), // onda 238: teto 256
      evento: textoOu(evento), em: agora }] };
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
export function conferirAutorCard(entrada = {}) {
  // Onda 223: getter id/isGM/ownership fecha sem derrubar o gate.
  const autor = ler(entrada, "autor") ?? null;
  const atacante = ler(entrada, "atacante") ?? null;
  const defensor = ler(entrada, "defensor") ?? null;
  if (!autor || (!atacante && !defensor)) return { ok: true, motivo: "legado-sem-referencia" };
  // Onda 208: autor primitivo/sem id não é usuário — ganhava
  // "dono" pelo ownership default sem ser ninguém.
  if (typeof autor !== "object" || Array.isArray(autor)
    || !textoOu(ler(autor, "id")))
    return { ok: false, motivo: "autor-invalido" };
  if (ler(autor, "isGM") === true) return { ok: true, motivo: "mestre-ou-macro-do-mestre" };
  const controla = (ator) => {
    if (!ator) return false;
    if (typeof ler(ator, "testUserPermission") === "function") {
      try {
        const permissao = ator.testUserPermission(autor, "OWNER");
        if (permissao === true) return true;
        // Onda 169: "não é dono" explícito do Foundry não é anulado
        // pelo mapa de ownership (ele já foi lido lá dentro).
        if (permissao === false) return false;
      } catch { /* ownership */ }
    }
    const ownBruto = ler(ator, "ownership");
    const own = ownBruto && typeof ownBruto === "object" ? ownBruto : {};
    const id = textoOu(ler(autor, "id"));
    const nivel = ler(own, id && Object.hasOwn(own, id) ? id : "default") ?? 0;
    return numeroOu(nivel, 0) >= 3;
  };
  if (controla(atacante)) return { ok: true, motivo: "dono-do-atacante" };
  if (controla(defensor)) return { ok: true, motivo: "dono-do-defensor" };
  return { ok: false, motivo: "autor-nao-controla-atacante-nem-defensor" };
}

/**
 * v3.77.328 — Anti-forja do dono (decisão Ricardo: bloquear):
 * card ACIONÁVEL (botão que aplica/desfaz/rerola) só resolve se a
 * transação foi registrada no ator na criação pelo sistema
 * (flags.shinobi-no-sho.transacoesChat[provenienciaId] com tipo e
 * autor conferindo). Dono forjando o card sozinho (macro) não tem
 * registro e bloqueia. Mestre autor passa (macro do mestre).
 * Card informativo sem botão não exige registro. Limite honesto:
 * dono com OWNER pode editar o próprio ator direto no Foundry —
 * isto fecha a cunhagem pelo card, não a edição da própria ficha.
 */
export const TIPOS_CARD_ACIONAVEL = new Set([
  "pericia-inata", "fluxo-defesa", "ataque", "resistencia-maior",
  "efeito-poder-aplicavel", "uso-assistido", "genjutsu",
  "genjutsu-notar", "economia", "dispensa-invocacao", "clones",
  // Técnicas Bijuu/Jinchuuriki com Desfazer (custo registrado).
  "ondaChakra", "bracoChakra", "disparoChakra", "bijuudama",
  "transformacaoParcial", "tsunoori", "tornadoPolvo", "modoKurama"
]);
export function conferirProvenienciaCard(entrada = {}) {
  const flags = ler(entrada, "flags") ?? null;
  const autor = ler(entrada, "autor") ?? null;
  const tipo = textoOu(ler(flags, "tipo"));
  // v3.77.360 lote B: a CARGA acionável manda, não só o tipo —
  // propostaDano/custoPago com tipo fora da lista (dano-queda,
  // disparo, tipo trocado) pulava a proveniência e o dono forjava
  // card inflado; o registro já era gravado na criação nesses casos.
  const cargaAcionavel = ["propostaDano", "custoPago"].some((k) => {
    const v = ler(flags, k);
    return v && typeof v === "object" && !Array.isArray(v);
  });
  if (!TIPOS_CARD_ACIONAVEL.has(tipo) && !cargaAcionavel)
    return { ok: true, motivo: "card-informativo" };
  if (ler(autor, "isGM") === true)
    return { ok: true, motivo: "mestre-ou-macro-do-mestre" };
  const autorId = textoOu(ler(autor, "id"));
  const tx = textoOu(ler(flags, "provenienciaId"));
  if (!autorId || !tx) return { ok: false, motivo: "sem-transacao-registrada" };
  const registros = ler(entrada, "registros");
  for (const mapa of Array.isArray(registros) ? registros : []) {
    const reg = mapa && typeof mapa === "object" && Object.hasOwn(mapa, tx)
      ? ler(mapa, tx) : null;
    if (reg && textoOu(ler(reg, "tipo")) === tipo
      && textoOu(ler(reg, "autorId")) === autorId)
      return { ok: true, motivo: "transacao-registrada" };
  }
  return { ok: false, motivo: "sem-transacao-registrada" };
}

/** v3.77.328 — Quantidade zero some do inventário (decisão
 * Ricardo), com opção do jogo para desligar o sumiço. Sem campo
 * quantidade (legado) não some: só zero/negativo explícito. */
export function itemQuantidadeZeroOculto(item, ocultar = true) {
  if (ocultar !== true) return false;
  const q = ler(ler(item, "system"), "quantidade");
  const n = numeroOu(q, NaN);
  return Number.isFinite(n) && n <= 0;
}

/** v3.77.253 — identidade de ator: uuid manda. Irmãos sintéticos
 * (dois tokens não vinculados do mesmo ator base) têm o mesmo id e
 * uuids distintos — não são o mesmo ator. Ator do mundo × sintético
 * dele (uuid termina em .Actor.<id>) é o mesmo personagem. */
export function chaveAtorIdentidade(ator) {
  const uuid = typeof ator?.uuid === "string" && ator.uuid ? ator.uuid : "";
  return uuid || (typeof ator?.id === "string" ? ator.id : "");
}
export function mesmoAtorIdentidade(a, b) {
  if (!a || !b) return false;
  const ua = typeof a.uuid === "string" ? a.uuid : "";
  const ub = typeof b.uuid === "string" ? b.uuid : "";
  if (ua && ub) {
    if (ua === ub) return true;
    // Mundo (Actor.<id>) × sintético dele (…Token…Actor.<id>).
    const base = (u) => u.startsWith("Actor.") ? u.slice(6)
      : (u.match(/\.Actor\.([^.]+)$/)?.[1] ?? "");
    const mundoA = ua.startsWith("Actor."), mundoB = ub.startsWith("Actor.");
    return mundoA !== mundoB && base(ua) !== "" && base(ua) === base(ub);
  }
  return !!a.id && a.id === b.id;
}
/** Serializa por chave neste cliente (fila, não recusa): a segunda
 * execução relê o estado já gravado pela primeira. */
const _filasPorChave = new Map();
export function serializarPorChave(chave, fn) {
  const anterior = _filasPorChave.get(chave) ?? Promise.resolve();
  const tarefa = anterior.then(fn);
  const guardada = tarefa.catch(() => {});
  _filasPorChave.set(chave, guardada);
  guardada.then(() => {
    if (_filasPorChave.get(chave) === guardada) _filasPorChave.delete(chave);
  });
  return tarefa;
}
