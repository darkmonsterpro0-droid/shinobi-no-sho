/**
 * hud/combat-hud.mjs — HUD de combate (ApplicationV2, v14)
 * ---------------------------------------------------------------------------
 * Uma ApplicationV2 comum (não uma sheet): posicionável, minimizável e
 * atualizada por hooks (updateActor / updateCombat / controlToken,
 * registrados em module/main.mjs). PARTS permite re-renderizar só a
 * parte afetada — nada de polling.
 *
 * Regras do Livro Básico aplicadas (só CÁLCULOS são automatizados):
 * - Iniciativa 1d8 + Agi + Prontidão; ordem do combate do Foundry (LB p. 253)
 * - Ações por turno: Padrão + Movimento + Parcial (+ Livres/Reações) ou
 *   Completa (Padrão + Movimento) + Parcial (LB p. 254–255). As ações
 *   voltam no início de cada rodada — o HUD só MARCA o que foi gasto;
 *   decidir o que gastar é do jogador.
 * - Ataque CC/CD: 2d8 + precisão vs. Dif 9 + precisão do alvo (LB p. 249)
 * - Defesas: Esquiva (Dif 9 + ESQ, sem teste), Bloqueio (teste de CC),
 *   Antecipar (teste de LM), Defender com Técnica (teste de LM + técnica,
 *   consome chakra) (LB p. 255–256)
 * - Kawarimi: 1 vez por cena, ação defensiva, 1 de chakra, evita o
 *   ataque completamente, sem teste (LB p. 123–125). Não pode ser usado
 *   desprevenido, fintado, com restrição de movimento, nem contra área.
 * - Condições (LB p. 275–278): o HUD lista as ativas e permite marcar/
 *   desmarcar; os EFEITOS das condições não são automatizados — quem
 *   aplica a penalidade é o jogador/mestre na rolagem.
 * - Sangrando: 2 Vit/turno por acúmulo (LB p. 277) — botão no HUD chama
 *   o débito; a contagem de acúmulos é do jogador/mestre.
 * ---------------------------------------------------------------------------
 */

import { CONDICOES, MANOBRAS, ACOES_TURNO } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatHud extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "shinobi-combat-hud",
    classes: ["shinobi-no-sho", "combat-hud"],
    position: { width: 380, top: 100, left: 100 },
    window: { title: "SHINOBI.Hud.Titulo", resizable: true, minimizable: true },
    actions: {
      gastarAcao: CombatHud.#onGastarAcao,
      resetarAcoes: CombatHud.#onResetarAcoes,
      atacarCC: CombatHud.#onAtacarCC,
      atacarCD: CombatHud.#onAtacarCD,
      defenderBloqueio: CombatHud.#onDefenderBloqueio,
      defenderAntecipar: CombatHud.#onDefenderAntecipar,
      defenderTecnica: CombatHud.#onDefenderTecnica,
      usarJutsu: CombatHud.#onUsarJutsu,
      usarKawarimi: CombatHud.#onUsarKawarimi,
      sofrerSangramento: CombatHud.#onSofrerSangramento,
      toggleCondicao: CombatHud.#onToggleCondicao,
      fechar: CombatHud.#onFechar
    }
  };

  static PARTS = {
    turno: { template: "systems/shinobi-no-sho/templates/hud/turno.hbs" },
    recursos: { template: "systems/shinobi-no-sho/templates/hud/recursos.hbs" },
    acoes: { template: "systems/shinobi-no-sho/templates/hud/acoes.hbs" },
    poderes: { template: "systems/shinobi-no-sho/templates/hud/poderes.hbs" },
    condicoes: { template: "systems/shinobi-no-sho/templates/hud/condicoes.hbs" }
  };

  /** Instância única aberta (ou null). */
  static instance = null;

  /** Actor exibido no HUD (o do token controlado, em geral). */
  actor = null;

  /** Estado da RODADA (volta a cada rodada — LB p. 254–255). */
  acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
  _ultimaRodada = null;

  /** Estado da CENA (só volta numa cena nova). Kawarimi: 1×/cena (LB p. 123). */
  kawarimiUsado = false;

  static async show(actor) {
    if (CombatHud.instance) {
      CombatHud.instance.setActor(actor);
      CombatHud.instance.bringToFront();
      return CombatHud.instance;
    }
    const hud = new CombatHud();
    hud.setActor(actor);
    CombatHud.instance = hud;
    await hud.render(true);
    return hud;
  }

  setActor(actor) {
    this.actor = actor ?? null;
    if (this.rendered) this.render({ parts: ["recursos", "poderes", "condicoes", "turno", "acoes"] });
  }

  /** Nova rodada: ações voltam. Chamado por main.mjs (hook updateCombat). */
  sincronizarRodada(rodada) {
    if (this._ultimaRodada === null || rodada !== this._ultimaRodada) {
      this._ultimaRodada = rodada;
      this.acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
    }
  }

  /** Cena nova / combate encerrado: Kawarimi volta (1×/cena). */
  resetarCena() {
    this.kawarimiUsado = false;
    this._ultimaRodada = null;
    this.acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
  }

  async close(options = {}) {
    if (CombatHud.instance === this) CombatHud.instance = null;
    return super.close(options);
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const sys = actor?.system ?? null;
    context.actor = actor;
    context.system = sys;
    // Poderes enriquecidos: custo efetivo (custo explícito, senão nível
    // usado — LB p. 84–86) e se há chakra para usar (o botão desabilita;
    // a validação de verdade vive em ShinobiItem.usar()).
    const chakraAtual = sys?.recursos?.chakra?.value ?? 0;
    // Poderes: jutsus + hijutsus (v0.4.0). O HUD mostra só o uso em
    // combate (nome, custo, botão) — a mecânica vive na ficha/item.
    const listarPoder = (i, hijutsu) => {
      const custo = (i.system.custoChakra ?? 0) > 0 ? i.system.custoChakra : (i.system.nivelUsado ?? i.system.nivel ?? 0);
      return { id: i.id, name: i.name, custoChakra: custo, custoVitalidade: i.system.custoVitalidade ?? 0, semChakra: chakraAtual < custo, hijutsu: !!hijutsu };
    };
    context.jutsus = [
      ...(actor?.items.filter((i) => i.type === "jutsu") ?? []).map((i) => listarPoder(i, false)),
      ...(actor?.items.filter((i) => i.type === "hijutsu") ?? []).map((i) => listarPoder(i, true))
    ];
    const ativos = new Set();
    if (actor) {
      for (const e of actor.effects?.values() ?? []) {
        for (const s of e.statuses ?? []) ativos.add(s);
      }
    }
    context.condicoes = CONDICOES.map((c) => ({ ...c, ativa: ativos.has(`sns-${c.id}`) }));
    context.condicoesAtivas = [...ativos];
    context.acoes = ACOES_TURNO;
    context.acoesGastas = this.acoesGastas;
    context.manobras = MANOBRAS;
    context.kawarimiUsado = this.kawarimiUsado;
    context.faixaVitalidade = actor?.faixaVitalidade?.() ?? "normal";
    context.difEsquiva = actor?.difEsquiva?.() ?? 9;
    context.deslocamento = sys?.derivados?.deslocamento ?? 10;
    context.iniciativaBonus = sys?.derivados?.iniciativaBonus ?? 0;
    const combat = game.combat;
    const combatente = combat?.combatant;
    context.combate = combat
      ? {
          round: combat.round, turn: combat.turn, ativo: true,
          combatenteAtual: combatente?.actor?.name ?? combatente?.name ?? "",
          ehMeuTurno: combatente?.actor?.id === actor?.id
        }
      : { round: 0, turn: 0, ativo: false, combatenteAtual: "", ehMeuTurno: false };
    return context;
  }

  static #onGastarAcao(event, target) {
    const id = target.dataset.acao;
    if (id === "completa") {
      // Completa consome Padrão + Movimento (LB p. 254–255).
      this.acoesGastas = { padrao: true, movimento: true, parcial: this.acoesGastas.parcial, completa: true };
    } else if (id in this.acoesGastas) {
      this.acoesGastas[id] = !this.acoesGastas[id];
    }
    this.render({ parts: ["acoes"] });
  }

  static #onResetarAcoes() {
    this.acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
    this.render({ parts: ["acoes"] });
  }

  /** Ataque corporal desarmado: (For÷2) + 0 de arma (LB p. 257). */
  static async #onAtacarCC() {
    const actor = this.actor;
    if (!actor) return;
    const alvo = [...(game.user?.targets ?? [])][0]?.actor;
    const difAlvo = alvo && typeof alvo.habilidade === "function" ? 9 + alvo.habilidade("esq") : null;
    await actor.rollAtaque("cc", { difAlvo, danoBase: actor.danoBaseCorporal(0), label: "Ataque Corporal (desarmado)" });
  }

  /** Ataque à distância desarmado/arremesso sem arma: (Des÷2) + 0 (LB p. 257). */
  static async #onAtacarCD() {
    const actor = this.actor;
    if (!actor) return;
    const alvo = [...(game.user?.targets ?? [])][0]?.actor;
    const difAlvo = alvo && typeof alvo.habilidade === "function" ? 9 + alvo.habilidade("esq") : null;
    await actor.rollAtaque("cd", { difAlvo, danoBase: actor.danoBaseDistancia(0), label: "Ataque à Distância (desarmado)" });
  }

  /** Bloqueio: teste resistido de CC (LB p. 255). Compare com o ataque. */
  static async #onDefenderBloqueio() {
    if (this.actor) await this.actor.rollDefesa("cc", "Bloqueio (CC) — compare com o total do ataque");
  }

  /** Antecipar: teste resistido de LM (LB p. 255–256). */
  static async #onDefenderAntecipar() {
    if (this.actor) await this.actor.rollDefesa("lm", "Antecipar (LM) — compare com o total do ataque");
  }

  /** Defender com Técnica: teste de LM; a técnica defensiva consome chakra (LB p. 255). */
  static async #onDefenderTecnica() {
    if (this.actor) await this.actor.rollDefesa("lm", "Defender com Técnica (LM) — escolha a técnica e pague o chakra dela");
  }

  static async #onUsarJutsu(event, target) {
    const item = this.actor?.items.get(target.dataset.itemId);
    if (item) await item.usar();
  }

  /**
   * Kawarimi no Jutsu (LB p. 123–125): 1 vez por cena, ação defensiva,
   * 1 de chakra, evita completamente o ataque, sem teste. Bloqueado se
   * já usado na cena, sem chakra, desprevenido, fintado, agarrado ou
   * impedido — ou contra ataques em área (o jogador confirma a área).
   */
  static async #onUsarKawarimi() {
    const actor = this.actor;
    if (!actor) return;
    if (this.kawarimiUsado) {
      ui.notifications.warn("Kawarimi já foi usado nesta cena (1 vez por cena, LB p. 123–125).");
      return;
    }
    const bloqueios = ["sns-desprevenido", "sns-fintado", "sns-agarrado", "sns-impedido"];
    const bloqueado = bloqueios.find((id) => actor.statuses?.has(id));
    if (bloqueado) {
      ui.notifications.warn(`Kawarimi não pode ser usado com a condição ${bloqueado.replace("sns-", "")} (LB p. 123–125).`);
      return;
    }
    if (!actor.podeGastarChakra(1)) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return;
    }
    await actor.gastarChakra(1);
    this.kawarimiUsado = true;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      flavor: "Kawarimi no Jutsu",
      content: "<p>Substituição de corpo — o ataque é evitado completamente, sem teste. O usuário se move até o máximo do deslocamento, sem gerar ataque oportuno.</p>",
      messageMode: "public"
    });
    this.render({ parts: ["acoes", "recursos"] });
  }

  /** Sangrando: 2 Vit por acúmulo no início do turno (LB p. 277). */
  static async #onSofrerSangramento(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const acumulos = Number(target.dataset.acumulos || 1);
    const res = await actor.sofrerSangramento(acumulos);
    ui.notifications.info(`Sangrando (${acumulos} acúmulo${acumulos > 1 ? "s" : ""}): −${2 * acumulos} Vit. Vitalidade: ${res.valor} (${res.faixa}).`);
    this.render({ parts: ["recursos"] });
  }

  /** Marca/desmarca uma condição (ActiveEffect com o status do sistema). */
  static async #onToggleCondicao(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const statusId = `sns-${target.dataset.condicao}`;
    const condicao = CONDICOES.find((c) => `sns-${c.id}` === statusId);
    const existente = [...(actor.effects?.values() ?? [])].find((e) => e.statuses?.has(statusId));
    if (existente) {
      await existente.delete();
    } else {
      await actor.createEmbeddedDocuments("ActiveEffect", [{
        name: condicao?.nome ?? statusId,
        img: "icons/svg/aura.svg",
        statuses: [statusId]
      }]);
    }
    this.render({ parts: ["condicoes"] });
  }

  static async #onFechar() {
    await this.close();
  }
}
