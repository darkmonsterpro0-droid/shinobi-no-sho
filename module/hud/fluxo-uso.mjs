/**
 * hud/fluxo-uso.mjs — fluxo único de uso (v2.68.0)
 * ---------------------------------------------------------------------------
 * Clique usa com o padrão sensato (nível comprado); diálogo só quando
 * há escolha real (nível usado entre mínimo e comprado). Shift+clique
 * abre as opções. `semDialogoUso` é compatibilidade (macro antiga
 * "rápida"): nunca abre diálogo.
 * Funções puras, testáveis fora do Foundry. A classificação e o
 * índice de busca consomem o descritor de module/automacao.mjs
 * (identidade snsId, nunca nome/texto) quando o item é catalogado.
 */
import { descritorPorSnsId, DESCRITORES } from "../automacao.mjs";
import { armaTabelaPorNome } from "../config.mjs";

export function decidirDialogoUso({ minimo = 1, comprado = 1, abrirOpcoes = false, semDialogoUso = false } = {}) {
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  if (abrirOpcoes) return { abrir: true, motivo: "opcoes" };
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
  return { selects };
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
 * separação já existente/busca/favorito — nunca aba nova. */
export const ORCAMENTO_HUD = Object.freeze({
  visiveisSemRolar: 8,       // 2 col × 4 linhas (vista com divisões)
  alvoPorVista: 20,          // clicáveis por aba+divisão (≤2 telas)
  tetoPorVista: 24,          // teto duro; busca exibe no máx. isto
  maxBotoesDomVista: 80,     // botões montados na vista aberta
  maxFavoritosTopo: 4        // sobem p/ o topo; resto fica na lista
});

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
 * preenche o resto. `dataset.hudAba` NÃO é entrada: era a saída de
 * aplicarBuscaHud virando entrada (P2-4 da revisão v3.3.0); a saída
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

/** Partes montadas por vista aberta (aba+divisão). A parte
 * "acoes" (defesas) nunca monta: defesa vive no card de chat.
 * Busca NÃO entra aqui — ver partesParaBuscaHud. */
export function partesParaVistaHud(aba, { atributo = null, ehMestre = false, divisao = "ataque" } = {}) {
  const base = ["recursos"];
  if (atributo) return [...base, "rolagens"];
  if (!aba) return base;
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

const normalizarTextoHud = (texto) => String(texto ?? "").normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Partes que a busca precisa montar: só as cujo índice (nomes de
 * itens/catálogo por parte, montado sem renderizar) casa o termo.
 * Nunca "todas"; sem casamento, só a base (favoritos do topo e o
 * status de busca continuam respondendo).
 */
export function partesParaBuscaHud(termo, indice = {}) {
  const base = ["recursos"];
  const busca = normalizarTextoHud(termo);
  if (!busca) return base;
  const termos = busca.split(" ");
  const ordem = ["ataques", "equipamentos", "modos", "rolagens", "poderes",
    "aptidoes", "manobras", "armasFogo", "ferramentas", "kuchiyose",
    "kugutsu", "bijuu", "jinchuuriki", "samurai", "nevoa"];
  const casam = ordem.filter((parte) => (indice?.[parte] ?? [])
    .some((texto) => termos.every((t) => normalizarTextoHud(texto).includes(t))));
  return [...base, ...casam];
}

const PARTES_INDICE_BUSCA_HUD = ["ataques", "equipamentos", "modos", "rolagens",
  "poderes", "aptidoes", "manobras", "armasFogo", "ferramentas", "kuchiyose",
  "kugutsu", "bijuu", "jinchuuriki", "samurai", "nevoa"];
const CATEGORIAS_ARMA_HUD = ["Leve", "Mediana", "Longa", "Pesada", "Arremesso", "Disparo"];

/**
 * Índice de busca sem montar o DOM (P1-2 da revisão v3.3.0): nomes
 * por parte a partir dos TIPOS REAIS de item
 * (equipamento/talento/jutsu/hijutsu — system.json documentTypes) e
 * dos campos system de identidade (aptidaoId/poderId/hijutsuId/
 * claId/efeitoId/basicoId/efeitoRestritoId/armaFogoId/ferramentaId/
 * dispositivoId/categoria), com os nomes dos efeitos aprendidos
 * resolvidos no catálogo via descritor (automacao.mjs):
 * - equipamento arma (categoria/tabela) → ataques+equipamentos;
 *   armaFogoId → armasFogo; ferramentaId → ferramentas+equipamentos;
 *   dispositivoId → kugutsu+equipamentos; resto → equipamentos.
 * - talento → aptidoes (+modos/manobras conforme a superfície do
 *   descritor; sem descritor, as três p/ não sumir legado).
 * - jutsu/hijutsu → poderes + nome de cada efeito aprendido
 *   (escolhasPoder/efeitosEscolhidos, técnicas ganhas por nível e
 *   efeitos da origem até o nível do container); toggle do
 *   container/efeito-modo → modos; bijuu → jinchuuriki.
 * `ehArma(item)` injetável (o HUD passa ehArmaCorpoACorpo/Distancia
 * do ator); sem ele, categoria do item ou da Tabela de Armas.
 * `extras` = nomes estáticos por parte (manobras/modos).
 */
export function indiceBuscaHud(items = [], { ehArma = null, extras = {} } = {}) {
  const indice = Object.fromEntries(PARTES_INDICE_BUSCA_HUD.map((p) => [p, []]));
  const add = (parte, ...nomes) => {
    for (const nome of nomes) if (nome) indice[parte]?.push(String(nome));
  };
  const addDescritor = (parte, snsId) => {
    const d = descritorHud(snsId);
    if (d) add(parte, d.nome, d.origem?.nome);
    return d;
  };
  for (const item of items ?? []) {
    const nome = item?.name ?? "";
    if (!nome) continue;
    const sys = item.system ?? {};
    const limpo = (v) => String(v ?? "").trim();
    if (item.type === "equipamento") {
      if (limpo(sys.armaFogoId)) { add("armasFogo", nome); continue; }
      if (limpo(sys.ferramentaId)) { add("ferramentas", nome); add("equipamentos", nome); continue; }
      if (limpo(sys.dispositivoId)) { add("kugutsu", nome); add("equipamentos", nome); continue; }
      const categoria = limpo(sys.categoria) || armaTabelaPorNome(nome)?.categoria || "";
      const arma = typeof ehArma === "function" ? !!ehArma(item)
        : CATEGORIAS_ARMA_HUD.includes(categoria);
      if (arma) add("ataques", nome);
      add("equipamentos", nome);
    } else if (item.type === "talento") {
      const d = limpo(sys.aptidaoId) ? addDescritor("aptidoes", `sns.aptidao.${limpo(sys.aptidaoId)}`) : null;
      add("aptidoes", nome);
      if (!d || d.tipoSuperficie === "modo") { add("modos", nome, d?.nome); add("manobras", nome, d?.nome); }
      else if (d.tipoSuperficie === "acao") add("manobras", nome, d.nome);
    } else if (item.type === "jutsu") {
      add("poderes", nome);
      if (limpo(sys.efeitoRestritoId)) {
        addDescritor("poderes",
          `sns.efeito-restrito.${limpo(sys.origemTipo)}-${limpo(sys.origemId)}.${limpo(sys.efeitoRestritoId)}`);
      }
      if (limpo(sys.basicoId)) addDescritor("poderes", `sns.basico.${limpo(sys.basicoId)}`);
      if (limpo(sys.efeitoId)) {
        const d = limpo(sys.poderId)
          ? addDescritor("poderes", `sns.efeito.${limpo(sys.poderId)}.${limpo(sys.efeitoId)}`)
          : null;
        if (!d) {
          for (const cand of DESCRITORES) {
            if (cand.classe === "efeito" && cand.snsId.endsWith(`.${limpo(sys.efeitoId)}`)) {
              add("poderes", cand.nome, cand.origem?.nome);
            }
          }
        }
      }
      if (limpo(sys.poderId) && !limpo(sys.efeitoId)) {
        const poderId = limpo(sys.poderId);
        addDescritor("poderes", `sns.poder.${poderId}`);
        const aprendidos = new Set([
          ...(Array.isArray(sys.escolhasPoder) ? sys.escolhasPoder.map((c) => limpo(c?.efeitoId)) : []),
          ...(Array.isArray(sys.efeitosEscolhidos) ? sys.efeitosEscolhidos.map(limpo) : [])
        ].filter(Boolean));
        for (const efeitoId of aprendidos) {
          addDescritor("poderes", `sns.efeito.${poderId}.${efeitoId}`);
        }
        // Técnicas ganhas por nível: aprendidas sem escolha gravada.
        const nivelComprado = Number(sys.nivelComprado) || 0;
        for (const d of DESCRITORES) {
          if (d.classe !== "efeito" || d.origem?.id !== poderId) continue;
          const tecnicasGanhas = (d.predicados ?? []).some(
            (p) => p.tipo === "modeloPoder" && p.modelo === "tecnicas-ganhas");
          if (tecnicasGanhas && typeof d.nivel === "number" && d.nivel <= nivelComprado) {
            add("poderes", d.nome);
          }
        }
      }
    } else if (item.type === "hijutsu") {
      add("poderes", nome);
      const claId = limpo(sys.claId), hijutsuId = limpo(sys.hijutsuId);
      const origemTipo = claId ? "cla" : "hijutsu";
      const origemId = claId || hijutsuId;
      if (origemId) {
        addDescritor("poderes", `sns.${origemTipo}.${origemId}`);
        const escolhidos = new Set((Array.isArray(sys.efeitosEscolhidos)
          ? sys.efeitosEscolhidos : []).map(limpo).filter(Boolean));
        const nivel = Number(sys.nivel) || 0;
        for (const d of DESCRITORES) {
          if (d.classe !== "efeito-restrito" || d.origem?.tipo !== origemTipo
            || d.origem?.id !== origemId) continue;
          const efeitoId = d.snsId.split(".").pop();
          const aprendido = sys.escolhaDefinida === true
            ? escolhidos.has(efeitoId)
            : escolhidos.has(efeitoId) || d.nivel == null || d.nivel <= nivel;
          if (!aprendido) continue;
          add("poderes", d.nome);
          if (d.tipoSuperficie === "modo") add("modos", d.nome);
        }
        const modo = descritorHud(`sns.modo.${origemId}`);
        if (modo) add("modos", nome, modo.nome);
      }
      if (limpo(sys.bijuu)) add("jinchuuriki", nome);
    }
    // Tipo desconhecido/legado: fora do índice (nunca inventar parte).
  }
  for (const [parte, nomes] of Object.entries(extras ?? {})) {
    for (const nome of nomes ?? []) add(parte, nome);
  }
  return indice;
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
 * ator (troca de ator sem re-render da parte) ou está fora das
 * partes válidas da busca (fora do índice). Sem marca de ator
 * (parte ainda não carimbada) ou sem parte conhecida, não é
 * obsoleta por este critério — o filtro comum decide.
 */
export function secaoObsoletaHud({ parte = null, atorSecao = null, atorAtual = null,
  partesValidas = null } = {}) {
  if (!parte) return false;
  if (atorSecao && atorAtual && atorSecao !== atorAtual) return true;
  if (Array.isArray(partesValidas) && !partesValidas.includes(parte)) return true;
  return false;
}

/**
 * Abertura de um <details> do HUD (P2-3): toque manual do jogador
 * (manual true/false) sempre vence — abrir não fecha sozinho no
 * próximo filtro/render e fechar não reabre na busca. Sem toque:
 * busca abre o ramo com botão visível; limpar a busca restaura o
 * estado de antes dela (antesBusca); filtro mantém o atual.
 */
export function aberturaDetailsHud({ busca = "", temVisivel = false, manual = null,
  atual = false, antesBusca = null } = {}) {
  if (manual === true || manual === false) return manual;
  if (busca) return !!temVisivel;
  if (antesBusca === true || antesBusca === false) return antesBusca;
  return !!atual;
}

/** Favoritos que sobem p/ o topo (teto visual); os demais
 * continuam favoritados e aparecem na lista/busca sem subir. */
export function limitarFavoritosTopoHud(favoritos = [], max = ORCAMENTO_HUD.maxFavoritosTopo) {
  return [...(favoritos ?? [])].slice(0, Math.max(0, max));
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
