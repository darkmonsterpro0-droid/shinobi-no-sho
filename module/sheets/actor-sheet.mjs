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
 * sendo a do Foundry). Limite assumido da versão segura: arrastar
 * item do compêndio continua possível em Jogar (o drop é do
 * núcleo; bloquear exigiria interceptar o _onDrop — TODO).
 *
 * A ficha NÃO decide nada pelo jogador: os botões rolam testes e
 * debitam custos; escolher alvo, defesa e manobra é decisão de quem joga.
 * ---------------------------------------------------------------------------
 */

import {
  ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS,
  RANKS_JUTSU, ELEMENTOS, CLAS, HIJUTSUS, HIJUTSU_DETALHES,
  CLA_DETALHES, LIVROS_FONTE,
  ESPECIES_KUCHIYOSE, especiePorId, ncMaximoKuchiyose,
  custoChakraKuchiyose, quantidadeMaximaKuchiyose, armaFogoPorId, ferramentaPorId, textoPreRequisitos,
  detalheAptidaoItem, checarPreRequisito, textoPreRequisito, poderComumPorId, efeitoComumPorId,
  MARIONETES_EXEMPLO, dispositivoKugutsuPorId, dispositivoKugutsuDoItem,
  RECURSOS_ESPECIAIS, limitePoderPericia,
  EFEITOS_HIJUTSU, EFEITOS_CLA, efeitosDoItemHijutsu, efeitosDeCla, efeitosAcimaDoNivel, hijutsuIdPorNome,
  ACOES_SOCIAIS_YIN_YANG,
  compendioDisponivel, patentePorNC, normalizarBusca, correspondeBusca,
  escolhaAptidaoGenerica, resolverEscolhaAptidao, efeitoClaHijutsuVisivel, posseClaHijutsu, idAptidaoItem,
  claIdPorNome, claIdDoAtor, avisoOrigemRestrita, claNomeDoAtor, idHijutsuItem, origemRestritaDoItem, poderIdConhecido, efeitoIdConhecido, basicoIdConhecido, hijutsuIdConhecido, idBasicoItem,
} from "../config.mjs";
import { abrirDialogoEditarPoder } from "../dialogo-poder.mjs";
import { abrirFichaEfeitoClaHijutsu } from "./item-sheet.mjs";
import { updatePositionNaTela, renderizarJanelaNaTela } from "../janela.mjs";
import { escaparHtmlChat, estadoSeloFicha } from "../config.mjs";
import { resolverEscolhasRestrito, breakdownPassivas, breakdownRestritos, filtrarIndiceCompendio, CATALOGO_ITENS_SERVICOS_LB140, dadosCompraCatalogo } from "../automacao.mjs";
import { criarEscopoListeners } from "../registro.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/** v2.39.0 — Ícone de cada aba (os mesmos PNGs da antiga barra de
 * abas caseira; o `icon` do static TABS é classe FontAwesome, então
 * o caminho da imagem vai no contexto da parte "tabs"). A ordem das
 * chaves é a ordem das abas (a mesma de SHEET_TABS, config.mjs). */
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
function descricaoBreve(texto) {
  // v2.45.2 — tooltip sem citação de página (pedido do Ricardo).
  const t = (texto ?? "").replace(/<[^>]*>/g, "")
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
    return this._escopoListeners.ligar(elemento, evento, handler, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }

  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "actor"],
    // v2.40.2 — Tamanho padrão pedido pelo usuário (o print dele:
    // janela ~1370px de largura, organização aprovada). É só o
    // padrão de abertura: redimensionar continua livre e, em tela
    // menor, o _updatePosition limita a janela à área útil.
    position: { width: 1360, height: 820, left: 80, top: 40 },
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
      // v2.41.0 (bloco 1) — abre a ficha do efeito escolhido de
      // clã/hijutsu (aptidão/poder restrito, somente leitura).
      abrirEfeitoClaHijutsu: ShinobiSheet.#onAbrirEfeitoClaHijutsu,
      adquirirRestrita: ShinobiSheet.#onAdquirirRestrita,
      editarItem: ShinobiSheet.#onEditarItem,
      removerItem: ShinobiSheet.#onRemoverItem,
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
    principal: { template: "systems/shinobi-no-sho/templates/actor/principal.hbs", scrollable: [""] },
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

  /** Só dono ou mestre alterna para Editar (apresentação; a trava
   * real de escrita é a permissão do documento no Foundry). */
  _podeEditarModo() {
    return !!(game.user?.isGM || this.actor?.isOwner !== false);
  }

  _modo() {
    if (!this._podeEditarModo()) return "jogar";
    return ShinobiSheet._modoPorAtor.get(this.actor?.id ?? this.actor?.name ?? "?") ?? "jogar";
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
    ShinobiSheet._modoPorAtor.set(this.actor?.id ?? this.actor?.name ?? "?", modo);
    this.atualizarAposDocumento();
  }

  _estadoLista(aba) {
    const chave = `${this.actor?.id ?? this.actor?.name ?? "?"}:${aba}`;
    if (!ShinobiSheet._estadoListas.has(chave)) {
      ShinobiSheet._estadoListas.set(chave, { termo: "", recolhidas: new Set() });
    }
    return ShinobiSheet._estadoListas.get(chave);
  }

  /** Aplica termo + recolhimento ao DOM de uma aba (sem render). */
  _aplicarLista(abaEl) {
    const aba = abaEl?.dataset?.tab;
    if (!abaEl || !aba) return;
    const estado = this._estadoLista(aba);
    const buscando = !!normalizarBusca(estado.termo);
    let visiveis = 0;
    for (const secao of abaEl.querySelectorAll(".lista-secao")) {
      let visiveisSecao = 0;
      let ultimaVisivel = true;
      for (const linha of secao.querySelectorAll(".lista-linha, .lista-linha-aux")) {
        if (linha.classList.contains("lista-linha")) {
          const visivel = correspondeBusca(estado.termo, linha.dataset?.busca ?? linha.textContent ?? "");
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
      contagem.textContent = !buscando ? ""
        : visiveis > 0 ? `${visiveis} ${game.i18n?.localize?.("SHINOBI.ResultadosBusca") ?? ""}`.trim()
        : (game.i18n?.localize?.("SHINOBI.NenhumResultadoBusca") ?? "");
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
      if (botao.dataset.snsSecaoLigada) continue;
      botao.dataset.snsSecaoLigada = "1";
      this._ligar(botao, "click", (event) => {
        event.preventDefault();
        const abaEl = botao.closest(".sheet-body.tab");
        const secao = botao.closest(".lista-secao");
        if (!abaEl || !secao) return;
        const estado = this._estadoLista(abaEl.dataset.tab);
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
      && (p !== "kugutsu" || acesso.mostrarKugutsu));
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
      tab = "principal";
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
    }
    for (const secao of this.element?.querySelectorAll('.tab[data-group="primary"]') ?? []) {
      secao.classList.toggle("active", secao.dataset.tab === tab);
    }
    if (options._deferred || !this.rendered) return;
    if (anterior === tab && !options.force) return;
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
    this.actor._snsAtualizandoPelaFicha = true;
    try {
      await this.actor.update(dados);
    } finally {
      delete this.actor._snsAtualizandoPelaFicha;
    }
    await this.atualizarAposDocumento();
  }

  /** v2.39.0 — Fechar lembra a rolagem da aba ativa (reabrir volta
   * para a mesma aba, na mesma posição). */
  _onClose(options) {
    this._fecharEscopoListeners();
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
    const prefixoAba = `sns-${String(this.actor?.id ?? "ator").replace(/[^a-zA-Z0-9_-]/g, "")}`;
    for (const botao of this.element?.querySelectorAll('.sheet-tabs button[data-tab]') ?? []) {
      botao.id = `${prefixoAba}-aba-${botao.dataset.tab}`;
      botao.setAttribute("aria-controls", `${prefixoAba}-painel-${botao.dataset.tab}`);
      const painel = this.element?.querySelector(
        `.tab[data-group="primary"][data-tab="${botao.dataset.tab}"]`);
      if (painel) {
        painel.id = `${prefixoAba}-painel-${botao.dataset.tab}`;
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
        if (alvo) { event.preventDefault(); alvo.focus(); }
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
      botao.textContent = nome.textContent;
      if (nome.dataset.tooltip) botao.dataset.tooltip = nome.dataset.tooltip;
      const abrir = game.i18n?.localize?.("SHINOBI.Item.Abrir");
      botao.setAttribute("aria-label",
        `${abrir && abrir !== "SHINOBI.Item.Abrir" ? abrir : "Abrir"} ${nome.textContent.trim()}`);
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
      this._ligar(inputNome, "change", async () => {
        const valor = inputNome.value?.trim() ?? "";
        if (valor && valor !== this.actor.name) {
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
        if (!vis.length) { destacado = -1; return; }
        destacado = ((indice % vis.length) + vis.length) % vis.length;
        for (const o of opcoes) o.classList.toggle("destacada", o === vis[destacado]);
        buscaCla.setAttribute("aria-activedescendant", vis[destacado].id);
        vis[destacado].scrollIntoView?.({ block: "nearest" });
      };
      const filtrar = () => {
        const termo = normalizarBusca(buscaCla.value);
        const rotuloAtual = normalizarBusca(buscaCla.dataset.rotulo ?? "");
        // Sem termo (ou ainda mostrando o clã atual): lista inteira.
        const mostrarTudo = !termo || termo === rotuloAtual;
        for (const o of opcoes) {
          // v2.41.0 (bloco 2) — correspondeBusca dobra vogal longa
          // dos dois lados: "hyuga" acha "Hyuuga" (o reteste viu
          // "hyuga" não achar e "hyu" achar).
          o.hidden = !mostrarTudo && !correspondeBusca(buscaCla.value, o.textContent);
        }
      };
      const abrir = () => {
        if (!lista) return;
        filtrar();
        lista.hidden = false;
        buscaCla.setAttribute("aria-expanded", "true");
      };
      const cancelar = () => {
        buscaCla.value = buscaCla.dataset.rotulo ?? "";
        fechar();
      };
      const escolher = async (opcao) => {
        if (!opcao) return;
        const valor = opcao.dataset.valor ?? "";
        buscaCla.value = opcao.dataset.rotulo ?? valor;
        buscaCla.dataset.rotulo = buscaCla.value;
        if (oculto) oculto.value = valor;
        fechar();
        if (valor !== (this.actor.system.identidade?.cla ?? "").trim()) {
          await this._atualizarAtor({
            "system.identidade.cla": valor,
            "system.identidade.claId": claIdPorNome(valor) ?? ""
          });
        }
      };
      this._ligar(buscaCla, "focus", () => { abrir(); buscaCla.select?.(); });
      this._ligar(buscaCla, "input", () => { abrir(); destacar(0); });
      this._ligar(buscaCla, "keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (lista?.hidden) { abrir(); destacar(event.key === "ArrowDown" ? 0 : visiveis().length - 1); }
          else destacar(destacado + (event.key === "ArrowDown" ? 1 : -1));
        } else if (event.key === "Enter") {
          if (!lista?.hidden && destacado >= 0) {
            event.preventDefault();
            escolher(visiveis()[destacado]);
          }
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
    const corpo = this.element?.querySelector(".sheet-body");
    if (corpo && this._restaurarScroll === ativa) {
      corpo.scrollTop = this._scrollAba[ativa] ?? 0;
      this._restaurarScroll = null;
    }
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
      const chave = `${e.em}:${(e.sinal ?? "").trim().toLowerCase()}`;
      if (!extrasPorFonte.has(chave)) extrasPorFonte.set(chave, []);
      extrasPorFonte.get(chave).push(e);
    }
    const normFonte = (s) => (s ?? "").trim().toLowerCase();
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
        const efeito = (item?.system?.efeitoRestritoId ?? "").trim();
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
    const claNome = (sys.identidade?.cla ?? "").trim();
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
    if (hab?.valor !== undefined && hab?.valor !== null) return hab.valor;
    return (sys.atributos?.[h.atributo]?.valor ?? 0) + (hab?.base ?? h.base ?? 3) + (hab?.outro ?? 0);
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
    const imgAtor = (this.actor.img ?? "").trim();
    context.retratoImg = imgAtor ? this.actor.img : retratoPadrao;
    const tokenSrc = (this.actor.prototypeToken?.texture?.src ?? "").trim();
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
    const claSalvo = (sys.identidade?.cla ?? "").trim();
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
    context.ryosTotal = typeof this.actor.ryosTotalDerivado === "function"
      ? this.actor.ryosTotalDerivado()
      : (sys.ryos ?? 0) + (sys.ryosGuardados ?? 0);
    // v2.19.0 — Qual imagem o cabeçalho exibe (o interruptor alterna).
    context.mostrarToken = this._mostrarToken;
    // v2.10.0 — Percentual das barras de recurso (só apresentação: o
    // preenchimento da barra é visual; o valor está no texto ATUAL /
    // MÁXIMO e no aria-label. Vitalidade pode ser negativa — trava em 0).
    const pctRecurso = (valor, max) => (max > 0 ? Math.max(0, Math.min(100, Math.round((valor / max) * 100))) : 0);
    context.pctVitalidade = pctRecurso(sys.recursos?.vitalidade?.value ?? 0, sys.recursos?.vitalidade?.max ?? 0);
    // v3.21.0 (Onda 12) — estado do selo do cabeçalho (só visual+texto).
    context.estadoSelo = estadoSeloFicha(sys.recursos?.vitalidade?.value ?? 0,
      sys.recursos?.vitalidade?.max ?? 0);
    context.pctChakra = pctRecurso(sys.recursos?.chakra?.value ?? 0, sys.recursos?.chakra?.max ?? 0);
    context.pctAbsorcao = pctRecurso(sys.recursos?.absorcao?.value ?? 0, sys.recursos?.absorcao?.max ?? 0);
    // v2.40.1 — Marionete não tem Vitalidade/Chakra próprios
    // (H2 p. 89): o cabeçalho mostra a Absorção derivada
    // (atual editável em system.marionete.absorcaoAtual, máximo
    // derivado de Mecanismos/tamanho/conjunto) em vez de barras
    // zeradas que pareciam bug de inicialização.
    const absorcaoMarionete = sys.derivados?.marionete;
    context.absorcaoMarionete = absorcaoMarionete ? {
      value: sys.marionete?.absorcaoAtual ?? absorcaoMarionete.absorcaoAtual ?? 0,
      max: absorcaoMarionete.absorcaoMax ?? 0,
      pct: pctRecurso(sys.marionete?.absorcaoAtual ?? absorcaoMarionete.absorcaoAtual ?? 0, absorcaoMarionete.absorcaoMax ?? 0)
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
    const rmAtributos = typeof this.actor.atributosResistenciaMaior === "function"
      ? this.actor.atributosResistenciaMaior() : [];
    context.atributos = ATRIBUTOS.map((a) => ({
      ...a, valor: sys.atributos?.[a.id]?.valor ?? 0, limite: sys.atributos?.[a.id]?.limite ?? sys.nivel ?? 4,
      outro: sys.atributos?.[a.id]?.outro ?? 0, precisao: sys.atributos?.[a.id]?.precisao ?? sys.atributos?.[a.id]?.valor ?? 0,
      resistenciaMaior: rmAtributos.includes(a.id),
      resistenciaMaiorTooltip: rmAtributos.includes(a.id)
        ? `Resistência Maior (${a.nome}): refazer um teste de resistência de ${a.nome} recém-realizado, aceitando a segunda rolagem — botão no chat após rolar (LB p. 76).`
        : ""
    }));
    context.habilidades = HABILIDADES_COMBATE.map((h) => ({
      ...h, base: sys.habilidades?.[h.id]?.base ?? 3, valor: this._valorHabilidade(sys, h),
      outro: sys.habilidades?.[h.id]?.outro ?? 0
    }));
    // v2.41.0 bloco 3 — o total da linha é a PRECISÃO de teste
    // (nível + Perito +2 quando comprado para a perícia, LB p. 76);
    // a origem do bônus vai no tooltip e na marca "+2" ao lado.
    const pdmSimplificado = this.actor.type === "npc" && (sys.pdm?.modo ?? "") === "simplificado";
    context.pericias = PERICIAS.filter((p) => this.actor.type === "invocacao" || !p.somenteInvocacao).map((p) => {
      // PdM simplificado: exibição = atributo (LB p. 280–281), igual à rolagem.
      const nivel = pdmSimplificado ? (sys.atributos?.[p.atributo]?.valor ?? 0)
        : (sys.pericias?.[p.id]?.valor ?? 0);
      const peritoBonus = sys.pericias?.[p.id]?.peritoBonus
        ?? (typeof this.actor.bonusPerito === "function" ? this.actor.bonusPerito(p.id) : 0);
      const precisao = sys.pericias?.[p.id]?.precisao ?? (nivel + peritoBonus);
      return {
        ...p, pontos: sys.pericias?.[p.id]?.pontos ?? 0, valor: precisao, nivel, peritoBonus,
        outro: sys.pericias?.[p.id]?.outro ?? 0,
        totalTooltip: peritoBonus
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
      ...s, valor: sys.sociais?.[s.id]?.valor ?? 0
    }));
    // Testes sociais da planilha (LB p. 53–55).
    context.testesSociais = TESTES_SOCIAIS.map((t) => ({
      ...t, valor: sys.derivados?.testesSociais?.[t.id] ?? 0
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
      { id: "yin", nome: "Yin", valor: sys.sociais?.yin?.valor ?? 0 },
      { id: "yang", nome: "Yang", valor: sys.sociais?.yang?.valor ?? 0 }
    ];
    context.acoesSociaisYinYang = ACOES_SOCIAIS_YIN_YANG.map((a) => ({
      ...a, valor: sys.derivados?.acoesSociais?.[a.id] ?? 0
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
    context.poderesForaCatalogo = typeof this.actor.poderesForaCatalogo === "function" ? this.actor.poderesForaCatalogo() : [];
    // v2.63.2 — técnica restrita POSSUÍDA (item materializado, ex.:
    // Controle de Caloria) aparece em Poderes p/ usar/remover; o
    // catálogo do clã continua fora (decisão v2.45.1).
    context.tecnicasRestritas = this.actor.items.filter((i) => i.type === "jutsu"
      && (i.system?.efeitoRestritoId ?? "").trim());
    // v3.12.0 — aviso somente leitura das escolhas do container
    // (resolverEscolhasRestrito): órfã/acima do nível aparece, nada
    // é gravado, apagado nem bloqueado por este aviso.
    context.containersRestritos = this.actor.items
      .filter((i) => i.type === "hijutsu")
      .map((item) => {
        const origemTipo = (item.system?.claId ?? "").trim() ? "cla" : "hijutsu";
        const origemId = (item.system?.claId ?? "").trim()
          || (item.system?.hijutsuId ?? "").trim();
        const avisosEscolhasRestrito = origemId
          ? resolverEscolhasRestrito(origemTipo, origemId, {
              nivel: item.system?.nivel ?? 1,
              escolhas: (item.system?.efeitosEscolhidos ?? [])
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
          rotulo: s.usavel ? `${s.nome} — usar`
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
    // v2.15.0 — Equipamentos enriquecidos com `ehArma` (a caixa
    // "Equipada" só aparece nas armas — ver Golpear).
    // v2.20.0 — Aba dividida como o livro (LB cap. 6; GAS p. 56–60):
    // Armas, Armaduras e Trajes, Itens e Serviços — cada linha exibe
    // inline os dados principais do item (ver resumoEquipamento()).
    // Armas de fogo e ferramentas já tinham seção própria e resumo
    // inline (v1.2.0/v1.3.0). `equipamentos` continua com todos os
    // itens (a conta de compartimentos abaixo usa a lista completa).
    context.equipamentos = this.actor.items.filter((i) => i.type === "equipamento").map((item) => ({
      item, ehArma: this.actor.ehArmaCorpoACorpo(item) || this.actor.ehArmaDistancia(item),
      resumo: this.actor.resumoEquipamento(item)
    }));
    const grupoEquipamento = (secao) => context.equipamentos.filter((e) => e.resumo.secao === secao);
    context.equipamentosArmas = grupoEquipamento("armas");
    context.equipamentosArmaduras = grupoEquipamento("armaduras");
    context.equipamentosItens = grupoEquipamento("itens");
    // v1.2.0 — Armas de Fogo (GAS p. 56–58): armas da ficha
    // enriquecidas com o detalhe (alcance efetivo, dano, manuseio,
    // carregada/danificada/modificada) e validação (só avisa, não
    // bloqueia). A munição total entra no aviso de falta de munição.
    const bonusArmas = typeof this.actor.bonusArmasFogo === "function" ? this.actor.bonusArmasFogo() : {};
    context.bonusArmasFogo = bonusArmas;
    context.municaoTotal = typeof this.actor.municaoTotal === "function" ? this.actor.municaoTotal() : 0;
    context.armasFogo = typeof this.actor.armasFogo === "function" ? this.actor.armasFogo().map((item) => {
      const detalhe = typeof this.actor.detalheArmaFogo === "function" ? this.actor.detalheArmaFogo(item) : null;
      return {
        item, detalhe,
        alcanceEfetivo: typeof this.actor.alcanceEfetivoArmaFogo === "function" ? this.actor.alcanceEfetivoArmaFogo(item) : 0,
        danoArma: typeof this.actor.danoArmaArmaFogo === "function" ? this.actor.danoArmaArmaFogo(item) : 0,
        danoBase: typeof this.actor.danoBaseDistanciaArmaFogo === "function" ? this.actor.danoBaseDistanciaArmaFogo(item) : 0,
        cdEfetiva: typeof this.actor.cdEfetivaArmaFogo === "function" ? this.actor.cdEfetivaArmaFogo(item) : 0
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
      ...context.equipamentos.filter((e) => e.resumo?.secao === "armasFogo" && (e.item.system?.tipo ?? "").trim().toLowerCase() === "munição").map((e) => ({ ...e, ehFogo: true, ehMunicao: true }))
    ];
    // v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
    // LB p. 130, 134–135): ferramentas da ficha enriquecidas
    // com o detalhe (alcance efetivo, ação efetiva) e validação (só
    // avisa, não bloqueia). A quantidade do item é o estoque.
    const bonusFerramentas = typeof this.actor.bonusFerramentas === "function" ? this.actor.bonusFerramentas() : {};
    context.bonusFerramentas = bonusFerramentas;
    context.ferramentas = typeof this.actor.ferramentas === "function" ? this.actor.ferramentas().map((item) => {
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
    // Compartimentos (LB p. 127): até 3 sem penalidade; acima disso,
    // −3 m no deslocamento e −1 de precisão por compartimento excedente.
    // v2.9.0 — Burro de Carga (GAS p. 41): limite 4 com Força 4, 5 com
    // Força 8, 6 com Força 12.
    const compTotal = context.equipamentos.reduce((s, e) => s + (e.item.system?.compartimentos ?? 0), 0);
    const forca = this.actor?.atributo?.("for") ?? 0;
    const temBurro = typeof this.actor?.temAptidao === "function" ? this.actor.temAptidao("burroDeCarga") : false;
    // v2.26.0 — Armadura vestida (LB p. 136, 139): o delta de
    // compartimentos da tabela soma ao limite (Colete Ninja +1; Colete
    // Resistente e Armadura de Batalha −1; Reforçada −2).
    const deltaArmadura = typeof this.actor?.deltaCompartimentosArmadura === "function" ? this.actor.deltaCompartimentosArmadura() : 0;
    const limiteCompartimentos = (temBurro ? (forca >= 12 ? 6 : forca >= 8 ? 5 : forca >= 4 ? 4 : 3) : 3) + deltaArmadura;
    context.compartimentos = {
      total: compTotal,
      limite: limiteCompartimentos,
      excedente: Math.max(0, compTotal - limiteCompartimentos),
      penalidadeDeslocamento: Math.max(0, compTotal - limiteCompartimentos) * 3,
      penalidadePrecisao: Math.max(0, compTotal - limiteCompartimentos)
    };
  }

  /** Aba Kuchiyose. */
  _prepararKuchiyose(context) {
    const sys = this.actor.system;
    // v1.6.0 — Kuchiyose (LB p. 224–232; GAS p. 46–47; H1; H2): catálogo
    // de espécies, poder do invocador, invocações vinculadas e
    // validação da ficha da invocação (só avisa, nunca bloqueia).
    context.eInvocacao = this.actor.type === "invocacao";
    context.especiesKuchiyose = ESPECIES_KUCHIYOSE;
    context.kuchiyose = typeof this.actor.temKuchiyose === "function" ? this.actor.temKuchiyose() : null;
    context.especieKuchiyose = typeof this.actor.especieKuchiyose === "function" ? this.actor.especieKuchiyose() : null;
    context.invocacoes = (typeof this.actor.invocacoes === "function" ? this.actor.invocacoes() : []).map((a) => ({
      id: a.id, name: a.name, nc: a.system?.nivel ?? 4,
      especieNome: especiePorId(a.system?.kuchiyose?.especie ?? "")?.nome ?? ""
    }));
    context.validacaoKuchiyoseFicha = typeof this.actor.validarKuchiyoseFicha === "function"
      ? this.actor.validarKuchiyoseFicha()
      : { ok: true, avisos: [] };
    context.usosKuchiyoseRestantes = typeof this.actor.usosKuchiyoseRestantes === "function"
      ? this.actor.usosKuchiyoseRestantes()
      : 0;
    context.danoCorpoACorpo = this.actor.type === "invocacao" ? (sys.derivados?.danoCorpoACorpo ?? 0) : null;
    // NC máx. e custo da invocação escolhida na aba (só no invocador).
    if (context.kuchiyose) {
      const especieSel = especiePorId(this._kuchiyoseEspecie ?? "");
      context.kuchiyoseEspecieId = this._kuchiyoseEspecie ?? "";
      context.kuchiyoseQuantidade = this._kuchiyoseQuantidade ?? 1;
      context.kuchiyoseEspecieSel = especieSel;
      context.kuchiyoseNcMaximo = especieSel ? ncMaximoKuchiyose(context.kuchiyose.nivel, this._kuchiyoseQuantidade ?? 1, especieSel) : null;
      context.kuchiyoseCusto = custoChakraKuchiyose(context.kuchiyose.nivel);
      context.kuchiyoseQtdMaxima = especieSel ? quantidadeMaximaKuchiyose(especieSel) : 2;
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
    context.kugutsuExemploId = this._kugutsuExemplo ?? "";
    context.kugutsuNome = this._kugutsuNome ?? "";
    context.kugutsuTamanho = this._kugutsuTamanho ?? "Média";
    context.marionetes = (context.resumoKugutsu?.marionetes ?? []).map((a) => ({
      id: a.id, name: a.name,
      tamanho: a.system?.marionete?.tamanho ?? "Média",
      absorcaoAtual: a.system?.marionete?.absorcaoAtual ?? 0,
      absorcaoMax: a.system?.derivados?.marionete?.absorcaoMax ?? 0,
      conectada: a.system?.marionete?.conectada ?? false,
      conjuntoAkahigi: a.system?.marionete?.conjuntoAkahigi ?? false
    }));
    context.dispositivosMarionete = (sys.marionete?.dispositivos ?? []).map((d) => ({
      ...d, detalhe: dispositivoKugutsuPorId(d.id ?? "")
    }));
    context.derivadosMarionete = sys.derivados?.marionete ?? null;
  }


  /** Teste de atributo: 2d8 + Precisão do atributo (LB p. 248). */
  static async #onRollAtributo(event, target) {
    const id = target.dataset.atributo;
    const nome = ATRIBUTOS.find((a) => a.id === id)?.nome ?? id;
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
    const teste = TESTES_SOCIAIS.find((t) => t.id === id);
    await this.actor.rollTesteSocial(id, teste?.nome ?? id);
  }

  /**
   * Teste de perícia: 2d8 + nível da perícia (LB p. 248).
   * Perícia treinada [x] só pode ser usada com pelo menos 1 ponto gasto
   * (LB p. 35) — o botão bloqueia e avisa, em vez de rolar errado.
   */
  static async #onRollPericia(event, target) {
    const id = target.dataset.pericia;
    const per = PERICIAS.find((p) => p.id === id);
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
    const nome = HABILIDADES_COMBATE.find((h) => h.id === id)?.nome ?? id;
    await this.actor.rollTeste(this.actor.habilidade(id), nome);
  }

  static async #onAlternarMetaControle(event, target) {
    await this.actor?.alternarMetaControle(target.dataset.metaId, target.dataset.opcao || null);
    this.render({ parts: ["aptidoes"] });
  }
  // v3.20.0 — sentidos (fonte única): ligar/desligar ou usar olfato
  // (Shift = ambiente forte, Dif 30); custo/alcance são do ator.
  static async #onAlternarSentido(event, target) {
    await this.actor?.alternarSentido(target.dataset.snsId,
      { ambienteForte: !!event?.shiftKey });
    this.render({ parts: ["aptidoes", "header"] });
  }
  static async #onUsarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    // v2.36.0 — Meteoros mirado (LB p. 108): mesma caixa do HUD, na
    // linha do item na aba Poderes.
    const meteorosMirado = !!target.closest(".item")?.querySelector("[data-meteoros-mirado]")?.checked;
    if (item) await item.usar({ meteorosMirado, abrirOpcoesUso: !!event?.shiftKey });
  }

  /** v2.26.2 — Usa um efeito de clã/hijutsu (seção "Poderes de Clã/Hijutsu" da aba Poderes): debita o chakra e posta o uso no chat (ver usarEfeitoClaHijutsu). */
  static async #onUsarEfeitoClaHijutsu(event, target) {
    const res = await this.actor.usarEfeitoClaHijutsu(target.dataset.efeitoId ?? "", { abrirOpcoesUso: !!event?.shiftKey });
    if (res && !res.ok && res.motivo) ui.notifications.warn(res.motivo);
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
    const seletor = this.element?.querySelector("[data-restrita-adquirir]");
    const valor = seletor?.value ?? "";
    if (!valor) { ui.notifications.warn("Escolha a aptidão restrita para adquirir."); return; }
    const [origemTipo, origem, efeitoId] = valor.split("|");
    const itemOrigem = origemTipo === "cla" ? null : origemRestritaDoItem(this.actor.items, origem);
    const efeitos = origemTipo === "cla" ? efeitosDeCla(origem) : efeitosDoItemHijutsu(itemOrigem ?? origem);
    const efeito = efeitos.find((e) => e.id === efeitoId);
    if (!efeito) { ui.notifications.warn("Aptidão restrita não encontrada no catálogo."); return; }
    await this.actor.createEmbeddedDocuments("Item", [{
      name: efeito.nome, type: "talento", img: efeito.img ?? undefined,
      system: {
        restrita: true, aptidaoId: efeito.id,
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
    const delta = Number(target.dataset.delta) || 0;
    const atual = Math.max(0, Number(item.system?.quantidade) || 0);
    const nova = Math.max(0, atual + delta);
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
    const opcoesFicha = itens.map((i) => `<option value="${i.id}">${escaparHtmlChat(i.name)} — ${i.system.preco ?? 0} Ryos (qtd ${i.system.quantidade ?? 0}${i.system.origemAquisicao === "vila" ? ", da vila" : ""})</option>`).join("");
    // v3.22.0 — Catálogo LB p.140 comprável (item entra na ficha;
    // serviço só debita). Vender continua só item da ficha.
    const opcoesCatalogo = modo === "comprar"
      ? `<optgroup label="Catálogo LB p. 140">${CATALOGO_ITENS_SERVICOS_LB140.map((i) =>
          `<option value="catalogo:${i.id}">${escaparHtmlChat(i.nome)} — ${i.preco} Ryos${i.servico ? " (serviço)" : ""}</option>`).join("")}</optgroup>` : "";
    const opcoes = (opcoesFicha ? `<optgroup label="Na ficha">${opcoesFicha}</optgroup>` : "") + opcoesCatalogo;
    const r = await foundry.applications.api.DialogV2.input({
      window: { title: modo === "comprar" ? "Comprar (LB p. 126)" : "Vender por metade (LB p. 126)" },
      content: `<div><p><label>Item <select name="itemId">${opcoes}</select></label></p>
        <p><label>Quantidade <input type="number" name="quantidade" min="1" step="1" value="1" /></label></p>
        <p>Total de Ryos: ${this.actor.ryosTotalDerivado()} (mãos + guardados).</p></div>`,
      modal: true, rejectClose: false,
      ok: { label: modo === "comprar" ? "Comprar" : "Vender" }
    }).catch(() => null);
    if (!r) return;
    const qtd = Math.max(1, Math.floor(Number(r.quantidade) || 1));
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
    const caixas = atores.map((a) => `<p><label><input type="checkbox" name="participante" value="${a.id}" ${a.id === this.actor.id ? "checked" : ""} /> ${escaparHtmlChat(a.name)}</label></p>`).join("");
    const r = await foundry.applications.api.DialogV2.input({
      window: { title: "Recompensa de missão (LB p. 286–287)" },
      content: `<div><p><label>Rank <select name="rank">${["D","C","B","A","S"].map((x) => `<option value="${x}">${x}</option>`).join("")}</select></label></p>${caixas}</div>`,
      modal: true, rejectClose: false, ok: { label: "Creditar" }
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
    const ator = target.dataset.atorId
      ? game.actors?.get(target.dataset.atorId) : this.actor;
    if (ator) await ator.dispensarInvocacao();
  }

  static async #onRemoverItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: item.name },
      content: `<p>${game.i18n.localize("SHINOBI.Remover")} <strong>${escaparHtmlChat(item.name)}</strong>?</p>`
    });
    if (confirmar) await item.delete();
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
    const livroDe = (nome) => nome.includes("guia-avancado") ? "Guia Avançado"
      : nome.includes("vol-2") ? "Hijutsus Vol. 2"
      : nome.includes("hijutsus-4-1b") ? "Livro de Hijutsus 4.1.b" : "Livro Básico";
    const entradas = [];
    for (const pack of game.packs ?? []) {
      if (pack.metadata?.packageName !== "shinobi-no-sho-compendium"
        || pack.metadata?.type !== "Item") continue;
      const indice = await pack.getIndex();
      for (const e of indice) entradas.push({
        uuid: e.uuid, name: e.name, livro: livroDe(pack.metadata.name ?? ""),
        categoria: e.system?.categoria || e.system?.origemTipo || e.type || "",
        claId: e.system?.claId ?? "",
        nivel: e.system?.nivelComprado || e.system?.nivel || 0 });
    }
    if (!entradas.length) { ui.notifications?.warn("Compêndio filtrado: nenhum pack de itens do módulo encontrado."); return; }
    const ncMax = Math.floor((this.actor.system?.nivel ?? 4) / 2);
    const opcoes = (valores) => ["", ...new Set(valores.filter(Boolean))].sort()
      .map((v) => `<option value="${escaparHtmlChat(v)}">${escaparHtmlChat(v || "Todos")}</option>`).join("");
    const linhas = entradas.map((e) => `<label class="picker-linha" data-nome="${escaparHtmlChat(e.name)}"
      data-livro="${escaparHtmlChat(e.livro)}" data-categoria="${escaparHtmlChat(e.categoria)}"
      data-cla="${escaparHtmlChat(e.claId)}" data-nivel="${e.nivel}">
      <input type="radio" name="uuid" value="${escaparHtmlChat(e.uuid)}" />
      ${escaparHtmlChat(e.name)} <small>${escaparHtmlChat(e.livro)} · ${escaparHtmlChat(e.categoria)}${e.claId ? ` · ${escaparHtmlChat(e.claId)}` : ""}${e.nivel ? ` · Nv ${e.nivel}` : ""}</small></label>`).join("");
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: "Compêndio filtrado — adicionar à ficha" },
      content: `<div class="picker-compendio">
        <p><label>Livro <select name="fLivro">${opcoes(entradas.map((e) => e.livro))}</select></label>
        <label>Categoria <select name="fCategoria">${opcoes(entradas.map((e) => e.categoria))}</select></label>
        <label>Clã <select name="fCla">${opcoes(entradas.map((e) => e.claId))}</select></label>
        <label><input type="checkbox" name="fNc" checked /> Só até o limite do NC (Nv ≤ ${ncMax})</label>
        <label>Buscar <input type="search" name="fTexto" /></label></p>
        <div class="picker-lista">${linhas}</div></div>`,
      modal: true, rejectClose: false, ok: { label: "Adicionar" },
      render: (ev, dialog) => {
        const raiz = dialog?.element ?? ev?.target ?? null;
        if (!raiz?.querySelector) return;
        const filtrar = () => {
          const v = (n) => raiz.querySelector(`[name="${n}"]`)?.value ?? "";
          const visiveis = new Set(filtrarIndiceCompendio(entradas, {
            livro: v("fLivro"), categoria: v("fCategoria"), claId: v("fCla"),
            ncMax: raiz.querySelector('[name="fNc"]')?.checked ? ncMax : null,
            texto: v("fTexto") }).map((e) => e.uuid));
          for (const linha of raiz.querySelectorAll(".picker-linha"))
            linha.hidden = !visiveis.has(linha.querySelector("input")?.value);
        };
        for (const campo of raiz.querySelectorAll("select,input"))
          campo.addEventListener("input", filtrar);
        filtrar();
      }
    }).catch(() => null);
    if (!resultado?.uuid) return;
    const doc = await fromUuid(resultado.uuid).catch(() => null);
    if (!doc) { ui.notifications?.warn("Compêndio filtrado: entrada não encontrada."); return; }
    await this.actor.createEmbeddedDocuments("Item", [doc.toObject()]);
  }

  static #onEditarRetrato(event, target) {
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
    else await item.update({ "system.equipada": false });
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
  static async #onInvocar(event, target) {
    const especieId = this._kuchiyoseEspecie ?? "";
    const quantidade = this._kuchiyoseQuantidade ?? 1;
    await this.actor.rollInvocar({ especieId, quantidade });
  }

  /**
   * v1.6.0 — Criar a ficha da invocação (ator tipo "invocacao") com o
   * NC máximo do poder usado (LB p. 224–227). O jogador ajusta os
   * atributos na ficha criada.
   */
  static async #onCriarInvocacao(event, target) {
    const especieId = this._kuchiyoseEspecie ?? "";
    const quantidade = this._kuchiyoseQuantidade ?? 1;
    const criado = await this.actor.criarInvocacao({ especieId, quantidade });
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
    const exemploId = this._kugutsuExemplo ?? "";
    const nome = (this._kugutsuNome ?? "").trim();
    const tamanho = this._kugutsuTamanho ?? "Média";
    const criado = await this.actor.criarMarionete({ nome, exemploId, tamanho });
    if (criado) ui.notifications.info(`${criado.name} — ficha criada. Ajuste os dispositivos e os parâmetros na ficha da marionete.`);
  }

  /** v1.7.0 — Criar o conjunto Akahigi (H2 p. 97–98): 100 marionetes, 40 de chakra, 1× por cena. */
  static async #onCriarConjuntoAkahigi(event, target) {
    const criado = await this.actor.criarConjuntoAkahigi();
    if (criado) ui.notifications.info(`${criado.name} — conjunto criado.`);
  }

  /** v1.7.0 — Abre a ficha de uma marionete vinculada ao marionetista. */
  static async #onAbrirMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete?.sheet) marionete.sheet.render({ force: true });
  }

  /** v1.7.0 — Conectar os fios de chakra (ação parcial + 1 chakra — H2 p. 85). */
  static async #onConectarMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.conectarMarionete(marionete);
  }

  /** v1.7.0 — Desconectar os fios de chakra (ação livre — H2 p. 85). */
  static async #onDesconectarMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.desconectarMarionete(marionete);
  }

  /** v1.7.0 — Reparar a marionete (restaura a absorção — H2 p. 89). */
  static async #onRepararMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.repararMarionete(marionete);
  }

  /** v1.7.0 — Ejetar o Receptáculo para outra marionete (Hitokugutsu Completa — H2 p. 99–100). */
  static async #onEjetarReceptaculo(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.ejetarReceptaculo(marionete);
  }

  /** v1.7.0 — Remover um dispositivo instalado na ficha da marionete. */
  static async #onRemoverDispositivo(event, target) {
    const idx = parseInt(target.dataset.index ?? "-1", 10);
    if (idx < 0) return;
    const lista = [...(this.actor.system.marionete?.dispositivos ?? [])];
    lista.splice(idx, 1);
    await this.actor.update({ "system.marionete.dispositivos": lista });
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
    const exp = this.actor.system.criacao?.exp ?? 0;
    if (exp < 100) return;
    const ncAtual = this.actor.system.nivel ?? 4;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("SHINOBI.Criacao.EvoluirPorExp") },
      content: `<p>${game.i18n.localize("SHINOBI.Criacao.EvoluirPorExpConfirmar")} NC ${ncAtual} → NC ${ncAtual + 1}? ${game.i18n.localize("SHINOBI.Criacao.EvoluirPorExpNota")}</p>`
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
    await abrirDialogoEditarPoder(this.actor, target.dataset.poderId ?? "");
  }

  static async #onSubmit(event, form, formData) {
    const dados = { ...formData.object };
    // v1.6.0 — a escolha da aba Kuchiyose é transitória (não é dado da
    // ficha): guarda na instância para a aba não perder a seleção no
    // re-render, e NÃO envia ao Actor.
    if (dados.kuchiyoseEspecie !== undefined) this._kuchiyoseEspecie = dados.kuchiyoseEspecie;
    if (dados.kuchiyoseQuantidade !== undefined) this._kuchiyoseQuantidade = parseInt(dados.kuchiyoseQuantidade, 10) || 1;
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
    await this._atualizarAtor(dados);
  }

  /**
   * Drag-and-drop: a sheet V2 já cria o Item solto como embedded.
   * Rank de jutsu é tabela de REFERÊNCIA, não pré-requisito (LB p. 30)
   * — por isso NÃO bloqueia a entrada. Só avisa quando o nível usado
   * do poder passa do Limite de Poder (metade do NC, LB p. 27).
   */
  async _onDropItem(event, item) {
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
        return;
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
        ui.notifications.info(`${item.name}: gratuita (${this.actor.aptidoes().length + 1}ª das 3 aptidões gratuitas).`);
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
      const poderIdNovo = (item.system?.poderId ?? "").trim();
      const efeitoIdNovo = (item.system?.efeitoId ?? "").trim();
      const basicoIdNovo = (item.system?.basicoId ?? "").trim();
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
      const efeitoRestritoNovo = (item.system?.efeitoRestritoId ?? "").trim();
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
      const claContainerNovo = (item.system?.claId ?? "").trim();
      const tipos = [...new Set([...this.actor.tiposHijutsu(), item.name])];
      const idNovoHijutsu = idHijutsuItem(item);
      if (claContainerNovo && this.actor.items.some((i) => i.type === "hijutsu"
        && (i.system?.claId ?? "").trim() === claContainerNovo)) {
        ui.notifications.warn(`${item.name}: container de clã já possuído — a duplicada entrou mesmo assim e o PP conta de novo. Confirme com o mestre.`);
      }
      if ((item.system?.hijutsuId ?? "").trim() && !hijutsuIdConhecido(item.system.hijutsuId)) {
        ui.notifications.warn(`${item.name}: hijutsu desconhecido (${item.system.hijutsuId.trim()}) — sem efeitos do catálogo até o mestre corrigir.`);
      } else if (idNovoHijutsu && this.actor.items.some((i) => i.type === "hijutsu" && idHijutsuItem(i) === idNovoHijutsu)) {
        ui.notifications.warn(`${item.name}: hijutsu já possuído — a duplicada entrou mesmo assim. Confirme com o mestre.`);
      }
      if (cla && !claContainerNovo) {
        ui.notifications.warn(`Clã (${cla}) e Hijutsu (${item.name}) no mesmo personagem: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre.`);
      } else if (!claContainerNovo && tipos.length > 1 && ![...this.actor.items.filter((i) => i.type === "hijutsu").map((i) => idHijutsuItem(i)), idNovoHijutsu].some((id) => ["hachimon", "senjutsu"].includes(id))) {
        ui.notifications.warn(`Mais de um tipo de Hijutsu (${tipos.join(", ")}): sem clã, no máximo 1 tipo, salvo se a regra do hijutsu permitir — ex.: Hachimon, Senjutsu (LB p. 29).`);
      }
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
    if (item?.type === "talento" || (item?.type === "jutsu" && (item.system?.efeitoRestritoId ?? "").trim())) {
      const avisoOrigem = avisoOrigemRestrita(this.actor, item);
      if (avisoOrigem) ui.notifications.warn(avisoOrigem);
    }
    if (item?.type === "talento") {
      // v2.49.0 — Arrastar aptidão já possuída (restritas do compêndio
      // incluídas): avisa sem bloquear — evolução é ação na ficha da
      // aptidão (Editar > Evoluir, +2 PP); repetível p/ outra escolha
      // (Especialista, Dano Extra, Usar Arma, genéricas) não avisa.
      const idNovo = idAptidaoItem(item);
      const repetiveis = ["especialista", "danoExtra", "usarArma", "maestria",
        "perito", "periciaInata", "resistenciaMaior"];
      if (idNovo && !repetiveis.includes(idNovo)
        && this.actor.items.some((i) => i.type === "talento" && idAptidaoItem(i) === idNovo)) {
        ui.notifications.warn(`${item.name}: o personagem já possui esta aptidão — duplicata bloqueada (evoluir é na ficha da aptidão).`);
        return false;
      }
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
    if (item?.type === "jutsu" && (item.system?.efeitoId ?? "")) {
      const efeito = efeitoComumPorId(item.system.efeitoId);
      if (efeito) {
        const temPoder = this.actor.jutsus().some((j) => (j.system?.poderId ?? "") === efeito.poderId && !(j.system?.efeitoId ?? ""));
        if (!temPoder) {
          const poder = poderComumPorId(efeito.poderId);
          if (poder && typeof this.actor.dadosItemPoder === "function") {
            await this.actor.createEmbeddedDocuments("Item", [this.actor.dadosItemPoder(poder, efeito.nivel ?? 1)]);
            const pp = typeof this.actor.pontosPoderes === "function" ? this.actor.pontosPoderes() : null;
            ui.notifications.info(`${poder.nome.replace(/\s*\(.*\)$/, "")} criado no Nv ${efeito.nivel ?? 1} (−${efeito.nivel ?? 1} PP${pp ? `; restam ${pp.restantes} PP` : ""}).`);
          }
        }
      }
    }
    // v2.55.0 — arrastar técnica restrita garante container da
    // origem + técnica escolhida (compra explícita; PP no container).
    if (item?.type === "jutsu" && (item.system?.efeitoRestritoId ?? "").trim()
      && typeof this.actor.garantirAcessoEfeitoRestrito === "function") {
      const acesso = await this.actor.garantirAcessoEfeitoRestrito(item);
      if (acesso?.criado) {
        const pp = typeof this.actor.pontosPoderes === "function" ? this.actor.pontosPoderes() : null;
        ui.notifications.info(`${acesso.container.name} criado no Nv ${acesso.container.system?.nivel ?? 1} com ${item.name} escolhida${pp ? ` (restam ${pp.restantes} PP)` : ""}.`);
      }
      if (acesso?.acima) {
        ui.notifications.warn(`${item.name} é Nv ${acesso.efeito.nivel} e o container ${acesso.container.name} está no Nv ${acesso.container.system?.nivel ?? 1} — suba o nível do container para rolar.`);
      }
    }
    // v2.52.0 — arrastar poder/container sem escolha: pendente na
    // hora, sem bloquear e sem efeito até escolher.
    if (item?.type === "jutsu" && (item.system?.poderId ?? "").trim() && !(item.system?.efeitoId ?? "").trim()) {
      const poderNovo = poderComumPorId(item.system.poderId.trim());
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
