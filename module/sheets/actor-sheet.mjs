/**
 * sheets/actor-sheet.mjs — Ficha de personagem (ActorSheetV2, Foundry v14)
 * ---------------------------------------------------------------------------
 * ApplicationV2 + HandlebarsApplicationMixin. PARTS permite re-render
 * parcial; ações por `data-action` (nada de activateListeners/jQuery).
 * Abas: Identidade, Atributos & Perícias, Poderes & Jutsus, Aptidões,
 * Clã/Hijutsu, Equipamentos, Combate, Notas.
 *
 * A ficha NÃO decide nada pelo jogador: os botões rolam testes e
 * debitam custos; escolher alvo, defesa e manobra é decisão de quem joga.
 * ---------------------------------------------------------------------------
 */

import {
  ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS,
  RANKS_JUTSU, ELEMENTOS, JUTSUS_BASICOS, CLAS, HIJUTSUS, HIJUTSU_DETALHES,
  CLA_DETALHES, TENDENCIAS,
  RECURSOS_ESPECIAIS, limitePoderPericia
} from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export class ShinobiSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "actor"],
    position: { width: 780, height: 700 },
    window: { resizable: true },
    actions: {
      setTab: ShinobiSheet.#onSetTab,
      rollAtributo: ShinobiSheet.#onRollAtributo,
      rollPericia: ShinobiSheet.#onRollPericia,
      rollHabilidade: ShinobiSheet.#onRollHabilidade,
      rollSocial: ShinobiSheet.#onRollSocial,
      rollIniciativa: ShinobiSheet.#onRollIniciativa,
      usarItem: ShinobiSheet.#onUsarItem,
      editarItem: ShinobiSheet.#onEditarItem,
      removerItem: ShinobiSheet.#onRemoverItem,
      adicionarJutsuBasico: ShinobiSheet.#onAdicionarJutsuBasico
    },
    form: { handler: ShinobiSheet.#onSubmit, submitOnChange: true }
  };

  static PARTS = {
    header: { template: "systems/shinobi-no-sho/templates/actor-sheet.hbs" }
  };

  /** Aba ativa (padrão: identidade). Guardada na instância, não no banco. */
  _tab = "identidade";

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.actor.system;
    context.system = sys;
    context.tab = this._tab;
    context.config = {
      atributos: ATRIBUTOS, habilidades: HABILIDADES_COMBATE, pericias: PERICIAS,
      sociais: ATRIBUTOS_SOCIAIS, ranks: RANKS_JUTSU, elementos: ELEMENTOS,
      jutsusBasicos: JUTSUS_BASICOS, clas: CLAS, hijutsus: HIJUTSUS,
      hijutsuDetalhes: HIJUTSU_DETALHES, claDetalhes: CLA_DETALHES,
      tendencias: TENDENCIAS, recursosEspeciais: RECURSOS_ESPECIAIS
    };
    context.poderes = this.actor.items.filter((i) => i.type === "jutsu");
    context.hijutsus = this.actor.items.filter((i) => i.type === "hijutsu");
    // v0.4.0 — Hijutsu: detalhe do clã escolhido e validação da regra
    // clã OU hijutsu (LB p. 29) — só avisa, não bloqueia.
    context.claDetalhe = CLA_DETALHES.find((c) => c.nome === (sys.identidade?.cla ?? "").trim()) ?? null;
    context.validacaoHijutsu = typeof this.actor.validarHijutsu === "function"
      ? this.actor.validarHijutsu()
      : { ok: true, avisos: [] };
    context.equipamentos = this.actor.items.filter((i) => i.type === "equipamento");
    context.talentos = this.actor.items.filter((i) => i.type === "talento");
    context.condicoesAtivas = [...(this.actor.effects?.values() ?? [])];
    context.faixaVitalidade = this.actor.faixaVitalidade?.() ?? "normal";
    context.difEsquiva = this.actor.difEsquiva?.() ?? 9;
    context.limitePoderPericia = limitePoderPericia(sys.nivel ?? 4);
    context.jutsusBasicosNaFicha = new Set(context.poderes.map((p) => p.name));
    context.jutsusBasicos = JUTSUS_BASICOS.map((j) => ({
      ...j, naFicha: context.jutsusBasicosNaFicha.has(j.nome)
    }));
    // Listas enriquecidas com os valores do Actor — o template itera
    // direto sobre elas, sem `lookup` com caminho (que o Handlebars
    // não resolve).
    context.atributos = ATRIBUTOS.map((a) => ({
      ...a, valor: sys.atributos?.[a.id]?.valor ?? 0, limite: sys.atributos?.[a.id]?.limite ?? sys.nivel ?? 4,
      outro: sys.atributos?.[a.id]?.outro ?? 0, precisao: sys.atributos?.[a.id]?.precisao ?? sys.atributos?.[a.id]?.valor ?? 0,
      resistenciaMaior: sys.atributos?.[a.id]?.resistenciaMaior ?? false
    }));
    context.habilidades = HABILIDADES_COMBATE.map((h) => ({
      ...h, base: sys.habilidades?.[h.id]?.base ?? 3, valor: sys.habilidades?.[h.id]?.valor ?? 3,
      outro: sys.habilidades?.[h.id]?.outro ?? 0
    }));
    context.pericias = PERICIAS.map((p) => ({
      ...p, pontos: sys.pericias?.[p.id]?.pontos ?? 0, valor: sys.pericias?.[p.id]?.valor ?? 0,
      outro: sys.pericias?.[p.id]?.outro ?? 0, perito: sys.pericias?.[p.id]?.perito ?? false
    }));
    context.sociais = ATRIBUTOS_SOCIAIS.map((s) => ({
      ...s, valor: sys.sociais?.[s.id]?.valor ?? 0
    }));
    // Testes sociais da planilha (LB p. 53–55).
    context.testesSociais = TESTES_SOCIAIS.map((t) => ({
      ...t, valor: sys.derivados?.testesSociais?.[t.id] ?? 0
    }));
    // Pontos de Poder gastos: soma dos níveis usados dos jutsus
    // (1 nível = 1 ponto, LB p. 84). Jutsus básicos gratuitos
    // (LB p. 123–125) NÃO entram na conta.
    const nomesBasicos = new Set(JUTSUS_BASICOS.map((j) => j.nome));
    const gastosPoderes = context.poderes
      .filter((j) => !nomesBasicos.has(j.name))
      .reduce((s, j) => s + (j.system?.nivelUsado ?? 0), 0);
    context.pontosPoderes = {
      totais: sys.derivados?.pontosTotais?.poderes ?? 4,
      gastos: gastosPoderes,
      restantes: (sys.derivados?.pontosTotais?.poderes ?? 4) - gastosPoderes,
      limite: sys.derivados?.limitePoderPericia ?? 2
    };
    // Compartimentos (LB p. 127): até 3 sem penalidade; acima disso,
    // −3 m no deslocamento e −1 de precisão por compartimento excedente.
    const compTotal = context.equipamentos.reduce((s, i) => s + (i.system?.compartimentos ?? 0), 0);
    context.compartimentos = {
      total: compTotal,
      excedente: Math.max(0, compTotal - 3),
      penalidadeDeslocamento: Math.max(0, compTotal - 3) * 3,
      penalidadePrecisao: Math.max(0, compTotal - 3)
    };
    return context;
  }

  static #onSetTab(event, target) {
    this._tab = target.dataset.tab;
    this.render();
  }

  /** Teste de atributo: 2d8 + Precisão do atributo (LB p. 248). */
  static async #onRollAtributo(event, target) {
    const id = target.dataset.atributo;
    const nome = ATRIBUTOS.find((a) => a.id === id)?.nome ?? id;
    await this.actor.rollTeste(this.actor.precisaoAtributo(id), nome);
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
    const pontos = this.actor.system.pericias?.[id]?.pontos ?? 0;
    if (per?.treinada && pontos < 1) {
      ui.notifications.warn(`${per.nome} é uma perícia treinada — precisa de ao menos 1 ponto gasto para ser usada (LB p. 35).`);
      return;
    }
    await this.actor.rollTeste(this.actor.pericia(id), per?.nome ?? id);
  }

  /** Teste de habilidade de combate: 2d8 + CC/CD/ESQ/LM (LB p. 248). */
  static async #onRollHabilidade(event, target) {
    const id = target.dataset.habilidade;
    const nome = HABILIDADES_COMBATE.find((h) => h.id === id)?.nome ?? id;
    await this.actor.rollTeste(this.actor.habilidade(id), nome);
  }

  static async #onRollIniciativa() {
    await this.actor.rollIniciativa();
  }

  static async #onUsarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (item) await item.usar();
  }

  static #onEditarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (item) item.sheet.render(true);
  }

  static async #onRemoverItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: item.name },
      content: `<p>${game.i18n.localize("SHINOBI.Remover")} <strong>${item.name}</strong>?</p>`
    });
    if (confirmar) await item.delete();
  }

  /** Adiciona um dos 7 jutsus básicos gratuitos (LB p. 123–125) como Item. */
  static async #onAdicionarJutsuBasico(event, target) {
    const basico = JUTSUS_BASICOS.find((j) => j.id === target.dataset.jutsuId);
    if (!basico) return;
    if (this.actor.items.some((i) => i.name === basico.nome)) {
      ui.notifications.warn(`${basico.nome} já está na ficha.`);
      return;
    }
    await this.actor.createEmbeddedDocuments("Item", [{
      name: basico.nome,
      type: "jutsu",
      system: {
        rank: basico.rank,
        acao: basico.acao,
        alcance: basico.alcance,
        duracao: basico.duracao,
        custoChakra: basico.custoChakra ?? 0,
        nivelUsado: 1,
        habilidadeTeste: "nenhum",
        danoBaseTipo: "ninpou",
        descricao: basico.nota ?? ""
      }
    }]);
  }

  static async #onSubmit(event, form, formData) {
    await this.actor.update(formData.object);
  }

  /**
   * Drag-and-drop: a sheet V2 já cria o Item solto como embedded.
   * Rank de jutsu é tabela de REFERÊNCIA, não pré-requisito (LB p. 30)
   * — por isso NÃO bloqueia a entrada. Só avisa quando o nível usado
   * do poder passa do Limite de Poder (metade do NC, LB p. 27).
   */
  async _onDropItem(event, item) {
    if (item?.type === "jutsu") {
      const nivelUsado = item.system?.nivelUsado ?? item.system?.custoChakra ?? 0;
      const limite = limitePoderPericia(this.actor.system.nivel ?? 4);
      if (nivelUsado > limite) {
        ui.notifications.warn(`Nível usado (${nivelUsado}) acima do Limite de Poder/Perícia (${limite} = metade do NC, LB p. 27). O item entrou mesmo assim — confirme com o mestre.`);
      }
    }
    if (item?.type === "hijutsu") {
      // Regra clã OU hijutsu (LB p. 29): só avisa, não bloqueia — o
      // mestre pode permitir 2+ hijutsus ou hijutsu + clã (opcional).
      const cla = (this.actor.system.identidade?.cla ?? "").trim();
      const tipos = [...new Set([...this.actor.items.filter((i) => i.type === "hijutsu").map((i) => i.name), item.name])];
      if (cla) {
        ui.notifications.warn(`Clã (${cla}) e Hijutsu (${item.name}) no mesmo personagem: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre.`);
      } else if (tipos.length > 1 && !tipos.some((t) => ["Hachimon Tonkou", "Senjutsu"].includes(t))) {
        ui.notifications.warn(`Mais de um tipo de Hijutsu (${tipos.join(", ")}): sem clã, no máximo 1 tipo, salvo se a regra do hijutsu permitir — ex.: Hachimon, Senjutsu (LB p. 29).`);
      }
    }
    return super._onDropItem(event, item);
  }
}
