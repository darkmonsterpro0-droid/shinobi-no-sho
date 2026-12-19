/**
 * hud/fluxo-uso.mjs — fluxo único de uso (v2.68.0)
 * ---------------------------------------------------------------------------
 * Clique usa com o padrão sensato (nível comprado); diálogo só quando
 * há escolha real (nível usado entre mínimo e comprado). Shift+clique
 * abre as opções. `semDialogoUso` é compatibilidade (macro antiga
 * "rápida"): nunca abre diálogo.
 * Funções puras, testáveis fora do Foundry. A classificação consome
 * o descritor de module/automacao.mjs (identidade snsId, nunca
 * nome/texto) quando o item é catalogado.
 */
import { descritorPorSnsId } from "../automacao.mjs";

export function decidirDialogoUso({ minimo = 1, comprado = 1, abrirOpcoes = false, semDialogoUso = false, nivelInformado = undefined } = {}) {
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  if (abrirOpcoes) return { abrir: true, motivo: "opcoes" };
  // v3.6.0 — caixa "Nível usado" do HUD: a informação já foi dada
  // uma vez (número, ou vazio = máximo do poder); clicar usa direto.
  // Shift+clique continua sendo o caminho de opções acima.
  if (nivelInformado !== undefined) return { abrir: false, motivo: "nivel-hud" };
  const min = Number(minimo) || 1;
  const max = Math.max(min, Number(comprado) || min);
  return max > min
    ? { abrir: true, motivo: "escolha-nivel" }
    : { abrir: false, motivo: "sem-escolha" };
}

/** Uso sem escolha (jutsu básico/manual): direto; Shift abre opções. */
export function decidirDialogoSimples({ abrirOpcoes = false, semDialogoUso = false } = {}) {
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  return abrirOpcoes
    ? { abrir: true, motivo: "opcoes" }
    : { abrir: false, motivo: "sem-escolha" };
}

/** Valor lembrado de um <select>: só restaura se a opção ainda existe. */
export function valorSelectLembrado(valores = [], lembrado = null) {
  if (lembrado === null || lembrado === undefined) return null;
  const valor = String(lembrado);
  return (valores ?? []).map(String).includes(valor) ? valor : null;
}

/** Sanitiza os padrões lembrados por ator ({selects:{chave:valor}}). */
export function sanitizarPadroesHud(bruto) {
  const selects = {};
  const fonte = bruto?.selects;
  if (fonte && typeof fonte === "object") {
    for (const [chave, valor] of Object.entries(fonte)) {
      if (typeof chave === "string" && chave && valor !== null && valor !== undefined) {
        selects[chave] = String(valor);
      }
    }
  }
  // v3.6.0 — caixa "Nível usado" lembrada por ator: inteiro 1-10 ou
  // null (vazio = máximo do poder clicado, padrão rápido anterior).
  const nivelBruto = Number(bruto?.nivelUsadoPoder);
  const nivelUsadoPoder = Number.isFinite(nivelBruto) && nivelBruto >= 1
    ? Math.min(10, Math.floor(nivelBruto)) : null;
  return { selects, nivelUsadoPoder };
}

/**
 * v3.6.0 — Nível usado efetivo a partir da caixa do HUD.
 * informado: número digitado, ou null/vazio/inválido = máximo do
 * poder (comportamento rápido que o diálogo já tinha como padrão).
 * O resultado é preso a [mínimo do efeito, comprado] (teto 10, LB
 * p. 84–86/91–92); `ajustado` sinaliza clamp p/ tile/card mostrarem
 * o nível real sem popup. Nunca devolve nível fora do permitido,
 * então custo/dano derivados daqui já nascem válidos.
 */
export function resolverNivelUsadoHud({ informado = null, minimo = 1, comprado = 1 } = {}) {
  const min = Math.max(1, Math.min(10, Math.floor(Number(minimo) || 1)));
  const teto = Math.max(min, Math.min(10, Math.floor(Number(comprado) || min)));
  const bruto = Number(informado);
  const pedido = Number.isFinite(bruto) && bruto >= 1 ? Math.floor(bruto) : null;
  const nivel = pedido === null ? teto : Math.max(min, Math.min(teto, pedido));
  return { nivel, minimo: min, comprado: teto, pedido,
    ajustado: pedido !== null && nivel !== pedido };
}

/* ------------------------------------------------------------------
 * v3.3.0 (frente B do HUD) — classificação, orçamento, gate e trava
 * como funções puras. A classificação lê, nesta ordem: o DESCRITOR
 * de module/automacao.mjs (quando o botão/item tem identidade
 * snsId), DATASET ESTRUTURADO (data-hud-tipo/-divisao/-grupo nos
 * templates) e listas de ações conhecidas — nunca o texto exibido
 * p/ item catalogado. O HUD consome só o resultado
 * {tipo, aba, divisao, grupoEquipamento, grupoModo}.
 * ------------------------------------------------------------------ */

/** Orçamento do HUD compacto (auditoria v3.4.0 §2.1): na vista com
 * divisões o painel útil comporta 4 linhas de tile 36px + gap 6px
 * em 2 colunas = 8 visíveis sem rolar. Vista que estourar usa
 * separação já existente — nunca aba nova. */
export const ORCAMENTO_HUD = Object.freeze({
  visiveisSemRolar: 8,       // 2 col × 4 linhas (vista com divisões)
  alvoPorVista: 20,          // clicáveis por aba+divisão (≤2 telas)
  maxBotoesDomVista: 80      // botões montados na vista aberta
});

/** v3.8.0 — Fichário (escolha de Ricardo 2026-12-18, protótipo
 * prototipo-hud-fichario.html): cartas com abas escalonadas embaixo,
 * só a mais recente aberta acima; fechadas mostram só a aba.
 * Cartas = Personagem + separações reais que já existiam (abas por
 * custo de ação, LB p. 254–255, Equipamentos e Modos). Fonte única:
 * ABAS_HUD do HUD deriva daqui (sem "personagem", que não é aba de
 * ação). Ícone é glifo de texto da casa, nunca só cor. */
export const CARTAS_HUD = Object.freeze([
  { id: "personagem", nome: "Personagem", icone: "♥" },
  { id: "padrao", nome: "Padrão", icone: "⚔" },
  { id: "movimento", nome: "Movimento", icone: "➜" },
  { id: "parcial", nome: "Parcial", icone: "◑" },
  { id: "completa", nome: "Completa", icone: "✦" },
  { id: "equipamentos", nome: "Equipamentos", icone: "⬢" },
  { id: "modos", nome: "Modos", icone: "◐" }
]);

/** Subabas de cada carta (protótipo aprovado): Parcial/Completa só
 * "Ações" — a vista continua montando as mesmas partes de sempre,
 * nenhuma ação existente some. */
export const SUBABAS_CARTA_HUD = Object.freeze({
  personagem: Object.freeze([]),
  padrao: Object.freeze(["ataque", "manobras", "poder"]),
  movimento: Object.freeze(["ataque", "manobras", "poder"]),
  parcial: Object.freeze(["acoes"]),
  completa: Object.freeze(["acoes"]),
  equipamentos: Object.freeze(["armas", "utilitarios", "consumiveis"]),
  modos: Object.freeze(["manobra", "poder", "aptidao"])
});

/** v3.9.1 — Posição fixa do fichário igual ao protótipo aprovado:
 * embaixo, centrada na área útil (viewport sem sidebar,
 * janela.mjs), 880×438 (carta 300 + barra 78 + respiros); área
 * menor encolhe a janela e o CSS escala o fichário inteiro pela
 * largura (100cqw). Pura/testável; quem aplica é setPosition do
 * ApplicationV2 positioned — nunca CSS na raiz. */
export function posicaoFicharioHud(area = {}) {
  const width = Math.max(1, Math.min(880, Number(area.width) || 880));
  const height = Math.max(1, Math.min(438, (Number(area.height) || 438) - 76));
  const left = (Number(area.left) || 0)
    + Math.max(0, Math.round(((Number(area.width) || width) - width) / 2));
  // Reserva 76px p/ a hotbar do núcleo embaixo (não sobrepõe).
  const top = Math.max(Number(area.top) || 0,
    (Number(area.bottom) || height) - height - 76);
  return { left, top, width, height };
}

/** Cartas minimizadas lembradas por ator (flag hudApresentacao):
 * só ids de carta conhecidos, sem duplicar; resto é descartado. */
export function sanitizarCartasMinimizadasHud(bruto) {
  if (!Array.isArray(bruto)) return [];
  const validos = new Set(CARTAS_HUD.map((c) => c.id));
  return [...new Set(bruto.filter((id) => validos.has(id)))];
}

/** Clique na aba de uma carta (v3.8.0): aberta minimiza (nenhuma
 * aberta); minimizada restaura e abre; fechada abre fechando a
 * anterior sem minimizá-la. Várias minimizadas coexistem. Estado
 * legado aberta+minimizada restaura (não inverte). */
export function transicaoCartaHud(estado = {}, id) {
  const minimizadas = sanitizarCartasMinimizadasHud(estado?.minimizadas);
  const aberta = CARTAS_HUD.some((c) => c.id === estado?.aberta)
    ? estado.aberta : null;
  if (!CARTAS_HUD.some((c) => c.id === id)) return { aberta, minimizadas };
  if (aberta === id && !minimizadas.includes(id)) {
    return { aberta: null, minimizadas: [...minimizadas, id] };
  }
  return { aberta: id, minimizadas: minimizadas.filter((c) => c !== id) };
}

/** Troca de ator: a carta aberta da sessão só continua aberta se
 * não estiver minimizada para o novo ator; minimizada não reabre
 * sozinha e nenhuma aberta continua nenhuma. */
export function reconciliarCartaHud(estado = {}) {
  const minimizadas = sanitizarCartasMinimizadasHud(estado?.minimizadas);
  const aberta = CARTAS_HUD.some((c) => c.id === estado?.aberta)
    && !minimizadas.includes(estado.aberta) ? estado.aberta : null;
  return { aberta, minimizadas };
}

/** Quem pode executar ação do HUD neste cliente: dono ou mestre.
 * Observador vê (descoberta/motivo), mas não executa. */
export function podeControlarHud(actor, user) {
  if (!actor || !user) return false;
  return !!user.isGM || !!actor.isOwner;
}

/** Defesas/reação: vivem no card de chat, nunca na lista comum. */
export const ACOES_DEFESA_HUD = new Set([
  "defenderEsquiva", "defenderBloqueio", "defenderAntecipar",
  "defenderEsquivaRisco", "defenderComTecnica", "usarKawarimi",
  "evadir", "bloqueioGunFu", "rashoumonDefesa", "apararLamina"
]);
/** Modos (toggle): só na aba Modos, 2º clique desliga. */
export const ACOES_MODO_HUD = new Set([
  "modo", "lutarDefensiva", "defesaTotal", "modoInvestida",
  "cancelarInvestida", "mirarApurada", "abrirJinchuuriki", "ataquePesado"
]);
/** Fora do HUD por decisão vigente (handler legado pode existir
 * p/ macro/console; botão não volta sem pedido explícito). */
export const ACOES_FORA_HUD = new Set([
  "ataqueOportuno", "golpeMisericordia", "preparar", "recuar",
  "sacarArma", "atrasarIniciativa", "prestarAjuda",
  // Ricardo, 2026-12-17: condição manual só pelo token; Agarrar,
  // manter, escapar, acerto no agarrador e Imobilizar ficam com a mesa.
  "toggleCondicao", "escaparAgarrar", "manterAgarrar",
  "acertoAgarrador", "imobilizar"
]);
/** Controles/informação da info fixa: não são ação de turno. */
export const ACOES_CONTROLE_HUD = new Set([
  "ajustarSangrando", "sofrerSangramento",
  "rollAtributo", "rollPericia", "rollHabilidade", "rollSocial",
  "ajustarRecurso", "descansar", "subAbaModos", "subAbaEquipamentos"
]);
const ACOES_ATAQUE_HUD = new Set([
  "atacarArma", "atacarCC", "atacarCD", "atacarMarionete",
  "dispararArmaFogo", "corteRapido", "corteChakra", "iaigiri",
  "hadan", "yojinbo", "laminaChakra"
]);
const ACOES_PODER_HUD = new Set([
  "usarJutsu", "usarEfeitoClaHijutsu", "usarEfeitoPk",
  "usarEfeitoTamanho", "validarCombo", "bonusSenjutsu",
  "nevoaRegiao", "recolherAsas"
]);
const CUSTOS_ABA_HUD = ["padrao", "movimento", "parcial", "completa", "livre", "reacao"];

/** Descritor de automacao.mjs p/ um snsId (null sem identidade). */
export function descritorHud(snsId) {
  return snsId ? descritorPorSnsId(String(snsId).trim()) : null;
}

/** Custos estruturados do descritor: [categoriaAcao], [] quando o
 * descritor existe sem categoria (modo/passiva) e null quando não
 * há descritor — só então o chamador cai p/ o texto exibido. */
export function custosDescritorHud(snsId) {
  const descritor = descritorHud(snsId);
  if (!descritor) return null;
  return descritor.categoriaAcao ? [descritor.categoriaAcao] : [];
}

const TIPO_DESCRITOR_HUD = { modo: "modo", passiva: "passiva", defesa: "defesa",
  reacao: "defesa", controle: "controle", acao: "acao" };

/**
 * Classifica um item exibível do HUD.
 * Entrada: {acao, dataset, secao, custos[], snsId?, descritor?} —
 * descritor (automacao.mjs) vence dataset/listas quando o item tem
 * identidade; dataset estruturado (hudTipo/hudDivisao/hudGrupo)
 * preenche o resto. `dataset.hudAba` NÃO é entrada: era saída do filtro virando
 * entrada (P2-4 da revisão v3.3.0); a saída
 * agora é `data-hud-aba-atual`, que ninguém lê p/ classificar.
 * Saída: {tipo: acao|modo|passiva|defesa|controle|fora,
 *         aba: padrao|movimento|parcial|completa|equipamentos|modos|null,
 *         divisao: ataque|manobras|poder|null,
 *         grupoEquipamento: armas|utilitarios|consumiveis|null,
 *         grupoModo: manobra|poder|aptidao|null}
 * Custo só livre/reação/concentração (sem ser defesa) cai na Padrão
 * p/ não orfanar o botão (sem aba Livre/Reação, decisão vigente).
 */
export function classificarItemHud({ acao = "", dataset = {}, secao = "", custos = [],
  snsId = null, descritor = null } = {}) {
  const d = dataset ?? {};
  const desc = descritor ?? descritorHud(snsId ?? d.snsId);
  const grupoEquipamento = ["armas", "utilitarios", "consumiveis"].includes(d.hudGrupo)
    ? d.hudGrupo : null;
  let grupoModo = ["manobra", "poder", "aptidao"].includes(d.hudGrupo) ? d.hudGrupo : null;
  let tipo = null;
  if (ACOES_FORA_HUD.has(acao)
    || (acao === "manobraEspecial" && d.manobra === "agarrar")) tipo = "fora";
  else if (desc?.foraDoHud) tipo = "fora";
  else if (desc) tipo = TIPO_DESCRITOR_HUD[desc.tipoSuperficie] ?? "acao";
  else if (d.hudTipo) tipo = d.hudTipo;
  else if (ACOES_DEFESA_HUD.has(acao)) tipo = "defesa";
  else if (ACOES_MODO_HUD.has(acao) || secao === "hud-modos") tipo = "modo";
  else if (ACOES_FORA_HUD.has(acao)) tipo = "fora";
  else if (ACOES_CONTROLE_HUD.has(acao)) tipo = "controle";
  else tipo = "acao";
  if (tipo === "modo" && ["manobra", "poder", "aptidao"].includes(desc?.subgrupoHud)) {
    grupoModo = desc.subgrupoHud;
  }
  let divisao = null;
  if (desc?.subgrupoHud === "poder" || ["hijutsu", "cla"].includes(desc?.subgrupoHud)) divisao = "poder";
  else if (["manobras", "manobra", "aptidao"].includes(desc?.subgrupoHud)) divisao = "manobras";
  else if (d.hudDivisao) divisao = d.hudDivisao;
  else if (ACOES_ATAQUE_HUD.has(acao) || secao === "hud-ataques") divisao = "ataque";
  else if (ACOES_PODER_HUD.has(acao) || d.efeitoId || d.poderId
    || (secao === "hud-jutsus" && !["impedirSelos", "seguirPasso"].includes(acao))) divisao = "poder";
  else divisao = "manobras";
  let aba = null;
  if (secao === "hud-equipamentos" || acao === "equiparArmaHud"
    || acao === "abrirItemHud" || grupoEquipamento) aba = "equipamentos";
  else if (["defesa", "passiva", "fora", "controle"].includes(tipo)) aba = null;
  else if (tipo === "modo") aba = "modos";
  else if (desc && ["padrao", "movimento", "parcial", "completa"].includes(desc.grupoHud)) {
    aba = desc.grupoHud;
  } else if (acao === "nevoaRegiao" || acao === "refazerIniciativa") aba = "padrao";
  else {
    const custo = desc?.categoriaAcao
      ?? (CUSTOS_ABA_HUD.includes(d.acao) ? d.acao
        : (custos ?? []).find((c) => CUSTOS_ABA_HUD.includes(c)));
    aba = !custo || ["livre", "reacao", "concentracao"].includes(custo) ? "padrao" : custo;
  }
  return { tipo, aba, divisao, grupoEquipamento, grupoModo };
}

/** Partes montadas por vista aberta (carta+divisão). A parte
 * "acoes" (defesas) nunca monta: defesa vive no card de chat.
 * Personagem monta recursos (+ rolagens do atributo aberto);
 * Parcial/Completa ("Ações") montam as mesmas partes de sempre. */
export function partesParaVistaHud(aba, { atributo = null, ehMestre = false, divisao = "ataque" } = {}) {
  const base = ["recursos"];
  if (atributo) return [...base, "rolagens"];
  if (!aba || aba === "personagem") return base;
  if (aba === "modos") return [...base, "modos"];
  if (aba === "equipamentos") return [...base, "equipamentos"];
  if (aba === "padrao" || aba === "movimento") {
    if (divisao === "ataque") return [...base, "ataques", "armasFogo", "samurai", "kugutsu"];
    if (divisao === "poder") {
      return [...base, "poderes", "bijuu", "jinchuuriki", ...(ehMestre ? ["nevoa"] : [])];
    }
    return [...base, "manobras", "aptidoes", "ferramentas", "kuchiyose",
      "kugutsu", "bijuu", "jinchuuriki", "samurai", "poderes"];
  }
  // Parcial/Completa: vista esparsa por custo; sem ataques/defesas.
  return [...base, "manobras", "poderes", "aptidoes", "ferramentas",
    "kuchiyose", "kugutsu", "bijuu", "jinchuuriki", "samurai", "armasFogo"];
}

/** Classe da <section> de cada parte (templates/hud/*.hbs). */
const SECAO_PARA_PARTE_HUD = {
  "hud-recursos": "recursos", "hud-acoes": "acoes", "hud-ataques": "ataques",
  "hud-equipamentos": "equipamentos", "hud-modos": "modos",
  "hud-rolagens": "rolagens",
  "hud-jutsus": "poderes", "hud-aptidoes": "aptidoes",
  "hud-manobras": "manobras", "hud-armas-fogo": "armasFogo",
  "hud-ferramentas": "ferramentas", "hud-kuchiyose": "kuchiyose",
  "hud-kugutsu": "kugutsu", "hud-bijuu": "bijuu",
  "hud-jinchuuriki": "jinchuuriki", "hud-samurai": "samurai",
  "hud-nevoa": "nevoa"
};
export function parteHudDaSecao(classeSecao = "") {
  for (const classe of String(classeSecao ?? "").split(/\s+/)) {
    if (SECAO_PARA_PARTE_HUD[classe]) return SECAO_PARA_PARTE_HUD[classe];
  }
  return null;
}

/**
 * Seção montada está obsoleta (não pode exibir botão): é de outro
 * ator (troca de ator sem re-render da parte). Sem marca de ator
 * (parte ainda não carimbada) ou sem parte conhecida, não é
 * obsoleta por este critério — o filtro comum decide.
 */
export function secaoObsoletaHud({ parte = null, atorSecao = null, atorAtual = null } = {}) {
  if (!parte) return false;
  return !!(atorSecao && atorAtual && atorSecao !== atorAtual);
}

/** Identidade estável da trava: ação + dataset sem voláteis. */
export function chaveTravaAcaoHud(acao = "", dataset = {}) {
  const partes = Object.entries(dataset ?? {})
    .filter(([k, v]) => v !== undefined && v !== null && k !== "action"
      && !k.startsWith("sns") && !k.startsWith("saldo") && !k.startsWith("hud"))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`);
  return [acao, ...partes].join("|");
}

/** Trava de duplo clique por ação: 2º clique na mesma ação dentro
 * da janela é barrado; outra ação e clique tardio (toggle
 * intencional) passam. `agora` injetável p/ teste. */
export function criarTravaDuploCliqueHud({ janelaMs = 450 } = {}) {
  const ultimos = new Map();
  return {
    tentar(chave, agora = Date.now()) {
      if (!chave) return true;
      const ultimo = ultimos.get(chave);
      if (ultimo !== undefined && agora - ultimo < janelaMs) return false;
      ultimos.set(chave, agora);
      if (ultimos.size > 64) {
        for (const [k, t] of ultimos) if (agora - t >= janelaMs) ultimos.delete(k);
      }
      return true;
    },
    liberar(chave) { ultimos.delete(chave); }
  };
}

/** Poderes agrupados por origem (poder dono/clã/hijutsu), na ordem
 * de primeira aparição. Origem nasce recolhida; origem única nasce
 * aberta p/ não cobrar clique extra de quem só tem um poder. */
export function agruparPoderesPorOrigemHud(poderes = []) {
  const grupos = [];
  const porOrigem = new Map();
  for (const poder of poderes ?? []) {
    const origem = poder?.origemHud || poder?.origem || "Técnicas";
    if (!porOrigem.has(origem)) {
      const grupo = { origem, poderes: [], aberta: false };
      porOrigem.set(origem, grupo);
      grupos.push(grupo);
    }
    porOrigem.get(origem).poderes.push(poder);
  }
  if (grupos.length === 1) grupos[0].aberta = true;
  return grupos;
}
