/**
 * sheets/actor-sheet.mjs — Ficha de personagem (ActorSheetV2, Foundry v14)
 * ---------------------------------------------------------------------------
 * ApplicationV2 + HandlebarsApplicationMixin. PARTS permite re-render
 * parcial; ações por `data-action` (nada de activateListeners/jQuery).
 * Abas (v2.40.0): Principal (Atributos, Habilidades, Perícias e
 * Sociais em colunas), Poderes & Jutsus, Aptidões, Clã/Hijutsu,
 * Equipamentos, Kuchiyose (só com o poder), Kugutsu (só com o
 * hijutsu/aptidão ou para a marionete) e Identidade por último.
 * v2.26.2 — a aba Configurações saiu (as regras opcionais são de
 * mundo; a Recuperação Acelerada mudou para a Identidade). Recursos
 * especiais e extras aparecem junto à aptidão/hijutsu/clã que os
 * concede (v2.17.0), sem seção solta.
 * v2.39.0 — Fundação da ficha (incremento 1 do plano de melhoria de
 * UX, pesquisa-ux-ficha-foundry-v14.md): PARTS de verdade (header /
 * tabs / uma part por aba, templates em templates/actor/), abas
 * oficiais (static TABS + tabGroups — a aba ativa é lembrada entre
 * aberturas), `scrollable` declarado nas abas (a rolagem persiste no
 * re-render) e `_preparePartContext` preparando só a aba visível.
 * Estrutura apenas: mesmas abas, mesmo conteúdo, mesma ordem, mesmo
 * visual e nenhuma mecânica muda.
 * v2.40.0 — Navegação nova (incremento 2 do plano de UX): cabeçalho
 * compacto numa faixa (nome, identidade numa linha, Vitalidade/Chakra
 * compactos e CC/CD/ESQ/LM + iniciativa/deslocamento sempre
 * visíveis), aba Principal em 3 colunas como a que abre, Identidade
 * por último. Layout apenas: mesmos campos, cálculos e ações.
 * v2.40.1 — Correção da auditoria ao vivo da v2.40.0: handler próprio
 * de troca de aba, nome do ator no contexto, re-render explícito de
 * header/tabs/aba ativa após atualizar o documento e título da janela
 * sincronizado. Sem mecânica nova.
 * v2.40.2 — Correção do reteste ao vivo da v2.40.1 + pedidos do
 * usuário: troca de aba autossuficiente (não depende do changeTab do
 * núcleo nem só do dispatch de data-action — listener direto no nav
 * como caminho redundante idempotente), botão do HUD removido da
 * ficha (o liga/desliga foi para a barra lateral, estilo Argon),
 * tamanho padrão 1360×820 (o print do usuário), passada de
 * alinhamento e remoção da coluna de checkbox "Resistência Maior"
 * (a automação viverá na aptidão — incremento futuro). Sem mecânica
 * nova.
 *
 * v2.41.0 (bloco 4) — Modo Jogar/Editar (incremento 4 do plano de
 * UX, pesquisa-ux-ficha-foundry-v14.md; modelo Play/Edit do dnd5e):
 * alternância no cabeçalho, estado lembrado por ator nesta sessão
 * (nada gravado no ator — não é dado de jogo). Jogar (padrão) =
 * mesa: rolagens, vitais/recursos atuais, equipar/vestir, busca e
 * listas limpas — botões de construção (.so-editar: Editar/Remover/
 * Editar poder/Criar ficha/Remover dispositivo) e linhas de pontos
 * somem por CSS e os campos de construção nascem desabilitados/
 * somente leitura no template. Editar = construção: tudo como
 * antes do bloco. Só apresentação: nenhuma mecânica, custo ou
 * permissão de documento muda — quem não é dono nem mestre nem vê
 * a alternância (fica em Jogar; a trava real de edição continua
 * sendo a do Foundry). Onda 85: arrastar item em Jogar é
 * bloqueado no _onDropItem (invariante Jogar = mesa, sem
 * construção); picker de compêndio no topo de Poderes/Aptidões/
 * Equipamentos, só-editar como o resto da construção.
 *
 * A ficha NÃO decide nada pelo jogador: os botões rolam testes e
 * debitam custos; escolher alvo, defesa e manobra é decisão de quem joga.
 * ---------------------------------------------------------------------------
 */

import {
  ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS,
  RANKS_JUTSU, ELEMENTOS, CLAS, HIJUTSUS, HIJUTSU_DETALHES, TAMANHOS,
  CLA_DETALHES, LIVROS_FONTE,
  ESPECIES_KUCHIYOSE, especiePorId, ncMaximoKuchiyose,
  custoChakraKuchiyose, quantidadeMaximaKuchiyose, armaFogoPorId, ferramentaPorId, textoPreRequisitos,
  detalheAptidaoItem, checarPreRequisito, textoPreRequisito, poderComumPorId, efeitoComumPorId,
  MARIONETES_EXEMPLO, dispositivoKugutsuPorId, dispositivoKugutsuDoItem,
  RECURSOS_ESPECIAIS, limitePoderPericia,
  EFEITOS_HIJUTSU, EFEITOS_CLA, efeitosDoItemHijutsu, efeitosDeCla, traitsRestrito, efeitosAcimaDoNivel,
  ACOES_SOCIAIS_YIN_YANG,
  compendioDisponivel, patentePorNC, normalizarBusca,
  escolhaAptidaoGenerica, resolverEscolhaAptidao, efeitoClaHijutsuVisivel, posseClaHijutsu, idAptidaoItem,
  claIdPorNome, claIdDoAtor, avisoOrigemRestrita, acessoEfeitoCla, claNomeDoAtor, idHijutsuItem, origemRestritaDoItem, poderIdConhecido, efeitoIdConhecido, basicoIdConhecido, hijutsuIdConhecido, idBasicoItem, APTIDOES_REPETIVEIS, previewUsoPoderComum, bonusElementoNatural, previewUsoEfeitoRestrito, efeitoRestritoPorOrigem,
} from "../config.mjs";
import { abrirDialogoEditarPoder } from "../dialogo-poder.mjs";
import { abrirFichaEfeitoClaHijutsu } from "./item-sheet.mjs";
import { updatePositionNaTela, renderizarJanelaNaTela, capturarFocoJanela, restaurarFocoJanela, tornarMotivoFocavel, ligarGuardaMotivo, envolverAcoesComTrava, descartarNumericosVazios } from "../janela.mjs";
import { escaparHtmlChat, estadoSeloFicha, resumoCompartimentos, resumoCargaKg, abasCompartimento, ehItemCompartimento, podeApagarItemCompartimento } from "../config.mjs";
import { resolverEscolhasRestrito, breakdownPassivas, breakdownRestritos, filtrarIndiceCompendio, CATALOGO_ITENS_SERVICOS_LB140, dadosCompraCatalogo, valorVendaTotal, recompensaMissao, apresentacaoEfeito, linhasPlanoEfeito } from "../automacao.mjs"; // Onda 82: prévia economia/recompensa
import { criarEscopoListeners, itemQuantidadeZeroOculto } from "../registro.mjs";
import { executarArmazenamentoAba, itemGuardado,
  nivelFuuinjutsuDoAtor } from "../lote-c-armazenamento.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/** v2.39.0 — Ícone de cada aba (os mesmos PNGs da antiga barra de
 * abas caseira; o `icon` do static TABS é classe FontAwesome, então
 * o caminho da imagem vai no contexto da parte "tabs"). A ordem das
 * chaves é a ordem das abas. */
// v2.44.0 — Ícones de aba do design da foto de referência do Ricardo
// (espiral, pergaminho, shuriken, leque, mochila; Kuchiyose/Kugutsu
// no mesmo traço: pata e marionete), desenhados em assets/design/.
const ICONES_ABA = {
  principal: "systems/shinobi-no-sho/assets/design/icone-principal.svg",
  poderes: "systems/shinobi-no-sho/assets/design/icone-poderes.svg",
  aptidoes: "systems/shinobi-no-sho/assets/design/icone-aptidoes.svg",
  equipamentos: "systems/shinobi-no-sho/assets/design/icone-equipamentos.svg",
  kuchiyose: "systems/shinobi-no-sho/assets/design/icone-kuchiyose.svg",
  kugutsu: "systems/shinobi-no-sho/assets/design/icone-kugutsu.svg"
};
const ABAS_FICHA = Object.keys(ICONES_ABA);

/**
 * v2.26.2 — Descrição breve para o tooltip da aptidão (escopo 17):
 * primeira frase do texto do livro, cortada em ~200 caracteres com
 * "…". Sem texto, "" (sem tooltip). O texto vem do catálogo — nada é
 * inventado aqui.
 */
/** Onda 151 — texto de campo forjado/importado não-string não
 * derruba a ficha (.trim em número/objeto); só string conta. */
const textoSeguro = (v) => typeof v === "string" ? v.trim() : "";

/** Onda 219 — dispositivos importados/forjados não-array ou com
 * entrada null/string derrubavam Kugutsu/submit/remover; a lista
 * exibida (e o índice dela) é só de objetos. */
const dispositivosSeguros = (ator) => {
  const lista = ator?.system?.marionete?.dispositivos;
  return Array.isArray(lista)
    ? lista.filter((d) => d && typeof d === "object") : [];
};

/** Onda 168 — texto normalizado da linha de lista cacheado por nó
 * (WeakMap: nó destacado não fica retido). A fonte é conferida a
 * cada tecla: texto mutado no mesmo nó renormaliza, sem stale.
 * Antes: 6 regex sobre o texto inteiro de cada linha por tecla
 * (200 linhas ≈1,42 ms/tecla medido). */
const _buscaLinhaCache = new WeakMap();
function buscaLinhaNormalizada(linha) {
  // Onda 219 — no Jogar o texto dos botões .so-editar (Editar/
  // Remover escondidos por CSS) não casa na busca: "remover"
  // achava a lista inteira sem botão visível. Clone sem eles,
  // 1× por linha/modo (cache abaixo cobre as teclas seguintes).
  const jogar = !!linha.closest?.(".modo-jogar");
  const fonte = `${jogar ? "jogar" : "editar"}:${linha.dataset?.busca ?? linha.textContent ?? ""}`;
  const cache = _buscaLinhaCache.get(linha);
  if (cache?.fonte === fonte) return cache.norm;
  let texto = linha.dataset?.busca ?? linha.textContent ?? "";
  if (jogar && !linha.dataset?.busca && linha.cloneNode) {
    const clone = linha.cloneNode(true);
    for (const el of clone.querySelectorAll?.(".so-editar") ?? []) el.remove();
    texto = clone.textContent ?? "";
  }
  const norm = normalizarBusca(texto);
  _buscaLinhaCache.set(linha, { fonte, norm });
  return norm;
}

function descricaoBreve(texto) {
  // v2.45.2 — tooltip sem citação de página (pedido do Ricardo).
  const t = (typeof texto === "string" ? texto : "").replace(/<[^>]*>/g, "")
    .replace(/\s*\((?:LB|GAS|H1|H2) p\.[^)]*\)/g, "")
    .replace(/\b(?:LB|GAS|H1|H2) p\. [\d–\-, ]+/g, "")
    .replace(/\s+/g, " ").trim();
  if (!t) return "";
  const fim = t.search(/[.!?]\s/);
  const primeira = fim >= 0 ? t.slice(0, fim + 1) : t;
  return primeira.length > 200 ? `${primeira.slice(0, 197).trimEnd()}…` : primeira;
}

export class ShinobiSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** v3.19.0 — Listener no escopo AbortController da janela:
   * idempotente por elemento+evento+chave; _onClose aborta tudo. */
  _ligar(elemento, evento, handler, opcoes) {
    this._escopoListeners ??= criarEscopoListeners();
    // Onda 96 — lembra quem foi ligado p/ limpar a marca
    // dataset.sns*Ligado no reinício sem varrer o DOM inteiro.
    if (elemento?.dataset) (this._elementosMarcados ??= new Set()).add(elemento);
    // Onda 87 — rejeição async avisa (padrão do HUD); antes o erro
    // de listener da ficha sumia no console sem feedback.
    return this._escopoListeners.ligar(elemento, evento, (ev) => {
      try {
        const r = handler(ev);
        if (r?.catch) r.catch((erro) => {
          console.error("Shinobi no Sho:", erro);
          globalThis.ui?.notifications?.warn("Algo falhou ao executar a ação — confira o estado antes de clicar de novo.");
        });
      } catch (erro) {
        console.error("Shinobi no Sho:", erro);
        globalThis.ui?.notifications?.warn("Algo falhou ao executar a ação — confira o estado antes de clicar de novo.");
      }
    }, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }
  /** Escopo por render: aborta handlers de nós substituídos (o
   * AbortSignal reteria closures/DOM destacado até fechar) e limpa
   * as marcas dos nós que sobreviveram para religar uma vez. */
  _reiniciarEscopoListeners() {
    this._fecharEscopoListeners();
    // Onda 96 — só os elementos ligados (antes: querySelectorAll
    // ("*") + Object.keys(dataset) em cada nó, a cada render,
    // inclusive parcial de header). Marca nasce sempre junto do
    // _ligar no mesmo elemento, então o conjunto cobre todas.
    for (const el of [this.element, ...(this._elementosMarcados ?? [])]) {
      if (!el?.dataset) continue;
      for (const chave of Object.keys(el.dataset))
        if (/^sns.*Ligad[ao]$/.test(chave)) delete el.dataset[chave];
    }
    this._elementosMarcados = null;
  }

  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "actor"],
    // v3.77.315 — Tamanho padrão 1300×800 pedido pelo Ricardo
    // (prévia aprovada: mesma organização/estilo, conteúdo reduzido
    // proporcionalmente no CSS). É só o padrão de abertura:
    // redimensionar continua livre e, em tela menor, o
    // _updatePosition limita a janela à área útil.
    position: { width: 1300, height: 800, left: 80, top: 40 },
    window: { resizable: true },
    actions: {
      // v2.40.1/v2.40.2 — Troca de aba com handler próprio. A
      // auditoria ao vivo mostrou que data-action="tab" não era
      // tratado pelo núcleo nesta ficha (só a Principal abria) e o
      // reteste da v2.40.1 mostrou que chamar o changeTab do núcleo
      // também não trocava; a troca agora é autossuficiente (ver
      // changeTab abaixo) e tem listener direto no nav como caminho
      // redundante (ver _onRender).
      trocarAba: ShinobiSheet.#onTrocarAba,
      alternarModo: ShinobiSheet.#onAlternarModo,
      rollAtributo: ShinobiSheet.#onRollAtributo,
      rollPericia: ShinobiSheet.#onRollPericia,
      rollHabilidade: ShinobiSheet.#onRollHabilidade,
      rollSocial: ShinobiSheet.#onRollSocial,
      usarItem: ShinobiSheet.#onUsarItem,
      usarEfeitoClaHijutsu: ShinobiSheet.#onUsarEfeitoClaHijutsu,
      alternarMetaControle: ShinobiSheet.#onAlternarMetaControle, // v3.15.0
      alternarSentido: ShinobiSheet.#onAlternarSentido, // v3.20.0
      alternarAlcanceSentido: ShinobiSheet.#onAlternarAlcanceSentido,
      alternarSupressao: ShinobiSheet.#onAlternarSupressao,
      // v2.41.0 (bloco 1) — abre a ficha do efeito escolhido de
      // clã/hijutsu (aptidão/poder restrito, somente leitura).
      abrirEfeitoClaHijutsu: ShinobiSheet.#onAbrirEfeitoClaHijutsu,
      adquirirRestrita: ShinobiSheet.#onAdquirirRestrita,
      editarItem: ShinobiSheet.#onEditarItem,
      removerItem: ShinobiSheet.#onRemoverItem,
      guardarNoCompartimento: ShinobiSheet.#onGuardarNoCompartimento,
      retirarDoCompartimento: ShinobiSheet.#onRetirarDoCompartimento,
      ajustarQuantidade: ShinobiSheet.#onAjustarQuantidade,
      comprarItem: ShinobiSheet.#onComprarItem, // v3.16.0
      venderItem: ShinobiSheet.#onVenderItem, // v3.16.0
      recompensaMissao: ShinobiSheet.#onRecompensaMissao, // v3.16.0
      dispensarInvocacao: ShinobiSheet.#onDispensarInvocacao, // v3.16.0
      editarRetrato: ShinobiSheet.#onEditarRetrato,
      editarToken: ShinobiSheet.#onEditarToken,
      alternarImagem: ShinobiSheet.#onAlternarImagem,
      equiparArma: ShinobiSheet.#onEquiparArma,
      vestirArmadura: ShinobiSheet.#onVestirArmadura,
      invocar: ShinobiSheet.#onInvocar,
      selecionarFichaKuchiyose: ShinobiSheet.#onSelecionarFichaKuchiyose,
      criarInvocacao: ShinobiSheet.#onCriarInvocacao,
      abrirInvocacao: ShinobiSheet.#onAbrirInvocacao,
      criarMarionete: ShinobiSheet.#onCriarMarionete,
      criarConjuntoAkahigi: ShinobiSheet.#onCriarConjuntoAkahigi,
      abrirMarionete: ShinobiSheet.#onAbrirMarionete,
      conectarMarionete: ShinobiSheet.#onConectarMarionete,
      desconectarMarionete: ShinobiSheet.#onDesconectarMarionete,
      repararMarionete: ShinobiSheet.#onRepararMarionete,
      ejetarReceptaculo: ShinobiSheet.#onEjetarReceptaculo,
      removerDispositivo: ShinobiSheet.#onRemoverDispositivo,
      atacarDispositivo: ShinobiSheet.#onAtacarDispositivo,
      evoluirPorExp: ShinobiSheet.#onEvoluirPorExp,
      // v2.26.2 — o botão "Subir NC" saiu (só o mestre edita o NC,
      // digitando o número); editarPoder abre o diálogo do poder.
      editarPoder: ShinobiSheet.#onEditarPoder,
      pickerCompendio: ShinobiSheet.#onPickerCompendio // v3.17.0
    },
    form: { handler: ShinobiSheet.#onSubmit, submitOnChange: true }
  };

  /** v2.39.0 — PARTS de verdade (padrão oficial do Foundry v14):
   * header / tabs / uma part por aba. Só header + tabs + a aba ativa
   * renderizam (ver _configureRenderOptions); as abas declaram
   * `scrollable: [""]` para a rolagem persistir no re-render. */
  static PARTS = {
    header: { template: "systems/shinobi-no-sho/templates/actor/header.hbs" },
    tabs: { template: "systems/shinobi-no-sho/templates/actor/tabs.hbs" },
    // Principal sem rolar (só a primeira aba, Ricardo 2026-12-27):
    // sem scrollable; o encaixe de altura vive no CSS e as demais
    // abas mantêm a rolagem própria.
    principal: { template: "systems/shinobi-no-sho/templates/actor/principal.hbs" },
    poderes: { template: "systems/shinobi-no-sho/templates/actor/poderes.hbs", scrollable: [""] },
    aptidoes: { template: "systems/shinobi-no-sho/templates/actor/aptidoes.hbs", scrollable: [""] },
    equipamentos: { template: "systems/shinobi-no-sho/templates/actor/equipamentos.hbs", scrollable: [""] },
    kuchiyose: { template: "systems/shinobi-no-sho/templates/actor/kuchiyose.hbs", scrollable: [""] },
    kugutsu: { template: "systems/shinobi-no-sho/templates/actor/kugutsu.hbs", scrollable: [""] }
  };

  /** v2.39.0/v2.40.0 — Abas oficiais do ApplicationV2: o estado
   * vive em `tabGroups.primary` (instância retida da ficha do
   * documento — a aba ativa é lembrada entre fechar/reabrir). A aba
   * inicial é a Principal (a "aba de jogar"); Identidade é a
   * última; Kuchiyose/Kugutsu são condicionais e saem do contexto
   * sem acesso (ver _prepareContext). */
  static TABS = {
    primary: {
      tabs: [
        { id: "principal", label: "SHINOBI.Tabs.Principal" },
        { id: "poderes", label: "SHINOBI.Tabs.Poderes" },
        { id: "aptidoes", label: "SHINOBI.Tabs.Aptidoes" },
        { id: "equipamentos", label: "SHINOBI.Tabs.Equipamentos" },
        { id: "kuchiyose", label: "SHINOBI.Tabs.Kuchiyose" },
        { id: "kugutsu", label: "SHINOBI.Tabs.Kugutsu" }
      ],
      initial: "principal"
    }
  };

  /** v2.39.0 — Rolagem lembrada por aba ao trocar de aba/fechar (a
   * rolagem dentro da aba no re-render é do `scrollable` oficial;
   * esta memória cobre a troca de aba, em que a part antiga sai do
   * DOM). `_restaurarScroll` marca a aba a restaurar no próximo
   * _onRender. */
  _scrollAba = {};
  _restaurarScroll = null;

  /**
   * v2.41.0 (bloco 2) — Listas usáveis (incremento 3 do plano de
   * UX, pesquisa-ux-ficha-foundry-v14.md): busca/filtro por texto
   * e seções colapsáveis nas abas de lista (Poderes, Aptidões,
   * Equipamentos, Kuchiyose, Kugutsu). O estado
   * (termo + seções recolhidas) é lembrado por ATOR e por ABA
   * nesta sessão — fechar/reabrir a ficha ou trocar de aba mantém
   * o filtro; nada é gravado no ator (não é dado de jogo) e
   * filtrar/recolher é só DOM: sem re-render, sem submit, sem
   * fechar a ficha e sem mudar a altura da janela (o corpo da aba
   * rola por dentro, como já rolava). Buscar expande as seções
   * com resultado (padrão dnd5e/Tidy da pesquisa); limpar a busca
   * restaura o recolhimento lembrado.
   */
  static _estadoListas = new Map();

  /**
   * v2.41.0 (bloco 4) — Modo Jogar/Editar lembrado por ATOR nesta
   * sessão (mesmo padrão do estado das listas: Map estático, nada
   * gravado no documento). Padrão "jogar" (a ficha abre pronta
   * para a mesa, como o Play do dnd5e); quem constrói alterna uma
   * vez e a ficha lembra enquanto a sessão durar.
   */
  static _modoPorAtor = new Map();
  static _seqJanelaFicha = 0;

  /** Só dono ou mestre alterna para Editar (apresentação; a trava
   * real de escrita é a permissão do documento no Foundry). */
  _podeEditarModo() {
    return !!(game.user?.isGM || this.actor?.isOwner !== false);
  }

  /** Onda 108 — construção só no Editar também no handler (o
   * .so-editar esconde no Jogar, mas dispatch/macro não passa pelo
   * CSS; picker e drop já barravam, o resto não). */
  _exigeEditar() {
    if (this._modo() === "editar") return true;
    ui.notifications?.warn("Modo Jogar: alterne para Editar para alterar a construção da ficha.");
    return false;
  }

  _modo() {
    if (!this._podeEditarModo()) return "jogar";
    return ShinobiSheet._modoPorAtor.get(this.actor?.uuid ?? this.actor?.id ?? "?") ?? "jogar";
  }

  /** v2.44.2 — Clamp de posição no ponto oficial do ApplicationV2
   * (pesquisa-janela-v14.md): nascimento/arrastar/redimensionar/
   * posição salva passam por _updatePosition e o núcleo aplica o
   * retorno. Sem override de setPosition (lutava com parciais do
   * núcleo) nem clamp em _onRender (sobrescrito no nascimento). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  /** v2.44.2 — Abertura oficial: force/focus/instância existente
   * atrás ou minimizada vem para a frente depois do await;
   * assinatura completa repassada (ver janela.mjs). */
  async render(options, _options) {
    capturarFocoJanela(this);
    return renderizarJanelaNaTela(this, super.render, options, _options);
  }

  /** v2.43.2 — Abre a ficha do item embutido (duplo clique na linha
   * ou clique no nome/ícone das listas; antes só o botão Editar do
   * modo Editar abria, e no Jogar não havia caminho). */
  _abrirItemDaLinha(itemId) {
    const item = this.actor?.items?.get?.(itemId);
    if (!item?.sheet) return false;
    item.sheet.render({ force: true });
    return true;
  }

  /** Clique em Jogar/Editar no cabeçalho: grava o modo do ator e
   * re-renderiza header/tabs/aba ativa pelo mesmo caminho provado
   * da troca de aba (rolagem e aba ativa preservadas, altura da
   * janela intacta). Clicar no modo já ativo é no-op — é o que
   * torna o listener direto do _onRender idempotente. */
  static #onAlternarModo(event, target) {
    event?.preventDefault?.();
    const modo = target?.dataset?.modo;
    if ((modo !== "jogar" && modo !== "editar") || !this._podeEditarModo()) return;
    if (this._modo() === modo) return;
    ShinobiSheet._modoPorAtor.set(this.actor?.uuid ?? this.actor?.id ?? "?", modo);
    this.atualizarAposDocumento();
  }

  _estadoLista(aba) {
    const chave = `${this.actor?.uuid ?? this.actor?.id ?? "?"}:${aba}`;
    if (!ShinobiSheet._estadoListas.has(chave)) {
      ShinobiSheet._estadoListas.set(chave, { termo: "", recolhidas: new Set() });
    }
    return ShinobiSheet._estadoListas.get(chave);
  }

  /** Onda 112 — memória da sessão (listas/modo) do ator apagado sai
   * dos Maps estáticos e o timer de anúncio pendente cancela: sem
   * isso cada ator já aberto ficava retido até recarregar. */
  static esquecerMemoriaAtor(actor) {
    for (const chaveAtor of [actor?.uuid, actor?.id]) {
      if (!chaveAtor) continue;
      ShinobiSheet._modoPorAtor.delete(chaveAtor);
      for (const [chave, estado] of ShinobiSheet._estadoListas)
        if (chave.startsWith(`${chaveAtor}:`)) {
          clearTimeout(estado?._timerAnuncioBusca);
          ShinobiSheet._estadoListas.delete(chave);
        }
    }
  }

  /** Aplica termo + recolhimento ao DOM de uma aba (sem render). */
  _aplicarLista(abaEl) {
    const aba = abaEl?.dataset?.tab;
    if (!abaEl || !aba) return;
    const estado = this._estadoLista(aba);
    // Onda 132 — termo normalizado 1× (correspondeBusca renormalizava
    // o termo por linha a cada tecla; mesma comparação).
    const termoNorm = normalizarBusca(estado.termo);
    const buscando = !!termoNorm;
    let visiveis = 0;
    for (const secao of abaEl.querySelectorAll(".lista-secao")) {
      // Onda 204 — seção só-editar (adquirir restrita) é escondida
      // por CSS no Jogar: não conta como resultado da busca.
      if (secao.classList?.contains("so-editar") && this._modo() !== "editar") {
        secao.hidden = true;
        continue;
      }
      let visiveisSecao = 0;
      let ultimaVisivel = true;
      // Onda 189 — título da seção casa (nome do poder/categoria):
      // o grupo inteiro é o resultado, não some por as linhas
      // terem outro nome. Seção sem linha (restritas, aviso do
      // Jinchuuriki) casa pelo próprio texto, salvo seção vazia.
      const tituloSecao = secao.querySelector("h3, h4")?.textContent ?? "";
      const tituloCasa = buscando
        && normalizarBusca(tituloSecao).includes(termoNorm);
      const linhasSecao = secao.querySelectorAll(".lista-linha, .lista-linha-aux");
      const temLinha = [...linhasSecao]
        .some((l) => l.classList.contains("lista-linha"));
      if (buscando && !temLinha
        && !secao.querySelector(".lista-vazia")
        && normalizarBusca(secao.textContent ?? "").includes(termoNorm)) {
        visiveisSecao = 1; visiveis++;
      }
      for (const linha of linhasSecao) {
        if (linha.classList.contains("lista-linha")) {
          const visivel = !termoNorm || tituloCasa
            || buscaLinhaNormalizada(linha).includes(termoNorm); // onda 168
          linha.hidden = !visivel;
          ultimaVisivel = visivel;
          if (visivel) { visiveisSecao++; visiveis++; }
        } else {
          // Linha auxiliar (ajuda/recurso/todo) acompanha a linha
          // principal anterior: some junto com ela no filtro.
          linha.hidden = !ultimaVisivel;
        }
      }
      for (const vazia of secao.querySelectorAll(".lista-vazia")) vazia.hidden = buscando;
      const recolhida = estado.recolhidas.has(secao.dataset.secao);
      const corpo = secao.querySelector(".lista-secao-corpo");
      if (corpo) corpo.hidden = buscando ? false : recolhida;
      const alternar = secao.querySelector(".secao-alternar");
      if (alternar) {
        const expandida = buscando ? true : !recolhida;
        alternar.setAttribute("aria-expanded", expandida ? "true" : "false");
        alternar.textContent = expandida ? "▾" : "▸";
        const rotulo = game.i18n?.localize?.(expandida ? "SHINOBI.RecolherSecao" : "SHINOBI.ExpandirSecao") ?? "";
        alternar.setAttribute("aria-label", alternar.dataset.titulo ? `${rotulo}: ${alternar.dataset.titulo}` : rotulo);
      }
      secao.hidden = buscando && visiveisSecao === 0;
    }
    // Onda 189 — linha fora de seção (recurso/extra do clã na aba
    // Aptidões) também filtra e conta; antes ficava sempre visível.
    for (const linha of abaEl.querySelectorAll(".lista-linha")) {
      if (linha.closest?.(".lista-secao")) continue;
      const visivel = !termoNorm
        || buscaLinhaNormalizada(linha).includes(termoNorm);
      linha.hidden = !visivel;
      if (buscando && visivel) visiveis++;
    }
    // Título de grupo (ex.: "Poderes Comuns") some quando todas as
    // seções dele somem no filtro.
    for (const titulo of abaEl.querySelectorAll(".lista-grupo-titulo")) {
      let algumaVisivel = false;
      for (let irmao = titulo.nextElementSibling; irmao; irmao = irmao.nextElementSibling) {
        if (irmao.classList?.contains("lista-grupo-titulo")) break;
        if (irmao.classList?.contains("lista-secao") && !irmao.hidden) { algumaVisivel = true; break; }
      }
      titulo.hidden = buscando && !algumaVisivel;
    }
    const contagem = abaEl.querySelector(".lista-busca-contagem");
    if (contagem) {
      const texto = !buscando ? ""
        : visiveis > 0 ? `${visiveis} ${game.i18n?.localize?.(visiveis === 1 ? "SHINOBI.ResultadoBuscaUm" : "SHINOBI.ResultadosBusca") ?? ""}`.trim()
        : (game.i18n?.localize?.("SHINOBI.NenhumResultadoBusca") ?? "");
      contagem.textContent = texto; // visual imediato a cada tecla
      // Onda 99 — anúncio debounced (600ms) em região sr-only
      // separada: aria-live na contagem falava a cada tecla e a
      // cada re-render que reaplicava o filtro. Mesmo texto não
      // re-anuncia; limpar a busca não anuncia vazio.
      let anuncio = abaEl.querySelector(".lista-busca-anuncio");
      if (!anuncio && typeof document !== "undefined") {
        anuncio = document.createElement("span");
        anuncio.className = "lista-busca-anuncio sr-only";
        anuncio.setAttribute("aria-live", "polite");
        anuncio.setAttribute("aria-atomic", "true");
        contagem.after?.(anuncio);
      }
      clearTimeout(estado._timerAnuncioBusca);
      if (anuncio && texto && texto !== estado._anunciadoBusca) {
        estado._timerAnuncioBusca = setTimeout(() => {
          estado._anunciadoBusca = texto;
          anuncio.textContent = "";
          anuncio.textContent = texto;
        }, 600);
      } else if (!texto) estado._anunciadoBusca = "";
    }
  }

  /**
   * Liga busca e botões de recolher da aba visível (chamado no
   * _onRender; cada elemento novo ganha o listener uma vez, no
   * mesmo padrão do combobox de clã) e reaplica o estado lembrado
   * — é isso que faz o filtro sobreviver ao re-render (editar um
   * campo, trocar de aba e voltar) sem fechar a ficha.
   */
  _ligarListasUsaveis() {
    for (const entrada of this.element?.querySelectorAll(".lista-busca-input") ?? []) {
      const abaEl = entrada.closest(".sheet-body.tab");
      const aba = abaEl?.dataset?.tab;
      if (!abaEl || !aba) continue;
      const estado = this._estadoLista(aba);
      if (entrada.value !== estado.termo) entrada.value = estado.termo;
      if (!entrada.dataset.snsListaLigada) {
        entrada.dataset.snsListaLigada = "1";
        this._ligar(entrada, "input", () => {
          estado.termo = entrada.value;
          this._aplicarLista(abaEl);
        });
        this._ligar(entrada, "keydown", (event) => {
          // Enter não submete o formulário da ficha; Esc limpa.
          if (event.key === "Enter") event.preventDefault();
          else if (event.key === "Escape" && entrada.value) {
            event.preventDefault();
            entrada.value = "";
            estado.termo = "";
            this._aplicarLista(abaEl);
          }
        });
        // Sem name, o campo não é submetido; o change também não
        // pode disparar o submitOnChange (re-render fecharia o
        // foco no meio da digitação).
        this._ligar(entrada, "change", (event) => event.stopPropagation());
      }
      this._aplicarLista(abaEl);
    }
    for (const botao of this.element?.querySelectorAll(".secao-alternar") ?? []) {
      // Onda 114 — disclosure aponta p/ o corpo que recolhe
      // (aria-controls); id único por janela (sufixo da ficha) e
      // sanitizado (categoria pode ter espaço/acento).
      const secaoControle = botao.closest?.(".lista-secao");
      const corpoControle = secaoControle?.querySelector?.(".lista-secao-corpo");
      if (corpoControle && secaoControle.dataset?.secao) {
        corpoControle.id = `sns-secao-${String(secaoControle.dataset.secao)
          .replace(/[^a-zA-Z0-9_-]/g, "-")}-${this._sufixoIdFicha ?? "ficha"}`;
        botao.setAttribute("aria-controls", corpoControle.id);
      }
      if (botao.dataset.snsSecaoLigada) continue;
      botao.dataset.snsSecaoLigada = "1";
      this._ligar(botao, "click", (event) => {
        event.preventDefault();
        const abaEl = botao.closest(".sheet-body.tab");
        const secao = botao.closest(".lista-secao");
        if (!abaEl || !secao) return;
        const estado = this._estadoLista(abaEl.dataset.tab);
        // Onda 108 — buscando, a seção é forçada expandida: o
        // clique não pode recolher em silêncio p/ valer ao limpar.
        if (normalizarBusca(estado.termo)) return;
        const id = secao.dataset.secao;
        if (estado.recolhidas.has(id)) estado.recolhidas.delete(id);
        else estado.recolhidas.add(id);
        this._aplicarLista(abaEl);
      });
    }
  }

  /**
   * v2.17.0/v2.39.0 — Acesso às abas condicionais: Kuchiyose só para
   * quem tem o poder (LB p. 224 — temKuchiyose()) ou é uma
   * invocação; Kugutsu só para quem tem o hijutsu ou a aptidão
   * restrita (H2 p. 85–86 — temKugutsu()) ou é uma marionete. Sem
   * acesso, a aba nem aparece (sem aviso "você não tem").
   */
  /** Controles transitórios não são dado da ficha: o change deles
   * não pode disparar o submitOnChange do form inteiro (perdia a
   * escolha no re-render e gravava a tela por cima). Os nomeados
   * guardam o estado na instância, como o submit já fazia. */
  _ligarTransitoriosFicha() {
    const seletor = '[data-meteoros-mirado], [data-restrita-adquirir], .cla-busca-input, '
      + 'input[data-action="equiparArma"], input[data-action="vestirArmadura"], '
      + '[name="kuchiyoseEspecie"], [name="kuchiyoseQuantidade"], input[data-action="selecionarFichaKuchiyose"], '
      + '[name="kugutsuNome"], [name="kugutsuTamanho"], [name="kugutsuExemplo"]';
    const guardar = (campo) => {
      if (campo.name === "kuchiyoseEspecie") this._kuchiyoseEspecie = campo.value;
      else if (campo.name === "kuchiyoseQuantidade") this._kuchiyoseQuantidade = Math.min(8, Math.max(1, parseInt(campo.value, 10) || 1));
      else if (campo.name === "kugutsuNome") this._kugutsuNome = campo.value;
      else if (campo.name === "kugutsuTamanho") this._kugutsuTamanho = campo.value;
      else if (campo.name === "kugutsuExemplo") this._kugutsuExemplo = campo.value;
    };
    for (const campo of this.element?.querySelectorAll(seletor) ?? []) {
      if (campo.dataset.snsTransitorioLigado) continue;
      campo.dataset.snsTransitorioLigado = "1";
      this._ligar(campo, "change", (event) => { event.stopPropagation(); guardar(campo); });
      if (campo.name) this._ligar(campo, "input", () => guardar(campo));
    }
  }

  _acessoAbas() {
    const eInvocacao = this.actor.type === "invocacao";
    const eMarionete = this.actor.type === "marionete";
    const kuchiyose = typeof this.actor.temKuchiyose === "function" ? this.actor.temKuchiyose() : null;
    const kugutsu = typeof this.actor.temKugutsu === "function" ? this.actor.temKugutsu() : null;
    return {
      eInvocacao, eMarionete, kuchiyose, kugutsu,
      mostrarKuchiyose: eInvocacao || !!kuchiyose,
      mostrarKugutsu: eMarionete || !!kugutsu
    };
  }

  /**
   * v2.39.0/v2.40.0 — Aba ativa válida: a de `tabGroups.primary`,
   * com volta para a Principal se for uma aba removida (atributos —
   * virou Principal —, databook/criacao/combate/configuracoes de
   * versões antigas) ou condicional sem acesso. Corrige
   * `tabGroups` para o _prepareTabs marcar certo.
   */
  _abaAtiva(acesso = this._acessoAbas()) {
    let aba = this.tabGroups?.primary;
    if (!ABAS_FICHA.includes(aba)
      || (aba === "kuchiyose" && !acesso.mostrarKuchiyose)
      || (aba === "kugutsu" && !acesso.mostrarKugutsu)) {
      // v3.17.0 — marionete abre na aba Kugutsu (é arma controlada,
      // H2 p. 85–91; a Principal zerada não é a casa dela).
      aba = acesso.eMarionete ? "kugutsu" : "principal";
      if (this.tabGroups) this.tabGroups.primary = aba;
    }
    return aba;
  }

  /**
   * v2.39.0 — Só header + tabs + a aba ativa renderizam (as outras
   * abas nem preparam contexto). Render parcial explícito
   * (render({parts})) é respeitado — só perde part de aba
   * condicional sem acesso. Um pedido com TODAS as parts é tratado
   * como render completo (é o preenchimento padrão do núcleo).
   */
  _configureRenderOptions(options) {
    const partesExplicitas = options.parts;
    super._configureRenderOptions(options);
    const acesso = this._acessoAbas();
    const ativa = this._abaAtiva(acesso);
    const todas = Object.keys(ShinobiSheet.PARTS);
    const completo = !partesExplicitas
      || (partesExplicitas.length === todas.length && todas.every((p) => partesExplicitas.includes(p)));
    if (completo) {
      options.parts = ["header", "tabs", ativa];
      return;
    }
    options.parts = partesExplicitas.filter((p) =>
      (p !== "kuchiyose" || acesso.mostrarKuchiyose)
      && (p !== "kugutsu" || acesso.mostrarKugutsu)
      // Onda 108 — part de aba que não é a ativa seria removida
      // no _onRender, deixando painel em branco; nem renderiza.
      && (!ABAS_FICHA.includes(p) || p === ativa));
  }

  /**
   * v2.39.0/v2.40.1/v2.40.2 — Troca de aba AUTOSSUFICIENTE.
   *
   * Histórico ao vivo: na v2.39.0 o clique dependia do
   * data-action="tab" do núcleo e não trocava; na v2.40.1 o handler
   * próprio chamava super.changeTab() + this.render() e o reteste
   * mostrou que continuava não trocando (Principal sempre
   * selecionada, sem aviso). Ou seja: algum elo entre o
   * changeTab do núcleo (que procura o nav pela convenção dele —
   * classe "tabs"/data-group do template genérico — e pode abortar
   * antes de gravar tabGroups) e o render() sem parts explícitas
   * quebrava em silêncio nesta ficha, e os testes estáticos não
   * pegavam porque o FakeApp dos testes implementava o changeTab
   * "ideal".
   *
   * A correção não depende de nenhum dos dois elos: grava
   * tabGroups.primary diretamente (é esse estado que _prepareTabs,
   * _abaAtiva e a aba lembrada leem), reflete a troca no DOM na
   * hora (classes/aria-selected — feedback imediato mesmo se o
   * render demorar) e re-renderiza com parts EXPLÍCITAS
   * ["tabs", aba] — o mesmo caminho de render parcial que o
   * atualizarAposDocumento já provou ao vivo. O clique chega por
   * dois caminhos idempotentes: o data-action="trocarAba" e um
   * listener direto nos botões do nav ligado no _onRender (se um
   * dos dois não disparar na versão do núcleo, o outro troca; se
   * os dois dispararem, o segundo encontra anterior === tab e
   * volta sem renderizar de novo). Chamadas adiadas do núcleo
   * (_deferred, durante o primeiro render) só gravam o estado.
   * Aba condicional sem acesso (ou id desconhecido) volta para a
   * Principal — o clique nunca abre uma part que o contexto
   * escondeu. Grupos que não são o "primary" (nenhum hoje) seguem
   * para o núcleo.
   */
  changeTab(tab, group, options = {}) {
    if (group !== "primary") {
      super.changeTab?.(tab, group, options);
      return;
    }
    const acesso = this._acessoAbas();
    if (!ABAS_FICHA.includes(tab)
      || (tab === "kuchiyose" && !acesso.mostrarKuchiyose)
      || (tab === "kugutsu" && !acesso.mostrarKugutsu)) {
      // Onda 129 — mesmo fallback do _abaAtiva: marionete volta
      // p/ Kugutsu, não p/ a Principal zerada dela.
      tab = acesso.eMarionete ? "kugutsu" : "principal";
    }
    const anterior = this.tabGroups?.primary;
    if (!this.tabGroups) this.tabGroups = {};
    this.tabGroups.primary = tab;
    // Reflexo imediato no DOM (o render abaixo confirma com o
    // contexto novo; sem isto, um render que falhasse deixaria o
    // nav marcando a aba velha).
    for (const botao of this.element?.querySelectorAll('.sheet-tabs button[data-tab]') ?? []) {
      const ativa = botao.dataset.tab === tab;
      botao.classList.toggle("active", ativa);
      botao.setAttribute("aria-selected", ativa ? "true" : "false");
      botao.tabIndex = ativa ? 0 : -1;
    }
    for (const secao of this.element?.querySelectorAll('.tab[data-group="primary"]') ?? []) {
      secao.classList.toggle("active", secao.dataset.tab === tab);
    }
    if (options._deferred || !this.rendered) return;
    // Onda 189 — mesma aba mas painel ausente (render anterior
    // falhou/part removida): re-renderiza em vez de ficar em branco.
    if (anterior === tab && !options.force
      && this.element?.querySelector?.(`.tab[data-group="primary"][data-tab="${tab}"]`)) return;
    const corpo = this.element?.querySelector(".sheet-body");
    if (anterior && corpo) this._scrollAba[anterior] = corpo.scrollTop;
    this._restaurarScroll = tab;
    this.render({ parts: ["tabs", tab] });
  }

  /** v2.40.1 — Clique numa aba (data-action="trocarAba"). */
  static #onTrocarAba(event, target) {
    event?.preventDefault?.();
    const aba = target?.dataset?.tab;
    if (aba) this.changeTab(aba, target.dataset.group || "primary", { event });
  }

  /**
   * v2.40.1 — Re-render explícito depois que o documento muda:
   * header (nome, barras, chips), tabs (condicionais podem entrar/
   * sair) e a aba visível (derivados, pontos, totais). A rolagem da
   * aba ativa é lembrada antes e restaurada no _onRender; a aba
   * ativa não muda. Sem isto, a auditoria ao vivo viu derivados
   * velhos até fechar/reabrir a ficha.
   */
  atualizarAposDocumento() {
    if (!this.rendered) return Promise.resolve(this);
    const ativa = this._abaAtiva();
    const corpo = this.element?.querySelector(".sheet-body");
    if (corpo) this._scrollAba[ativa] = corpo.scrollTop;
    this._restaurarScroll = ativa;
    return this.render({ parts: ["header", "tabs", ativa] });
  }

  /**
   * v2.40.1 — Atualização originada nesta ficha: marca o ator para
   * o hook updateActor (main.mjs) não re-renderizar em duplicidade
   * neste cliente e, ao terminar, re-renderiza header/tabs/aba
   * ativa uma vez. Em outros clientes a marca não existe e o hook
   * atualiza a ficha aberta normalmente.
   */
  async _atualizarAtor(dados) {
    // Onda 234 — patch vazio (submit só de readonly/transitório,
    // dispositivo não aplicado) não grava update nem re-renderiza.
    if (!dados || !Object.keys(dados).length) return;
    this.actor._snsAtualizandoPelaFicha = true;
    try {
      await this.actor.update(dados);
    } catch (erro) {
      // Onda 85 — falha de validação não some no console: avisa
      // nomeando o ator e não re-renderiza por cima do erro.
      ui.notifications?.warn(
        `Não foi possível salvar a ficha de ${this.actor.name}: ${erro?.message ?? erro}`);
      return;
    } finally {
      delete this.actor._snsAtualizandoPelaFicha;
    }
    await this.atualizarAposDocumento();
  }

  /** v2.39.0 — Fechar lembra a rolagem da aba ativa (reabrir volta
   * para a mesma aba, na mesma posição). */
  _onClose(options) {
    // Onda 168 — reiniciar (não só fechar): limpa marcas e solta
    // _elementosMarcados; a instância retida não guarda DOM
    // destacado até reabrir, e nó sobrevivente religa ao reabrir.
    this._reiniciarEscopoListeners();
    // Onda 112 — anúncio de busca pendente não dispara em nó
    // destacado depois de fechar (timer segurava a região 600ms);
    // o estado da lista fica p/ reabrir com o mesmo filtro.
    const chaveAtor = this.actor?.uuid ?? this.actor?.id;
    if (chaveAtor)
      for (const [chave, estado] of ShinobiSheet._estadoListas)
        if (chave.startsWith(`${chaveAtor}:`))
          clearTimeout(estado?._timerAnuncioBusca);
    const ativa = this.tabGroups?.primary;
    const corpo = this.element?.querySelector(".sheet-body");
    if (ativa && corpo) {
      this._scrollAba[ativa] = corpo.scrollTop;
      this._restaurarScroll = ativa;
    }
    super._onClose?.(options);
  }

  /**
   * v2.39.0 — Remove part de aba antiga que tenha ficado no DOM na
   * troca de aba e restaura a rolagem lembrada da aba ativa.
   * v2.40.2 — listener direto nos botões do nav de abas (caminho
   * redundante idempotente ao data-action="trocarAba"; ver
   * changeTab) e limite da janela ao viewport na abertura (tela
   * menor que o padrão 1360×820 não abre a ficha cortada).
   * v2.40.5 — O auto-fit de altura por aba (v2.29.0) SAIU: a
   * auditoria de alinhamento viu a janela "pular" de tamanho ao
   * trocar de aba (Principal/Equipamentos ~820px, Poderes/
   * Aptidões/Clã encolhendo para metade). A altura agora é estável
   * entre abas — abre no padrão 1360×820 (limitado ao viewport uma
   * vez) e só muda se o usuário redimensionar; aba curta mostra o
   * fundo da ficha abaixo do conteúdo, sem encolher a janela.
   */
  _onRender(context, options) {
    super._onRender?.(context, options);
    this._reiniciarEscopoListeners();
    tornarMotivoFocavel(this.element);
    ligarGuardaMotivo(this, (motivo) => ui.notifications?.warn(motivo));
    // v2.41.0 (bloco 4) — Classe do modo na raiz da ficha (é ela
    // que esconde .so-editar no Jogar) e listener direto nos
    // botões Jogar/Editar como caminho redundante idempotente ao
    // data-action="alternarModo" (mesmo padrão das abas).
    this.element?.classList?.toggle("modo-jogar", this._modo() === "jogar");
    this.element?.classList?.toggle("modo-editar", this._modo() === "editar");
    for (const botao of this.element?.querySelectorAll(".modo-alternar button[data-modo]") ?? []) {
      if (botao.dataset.snsModoLigado) continue;
      botao.dataset.snsModoLigado = "1";
      this._ligar(botao, "click", (event) => {
        event.preventDefault();
        ShinobiSheet.#onAlternarModo.call(this, event, botao);
      });
    }
    // v2.40.1 — Título da janela acompanha o nome do ator ao
    // renomear (a auditoria viu o título velho depois de salvar).
    const titulo = this.element?.querySelector(".window-title");
    if (titulo && this.actor?.name) titulo.textContent = this.actor.name;
    if (this.options?.window && this.actor?.name) this.options.window.title = this.actor.name;
    const ativa = this._abaAtiva();
    for (const el of this.element?.querySelectorAll('.tab[data-group="primary"]') ?? []) {
      if (el.dataset.tab !== ativa) el.remove();
    }
    // v2.40.2 — Clique de aba por listener direto (redundante ao
    // data-action): cada botão do nav ganha o listener uma vez por
    // elemento (o nav é substituído quando a part "tabs"
    // re-renderiza, e o botão novo ganha o seu). Se o dispatch de
    // data-action também disparar no mesmo clique, o segundo
    // caminho encontra a aba já trocada e volta sem efeito.
    // Onda 151 — id de aba/painel pelo sufixo da JANELA (como o
    // header desde a onda 69): mundo×token do mesmo ator abertos
    // juntos duplicavam id/aria-controls (actor.id é o mesmo).
    const sufixoAba = this._sufixoIdFicha
      ?? String(this.actor?.id ?? "ator").replace(/[^a-zA-Z0-9_-]/g, "");
    const prefixoAba = `sns-aba-`;
    for (const botao of this.element?.querySelectorAll('.sheet-tabs button[data-tab]') ?? []) {
      botao.id = `${prefixoAba}${botao.dataset.tab}-${sufixoAba}`;
      const painel = this.element?.querySelector(
        `.tab[data-group="primary"][data-tab="${botao.dataset.tab}"]`);
      // Onda 76 — aba inativa não tem painel no DOM (removido
      // acima): aria-controls não aponta p/ id inexistente.
      if (painel) botao.setAttribute("aria-controls", `sns-painel-${botao.dataset.tab}-${sufixoAba}`);
      else botao.removeAttribute("aria-controls");
      if (painel) {
        painel.id = `sns-painel-${botao.dataset.tab}-${sufixoAba}`;
        painel.setAttribute("aria-labelledby", botao.id);
      }
      if (botao.dataset.snsAbaLigada) continue;
      botao.dataset.snsAbaLigada = "1";
      this._ligar(botao, "click", (event) => {
        event.preventDefault();
        this.changeTab(botao.dataset.tab, botao.dataset.group || "primary", { event });
      });
      // v3.11.0 — Setas/Home/End só movem o foco (ativação manual,
      // mesmo padrão do fichário); Enter/Espaço no botão troca.
      this._ligar(botao, "keydown", (event) => {
        const botoes = [...this.element.querySelectorAll('.sheet-tabs button[data-tab]')];
        const i = botoes.indexOf(botao);
        const alvo = event.key === "ArrowRight" ? botoes[(i + 1) % botoes.length]
          : event.key === "ArrowLeft" ? botoes[(i - 1 + botoes.length) % botoes.length]
          : event.key === "Home" ? botoes[0]
          : event.key === "End" ? botoes.at(-1) : null;
        if (alvo) {
          event.preventDefault();
          // Onda 204 — roving tabindex acompanha o foco (manual):
          // sem isto o Tab seguinte saía da tablist da aba focada.
          for (const b of botoes) b.tabIndex = b === alvo ? 0 : -1;
          alvo.focus();
        }
      });
    }
    // v3.11.0 — Nome do item é botão real (teclado): o span clicável
    // vira <button> com o mesmo texto/tooltip; o clique delegado
    // abaixo (.item-nome) continua abrindo a ficha do item.
    for (const nome of this.element?.querySelectorAll(
      "li.item[data-item-id] span.item-nome") ?? []) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = nome.className;
      // Onda 177 — a descrição sr-only dentro do span (aptidão)
      // não vira texto visível nem aria-label gigante do botão:
      // ela já vai em aria-description/tooltip abaixo.
      const nomeLimpo = nome.cloneNode?.(true) ?? nome;
      for (const oculto of nomeLimpo.querySelectorAll?.(".sr-only") ?? [])
        oculto.remove();
      // Onda 108 — item sem nome: botão/aria não nascem vazios.
      botao.textContent = nomeLimpo.textContent.trim() || "(sem nome)";
      if (nome.dataset.tooltip) botao.dataset.tooltip = nome.dataset.tooltip;
      if (nome.title) botao.title = nome.title;
      const abrir = game.i18n?.localize?.("SHINOBI.Item.Abrir");
      botao.setAttribute("aria-label",
        `${abrir && abrir !== "SHINOBI.Item.Abrir" ? abrir : "Abrir"} ${botao.textContent}`);
      // Onda 87 — a descrição breve do span (aria-label/tooltip)
      // não some na conversão: vira descrição do botão.
      const descricao = nome.dataset.tooltip
        ?? nome.getAttribute?.("aria-label");
      if (descricao) botao.setAttribute("aria-description", descricao);
      nome.replaceWith(botao);
    }
    // v2.43.2 — Duplo clique na linha do item e clique no nome/ícone
    // abrem a ficha do item (delegação na raiz, uma vez por elemento;
    // botões/inputs da linha mantêm o próprio comportamento).
    if (this.element && !this.element.dataset.snsAbrirItemLigado) {
      this.element.dataset.snsAbrirItemLigado = "1";
      const linhaDoEvento = (event) => event.target?.closest?.("li.item[data-item-id]") ?? null;
      const emControle = (event) => !!event.target?.closest?.("button, input, select, textarea, a, label");
      this._ligar(this.element, "dblclick", (event) => {
        if (emControle(event)) return;
        const linha = linhaDoEvento(event);
        if (linha && this._abrirItemDaLinha(linha.dataset.itemId)) event.preventDefault();
      });
      this._ligar(this.element, "click", (event) => {
        if (!event.target?.closest?.(".item-nome, .item-icone")) return;
        const linha = linhaDoEvento(event);
        if (linha && this._abrirItemDaLinha(linha.dataset.itemId)) event.preventDefault();
      });
    }
    // v2.29.0 — Nome do ator (frente 5): a causa raiz era o <form>
    // aninhado (frente 2) — o submit não recolhia os campos. Como
    // defesa em profundidade, o nome tem salvamento próprio no change:
    // atualiza só o nome no ator, sem quebrar os demais campos. O
    // input mantém name="name" para o submit geral incluí-lo.
    const inputNome = this.element?.querySelector('.charname input[name="name"]');
    if (inputNome && !inputNome.dataset.snsNomeLigado) {
      inputNome.dataset.snsNomeLigado = "1";
      this._ligar(inputNome, "change", async (event) => {
        event.stopPropagation();
        const valor = inputNome.value?.trim() ?? "";
        if (!valor) {
          // Onda 93 — apagar o nome não some em silêncio: restaura
          // o atual e avisa (o change não submete o form).
          inputNome.value = this.actor.name;
          ui.notifications?.warn("Nome não pode ficar vazio.");
        } else if (valor !== this.actor.name) {
          await this._atualizarAtor({ name: valor });
        }
      });
    }
    // v2.40.5 — Clã pesquisável (pedido do usuário: pesquisar o
    // nome do clã para agilizar a seleção): combobox com filtro por
    // digitação sobre a mesma lista do antigo <select> (nomes +
    // referência de página). O valor salvo continua idêntico
    // (system.identidade.cla = nome exato do catálogo, ou "" para
    // "— Sem clã —") e mora no input oculto do formulário; o campo
    // de texto é só busca/exibição (sem name, não é submetido).
    // Teclado: digitar filtra (sem acento/caixa, normalizarBusca),
    // setas movem o destaque, Enter escolhe, Esc cancela e volta o
    // rótulo atual sem mudar o valor. Sair do campo sem escolher
    // também cancela. Escolher salva na hora, como o select fazia
    // (submitOnChange), pelo mesmo caminho do nome.
    const buscaCla = this.element?.querySelector(".cla-busca-input");
    if (buscaCla && !buscaCla.dataset.snsClaLigado) {
      buscaCla.dataset.snsClaLigado = "1";
      const caixa = buscaCla.closest(".cla-busca");
      const lista = caixa?.querySelector(".cla-lista");
      const oculto = caixa?.querySelector('input[type="hidden"]');
      const opcoes = [...(lista?.querySelectorAll(".cla-opcao") ?? [])];
      // Onda 168 — opção normalizada 1× no ligar (antes termo+opção
      // renormalizavam por opção a cada tecla).
      const opcoesNorm = opcoes.map((o) => normalizarBusca(o.textContent));
      // Onda 177 — rótulo salvo fora do dataset: a assinatura de
      // restauração de foco lê dataset, e data-rotulo mudando na
      // escolha fazia o foco pular p/ o campo seguinte no render.
      let rotuloClaAtual = buscaCla.value;
      let destacado = -1;
      const visiveis = () => opcoes.filter((o) => !o.hidden);
      const fechar = () => {
        if (lista) lista.hidden = true;
        buscaCla.setAttribute("aria-expanded", "false");
        buscaCla.removeAttribute("aria-activedescendant");
        destacado = -1;
        for (const o of opcoes) o.classList.remove("destacada");
      };
      const destacar = (indice) => {
        const vis = visiveis();
        if (!vis.length) {
          destacado = -1;
          buscaCla.removeAttribute("aria-activedescendant");
          return;
        }
        destacado = ((indice % vis.length) + vis.length) % vis.length;
        // Onda 99 — destacar ≠ selecionar: aria-selected é o clã
        // SALVO (template/escolher); o destaque vive só na classe +
        // aria-activedescendant. Antes seta reescrevia a seleção e
        // fechar sem escolher deixava o leitor ouvindo clã errado.
        for (const o of opcoes)
          o.classList.toggle("destacada", o === vis[destacado]);
        buscaCla.setAttribute("aria-activedescendant", vis[destacado].id);
        vis[destacado].scrollIntoView?.({ block: "nearest" });
      };
      const filtrar = () => {
        const termo = normalizarBusca(buscaCla.value);
        const rotuloAtual = normalizarBusca(rotuloClaAtual);
        // Sem termo (ou ainda mostrando o clã atual): lista inteira.
        const mostrarTudo = !termo || termo === rotuloAtual;
        // v2.41.0 (bloco 2) — normalizarBusca dobra vogal longa dos
        // dois lados: "hyuga" acha "Hyuuga". Onda 168: termo e
        // opções já normalizados, por tecla só includes.
        opcoes.forEach((o, i) => {
          o.hidden = !mostrarTudo && !opcoesNorm[i].includes(termo);
        });
      };
      const abrir = () => {
        // Onda 93 — no Jogar o campo é readonly focável (ler/copiar
        // o clã); a lista não abre nem escolhe fora do Editar.
        if (!lista || buscaCla.readOnly) return;
        filtrar();
        const vazia = lista.querySelector(".cla-vazia");
        if (vazia) vazia.hidden = visiveis().length > 0;
        lista.hidden = false;
        buscaCla.setAttribute("aria-expanded", "true");
      };
      const cancelar = () => {
        buscaCla.value = rotuloClaAtual;
        fechar();
      };
      const escolher = async (opcao) => {
        if (!opcao || buscaCla.readOnly) return;
        const valor = opcao.dataset.valor ?? "";
        buscaCla.value = opcao.dataset.rotulo ?? valor;
        rotuloClaAtual = buscaCla.value;
        for (const o of opcoes) o.setAttribute("aria-selected", o === opcao ? "true" : "false");
        if (oculto) oculto.value = valor;
        fechar();
        if (valor !== textoSeguro(this.actor.system.identidade?.cla)) {
          await this._atualizarAtor({
            "system.identidade.cla": valor,
            "system.identidade.claId": claIdPorNome(valor) ?? ""
          });
        }
      };
      this._ligar(buscaCla, "focus", () => { abrir(); buscaCla.select?.(); });
      this._ligar(buscaCla, "input", () => {
        abrir();
        // Onda 234 — digitar o nome exato do clã atual mostra a
        // lista inteira (mostrarTudo): destacar o 1º ("Sem clã")
        // fazia o Enter remover o clã. O destaque é o atual.
        const opcaoAtualCla = opcoes.find((o) =>
          o.getAttribute?.("aria-selected") === "true"
          && normalizarBusca(o.dataset.rotulo ?? "") === normalizarBusca(buscaCla.value));
        destacar(opcaoAtualCla ? visiveis().indexOf(opcaoAtualCla) : 0);
      });
      this._ligar(buscaCla, "keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          // Onda 129 — readonly (Jogar): lista não abre, então a
          // seta também não destaca opção oculta nem põe
          // aria-activedescendant apontando p/ ela.
          if (buscaCla.readOnly) return;
          if (lista?.hidden) { abrir(); destacar(event.key === "ArrowDown" ? 0 : visiveis().length - 1); }
          else destacar(destacado + (event.key === "ArrowDown" ? 1 : -1));
        } else if ((event.key === "Home" || event.key === "End") && !lista?.hidden) {
          // Onda 99 — lista aberta: Home/End vão p/ 1ª/última
          // opção (APG combobox); fechada, cursor do texto normal.
          event.preventDefault();
          destacar(event.key === "Home" ? 0 : visiveis().length - 1);
        } else if (event.key === "Enter") {
          // Onda 69 — Enter nunca submete o formulário da ficha;
          // sem destaque (abriu no foco), escolhe o 1º visível.
          event.preventDefault();
          // Onda 234 — Enter sem destaque (só focou) com o rótulo
          // atual na tela só fecha: escolher o 1º visível era
          // "Sem clã" e apagava o clã sem o jogador escolher nada.
          if (!lista?.hidden && destacado < 0
            && normalizarBusca(buscaCla.value) === normalizarBusca(rotuloClaAtual))
            fechar();
          else if (!lista?.hidden) escolher(visiveis()[Math.max(0, destacado)]);
        } else if (event.key === "Escape") {
          if (!lista?.hidden) { event.preventDefault(); cancelar(); }
        }
      });
      this._ligar(caixa, "focusout", (event) => {
        if (!caixa.contains(event.relatedTarget)) cancelar();
      });
      for (const opcao of opcoes) {
        // mousedown (não click): escolher antes de o campo perder o
        // foco, sem o focusout cancelar a escolha no meio.
        this._ligar(opcao, "mousedown", (event) => {
          event.preventDefault();
          escolher(opcao);
        });
      }
    }
    // v2.41.0 (bloco 2) — Listas usáveis: liga busca/colapso da
    // aba visível e reaplica o estado lembrado por ator/aba.
    this._ligarListasUsaveis();
    this._ligarTransitoriosFicha();
    const corpo = this.element?.querySelector(".sheet-body");
    if (corpo && this._restaurarScroll === ativa) {
      corpo.scrollTop = this._scrollAba[ativa] ?? 0;
      this._restaurarScroll = null;
    }
    restaurarFocoJanela(this);
  }

  /** v2.19.0 — Qual imagem o cabeçalho mostra: retrato (false) ou token
   * (true). Estado da sessão, não do banco — o padrão é o retrato. */
  _mostrarToken = false;

  /** Escolha transitória da aba Kuchiyose (espécie/quantidade a invocar) — não é dado da ficha, só da sessão. */
  _kuchiyoseEspecie = "";
  _kuchiyoseQuantidade = 1;

  /** Escolha transitória da aba Kugutsu (exemplo/nome da marionete a criar) — não é dado da ficha, só da sessão. */
  _kugutsuExemplo = "";
  _kugutsuNome = "";
  _kugutsuTamanho = "Média";

  /**
   * v2.39.0 — Contexto base (barato, toda renderização): sistema,
   * mestre, compêndio, config, acesso às abas condicionais e as
   * abas oficiais. O conteúdo de cada aba é preparado em
   * _preparePartContext, só para a part que vai renderizar — editar
   * um campo não prepara mais as 8 abas.
   */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.actor.system;
    // v2.40.1 — O DocumentSheetV2 fornece `document`, não `actor`;
    // o template do cabeçalho lia {{actor.name}} e o campo Nome
    // nascia vazio (e o submit mandava name vazio/undefined,
    // descartando qualquer edição). O ator e o nome vão explícitos.
    context.actor = this.actor;
    // Onda 69 — ids do header únicos por janela: ficha do mundo e
    // do token do mesmo ator abertas juntas não duplicam id
    // (aria-controls/activedescendant/datalist apontavam p/ outra).
    this._sufixoIdFicha ??= `${String(this.id ?? this.actor?.uuid ?? "ficha")
      .replace(/[^a-zA-Z0-9_-]/g, "-")}-${++ShinobiSheet._seqJanelaFicha}`;
    context.sufixoIdFicha = this._sufixoIdFicha;
    context.nomeAtor = this.actor.name ?? "";
    context.system = sys;
    // v2.26.2 — o NC só é editável pelo mestre (o input fica
    // desabilitado para não-mestres; o bloqueio vive em _preUpdate).
    context.isGM = game.user?.isGM ?? false;
    // v2.41.0 (bloco 4) — Modo Jogar/Editar no contexto base: toda
    // part lê o mesmo modo (templates travam campo de construção
    // com {{#if @root.modoJogar}}disabled{{/if}}; botões/pontos
    // somem pela classe .so-editar + .modo-jogar na raiz).
    context.modo = this._modo();
    context.modoJogar = context.modo === "jogar";
    context.modoEditar = context.modo === "editar";
    context.podeEditarModo = this._podeEditarModo();
    // v2.27.0 — sem o módulo do compêndio, a ficha mostra o aviso
    // (o arrastar do compêndio não funciona; o resto funciona).
    context.compendioAusente = !compendioDisponivel();
    context.config = {
      atributos: ATRIBUTOS, habilidades: HABILIDADES_COMBATE, pericias: PERICIAS,
      sociais: ATRIBUTOS_SOCIAIS, ranks: RANKS_JUTSU, elementos: ELEMENTOS,
      clas: CLAS, hijutsus: HIJUTSUS,
      hijutsuDetalhes: HIJUTSU_DETALHES, claDetalhes: CLA_DETALHES,
      livrosFonte: LIVROS_FONTE,
      recursosEspeciais: RECURSOS_ESPECIAIS
    };
    const acesso = this._acessoAbas();
    context.eInvocacao = acesso.eInvocacao;
    context.eMarionete = acesso.eMarionete;
    context.mostrarKuchiyose = acesso.mostrarKuchiyose;
    context.mostrarKugutsu = acesso.mostrarKugutsu;
    // Aba escondida/legada volta para a Principal antes de marcar a ativa.
    this._abaAtiva(acesso);
    context.tabs = this._prepareTabs("primary");
    if (!acesso.mostrarKuchiyose) delete context.tabs.kuchiyose;
    if (!acesso.mostrarKugutsu) delete context.tabs.kugutsu;
    for (const aba of Object.values(context.tabs)) aba.icone = ICONES_ABA[aba.id] ?? "";
    return context;
  }

  /** v2.39.0 — Prepara só a part que vai renderizar (header ou a
   * aba ativa). A part da aba recebe `tab` (id/label/active/cssClass
   * oficiais) para a raiz da seção. */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    switch (partId) {
      case "header": this._prepararHeader(context); break;
      case "principal": this._prepararPrincipal(context); break;
      case "poderes": this._prepararPoderes(context); break;
      case "aptidoes": this._prepararAptidoes(context); break;
      case "equipamentos": this._prepararEquipamentos(context); break;
      case "kuchiyose": this._prepararKuchiyose(context); break;
      case "kugutsu": this._prepararKugutsu(context); break;
    }
    if (context.tabs?.[partId]) context.tab = context.tabs[partId];
    return context;
  }

  /** Hijutsus do ator + efeitos de clã/hijutsu separados em
   * poderes (aba Poderes) e aptidões (aba Aptidões). */
  _efeitosClaHijutsu(context) {
    const sys = this.actor.system;
    // v2.26.2 — Hijutsus do ator: só o ativador (nome, Nv, custo,
    // fonte). O botão Rolar e o bloco "Efeitos (N)" saíram (escopos 5
    // e 6); os efeitos vivem na seção "Poderes de Clã/Hijutsu" da aba
    // Poderes (escopo 14, abaixo) e no HUD.
    context.hijutsus = this.actor.items.filter((i) => i.type === "hijutsu").map((i) => ({
      id: i.id, name: i.name, img: i.img, system: i.system
    }));
    // v2.26.2 — Poderes de Clã/Hijutsu (escopo 14): os efeitos dos
    // hijutsus do ator e os efeitos do clã escolhido, com Rolar e
    // custo de chakra. Sem custo de PP e sem item próprio — só
    // exibição/rolagem. A marcação de efeitos acima do nível do
    // hijutsu continua (como o sistema já fazia). Correção do
    // usuário: efeitos com acao "Aptidão" (ex.: os 4 estágios do
    // Sharingan, LB p. 180–181) NÃO são poderes — vão para a aba
    // Aptidões, grupo Clã/Hijutsu (aptidoesClaHijutsu, abaixo).
    const aptidoesClaHijutsu = [];
    // v2.45.0 — Sem aba Clã/Hijutsu e sem catálogo: só aparece o que
    // o ator POSSUI. Aptidão restrita possuída = item talento (LB
    // p. 29, 55–56); técnica ligada a aptidão (Mangekyou e afins) só
    // com a aptidão e, no Mangekyou, no par escolhido (LB p. 183);
    // ator legado mantém tudo (migração). As não possuídas ficam só
    // no seletor de aquisição do modo Editar (context.restritasAdquiriveis).
    const posse = posseClaHijutsu(this.actor);
    const adquiriveis = [];
    // v2.26.2 — dedupe por id: Maximizar vive em EFEITOS_HIJUTSU
    // ["tensai"] e em EFEITOS_CLA["senju"] (mesma aptidão, LB p. 175)
    // e apareceria duas vezes num ator com Tensai + clã Senju.
    const efeitosVistos = new Set();
    const separarEfeitosClaHijutsu = (origem, tipo, nivel, efeitos, acima) => {
      const aptidoes = [];
      for (const e of efeitos) {
        // v2.26.2 — efeitos com acao "Item" (auditoria do escopo 14:
        // Espadas Super-Vibrantes, Espada de Chakra Branco, Sanshoku
        // no Gan'yaku) são equipamento — não vão para nenhuma das
        // duas seções.
        if ((e.acao ?? "") === "Item") continue;
        if (efeitosVistos.has(e.id)) continue;
        efeitosVistos.add(e.id);
        if (!efeitoClaHijutsuVisivel(e, posse)) {
          if ((e.acao ?? "") === "Aptidão") {
            adquiriveis.push({ id: e.id, nome: e.nome, origem, origemId: tipo === "cla" ? claIdDoAtor(this.actor) : origem, tipo, fonte: e.fonte ?? "" });
          }
          continue;
        }
        if ((e.acao ?? "") === "Aptidão") aptidoes.push({ ...e, acima: acima.includes(e.id) });
      }
      // v2.45.1 — poderes/técnicas não listam na ficha; rolam no HUD.
      if (aptidoes.length > 0) aptidoesClaHijutsu.push({ origem, tipo, nivel, efeitos: aptidoes });
    };
    for (const h of context.hijutsus) {
      const efeitos = efeitosDoItemHijutsu(h);
      if (efeitos.length === 0) continue;
      const acima = efeitosAcimaDoNivel(idHijutsuItem(h), h.system?.nivel ?? 1) ?? [];
      separarEfeitosClaHijutsu(h.name, "hijutsu", h.system?.nivel ?? 1, efeitos, acima);
    }
    const efeitosCla = efeitosDeCla(claIdDoAtor(this.actor));
    if (efeitosCla.length > 0) {
      separarEfeitosClaHijutsu(claNomeDoAtor(this.actor), "cla", null, efeitosCla, []);
    }
    context.aptidoesClaHijutsu = aptidoesClaHijutsu;
    context.restritasAdquiriveis = adquiriveis;
    // v2.45.1 — Par do Mangekyou só na ficha da aptidão (item-sheet).
  }

  /** Recursos especiais/extras junto à fonte (aptidões e/ou hijutsus). */
  _anexarRecursosFonte(context, { aptidoes = null, hijutsus = null } = {}) {
    const sys = this.actor.system;
    // v2.17.0 — Recursos atrelados à fonte (sem seção solta): cada
    // recurso especial e cada recurso extra aparece junto à
    // aptidão/hijutsu/clã que o concede. Fontes (config.mjs,
    // recursosEspeciaisAutomaticos): PS ← talento Suika; PK ← hijutsu
    // Kamijutsu ou talento Shikigami no Mai; Senjutsu ← hijutsu
    // Senjutsu; Kujaku ← clã Hoshigakure ou item Kujaku Myoho;
    // Jiongu ← hijutsu Jiongu. Os extras (RECURSOS_EXTRAS_CONFIG)
    // usam o mesmo sinal da ativação (em + sinal).
    const especiais = typeof this.actor.recursosEspeciaisAtivos === "function"
      ? this.actor.recursosEspeciaisAtivos() : [];
    const especialPorId = new Map(especiais.map((r) => [r.id, {
      ...r, formula: RECURSOS_ESPECIAIS.find((x) => x.id === r.id)?.formula ?? ""
    }]));
    const extrasAtivos = (typeof this.actor.ativacoesAutomaticas === "function"
      ? this.actor.ativacoesAutomaticas().recursosExtras : []).filter((e) => e.ativo);
    const extrasPorFonte = new Map();
    for (const e of extrasAtivos) {
      const chave = `${e.em}:${textoSeguro(e.sinal).toLowerCase()}`;
      if (!extrasPorFonte.has(chave)) extrasPorFonte.set(chave, []);
      extrasPorFonte.get(chave).push(e);
    }
    const normFonte = (s) => textoSeguro(s).toLowerCase();
    // v3.49.0 (Onda 40): id manda; nome só legado/manual sem id.
    const especialDeFonte = (em, nome, item = null) => {
      const n = normFonte(nome);
      if (em === "talento") {
        const id = item ? idAptidaoItem(item) : "";
        if (id === "suika" || (!id && n === "suika")) return especialPorId.get("ps") ?? null;
        if (id.startsWith("shikigamiNoMai") || (!id && n === "shikigami no mai")) return especialPorId.get("pk") ?? null;
        return null;
      }
      if (em === "hijutsu") {
        const porRecurso = { pk: "pk", senjutsu: "senjutsu", jiongu: "jiongu" }[item?.system?.recursoEspecial];
        if (porRecurso) return especialPorId.get(porRecurso) ?? null;
        const id = item ? idHijutsuItem(item) : "";
        const efeito = textoSeguro(item?.system?.efeitoRestritoId);
        if (id === "kamijutsu") return especialPorId.get("pk") ?? null;
        if (id === "senjutsu") return especialPorId.get("senjutsu") ?? null;
        if (id === "jiongu") return especialPorId.get("jiongu") ?? null;
        if (efeito.startsWith("kujakuMyoho") || (!efeito && !id && n === "kujaku myoho")) return especialPorId.get("kujaku") ?? null;
        return null;
      }
      return null;
    };
    const extrasDeFonte = (em, nome) => extrasPorFonte.get(`${em}:${normFonte(nome)}`) ?? [];
    if (aptidoes) for (const a of aptidoes) {
      a.recursoEspecial = especialDeFonte("talento", a.item.name, a.item);
      a.recursosExtras = extrasDeFonte("talento", a.item.name);
    }
    if (hijutsus) for (const h of hijutsus) {
      h.recursoEspecial = especialDeFonte("hijutsu", h.name, h);
      h.recursosExtras = extrasDeFonte("hijutsu", h.name);
    }
    // Recurso do clã (Kujaku ← Hoshigakure) + extras do clã.
    const claNome = textoSeguro(sys.identidade?.cla);
    context.claRecursoEspecial = claIdDoAtor(this.actor) === "hoshigakure"
      ? (especialPorId.get("kujaku") ?? null) : null;
    context.claRecursosExtras = extrasDeFonte("cla", claNome);
  }

  /** Pontos de poder exibidos nas abas Poderes e Aptidões. */
  _pontosPoderes(context) {
    // v2.15.0 — Pontos de poder (totais, gastos, restantes, limite):
    // a conta vive no ator (ShinobiActor.pontosPoderes(), LB p. 20,
    // 56, 84) — antes era duplicada aqui. A ficha só exibe.
    context.pontosPoderes = typeof this.actor.pontosPoderes === "function"
      ? this.actor.pontosPoderes()
      : { totais: 4, gastos: 0, gastosAptidoes: 0, restantes: 4, limite: 2 };
  }

  /**
   * v2.41.0 (bloco 2) — Total de uma habilidade de combate para
   * exibição: o derivado (`valor` = atributo + base + outro,
   * LB p. 35, calculado no prepareDerivedData). Se o derivado
   * ainda não existir (ator recém-criado/migrado antes do primeiro
   * prepare), recalcula a MESMA conta a partir dos campos — nunca
   * um número inventado. Cabeçalho (chips CC/CD/ESQ/LM) e
   * Principal usam este helper: o reteste viu chips em 0 com a
   * Principal em 3 porque cada um tinha um fallback próprio
   * (0 no cabeçalho, 3 na Principal) e o derivado não existia —
   * a causa-raiz era o ReferenceError em tamanhoIdPorNome()
   * derrubando o prepareDerivedData inteiro (config.mjs, bloco 2).
   */
  _valorHabilidade(sys, h) {
    const hab = sys.habilidades?.[h.id];
    // Onda 234 — valor/campo string concatenava ("2"+"3"+"1"=231)
    // e Infinity vazava p/ chip/Principal; número finito ou a
    // conta dos campos com os padrões de sempre.
    const num = (v, padrao) => Number.isFinite(Number(v)) && v !== null && v !== ""
      ? Number(v) : padrao;
    if (hab?.valor !== undefined && hab?.valor !== null
      && Number.isFinite(Number(hab.valor))) return Number(hab.valor);
    return num(sys.atributos?.[h.atributo]?.valor, 0)
      + num(hab?.base, h.base ?? 3) + num(hab?.outro, 0);
  }

  /** Parte "header": retrato/token, Vila/Clã/Hijutsu/Patente/NC/PP e barras. */
  _prepararHeader(context) {
    const sys = this.actor.system;
    // v2.15.0 — Imagem do token (prototypeToken.texture.src); sem
    // token próprio, o Foundry usa o retrato (mesmo fallback dele).
    // v2.29.0 — Fallback defensivo: ator existente com img vazia ou
    // caminho inexistente mostrava a imagem quebrada (o preCreateActor
    // só corrige na criação). O retrato usa actor.img quando não
    // vazio, senão o retrato padrão; o token usa
    // prototypeToken.texture.src → actor.img → retrato padrão.
    const retratoPadrao = "systems/shinobi-no-sho/assets/retrato-padrao.svg";
    const imgAtor = textoSeguro(this.actor.img);
    context.retratoImg = imgAtor ? this.actor.img : retratoPadrao;
    const tokenSrc = textoSeguro(this.actor.prototypeToken?.texture?.src);
    context.tokenImg = tokenSrc || context.retratoImg;
    // v2.29.0 — Cabeçalho: Hijutsu só leitura, derivado dos itens
    // hijutsu arrastados (tiposHijutsu); PP/NC é a taxa do mundo
    // (2 por padrão, LB p. 31; 3/4 opcional, GAS p. 88–89); a
    // patente vazia mostra a patente da tabela por NC como placeholder
    // (só exibição, não grava nada).
    context.hijutsuCabecalho = typeof this.actor.tiposHijutsu === "function"
      ? this.actor.tiposHijutsu().join(", ") : "";
    context.temHijutsuCabecalho = !!context.hijutsuCabecalho;
    // v2.40.1 — Clã é escolha (não somente leitura): o campo virou
    // um <select> com os clãs do catálogo e a opção vazia explícita,
    // em vez de um input com datalist que parecia caixa vazia sem
    // seta. Valor legado fora do catálogo continua selecionável.
    // v2.40.5 — O select virou combobox pesquisável (pedido do
    // usuário): mesma lista, mesmo valor salvo; claAtual é o valor
    // do input oculto e o rótulo inicial do campo de busca.
    const claSalvo = textoSeguro(sys.identidade?.cla);
    // v2.64.0 — exibição derivada: container de clã possuído (ex.:
    // Controle de Caloria → Clã Akimichi) nomeia o cabeçalho mesmo
    // sem identidade.cla gravada; o input oculto guarda só o salvo,
    // p/ o clã não sobreviver à remoção do container.
    // v3.53.0 (Onda 44) — claId manda também no cabeçalho: texto
    // salvo velho/divergente não seleciona clã errado (claNomeDoAtor
    // resolve pelo claId/container; texto só como legado sem id).
    const claAtual = claNomeDoAtor(this.actor) ?? "";
    context.claAtual = claAtual;
    context.claSalvo = claSalvo;
    context.clasCabecalho = CLAS.map((c) => ({ nome: c.nome, fonte: c.fonte, selecionado: c.nome === claAtual }));
    if (claAtual && !context.clasCabecalho.some((c) => c.nome === claAtual)) {
      context.clasCabecalho.unshift({ nome: claAtual, fonte: "", selecionado: true });
    }
    context.semClaSelecionado = !claAtual;
    context.tamanhoForaLista = !TAMANHOS.some((t) => t.nome === sys.tamanho);
    // v2.40.5 — EXP no sempre visível (pedido do usuário): com a
    // regra opcional de mundo ligada, o chip EXP mora no cabeçalho
    // junto dos chips de combate; jogador só lê (input desabilitado
    // no template) e só o mestre modifica — o bloqueio também vive
    // em _preUpdate (documents.mjs), como o do NC. Desligada, nada
    // aparece. O botão Evoluir por EXP acompanha no mesmo chip.
    const cfgHeader = sys.configuracoes ?? {};
    context.expAtiva = typeof this.actor.opcaoAtiva === "function"
      ? this.actor.opcaoAtiva("experienciaOpcional") : !!cfgHeader.experienciaOpcional;
    context.ppPorNC = typeof this.actor.ppPorNC === "function" ? this.actor.ppPorNC() : 2;
    // v2.81.0 — Dígitos do carimbo de NC como imagens separadas.
    context.ncDigitos = String(sys.nivel ?? 4).replace(/\D/g, "").split("");
    context.patentePlaceholder = patentePorNC(sys.nivel ?? 4);
    // v3.16.0 — Patente militar (campo do mestre) separada do nível
    // shinobi derivado do NC (LB p. 28: nível ≠ patente; promoção
    // nunca automática). Ryos total derivado p/ economia assistida.
    context.nivelShinobi = patentePorNC(sys.nivel ?? 4);
    // v3.17.0 — selo do Estudante e modo PdM no cabeçalho.
    context.estudanteAcademia = !!sys.derivados?.estudanteAcademia;
    context.eNpc = this.actor.type === "npc";
    context.pdmModo = sys.pdm?.modo ?? "completo";
    // Onda 204 — modo PdM legado fora das opções ganha opção atual
    // (como tamanho/espécie): sem ela o select mostrava "Completo"
    // e um submit inteiro sobrescrevia o modo salvo.
    context.pdmModoForaLista = !["completo", "simplificado", "capanga"].includes(context.pdmModo);
    // v2.19.0 — Qual imagem o cabeçalho exibe (o interruptor alterna).
    context.mostrarToken = this._mostrarToken;
    // v2.10.0 — Percentual das barras de recurso (só apresentação: o
    // preenchimento da barra é visual; o valor está no texto ATUAL /
    // MÁXIMO e no aria-label. Vitalidade pode ser negativa — trava em 0).
    // Onda 219 — valor/máximo forjado não-numérico virava NaN
    // (width: NaN% na barra); razão não-finita presa a 0..100.
    const pctRecurso = (valor, max) => {
      const v = Number(valor), m = Number(max);
      if (!(m > 0) || Number.isNaN(v) || Number.isNaN(m)) return 0;
      const pct = Math.round((v / m) * 100);
      return Number.isNaN(pct) ? 0 : Math.max(0, Math.min(100, pct));
    };
    context.pctVitalidade = pctRecurso(sys.recursos?.vitalidade?.value ?? 0, sys.recursos?.vitalidade?.max ?? 0);
    // v3.21.0 (Onda 12) — estado do selo do cabeçalho (só visual+texto).
    context.estadoSelo = estadoSeloFicha(sys.recursos?.vitalidade?.value ?? 0,
      sys.recursos?.vitalidade?.max ?? 0);
    context.pctChakra = pctRecurso(sys.recursos?.chakra?.value ?? 0, sys.recursos?.chakra?.max ?? 0);
    context.pctAbsorcao = pctRecurso(sys.recursos?.absorcao?.value ?? 0, sys.recursos?.absorcao?.max ?? 0);
    // Onda 87 — aria-valuenow do meter preso a [min,max] (valor
    // real pode passar do máximo/abaixo do mínimo; o texto
    // aria-valuetext continua com o valor real).
    // Onda 234 — máximo/valor Infinity vazava p/ aria-valuemax/
    // valuenow (meter inválido); não-finito cai no mínimo/0.
    const meter = (valor, min, max) => {
      const maxF = Number.isFinite(Number(max)) ? Number(max) : min;
      const v = Number.isFinite(Number(valor)) ? Number(valor) : 0;
      return Math.max(min, Math.min(Math.max(min, maxF), v));
    };
    const maxMeter = (max, min) =>
      Math.max(min, Number.isFinite(Number(max)) ? Number(max) : 0);
    context.vitalidadeMeter = meter(sys.recursos?.vitalidade?.value, -99,
      sys.recursos?.vitalidade?.max ?? 0);
    context.chakraMeter = meter(sys.recursos?.chakra?.value, 0,
      sys.recursos?.chakra?.max ?? 0);
    context.absorcaoMeter = meter(sys.recursos?.absorcao?.value, 0,
      sys.recursos?.absorcao?.max ?? 0);
    // Onda 204 — aria-valuemax nunca abaixo do aria-valuemin
    // (máximo forjado negativo invalidava o meter).
    context.vitalidadeMaxMeter = maxMeter(sys.recursos?.vitalidade?.max, -99);
    context.chakraMaxMeter = maxMeter(sys.recursos?.chakra?.max, 0);
    context.absorcaoMaxMeter = maxMeter(sys.recursos?.absorcao?.max, 0);
    // v2.40.1 — Marionete não tem Vitalidade/Chakra próprios
    // (H2 p. 89): o cabeçalho mostra a Absorção derivada
    // (atual editável em system.marionete.absorcaoAtual, máximo
    // derivado de Mecanismos/tamanho/conjunto) em vez de barras
    // zeradas que pareciam bug de inicialização.
    const absorcaoMarionete = sys.derivados?.marionete;
    // Onda 234 — marionete antes do 1º prepareDerivedData (sem
    // derivados.marionete) mostrava absorção/meter em branco e o
    // campo atual sem valor; o atual salvo continua editável e o
    // máximo desconhecido é 0 (não inventa máximo).
    context.absorcaoMarionete = absorcaoMarionete ? {
      value: sys.marionete?.absorcaoAtual ?? absorcaoMarionete.absorcaoAtual ?? 0,
      max: absorcaoMarionete.absorcaoMax ?? 0,
      pct: pctRecurso(sys.marionete?.absorcaoAtual ?? absorcaoMarionete.absorcaoAtual ?? 0, absorcaoMarionete.absorcaoMax ?? 0),
      meter: meter(sys.marionete?.absorcaoAtual ?? absorcaoMarionete.absorcaoAtual, 0,
        absorcaoMarionete.absorcaoMax ?? 0),
      maxMeter: maxMeter(absorcaoMarionete.absorcaoMax, 0)
    } : this.actor.type === "marionete" ? {
      value: Number.isFinite(Number(sys.marionete?.absorcaoAtual))
        ? Number(sys.marionete.absorcaoAtual) : 0,
      max: 0, pct: 0, meter: 0, maxMeter: 0
    } : null;
    // v2.40.0 — Resumo de combate do cabeçalho compacto: CC/CD/ESQ/LM
    // + iniciativa/deslocamento sempre visíveis (só leitura — rolar
    // continua na Principal/HUD; os valores são os derivados, sem
    // recalcular nada aqui). A marionete usa o deslocamento dela
    // (derivados.marionete), não o do shinobi.
    context.habilidadesResumo = HABILIDADES_COMBATE.map((h) => ({
      id: h.id, abrev: h.abrev, nome: h.nome, valor: this._valorHabilidade(sys, h)
    }));
    // v2.40.3 — Dureza no resumo sempre visível (pedido do usuário;
    // a aba Identidade saiu do sistema). Valor EFETIVO: o maior
    // entre a derivada (clã/aptidão, derivados.durezaCorpo) e a
    // manual (recursos.dureza, ex.: armadura — editável na
    // Principal, onde fica a conta). Marionete: a dureza de corpo
    // dela (derivados.marionete.durezaCorpo, H2 p. 89–91).
    const durezaDerivada = Number(sys.derivados?.durezaCorpo?.valor) || 0;
    const durezaManual = Number(sys.recursos?.dureza) || 0;
    context.durezaChip = sys.derivados?.marionete
      ? { valor: Number(sys.derivados.marionete.durezaCorpo) || 0, derivada: null, manual: null }
      : { valor: Math.max(durezaDerivada, durezaManual), derivada: durezaDerivada, manual: durezaManual };
    context.iniciativaBonus = sys.derivados?.iniciativaBonus ?? null;
    { const c = sys?.derivados?.iniciativaComposicao;
      context.iniciativaComposicao = c ? `Agilidade ${c.agilidade} + Prontidão ${c.prontidao}`
        + (c.acelerado ? ` + Acelerado ${c.acelerado}` : "")
        + (c.diligente ? ` + Diligente ${c.diligente}` : "")
        + (c.surdo ? ` + Surdo ${c.surdo}` : "") : ""; }
    context.deslocamento = sys.derivados?.marionete?.deslocamento ?? sys.derivados?.deslocamento ?? null;
    // v2.26.2 — pctRecursoExtra saiu com o recurso extra genérico.
    // v2.14.0 — limitePoderPericia saiu do contexto: a única linha que o usava (totais da aba Identidade) foi removida (S5); a função continua usada em pontosPoderes e na validação.
  }

  /** Aba Principal: Atributos, Habilidades, Perícias e Sociais
   * (+ resumo da criação) — a antiga aba Atributos & Perícias,
   * reorganizada em colunas no template (v2.40.0). */
  _prepararPrincipal(context) {
    const sys = this.actor.system;
    // Listas enriquecidas com os valores do Actor — o template itera
    // direto sobre elas, sem `lookup` com caminho (que o Handlebars
    // não resolve).
    // v2.40.2 — A coluna de checkbox "Resistência Maior" saiu da
    // tabela (decisão do usuário). v2.41.0 bloco 3 — a automação
    // vive na aptidão (escolha no item, botão de re-rolagem no
    // chat); aqui o atributo escolhido só ganha o tooltip de
    // origem, sem coluna nova.
    // v3.77.302 — contexto em faixa do schema: cru string/bool/
    // fracionário exibia no input e somava no total da perícia.
    const faixaPrincipal = (v, min, max, padrao = 0) => {
      const n = typeof v === "number" ? v
        : typeof v === "string" && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(v.trim())
          ? Number(v.trim()) : NaN;
      return Number.isFinite(n)
        ? Math.min(max, Math.max(min, Math.trunc(n))) : padrao;
    };
    const rmAtributos = typeof this.actor.atributosResistenciaMaior === "function"
      ? this.actor.atributosResistenciaMaior() : [];
    context.atributos = ATRIBUTOS.map((a) => ({
      ...a, valor: faixaPrincipal(sys.atributos?.[a.id]?.valor, 0, 99),
      limite: faixaPrincipal(sys.atributos?.[a.id]?.limite ?? sys.nivel, 1, 99, 4),
      outro: faixaPrincipal(sys.atributos?.[a.id]?.outro, -9, 9),
      precisao: faixaPrincipal(sys.atributos?.[a.id]?.precisao
        ?? sys.atributos?.[a.id]?.valor, -99, 999),
      resistenciaMaior: rmAtributos.includes(a.id),
      resistenciaMaiorTooltip: rmAtributos.includes(a.id)
        ? `Resistência Maior (${a.nome}): refazer um teste de resistência de ${a.nome} recém-realizado, aceitando a segunda rolagem — botão no chat após rolar (LB p. 76).`
        : ""
    }));
    context.habilidades = HABILIDADES_COMBATE.map((h) => ({
      ...h, base: faixaPrincipal(sys.habilidades?.[h.id]?.base, 1, 5, 3),
      valor: faixaPrincipal(this._valorHabilidade(sys, h), -99, 999),
      outro: faixaPrincipal(sys.habilidades?.[h.id]?.outro, -9, 9)
    }));
    // v2.41.0 bloco 3 — o total da linha é a PRECISÃO de teste
    // (nível + Perito +2 quando comprado para a perícia, LB p. 76);
    // a origem do bônus vai no tooltip e na marca "+2" ao lado.
    const pdmSimplificado = this.actor.type === "npc" && (sys.pdm?.modo ?? "") === "simplificado";
    context.pericias = PERICIAS.filter((p) => this.actor.type === "invocacao" || !p.somenteInvocacao).map((p) => {
      // PdM simplificado (Onda 81): exibição = rolagem, fonte
      // única periciaEfetiva (atributo, LB p. 280–281) — a precisão
      // derivada normal não vaza p/ a tela nem o Perito soma.
      const nivel = pdmSimplificado && typeof this.actor.periciaEfetiva === "function"
        ? this.actor.periciaEfetiva(p.id)
        : pdmSimplificado ? faixaPrincipal(sys.atributos?.[p.atributo]?.valor, 0, 99)
        : faixaPrincipal(sys.pericias?.[p.id]?.valor, -99, 999);
      const peritoBonus = pdmSimplificado ? 0
        : faixaPrincipal(sys.pericias?.[p.id]?.peritoBonus
          ?? (typeof this.actor.bonusPerito === "function" ? this.actor.bonusPerito(p.id) : 0), 0, 2);
      const precisao = pdmSimplificado ? nivel
        : faixaPrincipal(sys.pericias?.[p.id]?.precisao ?? (nivel + peritoBonus), -99, 999);
      return {
        ...p, pontos: faixaPrincipal(sys.pericias?.[p.id]?.pontos, 0, 99),
        valor: precisao, nivel, peritoBonus,
        outro: faixaPrincipal(sys.pericias?.[p.id]?.outro, -9, 9),
        totalTooltip: pdmSimplificado
          ? `Total ${precisao} = atributo (PdM simplificado, LB p. 280–281) — mesmo número da rolagem.`
          : peritoBonus
          ? `Total ${precisao} = nível ${nivel} + ${peritoBonus} de Perito: ${p.nome} (LB p. 76). O +2 é de precisão: não conta para pré-requisitos.`
          : "Total"
      };
    });
    // v2.40.3 — Perícias SEM agrupamento por atributo (pedido do
    // usuário: "dividirmos as perícias por atributos está
    // dificultando a nossa organização"): duas listas, metade em
    // cada coluna da Principal, só para equilibrar a quantidade.
    // Ordem alfabética (a ordem do catálogo PERICIAS, config.mjs)
    // — achar pelo nome, sem títulos de grupo.
    const metadePericias = Math.ceil(context.pericias.length / 2);
    context.periciasA = context.pericias.slice(0, metadePericias);
    context.periciasB = context.pericias.slice(metadePericias);
    context.sociais = ATRIBUTOS_SOCIAIS.map((s) => ({
      ...s, valor: faixaPrincipal(sys.sociais?.[s.id]?.valor, 0, 99)
    }));
    // Testes sociais da planilha (LB p. 53–55).
    context.testesSociais = TESTES_SOCIAIS.map((t) => ({
      ...t, valor: faixaPrincipal(sys.derivados?.testesSociais?.[t.id], -99, 999)
    }));
    // v2.26.2 — a aba Configurações saiu: as regras opcionais são
    // configurações de MUNDO (opcaoAtiva) e os recursos extras
    // aparecem junto à sua fonte (abaixo). O aviso de Yin/Yang que
    // vivia em validarConfiguracoes() mudou para validarCriacao().
    // A Recuperação Acelerada mudou para a aba Identidade (é ação do
    // personagem, não configuração).
    const cfg = sys.configuracoes ?? {};
    context.yinYangAtivo = typeof this.actor.opcaoAtiva === "function"
      ? this.actor.opcaoAtiva("yinYang") : !!cfg.yinYang;
    context.sociaisYinYang = [
      { id: "yin", nome: "Yin", valor: faixaPrincipal(sys.sociais?.yin?.valor, 0, 99) },
      { id: "yang", nome: "Yang", valor: faixaPrincipal(sys.sociais?.yang?.valor, 0, 99) }
    ];
    context.acoesSociaisYinYang = ACOES_SOCIAIS_YIN_YANG.map((a) => ({
      ...a, valor: faixaPrincipal(sys.derivados?.acoesSociais?.[a.id], -99, 999)
    }));
    // v1.5.0 — Shinobi (criação e evolução, LB p. 18–32, 53–55, 126):
    // resumo da criação, validação (só avisa, nunca bloqueia) e a
    // prévia dos pontos ganhos ao subir 1 NC. v2.17.0 — a aba Criação
    // & Evolução foi removida: o resumo vive na aba Atributos (linha
    // de pontos restantes) e na Identidade (evolução, EXP, checklist);
    // os 11 passos da criação vivem no livro (LB p. 18–32), não na ficha.
    context.resumoCriacao = typeof this.actor.resumoCriacao === "function"
      ? this.actor.resumoCriacao()
      : null;
    // v2.40.1 — Invocação e marionete não distribuem pontos como o
    // shinobi (LB p. 226; H2 p. 90): a linha "restam X de Y" só
    // aparece para quem distribui, e uma nota curta explica o
    // desenho em vez de mostrar 0/0 como se fosse erro.
    context.mostrarPontosCriacao = !context.eInvocacao && !context.eMarionete && !!context.resumoCriacao
      && !(this.actor.type === "npc" && (sys.pdm?.modo ?? "completo") !== "completo");
    // v3.17.0 — conferência de criação somente leitura (painel no
    // Editar): checklist do validarCriacao() + resumo; nada escreve.
    context.conferenciaCriacao = typeof this.actor.validarCriacao === "function"
      ? this.actor.validarCriacao() : null;
    context.apresentacaoPdM = typeof this.actor.apresentacaoPdM === "function"
      ? this.actor.apresentacaoPdM() : null;
    context.invocacaoSemPontos = !!sys.derivados?.invocacaoSemPontos;
  }

  /** Aba Poderes: grupos por poder, clã/hijutsu, validações e PP. */
  _prepararPoderes(context) {
    // v2.26.2 — Poderes agrupados por poder (gruposPoderes) + jutsus
    // fora do catálogo (renderização plana de antes). O nível do grupo
    // é o nível do item de poder (escopo 7); sem ele, o maior
    // nível conhecido do grupo (legado).
    context.gruposPoderes = typeof this.actor.gruposPoderes === "function" ? this.actor.gruposPoderes() : [];
    context.poderesForaCatalogo = (typeof this.actor.poderesForaCatalogo === "function" ? this.actor.poderesForaCatalogo() : [])
      .map((item) => ({ id: item.id, name: item.name, img: item.img, system: item.system,
        rolavel: true, rotuloChip: "", tipoSuperficie: "acao",
        custoTexto: item.system?.custoChakra ? `${item.system.custoChakra} Chakra` : "" }));
    // v2.63.2 — técnica restrita POSSUÍDA (item materializado, ex.:
    // Controle de Caloria) aparece em Poderes p/ usar/remover; o
    // catálogo do clã continua fora (decisão v2.45.1).
    // v3.77.249 — ficha consome o descritor central: Rolar só p/
    // ação executável (passiva/modo/defesa/reação = chip plano) e
    // custo é o preview do HUD (nível do grupo), não o bruto do item.
    for (const g of context.gruposPoderes) {
      g.efeitos = (g.efeitos ?? []).map((item) => {
        const efeito = efeitoComumPorId(item.system?.efeitoId ?? "");
        const pv = efeito ? previewUsoPoderComum(efeito, {
          comprado: g.nivel || 1, poderDonoId: g.poderId,
          espirito: this.actor.atributo?.("esp") ?? 0,
          inteligencia: this.actor.atributo?.("int") ?? 0, capacidade: !!this.actor.temTalentoId?.("capacidade"), bonusElementoNatural: bonusElementoNatural(g.poderId, ["elementoNaturalSuiton","elementoNaturalTerra","tubosDeAr","elementoNaturalKaton"].filter((id) => this.actor.temTalentoId?.(id))) }) : null;
        const ap = apresentacaoEfeito(
          efeito ? `sns.efeito.${efeito.poderId}.${efeito.id}` : "",
          { acao: item.system?.acao || efeito?.acao || "" });
        return { id: item.id, name: item.name, img: item.img,
          system: item.system, ...ap,
          custoTexto: pv ? (pv.chakra === null ? "Chakra variável"
            : `Nv ${pv.nivelUsado} · ${pv.chakra} Chakra`) : "" };
      });
    }
    context.tecnicasRestritas = this.actor.items.filter((i) => i.type === "jutsu"
      && textoSeguro(i.system?.efeitoRestritoId)).map((item) => {
        const efeitoId = textoSeguro(item.system?.efeitoRestritoId);
        const origemTipo = textoSeguro(item.system?.origemTipo);
        const origemId = textoSeguro(item.system?.origemId);
        const efeito = efeitoRestritoPorOrigem(origemTipo, origemId, efeitoId);
        const ap = apresentacaoEfeito(
          origemTipo && origemId
            ? `sns.efeito-restrito.${origemTipo}-${origemId}.${efeitoId}` : "",
          { acao: efeito?.acao ?? item.system?.acao ?? "" });
        const pv = efeito ? previewUsoEfeitoRestrito(efeito,
          { comprado: item.system?.nivelComprado ?? efeito.nivel ?? 1 }) : null;
        return { id: item.id, name: item.name, img: item.img,
          system: item.system, ...ap,
          custoTexto: pv ? (pv.chakra === null ? "Chakra variável"
            : `Nv ${pv.nivelUsado} · ${pv.chakra} Chakra`) : "" };
      });
    // v3.77.249 — efeitos restritos possuídos (container + clã sem
    // container) listados na ficha, mesma visibilidade do HUD.
    {
      const posseFicha = posseClaHijutsu(this.actor);
      const grupos = [];
      const montar = (origemNome, origemTipo, origemId, nivelTeto, efeitos, container) => {
        const lista = efeitos.filter((e) => (e.acao ?? "") !== "Item"
          && efeitoClaHijutsuVisivel(e, { ...posseFicha, container }))
          .map((e) => {
            const teto = nivelTeto ?? (typeof e.nivel === "number" ? e.nivel : 1);
            const pv = previewUsoEfeitoRestrito(e, { comprado: teto });
            const custo = pv?.chakra ?? linhasPlanoEfeito(e.id,
              { nivelUsado: pv?.nivelUsado ?? teto }).custoChakra;
            const apFicha = apresentacaoEfeito(
              `sns.efeito-restrito.${origemTipo}-${origemId}.${e.id}`,
              { acao: e.acao ?? "", modoDono: e.id === "baikaNoJutsu" });
            return { id: e.id, nome: e.nome, nivel: e.nivel, acao: e.acao,
              img: e.img ?? null,
              acima: typeof e.nivel === "number" && e.nivel > teto,
              ...apFicha,
              // Lote C2: preview manda no tile; descritor só entra
              // quando o preview não fecha (subações/custo variável).
              custoTexto: custo === null || custo === undefined
                ? (apFicha.custoTexto || "Chakra variável")
                : `Nv ${pv?.nivelUsado ?? teto} · ${custo} Chakra` };
          });
        if (lista.length) grupos.push({ origem: origemNome, origemTipo, origemId, efeitos: lista });
      };
      for (const item of this.actor.items.filter((i) => i.type === "hijutsu")) {
        const origemTipo = textoSeguro(item.system?.claId) ? "cla" : "hijutsu";
        const origemId = textoSeguro(item.system?.claId) || idHijutsuItem(item);
        if (origemId) montar(item.name, origemTipo, origemId,
          item.system?.nivel ?? 1, efeitosDoItemHijutsu(item), item);
      }
      const claIdFicha = claIdDoAtor(this.actor);
      const temContainerCla = this.actor.items.some((i) => i.type === "hijutsu"
        && textoSeguro(i.system?.claId) === claIdFicha);
      if (claIdFicha && !temContainerCla)
        montar(claNomeDoAtor(this.actor), "cla", claIdFicha, null,
          efeitosDeCla(claIdFicha).filter((e) =>
            acessoEfeitoCla(this.actor, claIdFicha, e).liberado), null);
      context.efeitosRestritosFicha = grupos;
    }
    // v3.12.0 — aviso somente leitura das escolhas do container
    // (resolverEscolhasRestrito): órfã/acima do nível aparece, nada
    // é gravado, apagado nem bloqueado por este aviso.
    context.containersRestritos = this.actor.items
      .filter((i) => i.type === "hijutsu")
      .map((item) => {
        const origemTipo = textoSeguro(item.system?.claId) ? "cla" : "hijutsu";
        const origemId = textoSeguro(item.system?.claId)
          || textoSeguro(item.system?.hijutsuId);
        const avisosEscolhasRestrito = origemId
          ? resolverEscolhasRestrito(origemTipo, origemId, {
              nivel: item.system?.nivel ?? 1,
              // Onda 219 — efeitosEscolhidos importado não-array
              // derrubava a aba Poderes inteira no .map.
              escolhas: (Array.isArray(item.system?.efeitosEscolhidos)
                ? item.system.efeitosEscolhidos : [])
                .map((efeitoId) => ({ efeitoId }))
            }).avisos
          : [];
        return { item, avisosEscolhasRestrito };
      });
    this._efeitosClaHijutsu(context);
    // v2.3.0 — Selos de mão (LB p. 86): avisa quando há jutsus com
    // selos na ficha e o ator não pode fazê-los (Amputado, Modo/Forma
    // Bijuu, mãos ocupadas).
    context.validacaoSelos = typeof this.actor.validarSelos === "function"
      ? this.actor.validarSelos()
      : { ok: true, avisos: [] };
    // v2.7.0 — Poderes comuns (LB p. 91–123; GAS p. 48–55): validação
    // de pré-requisitos dos poderes da ficha — só avisa, não bloqueia.
    // (O catálogo de poderes saiu da ficha na v2.15.0: arrasta-se dos
    // compêndios por poder — v2.25.0 separou poderes-comuns em 10 packs.)
    context.validacaoPoderesComuns = typeof this.actor.validarPoderesComuns === "function"
      ? this.actor.validarPoderesComuns()
      : { ok: true, avisos: [] };
    context.supressao = typeof this.actor.supressao === "function" ? this.actor.supressao() : null;
    this._pontosPoderes(context);
  }

  /** Aba Aptidões: grupos por categoria, recursos da fonte e PP. */
  _prepararAptidoes(context) {
    context.talentos = this.actor.items.filter((i) => i.type === "talento");
    this._efeitosClaHijutsu(context);
    // v1.1.0 — Aptidões de Combate: aptidões da ficha
    // enriquecidas com o detalhe, validação de pré-requisitos (só
    // avisa, não bloqueia) e bônus efetivos. O custo em pontos de
    // poder (3 gratuitas; demais, 2 PP — LB p. 20, 56) entra na conta
    // de pontos restantes (ver pontosPoderes abaixo).
    const aptidoesCombate = typeof this.actor.aptidoesCombate === "function"
      ? this.actor.aptidoesCombate()
      : [];
    const detalhePorItem = new Map(aptidoesCombate.map(({ item, detalhe }) => [item.id, detalhe]));
    // v3.12.0 — breakdown somente leitura no tooltip existente:
    // passiva que já soma anuncia o valor atual, sem mudar número.
    const breakdownPorSns = new Map(breakdownPassivas(this.actor,
      typeof this.actor.bonusAptidoes === "function" ? this.actor.bonusAptidoes() : {})
      .map((l) => [l.snsId, l.texto]));
    // v3.19.0 — breakdown restrito somente leitura no mesmo tooltip.
    for (const l of breakdownRestritos(this.actor)) {
      breakdownPorSns.set(l.snsId, l.texto);
      if (!breakdownPorSns.has(`sns.aptidao.${l.efeitoId}`))
        breakdownPorSns.set(`sns.aptidao.${l.efeitoId}`, l.texto);
    }
    context.aptidoes = context.talentos.map((item) => {
      const detalhe = detalhePorItem.get(item.id) ?? null;
      // v2.41.0 bloco 3 — genérica com escolha (LB p. 76): a linha
      // mostra a perícia/atributo escolhido (ou que falta escolher).
      const escolha = resolverEscolhaAptidao(item,
        { parMangekyou: this.actor.system?.claHijutsu?.parMangekyou ?? "" });
      return {
        item, detalhe,
        // v2.97.1 — nivel so em aptidao com mais de um nivel
        // (catalogo nivel2/nivel3); nivel unico nao mostra Nv.
        multinivel: !!(detalhe?.nivel2 || detalhe?.nivel3),
        escolhaTexto: escolha
          ? (escolha.pendente ? "— escolha pendente" : `— ${escolha.nome}`)
          : "",
        preRequisitosTexto: detalhe ? (textoPreRequisitos(detalhe.preRequisitos) || detalhe.preRequisitosTexto || "") : (item.system?.preRequisitos ?? ""),
        nivel2Texto: detalhe?.nivel2 ? textoPreRequisitos(detalhe.nivel2.preRequisitos) : "",
        // v2.26.2 — descrição breve para o tooltip da aptidão
        // (escopo 17): primeira frase do texto do livro, ~200 car.
        descricaoBreve: [descricaoBreve(detalhe?.efeito ?? item.system?.descricao ?? ""),
          detalhe?.id ? breakdownPorSns.get(`sns.aptidao.${detalhe.id}`) : ""]
          .filter(Boolean).join(" ")
      };
    });
    // v2.26.2 — Aptidões agrupadas por categoria do livro (escopo 13):
    // Combate, Manobra, Técnicas, Shinobi, Gerais (LB p. 56–83; GAS
    // p. 23–36 para as novas do GAS; Rashoumon em Shinobi por
    // aproximação — H2 p. 140–141 não atribui categoria), Clã/Hijutsu
    // (efeitos com acao "Aptidão" dos hijutsus/clã do ator, ex.: os 4
    // estágios do Sharingan, LB p. 180–181) e Especiais (as 3 Aptidões
    // Especiais do Tensai: Presa de Prata, Vontade do Fogo, Maximizar —
    // LB p. 155/174/175). Só grupos não vazios. A categoria do item vem
    // do catálogo (detalhe.categoria); itens antigos sem categoria no
    // system usam o detalhe. Desarme Agressivo é caso duplo: aptidão
    // comum de Manobra (LB p. 70) E efeito do hijutsu Samurai — como
    // item aparece em Manobra; como efeito, em Clã/Hijutsu.
    const ESPECIAIS_TENSAI = new Set(["presaDePrata", "vontadeDoFogo", "maximizar"]);
    const ORDEM_GRUPOS_APTIDOES = ["Combate", "Manobra", "Técnicas", "Shinobi", "Gerais", "Especiais", "Outras"];
    const gruposAptidoes = ORDEM_GRUPOS_APTIDOES.map((categoria) => ({ categoria, aptidoes: [] }));
    const grupoPorCategoria = new Map(gruposAptidoes.map((g) => [g.categoria, g]));
    for (const a of context.aptidoes) {
      const categoria = a.detalhe?.categoria
        || (a.item.system?.restrita ? "Clã/Hijutsu" : a.item.system?.categoriaLegada || "");
      // v2.63.3 — Ricardo: sem seção "Restritas" na ficha. A aptidão
      // restrita possuída não é listada (posse/benefício/HUD intactos,
      // gerenciável pelo item/HUD); nada é apagado.
      if (categoria === "Clã/Hijutsu" || a.item.system?.restrita) continue;
      (grupoPorCategoria.get(categoria) ?? grupoPorCategoria.get("Outras"))?.aptidoes.push(a);
    }
    for (const grupo of context.aptidoesClaHijutsu ?? []) {
      for (const e of grupo.efeitos) {
        const entrada = { efeito: { ...e, descricaoBreve: descricaoBreve(e.descricao ?? "") }, origem: grupo.origem, tipo: grupo.tipo, nivel: grupo.nivel, acima: e.acima ?? false };
        // v2.63.3 — efeito restrito do clã/hijutsu também fora da
        // lista (só Especiais do Tensai seguem); benefício/HUD intactos.
        if (ESPECIAIS_TENSAI.has(e.id)) grupoPorCategoria.get("Especiais")?.aptidoes.push(entrada);
      }
    }
    context.gruposAptidoes = gruposAptidoes.filter((g) => g.aptidoes.length > 0);
    // Restritas possuídas fora da lista (decisão v2.63.3): o estado
    // vazio não pode dizer "nenhuma aptidão" com restritas na ficha
    // (teste ao vivo 2026-12-27: "No feats yet" com 5 adquiridas).
    const idsRestritas = new Set();
    for (const a of context.aptidoes)
      if (a.item.system?.restrita || a.detalhe?.categoria === "Clã/Hijutsu")
        idsRestritas.add(a.item.system?.aptidaoId || a.item.id);
    for (const grupo of context.aptidoesClaHijutsu ?? [])
      for (const e of grupo.efeitos) idsRestritas.add(e.id);
    context.aptidoesRestritasPossuidas = idsRestritas.size;
    context.validacaoAptidoes = typeof this.actor.validarAptidoes === "function"
      ? this.actor.validarAptidoes()
      : { ok: true, avisos: [] };
    // v2.18.0 — o resumo "Bônus efetivos das aptidões" saiu da ficha
    // por decisão do usuário; os bônus continuam sendo aplicados
    // (bonusAptidoes(), module/documents.mjs) — só a exibição saiu.
    context.custoAptidoes = typeof this.actor.custoAptidoesPP === "function"
      ? this.actor.custoAptidoesPP()
      : { total: 0, gratuitas: 0, pagas: 0, custo: 0 };
    this._anexarRecursosFonte(context, { aptidoes: context.aptidoes });
      context.metaControle = typeof this.actor.metaControle === "function" ? this.actor.metaControle() : [];
      // v3.20.0 — sentidos possuídos (fonte única {tem,ligado,alcance}).
      context.sentidos = (typeof this.actor.sentidos === "function" ? this.actor.sentidos() : [])
        .filter((s) => s.tem)
        .map((s) => ({ ...s,
          // Onda 151 (pendência 146): desligadoPor manda no
          // rótulo — olfato inconsciente dizia "usar" e o motivo
          // só aparecia depois do clique. Clique/regra intactos.
          rotulo: s.desligadoPor ? `${s.nome} — desligado: ${s.desligadoPor}`
            : s.usavel ? `${s.nome} — usar`
            : `${s.nome} — ${s.ativo ? "ligado" : "desligado"}`,
          alcanceTexto: s.alcance !== null ? `${s.alcance} m` : "alcance não consta" }));
    this._pontosPoderes(context);
    this._prepararClaHijutsu(context);
  }

  /** v2.45.0 — O que vivia na aba Clã/Hijutsu e continua necessário,
   * agora na aba Aptidões: avisos (clã OU hijutsu LB p. 29, Bijuu,
   * Jinchuuriki, Samurai), itens hijutsu possuídos com recurso
   * atrelado, resumos Jinchuuriki/Samurai e recurso do clã. O
   * catálogo de efeitos do clã NÃO entra (decisão do Ricardo). */
  _prepararClaHijutsu(context) {
    context.validacaoHijutsu = typeof this.actor.validarHijutsu === "function"
      ? this.actor.validarHijutsu()
      : { ok: true, avisos: [] };
    // v2.0.0 — Poderes das Bijuus (GAS p. 99–108): validação (Esp 4,
    // toggle, Jinchuuriki, limite de Especiais) — só avisa, não bloqueia.
    context.validacaoBijuu = typeof this.actor.validarPoderesBijuu === "function"
      ? this.actor.validarPoderesBijuu()
      : { ok: true, avisos: [] };
    // v2.1.0 — Jinchuuriki completo (H1 p. 29–52): resumo da Bijuu
    // escolhida (tabela, Controle Total, modos, técnicas, efeitos).
    context.jinchuuriki = typeof this.actor.resumoJinchuuriki === "function"
      ? this.actor.resumoJinchuuriki()
      : { tem: false };
    // v2.5.0 — Samurai completo (H1 p. 75–78): resumo das 9 aptidões
    // restritas (7 da v2.5.0 + 2 de selos da v2.3.0) e restrições.
    context.samurai = typeof this.actor.resumoSamurai === "function"
      ? this.actor.resumoSamurai()
      : { tem: false };
    this._anexarRecursosFonte(context, { hijutsus: context.hijutsus });
  }

  /** Aba Equipamentos: 5 grupos, armas/munições, fogo, ferramentas, compartimentos. */
  _prepararEquipamentos(context) {
    // Onda 189 — Total de Ryos nasce aqui (quem exibe): antes só
    // no header, e a troca de aba (render tabs+aba, sem header)
    // mostrava "Total:  Ryos" em branco.
    const sysEq = this.actor.system;
    context.ryosTotal = typeof this.actor.ryosTotalDerivado === "function"
      ? this.actor.ryosTotalDerivado()
      // Onda 219 — Ryos string (importado) concatenava ("10023").
      : (Number(sysEq.ryos) || 0) + (Number(sysEq.ryosGuardados) || 0);
    // v2.15.0 — Equipamentos enriquecidos com `ehArma` (a caixa
    // "Equipada" só aparece nas armas — ver Golpear).
    // v2.20.0 — Aba dividida como o livro (LB cap. 6; GAS p. 56–60):
    // Armas, Armaduras e Trajes, Itens e Serviços — cada linha exibe
    // inline os dados principais do item (ver resumoEquipamento()).
    // Armas de fogo e ferramentas já tinham seção própria e resumo
    // inline (v1.2.0/v1.3.0). `equipamentos` continua com todos os
    // itens (a conta de compartimentos abaixo usa a lista completa).
    // v3.77.328 — quantidade zero some do inventário (opção do
    // jogo ocultarQuantidadeZero, padrão ligada; desligada volta).
    let ocultarZero = true;
    try { ocultarZero = game.settings.get("shinobi-no-sho", "ocultarQuantidadeZero") !== false; } catch { /* padrão */ }
    const visivelInventario = (item) => !itemQuantidadeZeroOculto(item, ocultarZero);
    context.equipamentos = this.actor.items.filter((i) => i.type === "equipamento").map((item) => ({
      item, ehArma: this.actor.ehArmaCorpoACorpo(item) || this.actor.ehArmaDistancia(item),
      resumo: this.actor.resumoEquipamento(item),
      guardado: itemGuardado(item),
      selado: item.system?.guardadoTipo === "selo" && itemGuardado(item)
    }));
    const grupoEquipamento = (secao) => context.equipamentos.filter((e) => e.resumo.secao === secao && visivelInventario(e.item));
    context.equipamentosArmas = grupoEquipamento("armas");
    const maosFicha = this.actor.maos?.() ?? { esquerda: null, direita: null };
    context.maoEsquerda = maosFicha.esquerda?.name ?? "Livre";
    context.maoDireita = maosFicha.direita?.name ?? "Livre";
    context.equipamentosArmaduras = grupoEquipamento("armaduras");
    context.equipamentosItens = grupoEquipamento("itens");
    // v1.2.0 — Armas de Fogo (GAS p. 56–58): armas da ficha
    // enriquecidas com o detalhe (alcance efetivo, dano, manuseio,
    // carregada/danificada/modificada) e validação (só avisa, não
    // bloqueia). A munição total entra no aviso de falta de munição.
    const bonusArmas = typeof this.actor.bonusArmasFogo === "function" ? this.actor.bonusArmasFogo() : {};
    context.bonusArmasFogo = bonusArmas;
    context.municaoTotal = typeof this.actor.municaoTotal === "function" ? this.actor.municaoTotal() : 0;
    context.armasFogo = typeof this.actor.armasFogo === "function" ? this.actor.armasFogo().filter(visivelInventario).map((item) => {
      const detalhe = typeof this.actor.detalheArmaFogo === "function" ? this.actor.detalheArmaFogo(item) : null;
      return {
        item, detalhe,
        alcanceEfetivo: typeof this.actor.alcanceEfetivoArmaFogo === "function" ? this.actor.alcanceEfetivoArmaFogo(item) : 0,
        danoArma: typeof this.actor.danoArmaArmaFogo === "function" ? this.actor.danoArmaArmaFogo(item) : 0,
        danoBase: typeof this.actor.danoBaseDistanciaArmaFogo === "function" ? this.actor.danoBaseDistanciaArmaFogo(item) : 0,
        cdEfetiva: typeof this.actor.cdEfetivaArmaFogo === "function" ? this.actor.cdEfetivaArmaFogo(item) : 0,
        carregada: item.system?.carregada === true || item.system?.carregada === "true",
        danificada: item.system?.danificada === true || item.system?.danificada === "true",
        modificada: item.system?.modificada === true || item.system?.modificada === "true"
      };
    }) : [];
    context.validacaoArmasFogo = typeof this.actor.validarArmasFogo === "function"
      ? this.actor.validarArmasFogo()
      : { ok: true, avisos: [] };
    // v2.29.0 — Aba Equipamentos em 5 grupos (Armas, Armaduras,
    // Consumíveis, Utilitários, Munições): a divisão fina
    // Simples/Marciais → categorias era SÓ para o compêndio e para os
    // dados (pré-requisitos de aptidão) — na ficha, as armas vão
    // todas numa lista só. `armas`: equipamentos de seção "armas"
    // exceto categoria "Munição" (flechas/virotes) + armas de fogo.
    // `municoes`: categoria "Munição" + munição de fogo (seção
    // "armasFogo", tipo "munição"). A Manopla é tipo "Armadura" no
    // dado e cai em Armaduras pela secaoEquipamento (o livro a lista
    // como arma leve — caso a observar).
    context.armas = [
      ...context.equipamentosArmas.filter((e) => (e.item.system?.categoria ?? "") !== "Munição").map((e) => ({ ...e, ehFogo: false, ehMunicao: false })),
      ...context.armasFogo.map((f) => ({ ...f, ehFogo: true, ehMunicao: false, resumo: null }))
    ];
    context.municoes = [
      ...context.equipamentosArmas.filter((e) => (e.item.system?.categoria ?? "") === "Munição").map((e) => ({ ...e, ehFogo: false, ehMunicao: true })),
      // Onda 234 — munição de fogo pelo id do catálogo (o texto
      // `tipo` é editável na ficha do item; editado, a munição
      // sumia de todas as seções). Texto só como legado sem id.
      ...context.equipamentos.filter((e) => visivelInventario(e.item) && e.resumo?.secao === "armasFogo"
        && (armaFogoPorId(e.item.system?.armaFogoId ?? "")?.tipo === "municao"
          || textoSeguro(e.item.system?.tipo).toLowerCase() === "munição")).map((e) => ({ ...e, ehFogo: true, ehMunicao: true }))
    ];
    // v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
    // LB p. 130, 134–135): ferramentas da ficha enriquecidas
    // com o detalhe (alcance efetivo, ação efetiva) e validação (só
    // avisa, não bloqueia). A quantidade do item é o estoque.
    const bonusFerramentas = typeof this.actor.bonusFerramentas === "function" ? this.actor.bonusFerramentas() : {};
    context.bonusFerramentas = bonusFerramentas;
    context.ferramentas = typeof this.actor.ferramentas === "function" ? this.actor.ferramentas().filter(visivelInventario).map((item) => {
      const detalhe = typeof this.actor.detalheFerramenta === "function" ? this.actor.detalheFerramenta(item) : null;
      return {
        item, detalhe,
        alcanceEfetivo: typeof this.actor.alcanceEfetivoFerramenta === "function" ? this.actor.alcanceEfetivoFerramenta(item) : 0,
        acaoEfetiva: typeof this.actor.acaoEfetivaFerramenta === "function" ? this.actor.acaoEfetivaFerramenta(item) : (detalhe?.acao ?? "")
      };
    }) : [];
    context.validacaoFerramentas = typeof this.actor.validarFerramentas === "function"
      ? this.actor.validarFerramentas()
      : { ok: true, avisos: [] };
    // Onda 234 — equipamento cuja seção não tem lista (armaFogoId/
    // ferramentaId fora do catálogo: armasFogo()/ferramentas() só
    // listam o conhecido) sumia da aba sem caminho p/ editar/
    // remover, mas contava compartimentos. Órfão cai em Itens.
    {
      const exibidos = new Set([...context.armas, ...context.equipamentosArmaduras,
        ...context.equipamentosItens, ...context.ferramentas, ...context.municoes]
        .map((e) => e.item.id));
      context.equipamentosItens = [...context.equipamentosItens,
        ...context.equipamentos.filter((e) => !exibidos.has(e.item.id) && visivelInventario(e.item))];
    }
    // Compartimentos (LB p. 127): conta única em
    // resumoCompartimentos (config.mjs) — a mesma que aplica
    // -3 m/excedente no deslocamento derivado e -1/excedente na
    // precisão de mobilidade/Força/Agilidade (v3.77.317; antes a
    // penalidade era só exibida aqui).
    context.compartimentos = resumoCompartimentos(
      [...(this.actor.items ?? [])],
      { forca: this.actor?.atributo?.("for") ?? 0 });
    // Decisão 7 — aba própria por item que concede compartimento
    // (derivada dos itens: arrastar p/ ficha cria a aba). Guardável
    // = equipamento comum ainda solto (recipiente não entra em
    // recipiente); conteúdo continua nas seções normais também.
    context.abasCompartimento = abasCompartimento(
      [...(this.actor.items ?? [])],
      { dispositivos: this.actor.system?.marionete?.dispositivos ?? [],
        tamanhoMarionete: this.actor.system?.marionete?.tamanho ?? "Média",
        nivelFuuinjutsu: nivelFuuinjutsuDoAtor(this.actor) })
      .filter((aba) => {
        const recipiente = this.actor.items.get(aba.itemId);
        // Aba virtual (estômago/arsenal/dispositivo) não tem item.
        return !recipiente || visivelInventario(recipiente);
      });
    const recipientesVivos = new Set(
      context.abasCompartimento.map((aba) => aba.itemId));
    // Ricardo 2026-12-28 — Guardar/Retirar moram na linha do
    // próprio item; a seção do recipiente só lista o conteúdo.
    // (Antes cada seção repetia o mesmo seletor de itens.)
    // Guardável = equipamento comum ainda solto (recipiente não
    // entra em recipiente); já guardado mostra Retirar; órfão
    // (recipiente apagado pelo mestre) volta a guardável.
    const soSelo = context.abasCompartimento.length > 0
      && context.abasCompartimento.every((aba) => aba.tipo === "selo");
    const tipoRecipiente = new Map(context.abasCompartimento
      .map((aba) => [aba.itemId, aba.tipo]));
    const anotarGuardar = (lista) => {
      for (const e of lista ?? []) {
        const recipienteId = e.item.system?.compartimentoId ?? "";
        e.recipienteGuardado = recipientesVivos.has(recipienteId)
          ? recipienteId : "";
        e.retirarSelado = tipoRecipiente.get(e.recipienteGuardado)
          === "selo";
        e.guardavel = !e.recipienteGuardado
          && context.abasCompartimento.length > 0
          && visivelInventario(e.item)
          && !ehItemCompartimento(e.item);
        e.guardarSelado = soSelo;
      }
    };
    anotarGuardar(context.armas);
    anotarGuardar(context.equipamentosArmaduras);
    anotarGuardar(context.equipamentosItens);
    anotarGuardar(context.ferramentas);
    anotarGuardar(context.municoes);
    // Carga em kg (LB p. 33): derivado do ator manda; sem derivado
    // (stub), mesma conta pura com a Força da ficha.
    context.carga = this.actor.system?.derivados?.carga
      ?? resumoCargaKg([...(this.actor.items ?? [])],
        this.actor?.atributo?.("for") ?? 0,
        this.actor.system?.derivados?.tamanho?.baseId ?? "medio");
  }

  /** Aba Kuchiyose. */
  _prepararKuchiyose(context) {
    const sys = this.actor.system;
    // v1.6.0 — Kuchiyose (LB p. 224–232; GAS p. 46–47; H1; H2): catálogo
    // de espécies, poder do invocador, invocações vinculadas e
    // validação da ficha da invocação (só avisa, nunca bloqueia).
    context.eInvocacao = this.actor.type === "invocacao";
    context.especiesKuchiyose = ESPECIES_KUCHIYOSE;
    // Onda 189 — espécie salva fora do catálogo (legado) ganha
    // opção atual no select, como tamanho/slot: sem ela o select
    // mostrava "escolha" e um submit inteiro apagava a espécie.
    context.especieForaLista = !!textoSeguro(sys.kuchiyose?.especie)
      && !ESPECIES_KUCHIYOSE.some((e) => e.id === sys.kuchiyose.especie);
    context.kuchiyose = typeof this.actor.temKuchiyose === "function" ? this.actor.temKuchiyose() : null;
    context.especieKuchiyose = typeof this.actor.especieKuchiyose === "function" ? this.actor.especieKuchiyose() : null;
    const selecionadas = new Set(typeof this.actor.selecaoKuchiyoseIds === "function" ? this.actor.selecaoKuchiyoseIds() : []);
    context.invocacoes = (typeof this.actor.fichasInvocacaoSistema === "function" ? this.actor.fichasInvocacaoSistema() : []).map((a) => ({
      id: a.id, name: a.name, nc: a.system?.nivel ?? 4, selecionada: selecionadas.has(a.id),
      especieNome: especiePorId(a.system?.kuchiyose?.especie ?? "")?.nome ?? ""
    }));
    context.validacaoKuchiyoseFicha = typeof this.actor.validarKuchiyoseFicha === "function"
      ? this.actor.validarKuchiyoseFicha()
      : { ok: true, avisos: [] };
    context.usosKuchiyoseRestantes = typeof this.actor.usosKuchiyoseRestantes === "function"
      ? this.actor.usosKuchiyoseRestantes()
      : 0;
    context.danoCorpoACorpo = this.actor.type === "invocacao" ? (sys.derivados?.danoCorpoACorpo ?? 0) : null;
    // Onda 204 — transitório stale (outra janela/legado) normaliza
    // p/ o que o select mostra: espécie sumida não fica invisível
    // na instância e quantidade fora da faixa não diverge da tela.
    if (!ESPECIES_KUCHIYOSE.some((e) => e.id === this._kuchiyoseEspecie))
      this._kuchiyoseEspecie = "";
    this._kuchiyoseQuantidade = Math.min(8, Math.max(1,
      Math.trunc(Number(this._kuchiyoseQuantidade) || 1)));
    // NC máx. e custo da invocação escolhida na aba (só no invocador).
    if (context.kuchiyose) {
      const especieSel = especiePorId(this._kuchiyoseEspecie ?? "");
      context.kuchiyoseQtdMaxima = especieSel ? quantidadeMaximaKuchiyose(especieSel) : 2;
      // Onda 219 — trocar p/ espécie de teto menor deixava a
      // quantidade acima do max do input (tela/NC/invocar com
      // número que a espécie não permite); prende ao teto dela.
      if (especieSel)
        this._kuchiyoseQuantidade = Math.min(context.kuchiyoseQtdMaxima,
          this._kuchiyoseQuantidade);
      context.kuchiyoseEspecieId = this._kuchiyoseEspecie ?? "";
      context.kuchiyoseQuantidade = this._kuchiyoseQuantidade ?? 1;
      context.kuchiyoseEspecieSel = especieSel;
      context.kuchiyoseNcMaximo = especieSel ? ncMaximoKuchiyose(context.kuchiyose.nivel, this._kuchiyoseQuantidade ?? 1, especieSel) : null;
      context.kuchiyoseCusto = custoChakraKuchiyose(context.kuchiyose.nivel);
    }
    // Detalhe da espécie com nomes de perícias/atributos resolvidos.
    const especieDetalhe = (esp) => esp ? {
      ...esp,
      periciasNomes: esp.pericias.map((id) => PERICIAS.find((p) => p.id === id)?.nome ?? id),
      atributosNomes: esp.atributosPrincipais.map((id) => ATRIBUTOS.find((a) => a.id === id)?.nome ?? id)
    } : null;
    context.especieKuchiyoseDetalhe = context.eInvocacao
      ? especieDetalhe(context.especieKuchiyose)
      : especieDetalhe(context.kuchiyoseEspecieSel);
    // v2.9.0 — Voo da invocação (LB p. 53; p. 270–271): altura = Agilidade,
    // fora de combate +10 m (derivados.voo de InvocacaoData).
    context.vooInvocacao = context.eInvocacao ? (this.actor.system?.derivados?.voo ?? null) : null;
  }

  /** Aba Kugutsu. */
  _prepararKugutsu(context) {
    const sys = this.actor.system;
    // v1.7.0 — Kugutsu (H2 p. 85–103; planilha, aba KUGUTSU): exemplos
    // do livro, resumo do marionetista, marionetes vinculadas e
    // validação (só avisa, nunca bloqueia). Desde a v2.16.0 o catálogo
    // de dispositivos vive no módulo do compêndio (compendium/packs/dispositivos-kugutsu.db)
    // — a ficha não expõe mais a lista (o fluxo é arrastar do compêndio).
    context.eMarionete = this.actor.type === "marionete";
    context.marionetesExemplo = MARIONETES_EXEMPLO;
    context.kugutsu = typeof this.actor.temKugutsu === "function" ? this.actor.temKugutsu() : null;
    context.resumoKugutsu = typeof this.actor.resumoKugutsu === "function" ? this.actor.resumoKugutsu() : null;
    context.aptidoesKugutsu = typeof this.actor.aptidoesKugutsu === "function" ? this.actor.aptidoesKugutsu() : [];
    context.validacaoKugutsuFicha = typeof this.actor.validarKugutsuFicha === "function"
      ? this.actor.validarKugutsuFicha()
      : { ok: true, avisos: [] };
    context.validacaoMarioneteFicha = typeof this.actor.validarMarioneteFicha === "function"
      ? this.actor.validarMarioneteFicha()
      : { ok: true, avisos: [] };
    // Onda 204 — idem Kuchiyose: exemplo/tamanho stale e nome
    // não-string normalizam p/ o que a tela mostra (antes o select
    // dizia Pequena/sem exemplo e o criar usava Média/avisava).
    if (!MARIONETES_EXEMPLO.some((m) => m.id === this._kugutsuExemplo))
      this._kugutsuExemplo = "";
    if (!["Pequena", "Média", "Grande"].includes(this._kugutsuTamanho))
      this._kugutsuTamanho = "Média";
    this._kugutsuNome = textoSeguro(this._kugutsuNome);
    context.kugutsuExemploId = this._kugutsuExemplo;
    context.kugutsuNome = this._kugutsuNome;
    context.kugutsuTamanho = this._kugutsuTamanho;
    context.marionetes = (context.resumoKugutsu?.marionetes ?? []).map((a) => ({
      id: a.id, name: a.name,
      tamanho: a.system?.marionete?.tamanho ?? "Média",
      absorcaoAtual: a.system?.marionete?.absorcaoAtual ?? 0,
      absorcaoMax: a.system?.derivados?.marionete?.absorcaoMax ?? 0,
      conectada: a.system?.marionete?.conectada ?? false,
      conjuntoAkahigi: a.system?.marionete?.conjuntoAkahigi ?? false
    }));
    context.marioneteTamanhoForaLista = !["Pequena", "Média", "Grande"].includes(sys.marionete?.tamanho);
    context.dispositivosMarionete = dispositivosSeguros(this.actor).map((d) => ({
      ...d, detalhe: dispositivoKugutsuPorId(d.id ?? ""),
      slotForaLista: !["Leve", "Padrão", "Pesado"].includes(d.slot)
    }));
    context.derivadosMarionete = sys.derivados?.marionete ?? null;
  }


  /** Teste de atributo: 2d8 + Precisão do atributo (LB p. 248). */
  static async #onRollAtributo(event, target) {
    const id = target.dataset.atributo;
    // Onda 189 — id desconhecido (dispatch stale/forjado) não rola.
    const nome = ATRIBUTOS.find((a) => a.id === id)?.nome;
    if (!nome) return;
    // v1.6.0 — Baixo Intelecto (H1 p. 8; H2 p. 27, 35, 106): a invocação
    // falha automaticamente em qualquer teste de Inteligência.
    if (id === "int" && this.actor.falhaAutomaticaInteligencia?.()) {
      await this.actor.postarFalhaInteligencia(nome);
      return;
    }
    // v2.41.0 bloco 3 — rollAtributo oferece o botão da Resistência
    // Maior (LB p. 76) quando o atributo é o escolhido na aptidão.
    if (typeof this.actor.rollAtributo === "function") await this.actor.rollAtributo(id);
    else await this.actor.rollTeste(this.actor.precisaoAtributo(id), nome);
  }

  /** Teste social da planilha: 2d8 + Atuação / Mudar Atitude (LB p. 53–55). */
  static async #onRollSocial(event, target) {
    const id = target.dataset.social;
    // Onda 204 — ações Yin/Yang (Principal) também rolam por aqui;
    // a guarda da onda 189 só conhecia TESTES_SOCIAIS e as matou.
    const teste = TESTES_SOCIAIS.find((t) => t.id === id)
      ?? ACOES_SOCIAIS_YIN_YANG.find((t) => t.id === id);
    if (!teste) return; // onda 189: id desconhecido não rola
    await this.actor.rollTesteSocial(id, teste.nome);
  }

  /**
   * Teste de perícia: 2d8 + nível da perícia (LB p. 248).
   * Perícia treinada [x] só pode ser usada com pelo menos 1 ponto gasto
   * (LB p. 35) — o botão bloqueia e avisa, em vez de rolar errado.
   */
  static async #onRollPericia(event, target) {
    const id = target.dataset.pericia;
    const per = PERICIAS.find((p) => p.id === id);
    if (!per) return; // onda 189: id desconhecido não rola
    // v1.6.0 — Baixo Intelecto: falha automática em perícias de
    // Inteligência (tubarão, aranha, doki, desenho).
    if (per?.atributo === "int" && this.actor.falhaAutomaticaInteligencia?.()) {
      await this.actor.postarFalhaInteligencia(per.nome);
      return;
    }
    const pontos = this.actor.system.pericias?.[id]?.pontos ?? 0;
    // v1.6.0 — a invocação NÃO distribui pontos de perícia (LB p. 226):
    // a exigência de 1 ponto em perícia treinada não vale para ela.
    if (per?.treinada && pontos < 1 && this.actor.type !== "invocacao") {
      ui.notifications.warn(`${per.nome} é uma perícia treinada — precisa de ao menos 1 ponto gasto para ser usada (LB p. 35).`);
      return;
    }
    // v2.26.0 — a perícia efetiva inclui a penalidade de armadura
    // (Acrobacia, Atletismo, Escapar e Furtividade — LB p. 135–136).
    await this.actor.rollPericia(id, { label: per?.nome ?? id });
  }

  /** Teste de habilidade de combate: 2d8 + CC/CD/ESQ/LM (LB p. 248). */
  static async #onRollHabilidade(event, target) {
    const id = target.dataset.habilidade;
    const nome = HABILIDADES_COMBATE.find((h) => h.id === id)?.nome;
    if (!nome) return; // onda 189: id desconhecido não rola
    await this.actor.rollTeste(this.actor.habilidade(id), nome);
  }

  static async #onAlternarMetaControle(event, target) {
    await this.actor?.alternarMetaControle(target.dataset.metaId, target.dataset.opcao || null);
    // Onda 189 — part de aba não ativa é filtrada no render;
    // fora das Aptidões nada a re-renderizar aqui.
    if (this._abaAtiva() === "aptidoes") this.render({ parts: ["aptidoes"] });
  }
  // v3.20.0 — sentidos (fonte única): ligar/desligar ou usar olfato
  // (Shift = ambiente forte, Dif 30); custo/alcance são do ator.
  static async #onAlternarSentido(event, target) {
    await this.actor?.alternarSentido(target.dataset.snsId,
      { ambienteForte: !!event?.shiftKey });
    this.render({ parts: ["aptidoes", "header"] });
  }
  static async #onAlternarAlcanceSentido(event, target) {
    await this.actor?.alternarAlcanceSentido(target.dataset.snsId);
    this.render({ parts: ["aptidoes", "header"] });
  }
  static async #onAlternarSupressao() {
    await this.actor?.alternarSupressao();
    this.render({ parts: ["aptidoes", "header"] });
  }
  static async #onUsarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    // v2.36.0 — Meteoros mirado (LB p. 108): mesma caixa do HUD, na
    // linha do item na aba Poderes.
    const meteorosMirado = !!target.closest(".item")?.querySelector("[data-meteoros-mirado]")?.checked;
    if (item) await item.usar({ meteorosMirado, abrirOpcoesUso: !!event?.shiftKey });
  }

  /** v3.77.249 — efeito restrito da ficha Poderes: mesmo executor
   * do HUD (gate escolha/nível/aptidão no ator). */
  static async #onUsarEfeitoClaHijutsu(event, target) {
    const res = await this.actor.usarEfeitoClaHijutsu(
      target.dataset.efeitoId ?? "", { abrirOpcoesUso: !!event?.shiftKey });
    if (res && !res.ok && res.motivo) ui.notifications?.warn(res.motivo);
  }

  /** v2.41.0 (bloco 1) — Abre a ficha do efeito escolhido de clã/hijutsu (mesma moldura da ficha de item; o efeito não é item arrastável). */
  static #onAbrirEfeitoClaHijutsu(event, target) {
    abrirFichaEfeitoClaHijutsu({
      actor: this.actor,
      origemTipo: target.dataset.origemTipo ?? "",
      origemNome: target.dataset.origem ?? "",
      efeitoId: target.dataset.efeitoId ?? ""
    });
  }

  /** v2.45.0 — Adquire aptidão restrita do próprio clã/hijutsu (modo
   * Editar): cria o item talento possuído (comprada/grátis conforme
   * LB p. 55–56; PP pela conta de sempre, custoAptidoesPP). O mestre
   * administra o acesso — pré-requisitos só avisam, como no resto. */
  static async #onAdquirirRestrita(event, target) {
    if (!this._exigeEditar()) return;
    const seletor = this.element?.querySelector("[data-restrita-adquirir]");
    const valor = seletor?.value ?? "";
    if (!valor) { ui.notifications.warn("Escolha a aptidão restrita para adquirir."); return; }
    const [origemTipo, origem, efeitoId] = valor.split("|");
    const itemOrigem = origemTipo === "cla" ? null : origemRestritaDoItem(this.actor.items, origem);
    const efeitos = origemTipo === "cla" ? efeitosDeCla(origem) : efeitosDoItemHijutsu(itemOrigem ?? origem);
    const efeito = efeitos.find((e) => e.id === efeitoId);
    if (!efeito) { ui.notifications.warn("Aptidão restrita não encontrada no catálogo."); return; }
    // Onda 177 — seletor stale (outra janela mexeu no ator):
    // origem/clã que não é mais do ator e restrita já possuída
    // não adquirem de novo por esta janela velha.
    if (origemTipo === "cla" ? claIdDoAtor(this.actor) !== origem : !itemOrigem) {
      ui.notifications.warn("A origem desta aptidão restrita não está mais na ficha — confira antes de adquirir.");
      return;
    }
    if ([...(this.actor.items ?? [])].some((i) => i.type === "talento"
      && idAptidaoItem(i) === efeito.id)) {
      ui.notifications.warn(`${efeito.nome}: o personagem já possui esta aptidão — duplicata bloqueada.`);
      return;
    }
    await this.actor.createEmbeddedDocuments("Item", [{
      name: efeito.nome, type: "talento", img: efeito.img ?? undefined,
      system: {
        restrita: true, aptidaoId: efeito.id,
        traits: traitsRestrito({ origemTipo, origemId: origem, efeito }),
        fonte: efeito.fonte ?? "", nivel: efeito.nivel ?? 1,
        preRequisitos: efeito.preRequisitos ?? [],
        descricao: efeito.descricao ?? ""
      }
    }]);
    ui.notifications.info(`${efeito.nome} adquirida — aptidão restrita possuída (LB p. 55–56).`);
  }

  static #onEditarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (item) item.sheet.render({ force: true });
  }

  /** v2.96.0 — Quantidade rapida (-/+) na aba Equipamentos
   * (pedido Ricardo: fica aqui, nao na ficha da arma). Piso 0. */
  static async #onAjustarQuantidade(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    // Onda 108 — delta só ±1 e teto 9999 no handler (antes só o
    // botão desabilitava; schema rejeitava acima e fracionário).
    const delta = Math.sign(Number(target.dataset.delta) || 0);
    const atual = Math.min(9999, Math.max(0,
      Math.trunc(Number(item.system?.quantidade) || 0)));
    const nova = Math.min(9999, Math.max(0, atual + delta));
    if (nova !== atual) await item.update({ "system.quantidade": nova });
  }


  /** v3.16.0 — Comprar/vender assistido (LB p. 126): diálogo escolhe
   * item da ficha com preço + quantidade; ator debita/credita e posta
   * card com desfazer. Sem loja/estoque. */
  static async #onComprarItem() { return ShinobiSheet.#economiaItem.call(this, "comprar"); }
  static async #onVenderItem() { return ShinobiSheet.#economiaItem.call(this, "vender"); }
  static async #economiaItem(modo) {
    const itens = [...(this.actor.items?.values?.() ?? this.actor.items ?? [])]
      .filter((i) => i.type === "equipamento");
    if (modo === "vender" && !itens.length) { ui.notifications.warn("Sem equipamento na ficha para vender."); return; }
    // Onda 151 — id/preço/quantidade forjados escapados (HTML do
    // diálogo); preço não-numérico não vira texto/NaN na conta.
    // Onda 234 — preço negativo forjado virava total negativo;
    // quantidade sem teto passava do schema do item (9999).
    // v3.77.330: preço mostrado = preço do executor (arma usa a
    // operação das configurações do jogo).
    const precoItem = (i) => this.actor.precoEconomiaItem(i, i.system?.preco);
    const precoCatalogo = (i) => this.actor.precoEconomiaItem(
      dadosCompraCatalogo(i.id) ?? i, i.preco);
    // v3.77.358 lote C — prévia = executor: compra/venda limitam
    // a 999 (documents) e venda ao estoque; antes a prévia
    // mostrava total de até 9999 que o executor não cobrava.
    const qtdSegura = (v, max = 999) => Math.min(max,
      Math.max(1, Math.floor(Number(v) || 1)));
    const estoques = new Map(itens.map((i) =>
      [i.id, Math.max(0, Math.floor(Number(i.system?.quantidade) || 0))]));
    const opcoesFicha = itens.map((i) => `<option value="${escaparHtmlChat(String(i.id))}">${escaparHtmlChat(i.name)} — ${precoItem(i)} Ryos (qtd ${escaparHtmlChat(String(i.system?.quantidade ?? 0))}${i.system?.origemAquisicao === "vila" ? ", da vila" : ""})</option>`).join("");
    // v3.22.0 — Catálogo LB p.140 comprável (item entra na ficha;
    // serviço só debita). Vender continua só item da ficha.
    const opcoesCatalogo = modo === "comprar"
      ? `<optgroup label="Catálogo">${CATALOGO_ITENS_SERVICOS_LB140.map((i) =>
          `<option value="catalogo:${i.id}">${escaparHtmlChat(i.nome)} — ${precoCatalogo(i)} Ryos${i.servico ? " (serviço)" : ""}</option>`).join("")}</optgroup>` : "";
    const opcoes = (opcoesFicha ? `<optgroup label="Na ficha">${opcoesFicha}</optgroup>` : "") + opcoesCatalogo;
    // Onda 82 — prévia do total antes de fechar (mesma conta do ator).
    const precos = new Map([...itens.map((i) => [i.id, precoItem(i)]),
      ...(modo === "comprar" ? CATALOGO_ITENS_SERVICOS_LB140.map((i) => [`catalogo:${i.id}`, precoCatalogo(i)]) : [])]);
    const r = await foundry.applications.api.DialogV2.input({
      window: { title: modo === "comprar" ? "Comprar" : "Vender por metade" },
      content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>Buscar <input type="search" data-economia-busca placeholder="Escreva para procurar…" autocomplete="off" /></label></p>
        <p><label>Item <select name="itemId">${opcoes}</select></label></p>
        <p data-economia-busca-status aria-live="polite"></p>
        <p><label>${game.i18n.localize("SHINOBI.Quantidade")} <input type="number" inputmode="numeric" name="quantidade" min="1" max="999" step="1" value="1" /></label></p>
        <p data-economia-total aria-live="polite"></p>
        <p>Total de Ryos: ${this.actor.ryosTotalDerivado()} (mãos + guardados).</p></div>`,
      modal: true, rejectClose: false,
      ok: { label: modo === "comprar" ? "Comprar" : "Vender" },
      render: (ev, dialog) => {
        const raiz = dialog?.element ?? ev?.target ?? null;
        if (!raiz?.querySelector) return;
        const atualizar = () => {
          const selecionado = raiz.querySelector('[name="itemId"]')?.value;
          const preco = precos.get(selecionado) ?? 0;
          const maxQtd = modo === "vender"
            ? Math.min(999, estoques.get(selecionado) ?? 999) : 999;
          const qtd = qtdSegura(
            raiz.querySelector('[name="quantidade"]')?.value, maxQtd);
          const total = modo === "comprar" ? preco * qtd : valorVendaTotal(preco, qtd);
          const caixa = raiz.querySelector("[data-economia-total]");
          // Preço não consta (0): executor recusa — prévia avisa e
          // desabilita o OK em vez de mostrar custo 0.
          const semPrecoEconomia = !(preco > 0);
          if (caixa) caixa.textContent = semPrecoEconomia
            ? "Sem preço definido (0 Ryos) — a mesa define o preço antes."
            : `${modo === "comprar" ? "Custo" : "Recebe"}: ${total} Ryos (${qtd}×).`;
          const okBtn = raiz.querySelector('[data-action="ok"]');
          if (okBtn && !raiz.querySelector("[data-economia-busca]")?.value)
            okBtn.disabled = semPrecoEconomia;
          else if (okBtn && semPrecoEconomia) okBtn.disabled = true;
        };
        // v3.77.330 — busca escrevendo: filtra as opções do select
        // sem acento/caixa, esconde grupo vazio e seleciona a 1ª
        // visível; total acompanha (atualizar lê o select).
        const semAcento = (t) => String(t ?? "").normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const filtrar = () => {
          const termo = semAcento(raiz.querySelector("[data-economia-busca]")?.value).trim();
          const select = raiz.querySelector('[name="itemId"]');
          let visiveis = 0, primeira = null;
          for (const op of select?.querySelectorAll("option") ?? []) {
            const mostra = !termo || semAcento(op.textContent).includes(termo);
            op.hidden = !mostra;
            if (mostra) { visiveis++; primeira ??= op; }
          }
          for (const grupo of select?.querySelectorAll("optgroup") ?? [])
            grupo.hidden = ![...grupo.querySelectorAll("option")].some((o) => !o.hidden);
          if (primeira && select.querySelector("option:checked")?.hidden)
            select.value = primeira.value;
          const status = raiz.querySelector("[data-economia-busca-status]");
          if (status) status.textContent = termo
            ? (visiveis ? `${visiveis} item(ns) encontrado(s).` : "Nenhum item encontrado.") : "";
          const ok = raiz.querySelector('[data-action="ok"]');
          if (ok) ok.disabled = !visiveis;
          atualizar();
        };
        raiz.querySelector("[data-economia-busca]")?.addEventListener("input", filtrar);
        for (const campo of raiz.querySelectorAll("select,input")) campo.addEventListener("input", atualizar);
        atualizar();
      }
    }).catch(() => null);
    if (!r) return;
    const qtd = qtdSegura(r.quantidade);
    if (modo === "comprar" && String(r.itemId).startsWith("catalogo:")) {
      const dados = dadosCompraCatalogo(String(r.itemId).slice(9));
      if (dados) await this.actor.comprarItem(dados, { quantidade: qtd });
      return;
    }
    const item = this.actor.items.get(r.itemId);
    if (!item) return;
    if (modo === "comprar") await this.actor.comprarItem(item, { quantidade: qtd });
    else await this.actor.venderItem(item, { quantidade: qtd });
  }

  /** v3.16.0 — Recompensa de missão D–S (LB p. 286–287): rank +
   * participantes escolhidos; credita com card + desfazer. */
  static async #onRecompensaMissao() {
    const atores = [...(game.actors?.values?.() ?? [])]
      .filter((a) => a.type === "shinobi");
    // Onda 69 — HTML equilibrado (sem </div> órfão por participante,
// que fechava o diálogo no 1º nome) e id escapado no value.
    const caixas = atores.map((a) => `<p><label><input type="checkbox" name="participante" value="${escaparHtmlChat(a.id)}" ${a.id === this.actor.id ? "checked" : ""} /> ${escaparHtmlChat(a.name)}</label></p>`).join("");
    const r = await foundry.applications.api.DialogV2.input({
      window: { title: "Recompensa de missão" },
      content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.Rank")} <select name="rank">${["D","C","B","A","S"].map((x) => `<option value="${x}">${x}</option>`).join("")}</select></label></p><fieldset><legend>Participantes</legend>${caixas}</fieldset><p data-recompensa-aviso aria-live="polite"></p></div>`,
      modal: true, rejectClose: false, ok: { label: "Creditar" },
      // Onda 82 — valida antes de fechar: sem participante o OK
      // desabilita com aviso (antes fechava e só então recusava).
      render: (ev, dialog) => {
        const raiz = dialog?.element ?? ev?.target ?? null;
        if (!raiz?.querySelector) return;
        const atualizar = () => {
          const participantes = raiz.querySelectorAll('[name="participante"]:checked').length;
          const calc = recompensaMissao(raiz.querySelector('[name="rank"]')?.value, Math.max(1, participantes));
          const botaoOk = raiz.querySelector('[data-action="ok"]');
          if (botaoOk) botaoOk.disabled = !participantes;
          const aviso = raiz.querySelector("[data-recompensa-aviso]");
          if (aviso) aviso.textContent = !participantes ? "Escolha ao menos um participante."
            : calc ? `${calc.porShinobi} Ryos por shinobi (${participantes} ${participantes === 1 ? "participante" : "participantes"}).` : "";
        };
        for (const campo of raiz.querySelectorAll("select,input")) campo.addEventListener("input", atualizar);
        atualizar();
      }
    }).catch(() => null);
    if (!r) return;
    const ids = Array.isArray(r.participante) ? r.participante
      : r.participante ? [r.participante] : [];
    const participantes = ids.map((id) => game.actors.get(id)).filter(Boolean);
    const res = await this.actor.creditarRecompensaMissao(r.rank, participantes);
    if (!res.ok) ui.notifications.warn(res.motivo);
  }

  /** v3.16.0 — Dispensar invocação vinculada/sem token (LB p. 225). */
  static async #onDispensarInvocacao(event, target) {
    // Onda 234 — id stale/forjado dispensava invocação de outro
    // invocador (a lista da aba só mostra as vinculadas a este).
    // Sem id, a própria ficha da invocação dispensa a si mesma.
    if (!target.dataset.atorId) { await this.actor.dispensarInvocacao(); return; }
    const vinculada = typeof this.actor.invocacoes === "function"
      && this.actor.invocacoes().some((a) => a.id === target.dataset.atorId);
    if (!vinculada) {
      ui.notifications?.warn("Esta invocação não está vinculada a este personagem — confira antes de dispensar.");
      return;
    }
    const ator = game.actors?.get(target.dataset.atorId);
    if (ator) await ator.dispensarInvocacao();
  }

  /** Guardar/selar pelo botão do próprio item (Ricardo
   * 2026-12-28): 1 recipiente = clique direto; vários =
   * diálogo de escolha real. Executor real valida capacidade,
   * chakra do selo, card + Desfazer. Vale no Jogar. */
  static async #onGuardarNoCompartimento(event, target) {
    if (!this._podeEditarModo()) return;
    const itemId = target.dataset.itemId;
    const item = this.actor.items.get(itemId);
    if (!item) return;
    const destinos = abasCompartimento(
      [...(this.actor.items ?? [])],
      { dispositivos: this.actor.system?.marionete?.dispositivos ?? [],
        tamanhoMarionete: this.actor.system?.marionete?.tamanho ?? "Média",
        nivelFuuinjutsu: nivelFuuinjutsuDoAtor(this.actor) });
    if (!destinos.length) return;
    let recipienteId = destinos[0].itemId;
    if (destinos.length > 1) {
      const opcoes = destinos.map((aba) =>
        `<option value="${escaparHtmlChat(String(aba.itemId))}">`
        + `${escaparHtmlChat(aba.nome)} — ${aba.ocupado}/${aba.capacidade}`
        + `${aba.tipo === "selo"
          ? ` (${game.i18n.localize("SHINOBI.Loc.ChakraPorComp")})` : ""}`
        + `</option>`).join("");
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: `${game.i18n.localize("SHINOBI.GuardarNoItemTitulo")} ${item.name}` },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.GuardarDestino")} <select name="recipienteId">${opcoes}</select></label></p></div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.GuardarNoItem") }
      }).catch(() => null);
      if (!r) return;
      recipienteId = r.recipienteId;
      // Destino forjado/stale não guarda: só aba viva desta ficha.
      if (!destinos.some((aba) => aba.itemId === recipienteId)) return;
    }
    try {
      const r = await executarArmazenamentoAba(this.actor,
        { acao: "guardar", recipienteId, itemId });
      if (!r.ok) ui.notifications?.warn(r.motivo);
    } catch { ui.notifications?.warn("Guardar/selar falhou — confira permissão e tente de novo."); }
  }

  static async #onRetirarDoCompartimento(event, target) {
    if (!this._podeEditarModo()) return;
    try {
      const r = await executarArmazenamentoAba(this.actor,
        { acao: "retirar", recipienteId: target.dataset.recipienteId,
          itemId: target.dataset.itemId });
      if (!r.ok) ui.notifications?.warn(r.motivo);
    } catch { ui.notifications?.warn("Retirar falhou — confira permissão e tente de novo."); }
  }

  static async #onRemoverItem(event, target) {
    if (!this._exigeEditar()) return;
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    // Decisão 7 — recipiente não apaga pela mão do jogador.
    if (!podeApagarItemCompartimento(item,
      { mestre: game.user?.isGM === true })) {
      ui.notifications?.warn(
        `${item.name}: ${game.i18n.localize("SHINOBI.ItemCompartimentoNaoApaga")}`);
      return;
    }
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: `${game.i18n.localize("SHINOBI.Remover")} ${item.name}` },
      content: `<div class="shinobi-no-sho shinobi-dialogo"><p>${game.i18n.localize("SHINOBI.Remover")} <strong>${escaparHtmlChat(item.name)}</strong>?</p></div>`,
      // v3.77.358 lote C: destrutivo nasce no Não (Enter não apaga).
      no: { default: true }
    });
    // Onda 108 — item removido por outro cliente durante a
    // confirmação não é apagado de novo (nem lança).
    if (confirmar && this.actor.items.get(item.id) === item) await item.delete();
  }

  /**
   * v2.15.0 — Retrato e token separados (ref. D&D 5e: a ficha alterna
   * entre retrato e token). v2.19.0: as duas imagens ocupam o MESMO
   * espaço no cabeçalho — o interruptor (`#onAlternarImagem`) troca
   * qual delas aparece; clicar na imagem exibida abre o FilePicker
   * dela. Retrato = actor.img; token = prototypeToken.texture.src.
   * Atores sem token usam o retrato como textura (comportamento
   * padrão do Foundry).
   */

  /**
   * v3.17.0 — Picker de compêndio filtrado (livro/categoria/clã/NC),
   * reusando o índice dos packs (compendiumIndexFields) sem carregar
   * documento até escolher. Só no modo Editar; adicionar = mesmo
   * caminho do arrastar (createEmbeddedDocuments), sem bloquear por
   * pré-requisito (mestre administra; conferência avisa).
   */
  static async #onPickerCompendio(event, target) {
    event?.preventDefault?.();
    if (this._modo() !== "editar") return;
    // v3.77.230 — livro por pack explícito: chutar pelo nome
    // jogava Guia/Vol.2 (armas-fogo, saika, kugutsu) no Básico.
    const LIVRO_PACK = {
      "armas-fogo": "Guia Avançado", "ferramentas-utilitarias": "Guia Avançado",
      "armas-guia-avancado": "Guia Avançado", "venenos-guia-avancado": "Guia Avançado",
      "hijutsus-guia-avancado": "Guia Avançado", "saika-ikki": "Guia Avançado",
      "aptidoes-kugutsu": "Hijutsus Vol. 2", "dispositivos-kugutsu": "Hijutsus Vol. 2",
      "kugutsu": "Hijutsus Vol. 2", "hijutsus-hijutsus-vol-2": "Hijutsus Vol. 2",
      "equipamentos-hijutsus-vol-2": "Hijutsus Vol. 2", "kuchiyose-hijutsus-vol-2": "Hijutsus Vol. 2",
      "hijutsus-hijutsus-4-1b": "Livro de Hijutsus 4.1.b",
      "equipamentos-hijutsus-4-1b": "Livro de Hijutsus 4.1.b", "kuchiyose": "Livro de Hijutsus 4.1.b"
    };
    const livroDe = (nome) => LIVRO_PACK[nome] ?? "Livro Básico";
    const categoriaPicker = (e) => ({ talento: "Aptidão", hijutsu: "Hijutsu",
      jutsu: "Poder", equipamento: "Equipamento" }[e.type] ?? e.type ?? "");
    const entradas = [];
    for (const pack of game.packs ?? []) {
      if (pack.metadata?.packageName !== "shinobi-no-sho-compendium"
        || pack.metadata?.type !== "Item") continue;
      // Onda 177 — pack que falha no índice não mata o picker
      // inteiro sem feedback: avisa e os demais packs listam.
      let indice;
      try { indice = await pack.getIndex(); } catch {
        ui.notifications?.warn("Compêndio filtrado: um pack não pôde ser lido e ficou fora da lista.");
        continue;
      }
      for (const e of indice) entradas.push({
        uuid: e.uuid, name: e.name, livro: livroDe(pack.metadata.name ?? ""),
        categoria: e.system?.categoria || categoriaPicker(e), img: e.img || "",
        claId: e.system?.claId ?? "",
        nivel: e.system?.nivelComprado || e.system?.nivel || 0 });
    }
    // Onda 123 — mesmo uuid em dois packs (cópia/legado) aparecia
    // duplicado e o contador (Set de uuid) divergia das linhas.
    const vistasPicker = new Set();
    for (let i = entradas.length - 1; i >= 0; i--) {
      if (!entradas[i].uuid || vistasPicker.has(entradas[i].uuid))
        entradas.splice(i, 1);
      else vistasPicker.add(entradas[i].uuid);
    }
    if (!entradas.length) { ui.notifications?.warn("Compêndio filtrado: nenhum pack de itens do módulo encontrado."); return; }
    // Onda 234 — NC Infinity/string virava limite Infinity/NaN e
    // o filtro por NC parava de filtrar; fallback NC 4, teto 99.
    const nivelPicker = Number.isFinite(Number(this.actor.system?.nivel))
      ? Math.min(99, Math.max(1, Number(this.actor.system.nivel))) : 4;
    const ncMax = Math.floor(nivelPicker / 2);
    const opcoes = (valores) => ["", ...new Set(valores.filter(Boolean))].sort()
      .map((v) => `<option value="${escaparHtmlChat(v)}">${escaparHtmlChat(v || "Todos")}</option>`).join("");
    // v3.77.358 lote C — picker mostrava claId cru ("uchiha") no
    // filtro e na linha; valor continua o id, rótulo é o nome.
    const claNomePicker = (claId) =>
      CLAS.find((c) => c.id === claId)?.nome ?? claId;
    const opcoesCla = (valores) => ["", ...new Set(valores.filter(Boolean))].sort()
      .map((v) => `<option value="${escaparHtmlChat(v)}">${escaparHtmlChat(v ? claNomePicker(v) : "Todos")}</option>`).join("");
    entradas.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    const linhas = entradas.map((e) => `<label class="picker-linha" data-nome="${escaparHtmlChat(e.name)}"
      data-categoria="${escaparHtmlChat(e.categoria)}"
      data-cla="${escaparHtmlChat(e.claId)}" data-nivel="${escaparHtmlChat(String(e.nivel))}">
      <input type="radio" name="uuid" value="${escaparHtmlChat(e.uuid)}" />
      <img class="picker-icone" src="${escaparHtmlChat(e.img)}" alt="" /> ${escaparHtmlChat(e.name)} <small>${escaparHtmlChat(e.categoria)}${e.claId ? ` · ${escaparHtmlChat(claNomePicker(e.claId))}` : ""}${e.nivel ? ` · Nv ${escaparHtmlChat(String(e.nivel))}` : ""}</small></label>`).join("");
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: "Compêndio filtrado — adicionar à ficha" },
      content: `<div class="shinobi-no-sho shinobi-dialogo picker-compendio">
        <p class="picker-filtros"><label>${game.i18n.localize("SHINOBI.Categoria")} <select name="fCategoria">${opcoes(entradas.map((e) => e.categoria))}</select></label>
        <label>${game.i18n.localize("SHINOBI.Cla")} <select name="fCla">${opcoesCla(entradas.map((e) => e.claId))}</select></label>
        <label><input type="checkbox" name="fNc" checked /> Só até o limite do NC (Nv ≤ ${ncMax})</label>
                <label>Buscar <input type="search" name="fTexto" autocomplete="off" autofocus /></label></p>
        <p class="picker-contador" data-picker-contador></p><p data-picker-anuncio aria-live="polite" class="sr-only"></p>
        <fieldset><legend>Itens do compêndio</legend><div class="picker-lista">${linhas}</div></fieldset></div>`,
      modal: true, rejectClose: false, ok: { label: "Adicionar" },
      render: (ev, dialog) => {
        const raiz = dialog?.element ?? ev?.target ?? null;
        if (!raiz?.querySelector) return;
        let timerAnuncioPicker = null, anunciadoPicker = "";
        // Onda 123 — busca sem acento acha nome acentuado
        // ("aptidao" → "Aptidão"): filtra sobre cópia normalizada,
        // a linha exibida mantém o nome do compêndio.
        const semAcento = (t) => String(t ?? "").normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        // Onda 132 — campos de filtro pré-normalizados 1× no render
        // (trim+lower, como filtrarIndiceCompendio): por tecla só
        // igualdade/includes, sem renormalizar 469 entradas.
        const normPicker = (v) => String(v ?? "").trim().toLowerCase();
        const entradasBusca = entradas.map((e) => ({ ...e,
          name: normPicker(semAcento(e.name)), livro: normPicker(e.livro),
          categoria: normPicker(e.categoria), claId: normPicker(e.claId) }));
        // Onda 132 — linhas+radio cacheados no render (DOM do diálogo
        // é estático; antes 469 querySelectorAll+querySelector/tecla).
        const linhasPicker = [...raiz.querySelectorAll(".picker-linha")]
          .map((linha) => ({ linha, radio: linha.querySelector("input") }));
        // Onda 168 — campos/contador/OK/anúncio cacheados no render
        // (antes 8 querySelector/tecla, [name="uuid"]:checked
        // varrendo os 469 radios); selecionado sai do laço abaixo.
        const campoPicker = (n) => raiz.querySelector(`[name="${n}"]`);
        const fCategoria = campoPicker("fCategoria");
        const fCla = campoPicker("fCla"), fNc = campoPicker("fNc");
        const fTexto = campoPicker("fTexto");
        const contador = raiz.querySelector("[data-picker-contador]");
        const anuncioPicker = raiz.querySelector("[data-picker-anuncio]");
        const botaoOkPicker = raiz.querySelector('[data-action="ok"]');
        const filtrar = () => {
          const visiveis = new Set(filtrarIndiceCompendio(entradasBusca, {
            categoria: fCategoria?.value ?? "",
            claId: fCla?.value ?? "",
            ncMax: fNc?.checked ? ncMax : null,
            texto: semAcento(fTexto?.value ?? "") }).map((e) => e.uuid));
          let selecionado = false;
          for (const { linha, radio } of linhasPicker) {
            linha.hidden = !visiveis.has(radio?.value);
            if (linha.hidden && radio?.checked) radio.checked = false;
            if (radio?.checked) selecionado = true;
          }
          // Onda 82 — contador + OK só com seleção visível.
          // Onda 93 — motivo do OK desabilitado no contador
          // aria-live (antes só "N visíveis", sem dizer o próximo passo).
          const textoContador = !visiveis.size
            ? "Nenhum item visível com esses filtros — afrouxe categoria/clã/NC ou a busca."
            : `${visiveis.size} de ${entradas.length} ${visiveis.size === 1 ? "item visível" : "itens visíveis"}.${selecionado ? "" : " Selecione um item para adicionar."}`;
          if (contador) contador.textContent = textoContador; // visual imediato
          // Onda 99 — anúncio debounced: aria-live no contador
          // repetia a contagem + "selecione" a cada tecla/filtro.
          clearTimeout(timerAnuncioPicker);
          if (textoContador !== anunciadoPicker) {
            timerAnuncioPicker = setTimeout(() => {
              // Onda 168 — diálogo fechado no debounce: não escreve
              // em nó destacado (nem retém a raiz pelo timer).
              if (!anuncioPicker || anuncioPicker.isConnected === false) return;
              anunciadoPicker = textoContador;
              anuncioPicker.textContent = "";
              anuncioPicker.textContent = textoContador;
            }, 600);
          }
          if (botaoOkPicker) botaoOkPicker.disabled = !selecionado;
        };
        // Onda 168 — 5 campos de filtro diretos + radios delegados
        // na raiz (input borbulha): 6 listeners, não 474.
        for (const campo of [fCategoria, fCla, fNc, fTexto])
          campo?.addEventListener?.("input", filtrar);
        raiz.addEventListener?.("input", (ev) => {
          if (ev.target?.name === "uuid") filtrar();
        });
        // Onda 123 — Enter na busca confirmava o diálogo (form)
        // sem seleção; agora leva o foco ao 1º item visível
        // (setas do radio escolhem, Enter no radio/Adicionar confirma).
        fTexto?.addEventListener?.("keydown", (ev) => {
          if (ev.key !== "Enter") return;
          ev.preventDefault();
          for (const { linha, radio } of linhasPicker) {
            if (!linha.hidden) { radio?.focus?.(); break; }
          }
        });
        filtrar();
      }
    }).catch(() => null);
    if (!resultado?.uuid) {
      if (resultado) ui.notifications?.warn("Compêndio filtrado: selecione um item visível.");
      return;
    }
    const doc = await fromUuid(resultado.uuid).catch(() => null);
    if (!doc) { ui.notifications?.warn("Compêndio filtrado: entrada não encontrada."); return; }
    // Onda 108 — mesmo caminho do arrastar: duplicada bloqueia,
    // PP/pré-requisito avisam, dispositivo instala, efeito cria o
    // poder. Criar embedded direto furava tudo isso.
    await this._onDropItem(null, doc);
  }

  static #onEditarRetrato(event, target) {
    // Onda 151 — botão disabled+motivo no Jogar é só DOM;
    // dispatch/macro abria o FilePicker e gravava a imagem.
    if (!this._exigeEditar()) return;
    // v2.40.2 (item 7) — Retrato e token são imagens DIFERENTES de
    // propósito: retrato grava só em actor.img; token grava só em
    // prototypeToken.texture.src (o que o Foundry usa ao arrastar o
    // ator para a cena/grid). Nenhum dos dois sobrescreve o outro;
    // sem imagem própria, a exibição cai para o retrato padrão
    // (ver _prepararHeader) sem gravar nada.
    const picker = new foundry.applications.apps.FilePicker({
      type: "image",
      current: this.actor.img,
      callback: (path) => this.actor.update({ img: path })
    });
    picker.browse();
  }

  static #onEditarToken(event, target) {
    if (!this._exigeEditar()) return; // onda 151: idem retrato
    const atual = this.actor.prototypeToken?.texture?.src ?? this.actor.img;
    const picker = new foundry.applications.apps.FilePicker({
      type: "image",
      current: atual,
      callback: (path) => this.actor.update({ "prototypeToken.texture.src": path })
    });
    picker.browse();
  }

  /** v2.19.0 — Interruptor retrato/token: troca qual imagem o único
   * espaço do cabeçalho exibe e re-renderiza só o cabeçalho
   * (v2.39.0: render parcial — a aba e a rolagem não são tocadas).
   * Estado só da sessão (`_mostrarToken`); nada é gravado no ator. */
  static #onAlternarImagem(event, target) {
    this._mostrarToken = !this._mostrarToken;
    this.render({ parts: ["header"] });
  }

  /** v2.15.0 — Marca/desmarca "Equipada" numa arma (Golpear). */
  static async #onEquiparArma(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    if (target.checked) await this.actor.equiparArma(item);
    else await item.update({ "system.equipada": false, "system.mao": "" });
  }

  /**
   * v2.26.0 — Marca/desmarca "Vestida" numa armadura (LB p. 135–136):
   * vestir liga a absorção ao recurso e aplica a penalidade; remover
   * zera a absorção junto (ver ShinobiActor.vestirArmadura()).
   */
  static async #onVestirArmadura(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    if (target.checked) await this.actor.vestirArmadura(item);
    else await this.actor.removerArmadura(item);
  }

  /** v1.5.0 — Subir o NC em 1 (evolução, LB p. 31–32): o mestre já
   *  aumentou o NC antes de conceder os pontos; confirma mostrando
   *  os pontos ganhos, que viram "restantes" na ficha. */
  /**
   * v1.6.0 — Invocar (LB p. 224): usa o poder Kuchiyose com a espécie e
   * a quantidade escolhidas na aba Kuchiyose (o chakra e os usos da
   * cena são validados em ShinobiActor.rollInvocar()).
   */
  static async #onSelecionarFichaKuchiyose(event, target) {
    const ids = [...this.element.querySelectorAll("[data-kuchiyose-ficha]:checked")].map((c) => c.value);
    await this.actor.definirSelecaoKuchiyose(ids);
    this.render({ parts: ["kuchiyose"] });
  }
  static async #onInvocar(event, target) {
    await this.actor.rollInvocar({ invocacaoIds: this.actor.selecaoKuchiyoseIds() });
  }

  /**
   * v1.6.0 — Criar a ficha da invocação (ator tipo "invocacao") com o
   * NC máximo do poder usado (LB p. 224–227). O jogador ajusta os
   * atributos na ficha criada.
   */
  static async #onCriarInvocacao(event, target) {
    if (!this._exigeEditar()) return;
    const especieId = this._kuchiyoseEspecie ?? "";
    const quantidade = Math.min(8, Math.max(1,
      Math.trunc(Number(this._kuchiyoseQuantidade) || 1)));
    const criado = await this.actor.criarInvocacao({ especieId, quantidade, preparo: true }); // onda75: botão so-editar = preparo de ficha declarado
    if (criado) ui.notifications.info(`${criado.name} — ficha criada. Ajuste os atributos e o NC na ficha da invocação.`);
  }

  /** v1.6.0 — Abre a ficha de uma invocação vinculada ao invocador. */
  static async #onAbrirInvocacao(event, target) {
    const id = target.dataset.invocacaoId;
    const invocacao = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (invocacao?.sheet) invocacao.sheet.render({ force: true });
  }

  /**
   * v1.7.0 — Criar a ficha da marionete (ator tipo "marionete") com
   * os valores do marionetista (H2 p. 85–91). Com exemplo do livro
   * (H2 p. 102), usa os dispositivos e as aptidões do exemplo.
   */
  static async #onCriarMarionete(event, target) {
    if (!this._exigeEditar()) return;
    const exemploId = this._kugutsuExemplo ?? "";
    // Onda 189 — exemplo/tamanho stale (outra janela/legado): o
    // exemplo sumido não vira marionete comum em silêncio e o
    // tamanho fora da lista não é rejeitado pelo schema sem aviso.
    if (exemploId && !MARIONETES_EXEMPLO.some((m) => m.id === exemploId)) {
      ui.notifications.warn("Exemplo de marionete não encontrado — escolha outro exemplo ou nenhum.");
      return;
    }
    const nome = textoSeguro(this._kugutsuNome);
    const tamanho = ["Pequena", "Média", "Grande"].includes(this._kugutsuTamanho)
      ? this._kugutsuTamanho : "Média";
    const criado = await this.actor.criarMarionete({ nome, exemploId, tamanho });
    if (criado) ui.notifications.info(`${criado.name} — ficha criada. Ajuste os dispositivos e os parâmetros na ficha da marionete.`);
  }

  /** v1.7.0 — Criar o conjunto Akahigi (H2 p. 97–98): 100 marionetes, 40 de chakra, 1× por cena. */
  static async #onCriarConjuntoAkahigi(event, target) {
    if (!this._exigeEditar()) return;
    const criado = await this.actor.criarConjuntoAkahigi();
    if (criado) ui.notifications.info(`${criado.name} — conjunto criado.`);
  }

  /** Onda 234 — marionete da lista vinculada a este marionetista
   * (id stale/forjado conectava/reparava/ejetava marionete de
   * outro; reparar/ejetar nem conferem dono no ator). */
  _marioneteVinculada(id) {
    const vinculadas = typeof this.actor.resumoKugutsu === "function"
      ? (this.actor.resumoKugutsu()?.marionetes ?? [])
      : typeof this.actor.marionetes === "function" ? this.actor.marionetes() : [];
    if (!vinculadas.some((m) => m.id === id)) {
      ui.notifications?.warn("Esta marionete não está vinculada a este personagem — confira antes de agir.");
      return null;
    }
    return (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
  }

  /** v1.7.0 — Abre a ficha de uma marionete vinculada ao marionetista. */
  static async #onAbrirMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete?.sheet) marionete.sheet.render({ force: true });
  }

  /** v1.7.0 — Conectar os fios de chakra (ação parcial + 1 chakra — H2 p. 85). */
  static async #onConectarMarionete(event, target) {
    const marionete = this._marioneteVinculada(target.dataset.marioneteId);
    if (marionete) await this.actor.conectarMarionete(marionete);
  }

  /** v1.7.0 — Desconectar os fios de chakra (ação livre — H2 p. 85). */
  static async #onDesconectarMarionete(event, target) {
    const marionete = this._marioneteVinculada(target.dataset.marioneteId);
    if (marionete) await this.actor.desconectarMarionete(marionete);
  }

  /** v1.7.0 — Reparar a marionete (restaura a absorção — H2 p. 89). */
  static async #onRepararMarionete(event, target) {
    const marionete = this._marioneteVinculada(target.dataset.marioneteId);
    if (marionete) await this.actor.repararMarionete(marionete);
  }

  /** v1.7.0 — Ejetar o Receptáculo para outra marionete (Hitokugutsu Completa — H2 p. 99–100). */
  static async #onEjetarReceptaculo(event, target) {
    const marionete = this._marioneteVinculada(target.dataset.marioneteId);
    if (marionete) await this.actor.ejetarReceptaculo(marionete);
  }

  /** v1.7.0 — Remover um dispositivo instalado na ficha da marionete. */
  static async #onRemoverDispositivo(event, target) {
    if (!this._exigeEditar()) return;
    const idx = parseInt(target.dataset.index ?? "-1", 10);
    const lista = dispositivosSeguros(this.actor); // onda 219: índice = lista exibida
    const disp = lista[idx];
    if (!disp) return;
    // Onda 108 — índice stale (lista mudou desde o render) não
    // remove o dispositivo errado; e remover pede confirmação,
    // como remover item já pedia.
    if (target.dataset.dispositivoId && disp.id !== target.dataset.dispositivoId) {
      ui.notifications?.warn("A lista de dispositivos mudou — confira antes de remover.");
      return;
    }
    const nome = dispositivoKugutsuPorId(disp.id ?? "")?.nome ?? disp.id ?? "dispositivo";
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: `${game.i18n.localize("SHINOBI.Remover")} ${nome}` },
      content: `<div class="shinobi-no-sho shinobi-dialogo"><p>${game.i18n.localize("SHINOBI.Remover")} <strong>${escaparHtmlChat(nome)}</strong>?</p></div>`,
      // v3.77.358 lote C: destrutivo nasce no Não (Enter não apaga).
      no: { default: true }
    });
    if (!confirmar) return;
    const atual = dispositivosSeguros(this.actor);
    // Onda 234 — dois dispositivos com o mesmo id trocados durante
    // a confirmação: id igual não basta, o slot/cargas/robusto do
    // índice tem que ser o mesmo que a tela mostrou.
    if (atual[idx]?.id !== disp.id || atual[idx]?.slot !== disp.slot
      || atual[idx]?.cargas !== disp.cargas
      || !!atual[idx]?.robusto !== !!disp.robusto) {
      ui.notifications?.warn("A lista de dispositivos mudou — confira antes de remover.");
      return;
    }
    atual.splice(idx, 1);
    await this.actor.update({ "system.marionete.dispositivos": atual });
  }

  /**
   * v1.7.0 — Atacar com um dispositivo da marionete (H2 p. 86, 89):
   * usa a CD do marionetista. A Dif do alvo é deixada em branco
   * (o acerto é comparado com a defesa do alvo pelo mestre).
   */
  static async #onAtacarDispositivo(event, target) {
    const dispositivoId = target.dataset.dispositivoId ?? "";
    const marionetistaId = this.actor.system.marionete?.marionetistaId ?? "";
    const marionetista = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(marionetistaId) : null;
    if (!marionetista) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemMarionetista"));
      return;
    }
    await marionetista.rollAtaqueMarionete({ marionete: this.actor, dispositivoId });
  }

  /** v2.9.0 — Evolução por EXP (LB p. 32): ao completar 100 EXP, o
   * mestre aumenta o NC e concede os pontos da tabela de evolução;
   * depois, os pontos são zerados. Confirma antes de aplicar.
   * v2.26.2 — só o mestre aumenta o NC (o botão some para
   * não-mestres no template; a guarda aqui cobre macro/console). */
  static async #onEvoluirPorExp(event, target) {
    if (!game.user?.isGM) {
      ui.notifications.warn("Somente o mestre pode aumentar o NC de um personagem.");
      return;
    }
    // Onda 234 — EXP não-numérico ("lixo" < 100 é falso) abria a
    // confirmação e NC string concatenava ("NC 4 → NC 41").
    const exp = Number(this.actor.system.criacao?.exp);
    if (!Number.isFinite(exp) || exp < 100) return;
    const ncAtual = Number.isFinite(Number(this.actor.system.nivel))
      ? Math.trunc(Number(this.actor.system.nivel)) : 4;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("SHINOBI.Criacao.EvoluirPorExp") },
      content: `<div class="shinobi-no-sho shinobi-dialogo"><p>${game.i18n.localize("SHINOBI.Criacao.EvoluirPorExpConfirmar")} NC ${ncAtual} → NC ${ncAtual + 1}? ${game.i18n.localize("SHINOBI.Criacao.EvoluirPorExpNota")}</p></div>`,
      // v3.77.358 lote C: gastar EXP nasce no Não.
      no: { default: true }
    });
    if (confirmar) await this.actor.evoluirPorExp();
  }

  /**
   * v2.26.2 — Editar o poder: nível do poder + efeitos escolhidos
   * (dois modelos, LB p. 85). v2.41.0 (bloco 1) — o diálogo mora em
   * module/dialogo-poder.mjs, compartilhado com o botão "Escolher
   * efeitos" da ficha do item de poder; comportamento idêntico.
   */
  static async #onEditarPoder(event, target) {
    // Onda 151 — botão so-editar escondido no Jogar é só CSS;
    // dispatch/macro abria o diálogo de construção do poder.
    if (!this._exigeEditar()) return;
    await abrirDialogoEditarPoder(this.actor, target.dataset.poderId ?? "");
  }

  static async #onSubmit(event, form, formData) {
    let dados = { ...formData.object };
    // Onda 108 — submitOnChange disparava o form INTEIRO: campo
    // habilitado com valor velho (outro cliente editou) sobrescrevia
    // a edição nova ao salvar qualquer outro campo. Com campo alvo
    // do change, só ele vai; sem alvo (programático/fechar), tudo.
    const alvoNome = event?.target?.name;
    if (alvoNome && event.target !== form)
      dados = alvoNome in dados ? { [alvoNome]: dados[alvoNome] } : {};
    // Onda 177 — change de controle SEM name (readonly com name
    // removido pelo motivo focável, transitório) não é edição de
    // campo: sem isto caía no "sem alvo" e gravava o form inteiro
    // stale por cima de edição nova de outro cliente.
    else if (event?.target && event.target !== form) dados = {};
    // Onda 151 — allowlist: só campo que existe no form grava.
    // Dispatch forjado mandava flags.core.sheetClass (Estudante),
    // ownership, img, derivados e claId por cima do ator. Form
    // real sempre tem campos nomeados (header); sem nenhum
    // (stub/programático sem DOM), mantém o comportamento antigo.
    const nomesForm = new Set([...(form?.querySelectorAll?.("[name]") ?? [])]
      .map((el) => el.name).filter(Boolean));
    if (nomesForm.size)
      for (const chave of Object.keys(dados))
        if (!nomesForm.has(chave)) delete dados[chave];
    // Onda 108 — numérico lixo/Infinity fora e fracionário em
    // campo inteiro (step=1) truncado: o schema integer rejeitava
    // a edição inteira por um "7.9" digitado.
    for (const el of form?.querySelectorAll?.('input[type="number"][name]') ?? []) {
      if (!(el.name in dados)) continue;
      // Vazio é do descartarNumericosVazios (Number(null) é 0 e
      // transformava campo apagado em zero gravado).
      if (dados[el.name] == null || dados[el.name] === "") continue;
      const v = Number(dados[el.name]);
      if (!Number.isFinite(v)) { delete dados[el.name]; continue; }
      // Onda 129 — min/max declarados no template (faixa do
      // schema) prendem o valor: fora da faixa o schema rejeitava
      // a edição inteira (atributo 999, base 9, vitalidade
      // −500) e o campo ficava mostrando número não salvo.
      let preso = String(el.step ?? "") === "1" ? Math.trunc(v) : v;
      const min = el.min === "" || el.min == null ? NaN : Number(el.min);
      const max = el.max === "" || el.max == null ? NaN : Number(el.max);
      if (Number.isFinite(min)) preso = Math.max(min, preso);
      if (Number.isFinite(max)) preso = Math.min(max, preso);
      dados[el.name] = preso;
    }
    // Onda 189 — select forjado/stale fora das opções do form
    // (tamanho, modo PdM, espécie, tamanho da marionete): o
    // schema com choices rejeitava a edição inteira; descarta
    // só esse campo, como o numérico fora da faixa.
    for (const el of form?.querySelectorAll?.("select[name]") ?? []) {
      if (!(el.name in dados)) continue;
      const opcoes = [...(el.options ?? [])].map((o) => o.value);
      if (opcoes.length && !opcoes.includes(dados[el.name]))
        delete dados[el.name];
    }
    // Onda 85 — numérico apagado (null/"") fora do patch: a
    // validação rejeitava a edição inteira por um campo vazio.
    descartarNumericosVazios(dados, form);
    // Onda 93 — readonly (nome/vila/estilo/invocador/marionetista/
    // poderes no Jogar) e hidden (clã) submetem o valor da tela:
    // um submit de vital/ryos sobrescrevia edição nova de outro
    // cliente com o valor velho. Quem edita esses campos salva
    // pelo próprio caminho (nome/clã) ou no Editar (não-readonly).
    for (const el of form?.querySelectorAll?.(
      '[readonly][name], input[type="hidden"][name]') ?? [])
      delete dados[el.name];
    // Onda 129 — construção da Principal/cabeçalho só no Editar
    // também no submit (disabled é só DOM; dispatch/macro gravava
    // atributo/perícia/NC no Jogar). Recurso atual (vitalidade/
    // chakra/absorção) continua gravando no Jogar, como desenhado.
    const modoJogarSubmit = (this._modo?.() ?? "editar") !== "editar";
    if (modoJogarSubmit)
      for (const chave of Object.keys(dados))
        if (/^system\.(atributos|habilidades|pericias|sociais)\./.test(chave)
          || ["system.recursos.absorcao.max", "system.recursos.dureza",
            "system.nivel", "system.tamanho"].includes(chave)
          || chave.startsWith("system.pdm.")
          // Onda 151 — construção Kuchiyose/Kugutsu também só no
          // Editar (disabled no template era só DOM): espécie/
          // nível/comoHijutsu/capanga, marionete e parâmetros.
          // Mesa continua: quantidade, cargas, conectada,
          // absorção atual, receptáculo.
          || /^system\.kuchiyose\.(especie|nivelPoder|comoHijutsu|capanga)$/.test(chave)
          || /^system\.marionete\.(tamanho|mecanismos|prestidigitacao|espirito|conjuntoAkahigi|poderes)$/.test(chave)
          || chave.startsWith("system.marionete.parametros."))
          delete dados[chave];
    // v1.6.0 — a escolha da aba Kuchiyose é transitória (não é dado da
    // ficha): guarda na instância para a aba não perder a seleção no
    // re-render, e NÃO envia ao Actor.
    if (dados.kuchiyoseEspecie !== undefined) this._kuchiyoseEspecie = dados.kuchiyoseEspecie;
    if (dados.kuchiyoseQuantidade !== undefined) this._kuchiyoseQuantidade = Math.min(8, Math.max(1, parseInt(dados.kuchiyoseQuantidade, 10) || 1));
    delete dados.kuchiyoseEspecie;
    delete dados.kuchiyoseQuantidade;
    // v1.7.0 — a escolha da aba Kugutsu é transitória (não é dado da
    // ficha): guarda na instância para a aba não perder a seleção no
    // re-render, e NÃO envia ao Actor.
    if (dados.kugutsuExemplo !== undefined) this._kugutsuExemplo = dados.kugutsuExemplo;
    if (dados.kugutsuNome !== undefined) this._kugutsuNome = dados.kugutsuNome;
    if (dados.kugutsuTamanho !== undefined) this._kugutsuTamanho = dados.kugutsuTamanho;
    delete dados.kugutsuExemplo;
    delete dados.kugutsuNome;
    delete dados.kugutsuTamanho;
    // v2.40.1 — Nome vazio/undefined nunca vai no patch: era ele que
    // gerava "name: may not be undefined" e descartava a edição de
    // qualquer outro campo. Nome preenchido vai aparado.
    if (typeof dados.name === "string") {
      dados.name = dados.name.trim();
      if (!dados.name) delete dados.name;
    } else if ("name" in dados) {
      delete dados.name;
    }
    // Array grava inteiro: chaves por índice do form remontam a
    // lista atual preservando id e campos que a ficha não edita.
    const prefixoDispositivos = "system.marionete.dispositivos.";
    const chavesDispositivos = Object.keys(dados).filter((k) => k.startsWith(prefixoDispositivos));
    if (chavesDispositivos.length) {
      const dispositivos = dispositivosSeguros(this.actor).map((d) => ({ ...d }));
      let dispositivoAplicado = false;
      for (const chave of chavesDispositivos) {
        const m = chave.slice(prefixoDispositivos.length).match(/^(\d+)\.(slot|cargas|robusto)$/);
        const disp = m ? dispositivos[Number(m[1])] : null;
        // Onda 108 — índice stale: o campo nasceu p/ outro
        // dispositivo (lista mudou); não aplica no atual.
        const idCampo = [...(form?.querySelectorAll?.("[name]") ?? [])]
          .find((el) => el.name === chave)?.dataset?.dispositivoId;
        if (disp && idCampo && disp.id !== idCampo) {
          ui.notifications?.warn("A lista de dispositivos mudou — confira antes de editar.");
          delete dados[chave];
          continue;
        }
        // Onda 151 — slot/robusto é construção (só Editar);
        // cargas é mesa, presa ao teto do schema (999, não 9999:
        // acima o update inteiro era rejeitado).
        if (disp && m[2] === "slot" && !modoJogarSubmit && ["Leve", "Padrão", "Pesado"].includes(dados[chave])) { disp.slot = dados[chave]; dispositivoAplicado = true; }
        else if (disp && m[2] === "cargas") { disp.cargas = Math.min(999, Math.max(0, parseInt(dados[chave], 10) || 0)); dispositivoAplicado = true; }
        else if (disp && m[2] === "robusto" && !modoJogarSubmit) { disp.robusto = !!dados[chave]; dispositivoAplicado = true; }
        delete dados[chave];
      }
      // Onda 234 — nenhum campo aplicado (slot/robusto no Jogar,
      // índice stale): não grava a array inteira por cima.
      if (dispositivoAplicado) dados["system.marionete.dispositivos"] = dispositivos;
    }
    await this._atualizarAtor(dados);
  }

  /**
   * Drag-and-drop: a sheet V2 já cria o Item solto como embedded.
   * Rank de jutsu é tabela de REFERÊNCIA, não pré-requisito (LB p. 30)
   * — por isso NÃO bloqueia a entrada. Só avisa quando o nível usado
   * do poder passa do Limite de Poder (metade do NC, LB p. 27).
   */
  async _onDropItem(event, item) {
    if (!item) return false; // onda 189: drop sem item não lança
    // Onda 85 — invariante Jogar/Editar: em Jogar nada entra na
    // ficha por arrastar (construção é no Editar, como picker e
    // botões so-editar já faziam).
    if (this._modo() !== "editar") {
      ui.notifications?.warn(
        "Modo Jogar: item não entra na ficha — alterne para Editar para adicionar.");
      return false;
    }
    // Onda 93 — item do PRÓPRIO ator (arrastar p/ reordenar na
    // ficha) não é aquisição: sem custo, sem duplicada contra si
    // mesmo; o núcleo só ordena.
    const proprio = item?.parent === this.actor
      || [...(this.actor.items ?? [])].some((i) => i === item);
    if (proprio) return super._onDropItem(event, item);
    // Id forjado não-string não derruba o drop (.trim em número/objeto).
    const textoId = (v) => typeof v === "string" ? v.trim() : "";
    // Onda 93 — duplicada bloqueada ANTES do aviso de custo (antes
    // anunciava "−2 PP, restam X" e só depois bloqueava).
    if (item?.type === "talento") {
      const idNovo = idAptidaoItem(item);
      if (idNovo && !APTIDOES_REPETIVEIS.includes(idNovo)
        && this.actor.items.some((i) => i.type === "talento" && idAptidaoItem(i) === idNovo)) {
        ui.notifications.warn(`${item.name}: o personagem já possui esta aptidão — duplicata bloqueada (evoluir é na ficha da aptidão).`);
        return false;
      }
    }
    // v2.16.0 — Dispositivo Kugutsu (H2 p. 92–96): o item do compêndio
    // é só o catálogo arrastável — ao soltar na ficha da marionete
    // ele vira uma entrada instalada (system.marionete.dispositivos)
    // e NÃO fica como item embutido. Em outro tipo de ator, avisa e
    // não embute (o dispositivo não serve no inventário de um shinobi).
    // Só o campo dispositivoId dispara o fluxo (um equipamento com o
    // mesmo nome de um dispositivo NÃO é instalado por engano).
    if (item?.type === "equipamento" && item.system?.dispositivoId) {
      const det = dispositivoKugutsuDoItem(item);
      if (this.actor.type !== "marionete") {
        ui.notifications.warn(`Dispositivos Kugutsu só podem ser instalados em marionetes — arraste para a ficha da marionete (${det?.fonte ?? "H2 p. 92–96"}).`);
        return false;
      }
      if (typeof this.actor.instalarDispositivo === "function") {
        const res = await this.actor.instalarDispositivo(det?.id ?? item.system.dispositivoId);
        if (res?.ok) {
          ui.notifications.info(`${det?.nome ?? item.name} instalado na marionete.`);
          for (const a of res.avisos ?? []) ui.notifications.warn(a);
        } else {
          for (const a of res?.avisos ?? []) ui.notifications.warn(a);
        }
      }
      return;
    }
    // v2.15.0 — Gasto de pontos ao arrastar (LB p. 20, 56, 84): o
    // custo aparece na hora; aviso quando faltam pontos, nunca
    // bloqueio. Remover o item devolve os pontos na conta, porque
    // os totais são derivados dos itens presentes — não há regra
    // de reembolso nos livros, e nada foi inventado.
    if ((item?.type === "talento" || item?.type === "jutsu" || item?.type === "hijutsu") && typeof this.actor.custoAoAdicionar === "function") {
      const custo = this.actor.custoAoAdicionar(item);
      const pp = typeof this.actor.pontosPoderes === "function" ? this.actor.pontosPoderes() : null;
      if (pp && custo > 0) {
        const restantes = pp.restantes - custo;
        if (restantes < 0) ui.notifications.warn(`${item.name}: −${custo} PP, mas só restam ${pp.restantes} PP — o item entrou mesmo assim (confirme com o mestre).`);
        else ui.notifications.info(`${item.name}: −${custo} PP. Restam ${restantes} PP.`);
      } else if (pp && item.type === "talento" && custo === 0) {
        ui.notifications.info(`${item.name}: gratuita (dentro das 3 unidades gratuitas de aptidão).`);
      }
    }
    if (item?.type === "jutsu") {
      // v2.26.2 — o nível efetivo é o nível do poder (item de poder)
      // ou o nível usado (efeito/técnica), ver nivelJutsu().
      const nivelUsado = typeof this.actor.nivelJutsu === "function"
        ? this.actor.nivelJutsu(item)
        : (item.system?.nivelComprado ?? item.system?.custoChakra ?? 0);
      const limite = limitePoderPericia(this.actor.system.nivel ?? 4);
      if (nivelUsado > limite) {
        ui.notifications.warn(`Nível usado (${nivelUsado}) acima do Limite de Poder/Perícia (${limite} = metade do NC, LB p. 27). O item entrou mesmo assim — confirme com o mestre.`);
      }
      // v2.51.0 — identidade: desconhecido/duplicado avisa sem bloquear.
      const poderIdNovo = textoId(item.system?.poderId);
      const efeitoIdNovo = textoId(item.system?.efeitoId);
      const basicoIdNovo = textoId(item.system?.basicoId);
      if (poderIdNovo && !efeitoIdNovo && !poderIdConhecido(poderIdNovo)) {
        ui.notifications.warn(`${item.name}: poder desconhecido (${poderIdNovo}) — sem automação do catálogo até o mestre corrigir.`);
      } else if (poderIdNovo && !efeitoIdNovo
        && this.actor.items.some((i) => i.type === "jutsu" && (i.system?.poderId ?? "") === poderIdNovo && !(i.system?.efeitoId ?? ""))) {
        ui.notifications.warn(`${item.name}: poder já possuído — a duplicada entrou mesmo assim e o PP conta de novo (evoluir é na ficha do poder).`);
      }
      if (efeitoIdNovo && !efeitoIdConhecido(efeitoIdNovo)) {
        ui.notifications.warn(`${item.name}: efeito desconhecido (${efeitoIdNovo}) — sem automação do catálogo até o mestre corrigir.`);
      } else if (efeitoIdNovo
        && this.actor.items.some((i) => i.type === "jutsu" && (i.system?.efeitoId ?? "") === efeitoIdNovo)) {
        ui.notifications.warn(`${item.name}: efeito já possuído — a duplicada entrou mesmo assim. Confirme com o mestre.`);
      }
      const efeitoRestritoNovo = textoId(item.system?.efeitoRestritoId);
      if (efeitoRestritoNovo
        && this.actor.items.some((i) => i.type === "jutsu"
          && (i.system?.efeitoRestritoId ?? "") === efeitoRestritoNovo
          && (i.system?.origemId ?? "") === (item.system?.origemId ?? ""))) {
        ui.notifications.warn(`${item.name}: técnica restrita já possuída — a duplicada entrou mesmo assim. Confirme com o mestre.`);
      }
      if (basicoIdNovo && !basicoIdConhecido(basicoIdNovo)) {
        ui.notifications.warn(`${item.name}: jutsu básico desconhecido (${basicoIdNovo}) — não é grátis até o mestre corrigir.`);
      } else if (idBasicoItem(item)
        && this.actor.items.some((i) => i.type === "jutsu" && idBasicoItem(i) === idBasicoItem(item))) {
        ui.notifications.warn(`${item.name}: jutsu básico já possuído — a duplicada entrou mesmo assim.`);
      }
    }
    if (item?.type === "hijutsu") {
      // Regra clã OU hijutsu (LB p. 29): só avisa, não bloqueia — o
      // mestre pode permitir 2+ hijutsus ou hijutsu + clã (opcional).
      const cla = claNomeDoAtor(this.actor);
      const claContainerNovo = textoId(item.system?.claId);
      const tipos = [...new Set([...this.actor.tiposHijutsu(), item.name])];
      const idNovoHijutsu = idHijutsuItem(item);
      if (claContainerNovo && this.actor.items.some((i) => i.type === "hijutsu"
        && textoId(i.system?.claId) === claContainerNovo)) {
        ui.notifications.warn(`${item.name}: container de clã já possuído — a duplicada entrou mesmo assim e o PP conta de novo. Confirme com o mestre.`);
      }
      if (textoId(item.system?.hijutsuId) && !hijutsuIdConhecido(textoId(item.system.hijutsuId))) {
        ui.notifications.warn(`${item.name}: hijutsu desconhecido (${textoId(item.system.hijutsuId)}) — sem efeitos do catálogo até o mestre corrigir.`);
      } else if (idNovoHijutsu && this.actor.items.some((i) => i.type === "hijutsu" && idHijutsuItem(i) === idNovoHijutsu)) {
        ui.notifications.warn(`${item.name}: hijutsu já possuído — a duplicada entrou mesmo assim. Confirme com o mestre.`);
      }
      for (const aviso of this.actor.validarHijutsuComItem(item))
        ui.notifications.warn(aviso);
    }
    if (item?.type === "equipamento") {
      // v1.2.0 — Armas de Fogo: Usar Pólvora e Destreza mínima só
      // avisam, nunca bloqueiam — a decisão final é do mestre
      // (GAS p. 56–58). O valor da penalidade sem Usar Pólvora não
      // consta no livro, então o aviso não inventa número.
      const detalhe = armaFogoPorId(item.system?.armaFogoId ?? "");
      if (detalhe && typeof this.actor.temUsarPolvora === "function") {
        if (!this.actor.temUsarPolvora()) ui.notifications.warn(`${item.name}: sem a aptidão Usar Pólvora (GAS p. 23–30) — a arma é usada com penalidade (valor não consta no livro, GAS p. 56).`);
        const des = this.actor.atributo?.("des") ?? 0;
        if (des < (detalhe.desMinimo ?? 0)) ui.notifications.warn(`${item.name}: Destreza ${des} abaixo do mínimo ${detalhe.desMinimo} (GAS p. 57–58).`);
      }
      // v1.3.0 — Ferramentas Shinobi Utilitárias: Destreza mínima da
      // Boleadeira (Des 10) só avisa, nunca bloqueia (GAS p. 59–60).
      const detalheFerramenta = ferramentaPorId(item.system?.ferramentaId ?? "");
      if (detalheFerramenta) {
        const des = this.actor.atributo?.("des") ?? 0;
        if (des < (detalheFerramenta.desMinimo ?? 0)) ui.notifications.warn(`${item.name}: Destreza ${des} abaixo do mínimo ${detalheFerramenta.desMinimo} para empunhar (GAS p. 59–60).`);
        if (detalheFerramenta.id === "kousen") ui.notifications.warn("Kousen: as manobras Amarrar e Puxar Projétil (LB p. 132) estão na parte Manobras do HUD (v1.4.0).");
      }
    }
    if (item?.type === "talento" || (item?.type === "jutsu" && textoId(item.system?.efeitoRestritoId))) {
      const avisoOrigem = avisoOrigemRestrita(this.actor, item);
      if (avisoOrigem) ui.notifications.warn(avisoOrigem);
    }
    if (item?.type === "talento") {
      // v2.49.0 — Arrastar aptidão já possuída (restritas do compêndio
      // incluídas): avisa sem bloquear — evolução é ação na ficha da
      // aptidão (Editar > Evoluir, +2 PP); repetível p/ outra escolha
      // (Especialista, Dano Extra, Usar Arma, genéricas) não avisa.
      // v1.1.0 — Aptidões de Combate: pré-requisitos só avisam, nunca
      // bloqueiam — a decisão final é do mestre (LB p. 56–83). O item
      // solto ainda não está no ator, por isso a checagem é direta
      // nele (não via validarAptidoes(), que só vê a ficha).
      const detalhe = detalheAptidaoItem(item);
      if (detalhe && typeof this.actor._contextoPreRequisitos === "function") {
        const ctx = this.actor._contextoPreRequisitos();
        for (const req of detalhe.preRequisitos ?? []) {
          const res = checarPreRequisito(req, ctx);
          if (!res.ok) ui.notifications.warn(`${item.name}: pré-requisito não cumprido — ${textoPreRequisito(req)} (${detalhe.fonte}). Confirme com o mestre.`);
          else if (res.manual) ui.notifications.warn(`${item.name}: pré-requisito a confirmar manualmente — ${textoPreRequisito(req)} (${detalhe.fonte}).`);
        }
      }
    }
    const resultado = await super._onDropItem(event, item);
    // v3.77.294: drop que não pousou (super falso — preCreateItem
    // barrou/sem permissão) não ganha container órfão cobrando PP
    // derivado nem aviso de escolha do item que não entrou.
    if (!resultado) return resultado;
    // v2.41.0 bloco 3 — genérica com escolha (Perito/Resistência
    // Maior/Perícia Inata, LB p. 57, 76): ao arrastar, avisa na hora
    // se falta escolher a perícia/atributo (na ficha da aptidão) ou
    // se a mesma categoria já foi comprada (não acumula). Só aviso.
    if (item?.type === "talento") {
      const generica = escolhaAptidaoGenerica(item);
      const escolhaNova = resolverEscolhaAptidao(item);
      if (escolhaNova?.pendente && !generica) {
        ui.notifications.info(`${item.name}: escolha pendente (${escolhaNova.rotulo.toLowerCase()}) na ficha da aptidão — sem bônus até escolher.`);
      }
      if (generica && !generica.escolhaId) {
        ui.notifications.info(`${item.name}: escolha ${generica.escolha === "pericia" ? "a perícia" : "o atributo"} na ficha da aptidão (botão Editar na aba Aptidões) — sem escolha, o benefício não é aplicado (LB p. 76).`);
      } else if (generica?.escolhaId) {
        const duplicada = this.actor.items.some((i) => i !== resultado && i.id !== resultado?.id
          && escolhaAptidaoGenerica(i)?.aptidaoId === generica.aptidaoId
          && escolhaAptidaoGenerica(i)?.escolhaId === generica.escolhaId);
        if (duplicada) ui.notifications.warn(`${item.name}: ${generica.nome} já foi comprado para ${generica.escolhaNome} — genérica só de novo para categoria diferente, sem acumular (LB p. 57). Confirme com o mestre.`);
      }
    }
    // v2.26.2 — Atalho: arrastar um EFEITO diretamente cria o item de
    // poder correspondente no nível mínimo do efeito, se não existir
    // (o fluxo documentado é arrastar o poder; o efeito sozinho custa
    // 0 PP — o poder é pago no nível dele). O item já está embutido
    // aqui (o super._onDropItem acima cria o embedded).
    if (item?.type === "jutsu" && textoId(item.system?.efeitoId)) {
      const efeito = efeitoComumPorId(textoId(item.system.efeitoId));
      if (efeito) {
        const temPoder = this.actor.jutsus().some((j) => (j.system?.poderId ?? "") === efeito.poderId && !(j.system?.efeitoId ?? ""));
        if (!temPoder) {
          const poder = poderComumPorId(efeito.poderId);
          if (poder && typeof this.actor.dadosItemPoder === "function") {
            await this.actor.createEmbeddedDocuments("Item", [this.actor.dadosItemPoder(poder, efeito.nivel ?? 1)]);
            const pp = typeof this.actor.pontosPoderes === "function" ? this.actor.pontosPoderes() : null;
            ui.notifications[pp && pp.restantes < 0 ? "warn" : "info"](`${poder.nome.replace(/\s*\(.*\)$/, "")} criado no Nv ${efeito.nivel ?? 1} (−${efeito.nivel ?? 1} PP${pp ? `; restam ${pp.restantes} PP` : ""}).`);
          }
        }
      }
    }
    // v2.55.0 — arrastar técnica restrita garante container da
    // origem + técnica escolhida (compra explícita; PP no container).
    if (item?.type === "jutsu" && textoId(item.system?.efeitoRestritoId)
      && typeof this.actor.garantirAcessoEfeitoRestrito === "function") {
      const acesso = await this.actor.garantirAcessoEfeitoRestrito(item);
      if (acesso?.criado) {
        const pp = typeof this.actor.pontosPoderes === "function" ? this.actor.pontosPoderes() : null;
        ui.notifications[pp && pp.restantes < 0 ? "warn" : "info"](`${acesso.container.name} criado no Nv ${acesso.container.system?.nivel ?? 1} com ${item.name} escolhida${pp ? ` (restam ${pp.restantes} PP)` : ""}.`);
      }
      if (acesso?.acima) {
        ui.notifications.warn(`${item.name} é Nv ${acesso.efeito.nivel} e o container ${acesso.container.name} está no Nv ${acesso.container.system?.nivel ?? 1} — suba o nível do container para rolar.`);
      }
    }
    // v2.52.0 — arrastar poder/container sem escolha: pendente na
    // hora, sem bloquear e sem efeito até escolher.
    if (item?.type === "jutsu" && textoId(item.system?.poderId) && !textoId(item.system?.efeitoId)) {
      const poderNovo = poderComumPorId(textoId(item.system.poderId));
      if (poderNovo && poderNovo.modelo !== "tecnicas-ganhas"
        && !(item.system?.efeitosEscolhidos?.length)) {
        ui.notifications.info(`${item.name}: escolha pendente — escolha os efeitos na ficha do poder (1 por nível); sem escolha, nenhum efeito entra.`);
      }
    }
    if (item?.type === "hijutsu" && item.system?.escolhaDefinida !== true
      && ["poderRestrito", "poderEAptidoes"].includes(item.system?.tipo ?? "")) {
      ui.notifications.info(`${item.name}: escolha pendente no container — escolha os efeitos na ficha do hijutsu; sem escolha definida, nenhum efeito restrito rola.`);
    }
    return resultado;
  }
}

/**
 * v2.80.0 — Ficha de Estudante da Academia como TIPO DE FICHA
 * diferente (pedido Ricardo com print do Sheet Configuration: só
 * existia "Ficha de Shinobi" no dropdown). Mesma ficha, sem
 * checkbox (a faixa saiu na v2.79.0): escolher este tipo na
 * configuração da ficha liga a regra do Estudante (LB p. 28 —
 * pontuação de Genin, sem pontos de poder). Quem lê a escolha é o
 * derivado (`flags.core.sheetClass`, gravado pelo núcleo ao salvar
 * o Sheet Configuration); voltar p/ Ficha de Shinobi desliga,
 * salvo marcação legada `criacao.estudanteAcademia` antiga.
 */
export class EstudanteAcademiaSheet extends ShinobiSheet {}

// Onda 69 — trava em execução nas ações da ficha (diálogo da
// recompensa/picker, compra/venda, uso): 2º clique durante a
// execução não reentra. Navegação/ajuste repetível fora.
envolverAcoesComTrava(ShinobiSheet.DEFAULT_OPTIONS.actions, {
  semTrava: new Set(["trocarAba", "alternarModo", "alternarImagem",
    "ajustarQuantidade", "editarItem", "abrirEfeitoClaHijutsu",
    "abrirInvocacao", "abrirMarionete", "abrirHud"]),
  chaveDe(nome, dataset) {
    const dados = Object.entries(dataset ?? {}).filter(([k]) => !k.startsWith("sns"))
      .sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("&");
    return `${this.actor?.uuid ?? this.actor?.id ?? "?"}|${nome}|${dados}`;
  }
});
