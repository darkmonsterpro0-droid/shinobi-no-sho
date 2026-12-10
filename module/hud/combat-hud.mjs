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
 * - v1.1.0 — Aptidões de Combate (LB p. 56–83; GAS p. 23–30): nova
 *   parte "aptidoes" — só as aptidões DE COMBATE do personagem, com
 *   o efeito e o valor numérico quando houver (ex.: Reflexos +1 ESQ,
 *   Velocista 13 m, Oportunista 3 oportunos/rodada). A mecânica
 *   completa vive na ficha/item — o HUD não duplica o catálogo.
 *   Esquiva de Risco (GAS) vira botão de defesa; o ataque desarmado
 *   do HUD usa o dano de arma do Punho de Ferro, quando houver.
 * - v1.2.0 — Armas de Fogo (GAS p. 56–58) e Saika Ikki (GAS p. 13–15):
 *   nova parte "armasFogo" — só as armas de fogo do personagem, com
 *   estado (carregada/danificada/modificada), alcance efetivo, dano e
 *   manuseio; botões Disparar (CD), Recarregar (movimento), Recarga
 *   Rápida (livre, até 2×/rodada), Reparar (Mecanismo) e Falha de
 *   Pólvora (marcar manualmente); Bloqueio com arma de fogo (Gun Fu,
 *   CD) nas defesas. O catálogo vive na ficha — o HUD não o duplica.
 * - v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
 *   LB p. 130, 134–135): nova parte "ferramentas" — só as ferramentas
 *   do personagem, com alcance efetivo (Arremessador), ação efetiva
 *   (Utilitarista Rápido: Padrão vira Movimento) e quantidade; botões
 *   Usar (Padrão) e Usar (Movimento, só com Utilitarista Rápido).
 *   Usar com o benefício marca o uso na rodada e bloqueia o Dragão
 *   de Fogo (LB p. 102) neste turno. O catálogo vive na ficha.
 * - v1.4.0 — Manobras Avaliar/Auxiliar + Criar Arma/Kousen (GAS p. 86;
 *   GAS p. 23–30, 32–33, 57–58; LB p. 37, 95–96, 132, 267–268): nova
 *   parte "manobras" — só as manobras do personagem, com a ação
 *   efetiva (Avaliador do Perigo / Auxiliador Especialista mudam
 *   Padrão para Movimento), botões Avaliar (Per/Int Dif 18),
 *   Auxiliar Aliado (LM/Esquiva), Prestar Ajuda (mesmo teste do
 *   líder, Dif −2 ou −5), Desarme à Distância e Flechada no Joelho
 *   (CD contra Dif 9 + ESQ), Amarrar e Puxar Projétil (Kousen) e o
 *   formulário Criar Arma (jutsu Nv 2+, custo 1 de chakra). O HUD
 *   marca a avaliação ativa até o fim da rodada e o alvo amarrado
 *   (concentração). O catálogo vive na ficha — o HUD não o duplica.
 * - v1.7.0 — Kugutsu (H2 p. 85–103; planilha, aba KUGUTSU): nova parte
 *   "kugutsu" — só o uso em combate: marionetes vinculadas (absorção,
 *   conectada ou não), conectar/desconectar fios (ação parcial + 1 de
 *   chakra / ação livre), atacar com dispositivo (CD do marionetista,
 *   dano = Mec/2 + dano de arma), reparar (restaura a absorção),
 *   criar o conjunto Akahigi (40 de chakra, 1×/cena) e ejetar o
 *   Receptáculo (Hitokugutsu Completa, 2×/cena). A ficha da marionete
 *   (ator tipo "marionete") e o catálogo de dispositivos vivem na
 *   ficha — o HUD não os duplica.
 * - v2.0.0 — Poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108):
 *   nova parte "bijuu" — só o uso em combate: os efeitos exclusivos
 *   de cada poder (Nekozume, Sangoshō, Espelho d'Água, Manto de Lava,
 *   Vulcão, Ebulição, Aceleração/Força-Vapor, Bolhas), com o nível
 *   mínimo de cada efeito e o custo de chakra. Só aparece se a regra
 *   opcional estiver ligada nas Configurações. O catálogo e a
 *   validação vivem na ficha — o HUD não os duplica.
 * - v2.1.0 — Completar o Jinchuuriki (H1 p. 22–52): nova parte
 *   "jinchuuriki" — só o uso em combate: técnicas gerais (Onda,
 *   Braço, Disparo, Bijuudama, Potência da Besta, Transformação
 *   Parcial) e efeitos exclusivos da Bijuu escolhida, com o nível
 *   mínimo e o custo de chakra. Os efeitos exclusivos que já existem
 *   na v2.0.0 são reusados (mesmo data-action) — o nível do
 *   Jinchuuriki vira o nível do poder. A tabela completa vive na
 *   ficha (aba Clã/Hijutsu) — o HUD não a duplica.
 * ---------------------------------------------------------------------------
 */

import { CONDICOES, ACOES_TURNO, APTIDOES_COMBATE, MANOBRAS_DETALHES, PERICIAS, ATRIBUTOS, ESPECIES_KUCHIYOSE, PODERES_BIJUU, ELEMENTOS, ELEMENTOS_BASICOS, ncMaximoKuchiyose, custoChakraKuchiyose, usosPorCenaKuchiyose, acaoAvaliar, acaoAuxiliarAliado, dispositivoKugutsuPorId, efeitosDeHijutsu, hijutsuIdPorNome, efeitoComumPorId, BONUS_SENJUTSU } from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatHud extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "shinobi-combat-hud",
    classes: ["shinobi-no-sho", "combat-hud"],
    position: { width: 380, height: 600, top: 100, left: 100 },
    window: { title: "SHINOBI.Hud.Titulo", resizable: true, minimizable: true },
    actions: {
      gastarAcao: CombatHud.#onGastarAcao,
      resetarAcoes: CombatHud.#onResetarAcoes,
      atacarCC: CombatHud.#onAtacarCC,
      atacarCD: CombatHud.#onAtacarCD,
      defenderBloqueio: CombatHud.#onDefenderBloqueio,
      defenderAntecipar: CombatHud.#onDefenderAntecipar,
      defenderEsquivaRisco: CombatHud.#onDefenderEsquivaRisco,
      usarJutsu: CombatHud.#onUsarJutsu,
      usarKawarimi: CombatHud.#onUsarKawarimi,
      sofrerSangramento: CombatHud.#onSofrerSangramento,
      toggleCondicao: CombatHud.#onToggleCondicao,
      dispararArmaFogo: CombatHud.#onDispararArmaFogo,
      recarregarArmaFogo: CombatHud.#onRecarregarArmaFogo,
      recargaRapida: CombatHud.#onRecargaRapida,
      repararArmaFogo: CombatHud.#onRepararArmaFogo,
      falhaPolvora: CombatHud.#onFalhaPolvora,
      bloqueioGunFu: CombatHud.#onBloqueioGunFu,
      usarFerramenta: CombatHud.#onUsarFerramenta,
      avaliar: CombatHud.#onAvaliar,
      concentracaoAvaliar: CombatHud.#onConcentracaoAvaliar,
      encerrarAvaliacao: CombatHud.#onEncerrarAvaliacao,
      auxiliarAliado: CombatHud.#onAuxiliarAliado,
      prestarAjuda: CombatHud.#onPrestarAjuda,
      desarmeDistancia: CombatHud.#onDesarmeDistancia,
      flechadaJoelho: CombatHud.#onFlechadaJoelho,
      amarrar: CombatHud.#onAmarrar,
      soltarAmarrado: CombatHud.#onSoltarAmarrado,
      puxarProjetil: CombatHud.#onPuxarProjetil,
      criarArma: CombatHud.#onCriarArma,
      // v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86).
      ataqueOportuno: CombatHud.#onAtaqueOportuno,
      ataqueFurtivo: CombatHud.#onAtaqueFurtivo,
      atrasarIniciativa: CombatHud.#onAtrasarIniciativa,
      deslocamento: CombatHud.#onDeslocamento,
      disparar: CombatHud.#onDisparar,
      fintar: CombatHud.#onFintar,
      golpeMisericordia: CombatHud.#onGolpeMisericordia,
      investida: CombatHud.#onInvestida,
      lancarProjetil: CombatHud.#onLancarProjetil,
      rebaterProjetil: CombatHud.#onRebaterProjetil,
      lutarDefensiva: CombatHud.#onLutarDefensiva,
      defesaTotal: CombatHud.#onDefesaTotal,
      encerrarPostura: CombatHud.#onEncerrarPostura,
      passoSeguro: CombatHud.#onPassoSeguro,
      preparar: CombatHud.#onPreparar,
      sacarArma: CombatHud.#onSacarArma,
      recuar: CombatHud.#onRecuar,
      evadir: CombatHud.#onEvadir,
      anularTecnica: CombatHud.#onAnularTecnica,
      superarTecnica: CombatHud.#onSuperarTecnica,
      defenderComTecnica: CombatHud.#onDefenderComTecnica,
      manobraEspecial: CombatHud.#onManobraEspecial,
      escaparAgarrar: CombatHud.#onEscaparAgarrar,
      manterAgarrar: CombatHud.#onManterAgarrar,
      acertoAgarrador: CombatHud.#onAcertoAgarrador,
      invocar: CombatHud.#onInvocar,
      conectarMarionete: CombatHud.#onConectarMarionete,
      desconectarMarionete: CombatHud.#onDesconectarMarionete,
      atacarMarionete: CombatHud.#onAtacarMarionete,
      repararMarionete: CombatHud.#onRepararMarionete,
      criarConjuntoAkahigi: CombatHud.#onCriarConjuntoAkahigi,
      ejetarReceptaculo: CombatHud.#onEjetarReceptaculo,
      nekozume: CombatHud.#onNekozume,
      sangoshou: CombatHud.#onSangoshou,
      espelhoAgua: CombatHud.#onEspelhoAgua,
      mantoLava: CombatHud.#onMantoLava,
      vulcao: CombatHud.#onVulcao,
      ebulicao: CombatHud.#onEbulicao,
      aceleracaoVapor: CombatHud.#onAceleracaoVapor,
      forcaVapor: CombatHud.#onForcaVapor,
      bolhaTinta: CombatHud.#onBolhaTinta,
      soproAcido: CombatHud.#onSoproAcido,
      bolhaSufocante: CombatHud.#onBolhaSufocante,
      bolhaFlutuante: CombatHud.#onBolhaFlutuante,
      ondaChakra: CombatHud.#onOndaChakra,
      bracoChakra: CombatHud.#onBracoChakra,
      disparoChakra: CombatHud.#onDisparoChakra,
      bijuudama: CombatHud.#onBijuudama,
      potenciaBesta: CombatHud.#onPotenciaBesta,
      transformacaoParcial: CombatHud.#onTransformacaoParcial,
      testeDominio: CombatHud.#onTesteDominio,
      poDePrata: CombatHud.#onPoDePrata,
      redeDeFios: CombatHud.#onRedeDeFios,
      casuloFios: CombatHud.#onCasuloFios,
      corrosaoLesma: CombatHud.#onCorrosaoLesma,
      tsunoori: CombatHud.#onTsunoori,
      tornadoPolvo: CombatHud.#onTornadoPolvo,
      selamentoPolvo: CombatHud.#onSelamentoPolvo,
      caudaMorta: CombatHud.#onCaudaMorta,
      modoKurama: CombatHud.#onModoKurama,
      curaRaposa: CombatHud.#onCuraRaposa,
      areiaEspecial: CombatHud.#onAreiaEspecial,
      defesaRapida: CombatHud.#onDefesaRapida,
      armaduraAreia: CombatHud.#onArmaduraAreia,
      terceiroOlho: CombatHud.#onTerceiroOlho,
      prisaoAreia: CombatHud.#onPrisaoAreia,
      areiaSuspensa: CombatHud.#onAreiaSuspensa,
      piramide: CombatHud.#onPiramide,
      kagenade: CombatHud.#onKagenade,
      tintaPolvo: CombatHud.#onTintaPolvo,
      impedirSelos: CombatHud.#onImpedirSelos,
      seguirPasso: CombatHud.#onSeguirPasso,
      // v2.9.0 — Descansar (LB p. 259–260), Combo de Elementos (LB p. 90–91),
      // bônus de Senjutsu (GAS p. 18), Imobilização (GAS p. 34),
      // identificar disparo (GAS p. 56), recarga dupla com Ambidestria (GAS p. 57).
      descansar: CombatHud.#onDescansar,
      validarCombo: CombatHud.#onValidarCombo,
      bonusSenjutsu: CombatHud.#onBonusSenjutsu,
      imobilizar: CombatHud.#onImobilizar,
      identificarDisparo: CombatHud.#onIdentificarDisparo,
      laminaChakra: CombatHud.#onLaminaChakra,
      corteChakra: CombatHud.#onCorteChakra,
      corteRapido: CombatHud.#onCorteRapido,
      yojinbo: CombatHud.#onYojinbo,
      hadan: CombatHud.#onHadan,
      iaigiri: CombatHud.#onIaigiri,
      apararLamina: CombatHud.#onApararLamina,
      fechar: CombatHud.#onFechar
    }
  };

  static PARTS = {
    turno: { template: "systems/shinobi-no-sho/templates/hud/turno.hbs" },
    recursos: { template: "systems/shinobi-no-sho/templates/hud/recursos.hbs" },
    acoes: { template: "systems/shinobi-no-sho/templates/hud/acoes.hbs" },
    poderes: { template: "systems/shinobi-no-sho/templates/hud/poderes.hbs" },
    aptidoes: { template: "systems/shinobi-no-sho/templates/hud/aptidoes.hbs" },
    armasFogo: { template: "systems/shinobi-no-sho/templates/hud/armas-fogo.hbs" },
    ferramentas: { template: "systems/shinobi-no-sho/templates/hud/ferramentas.hbs" },
    manobras: { template: "systems/shinobi-no-sho/templates/hud/manobras.hbs" },
    kuchiyose: { template: "systems/shinobi-no-sho/templates/hud/kuchiyose.hbs" },
    kugutsu: { template: "systems/shinobi-no-sho/templates/hud/kugutsu.hbs" },
    bijuu: { template: "systems/shinobi-no-sho/templates/hud/bijuu.hbs" },
    jinchuuriki: { template: "systems/shinobi-no-sho/templates/hud/jinchuuriki.hbs" },
    samurai: { template: "systems/shinobi-no-sho/templates/hud/samurai.hbs" },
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

  /** Recargas Rápidas de Pólvora nesta rodada: até 2×/rodada (GAS p. 57). */
  recargasRapidas = 0;

  /** Utilitarista Rápido usado nesta rodada: Dragão de Fogo bloqueado (LB p. 102). */
  utilitaristaUsado = false;

  /** Avaliação ativa (GAS p. 86): { atributo, imediato } ou null. Volta a cada rodada. */
  avaliacaoAtiva = null;

  /** Alvo amarrado com Kousen (LB p. 132): manter preso requer concentração; só um alvo. */
  alvoAmarrado = false;

  /** v2.6.0 — Manobras com limite por rodada (LB p. 261–268): Ataque
   * Oportuno 1/rodada, Fintar 1/rodada, Passo Seguro 1/rodada. Voltam
   * em sincronizarRodada (e em resetarCena). */
  ataqueOportunoUsado = false;
  fintarUsada = false;
  passoSeguroUsado = false;

  /** Escolha transitória da parte Kuchiyose (espécie/quantidade a invocar) — não é dado da ficha, só da sessão. */
  kuchiyoseEspecie = "";
  kuchiyoseQuantidade = 1;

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
    // v2.13.1 — sempre para frente: no teste ao vivo o HUD abriu
    // atrás de outra janela e os botões ficaram "cobertos" (o clique
    // caía na janela de cima). Sem altura definida o HUD também
    // crescia além da viewport; agora tem altura 600 (ver
    // DEFAULT_OPTIONS) e o conteúdo rola dentro dele.
    hud.bringToFront();
    return hud;
  }

  setActor(actor) {
    this.actor = actor ?? null;
    if (this.rendered) this.render({ parts: ["recursos", "poderes", "aptidoes", "armasFogo", "ferramentas", "manobras", "kuchiyose", "kugutsu", "bijuu", "jinchuuriki", "samurai", "condicoes", "turno", "acoes"] });
  }

  /** Nova rodada: ações voltam. Chamado por main.mjs (hook updateCombat). */
  sincronizarRodada(rodada) {
    if (this._ultimaRodada === null || rodada !== this._ultimaRodada) {
      this._ultimaRodada = rodada;
      this.acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
      this.recargasRapidas = 0;
      this.utilitaristaUsado = false;
      // v1.4.0 — Avaliar: a informação vem quando o turno do alvo
      // terminar; numa rodada nova, a avaliação anterior já se resolveu.
      this.avaliacaoAtiva = null;
      // v2.6.0 — Ataque Oportuno, Fintar e Passo Seguro: 1/rodada.
      this.ataqueOportunoUsado = false;
      this.fintarUsada = false;
      this.passoSeguroUsado = false;
    }
  }

  /** Cena nova / combate encerrado: Kawarimi volta (1×/cena). */
  resetarCena() {
    this.kawarimiUsado = false;
    this._ultimaRodada = null;
    this.acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
    this.recargasRapidas = 0;
    this.utilitaristaUsado = false;
    this.avaliacaoAtiva = null;
    this.alvoAmarrado = false;
    // v2.6.0 — Ataque Oportuno, Fintar e Passo Seguro: 1/rodada.
    this.ataqueOportunoUsado = false;
    this.fintarUsada = false;
    this.passoSeguroUsado = false;
    // v1.6.0 — Kuchiyose: os usos por cena voltam (1 comum; 2 como Hijutsu — LB p. 224; H1 p. 22).
    if (this.actor) this.actor._usosKuchiyoseCena = 0;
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
      // v2.3.0 — Selos de mão (LB p. 86): o selo é um pré-requisito — a
      // técnica usa selos ou não. Hijutsus não têm campo `selos` (vale a
      // regra geral: sim, salvo "sem selos" no texto da mecânica).
      // v2.8.0 — Efeitos catalogados do hijutsu (só nome, nível, ação e
      // custo — o texto completo vive na ficha; `acima` marca efeito de
      // nível maior que o do item, só aviso).
      const nivelItem = i.system.nivel ?? 1;
      const efeitos = hijutsu
        ? efeitosDeHijutsu(hijutsuIdPorNome(i.name)).map((e) => ({
            id: e.id, nome: e.nome, nivel: e.nivel, acao: e.acao,
            custoChakra: e.custoChakra, fonte: e.fonte,
            acima: typeof e.nivel === "number" && e.nivel > nivelItem
          }))
        : [];
      return { id: i.id, name: i.name, custoChakra: custo, custoVitalidade: i.system.custoVitalidade ?? 0, semChakra: chakraAtual < custo, hijutsu: !!hijutsu, exigeSelos: hijutsu ? true : (i.system.selos ?? true), efeitos };
    };
    context.jutsus = [
      ...(actor?.items.filter((i) => i.type === "jutsu") ?? []).map((i) => listarPoder(i, false)),
      ...(actor?.items.filter((i) => i.type === "hijutsu") ?? []).map((i) => listarPoder(i, true))
    ];
    // v2.2.0 — Confronto de Elementos (LB p. 90): só os 5 elementos
    // básicos entram no ciclo (Ninpou fica fora — neutro).
    context.elementosConfronto = ELEMENTOS.filter((e) => ELEMENTOS_BASICOS.includes(e.id));
    // v2.3.0 — Selos de mão (H1 p. 77–78): botões de Impedir Selos e
    // Seguir Passo só aparecem para quem tem a aptidão na ficha.
    context.temImpedirSelos = typeof actor?.temTalento === "function" ? actor.temTalento("Impedir Selos") : false;
    context.temSeguirPasso = typeof actor?.temTalento === "function" ? actor.temTalento("Seguir Passo") : false;
    // v2.9.0 — Combo de Elementos (LB p. 90–91): efeitos comuns da
    // ficha (jutsus com efeitoId) para os dois seletores do validador.
    // v2.9.0 — Bônus de Senjutsu (GAS p. 18): só aparece com Chakra
    // Senjutsu disponível. v2.9.0 — Chakra 0 = exausto (LB p. 259–260).
    context.efeitosCombo = (actor?.items.filter((i) => i.type === "jutsu" && (i.system?.efeitoId ?? "")) ?? []).map((i) => {
      const e = efeitoComumPorId(i.system.efeitoId);
      return e ? { id: e.id, nome: `${e.nome} (${e.poderId} Nv ${i.system?.nivelUsado ?? e.nivel})`, nivel: i.system?.nivelUsado ?? e.nivel } : null;
    }).filter(Boolean);
    context.temSenjutsu = (sys?.recursosEspeciais?.senjutsu?.max ?? 0) > 0;
    context.senjutsuAtual = sys?.recursosEspeciais?.senjutsu?.value ?? 0;
    context.bonusSenjutsu = BONUS_SENJUTSU;
    context.exaustoChakraZero = sys?.derivados?.exaustoChakraZero ?? false;
    context.temImobilizacao = typeof actor?.temAptidao === "function" ? actor.temAptidao("imobilizacao") : false;
    context.temAmbidestria = typeof actor?.temAptidao === "function" ? actor.temAptidao("ambidestria") : false;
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
    context.kawarimiUsado = this.kawarimiUsado;
    context.faixaVitalidade = actor?.faixaVitalidade?.() ?? "normal";
    // v2.11.0 — percentuais das barras (só apresentação; mesmo cálculo
    // da ficha em actor-sheet.mjs — a Vitalidade pode ser negativa, por
    // isso o mínimo é travado em 0).
    const pctRecurso = (valor, max) => (max > 0 ? Math.max(0, Math.min(100, Math.round((valor / max) * 100))) : 0);
    context.pctVitalidade = pctRecurso(sys?.recursos?.vitalidade?.value ?? 0, sys?.recursos?.vitalidade?.max ?? 0);
    context.pctChakra = pctRecurso(sys?.recursos?.chakra?.value ?? 0, sys?.recursos?.chakra?.max ?? 0);
    context.pctAbsorcao = pctRecurso(sys?.recursos?.absorcao?.value ?? 0, sys?.recursos?.absorcao?.max ?? 0);
    context.pctRecursoExtra = pctRecurso(sys?.recursos?.recursoExtra?.value ?? 0, sys?.recursos?.recursoExtra?.max ?? 0);
    context.difEsquiva = actor?.difEsquiva?.() ?? 9;
    // v2.15.0 — Golpear (LB p. 257, 263): a arma equipada na ficha
    // (uma corporal e uma à distância por vez) e o dano de arma que
    // ela dá; desarmado, o do Punho de Ferro (0 sem a aptidão). O
    // botão de ataque e os campos de dano das manobras usam isto.
    context.armaGolpear = typeof actor?.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    context.armaDistancia = typeof actor?.armaDistanciaEquipada === "function" ? actor.armaDistanciaEquipada() : null;
    context.danoArmaGolpear = typeof actor?.danoArmaGolpear === "function" ? actor.danoArmaGolpear() : 0;
    context.deslocamento = sys?.derivados?.deslocamento ?? 10;
    // v1.1.0 — Aptidões de Combate: só as do personagem, com efeito e
    // valor numérico quando houver. A mecânica completa vive na ficha.
    const bonus = typeof actor?.bonusAptidoes === "function" ? actor.bonusAptidoes() : {};
    context.deslocamentoVelocista = bonus.deslocamentoVelocista ?? null;
    context.ataquesOportunos = bonus.ataquesOportunos ?? 1;
    context.temEsquivaDeRisco = !!bonus.esquivaDeRisco;
    const aptidoes = typeof actor?.aptidoesCombate === "function" ? actor.aptidoesCombate() : [];
    context.aptidoes = aptidoes.map(({ item, detalhe }) => ({
      id: item.id, name: item.name, efeito: detalhe.efeito, fonte: detalhe.fonte,
      categoria: item.system?.categoria ?? "", nivel: item.system?.nivel ?? 1,
      todo: detalhe.todo ?? ""
    }));
    context.iniciativaBonus = sys?.derivados?.iniciativaBonus ?? 0;
    context.iniciativaBonus = sys?.derivados?.iniciativaBonus ?? 0;
    // v1.2.0 — Armas de Fogo (GAS p. 56–58): só as armas do personagem,
    // com estado e valores efetivos. O catálogo vive na ficha.
    const bonusArmas = typeof actor?.bonusArmasFogo === "function" ? actor.bonusArmasFogo() : {};
    context.temUsarPolvora = !!bonusArmas.usarPolvora;
    context.temSaqueRapido = !!bonusArmas.saqueRapido;
    context.temRecargaPrecisa = !!bonusArmas.recargaPrecisa;
    context.temGunFu = !!bonusArmas.gunFu;
    context.temMiraVital = !!bonusArmas.miraVital;
    context.municaoTotal = typeof actor?.municaoTotal === "function" ? actor.municaoTotal() : 0;
    context.recargasRapidas = this.recargasRapidas;
    context.armasFogo = typeof actor?.armasFogo === "function" ? actor.armasFogo().map((item) => {
      const detalhe = typeof actor.detalheArmaFogo === "function" ? actor.detalheArmaFogo(item) : null;
      return {
        id: item.id, name: item.name, fonte: detalhe?.fonte ?? "",
        danoArma: typeof actor.danoArmaArmaFogo === "function" ? actor.danoArmaArmaFogo(item) : (item.system?.danoArma ?? 0),
        danoBase: typeof actor.danoBaseDistanciaArmaFogo === "function" ? actor.danoBaseDistanciaArmaFogo(item) : 0,
        alcance: typeof actor.alcanceEfetivoArmaFogo === "function" ? actor.alcanceEfetivoArmaFogo(item) : 0,
        manuseio: detalhe?.manuseio ?? 0,
        cdEfetiva: typeof actor.cdEfetivaArmaFogo === "function" ? actor.cdEfetivaArmaFogo(item) : 0,
        carregada: !!item.system?.carregada,
        danificada: !!item.system?.danificada,
        modificada: !!item.system?.modificada
      };
    }) : [];
    // v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
    // LB p. 130, 134–135): só as ferramentas do personagem, com
    // alcance efetivo (Arremessador) e ação efetiva (Utilitarista
    // Rápido). O catálogo vive na ficha.
    const bonusFerramentas = typeof actor?.bonusFerramentas === "function" ? actor.bonusFerramentas() : {};
    context.temArremessadorUtilitarios = !!bonusFerramentas.arremessadorUtilitarios;
    context.temArremessadorEficiente = !!bonusFerramentas.arremessadorEficiente;
    context.temUtilitaristaRapido = !!bonusFerramentas.utilitaristaRapido;
    context.utilitaristaUsado = this.utilitaristaUsado;
    context.ferramentas = typeof actor?.ferramentas === "function" ? actor.ferramentas().map((item) => {
      const detalhe = typeof actor.detalheFerramenta === "function" ? actor.detalheFerramenta(item) : null;
      return {
        id: item.id, name: item.name, fonte: detalhe?.fonte ?? "",
        danoArma: detalhe?.danoArma ?? 0,
        alcance: typeof actor.alcanceEfetivoFerramenta === "function" ? actor.alcanceEfetivoFerramenta(item) : (detalhe?.alcance ?? 0),
        alcanceBase: detalhe?.alcance ?? 0,
        acao: typeof actor.acaoEfetivaFerramenta === "function" ? actor.acaoEfetivaFerramenta(item) : (detalhe?.acao ?? ""),
        acaoBase: detalhe?.acao ?? "",
        quantidade: item.system?.quantidade ?? 0,
        area: detalhe?.area ?? "",
        dif: detalhe?.dif ?? "",
        efeito: detalhe?.efeito ?? "",
        todo: detalhe?.todo ?? ""
      };
    }) : [];
    // v1.4.0 — Manobras Avaliar/Auxiliar + Criar Arma/Kousen (GAS p. 86;
    // GAS p. 23–30, 32–33, 57–58; LB p. 37, 95–96, 132, 267–268): só as
    // manobras do personagem, com a ação efetiva (Avaliador do Perigo /
    // Auxiliador Especialista mudam Padrão para Movimento). O catálogo
    // vive na ficha — o HUD não o duplica.
    const bonusManobras = typeof actor?.bonusManobras === "function" ? actor.bonusManobras() : {};
    context.temAvaliadorPerigo = !!bonusManobras.avaliadorPerigo;
    context.temAuxiliadorEspecialista = !!bonusManobras.auxiliadorEspecialista;
    context.temDisparosSujos = !!bonusManobras.disparosSujos;
    context.temFuumaShurikenCriadas = !!bonusManobras.fuumaShurikenCriadas;
    context.temFuumaShurikenKousen = !!bonusManobras.fuumaShurikenKousen;
    context.temKousen = typeof actor?.temKousen === "function" ? actor.temKousen() : false;
    context.temFuumaShuriken = typeof actor?.temFuumaShuriken === "function" ? actor.temFuumaShuriken() : false;
    context.avaliacaoAtiva = this.avaliacaoAtiva;
    context.alvoAmarrado = this.alvoAmarrado;
    context.manobrasDetalhes = MANOBRAS_DETALHES.map((m) => ({
      ...m,
      acao: m.id === "avaliar" ? acaoAvaliar(context.temAvaliadorPerigo)
        : m.id === "auxiliarAliado" ? acaoAuxiliarAliado(context.temAuxiliadorEspecialista)
        : m.acaoBase
    }));
    // v2.14.0 — ação de Avaliar/Auxiliar Aliado direto no contexto: os
    // cabeçalhos de manobras.hbs antes varriam o catálogo com {{#each}}
    // só para achar a ação dessas duas entradas (S3).
    context.acaoAvaliar = context.manobrasDetalhes.find((m) => m.id === "avaliar")?.acao ?? "";
    context.acaoAuxiliarAliado = context.manobrasDetalhes.find((m) => m.id === "auxiliarAliado")?.acao ?? "";
    context.temManobraDistancia = typeof actor?.temManobra === "function"
      ? (actor.temManobra("desarmeDistancia") || actor.temManobra("flechadaJoelho")) : false;
    // v2.6.0 — Manobras de combate restantes (LB p. 261–268): postura
    // atual (lida do ator), limites por rodada e jutsus que podem
    // anular técnicas (só Ninpou — LB p. 266–267).
    context.postura = typeof actor?.postura === "function" ? actor.postura() : "nenhuma";
    context.ataqueOportunoUsado = this.ataqueOportunoUsado;
    context.fintarUsada = this.fintarUsada;
    context.passoSeguroUsado = this.passoSeguroUsado;
    context.temSaqueRapido = typeof actor?.temAptidao === "function" ? actor.temAptidao("saqueRapido") : false;
    context.jutsusNinpou = typeof actor?.jutsus === "function"
      ? actor.jutsus().filter((j) => (j.system?.danoBaseTipo ?? "").toLowerCase() === "ninpou").map((j) => ({ id: j.id, name: j.name, nivelUsado: j.system?.nivelUsado ?? 0 }))
      : [];
    // Testes que o líder pode pedir em Prestar Ajuda (LB p. 37): perícias,
    // atributos e habilidades de combate.
    context.testesAjuda = [
      ...PERICIAS.map((p) => ({ tipo: "pericia", id: p.id, nome: p.nome })),
      ...ATRIBUTOS.map((a) => ({ tipo: "atributo", id: a.id, nome: a.nome })),
      { tipo: "habilidade", id: "cc", nome: "Combate Corporal" },
      { tipo: "habilidade", id: "cd", nome: "Combate à Distância" },
      { tipo: "habilidade", id: "esq", nome: "Esquiva" },
      { tipo: "habilidade", id: "lm", nome: "Leitura de Movimento" }
    ];
    // Jutsus que dão o efeito Criar Arma (Ninpou/Doton/Suiton Nv 2+ — LB p. 95–96).
    context.jutsusCriarArma = typeof actor?.jutsusCriarArma === "function" ? actor.jutsusCriarArma().map((j) => ({
      id: j.id, name: j.name, nivelUsado: j.system?.nivelUsado ?? 0, elemento: j.system?.elemento ?? ""
    })) : [];
    // Equipamentos da ficha (para Desarme à Distância / Flechada no Joelho:
    // o jogador escolhe a arma de Arremesso ou de Disparo usada — GAS p. 32–33).
    context.equipamentos = [...(actor?.items ?? [])].filter((i) => i.type === "equipamento").map((i) => ({ id: i.id, name: i.name }));
    // v1.6.0 — Kuchiyose (LB p. 224–232): só o uso em combate — espécie,
    // quantidade, NC máx., custo e usos da cena. O catálogo vive na
    // ficha — o HUD não o duplica. A invocação em si não tem ficha no
    // HUD: age no turno do invocador (Comandar Parceiro, LB p. 269).
    const kuchiyose = typeof actor?.temKuchiyose === "function" ? actor.temKuchiyose() : null;
    if (kuchiyose) {
      const custo = custoChakraKuchiyose(kuchiyose.nivel);
      context.kuchiyose = {
        nivel: kuchiyose.nivel,
        comoHijutsu: kuchiyose.comoHijutsu,
        custo,
        semChakra: chakraAtual < custo,
        usosRestantes: typeof actor.usosKuchiyoseRestantes === "function" ? actor.usosKuchiyoseRestantes() : 0,
        usosMax: usosPorCenaKuchiyose(kuchiyose.comoHijutsu),
        especieId: this.kuchiyoseEspecie ?? "",
        quantidade: this.kuchiyoseQuantidade ?? 1,
        especies: ESPECIES_KUCHIYOSE.map((e) => ({
          id: e.id, nome: e.nome, fonte: e.fonte,
          ncMaximo: ncMaximoKuchiyose(kuchiyose.nivel, 1, e),
          qtdMaxima: e.quantidadeMaxima ?? 2
        }))
      };
    } else {
      context.kuchiyose = null;
    }
    // v1.7.0 — Kugutsu (H2 p. 85–103): só o uso em combate — marionetes
    // vinculadas (absorção, conectada ou não), dispositivos com cargas
    // e ações de conectar, atacar e reparar. A ficha da marionete e o
    // catálogo vivem na ficha — o HUD não os duplica.
    const resumoKugutsu = typeof actor?.resumoKugutsu === "function" ? actor.resumoKugutsu() : null;
    if (resumoKugutsu?.temKugutsu) {
      context.kugutsu = {
        alcanceControle: resumoKugutsu.alcanceControle,
        alcanceAtaque: resumoKugutsu.alcanceAtaque,
        deslocamento: resumoKugutsu.deslocamento,
        nivelKurohigi: resumoKugutsu.nivelKurohigi,
        maxControladas: resumoKugutsu.maxControladas,
        maxAgir: resumoKugutsu.maxAgir,
        tamanhoMaximo: resumoKugutsu.tamanhoMaximo,
        bonusDanoDispositivo: resumoKugutsu.bonusDanoDispositivo,
        shirohigi: resumoKugutsu.shirohigi,
        akahigi: resumoKugutsu.akahigi,
        receptaculo: resumoKugutsu.receptaculo,
        marionetes: (resumoKugutsu.marionetes ?? []).map((m) => ({
          id: m.id, name: m.name,
          tamanho: m.system?.marionete?.tamanho ?? "Média",
          absorcaoAtual: m.system?.marionete?.absorcaoAtual ?? 0,
          absorcaoMax: m.system?.derivados?.marionete?.absorcaoMax ?? 0,
          conectada: m.system?.marionete?.conectada ?? false,
          conjuntoAkahigi: m.system?.marionete?.conjuntoAkahigi ?? false,
          inutilizavel: m.system?.derivados?.marionete?.inutilizavel ?? false,
          dispositivos: (m.system?.marionete?.dispositivos ?? []).map((d) => {
            const det = dispositivoKugutsuPorId(d.id ?? "");
            return {
              id: d.id, slot: d.slot, cargas: d.cargas ?? 0, robusto: d.robusto ?? false,
              nome: det?.nome ?? d.id, danoArma: det?.danoArma ?? 0, usos: det?.usos ?? null
            };
          })
        }))
      };
    } else {
      context.kugutsu = null;
    }
    // v2.0.0 — Poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108):
    // só o uso em combate — os efeitos exclusivos de cada poder, com o
    // nível mínimo e o custo de chakra. O catálogo e a validação vivem
    // na ficha — o HUD não os duplica. Só aparece com a regra opcional
    // ligada nas Configurações.
    context.bijuuAtivo = typeof actor?.opcaoAtiva === "function" ? actor.opcaoAtiva("poderesBijuu") : false;
    context.temArmaduraVapor = typeof actor?.temArmaduraVapor === "function" ? actor.temArmaduraVapor() : false;
    context.temSopradorBolhas = typeof actor?.temSopradorBolhas === "function" ? actor.temSopradorBolhas() : false;
    context.bijuu = typeof actor?.poderesBijuu === "function" ? actor.poderesBijuu().map(({ item, detalhe, nivel }) => ({
      id: detalhe.id, nome: detalhe.nome, fonte: detalhe.fonte, nivel,
      efeitos: detalhe.efeitos.filter((e) => nivel >= e.nivelMin).map((e) => ({ ...e, nivelPoder: nivel }))
    })) : [];
    // v2.1.0 — Jinchuuriki completo (H1 p. 22–52): só o uso em combate
    // — técnicas gerais e efeitos exclusivos da Bijuu escolhida. A
    // tabela completa vive na ficha (aba Clã/Hijutsu).
    context.jinchuuriki = typeof actor?.resumoJinchuuriki === "function" ? actor.resumoJinchuuriki() : { tem: false };
    // v2.5.0 — Samurai completo (H1 p. 75–78): resumo das 7 aptidões
    // restantes (as 2 de selos ficam na parte "poderes", v2.3.0).
    context.samurai = typeof actor?.resumoSamurai === "function" ? actor.resumoSamurai() : { tem: false };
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

  /**
   * v2.15.0 — Golpear (LB p. 257, 263): UM botão que se adapta — com
   * arma corporal equipada, (For÷2) + dano da arma; desarmado,
   * (For÷2) + dano do Punho de Ferro (0 sem a aptidão). O jogador
   * não escolhe versão: a ficha (caixa "Equipada") decide.
   */
  static async #onAtacarCC() {
    const actor = this.actor;
    if (!actor) return;
    const alvo = [...(game.user?.targets ?? [])][0]?.actor;
    const difBase = alvo && typeof alvo.habilidade === "function" ? 9 + alvo.habilidade("esq") : null;
    // v2.6.0 — Flanquear (LB p. 263): dois atacantes em lados opostos
    // → −1 na defesa do alvo contra ataque corporal. A caixa vive na
    // parte "manobras" (a posição é verificada pelo mestre no mapa).
    const flanqueando = !!this.element?.querySelector("[data-flanqueando]")?.checked;
    const difAlvo = difBase === null ? null : difBase - (flanqueando ? 1 : 0);
    const arma = typeof actor.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    const danoArma = arma ? (arma.system?.danoArma ?? 0) : (typeof actor.danoArmaDesarmado === "function" ? actor.danoArmaDesarmado() : 0);
    const label = arma ? `Golpear (${arma.name})` : "Golpear (desarmado)";
    await actor.rollAtaque("cc", { difAlvo, danoBase: actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", nota: flanqueando ? "Flanqueando: −1 na defesa do alvo (LB p. 263)." : "" });
  }

  /**
   * v2.15.0 — Ataque à distância (LB p. 257): com arma à distância
   * equipada, (Des÷2) + dano da arma; sem ela, (Des÷2) + 0.
   */
  static async #onAtacarCD() {
    const actor = this.actor;
    if (!actor) return;
    const alvo = [...(game.user?.targets ?? [])][0]?.actor;
    const difAlvo = alvo && typeof alvo.habilidade === "function" ? 9 + alvo.habilidade("esq") : null;
    const arma = typeof actor.armaDistanciaEquipada === "function" ? actor.armaDistanciaEquipada() : null;
    const danoArma = arma ? (arma.system?.danoArma ?? 0) : 0;
    const label = arma ? `Ataque à Distância (${arma.name})` : "Ataque à Distância (desarmado)";
    await actor.rollAtaque("cd", { difAlvo, danoBase: actor.danoBaseDistancia(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado" });
  }

  /** Bloqueio: teste resistido de CC (LB p. 255). Compare com o ataque. */
  static async #onDefenderBloqueio() {
    if (this.actor) await this.actor.rollDefesa("cc", "Bloqueio (CC) — compare com o total do ataque");
  }

  /** Antecipar: teste resistido de LM (LB p. 255–256). */
  static async #onDefenderAntecipar() {
    if (this.actor) await this.actor.rollDefesa("lm", "Antecipar (LM) — compare com o total do ataque");
  }

  /** Esquiva de Risco (GAS p. 23–30): teste resistido 2d8 + ESQ (só Reflexos soma). */
  static async #onDefenderEsquivaRisco() {
    if (this.actor) await this.actor.rollEsquivaDeRisco();
  }

  static async #onUsarJutsu(event, target) {
    const item = this.actor?.items.get(target.dataset.itemId);
    if (!item) return;
    // v2.2.0 — Confronto de Elementos (LB p. 90): o elemento oposto
    // é lido do select da parte "poderes" no momento do clique.
    const elementoOponente = this.element?.querySelector("[data-confronto-elemento]")?.value || null;
    // v2.3.0 — Teste de Combate Próximo (LB p. 40): o jogador marca
    // "combate próximo" quando há um inimigo no alcance corpo-a-corpo
    // (normalmente 1 m) e informa o nível de CC dele; pode optar por
    // −3 de precisão no teste de CD em vez do teste de Concentração.
    const combateProximo = !!this.element?.querySelector("[data-combate-proximo]")?.checked;
    const ccInimigo = Number(this.element?.querySelector("[data-cc-inimigo]")?.value || 0);
    const aceitarMenos3 = !!this.element?.querySelector("[data-combate-menos3]")?.checked;
    await item.usar({ elementoOponente, combateProximo, ccInimigo, aceitarMenos3 });
  }

  /** Impedir Selos (H1 p. 77–78) — ação parcial do Samurai. */
  static async #onImpedirSelos() {
    await this.actor?.rollImpedirSelos();
  }

  /** Seguir Passo (H1 p. 78) — ação parcial do Samurai. */
  static async #onSeguirPasso() {
    await this.actor?.rollSeguirPasso();
  }

  /* --- v2.9.0 — Descansar (LB p. 259–260), Combo de Elementos (LB p. 90–91),
     bônus de Senjutsu (GAS p. 18), Imobilização (GAS p. 34),
     identificar disparo (GAS p. 56) --- */

  /** Descansar: noite de sono (≥ 8 h) recupera Vit 10+2×Vig e Chakra 5+2×Esp. */
  static async #onDescansar() {
    const actor = this.actor;
    if (!actor) return;
    await actor.descansar();
    this.render({ parts: ["recursos"] });
  }

  /** Combo de Elementos: lê os dois seletores e posta a validação no chat. */
  static async #onValidarCombo() {
    const actor = this.actor;
    if (!actor) return;
    const secao = this.element?.querySelector(".hud-jutsus");
    const principal = secao?.querySelector("[data-combo-principal]")?.value || "";
    const secundario = secao?.querySelector("[data-combo-secundario]")?.value || "";
    const comAliado = !!secao?.querySelector("[data-combo-aliado]")?.checked;
    if (!principal || !secundario) {
      ui.notifications.warn("Combo de Elementos: escolha os dois efeitos (LB p. 90–91).");
      return;
    }
    await actor.postarComboElementos(principal, secundario, { comAliado });
  }

  /** Bônus de 1 ponto de Chakra Senjutsu (GAS p. 18) — ação livre. */
  static async #onBonusSenjutsu(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.usarBonusSenjutsu(target.dataset.bonusId);
    if (res) this.render({ parts: ["recursos", "poderes"] });
  }

  /** Imobilização (GAS p. 34) — após 1 rodada de agarramento. */
  static async #onImobilizar() {
    const actor = this.actor;
    if (!actor) return;
    const secao = this.element?.querySelector(".hud-manobras");
    const usarDes = !!secao?.querySelector("[data-imobilizar-des]")?.checked;
    const manutencoes = Number(secao?.querySelector("[data-imobilizar-manutencoes]")?.value || 0);
    await actor.rollImobilizar({ usarDes, manutencoes });
  }

  /** Identificar a posição de quem disparou (Perceber Dif 14, GAS p. 56). */
  static async #onIdentificarDisparo() {
    const actor = this.actor;
    if (!actor) return;
    await actor.rollIdentificarDisparo();
  }

  /* --- v2.5.0 — Samurai completo (H1 p. 75–78) --- */

  /** Lê os controles da parte "samurai" (Dano de Arma, Lâmina ativa, duas espadas, katana). */
  #controlesSamurai() {
    const secao = this.element?.querySelector(".hud-samurai");
    return {
      danoArma: Number(secao?.querySelector("[data-dano-arma]")?.value ?? 0),
      laminaAtiva: !!secao?.querySelector("[data-lamina-ativa]")?.checked,
      duasEspadas: !!secao?.querySelector("[data-duas-espadas]")?.checked,
      katana: !!secao?.querySelector("[data-katana]")?.checked
    };
  }

  /** Lâmina de Chakra (Sabre Samurai, H1 p. 76) — ação parcial, 3 de chakra. */
  static async #onLaminaChakra() {
    if (!this.actor) return;
    await this.actor.rollLaminaChakra();
    this.render({ parts: ["samurai", "recursos"] });
  }

  /** Corte de Chakra (Sabre Samurai, H1 p. 76) — ação padrão, custo metade do Espírito. */
  static async #onCorteChakra() {
    if (!this.actor) return;
    const c = this.#controlesSamurai();
    await this.actor.rollCorteChakra({ danoArma: c.danoArma, duasEspadas: c.duasEspadas, laminaAtiva: c.laminaAtiva });
    this.render({ parts: ["samurai", "recursos"] });
  }

  /** Corte Rápido (Iaido, H1 p. 77) — ataque após sacar a espada. */
  static async #onCorteRapido() {
    if (!this.actor) return;
    const c = this.#controlesSamurai();
    await this.actor.rollCorteRapido({ danoArma: c.danoArma, katana: c.katana });
    this.render({ parts: ["samurai"] });
  }

  /** Yojinbo (H1 p. 77) — Investida + sacar + atacar, +0,5 no grau. */
  static async #onYojinbo() {
    if (!this.actor) return;
    const c = this.#controlesSamurai();
    await this.actor.rollYojinbo({ danoArma: c.danoArma });
    this.render({ parts: ["samurai"] });
  }

  /** Hadan (Issen, H1 p. 77) — ação completa, Corte de Chakra contra inimigo que se aproxima. */
  static async #onHadan() {
    if (!this.actor) return;
    const c = this.#controlesSamurai();
    await this.actor.rollHadan({ danoArma: c.danoArma, duasEspadas: c.duasEspadas, laminaAtiva: c.laminaAtiva });
    this.render({ parts: ["samurai", "recursos"] });
  }

  /** Iaigiri (H1 p. 78) — só como Golpe de Misericórdia, +1 no grau. */
  static async #onIaigiri() {
    if (!this.actor) return;
    const c = this.#controlesSamurai();
    await this.actor.rollIaigiri({ danoArma: c.danoArma, katana: c.katana });
    this.render({ parts: ["samurai"] });
  }

  /** Aparar Lâmina (Espadachim, H1 p. 76) — reação de Bloqueio contra arma cortante. */
  static async #onApararLamina() {
    if (!this.actor) return;
    await this.actor.rollApararLamina();
    this.render({ parts: ["samurai"] });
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

  /* --- v1.2.0 — Armas de Fogo (GAS p. 56–58) --- */

  /** Disparo com arma de fogo (CD, dano base × grau). A arma precisa estar carregada. */
  static async #onDispararArmaFogo(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    const miraVital = target.dataset.miraVital === "true";
    await actor.rollDisparo(item, { miraVital });
    this.render({ parts: ["armasFogo", "recursos"] });
  }

  /** Recarga normal (ação de movimento, 1 munição). A ação gasta é marcada pelo jogador. */
  static async #onRecarregarArmaFogo(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    await actor.recarregarArmaFogo(item);
    this.render({ parts: ["armasFogo"] });
  }

  /**
   * Recarga Rápida de Pólvora (GAS p. 57): ação livre, até 2×/rodada.
   * O botão "Simular 1 Dado" só aparece com Recarga Precisa (GAS p. 13–15).
   */
  static async #onRecargaRapida(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (this.recargasRapidas >= 2) {
      ui.notifications.warn("Recarga Rápida de Pólvora: no máximo 2 vezes por rodada (GAS p. 57).");
      return;
    }
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    // v2.9.0 — Recarga dupla com Ambidestria (GAS p. 57): se houver uma
    // segunda arma de fogo descarregada, a mesma Recarga Rápida a recarrega.
    let segundaArmaId = null;
    if (typeof actor.temAptidao === "function" && actor.temAptidao("ambidestria")) {
      const segunda = (actor.armasFogo?.() ?? []).find((a) => a.id !== item.id && !a.system?.carregada);
      segundaArmaId = segunda?.id ?? null;
    }
    const res = await actor.rollRecargaRapida(item, { simular: target.dataset.simular === "true", segundaArmaId });
    if (res !== null) this.recargasRapidas += 1;
    this.render({ parts: ["armasFogo"] });
  }

  /** Reparo de arma Danificada (Mecanismo vs. Manuseio, com Usar Pólvora). */
  static async #onRepararArmaFogo(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    await actor.repararArmaFogo(item);
    this.render({ parts: ["armasFogo"] });
  }

  /**
   * Falha de Pólvora manual (GAS p. 56–57): para os casos que o sistema
   * não vê sozinho — arma alvejada diretamente com grau ≥ 2, ou usada
   * para Bloquear (salvo Gun Fu). A falha crítica no disparo e a falha
   * na Recarga Rápida já aplicam sozinhas.
   */
  static async #onFalhaPolvora(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    await actor.aplicarFalhaPolvora(item);
    this.render({ parts: ["armasFogo"] });
  }

  /** Bloqueio com arma de fogo usando CD (Gun Fu, GAS p. 13–15). */
  static async #onBloqueioGunFu() {
    if (this.actor) await this.actor.rollBloqueioGunFu();
  }

  /* --- v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70; LB p. 130, 134–135) --- */

  /**
   * Usar uma ferramenta. `data-como-movimento="true"` usa o benefício
   * do Utilitarista Rápido (ação de movimento em vez de padrão) — e
   * marca o uso na rodada: o Dragão de Fogo (LB p. 102) fica bloqueado
   * neste turno. A ação gasta é marcada pelo jogador.
   */
  static async #onUsarFerramenta(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    const comoMovimento = target.dataset.comoMovimento === "true";
    const res = await actor.rollUsarFerramenta(item, { comoMovimento });
    if (res && res.acao === "Movimento" && comoMovimento) this.utilitaristaUsado = true;
    this.render({ parts: ["ferramentas"] });
  }

  /* --- v1.4.0 — Manobras Avaliar/Auxiliar + Criar Arma/Kousen --- */

  /** Avaliar (GAS p. 86): teste de Percepção ou Inteligência Dif 18. */
  static async #onAvaliar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.rollAvaliar(target.dataset.atributo ?? "per", { comoPadrao: target.dataset.comoPadrao === "true" });
    if (res?.sucesso) this.avaliacaoAtiva = { atributo: target.dataset.atributo ?? "per", imediato: !!res.imediato };
    this.render({ parts: ["manobras"] });
  }

  /** Teste de Concentração para não perder a avaliação (GAS p. 86). */
  static async #onConcentracaoAvaliar() {
    if (!this.actor) return;
    await this.actor.rollConcentracaoAvaliar();
  }

  /** Encerrar a avaliação ativa (o alvo já agiu / a rodada acabou). */
  static #onEncerrarAvaliacao() {
    this.avaliacaoAtiva = null;
    this.render({ parts: ["manobras"] });
  }

  /** Auxiliar Aliado / Ajudar Aliado (GAS p. 86–87; LB p. 267): teste de LM ou Esquiva. */
  static async #onAuxiliarAliado(event, target) {
    const actor = this.actor;
    if (!actor) return;
    await actor.rollAuxiliarAliado(target.dataset.teste ?? "lm");
    this.render({ parts: ["manobras"] });
  }

  /** Prestar Ajuda (LB p. 37): mesmo teste do líder, Dif −2 (−5 com Auxiliador Especialista). */
  static async #onPrestarAjuda(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const teste = secao?.querySelector("[data-prestar-teste]")?.value ?? "pericia:";
    const [tipo, id] = teste.split(":");
    const dif = Number(secao?.querySelector("[data-prestar-dif]")?.value);
    await actor.rollPrestarAjuda(tipo, id, dif);
    this.render({ parts: ["manobras"] });
  }

  /** Desarme à Distância (GAS p. 32): CD contra Dif 9 + ESQ do alvo. */
  static async #onDesarmeDistancia(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const itemId = secao?.querySelector("[data-arma-manobra]")?.value ?? "";
    const item = actor.items.get(itemId);
    if (!item) {
      ui.notifications.warn("Desarme à Distância: escolha a arma de Arremesso ou de Disparo usada (GAS p. 32).");
      return;
    }
    await actor.rollDesarmeDistancia(item);
    this.render({ parts: ["manobras"] });
  }

  /** Flechada no Joelho (GAS p. 33): CD contra Dif 9 + ESQ do alvo. */
  static async #onFlechadaJoelho(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const itemId = secao?.querySelector("[data-arma-manobra]")?.value ?? "";
    const item = actor.items.get(itemId);
    if (!item) {
      ui.notifications.warn("Flechada no Joelho: escolha a arma de Arremesso ou de Disparo usada (GAS p. 33).");
      return;
    }
    await actor.rollFlechadaJoelho(item);
    this.render({ parts: ["manobras"] });
  }

  /** Amarrar (Kousen, LB p. 132): sem teste; o alvo fica Impedido. */
  static async #onAmarrar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.rollAmarrar({ usarFuuma: target.dataset.usarFuuma === "true" });
    if (res?.sucesso) this.alvoAmarrado = true;
    this.render({ parts: ["manobras"] });
  }

  /** Soltar o alvo amarrado (a concentração acabou / o alvo escapou). */
  static #onSoltarAmarrado() {
    this.alvoAmarrado = false;
    this.render({ parts: ["manobras"] });
  }

  /** Puxar Projétil (Kousen, LB p. 132): segundo ataque de CD −2 na mesma ação. */
  static async #onPuxarProjetil(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const danoArma = Number(secao?.querySelector("[data-puxar-dano]")?.value ?? 0);
    await actor.rollPuxarProjetil(danoArma);
    this.render({ parts: ["manobras"] });
  }

  /** Criar Arma (LB p. 95–96): ação Parcial, custo 1 de chakra (+1 com kousens nas Fuuma Shurikens). */
  static async #onCriarArma(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const jutsuId = secao?.querySelector("[data-criar-jutsu]")?.value ?? "";
    const jutsuItem = actor.items.get(jutsuId);
    if (!jutsuItem) {
      ui.notifications.warn("Criar Arma: escolha o jutsu (Ninpou, Doton ou Suiton Nv 2+) — LB p. 95–96.");
      return;
    }
    const nomeArma = secao?.querySelector("[data-criar-nome]")?.value?.trim() || "Arma criada";
    const categoria = secao?.querySelector("[data-criar-categoria]")?.value ?? "Mediana";
    const pesada = categoria === "Pesada";
    const tamanhoAcimaMedio = secao?.querySelector("[data-criar-tamanho]")?.checked ?? false;
    const armaFogo = secao?.querySelector("[data-criar-fogo]")?.checked ?? false;
    const comKousen = secao?.querySelector("[data-criar-kousen]")?.checked ?? false;
    const danoArma = Number(secao?.querySelector("[data-criar-dano]")?.value ?? 0);
    await actor.rollCriarArma(jutsuItem, { nomeArma, categoria, pesada, tamanhoAcimaMedio, armaFogo, comKousen, danoArma });
    this.render({ parts: ["manobras", "poderes"] });
  }

  /* --- v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86) --- */

  /** Lê os controles compartilhados das manobras especiais (arma, permissões, flanqueio, tamanho do alvo, defesa usada). */
  #controlesManobraEspecial(secao) {
    const el = this.element;
    return {
      armaId: secao?.querySelector("[data-manobra-arma]")?.value ?? "",
      armaPermite: !!secao?.querySelector("[data-manobra-arma-permite]")?.checked,
      espadaLeveMediana: !!secao?.querySelector("[data-manobra-espada]")?.checked,
      flanqueando: !!el?.querySelector("[data-flanqueando]")?.checked,
      tamanhoAlvo: Number(secao?.querySelector("[data-manobra-tamanho]")?.value ?? 0) || 0,
      defesaAlvo: secao?.querySelector("[data-manobra-defesa]")?.value ?? "esquiva"
    };
  }

  /** Ataque Oportuno (LB p. 261): ação livre, 1 por rodada, ataque corporal. */
  static async #onAtaqueOportuno(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (this.ataqueOportunoUsado) {
      ui.notifications.warn("Ataque Oportuno: só 1 por rodada (LB p. 261).");
      return;
    }
    const secao = target.closest(".hud-manobras");
    const danoArma = Number(secao?.querySelector("[data-oportuno-dano]")?.value ?? 0);
    await actor.rollAtaqueOportuno(danoArma);
    this.ataqueOportunoUsado = true;
    this.render({ parts: ["manobras"] });
  }

  /** Ataque Furtivo (LB p. 261): ataque comum contra alvo desprevenido. */
  static async #onAtaqueFurtivo(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const tipo = secao?.querySelector("[data-furtivo-tipo]")?.value ?? "cc";
    const danoArma = Number(secao?.querySelector("[data-furtivo-dano]")?.value ?? 0);
    await actor.rollAtaqueFurtivo({ tipo, danoArma });
    this.render({ parts: ["manobras"] });
  }

  /** Atrasar Iniciativa (LB p. 262): ação livre; reduz a iniciativa até −10 − nível da iniciativa. */
  static async #onAtrasarIniciativa(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const valor = Number(secao?.querySelector("[data-atrasar-valor]")?.value);
    await actor.rollAtrasarIniciativa(valor);
    this.render({ parts: ["manobras"] });
  }

  /** Deslocamento (LB p. 262): ação de movimento, até 10 m + Agi ÷ 2. */
  static async #onDeslocamento(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (this.passoSeguroUsado) {
      ui.notifications.warn("Deslocamento: você já deu o Passo Seguro nesta rodada — se já usou a ação de movimento, não pode se deslocar (LB p. 262, 265).");
    }
    const secao = target.closest(".hud-manobras");
    const terreno = secao?.querySelector("[data-deslocamento-terreno]")?.value ?? "normal";
    await actor.rollDeslocamento({ terreno });
    this.render({ parts: ["manobras"] });
  }

  /** Disparar (LB p. 262; GAS p. 86): ação padrão, CD com arma de longo alcance. */
  static async #onDisparar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const itemId = secao?.querySelector("[data-arma-disparo]")?.value ?? "";
    const item = actor.items.get(itemId);
    if (!item) {
      ui.notifications.warn("Disparar: escolha a arma de longo alcance (arco, besta) — LB p. 262.");
      return;
    }
    const inimigoProximo = !!secao?.querySelector("[data-disparar-inimigo]")?.checked;
    const incrementosAlcance = Number(secao?.querySelector("[data-disparar-incrementos]")?.value ?? 0) || 0;
    await actor.rollDisparar(item, { inimigoProximo, incrementosAlcance });
    this.render({ parts: ["manobras"] });
  }

  /** Fintar (LB p. 263): ação padrão; Agi contra Prontidão do alvo. Só 1 por rodada. */
  static async #onFintar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (this.fintarUsada) {
      ui.notifications.warn("Fintar: só 1 finta por rodada por jogador (LB p. 263).");
      return;
    }
    const secao = target.closest(".hud-manobras");
    const paraAliado = !!secao?.querySelector("[data-fintar-aliado]")?.checked;
    const prontidaoTexto = secao?.querySelector("[data-fintar-prontidao]")?.value ?? "";
    const prontidaoAlvo = prontidaoTexto.trim() === "" ? null : Number(prontidaoTexto);
    const res = await actor.rollFintar({ paraAliado, prontidaoAlvo });
    if (res) this.fintarUsada = true;
    this.render({ parts: ["manobras"] });
  }

  /** Golpe de Misericórdia (LB p. 263): ação completa; acerto crítico automático contra indefeso/paralisado. */
  static async #onGolpeMisericordia(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const tipo = secao?.querySelector("[data-misericordia-tipo]")?.value ?? "cc";
    const danoArma = Number(secao?.querySelector("[data-misericordia-dano]")?.value ?? 0);
    await actor.rollGolpeMisericordia({ tipo, danoArma });
    this.render({ parts: ["manobras"] });
  }

  /** Investida (LB p. 263–264): ação completa; Corrida + ataque corporal ou manobra especial. */
  static async #onInvestida(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const manobra = secao?.querySelector("[data-investida-manobra]")?.value ?? "ataque";
    const danoArma = Number(secao?.querySelector("[data-investida-dano]")?.value ?? 0);
    const c = this.#controlesManobraEspecial(secao);
    await actor.rollInvestida({ manobra, danoArma, ...c });
    this.render({ parts: ["manobras"] });
  }

  /** Lançar Projétil (LB p. 264): ação padrão, CD — mesmo em combate próximo. */
  static async #onLancarProjetil(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const itemId = secao?.querySelector("[data-arma-projetil]")?.value ?? "";
    const item = actor.items.get(itemId);
    if (!item) {
      ui.notifications.warn("Lançar Projétil: escolha o projétil (kunai, shuriken) — LB p. 264.");
      return;
    }
    const inimigoAdjacente = !!secao?.querySelector("[data-projetil-adjacente]")?.checked;
    const duasMaos = !!secao?.querySelector("[data-projetil-duas-maos]")?.checked;
    await actor.rollLancarProjetil(item, { inimigoAdjacente, duasMaos });
    this.render({ parts: ["manobras"] });
  }

  /** Rebater Projétil (LB p. 264): defesa (ação parcial); CD contra o ataque do oponente. Exige Saque Rápido. */
  static async #onRebaterProjetil(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const desTexto = secao?.querySelector("[data-rebater-des]")?.value ?? "";
    const desOponente = desTexto.trim() === "" ? null : Number(desTexto);
    await actor.rollRebaterProjetil({ desOponente });
    this.render({ parts: ["manobras"] });
  }

  /** Lutar na Defensiva (LB p. 265): −3 no ataque corporal, +2 Esquiva até o próximo turno. */
  static async #onLutarDefensiva() {
    if (!this.actor) return;
    await this.actor.definirPostura("defensiva");
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Defesa Total (LB p. 265): +3 Esquiva e +3 Antecipar (LM) até o início do próximo turno. */
  static async #onDefesaTotal() {
    if (!this.actor) return;
    await this.actor.definirPostura("defesaTotal");
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Encerrar a postura (a postura dura até o início do próximo turno — LB p. 265). */
  static async #onEncerrarPostura() {
    if (!this.actor) return;
    await this.actor.definirPostura("nenhuma");
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Passo Seguro (LB p. 265): ação de movimento; 1 m sem ataques oportunos. Máx. 1/rodada. */
  static async #onPassoSeguro() {
    const actor = this.actor;
    if (!actor) return;
    if (this.passoSeguroUsado) {
      ui.notifications.warn("Passo Seguro: máximo de 1 por rodada (LB p. 265).");
      return;
    }
    if (this.acoesGastas.movimento) {
      ui.notifications.warn("Passo Seguro: você já usou a ação de movimento nesta rodada — se já se deslocou, não pode dar o Passo Seguro (LB p. 262, 265).");
    }
    await actor.rollPassoSeguro();
    this.passoSeguroUsado = true;
    this.render({ parts: ["manobras"] });
  }

  /** Preparar (LB p. 265–266): ação padrão; define ação + gatilho. */
  static async #onPreparar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const acao = secao?.querySelector("[data-preparar-acao]")?.value ?? "";
    const gatilho = secao?.querySelector("[data-preparar-gatilho]")?.value ?? "";
    await actor.rollPreparar({ acao, gatilho });
    this.render({ parts: ["manobras"] });
  }

  /** Sacar Arma ou Objeto (LB p. 266): ação parcial. */
  static async #onSacarArma(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const oQue = secao?.querySelector("[data-sacar-oque]")?.value?.trim() || "arma ou objeto";
    await actor.rollSacarArma({ oQue });
    this.render({ parts: ["manobras"] });
  }

  /** Recuar (LB p. 261–262): ação completa; afasta-se sem ataque oportuno. */
  static async #onRecuar() {
    if (!this.actor) return;
    await this.actor.rollRecuar();
    this.render({ parts: ["manobras"] });
  }

  /** Evadir (LB p. 266–267; GAS p. 86): defesa (ação de movimento); LM ou 2d8 + Esquiva. */
  static async #onEvadir(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (this.acoesGastas.movimento) {
      ui.notifications.warn("Evadir: você já se deslocou nesta rodada — Evadir não pode ser usada se o personagem já se deslocou (LB p. 266–267).");
    }
    const secao = target.closest(".hud-manobras");
    const usarEsquiva = secao?.querySelector("[data-evadir-esquiva]")?.value === "esq";
    await actor.rollEvadir({ usarEsquiva });
    this.render({ parts: ["manobras"] });
  }

  /** Anular Técnica (LB p. 266–267): defesa (ação padrão); revide com técnica Ninpou. */
  static async #onAnularTecnica(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const jutsuId = secao?.querySelector("[data-anular-jutsu]")?.value ?? "";
    const jutsuItem = actor.items.get(jutsuId);
    if (!jutsuItem) {
      ui.notifications.warn("Anular Técnica: escolha a técnica de revide (só Ninpou) — LB p. 266–267.");
      return;
    }
    const nivelTexto = secao?.querySelector("[data-anular-nivel-inimigo]")?.value ?? "";
    const nivelInimigo = nivelTexto.trim() === "" ? null : Number(nivelTexto);
    await actor.rollAnularTecnica(jutsuItem, { nivelInimigo });
    this.render({ parts: ["manobras", "recursos"] });
  }

  /** Superar Técnica (LB p. 266–267): defesa (ação de movimento, após Anular); teste com −3. */
  static async #onSuperarTecnica(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const teste = secao?.querySelector("[data-superar-teste]")?.value ?? "cd";
    const danoBaseProprio = Number(secao?.querySelector("[data-superar-dano-proprio]")?.value ?? 0);
    const danoBaseInimigo = Number(secao?.querySelector("[data-superar-dano-inimigo]")?.value ?? 0);
    const elemento = secao?.querySelector("[data-superar-elemento]")?.value ?? "";
    const elementoOponente = secao?.querySelector("[data-superar-elemento-oponente]")?.value ?? "";
    await actor.rollSuperarTecnica({ teste, danoBaseProprio, danoBaseInimigo, elemento, elementoOponente });
    this.render({ parts: ["manobras"] });
  }

  /** Defender com Técnica (LB p. 266–267): teste de LM; a técnica defensiva consome chakra (pago antes do teste). */
  static async #onDefenderComTecnica(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const tecnica = secao?.querySelector("[data-defender-tecnica]")?.value?.trim() ?? "";
    const custoChakra = Number(secao?.querySelector("[data-defender-custo]")?.value ?? 0);
    await actor.rollDefenderComTecnica({ tecnica, custoChakra });
    this.render({ parts: ["manobras", "recursos"] });
  }

  /** Manobra especial (LB p. 267–268): Agarrar, Atropelar, Derrubar, Desarmar ou Empurrar — CC −2 (com exceções). */
  static async #onManobraEspecial(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const id = target.dataset.manobra ?? "";
    const c = this.#controlesManobraEspecial(secao);
    await actor.rollManobraEspecial(id, c);
    this.render({ parts: ["manobras"] });
  }

  /** Escapar do Agarrar (LB p. 267–268): ação padrão; CC, Força ou Escapar. */
  static async #onEscaparAgarrar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    const metodo = secao?.querySelector("[data-escapar-metodo]")?.value ?? "cc";
    const base = secao?.querySelector("[data-escapar-base]")?.value ?? "cc";
    const ccTexto = secao?.querySelector("[data-escapar-cc]")?.value ?? "";
    const forcaTexto = secao?.querySelector("[data-escapar-forca]")?.value ?? "";
    await actor.rollEscaparAgarrar({
      metodo, base,
      ccAtacante: ccTexto.trim() === "" ? null : Number(ccTexto),
      forcaAtacante: forcaTexto.trim() === "" ? null : Number(forcaTexto)
    });
    this.render({ parts: ["manobras"] });
  }

  /** Manter o Agarrar (LB p. 267–268): ação padrão por turno; soltar é ação livre. */
  static async #onManterAgarrar() {
    if (!this.actor) return;
    await this.actor.rollManterAgarrar();
    this.render({ parts: ["manobras"] });
  }

  /** Acerto no agarrador (LB p. 267–268): ataque que erra o agarrado tem 50% de chance de acertar o agarrador (1d8 ≤ 4). */
  static async #onAcertoAgarrador() {
    if (!this.actor) return;
    await this.actor.rollAcertoAgarrador();
  }

  /**
   * v1.6.0 — Invocar (LB p. 224): lê a espécie e a quantidade da parte
   * Kuchiyose, guarda a escolha na instância (para o re-render não
   * perder a seleção) e chama ShinobiActor.rollInvocar(), que debita
   * o chakra e marca o uso da cena.
   */
  static async #onInvocar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-kuchiyose");
    const especieId = secao?.querySelector("[data-kuchiyose-especie]")?.value ?? "";
    const quantidade = parseInt(secao?.querySelector("[data-kuchiyose-quantidade]")?.value ?? "1", 10) || 1;
    this.kuchiyoseEspecie = especieId;
    this.kuchiyoseQuantidade = quantidade;
    const resultado = await actor.rollInvocar({ especieId, quantidade });
    if (resultado) this.render({ parts: ["kuchiyose", "recursos"] });
  }

  /** v1.7.0 — Conectar os fios de chakra (ação parcial + 1 chakra — H2 p. 85). */
  static async #onConectarMarionete(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(target.dataset.marioneteId ?? "") : null;
    if (!marionete) return;
    const resultado = await actor.conectarMarionete(marionete);
    if (resultado) this.render({ parts: ["kugutsu", "recursos"] });
  }

  /** v1.7.0 — Desconectar os fios de chakra (ação livre — H2 p. 85). */
  static async #onDesconectarMarionete(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(target.dataset.marioneteId ?? "") : null;
    if (!marionete) return;
    await actor.desconectarMarionete(marionete);
    this.render({ parts: ["kugutsu"] });
  }

  /** v1.7.0 — Atacar com um dispositivo da marionete (CD do marionetista — H2 p. 86, 89). */
  static async #onAtacarMarionete(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(target.dataset.marioneteId ?? "") : null;
    if (!marionete) return;
    const resultado = await actor.rollAtaqueMarionete({ marionete, dispositivoId: target.dataset.dispositivoId ?? "" });
    if (resultado) this.render({ parts: ["kugutsu", "recursos"] });
  }

  /** v1.7.0 — Reparar a marionete (restaura a absorção — H2 p. 89). */
  static async #onRepararMarionete(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(target.dataset.marioneteId ?? "") : null;
    if (!marionete) return;
    await actor.repararMarionete(marionete);
    this.render({ parts: ["kugutsu"] });
  }

  /** v1.7.0 — Criar o conjunto Akahigi (H2 p. 97–98): 100 marionetes, 40 de chakra, 1× por cena. */
  static async #onCriarConjuntoAkahigi(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const resultado = await actor.criarConjuntoAkahigi();
    if (resultado) this.render({ parts: ["kugutsu", "recursos"] });
  }

  /** v1.7.0 — Ejetar o Receptáculo para outra marionete (Hitokugutsu Completa — H2 p. 99–100). */
  static async #onEjetarReceptaculo(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(target.dataset.marioneteId ?? "") : null;
    if (!marionete) return;
    const resultado = await actor.ejetarReceptaculo(marionete);
    if (resultado) this.render({ parts: ["kugutsu", "recursos"] });
  }

  /* --- v2.0.0 — Poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108) --- */

  /** Nekozume (Garras de Gato) — Aoi Katon Nv 4 (GAS p. 100). */
  static async #onNekozume() {
    if (!this.actor) return;
    await this.actor.rollNekozume();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Sangoshō (Soco do Coral) — Sanbi Suiton Nv 4 (GAS p. 101). */
  static async #onSangoshou() {
    if (!this.actor) return;
    await this.actor.rollSangoshou();
    this.render({ parts: ["bijuu", "jinchuuriki"] });
  }

  /** Espelho d'Água — Sanbi Suiton Nv 5 (GAS p. 101–102). */
  static async #onEspelhoAgua(event, target) {
    if (!this.actor) return;
    const secao = target.closest(".hud-bijuu");
    const custoAnulada = Number(secao?.querySelector("[data-custo-anulada]")?.value ?? 0);
    await this.actor.rollEspelhoAgua({ custoAnulada });
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Manto de Lava — Yonbi Youton Nv 5 (GAS p. 102–103). */
  static async #onMantoLava() {
    if (!this.actor) return;
    await this.actor.rollMantoLava();
    this.render({ parts: ["bijuu", "jinchuuriki"] });
  }

  /** Vulcão — Yonbi Youton Nv 10 (GAS p. 103). */
  static async #onVulcao() {
    if (!this.actor) return;
    await this.actor.rollVulcao();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Ebulição — Gobi Futton Nv 2 (GAS p. 104). */
  static async #onEbulicao(event, target) {
    if (!this.actor) return;
    const secao = target.closest(".hud-bijuu");
    const nivelUsado = Number(secao?.querySelector("[data-nivel-ebulicao]")?.value ?? 0) || null;
    await this.actor.rollEbulicao({ nivelUsado });
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Aceleração-Vapor — Gobi Futton Nv 5 (GAS p. 104–105). */
  static async #onAceleracaoVapor() {
    if (!this.actor) return;
    await this.actor.rollAceleracaoVapor();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Força-Vapor — Gobi Futton Nv 5 (GAS p. 105). */
  static async #onForcaVapor() {
    if (!this.actor) return;
    await this.actor.rollForcaVapor();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Bolha de Tinta — Rokubi Suiton Nv 2 (GAS p. 106). */
  static async #onBolhaTinta() {
    if (!this.actor) return;
    await this.actor.rollBolhaTinta();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Sopro Ácido — Rokubi Suiton Nv 4 (GAS p. 106). */
  static async #onSoproAcido() {
    if (!this.actor) return;
    await this.actor.rollSoproAcido();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Bolha Sufocante — Rokubi Suiton Nv 5 (GAS p. 107). */
  static async #onBolhaSufocante() {
    if (!this.actor) return;
    await this.actor.rollBolhaSufocante();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /** Bolha Flutuante — Rokubi Suiton Nv 7 (GAS p. 107). */
  static async #onBolhaFlutuante() {
    if (!this.actor) return;
    await this.actor.rollBolhaFlutuante();
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
  }

  /* --- v2.1.0 — Completar o Jinchuuriki: técnicas gerais e efeitos exclusivos (H1 p. 22–52) --- */

  /** Onda de Chakra — Jinchuuriki Nv 3 (H1 p. 26–27). */
  static async #onOndaChakra() {
    if (!this.actor) return;
    await this.actor.rollOndaChakra();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Braço de Chakra — Jinchuuriki Nv 4 (H1 p. 27). */
  static async #onBracoChakra(event, target) {
    if (!this.actor) return;
    const secao = target.closest(".hud-jinchuuriki");
    const bracos = Number(secao?.querySelector("[data-bracos]")?.value ?? 1) || 1;
    const tamanho = !!secao?.querySelector("[data-tamanho]")?.checked;
    await this.actor.rollBracoChakra({ bracos, tamanho });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Disparo de Chakra — Jinchuuriki Nv 5 (H1 p. 27–28). */
  static async #onDisparoChakra(event, target) {
    if (!this.actor) return;
    const secao = target.closest(".hud-jinchuuriki");
    const rajada = !!secao?.querySelector("[data-rajada]")?.checked;
    await this.actor.rollDisparoChakra({ rajada });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Bijuudama — Jinchuuriki Nv 7 (H1 p. 28–29). */
  static async #onBijuudama(event, target) {
    if (!this.actor) return;
    const secao = target.closest(".hud-jinchuuriki");
    const cilindro = !!secao?.querySelector("[data-cilindro]")?.checked;
    await this.actor.rollBijuudama({ cilindro });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Potência da Besta — Jinchuuriki Nv 2 (H1 p. 26). */
  static async #onPotenciaBesta() {
    if (!this.actor) return;
    await this.actor.rollPotenciaBesta();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Transformação Parcial — Jinchuuriki (H1 p. 22). */
  static async #onTransformacaoParcial() {
    if (!this.actor) return;
    await this.actor.rollTransformacaoParcial();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Teste de Domínio — Jinchuuriki (H1 p. 23): 2d8 sem precisão, Dif 9. */
  static async #onTesteDominio() {
    if (!this.actor) return;
    await this.actor.rollTesteDominio();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Pó de Prata — Nanabi Nv 2 (H1 p. 46–47). */
  static async #onPoDePrata() {
    if (!this.actor) return;
    await this.actor.rollPoDePrata();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Rede de Fios — Nanabi Nv 6 (H1 p. 47). */
  static async #onRedeDeFios() {
    if (!this.actor) return;
    await this.actor.rollRedeDeFios();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Casulo de Fios — Nanabi Nv 9 (H1 p. 47–48). */
  static async #onCasuloFios() {
    if (!this.actor) return;
    await this.actor.rollCasuloFios();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Corrosão da Lesma — Rokubi Nv 8 (H1 p. 45). */
  static async #onCorrosaoLesma() {
    if (!this.actor) return;
    await this.actor.rollCorrosaoLesma();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Tsunoori (Investida do Chifre) — Gobi Nv 8 (H1 p. 41–42). */
  static async #onTsunoori() {
    if (!this.actor) return;
    await this.actor.rollTsunoori();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Tornado do Polvo — Hachibi Nv 10 (H1 p. 49–50). */
  static async #onTornadoPolvo() {
    if (!this.actor) return;
    await this.actor.rollTornadoPolvo();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Selamento do Polvo — Hachibi Nv 10 (H1 p. 50). */
  static async #onSelamentoPolvo() {
    if (!this.actor) return;
    await this.actor.rollSelamentoPolvo();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Cauda Morta — Hachibi Nv 9 (H1 p. 49). */
  static async #onCaudaMorta() {
    if (!this.actor) return;
    await this.actor.rollCaudaMorta();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Modo Kurama — Kyuubi Nv 10 (H1 p. 51–52). */
  static async #onModoKurama() {
    if (!this.actor) return;
    await this.actor.rollModoKurama();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Cura da Raposa — Kyuubi Nv 2 (H1 p. 50–51). */
  static async #onCuraRaposa() {
    if (!this.actor) return;
    await this.actor.rollCuraRaposa();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Areia Especial — Ichibi Nv 2 (H1 p. 31–32). */
  static async #onAreiaEspecial() {
    if (!this.actor) return;
    await this.actor.rollAreiaEspecial();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Defesa Rápida — Areia Especial Nv 2 (H1 p. 31–32). */
  static async #onDefesaRapida() {
    if (!this.actor) return;
    await this.actor.rollDefesaRapida();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Armadura de Areia — Ichibi Nv 3 (H1 p. 32). */
  static async #onArmaduraAreia() {
    if (!this.actor) return;
    await this.actor.rollArmaduraAreia();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Terceiro Olho — Ichibi Nv 3 (H1 p. 32). */
  static async #onTerceiroOlho() {
    if (!this.actor) return;
    await this.actor.rollTerceiroOlho();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Prisão de Areia — Ichibi Nv 5 (H1 p. 32–33). */
  static async #onPrisaoAreia() {
    if (!this.actor) return;
    await this.actor.rollPrisaoAreia();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Areia Suspensa — Ichibi Nv 5 (H1 p. 33). */
  static async #onAreiaSuspensa() {
    if (!this.actor) return;
    await this.actor.rollAreiaSuspensa();
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Pirâmide — Ichibi Nv 9 (H1 p. 33). */
  static async #onPiramide() {
    if (!this.actor) return;
    await this.actor.rollPiramide();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Kagenade — Sanbi Nv 5 (H1 p. 38). */
  static async #onKagenade() {
    if (!this.actor) return;
    await this.actor.rollKagenade();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Tinta do Polvo — Hachibi Nv 2 (H1 p. 48–49). */
  static async #onTintaPolvo() {
    if (!this.actor) return;
    await this.actor.rollTintaPolvo();
    this.render({ parts: ["jinchuuriki"] });
  }

  static async #onFechar() {
    await this.close();
  }
}
