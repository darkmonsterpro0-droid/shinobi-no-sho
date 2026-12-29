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

// Onda 169: número só decimal (mesma regra do registro/config) —
// hex/científico/array/boolean/Symbol não cunha nível/posição nem
// lança; string decimal da caixa do HUD ("5") continua valendo.
// Onda 231 — fronteira segura: getter que lança (flag/documento
// hostil de outro cliente/módulo) cai no padrão, não derruba a conta.
const tentarHud = (fn, padrao) => { try { return fn(); } catch { return padrao; } };
const numeroOu = (v, padrao = NaN) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : padrao;
  if (typeof v !== "string" || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(v.trim()))
    return padrao;
  return Number(v.trim());
};

function decidirDialogoUsoInterno(opcoes) {
  const { minimo = 1, comprado = 1, abrirOpcoes = false, semDialogoUso = false, nivelInformado = undefined } = opcoes ?? {};
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  if (abrirOpcoes) return { abrir: true, motivo: "opcoes" };
  // v3.6.0 — caixa "Nível usado" do HUD: a informação já foi dada
  // uma vez (número, ou vazio = máximo do poder); clicar usa direto.
  // Shift+clique continua sendo o caminho de opções acima.
  if (nivelInformado !== undefined) return { abrir: false, motivo: "nivel-hud" };
  // Onda 86: mesma faixa 1–10 do resolverNivelUsadoHud (mínimo
  // negativo/Infinity abria diálogo sem escolha real).
  const faixa = (v, padrao) => Number.isFinite(numeroOu(v))
    ? Math.max(1, Math.min(10, Math.floor(numeroOu(v)))) : padrao;
  const min = faixa(minimo, 1);
  const max = Math.max(min, faixa(comprado, min));
  return max > min
    ? { abrir: true, motivo: "escolha-nivel" }
    : { abrir: false, motivo: "sem-escolha" };
}

/** Uso sem escolha (jutsu básico/manual): direto; Shift abre opções. */
function decidirDialogoSimplesInterno(opcoes) {
  const { abrirOpcoes = false, semDialogoUso = false } = opcoes ?? {};
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  return abrirOpcoes
    ? { abrir: true, motivo: "opcoes" }
    : { abrir: false, motivo: "sem-escolha" };
}

/** Valor lembrado de um <select>: só restaura se a opção ainda existe. */
function valorSelectLembradoInterno(valores = [], lembrado = null) {
  if (!["string", "number", "boolean"].includes(typeof lembrado)) return null;
  const valor = String(lembrado);
  return (Array.isArray(valores) ? valores : []).map(String).includes(valor) ? valor : null;
}

/** Sanitiza os padrões lembrados por ator ({selects:{chave:valor}}). */
function sanitizarPadroesHudInterno(bruto) {
  const selects = {};
  const fonte = bruto?.selects;
  if (fonte && typeof fonte === "object") {
    // Onda 86: flag forjada não incha a flag do ator nem sombreia
    // protótipo (chave/valor/contagem limitados).
    for (const [chave, valor] of Object.entries(fonte).slice(0, 64)) {
      // Onda 90 — só escalar: objeto/array forjado virava
      // "[object Object]"/"a,b" e nunca casava com opção real.
      if (chave && chave.length <= 128
        && ["string", "number", "boolean"].includes(typeof valor)
        && !["__proto__", "constructor", "prototype"].includes(chave)) {
        selects[chave] = String(valor).slice(0, 256);
      }
    }
  }
  // v3.6.0 — caixa "Nível usado" lembrada por ator: inteiro 1-10 ou
  // null (vazio = máximo do poder clicado, padrão rápido anterior).
  // Onda 113: boolean não é nível lembrado (true virava 1).
  const nivelBruto = numeroOu(bruto?.nivelUsadoPoder);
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
function resolverNivelUsadoHudInterno(opcoes) {
  const { informado = null, minimo = 1, comprado = 1 } = opcoes ?? {};
  const min = Math.max(1, Math.min(10, Math.floor(numeroOu(minimo) || 1)));
  const teto = Math.max(min, Math.min(10, Math.floor(numeroOu(comprado) || min)));
  // Onda 95/169: boolean/hex/array não é nível digitado.
  const bruto = numeroOu(informado);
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
  { id: "modos", nome: "Modos", icone: "◐" },
  // v3.77.339 (Ricardo): carta só Sensores, condicional (ver temCartaSensoresHud).
  { id: "sensores", nome: "Sensores", icone: "◎" }
]);

/** Subabas de cada carta: Parcial dividida em Ações|Aptidões|Poder
 * (Ricardo 2026-12-21); Completa só "Ações". Nenhuma ação some:
 * cada vista filtra as mesmas partes montadas. */
export const SUBABAS_CARTA_HUD = Object.freeze({
  personagem: Object.freeze([]),
  padrao: Object.freeze(["ataque", "manobras", "poder"]),
  movimento: Object.freeze(["ataque", "manobras", "poder"]),
  parcial: Object.freeze(["acoes", "aptidoes", "poder"]),
  completa: Object.freeze(["acoes", "aptidoes", "poder"]),
  equipamentos: Object.freeze(["armas", "utilitarios", "consumiveis"]),
  modos: Object.freeze(["manobra", "poder", "aptidao"]),
  sensores: Object.freeze([])
});

/** Carta Sensores só aparece se a ficha tem sensor (restrito ou
 * não, sentidosDoAtor tem) ou a técnica sensor do Gorudogumo
 * (Kumo Soukei, H2 p. 37). Pura/testável. */
function temCartaSensoresHudInterno({ sentidos = [], temKumoSoukei = false } = {}) {
  return temKumoSoukei === true
    || (Array.isArray(sentidos) && sentidos.some((s) => s?.tem === true));
}

/** v3.9.1 — Posição fixa do fichário igual ao protótipo aprovado:
 * embaixo, centrada na área útil (viewport sem sidebar,
 * janela.mjs), 880×438 (carta 300 + barra 78 + respiros); área
 * menor encolhe a janela e o CSS escala o fichário inteiro pela
 * largura (100cqw). Pura/testável; quem aplica é setPosition do
 * ApplicationV2 positioned — nunca CSS na raiz. */
function posicaoFicharioHudInterno(area = {}) {
  const a = area && typeof area === "object" ? area : {};
  const width = Math.max(1, Math.min(880, numeroOu(a.width) || 880));
  const height = Math.max(1, Math.min(438, (numeroOu(a.height) || 438) - 76));
  const left = (numeroOu(a.left) || 0)
    + Math.max(0, Math.round(((numeroOu(a.width) || width) - width) / 2));
  // Reserva 76px p/ a hotbar do núcleo embaixo (não sobrepõe).
  const top = Math.max(numeroOu(a.top) || 0,
    (numeroOu(a.bottom) || height) - height - 76);
  return { left, top, width, height };
}

/** Cartas minimizadas lembradas por ator (flag hudApresentacao):
 * só ids de carta conhecidos, sem duplicar; resto é descartado. */
function sanitizarCartasMinimizadasHudInterno(bruto) {
  if (!Array.isArray(bruto)) return [];
  const validos = new Set(CARTAS_HUD.map((c) => c.id));
  return [...new Set(bruto.filter((id) => validos.has(id)))];
}

/** Clique na aba de uma carta (v3.8.0): aberta minimiza (nenhuma
 * aberta); minimizada restaura e abre; fechada abre fechando a
 * anterior sem minimizá-la. Várias minimizadas coexistem. Estado
 * legado aberta+minimizada restaura (não inverte). */
function transicaoCartaHudInterno(estado = {}, id) {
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
function reconciliarCartaHudInterno(estado = {}) {
  const minimizadas = sanitizarCartasMinimizadasHud(estado?.minimizadas);
  const aberta = CARTAS_HUD.some((c) => c.id === estado?.aberta)
    && !minimizadas.includes(estado.aberta) ? estado.aberta : null;
  return { aberta, minimizadas };
}

/** Quem pode executar ação do HUD neste cliente: dono ou mestre.
 * Observador vê (descoberta/motivo), mas não executa. */
function podeControlarHudInterno(actor, user) {
  if (!actor || !user) return false;
  return user.isGM === true || actor.isOwner === true; // onda 169: "false" não controla
}

/** Defesas/reação: vivem no card de chat, nunca na lista comum. */
export const ACOES_DEFESA_HUD = new Set([
  "defenderEsquiva", "defenderBloqueio", "defenderAntecipar",
  "defenderEsquivaRisco", "defenderComTecnica", "usarKawarimi",
  "evadir", "bloqueioGunFu", "rashoumonDefesa", "apararLamina"
]);
/** Defesas de aptidão sem caminho no card de chat: vivem na carta
 * Parcial (reação), senão seriam botões mortos no fichário. */
export const DEFESAS_CARTA_PARCIAL_HUD = new Set([
  "bloqueioGunFu", "rashoumonDefesa", "apararLamina"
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
  "nevoaRegiao", "rodadaSurpresa", "recolherAsas"
]);
const CUSTOS_ABA_HUD = ["padrao", "movimento", "parcial", "completa", "livre", "reacao"];

/** Descritor de automacao.mjs p/ um snsId (null sem identidade). */
function descritorHudInterno(snsId) {
  return typeof snsId === "string" && snsId.trim()
    ? descritorPorSnsId(snsId.trim()) : null;
}

/** Custos estruturados do descritor: [categoriaAcao], [] quando o
 * descritor existe sem categoria (modo/passiva) e null quando não
 * há descritor — só então o chamador cai p/ o texto exibido. */
function custosDescritorHudInterno(snsId) {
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
function classificarItemHudInterno(entrada) {
  const { acao = "", dataset = {}, secao = "", custos = [],
    snsId = null, descritor = null } = entrada ?? {};
  const d = dataset ?? {};
  const desc = descritor ?? descritorHud(snsId ?? d.snsId);
  const grupoEquipamento = ["armas", "utilitarios", "consumiveis"].includes(d.hudGrupo)
    ? d.hudGrupo : null;
  let grupoModo = ["manobra", "poder", "aptidao"].includes(d.hudGrupo) ? d.hudGrupo : null;
  let tipo = null;
  if (ACOES_FORA_HUD.has(acao)) tipo = "fora";
  else if (desc?.foraDoHud) tipo = "fora";
  else if (desc) tipo = Object.hasOwn(TIPO_DESCRITOR_HUD, desc.tipoSuperficie)
    ? TIPO_DESCRITOR_HUD[desc.tipoSuperficie] : "acao"; // onda 133
  // Onda 86: dataset é texto do DOM — só tipo/divisão conhecidos.
  else if (["acao", "modo", "passiva", "defesa", "controle", "fora"].includes(d.hudTipo)) tipo = d.hudTipo;
  else if (ACOES_DEFESA_HUD.has(acao)) tipo = "defesa";
  else if (ACOES_MODO_HUD.has(acao) || secao === "hud-modos") tipo = "modo";
  else if (ACOES_FORA_HUD.has(acao)) tipo = "fora";
  else if (ACOES_CONTROLE_HUD.has(acao)) tipo = "controle";
  else tipo = "acao";
  if (tipo === "modo" && ["manobra", "poder", "aptidao"].includes(desc?.subgrupoHud)) {
    grupoModo = desc.subgrupoHud;
  }
  // R34 — uso direto declarado (usarAptidaoCombate): o
  // descritor marca reacao/fora (defesa vive no card), mas
  // estes botoes sao a declaracao do jogador no HUD — sem
  // isto a vista compacta escondia De Pe/Rolamento/
  // Trespassar/Oportunista e o concedido da Tsubaki em toda
  // carta. Whitelist de ids; dataset forjado nao cria uso.
  const usoDireto = acao === "usarAptidaoCombate"
    && d.usoDireto === "1"
    && ["dePe", "rolamento", "retiradaRapida", "trespassar",
      "oportunistaNv2"].includes(d.aptidao);
  if (usoDireto) tipo = "acao";
  let divisao = null;
  if (desc?.subgrupoHud === "poder" || ["hijutsu", "cla"].includes(desc?.subgrupoHud)) divisao = "poder";
  else if (["manobras", "manobra", "aptidao"].includes(desc?.subgrupoHud)) divisao = "manobras";
  else if (["ataque", "manobras", "poder"].includes(d.hudDivisao)) divisao = d.hudDivisao;
  else if (ACOES_ATAQUE_HUD.has(acao) || secao === "hud-ataques") divisao = "ataque";
  else if (ACOES_PODER_HUD.has(acao) || d.efeitoId || d.poderId
    || (secao === "hud-jutsus" && !["impedirSelos", "seguirPasso"].includes(acao))) divisao = "poder";
  else divisao = "manobras";
  let aba = null;
  // Carta Sensores: botão da seção de sentidos é dela (Hakken/
  // Kagura/Mentes são botão; sem isto o filtro da vista escondia
  // o botão e a carta abria em branco — teste ao vivo v367).
  if (secao === "hud-sentidos") aba = "sensores";
  else if (secao === "hud-equipamentos" || acao === "equiparArmaHud"
    || acao === "abrirItemHud" || grupoEquipamento) aba = "equipamentos";
  else if (DEFESAS_CARTA_PARCIAL_HUD.has(acao)) aba = "parcial";
  // R34 — Retirada (parcial+movimento) mora na Movimento e
  // passa na Parcial pelo custo; reacao declarada cai na
  // Padrao p/ nao orfanar (mesma regra do custo livre/reacao).
  else if (usoDireto)
    aba = d.aptidao === "retiradaRapida" ? "movimento" : "padrao";
  else if (["defesa", "passiva", "fora", "controle"].includes(tipo)) aba = null;
  else if (tipo === "modo") aba = "modos";
  else if (desc && ["padrao", "movimento", "parcial", "completa"].includes(desc.grupoHud)) {
    aba = desc.grupoHud;
  } else if (acao === "nevoaRegiao" || acao === "rodadaSurpresa" || acao === "refazerIniciativa") aba = "padrao";
  else {
    // Onda 169: categoria do descritor só da whitelist — forjada
    // ("constructor") virava aba inexistente.
    const custo = ([...CUSTOS_ABA_HUD, "concentracao"]
        .includes(desc?.categoriaAcao) ? desc.categoriaAcao : null)
      ?? (CUSTOS_ABA_HUD.includes(d.acao) ? d.acao
        : (Array.isArray(custos) ? custos : [])
          .find((c) => CUSTOS_ABA_HUD.includes(c)));
    aba = !custo || ["livre", "reacao", "concentracao"].includes(custo) ? "padrao" : custo;
  }
  return { tipo, aba, divisao, grupoEquipamento, grupoModo };
}

/** Partes montadas por vista aberta (carta+divisão). A parte
 * "acoes" (defesas) nunca monta: defesa vive no card de chat e
 * render() filtra qualquer pedido fora da vista (onda 73: os
 * renders que pediam "acoes" eram mortos e saíram; part/template
 * ficam p/ onda própria). Personagem monta recursos (+ rolagens
 * do atributo aberto); Parcial/Completa ("Ações") montam as
 * mesmas partes de sempre. */
function partesParaVistaHudInterno(aba, { atributo = null, ehMestre = false, divisao = "ataque" } = {}) {
  const base = ["recursos"];
  if (atributo) return [...base, "rolagens"];
  if (!aba || aba === "personagem") return base;
  if (aba === "modos") return [...base, "modos"];
  if (aba === "equipamentos") return [...base, "equipamentos"];
  if (aba === "sensores") return [...base, "aptidoes"]; // seção sentidos + Kumo Soukei
  if (aba === "padrao" || aba === "movimento") {
    if (divisao === "ataque") return [...base, "ataques", "armasFogo", "samurai", "kugutsu"];
    if (divisao === "poder") {
      return [...base, "poderes", "aptidoes", "bijuu", "jinchuuriki", ...(ehMestre ? ["nevoa"] : [])];
    }
    return [...base, "manobras", "aptidoes", "ferramentas", "kuchiyose",
      "kugutsu", "bijuu", "jinchuuriki", "samurai", "poderes"];
  }
  // Parcial/Completa: vista esparsa por custo; sem ataques/defesas.
  return [...base, "manobras", "poderes", "aptidoes", "ferramentas",
    "kuchiyose", "kugutsu", "bijuu", "jinchuuriki", "samurai", "armasFogo"];
}

/** Todas as partes que uma vista pode montar (sem "acoes", que
 * nunca monta). Fallback de render: render() filtra pela vista,
 * então pedir tudo custa só a vista aberta. */
export const PARTES_RENDER_HUD = Object.freeze([
  "recursos", "ataques", "equipamentos", "modos", "rolagens",
  "poderes", "aptidoes", "manobras", "armasFogo", "ferramentas",
  "kuchiyose", "kugutsu", "bijuu", "jinchuuriki", "samurai", "nevoa"
]);

/** Caminhos-folha de um `changes` do Foundry (objeto aninhado;
 * array é folha; "-=chave" é deleção da mesma chave; _id ignora). */
function caminhosMudanca(changes) {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return null;
  const caminhos = [];
  // Onda 133: changes circular/profundo (flag forjada de outro
  // cliente) estourava a pilha no hook de todo cliente — teto de
  // profundidade/contagem; estourou = caminho desconhecido (tudo).
  let orcamento = 512;
  const andar = (obj, prefixo, profundidade = 0) => {
    if (profundidade > 12 || orcamento-- <= 0) {
      caminhos.push("__profundo__"); return;
    }
    for (const [chaveBruta, valor] of Object.entries(obj)) {
      const chave = chaveBruta.startsWith("-=") ? chaveBruta.slice(2) : chaveBruta;
      if (!prefixo && chave === "_id") continue;
      const caminho = prefixo ? `${prefixo}.${chave}` : chave;
      if (valor && typeof valor === "object" && !Array.isArray(valor)
        && Object.keys(valor).length) andar(valor, caminho, profundidade + 1);
      else caminhos.push(caminho);
    }
  };
  andar(changes, "");
  return caminhos;
}

/** Une as parts das regras que casam; caminho sem regra = null
 * (quem chama cai p/ tudo — estreitar só o que é conhecido). */
function partsDasRegras(caminhos, regras) {
  const parts = new Set();
  for (const caminho of caminhos) {
    const regra = regras.find(([prefixo]) =>
      caminho === prefixo || caminho.startsWith(`${prefixo}.`));
    if (!regra) return null;
    for (const parte of regra[1]) parts.add(parte);
  }
  return [...parts];
}

// Onda 73 — updateActor: só as parts que mostram o que mudou.
// Recurso aparece como saldo/custo em poderes/kuchiyose/bijuu/
// jinchuuriki e Senjutsu em modos; o resto da vista não lê saldo.
// Atributo/NC/tamanho/criação mudam derivados de tudo: sem regra,
// cai p/ tudo. Ryos não aparece em part; hudPadroes (selects
// lembrados + nível usado) aparece em poderes/modos/kuchiyose/
// manobras (select data-anular-jutsu, onda 216).
const REGRAS_MUDANCA_ATOR = [
  ["name", ["recursos"]], ["img", ["recursos"]],
  ["system.recursos", ["recursos", "poderes", "kuchiyose", "bijuu", "jinchuuriki", "modos", "samurai"]],
  ["system.recursosEspeciais", ["recursos", "poderes", "kuchiyose", "bijuu", "jinchuuriki", "modos", "samurai"]],
  ["system.ryos", []], ["system.ryosGuardados", []],
  // Onda 169: EXP não aparece em nenhuma part do HUD (grep
  // combat-hud/templates) — sozinho, em qualquer forma de update
  // (plana/aninhada/intermediária/deleção), não re-renderiza nada.
  ["system.criacao.exp", []],
  ["system.postura", ["manobras", "modos", "rolagens"]],
  ["system.identidade.vila", ["recursos"]],
  ["system.identidade.patente", ["recursos"]],
  ["system.identidade.cla", ["recursos", "poderes", "aptidoes", "modos", "rolagens", "ataques", "manobras"]],
  ["system.identidade.claId", ["recursos", "poderes", "aptidoes", "modos", "rolagens", "ataques", "manobras"]],
  ["flags.shinobi-no-sho.hudPadroes", ["poderes", "modos", "kuchiyose", "manobras"]],
  ["flags.shinobi-no-sho.legadoMigracao", []],
  ["flags.shinobi-no-sho.hudApresentacao", ["recursos"]],
  ["flags.shinobi-no-sho.hudEstadoCombate",
    ["recursos", "armasFogo", "ferramentas", "manobras", "ataques", "modos",
     "poderes", "kuchiyose", "kugutsu", "bijuu", "jinchuuriki", "samurai"]],
  ["flags.shinobi-no-sho.modos",
    ["recursos", "modos", "ataques", "manobras", "poderes", "aptidoes", "rolagens"]],
  ["flags.shinobi-no-sho.sentidos", ["aptidoes", "recursos", "ataques", "rolagens"]]
];
function partesHudParaMudancaAtorInterno(changes) {
  const caminhos = caminhosMudanca(changes);
  if (!caminhos?.length) return [...PARTES_RENDER_HUD];
  return partsDasRegras(caminhos, REGRAS_MUDANCA_ATOR) ?? [...PARTES_RENDER_HUD];
}

// Onda 73 — updateItem: folha conhecida estreita; o resto cai p/
// as parts do tipo (talento muda derivados de tudo = tudo).
// Criado/apagado (changes null/vazio) = tudo.
const PARTS_POR_TIPO_ITEM = {
  jutsu: ["recursos", "poderes", "manobras", "kuchiyose", "bijuu",
    "jinchuuriki", "samurai", "modos", "aptidoes"],
  hijutsu: ["recursos", "poderes", "manobras", "kuchiyose", "bijuu",
    "jinchuuriki", "samurai", "modos", "aptidoes", "kugutsu"],
  equipamento: ["recursos", "equipamentos", "ataques", "armasFogo",
    "ferramentas", "manobras", "rolagens", "aptidoes", "poderes", "modos"]
};
const REGRAS_MUDANCA_ITEM = [
  ["system.quantidade", ["equipamentos", "ferramentas", "armasFogo", "ataques"]],
  ["system.carregada", ["armasFogo", "equipamentos", "ataques"]],
  ["system.danificada", ["armasFogo", "equipamentos", "ataques"]],
  ["system.equipada", ["ataques", "equipamentos", "manobras", "recursos", "armasFogo", "ferramentas", "rolagens"]],
  ["system.nivelUsado", ["poderes", "manobras"]]
];
function partesHudParaMudancaItemInterno(tipoItem, changes) {
  const caminhos = caminhosMudanca(changes);
  if (!caminhos?.length) return [...PARTES_RENDER_HUD];
  const doTipo = Object.hasOwn(PARTS_POR_TIPO_ITEM, tipoItem)
    ? PARTS_POR_TIPO_ITEM[tipoItem] : null; // onda 133
  if (!doTipo) return [...PARTES_RENDER_HUD];
  const estreitas = partsDasRegras(caminhos, REGRAS_MUDANCA_ITEM);
  return estreitas ?? [...doTipo];
}

/** Classe da <section> de cada parte (templates/hud/*.hbs). */
const SECAO_PARA_PARTE_HUD = {
  "hud-recursos": "recursos", "hud-ataques": "ataques",
  "hud-equipamentos": "equipamentos", "hud-modos": "modos",
  "hud-rolagens": "rolagens",
  "hud-jutsus": "poderes", "hud-aptidoes": "aptidoes",
  // Sensores/meta moram no template da parte aptidoes: sem entrada
  // aqui a seção nunca era carimbada com o ator e o estado
  // ligado/desligado do ator anterior vazava na troca de token.
  "hud-sentidos": "aptidoes", "hud-meta-secao": "aptidoes",
  "hud-manobras": "manobras", "hud-armas-fogo": "armasFogo",
  "hud-ferramentas": "ferramentas", "hud-kuchiyose": "kuchiyose",
  "hud-kugutsu": "kugutsu", "hud-bijuu": "bijuu",
  "hud-jinchuuriki": "jinchuuriki", "hud-samurai": "samurai",
  "hud-nevoa": "nevoa",
  "hud-mestre-surpresa": "nevoa"
};
function parteHudDaSecaoInterno(classeSecao = "") {
  for (const classe of String(classeSecao ?? "").split(/\s+/)) {
    if (Object.hasOwn(SECAO_PARA_PARTE_HUD, classe))
      return SECAO_PARA_PARTE_HUD[classe]; // onda 133
  }
  return null;
}

/**
 * Seção montada está obsoleta (não pode exibir botão): é de outro
 * ator (troca de ator sem re-render da parte). Sem marca de ator
 * (parte ainda não carimbada) ou sem parte conhecida, não é
 * obsoleta por este critério — o filtro comum decide.
 */
function secaoObsoletaHudInterno({ parte = null, atorSecao = null, atorAtual = null } = {}) {
  if (!parte) return false;
  return !!(atorSecao && atorAtual && atorSecao !== atorAtual);
}

/** Identidade estável da trava: ação + dataset sem voláteis
 * (saldo/custo mudam após gastar — não podem trocar a chave no
 * meio da execução, onda 69). */
function chaveTravaAcaoHudInterno(acao = "", dataset = {}) {
  const partes = Object.entries(dataset ?? {})
    .filter(([k, v]) => v !== undefined && v !== null && k !== "action"
      // Onda 86: snsId é identidade estável (alternarSentido só difere
      // por ele — excluir colidia Sensor×Hakken na trava); voláteis
      // sns* de seção/detalhe continuam fora.
      && (k === "snsId" || !k.startsWith("sns"))
      && !k.startsWith("saldo") && !k.startsWith("hud")
      // Onda 126: data-acao de toggle de modo (ativar/desativar/
      // cancelarConcentracao) é estado, não identidade — incluí-la
      // quebrava a volta do foco ao botão pós-render e deixava o
      // clique duplo rápido desligar o modo recém-pago. data-acao
      // de custo (fintar: padrao) continua na chave.
      && !(k === "acao"
        && ["ativar", "desativar", "cancelarConcentracao"].includes(v))
      && !k.startsWith("custo"))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => {
      // Onda 113: valor circular/forjado não derruba o clique.
      let texto;
      try { texto = typeof v === "object" ? JSON.stringify(v) : String(v); }
      catch { texto = "[circular]"; }
      return [k, String(texto ?? "")]; // onda 169: corte colidia valores longos
    });
  // JSON: valor com "|" / "=" não colide com outro conjunto de campos.
  return JSON.stringify([String(acao ?? ""), ...partes]);
}

/** Trava de duplo clique por ação: 2º clique na mesma ação dentro
 * da janela é barrado; outra ação e clique tardio (toggle
 * intencional) passam. `agora` injetável p/ teste. */
export function criarTravaDuploCliqueHud({ janelaMs = 450 } = {}) {
  // Onda 92: janela inválida usa o padrão; relógio para trás não
  // bloqueia a chave até o tempo alcançar o registro.
  const janela = numeroOu(janelaMs) > 0
    ? Math.min(10000, numeroOu(janelaMs)) : 450;
  const ultimos = new Map();
  return {
    tentar(chave, agora = Date.now()) {
      if (!chave) return true;
      agora = numeroOu(agora);
      if (!Number.isFinite(agora)) agora = Date.now();
      const ultimo = ultimos.get(chave);
      if (ultimo !== undefined && agora >= ultimo && agora - ultimo < janela) return false;
      ultimos.set(chave, agora);
      if (ultimos.size > 64) {
        for (const [k, t] of ultimos) if (agora - t >= janela) ultimos.delete(k);
      }
      return true;
    },
    liberar(chave) { ultimos.delete(chave); }
  };
}

/** Poderes agrupados por origem (poder dono/clã/hijutsu), na ordem
 * de primeira aparição. Origem nasce recolhida; origem única nasce
 * aberta p/ não cobrar clique extra de quem só tem um poder. */
/** v3.77.338 — técnica restrita (descricao "Técnica...") não é efeito
 * do poder: HUD mostra poder, efeitos lado a lado, Técnicas abaixo. */
export function separarEfeitosTecnicasHud(efeitos=[]) {
  const lista=Array.isArray(efeitos)?efeitos:[];
  return { efeitos: lista.filter(e=>!e?.tecnica),
    tecnicas: lista.filter(e=>e?.tecnica) };
}
export function agruparPoderesPorOrigemHud(poderes = []) {
  const grupos = [];
  const porOrigem = new Map();
  for (const poder of Array.isArray(poderes) ? poderes : []) {
    // Onda 95: origem não-string (forjada) cai no grupo padrão,
    // não fragmenta em um grupo por objeto. Onda 231: identidade
    // é origemIdHud (item/poder/clã) — homônimos não fundem e
    // renomear não fecha o grupo; sem id, legado agrupa pelo nome.
    let origemBruta = null, origemIdBruto = null;
    try { origemBruta = poder?.origemHud || poder?.origem;
      origemIdBruto = poder?.origemIdHud; } catch { /* grupo padrão */ }
    const origem = typeof origemBruta === "string" && origemBruta ? origemBruta : "Técnicas";
    const origemId = typeof origemIdBruto === "string" && origemIdBruto
      ? origemIdBruto : origem;
    const chave = origemId === origem ? `nome:${origem}` : `id:${origemId}`;
    if (!porOrigem.has(chave)) {
      const grupo = { origem, origemId, poderes: [], aberta: false };
      porOrigem.set(chave, grupo);
      grupos.push(grupo);
    }
    porOrigem.get(chave).poderes.push(poder);
  }
  if (grupos.length === 1) grupos[0].aberta = true;
  return grupos;
}

/** Decisão 10 (Ricardo 2026-12-28): primeiro espaço livre da
 * hotbar do usuário (slots 1–50 do Foundry) p/ o botão "Pôr na
 * hotbar" — alternativa ao arrastar. Cheia/inválida = null:
 * nunca sobrescreve atalho existente sem confirmação. */
export function primeiroSlotLivreHotbarHud(hotbar) {
  return tentarHud(() => {
    if (!hotbar || typeof hotbar !== "object" || Array.isArray(hotbar)) return null;
    for (let slot = 1; slot <= 50; slot++) if (!hotbar[slot]) return slot;
    return null;
  }, null);
}

// Onda 231 — exports seguros (getter hostil = padrão, ver tentarHud).
export function decidirDialogoUso(opcoes) { return tentarHud(() => decidirDialogoUsoInterno(opcoes), { abrir: false, motivo: "sem-escolha" }); }
export function decidirDialogoSimples(opcoes) { return tentarHud(() => decidirDialogoSimplesInterno(opcoes), { abrir: false, motivo: "sem-escolha" }); }
export function valorSelectLembrado(valores, lembrado) { return tentarHud(() => valorSelectLembradoInterno(valores, lembrado), null); }
export function sanitizarPadroesHud(bruto) { return tentarHud(() => sanitizarPadroesHudInterno(bruto), { selects: {}, nivelUsadoPoder: null }); }
export function resolverNivelUsadoHud(opcoes) { return tentarHud(() => resolverNivelUsadoHudInterno(opcoes), { nivel: 1, minimo: 1, comprado: 1, pedido: null, ajustado: false }); }
export function posicaoFicharioHud(area) { return tentarHud(() => posicaoFicharioHudInterno(area), { left: 0, top: 0, width: 880, height: 362 }); }
export function sanitizarCartasMinimizadasHud(bruto) { return tentarHud(() => sanitizarCartasMinimizadasHudInterno(bruto), []); }
export function reconciliarCartaHud(estado) { return tentarHud(() => reconciliarCartaHudInterno(estado), { aberta: null, minimizadas: [] }); }
export function podeControlarHud(actor, user) { return tentarHud(() => podeControlarHudInterno(actor, user), false); }
export function descritorHud(snsId) { return tentarHud(() => descritorHudInterno(snsId), null); }
export function custosDescritorHud(snsId) { return tentarHud(() => custosDescritorHudInterno(snsId), null); }
export function classificarItemHud(entrada) { return tentarHud(() => classificarItemHudInterno(entrada), { tipo: "acao", aba: "padrao", divisao: "manobras", grupoEquipamento: null, grupoModo: null }); }
export function parteHudDaSecao(classeSecao) { return tentarHud(() => parteHudDaSecaoInterno(classeSecao), null); }
export function secaoObsoletaHud(opcoes) { return tentarHud(() => secaoObsoletaHudInterno(opcoes), false); }
export function transicaoCartaHud(estado, id) {
  return tentarHud(() => transicaoCartaHudInterno(estado, id),
    { aberta: CARTAS_HUD.some((c) => c.id === id) ? id : null, minimizadas: [] });
}
export function temCartaSensoresHud(opcoes) {
  return tentarHud(() => temCartaSensoresHudInterno(opcoes), false);
}
export function partesParaVistaHud(aba, opcoes) {
  return tentarHud(() => partesParaVistaHudInterno(aba, opcoes), ["recursos"]);
}
export function partesHudParaMudancaAtor(changes) {
  return tentarHud(() => partesHudParaMudancaAtorInterno(changes), [...PARTES_RENDER_HUD]);
}
export function partesHudParaMudancaItem(tipoItem, changes) {
  return tentarHud(() => partesHudParaMudancaItemInterno(tipoItem, changes), [...PARTES_RENDER_HUD]);
}
export function chaveTravaAcaoHud(acao, dataset) {
  return tentarHud(() => chaveTravaAcaoHudInterno(acao, dataset),
    JSON.stringify([typeof acao === "string" ? acao : ""]));
}
