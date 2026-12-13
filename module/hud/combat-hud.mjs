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
 * - v2.18.0 — HUD reorganizado por ataque e por ação:
 *   . "ataques": Corpo a Corpo e A Distância, só com o nome da arma
 *     equipada (v2.15.0); desarmado mostra o ataque desarmado.
 *   . "manobras": as 36 manobras agrupadas por tipo de ação
 *     (Padrão/Movimento/Parcial/Completa/Livre/Reação/Postura),
 *     classificadas automaticamente a partir de acaoBase (config.mjs);
 *     as muito específicas saem do HUD (MANOBRAS_FORA_DO_HUD).
 *   . "modos": Sharingan, Byakugan, Hachimon, Modo Eremita, Juuinka
 *     e Shikigami no Mai (LB/H1) — ativar/desativar com custo,
 *     duração e benefícios do livro; Jinchuuriki fica na parte dele.
 *   . "nevoa": só para o mestre — marcar regiões da cena como
 *     Névoa Nv 2 (parcial) ou Nv 5 (total); o HUD aplica a
 *     camuflagem automaticamente no ataque (LB p. 273).
 *   . Investida vira MODO de ação completa (LB p. 263–264): armar
 *     rola a Corrida (Atletismo, LB p. 38) e marca Padrão+Movimento;
 *     o próximo Golpear/Atropelar/Derrubar/Empurrar consome o modo
 *     com +1 no acerto e −1 na defesa até o início do próximo turno.
 *     Enquanto armado, as ações incompatíveis ficam desabilitadas
 *     (vetoInvestida, config.mjs) — o motivo aparece no botão.
 *   . Flanqueado: detecção automática pela posição dos tokens
 *     (LB p. 263; GAS p. 98) — a caixa manual continua como
 *     override; o alvo com Byakugan/Sharingan Sandan não flanqueia.
 * ---------------------------------------------------------------------------
 */

import { CONDICOES, ACOES_TURNO, MANOBRAS_DETALHES, PERICIAS, ATRIBUTOS, ESPECIES_KUCHIYOSE, ELEMENTOS, ELEMENTOS_BASICOS, ncMaximoKuchiyose, custoChakraKuchiyose, usosPorCenaKuchiyose, acaoAvaliar, acaoAuxiliarAliado, dispositivoKugutsuPorId, efeitosDoItemHijutsu, efeitosDeCla, efeitoClaHijutsuVisivel, posseClaHijutsu, efeitoComumPorId, BONUS_SENJUTSU, GRUPOS_ACAO, categoriasAcaoManobra, manobraNoHud, flanqueadores, camuflagemDoAlvo, MODOS, lerModos, condicaoEhDirecionada, EXCECOES_INVESTIDA, vetoInvestida, baikaTamanhosDisponiveis, tamanhoPorId, tamanhoIdPorNome, indiceTamanho } from "../config.mjs";

// v2.26.2 — sincronizarSelecao precisa de ShinobiActor (o documento
// de todos os 4 tipos de ator do sistema). Sem ciclo: documents.mjs
// não importa o HUD.
import { ShinobiActor } from "../documents.mjs";
import { garantirJanelaNaTela, updatePositionNaTela, renderizarJanelaNaTela, clampPosicaoJanela } from "../janela.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatHud extends HandlebarsApplicationMixin(ApplicationV2) {
  /** v2.40.2 — Nome da ferramenta do HUD nos controles de cena
   * (barra da esquerda, pedido do usuário no estilo Argon): o
   * liga/desliga manual do HUD mora lá, não mais num botão da ficha. */
  static NOME_FERRAMENTA_CENA = "shinobiHudCombate";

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
      // v2.23.0 — Iniciativa (LB p. 253): o botão vivia na aba Combate da ficha (removida); rolar fica no HUD, junto da exibição do bônus.
      rollIniciativa: CombatHud.#onRollIniciativa,
      // v2.43.0 — Aptidões de Combate base: usos declarados.
      usarAptidaoCombate: CombatHud.#onUsarAptidaoCombate,
      mirarApurada: CombatHud.#onMirarApurada,
      refazerIniciativa: CombatHud.#onRefazerIniciativa,
      cambalhota: CombatHud.#onCambalhota,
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
      // v2.18.0 — Investida como MODO de ação completa (LB p. 263–264):
      // armar/desarmar, em vez do botão direto da v2.6.0.
      modoInvestida: CombatHud.#onModoInvestida,
      cancelarInvestida: CombatHud.#onCancelarInvestida,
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
      // v2.18.0 — Modos (Sharingan, Byakugan, Hachimon, Modo Eremita,
      // Juuinka, Shikigami no Mai) e névoa (regiões, só o mestre).
      modo: CombatHud.#onModo,
      // v2.24.0 — Ataque Pesado do Hachimon Tonkou (LB p. 204–205).
      ataquePesado: CombatHud.#onAtaquePesado,
      localizar: CombatHud.#onLocalizar,
      nevoaRegiao: CombatHud.#onNevoaRegiao,
      // v2.20.0 — Recursos extras gerenciáveis (botões −/+) e custos
      // alternativos em PK (Kami Ninpou, H1 p. 59–61).
      ajustarRecurso: CombatHud.#onAjustarRecurso,
      usarEfeitoPk: CombatHud.#onUsarEfeitoPk,
      recolherAsas: CombatHud.#onRecolherAsas,
      // v2.22.0 — Efeitos de tamanho com uso no HUD (Baika, Jiton II,
      // Jinton, Kibaku Nendo — LB p. 151–153; H2 p. 67–69, 73–74, 76–80).
      usarEfeitoTamanho: CombatHud.#onUsarEfeitoTamanho,
      usarEfeitoClaHijutsu: CombatHud.#onUsarEfeitoClaHijutsu,
      dividirCachorro: CombatHud.#onDividirCachorro,
      fechar: CombatHud.#onFechar
    }
  };

  // v2.28.0 — ordem das partes (só apresentação): o que se consulta
  // e usa em todo turno primeiro (recursos, turno, ações, ataques,
  // condições); poderes e modos depois; manobras (a parte mais longa)
  // depois dos usos diretos; o resto condicional no fim; névoa por
  // último (só o mestre). Os renders parciais usam nomes, não posição.
  static PARTS = {
    recursos: { template: "systems/shinobi-no-sho/templates/hud/recursos.hbs" },
    turno: { template: "systems/shinobi-no-sho/templates/hud/turno.hbs" },
    acoes: { template: "systems/shinobi-no-sho/templates/hud/acoes.hbs" },
    ataques: { template: "systems/shinobi-no-sho/templates/hud/ataques.hbs" },
    condicoes: { template: "systems/shinobi-no-sho/templates/hud/condicoes.hbs" },
    poderes: { template: "systems/shinobi-no-sho/templates/hud/poderes.hbs" },
    modos: { template: "systems/shinobi-no-sho/templates/hud/modos.hbs" },
    manobras: { template: "systems/shinobi-no-sho/templates/hud/manobras.hbs" },
    aptidoes: { template: "systems/shinobi-no-sho/templates/hud/aptidoes.hbs" },
    armasFogo: { template: "systems/shinobi-no-sho/templates/hud/armas-fogo.hbs" },
    ferramentas: { template: "systems/shinobi-no-sho/templates/hud/ferramentas.hbs" },
    kuchiyose: { template: "systems/shinobi-no-sho/templates/hud/kuchiyose.hbs" },
    kugutsu: { template: "systems/shinobi-no-sho/templates/hud/kugutsu.hbs" },
    bijuu: { template: "systems/shinobi-no-sho/templates/hud/bijuu.hbs" },
    jinchuuriki: { template: "systems/shinobi-no-sho/templates/hud/jinchuuriki.hbs" },
    samurai: { template: "systems/shinobi-no-sho/templates/hud/samurai.hbs" },
    nevoa: { template: "systems/shinobi-no-sho/templates/hud/nevoa.hbs" }
  };

  /** Instância única aberta (ou null). */
  static instance = null;

  /**
   * v2.41.0 (bloco 4) — Grupos de Manobras recolhidos, por ator,
   * nesta sessão (só apresentação; nada gravado no documento).
   * Manobras é a parte mais longa do HUD (6 grupos); recolher um
   * grupo esconde os irmãos do h3 até o próximo h3 — os controles
   * continuam no DOM (handlers que leem inputs não mudam) e o
   * estado é reaplicado a cada render, inclusive parcial.
   */
  static _gruposManobrasRecolhidos = new Map();

  _ligarColapsoManobras() {
    const secao = this.element?.querySelector(".hud-manobras");
    if (!secao) return;
    const chave = this.actor?.id ?? this.actor?.name ?? "?";
    if (!CombatHud._gruposManobrasRecolhidos.has(chave)) {
      CombatHud._gruposManobrasRecolhidos.set(chave, new Set());
    }
    const recolhidos = CombatHud._gruposManobrasRecolhidos.get(chave);
    const aplicar = (titulo, recolhido) => {
      for (let irmao = titulo.nextElementSibling; irmao && irmao.tagName !== "H3"; irmao = irmao.nextElementSibling) {
        irmao.hidden = recolhido;
      }
      const botao = titulo.querySelector(".hud-grupo-alternar");
      if (botao) {
        botao.textContent = recolhido ? "▸" : "▾";
        botao.setAttribute("aria-expanded", recolhido ? "false" : "true");
        const rotulo = game.i18n?.localize?.(recolhido ? "SHINOBI.ExpandirSecao" : "SHINOBI.RecolherSecao") ?? "";
        botao.setAttribute("aria-label", titulo.dataset.grupo ? `${rotulo}: ${titulo.dataset.grupo}` : rotulo);
      }
    };
    for (const titulo of secao.querySelectorAll(":scope > h3")) {
      const grupo = (titulo.textContent ?? "").trim();
      if (!grupo) continue;
      titulo.dataset.grupo = grupo;
      titulo.classList.add("hud-grupo-titulo");
      if (!titulo.querySelector(".hud-grupo-alternar")) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "hud-grupo-alternar";
        botao.addEventListener("click", (event) => {
          event.preventDefault();
          if (recolhidos.has(grupo)) recolhidos.delete(grupo);
          else recolhidos.add(grupo);
          aplicar(titulo, recolhidos.has(grupo));
        });
        titulo.appendChild(botao);
      }
      aplicar(titulo, recolhidos.has(grupo));
    }
  }

  /**
   * v2.26.2 — Id do ator cujo HUD foi dispensado manualmente (fechado
   * com o token selecionado): não reabre enquanto o token continuar
   * selecionado; só reabre na próxima mudança de seleção. A abertura
   * manual (botão "HUD de Combate") sempre vale e limpa o estado.
   */
  static dispensadoPara = null;

  /** Actor exibido no HUD (o do token controlado, em geral). */
  actor = null;

  /** Estado da RODADA (volta a cada rodada — LB p. 254–255). */
  acoesGastas = { padrao: false, movimento: false, parcial: false, completa: false };
  _ultimaRodada = null;

  /** Estado da CENA (só volta numa cena nova). Kawarimi: 1×/cena (LB p. 123). */
  kawarimiUsado = false;

  /**
   * v2.24.0 — Hachimon Tonkou (LB p. 202–207): usos nesta cena (na
   * 3ª vez consecutiva na mesma cena, o usuário fica exausto por um
   * dia) e o turno em que os portões foram fechados (é preciso esperar
   * pelo menos um turno antes de abri-los novamente). {round, turn}
   * do combate no fechamento, ou null. Voltam em resetarCena.
   */
  hachimonUsosNaCena = 0;
  hachimonFechadoEm = null;

  /** Recargas Rápidas de Pólvora nesta rodada: até 2×/rodada (GAS p. 57). */
  recargasRapidas = 0;

  /** Utilitarista Rápido usado nesta rodada: Dragão de Fogo bloqueado (LB p. 102). */
  utilitaristaUsado = false;

  /** Avaliação ativa (GAS p. 86): { atributo, imediato } ou null. Volta a cada rodada. */
  avaliacaoAtiva = null;

  /** v2.6.0 — Manobras com limite por rodada (LB p. 261–268): Ataque
   * Oportuno 1/rodada, Fintar 1/rodada, Passo Seguro 1/rodada. Voltam
   * em sincronizarRodada (e em resetarCena). */
  ataqueOportunoUsado = false;
  fintarUsada = false;
  passoSeguroUsado = false;

  /** v2.18.0 — Modo Investida (LB p. 263–264): { distancia, resultadoCorrida } quando armado; null quando desarmado. */
  modoInvestida = null;
  /** v2.18.0 — Penalidade de defesa da Investida (−1 até o início do próximo turno, LB p. 263–264). */
  penalidadeInvestida = false;
  /** v2.20.0 — "Queimar calorias" (Corpulência, LB p. 150–151): pagar o custo de chakra da técnica em Vitalidade (2 Vit = 1 chakra). Escolha da sessão; o débito vive em ShinobiItem.usar(). */
  queimarCalorias = false;
  /** v2.18.0 — Alvos localizados em névoa total (Set de ids de token — LB p. 41, 273). Volta a cada rodada. */
  alvosLocalizados = new Set();
  /** v2.18.0 — Concentração do Modo Eremita em andamento (LB p. 239; GAS p. 16–20): true entre a ação padrão de concentrar e o início do próximo turno. */
  concentracaoEremita = false;

  /** Escolha transitória da parte Kuchiyose (espécie/quantidade a invocar) — não é dado da ficha, só da sessão. */
  kuchiyoseEspecie = "";
  kuchiyoseQuantidade = 1;

  static async show(actor, { token } = {}) {
    // Abertura manual sempre vale (limpa o "dispensado").
    CombatHud.dispensadoPara = null;
    const posicao = CombatHud._posicaoPertoDoToken(token);
    // v2.40.2 — Instância existente mas NÃO renderizada é
    // descartada e uma nova é criada. No reteste ao vivo da
    // v2.40.1 o botão da ficha foi clicado 3 vezes sem HUD e sem
    // aviso: uma instância presa em estado fechado/minimizado (ou
    // fora da tela, pela posição perto do token) engolia a
    // abertura em silêncio. Estado de cena/rodada de uma instância
    // não renderizada não vale mais que um HUD que abre.
    if (CombatHud.instance && !CombatHud.instance.rendered) {
      CombatHud.instance = null;
    }
    if (CombatHud.instance) {
      CombatHud.instance.setActor(actor, token);
      // Minimizado não volta só com bringToFront: restaura antes
      // de posicionar (clamp pula janela minimizada).
      try { await CombatHud.instance.maximize?.(); } catch { /* já maximizado */ }
      if (posicao) CombatHud.instance.setPosition(posicao);
      CombatHud.instance.bringToFront();
      CombatHud._garantirNaTela(CombatHud.instance);
      CombatHud._sincronizarControleCena(true);
      return CombatHud.instance;
    }
    const hud = new CombatHud();
    hud.setActor(actor, token);
    CombatHud.instance = hud;
    try {
      // v2.40.3 — Renderizar ANTES de posicionar: setPosition numa
      // janela ainda sem elemento faz o núcleo ler `style` de
      // undefined ("Cannot read properties of undefined (reading
      // 'style')", reteste ao vivo da v2.40.2 — o HUD não abria nem
      // pela seleção do token nem pelo botão lateral). A posição
      // perto do token entra depois que o elemento existe.
      await hud.render({ force: true });
      if (posicao) hud.setPosition(posicao);
    } catch (err) {
      // Não deixa instância quebrada registrada: o próximo clique
      // tenta de novo do zero (e quem chamou recebe o erro).
      if (CombatHud.instance === hud) CombatHud.instance = null;
      throw err;
    }
    // v2.13.1 — sempre para frente: no teste ao vivo o HUD abriu
    // atrás de outra janela e os botões ficaram "cobertos" (o clique
    // caía na janela de cima). Sem altura definida o HUD também
    // crescia além da viewport; agora tem altura 600 (ver
    // DEFAULT_OPTIONS) e o conteúdo rola dentro dele.
    hud.bringToFront();
    CombatHud._garantirNaTela(hud);
    CombatHud._sincronizarControleCena(true);
    return hud;
  }

  /**
   * v2.40.2 — Registra o liga/desliga do HUD na barra de controles
   * da esquerda (hook oficial getSceneControlButtons do Foundry
   * v14: controls é um Record por nome e cada controle tem tools
   * também em Record). A ferramenta entra no fim das ferramentas de
   * Token como toggle: o estado ativo reflete o HUD aberto, inclusive
   * quando ele abre pela seleção do token (ver
   * _sincronizarControleCena). O título é chave de localização (o
   * núcleo localiza title de controle/ferramenta automaticamente).
   */
  static registrarControleCena(controls) {
    const tokens = controls?.tokens;
    if (!tokens) return null;
    tokens.tools ??= {};
    const ferramenta = {
      name: CombatHud.NOME_FERRAMENTA_CENA,
      title: "SHINOBI.Hud.ControleCena",
      icon: "fa-solid fa-user-ninja",
      order: Object.keys(tokens.tools).length,
      toggle: true,
      active: !!CombatHud.instance?.rendered,
      onChange: (_event, ativo) => { void CombatHud.alternarPeloControleCena(ativo); }
    };
    tokens.tools[CombatHud.NOME_FERRAMENTA_CENA] = ferramenta;
    return ferramenta;
  }

  /**
   * v2.40.2 — Clique no botão lateral: alterna o HUD do token
   * selecionado. Fechar dispensa o HUD para aquele ator até a
   * próxima mudança de seleção (close()); abrir reaproveita o
   * show() robusto. Sem token selecionado, avisa e desliga o
   * toggle — nunca clique sem resposta. Falha ao abrir também
   * vira aviso visível e o toggle volta a desligado.
   */
  static async alternarPeloControleCena(ativo) {
    const querAbrir = typeof ativo === "boolean" ? ativo : !CombatHud.instance?.rendered;
    if (!querAbrir) {
      if (CombatHud.instance) await CombatHud.instance.close();
      else CombatHud._sincronizarControleCena(false);
      return false;
    }
    const token = (globalThis.canvas?.tokens?.controlled ?? [])
      .find((t) => t?.actor instanceof ShinobiActor) ?? null;
    if (!token) {
      ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.ControleCenaSemToken")
        ?? "Selecione um token para abrir o HUD de Combate.");
      CombatHud._sincronizarControleCena(false);
      return false;
    }
    try {
      await CombatHud.show(token.actor, { token });
      return true;
    } catch (err) {
      console.error("Shinobi no Sho | Falha ao abrir o HUD de Combate", err);
      ui.notifications?.error(`${game.i18n?.localize?.("SHINOBI.Hud.ControleCenaFalha")
        ?? "Falha ao abrir o HUD de Combate"}: ${err?.message ?? err}`);
      CombatHud._sincronizarControleCena(false);
      return false;
    }
  }

  /**
   * v2.40.2 — Reflete o estado do HUD no toggle da barra lateral
   * (abriu pela seleção, fechou no X, desselecionou etc.): grava
   * active na ferramenta registrada e re-renderiza os controles.
   * Sem controles montados (testes, canvas desligado), não faz nada.
   */
  static _sincronizarControleCena(ativo = !!CombatHud.instance?.rendered) {
    try {
      const ferramenta = globalThis.ui?.controls?.controls?.tokens?.tools?.[CombatHud.NOME_FERRAMENTA_CENA];
      if (!ferramenta) return;
      ferramenta.active = !!ativo;
      const render = globalThis.ui.controls.render?.(true);
      render?.catch?.(() => { /* controles são cosméticos aqui */ });
    } catch { /* idem: nunca quebra abrir/fechar o HUD */ }
  }

  /**
   * v2.40.2 — Garante o HUD dentro do viewport: se a posição
   * (perto do token ou restaurada) deixar a janela fora da tela,
   * traz de volta para uma margem visível. Só corrige o que está
   * fora; posição válida escolhida pelo usuário não é mexida.
   */
  static _garantirNaTela(hud) {
    // v2.43.2 — área útil compartilhada (viewport sem a barra
    // lateral direita), mesma regra das fichas (janela.mjs).
    garantirJanelaNaTela(hud);
  }

  /**
   * v2.26.2 — Posição do HUD perto do token selecionado (como o Token
   * HUD do D&D): à direita do token, dentro da viewport (HUD 380×600).
   * Sem token ou sem canvas, null (posição padrão, 100,100).
   */
  static _posicaoPertoDoToken(token) {
    try {
      const centro = token?.center;
      const aplicar = globalThis.canvas?.stage?.worldTransform?.apply;
      if (!centro || typeof aplicar !== "function") return null;
      const tela = aplicar.call(globalThis.canvas.stage.worldTransform, { x: centro.x, y: centro.y });
      const pos = clampPosicaoJanela({ left: tela.x + 24, top: tela.y - 300, width: 380, height: 600 });
      return { left: pos.left, top: pos.top };
    } catch {
      return null;
    }
  }

  /**
   * v2.26.2 — Abre/fecha/troca o HUD com a seleção do token (hook
   * controlToken, em main.mjs): selecionar um token shinobi abre o
   * HUD para ele; selecionar outro troca o ator; desselecionar fecha.
   * Fechar manualmente com o token selecionado dispensa o HUD para
   * aquele ator até a próxima mudança de seleção (ver close()).
   */
  static async sincronizarSelecao(token, controlled) {
    const ator = token?.actor ?? null;
    if (controlled && ator instanceof ShinobiActor) {
      if (CombatHud.dispensadoPara === ator.id) return;
      if (CombatHud.instance?.actor?.id === ator.id) return;
      await CombatHud.show(ator, { token });
      return;
    }
    if (!controlled) {
      // v2.26.2 — a seleção mudou (o token foi desselecionado): o
      // "dispensado" daquele ator deixa de valer — na próxima seleção
      // o HUD reabre. Sem isso, um fechar manual bloqueava o HUD
      // para sempre naquele ator.
      if (ator?.id && CombatHud.dispensadoPara === ator.id) CombatHud.dispensadoPara = null;
      if (!CombatHud.instance) return;
      const atual = CombatHud.instance.actor;
      if (!atual || atual.id !== ator?.id) return;
      const outro = (globalThis.canvas?.tokens?.controlled ?? []).find((t) => t?.actor instanceof ShinobiActor && t.actor.id !== ator.id);
      if (outro) {
        await CombatHud.show(outro.actor, { token: outro });
        return;
      }
      await CombatHud.instance.close({ pelaSelecao: true });
    }
  }

  setActor(actor, token = null) {
    this.actor = actor ?? null;
    // v2.43.2 — token dono do HUD, para fechar quando ator/token é
    // apagado (HUD órfão do teste ao vivo 2026-12-13).
    if (token) this._tokenId = token.id ?? token.document?.id ?? null;
    else if (actor?.token?.id) this._tokenId = actor.token.id;
    if (this.rendered) this.render({ parts: ["recursos", "poderes", "aptidoes", "modos", "armasFogo", "ferramentas", "manobras", "kuchiyose", "kugutsu", "bijuu", "jinchuuriki", "samurai", "nevoa", "condicoes", "turno", "acoes", "ataques"] });
  }

  /** v2.44.2 — Clamp no _updatePosition oficial + abertura
   * force/focus com frente depois do await (ver janela.mjs). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  async render(options, _options) {
    return renderizarJanelaNaTela(this, super.render, options, _options);
  }

  /**
   * v2.43.2 — Fecha o HUD se o ator ou o token dele foi apagado
   * (teste ao vivo 2026-12-13: apagar o ator deixava o HUD órfão
   * aberto). Chamado pelos hooks deleteActor/deleteToken (main.mjs).
   * Não dispensa o HUD (pelaSelecao) — ator novo selecionado reabre.
   */
  static async fecharSeDocumentoApagado({ actorId = null, tokenId = null } = {}) {
    const hud = CombatHud.instance;
    if (actorId && CombatHud.dispensadoPara === actorId) CombatHud.dispensadoPara = null;
    if (!hud) return false;
    const bateAtor = !!actorId && (hud.actor?.id === actorId);
    const bateToken = !!tokenId && (hud._tokenId === tokenId || hud.actor?.token?.id === tokenId);
    if (!bateAtor && !bateToken) return false;
    await hud.close({ pelaSelecao: true });
    return true;
  }

  /**
   * v2.43.2 — Soltar item no HUD adiciona ao ator, como na ficha
   * (teste ao vivo 2026-12-13: arrastar para o HUD não fazia nada e
   * não avisava). Aceita o payload padrão do Foundry ({type:"Item",
   * uuid} do compêndio/mundo ou {type:"Item", data}); qualquer outra
   * coisa avisa em vez de silêncio.
   */
  async _receberDrop(event) {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    const actor = this.actor;
    if (!actor) return false;
    let dados = null;
    try {
      dados = JSON.parse(event?.dataTransfer?.getData("text/plain") || "null");
    } catch { dados = null; }
    if (!dados || dados.type !== "Item") {
      ui.notifications?.warn("Solte um item (do compêndio ou do mundo) sobre o HUD para adicioná-lo ao personagem.");
      return false;
    }
    try {
      let item = null;
      if (dados.uuid && typeof globalThis.fromUuid === "function") item = await globalThis.fromUuid(dados.uuid);
      const origem = item?.toObject?.() ?? dados.data ?? null;
      if (!origem?.name || !origem?.type) {
        ui.notifications?.warn("Não consegui ler o item solto no HUD — arraste de novo do compêndio ou solte na ficha.");
        return false;
      }
      if (item?.parent?.id === actor.id) {
        ui.notifications?.info(`${origem.name} já está neste personagem.`);
        return false;
      }
      const copia = { ...origem };
      delete copia._id;
      delete copia.folder;
      const criados = await actor.createEmbeddedDocuments("Item", [copia]);
      ui.notifications?.info(`${origem.name} adicionado a ${actor.name}.`);
      this.render({ parts: ["recursos", "poderes", "aptidoes", "ataques", "acoes", "armasFogo", "ferramentas", "condicoes"] });
      return criados?.[0] ?? true;
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao soltar item no HUD", erro);
      ui.notifications?.warn(`Não consegui adicionar o item pelo HUD: ${erro?.message ?? erro}`);
      return false;
    }
  }

  /**
   * v2.20.0 — Controles que mudam sem clique em botão: o seletor da
   * forma desarmada (ataques.hbs) e a caixa "queimar calorias"
   * (poderes.hbs). O change re-renderiza só a parte afetada; se a
   * troca da forma desarmada falhar (ex.: sem chakra para as garras),
   * o seletor volta ao valor atual na re-renderização.
   */
  _onRender(context, options) {
    super._onRender?.(context, options);
    const el = this.element;
    if (!el) return;
    // v2.43.2 — HUD dentro da área útil + soltar item adiciona ao
    // ator (delegação na raiz, uma vez por elemento).
    if (!el.dataset.snsDropLigado) {
      el.dataset.snsDropLigado = "1";
      el.addEventListener("dragover", (ev) => {
        ev.preventDefault();
        if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
      });
      el.addEventListener("drop", (ev) => { void this._receberDrop(ev); });
    }
    el.querySelector("[data-ataque-desarmado]")?.addEventListener("change", async (ev) => {
      const ok = await this.actor?.selecionarAtaqueDesarmado(ev.target.value);
      this.render({ parts: ok ? ["ataques", "recursos"] : ["ataques"] });
    });
    el.querySelector("[data-queimar-calorias]")?.addEventListener("change", (ev) => {
      this.queimarCalorias = !!ev.target.checked;
      this.render({ parts: ["poderes"] });
    });
    // v2.41.0 (bloco 4) — colapso dos grupos de Manobras (só DOM).
    this._ligarColapsoManobras();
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
      // v2.18.0 — o modo Investida só vale no turno em que foi armado:
      // numa rodada nova, desarma (a ação completa já foi gasta). Os
      // alvos localizados em névoa também voltam (o alvo pode ter se
      // movido — LB p. 41 não dá duração ao conhecimento da posição).
      this.modoInvestida = null;
      this.alvosLocalizados = new Set();
    }
  }

  /**
   * v2.18.0 — Início do turno do ator exibido (chamado por main.mjs,
   * hook updateCombat): a penalidade de defesa da Investida termina
   * (LB p. 263–264, "até o início de seu próximo turno"); a
   * concentração do Modo Eremita se completa (LB p. 239; GAS p. 16–20);
   * o portão Hachimon aberto perde 1 turno de duração e cobra o dano
   * de Vitalidade do turno (LB p. 202–207 — o dano imediato já foi
   * cobrado na ativação; este é o dano "no início de cada turno
   * seguinte"). Só age quando o combatente atual é o ator do HUD.
   */
  async sincronizarTurno(combat) {
    const actor = this.actor;
    if (!actor || !combat) return;
    const combatente = combat.combatant;
    if (combatente?.actor?.id !== actor.id) return;
    // v2.24.0 — o Ataque Pesado (LB p. 204–205) vale só para os
    // ataques daquele turno: limpo no início do próximo turno do ator.
    if (lerModos(actor).ataquePesado) {
      const modos = { ...lerModos(actor) };
      delete modos.ataquePesado;
      await actor._gravarModos(modos);
    }
    if (this.penalidadeInvestida) {
      this.penalidadeInvestida = false;
      this.render({ parts: ["acoes", "ataques"] });
    }
    // v2.21.0 — o +3 de Esquiva do Combate Defensivo expira no
    // início do próximo turno do ator (LB p. 58–60). A validade
    // também é checada em _esquivaCombateDefensivoAtiva (caso o
    // HUD esteja fechado), mas aqui a flag é limpa de fato.
    if (lerModos(actor).esquivaCombateDefensivo) {
      const modos = { ...lerModos(actor) };
      delete modos.esquivaCombateDefensivo;
      await actor._gravarModos(modos);
      this.render({ parts: ["acoes", "ataques"] });
    }
    if (this.concentracaoEremita) {
      this.concentracaoEremita = false;
      const res = await actor.ativarModo("modoEremita");
      if (!res.ok) ui.notifications.warn(`Modo Eremita: ${res.motivo}`);
      this.render({ parts: ["modos", "recursos"] });
    }
    const h = lerModos(actor).hachimon;
    if (h && typeof actor.bonusHachimon === "function") {
      const portao = actor.bonusHachimon();
      const restantes = (h.turnosRestantes ?? portao.duracao) - 1;
      if (restantes <= 0) {
        // v2.24.0 — fecharPortaoHachimon marca a fadiga (LB p. 203–
        // 207): Fatigado por max(1, 4 − (nivelPoder − nivel)) turnos;
        // 8º portão: Exausto + Paralisado 3 turnos, depois a morte.
        const turnosFadiga = Math.max(1, 4 - ((h.nivelPoder ?? 0) - (h.nivel ?? 0)));
        await actor.fecharPortaoHachimon();
        this.#registrarFechamentoHachimon();
        ui.notifications.info((h.nivel ?? 0) >= 8
          ? `Hachimon Tonkou: o ${portao.nome} se fechou ao fim da duração (LB p. 202–207). 8º portão: exausto e paralisado por 3 turnos — depois o personagem morre (LB p. 207).`
          : `Hachimon Tonkou: o ${portao.nome} se fechou ao fim da duração (LB p. 202–207). Fatigado por ${turnosFadiga} turno${turnosFadiga === 1 ? "" : "s"} (a contagem dos turnos é do jogador/mestre).`);
        this.render({ parts: ["modos", "recursos", "condicoes"] });
      } else {
        const modos = { ...lerModos(actor), hachimon: { ...h, turnosRestantes: restantes } };
        await actor._gravarModos(modos);
        await actor.gastarVitalidade(portao.danoPorTurno);
        ui.notifications.info(`Hachimon Tonkou (${portao.nome}): −${portao.danoPorTurno} de Vitalidade no início do turno (LB p. 203–204). ${restantes} turno${restantes === 1 ? "" : "s"} restantes.`);
        this.render({ parts: ["modos", "recursos"] });
      }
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
    // v2.24.0 — Hachimon Tonkou (LB p. 203): os usos na cena e o
    // registro do fechamento voltam numa cena nova; o Ataque Pesado
    // (LB p. 204–205) também é limpo.
    this.hachimonUsosNaCena = 0;
    this.hachimonFechadoEm = null;
    if (this.actor && typeof this.actor._gravarModos === "function" && lerModos(this.actor).ataquePesado) {
      const modos = { ...lerModos(this.actor) };
      delete modos.ataquePesado;
      this.actor._gravarModos(modos);
    }
    // v2.6.0 — Ataque Oportuno, Fintar e Passo Seguro: 1/rodada.
    this.ataqueOportunoUsado = false;
    this.fintarUsada = false;
    this.passoSeguroUsado = false;
    // v2.18.0 — o modo Investida, a penalidade e os alvos localizados
    // voltam; os modos de 1 cena (Sharingan, Byakugan, Hachimon,
    // Juuinka) se desfazem (a duração é "1 cena" ou "contínua" — a
    // cena nova é o fim da duração; o Modo Eremita e o Shikigami no
    // Mai duram por dia/permanente e ficam).
    this.modoInvestida = null;
    this.penalidadeInvestida = false;
    this.alvosLocalizados = new Set();
    this.concentracaoEremita = false;
    if (this.actor) {
      for (const id of ["sharingan", "byakugan", "hachimon", "juuinka"]) {
        if (typeof this.actor.modoAtivo === "function" && this.actor.modoAtivo(id)) {
          this.actor.desativarModo(id, { silencioso: true });
        }
      }
      // v2.21.0 — o +3 de Esquiva do Combate Defensivo não passa
      // para a cena seguinte (LB p. 58–60: até o início do próximo
      // turno); os modos de aptidão em si não são desativados aqui
      // — só o bônus de Esquiva já consumido.
      if (typeof this.actor._gravarModos === "function" && lerModos(this.actor).esquivaCombateDefensivo) {
        const modos = { ...lerModos(this.actor) };
        delete modos.esquivaCombateDefensivo;
        this.actor._gravarModos(modos);
      }
    }
    // v1.6.0 — Kuchiyose: os usos por cena voltam (1 comum; 2 como Hijutsu — LB p. 224; H1 p. 22).
    if (this.actor) this.actor._usosKuchiyoseCena = 0;
  }

  async close(options = {}) {
    if (CombatHud.instance === this) {
      CombatHud.instance = null;
      // v2.26.2 — fechar manualmente com o token selecionado dispensa
      // o HUD para esse ator até a próxima mudança de seleção.
      if (!options?.pelaSelecao && this.actor?.id) CombatHud.dispensadoPara = this.actor.id;
    }
    const fechado = await super.close(options);
    CombatHud._sincronizarControleCena(false);
    return fechado;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const sys = actor?.system ?? null;
    context.actor = actor;
    context.system = sys;
    // v2.43.2 — Estado do combate para a parte "turno" (teste ao
    // vivo 2026-12-13: context.combate nunca era preenchido e o HUD
    // dizia "Fora de combate" mesmo com iniciativa rolada). Reflete
    // o rastreador do Foundry: rodada/turno, combatente atual, se é
    // o turno deste ator e a iniciativa dele; fora de combate, a
    // última iniciativa rolada (flag gravada em rollIniciativa).
    {
      const combate = globalThis.game?.combat ?? null;
      const combatente = combate
        ? [...(combate.combatants ?? [])].find((c) =>
            (this._tokenId && c.tokenId === this._tokenId)
            || c.actorId === actor?.id || c.actor?.id === actor?.id) ?? null
        : null;
      context.combate = {
        ativo: !!combate?.active,
        round: combate?.round ?? 0,
        turn: (combate?.turn ?? 0) + 1,
        combatenteAtual: combate?.combatant?.name ?? combate?.combatant?.actor?.name ?? "",
        ehMeuTurno: !!combate?.active && !!combatente && combate.combatant?.id === combatente.id,
        noCombate: !!combatente,
        minhaIniciativa: combatente?.initiative ?? null,
        ultimaIniciativa: actor?.flags?.["shinobi-no-sho"]?.ultimaIniciativa ?? null
      };
    }
    // Poderes enriquecidos: custo efetivo (custo explícito, senão nível
    // usado — LB p. 84–86) e se há chakra para usar (o botão desabilita;
    // a validação de verdade vive em ShinobiItem.usar()).
    const chakraAtual = sys?.recursos?.chakra?.value ?? 0;
    const vitalidadeAtual = sys?.recursos?.vitalidade?.value ?? 0;
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): com o toggle
    // "queimar calorias", o custo de chakra é pago em Vitalidade
    // (2 Vit = 1 chakra) — o botão "Rolar" desabilita pela Vitalidade
    // nesse caso; a validação de verdade vive em ShinobiItem.usar().
    const temCorpulencia = typeof actor?.temCorpulencia === "function" ? actor.temCorpulencia() : false;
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
      // v2.20.0 — `custosPk`: sub-efeitos Kami Ninpou com custo em
      // Pontos Kami (H1 p. 59–61) — cada um vira um botão "Usar (N PK)".
      const nivelItem = i.system.nivel ?? 1;
      const efeitos = hijutsu
        ? efeitosDoItemHijutsu(i.name)
          .filter((e) => (e.acao ?? "") !== "Item" && efeitoClaHijutsuVisivel(e, posseClaHijutsu(actor)))
          .map((e) => ({
            id: e.id, nome: e.nome, nivel: e.nivel, acao: e.acao,
            custoChakra: e.custoChakra, fonte: e.fonte,
            // v2.26.0 — emblema do clã nas aptidões de clã (Uchiha/Uzumaki).
            img: e.img ?? null,
            acima: typeof e.nivel === "number" && e.nivel > nivelItem,
            custosPk: (e.custosPk ?? []).map((s) => ({ id: s.id, nome: s.nome, custoPk: s.custoPk, acao: s.acao })),
            // v2.22.0 — Efeitos de tamanho com uso no HUD (Baika,
            // Jiton II, Jinton, Kibaku Nendo).
            botaoTamanho: ["nikudanSensha", "bunbunBaika", "choudanBakugeki", "membrosDeFerro", "golemDePedra", "montaria"].includes(e.id),
            // v2.45.0 — poder/técnica possuída rola daqui (mesmo fluxo
            // da aba Poderes); aptidão restrita é só informação.
            rolavel: (e.acao ?? "") !== "Aptidão"
          }))
        : [];
      const semChakra = (this.queimarCalorias && temCorpulencia) ? (vitalidadeAtual < 2 * custo) : (chakraAtual < custo);
      return { id: i.id, name: i.name, custoChakra: custo, custoVitalidade: i.system.custoVitalidade ?? 0, semChakra, hijutsu: !!hijutsu, exigeSelos: hijutsu ? true : (i.system.selos ?? true), nivel: nivelItem, efeitoId: i.system?.efeitoId ?? "", meteoros: (i.system?.efeitoId ?? "") === "meteoros", efeitos };
    };
    // v2.26.2 — itens de PODER (poderId) não são roláveis: só os
    // efeitos agrupados sob eles rolam. Sem isso o poder apareceria
    // como "Katon — 1 Chakra".
    context.jutsus = [
      ...(actor?.items.filter((i) => i.type === "jutsu" && !(i.system?.poderId ?? "")) ?? []).map((i) => listarPoder(i, false)),
      ...(actor?.items.filter((i) => i.type === "hijutsu") ?? []).map((i) => listarPoder(i, true))
    ];
    // v2.45.0 — Técnicas do clã possuídas no HUD (ex.: par do
    // Mangekyou + Susanoo, LB p. 183): grupo do clã com só os poderes
    // visíveis/possuídos, roláveis pelo mesmo fluxo da aba Poderes.
    const claNomeHud = (sys?.identidade?.cla ?? "").trim();
    if (claNomeHud) {
      const posseHud = posseClaHijutsu(actor);
      const efeitosClaHud = efeitosDeCla(claNomeHud)
        .filter((e) => (e.acao ?? "") !== "Item" && (e.acao ?? "") !== "Aptidão"
          && efeitoClaHijutsuVisivel(e, posseHud))
        .map((e) => ({
          id: e.id, nome: e.nome, nivel: e.nivel, acao: e.acao,
          custoChakra: e.custoChakra, fonte: e.fonte, img: e.img ?? null,
          acima: false, custosPk: [], botaoTamanho: false, rolavel: true
        }));
      if (efeitosClaHud.length) {
        context.jutsus.push({
          id: "cla", name: claNomeHud, custoChakra: 0, custoVitalidade: 0,
          semChakra: false, hijutsu: true, exigeSelos: true, nivel: null,
          efeitoId: "", meteoros: false, efeitos: efeitosClaHud
        });
      }
    }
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
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): o toggle
    // "queimar calorias" paga o custo de chakra em Vitalidade.
    context.temCorpulencia = temCorpulencia;
    context.queimarCalorias = !!this.queimarCalorias;
    // v2.20.0 — Estado dos efeitos Kamijutsu (H1 p. 59–61): asas
    // criadas, estágio do Emissário Divino e Voo Rápido armado.
    context.estadoKami = typeof actor?.estadoKami === "function"
      ? actor.estadoKami()
      : { voar: false, vooRapido: false, emissarioEstagio: 0, vooNivel: 0 };
    context.temImobilizacao = typeof actor?.temAptidao === "function" ? actor.temAptidao("imobilizacao") : false;
    context.temAmbidestria = typeof actor?.temAptidao === "function" ? actor.temAptidao("ambidestria") : false;
    const ativos = new Set();
    if (actor) {
      for (const e of actor.effects?.values() ?? []) {
        for (const s of e.statuses ?? []) ativos.add(s);
      }
    }
    // v2.18.0 — condições direcionadas: cada entrada ganha a lista de
    // efeitos dirigidos (origem/beneficiário) para o template mostrar
    // "Fintado — por Sasuke, para Naruto" em vez de um estado global.
    const dirigidas = typeof actor?.condicoesDirecionadas === "function" ? actor.condicoesDirecionadas() : [];
    context.condicoes = CONDICOES.map((c) => ({
      ...c,
      ativa: ativos.has(`sns-${c.id}`),
      dirigida: condicaoEhDirecionada(c.id),
      dirigidas: dirigidas.filter((d) => d.id === c.id)
    }));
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
    // v2.20.0 — Recursos extras gerenciáveis no HUD: só os especiais
    // previstos nos livros (ps/pk/senjutsu/kujaku/jiongu, atrelados à
    // fonte desde a v2.17.0). O Recurso Extra genérico saiu na v2.26.2
    // (escopo 1) — cada um ganha botões −/+ (data-action=
    // "ajustarRecurso") — o débito ao usar as habilidades que os
    // consomem já existia (ex.: PK no Shikigami no Mai); aqui o
    // jogador também ajusta à mão.
    const nomesEspeciais = { ps: "SHINOBI.PontosSuika", pk: "SHINOBI.PontosKami", senjutsu: "SHINOBI.ChakraSenjutsu", kujaku: "SHINOBI.PontosKujaku", jiongu: "SHINOBI.CoracoesJiongu" };
    context.recursosExtras = ["ps", "pk", "senjutsu", "kujaku", "jiongu"]
      .filter((id) => (sys?.recursosEspeciais?.[id]?.max ?? 0) > 0)
      .map((id) => {
        const r = sys.recursosEspeciais[id];
        return { id, chaveNome: nomesEspeciais[id], nome: null, atual: r.value ?? 0, max: r.max ?? 0, pct: pctRecurso(r.value ?? 0, r.max ?? 0), cor: null };
      });
    context.difEsquiva = actor?.difEsquiva?.() ?? 9;
    // v2.15.0 — Golpear (LB p. 257, 263): a arma equipada na ficha
    // (uma corporal e uma à distância por vez) e o dano de arma que
    // ela dá; desarmado, o do Punho de Ferro (0 sem a aptidão). O
    // botão de ataque e os campos de dano das manobras usam isto.
    context.armaGolpear = typeof actor?.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    context.armaDistancia = typeof actor?.armaDistanciaEquipada === "function" ? actor.armaDistanciaEquipada() : null;
    // v2.26.0 — Machado Grande (LB p. 133): com ação completa, +1 dano
    // de arma — a caixa aparece na parte "ataques" quando ele é a arma
    // corporal equipada.
    context.machadoGrande = (context.armaGolpear?.name ?? "") === "Machado Grande";
    context.danoArmaGolpear = typeof actor?.danoArmaGolpear === "function" ? actor.danoArmaGolpear() : 0;
    // v2.20.0 — Forma desarmada em uso (sem arma equipada): básica
    // (Punho de Ferro), Juuken, Potência da Besta ou Nekozume — cada
    // uma com o dano calculado (ver ataqueDesarmado()). O seletor
    // aparece na parte "ataques" só quando há mais de uma forma.
    context.ataqueDesarmado = typeof actor?.ataqueDesarmado === "function" ? actor.ataqueDesarmado() : null;
    context.ataquesDesarmados = typeof actor?.ataquesDesarmadosDisponiveis === "function" ? actor.ataquesDesarmadosDisponiveis() : [];
    context.temMaisDeUmDesarmado = context.ataquesDesarmados.length > 1;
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
    // v2.43.0 — botões de uso das Aptidões de Combate base no HUD.
    const temApt = (id) => typeof actor?.temAptidao === "function" ? actor.temAptidao(id) : false;
    context.usosAptidoesCombate = [
      ["ataqueEmMovimento", "Ataque em Movimento"], ["dePe", "De Pé"], ["rolamento", "Rolamento"],
      ["retiradaRapida", "Retirada Rápida"], ["trespassar", "Trespassar"],
      ["oportunistaNv2", "Oportunista Nível 2"], ["diligenteNv2", "Diligente Nível 2"]
    ].filter(([id]) => temApt(id) || (id === "diligenteNv2" && (actor?.nivelAptidao?.("diligente") ?? 0) >= 2))
      .map(([id, nome]) => ({ id, nome }));
    context.temMiraApurada = temApt("miraApurada");
    context.temDiligente = temApt("diligente");
    context.temMobilidade = temApt("mobilidade");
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
    // v2.22.0 — Tamanho do alvo mirado para o campo "tamanho do alvo"
    // das manobras especiais (LB p. 267–268): o defensor ganha +1 por
    // categoria maior que o atacante. O valor vem preenchido do alvo
    // marcado com T; o jogador pode mudar à mão (0 = mesmo tamanho
    // ou menor).
    const alvoManobra = this._tokenAlvoMarcado()?.actor ?? null;
    const alvoManobraTamanhoId = alvoManobra?.system?.derivados?.tamanho?.efetivoId
      ?? (alvoManobra?.system?.tamanho ? tamanhoIdPorNome(alvoManobra.system.tamanho) : null);
    const meuTamanhoId = typeof actor?.tamanhoEfetivoId === "function" ? actor.tamanhoEfetivoId() : (tamanhoIdPorNome(actor?.system?.tamanho ?? "") ?? "medio");
    context.manobraTamanhoPadrao = alvoManobraTamanhoId ? Math.max(0, indiceTamanho(alvoManobraTamanhoId) - indiceTamanho(meuTamanhoId)) : 0;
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
      ? actor.jutsus().filter((j) => !(j.system?.poderId ?? "") && (j.system?.danoBaseTipo ?? "").toLowerCase() === "ninpou").map((j) => ({ id: j.id, name: j.name, nivelUsado: j.system?.nivelUsado ?? 0 }))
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
    // v2.22.0 — Divisão Animal (H1 p. 69): o Cachorro Quimera com
    // Vitalidade 0 se divide em duas cópias 1 categoria menores. O
    // botão vive no HUD da própria invocação.
    context.divisaoAnimal = typeof actor?.divisaoAnimal === "function" ? actor.divisaoAnimal() : { podeDividir: false };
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
    // v2.18.0 — HUD reorganizado por ataque e por ação.
    const flagsAptidoes = this._flagsAptidoes();
    context.temPontoCego = flagsAptidoes.pontoCego;
    context.temIaido = flagsAptidoes.iaido;
    // Categorias de cada manobra (base + mudanças por aptidão) — a
    // classificação é derivada dos dados, não de lista fixa: um item
    // novo arrastado do compêndio já cai no lugar certo sozinho.
    context.categoriasManobra = {};
    for (const m of MANOBRAS_DETALHES) context.categoriasManobra[m.id] = categoriasAcaoManobra(m.id, flagsAptidoes);
    context.manobrasPorGrupo = GRUPOS_ACAO.map((g) => ({
      id: g.id, nome: g.nome,
      manobras: MANOBRAS_DETALHES.filter((m) => manobraNoHud(m.id) && categoriasAcaoManobra(m.id, flagsAptidoes).includes(g.id)).map((m) => m.id)
    }));
    // Modo Investida (LB p. 263–264) e penalidade de defesa.
    context.modoInvestida = this.modoInvestida ? { ...this.modoInvestida, ativo: true } : null;
    context.modoInvestidaAtivo = !!this.modoInvestida;
    context.penalidadeInvestida = this.penalidadeInvestida;
    if (this.penalidadeInvestida) context.difEsquiva = (context.difEsquiva ?? 9) - 1;
    // Vetos da Investida (vetoInvestida, config.mjs): por manobra,
    // por poder (salvo Lâmina de Raios Nv 5+), por distância, por
    // invocação/marionete e por aptidão Samurai.
    const vetoManobra = {};
    for (const m of MANOBRAS_DETALHES) vetoManobra[m.id] = this.modoInvestida ? vetoInvestida({ tipo: "manobra", id: m.id }, flagsAptidoes) : null;
    context.vetoManobra = vetoManobra;
    context.vetoMotivoPoder = this.modoInvestida ? vetoInvestida({ tipo: "poder" }) : null;
    context.vetoMotivoDistancia = this.modoInvestida ? vetoInvestida({ tipo: "ataque", id: "cd" }) : null;
    context.vetoMotivoInvocar = this.modoInvestida ? vetoInvestida({ tipo: "invocar" }) : null;
    context.vetoMotivoMarionete = this.modoInvestida ? vetoInvestida({ tipo: "marionete" }) : null;
    context.vetoSamurai = {};
    for (const id of ["yojinbo", "corteChakra", "laminaChakra", "corteRapido", "iaigiri", "hadan"]) {
      context.vetoSamurai[id] = this.modoInvestida ? vetoInvestida({ tipo: "samurai", id }, flagsAptidoes) : null;
    }
    context.vetoPosturaDefensiva = this.modoInvestida ? vetoInvestida({ tipo: "postura", id: "defensiva" }, { temCombateDefensivo: typeof actor?.temAptidao === "function" ? actor.temAptidao("combateDefensivo") : false }) : null;
    context.vetoPosturaDefesaTotal = this.modoInvestida ? vetoInvestida({ tipo: "postura", id: "defesaTotal" }) : null;
    context.vetoEfeito = {};
    if (this.modoInvestida) {
      for (const b of context.bijuu) for (const e of b.efeitos) context.vetoEfeito[e.id] = vetoInvestida({ tipo: "efeito", id: e.id });
      const j = context.jinchuuriki;
      if (j?.tem) for (const e of [...(j.efeitos ?? []), ...(j.tecnicas ?? [])]) context.vetoEfeito[e.id] = vetoInvestida({ tipo: "efeito", id: e.id });
    }
    // Exceção da Investida: Lâmina de Raios Nv 5+ (LB p. 109) e
    // Tsunoori (H1 p. 41–42) podem ser usados com a Investida.
    for (const j of context.jutsus) {
      const exJutsu = EXCECOES_INVESTIDA.find((x) => x.efeitoId === (j.efeitoId ?? ""));
      j.permitidoInvestida = !!exJutsu && (j.nivel ?? 0) >= exJutsu.nivelMin;
      for (const e of j.efeitos ?? []) {
        const ex = EXCECOES_INVESTIDA.find((x) => x.efeitoId === e.id);
        e.permitidoInvestida = !!ex && (j.nivel ?? 0) >= ex.nivelMin;
      }
    }
    // Ferramentas: o veto depende da ação efetiva de cada uma
    // (Utilitarista Rápido muda Padrão para Movimento — as duas são
    // gastas pela ação completa, então ambas são vetadas; Parcial e
    // Livre ficam livres).
    for (const f of context.ferramentas) {
      const grupo = grupoAcaoDeTexto(f.acao);
      f.vetado = this.modoInvestida ? vetoInvestida({ tipo: "manobra", id: "ferramenta", grupos: [grupo] }, flagsAptidoes) : null;
    }
    // Flanqueado: detecção automática pela posição dos tokens
    // (LB p. 263; GAS p. 98) — a caixa manual continua como override.
    context.flanqueado = this._detectarFlanqueamento();
    // Camuflagem em névoa (LB p. 273): detecção da região + teste de
    // localização (LB p. 41) + dado de erro no ataque.
    context.camuflagemAlvo = this._detectarCamuflagem();
    context.alvosLocalizados = [...this.alvosLocalizados];
    // Modos (LB/H1): só os que o ator tem; o Jinchuuriki fica na
    // parte dele (sem duplicar).
    context.modos = this._listarModos();
    // Regiões de névoa da cena (só o mestre vê — a configuração é do
    // mestre, não do jogador).
    context.regioesNevoa = (globalThis.game?.user?.isGM) ? this._listarRegioesNevoa() : null;
    return context;
  }

  /** Aptidões que mudam a categoria de uma ação (MUDANCAS_CATEGORIA_ACAO, config.mjs) — lidas do ator. */
  /**
   * v2.18.0 — Alvo marcado com T (game.user.targets): o primeiro
   * token mirado — o alvo padrão de TODAS as ações do HUD. Cada ação
   * usa esse token; sem alvo marcado, cada ação tem seu fallback
   * documentado (aviso, rolagem sem Dif, ou input manual).
   */
  _tokenAlvoMarcado() {
    return [...(globalThis.game?.user?.targets ?? [])][0] ?? null;
  }

  /** Ator do token marcado com T (ou null). */
  _alvoMarcado() {
    return this._tokenAlvoMarcado()?.actor ?? null;
  }

  /**
   * Resolve um nome digitado no HUD (ex.: o aliado beneficiário da
   * finta) para um ator: primeiro o token marcado com T com esse nome,
   * depois qualquer token da cena com esse nome, depois qualquer ator
   * do mundo com esse nome (comparação sem acento/maiúscula).
   */
  _resolverAtorPorNome(nome) {
    const alvo = (nome ?? "").trim();
    if (!alvo) return null;
    const norm = (t) => (t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const marcado = this._tokenAlvoMarcado();
    if (marcado && norm(marcado.name) === norm(alvo)) return marcado.actor ?? null;
    const cena = globalThis.game?.scenes?.active ?? globalThis.canvas?.scene;
    const tokens = [...(cena?.tokens?.values?.() ?? [])];
    const porToken = tokens.find((t) => norm(t.name) === norm(alvo));
    if (porToken) return porToken.actor ?? null;
    const atores = [...(globalThis.game?.actors?.values?.() ?? [])];
    return atores.find((a) => norm(a.name) === norm(alvo)) ?? null;
  }

  _flagsAptidoes() {
    const actor = this.actor;
    const tem = (id) => typeof actor?.temAptidao === "function" ? actor.temAptidao(id) : false;
    return {
      pontoCego: tem("pontoCego"),
      iaido: tem("iaido"),
      avaliadorPerigo: typeof actor?.bonusManobras === "function" ? !!actor.bonusManobras().avaliadorPerigo : false,
      auxiliadorEspecialista: typeof actor?.bonusManobras === "function" ? !!actor.bonusManobras().auxiliadorEspecialista : false,
      utilitaristaRapido: typeof actor?.bonusFerramentas === "function" ? !!actor.bonusFerramentas().utilitaristaRapido : false,
      tecnicaAcelerada: tem("tecnicaAcelerada")
    };
  }

  /**
   * v2.18.0 — Flanqueado (LB p. 263; GAS p. 98): o alvo mirado está
   * flanqueado quando o ator do HUD e um aliado estão em lados
   * opostos dele (a linha entre os centros passa "por dentro" do
   * alvo) e ambos estão no alcance corpo-a-corpo. O alvo com
   * Byakugan ativo ou Sharingan Sandan ativo não pode ser flanqueado.
   * Retorna { flanqueado, parceiro, auto, motivo }.
   */
  _detectarFlanqueamento() {
    try {
      const canvas = globalThis.canvas;
      const tokens = canvas?.tokens?.placeables ?? [];
      const actorToken = this.actor ? tokens.find((t) => t.actor?.id === this.actor.id) : null;
      const alvoToken = this._tokenAlvoMarcado();
      if (!actorToken || !alvoToken) return { flanqueado: false, parceiro: null, auto: false };
      const alvoActor = alvoToken.actor;
      if (typeof alvoActor?.naoPodeSerFlanqueado === "function" && alvoActor.naoPodeSerFlanqueado()) {
        return { flanqueado: false, parceiro: null, auto: true, motivo: "O alvo não pode ser flanqueado (Byakugan ou Sharingan Sandan)." };
      }
      const grid = canvas?.grid?.size ?? 50;
      const paraGrade = (t, alcanceCC) => ({
        x: t.center.x / grid, y: t.center.y / grid,
        tamanho: Math.max(t.document?.width ?? 1, t.document?.height ?? 1),
        alcanceCC
      });
      const alcanceAtor = typeof this.actor?.alcanceCC === "function" ? this.actor.alcanceCC() : 1;
      const alvo = paraGrade(alvoToken, 1);
      const aliados = tokens.filter((t) => t.id !== actorToken.id && t.id !== alvoToken.id && t.document?.disposition === actorToken.document?.disposition);
      for (const aliado of aliados) {
        const par = flanqueadores(alvo, [paraGrade(actorToken, alcanceAtor), paraGrade(aliado, 1)]);
        if (par) return { flanqueado: true, parceiro: aliado.name ?? aliado.document?.name ?? null, auto: true };
      }
      return { flanqueado: false, parceiro: null, auto: true };
    } catch {
      return { flanqueado: false, parceiro: null, auto: false };
    }
  }

  /**
   * v2.18.0 — Camuflagem em névoa (LB p. 273): o alvo mirado está
   * dentro de uma região marcada como névoa? Retorna o resultado de
   * camuflagemDoAlvo (config.mjs) + localizado/distancia/nivel.
   */
  _detectarCamuflagem() {
    const vazio = { tipo: "nenhuma", falhaMax: 0, precisaLocalizar: false, localizado: false, ignora: false, rerolarErro: false, motivo: "", distanciaM: null, nivelNevoa: 0, alvoNome: "" };
    try {
      const canvas = globalThis.canvas;
      const alvoToken = this._tokenAlvoMarcado();
      if (!alvoToken) return vazio;
      const actorToken = this.actor ? (canvas?.tokens?.placeables ?? []).find((t) => t.actor?.id === this.actor.id) : null;
      const regioes = (canvas?.scene?.regions ?? []).filter((r) => {
        const flag = r.flags?.["shinobi-no-sho"]?.nevoa;
        if (!flag?.nivel) return false;
        try { return r.testPoint(alvoToken.center); } catch { return false; }
      });
      if (!regioes.length) return vazio;
      const nivelNevoa = Math.max(...regioes.map((r) => r.flags["shinobi-no-sho"].nevoa.nivel));
      // Distância em metros: 1 quadrado = 1 m (GAS p. 98).
      let distanciaM = null;
      try {
        if (actorToken && typeof canvas.grid.measureDistance === "function") {
          distanciaM = canvas.grid.measureDistance(actorToken.center, alvoToken.center, { gridSpaces: true });
        } else if (actorToken) {
          const grid = canvas?.grid?.size ?? 50;
          distanciaM = Math.hypot(actorToken.center.x - alvoToken.center.x, actorToken.center.y - alvoToken.center.y) / grid;
        }
      } catch { /* sem distância — camuflagemDoAlvo usa o pior caso */ }
      const actor = this.actor;
      const flags = {
        sensor: typeof actor?.temAptidao === "function" ? actor.temAptidao("sensor") : false,
        byakugan: typeof actor?.modoAtivo === "function" ? actor.modoAtivo("byakugan") : false,
        lutarAsCegas: typeof actor?.temAptidao === "function" ? actor.temAptidao("lutarAsCegas") : false,
        tiroPreciso: typeof actor?.temAptidao === "function" ? actor.temAptidao("tiroPreciso") : false,
        tiroPrecisoNv2: typeof actor?.nivelAptidao === "function" ? actor.nivelAptidao("tiroPreciso") >= 2 : false,
        avisadoPorSensor: !!this.element?.querySelector("[data-avisado-sensor]")?.checked
      };
      const res = camuflagemDoAlvo(distanciaM, nivelNevoa, flags);
      const localizado = this.alvosLocalizados.has(alvoToken.id);
      return { ...res, localizado, distanciaM: distanciaM === null ? null : Math.round(distanciaM * 10) / 10, nivelNevoa, alvoNome: alvoToken.name ?? alvoToken.document?.name ?? "" };
    } catch {
      return vazio;
    }
  }

  /** v2.18.0 — A camuflagem do alvo mirado, no formato que rollAtaque espera; bloqueado = não pode atacar (névoa total sem localizar). */
  _camuflagemParaAtaque() {
    const c = this._detectarCamuflagem();
    if (c.tipo === "nenhuma" || c.ignora) return { camuflagem: null, bloqueado: false };
    if (c.tipo === "total" && c.precisaLocalizar && !c.localizado) {
      return { camuflagem: null, bloqueado: true, motivo: "Camuflagem total (LB p. 273): o alvo não foi localizado — use Localizar (Procurar) antes de atacar." };
    }
    return { camuflagem: { tipo: c.tipo, falhaMax: c.falhaMax, rerolarErro: c.rerolarErro }, bloqueado: false };
  }

  /** v2.18.0 — Modos que o ator tem (MODOS, config.mjs), com estado atual. O Jinchuuriki entra só como referência à parte dele. */
  _listarModos() {
    const actor = this.actor;
    if (!actor) return [];
    const modos = lerModos(actor);
    const tem = (nome) => typeof actor.temTalento === "function" ? actor.temTalento(nome) : false;
    const temHijutsu = (id) => typeof actor.nivelHijutsu === "function" ? actor.nivelHijutsu(id) > 0 : false;
    const lista = [];
    const push = (id, extra = {}) => {
      const m = MODOS.find((x) => x.id === id);
      if (!m) return;
      lista.push({ ...m, ...extra, ativo: !!modos[id], estado: modos[id] ?? null });
    };
    if (tem("Sharingan")) push("sharingan");
    if (tem("Byakugan")) push("byakugan");
    if (temHijutsu("hachimon")) {
      const h = modos.hachimon;
      // v2.24.0 — Ataque Pesado (LB p. 204–205): só com portões
      // abertos a partir do 2º.
      push("hachimon", h ? { portaoAtual: h.nivel, turnosRestantes: h.turnosRestantes, nivelPoder: h.nivelPoder ?? actor.nivelHachimon(), podeAtaquePesado: (h.nivel ?? 0) >= 2 } : { nivelPoder: actor.nivelHachimon() });
    }
    if (temHijutsu("senjutsu")) {
      push("modoEremita", {
        concentracao: this.concentracaoEremita,
        senjutsuAtual: actor.system?.recursosEspeciais?.senjutsu?.value ?? 0,
        senjutsuMax: actor.system?.recursosEspeciais?.senjutsu?.max ?? 0,
        nivel: actor.nivelSenjutsu()
      });
    }
    if (tem("Juuinka - Ichi") || tem("Juuinka Ichi") || tem("Juuinka - Ni") || tem("Juuinka Ni")) {
      push("juuinka", { estagio: modos.juuinka?.estagio ?? 0, temNi: tem("Juuinka - Ni") || tem("Juuinka Ni") });
    }
    if (tem("Shikigami no Mai")) {
      push("shikigamiNoMai", { pkAtual: actor.system?.recursosEspeciais?.pk?.value ?? 0, pkMax: actor.system?.recursosEspeciais?.pk?.max ?? 0 });
    }
    if (typeof actor.resumoJinchuuriki === "function" && actor.resumoJinchuuriki()?.tem) push("jinchuuriki");
    // v2.21.0 — Modos de aptidão: só para quem tem a aptidão.
    const temApt = (id) => typeof actor.temAptidao === "function" ? actor.temAptidao(id) : false;
    if (temApt("combateDefensivo")) push("combateDefensivo");
    if (temApt("ataquePoderoso")) push("ataquePoderoso");
    if (temApt("golpeAtemi")) push("golpeAtemi");
    // v2.22.0 — Modos de tamanho: só para quem tem o poder/aptidão.
    // Baika: o seletor de tamanho mostra os tamanhos que o nível
    // permite (Nv 4 Grande, Nv 5 Enorme, Nv 6 Imenso — LB p. 151–152).
    if (actor.nivelBaikaNinpou() > 0) {
      const nivelBaika = actor.nivelBaikaNinpou();
      const tamanhoAtualId = modos.baika?.tamanhoId ?? null;
      push("baika", {
        nivelBaika,
        tamanhosDisponiveis: baikaTamanhosDisponiveis(nivelBaika).map((d) => ({ ...d, nome: tamanhoPorId(d.tamanhoId)?.nome ?? d.tamanhoId })),
        tamanhoAtualNome: tamanhoAtualId ? (tamanhoPorId(tamanhoAtualId)?.nome ?? tamanhoAtualId) : "Roliço"
      });
    }
    // Monstro de Água (H1 p. 13): aptidão Suika + Suiton Nv 7 (o nível é
    // o do poder Suiton, não de um hijutsu "Suika").
    if (tem("Suika") && actor.nivelPoderComum("suiton") >= 7) push("monstroDeAgua");
    if (tem("Yamata no Jutsu") || actor.itemPoderCla("Yamata no Jutsu")) {
      push("yamataNoJutsu", { nivel: actor.nivelYamata() || 1 });
    }
    // Modo Chou (LB p. 154): clã Akimichi ou item "Controle de Caloria".
    if (actor.temControleDeCaloria()) push("modoChou");
    return lista;
  }

  /** v2.18.0 — Regiões da cena com o nível de névoa marcado (só o mestre vê a parte). */
  _listarRegioesNevoa() {
    try {
      return (globalThis.canvas?.scene?.regions ?? []).map((r) => ({
        id: r.id, nome: r.name ?? r.id,
        nivel: r.flags?.["shinobi-no-sho"]?.nevoa?.nivel ?? 0
      }));
    } catch { return []; }
  }

  /** Veto da Investida para um handler: avisa e retorna true quando a ação é incompatível com o modo armado. */
  #vetado(acao, flags = {}) {
    if (!this.modoInvestida) return false;
    const motivo = vetoInvestida(acao, flags);
    if (motivo) { ui.notifications.warn(motivo); return true; }
    return false;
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
   * v2.18.0 — o botão vive na parte "ataques" e mostra só o nome da
   * arma; o flanqueado é detectado pela posição dos tokens (a caixa
   * manual continua como override); a camuflagem em névoa (LB p. 273)
   * entra no rollAtaque; com o modo Investida armado, o ataque
   * consome o modo (+1 no acerto, −1 na defesa até o próximo turno).
   */
  static async #onAtacarCC() {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — Dif do alvo marcado com T numa só fonte:
    // _difAlvoMirado("cc") já inclui o Sharingan do alvo (LM, LB
    // p. 181–183) e o −2 do Fintado para este atacante (LB p. 263).
    const difBase = typeof actor._difAlvoMirado === "function" ? actor._difAlvoMirado("cc") : null;
    // v2.18.0 — Flanquear (LB p. 263): detecção automática pela
    // posição dos tokens; a caixa manual (parte "ataques") continua
    // como override — marcar a caixa quando o mestre confirmar.
    const detec = this._detectarFlanqueamento();
    const flanqueando = detec.flanqueado || !!this.element?.querySelector("[data-flanqueando]")?.checked;
    const difAlvo = difBase === null ? null : difBase - (flanqueando ? 1 : 0);
    const arma = typeof actor.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    // v2.20.0 — Desarmado: a forma em uso (básica com Punho de Ferro,
    // Juuken, Potência da Besta ou Nekozume) define o dano, o rótulo
    // e o tipo de dano — ver ataqueDesarmado(). Com arma, como antes.
    const forma = !arma && typeof actor.ataqueDesarmado === "function" ? actor.ataqueDesarmado() : null;
    const danoArma = arma ? (arma.system?.danoArma ?? 0) : (forma?.danoArma ?? 0);
    const label = arma ? `Golpear (${arma.name})` : `Golpear (${forma?.nome ?? "desarmado"})`;
    // v2.18.0 — Camuflagem em névoa (LB p. 273): na total sem
    // localizar, não pode atacar; na parcial/total localizada, o
    // dado de erro entra no rollAtaque.
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(cam.motivo); return; }
    const investida = this.modoInvestida;
    const nota = [
      flanqueando ? "Flanqueando: −1 na defesa do alvo (LB p. 263)." : "",
      investida ? `Investida (LB p. 263–264): +1 no acerto; defesa −1 até o início do próximo turno.` : "",
      forma?.nota ?? ""
    ].filter(Boolean).join(" ");
    if (investida) {
      // v2.32.0 — com alvo marcado, rollInvestida posta o prompt de
      // defesa do fluxo (o modo é consumido e a penalidade ligada no
      // anúncio); os dados da arma vão como no Golpear normal.
      const acaoCompletaInv = !!this.element?.querySelector("[data-machado-acao-completa]")?.checked;
      await actor.rollInvestida({ manobra: "ataque", danoArma, danoBase: forma ? forma.danoBase : null, flanqueando, camuflagem: cam.camuflagem, label, desarmado: !arma, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", armaNome: arma ? arma.name : "", tipoDano: forma?.tipoDano ?? "", acaoCompleta: acaoCompletaInv, distancia: cam.distanciaM });
      this.modoInvestida = null;
      this.penalidadeInvestida = true;
      this.render({ parts: ["acoes", "ataques", "manobras", "poderes"] });
      return;
    }
    // v2.26.0 — Machado Grande (LB p. 133): a caixa "ação completa" dá
    // +1 dano de arma. A distância do alvo mirado vai para o rollAtaque
    // (Lança arremessada usa CC — LB p. 132 — com a penalidade de alcance).
    const acaoCompleta = !!this.element?.querySelector("[data-machado-acao-completa]")?.checked;
    // v2.29.0 — Com alvo marcado com T, o ataque passa pelo fluxo
    // ataque-vs-defesa (o prompt de defesa vai para o chat antes de
    // rolar, LB p. 256); sem alvo, o fluxo atual continua igual.
    const alvoCC = this._alvoMarcado();
    if (alvoCC) {
      await actor.iniciarFluxoAtaqueDefesa("cc", { difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", tipoDano: forma?.tipoDano ?? "", nota, camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, acaoCompleta, defensor: alvoCC, flanqueando });
      return;
    }
    await actor.rollAtaque("cc", { difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", tipoDano: forma?.tipoDano ?? "", nota, camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, acaoCompleta });
  }

  /**
   * v2.15.0 — Ataque à distância (LB p. 257): com arma à distância
   * equipada, (Des÷2) + dano da arma; sem ela, (Des÷2) + 0.
   * v2.18.0 — o botão vive na parte "ataques" e mostra só o nome da
   * arma; com o modo Investida armado, o ataque à distância é
   * vetado (LB p. 263–264: o ataque da Investida é corpo a corpo).
   */
  static async #onAtacarCD() {
    const actor = this.actor;
    if (!actor) return;
    if (this.#vetado({ tipo: "ataque", id: "cd" })) return;
    // v2.18.0 — _difAlvoMirado("cd"): o Fintado para um aliado vale
    // também à distância (LB p. 263); sem ele, o −2 não entra.
    const difAlvo = typeof actor._difAlvoMirado === "function" ? actor._difAlvoMirado("cd") : null;
    const arma = typeof actor.armaDistanciaEquipada === "function" ? actor.armaDistanciaEquipada() : null;
    const danoArma = arma ? (arma.system?.danoArma ?? 0) : 0;
    const label = arma ? `Ataque à Distância (${arma.name})` : "Ataque à Distância (desarmado)";
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(cam.motivo); return; }
    // v2.26.0 — passa o nome da arma (Usar Arma −3, crítico da arma,
    // pré-requisitos) e a distância do alvo mirado (penalidade de
    // alcance, LB p. 129) ao rollAtaque.
    // v2.29.0 — Com alvo marcado com T, o ataque passa pelo fluxo
    // ataque-vs-defesa (LB p. 256); sem alvo, o fluxo atual continua.
    const alvoCD = this._alvoMarcado();
    if (alvoCD) {
      await actor.iniciarFluxoAtaqueDefesa("cd", { difAlvo, danoBase: actor.danoBaseDistancia(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, defensor: alvoCD, flanqueando: false });
      return;
    }
    await actor.rollAtaque("cd", { difAlvo, danoBase: actor.danoBaseDistancia(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM });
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
    // v2.18.0 — com o modo Investida armado, técnicas são vetadas
    // (LB p. 263–264: "Não pode ser usada com técnicas de toque,
    // salvo se a técnica disser o contrário") — salvo a Lâmina de
    // Raios Nv 5+ (LB p. 109), que é a exceção do livro.
    const efeitoId = item.system?.efeitoId ?? target.dataset.efeitoId ?? "";
    const excecao = EXCECOES_INVESTIDA.find((x) => x.efeitoId === efeitoId);
    if (this.modoInvestida && !(excecao && (item.system?.nivelUsado ?? item.system?.nivel ?? 0) >= excecao.nivelMin)) {
      if (this.#vetado({ tipo: "poder", efeitoId })) return;
    }
    // v2.2.0 — Confronto de Elementos (LB p. 90): o elemento oposto
    // é lido do select da parte "poderes" no momento do clique.
    const elementoOponente = this.element?.querySelector("[data-confronto-elemento]")?.value || null;
    // v2.3.0 — Teste de Combate Próximo (LB p. 40): o jogador marca
    // "combate próximo" quando há um inimigo no alcance corpo-a-corpo
    // (normalmente 1 m) e informa o nível de CC dele; pode optar por
    // −3 de precisão no teste de CD em vez do teste de Concentração.
    const combateProximo = !!this.element?.querySelector("[data-combate-proximo]")?.checked;
    // v2.18.0 — o alvo das ações é o token marcado com T: se o CC do
    // inimigo não foi digitado, usa o CC do alvo marcado (LB p. 40).
    let ccInimigo = Number(this.element?.querySelector("[data-cc-inimigo]")?.value || 0);
    if (combateProximo && !ccInimigo) {
      const alvo = this._alvoMarcado();
      if (alvo && typeof alvo.habilidade === "function") ccInimigo = alvo.habilidade("cc");
    }
    const aceitarMenos3 = !!this.element?.querySelector("[data-combate-menos3]")?.checked;
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): com a caixa
    // "queimar calorias" marcada, o custo de chakra da técnica é pago
    // em Vitalidade (2 Vit = 1 chakra) — ver ShinobiItem.usar().
    const pagarComVitalidade = !!this.element?.querySelector("[data-queimar-calorias]")?.checked;
    // v2.36.0 — Meteoros mirado (LB p. 108): a caixa fica na linha do
    // próprio item; sem marcar, é área comum como antes.
    const meteorosMirado = !!target.closest(".item")?.querySelector("[data-meteoros-mirado]")?.checked;
    // v2.23.0 — In'yu Shoumetsu (LB p. 121): o dano do último ataque
    // NÃO tem campo visível no HUD (a aba Combate da ficha foi
    // removida e o campo sumiu com ela); o valor é perguntado na hora
    // do uso, com o valor guardado (recursos.ultimoDanoRecebido) como
    // padrão quando existir. Cancelar aborta o uso.
    let danoRecebido = 0;
    if (efeitoId === "inyuShoumetsu") {
      danoRecebido = await this.#perguntarDanoInyu();
      if (danoRecebido === null) return;
    }
    await item.usar({ elementoOponente, combateProximo, ccInimigo, aceitarMenos3, pagarComVitalidade, danoRecebido, meteorosMirado });
  }

  /** Iniciativa: 1d8 + Agilidade + Prontidão (LB p. 253). */
  static async #onRollIniciativa() {
    await this.actor?.rollIniciativa();
    this.render({ parts: ["turno"] });
  }

  /** v2.43.0 — Uso declarado de Aptidão de Combate base (documents.usarAptidaoCombate). */
  static async #onUsarAptidaoCombate(event, target) {
    await this.actor?.usarAptidaoCombate(target.dataset.aptidao);
    this.render({ parts: ["aptidoes", "condicoes"] });
  }
  static async #onMirarApurada() { await this.actor?.mirarApurada(); }
  static async #onRefazerIniciativa() { await this.actor?.refazerIniciativaDiligente(); this.render({ parts: ["turno"] }); }
  static async #onCambalhota() { await this.actor?.rollCambalhota(); }

  /**
   * v2.23.0 — Pergunta o dano do último ataque para o In'yu
   * Shoumetsu (LB p. 121) no momento do uso (DialogV2.prompt, padrão
   * do sistema para diálogos — ver DialogV2.confirm na ficha). O
   * valor guardado (recursos.ultimoDanoRecebido) vem como padrão
   * quando existir; o valor informado é guardado de volta nele, para
   * o fallback continuar funcionando (rollInyuShoumetsu usa o campo
   * quando nenhum argumento é passado). Sem campo visível no HUD.
   * @returns {Promise<number|null>} dano informado, ou null se o jogador cancelar.
   */
  async #perguntarDanoInyu() {
    const guardado = this.actor?.system?.recursos?.ultimoDanoRecebido ?? 0;
    const resultado = await foundry.applications.api.DialogV2.prompt({
      window: { title: "In'yu Shoumetsu" },
      content: `<p><label>${game.i18n.localize("SHINOBI.UltimoDanoRecebido")} <input type="number" name="dano" value="${guardado}" min="0" step="1" autofocus /></label></p><p class="ajuda">${game.i18n.localize("SHINOBI.Hud.InyuShoumetsuNota")}</p>`,
      modal: true,
      rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Usar") }
    }).catch(() => null);
    if (!resultado) return null;
    const dano = Math.max(0, Number(resultado?.dano ?? 0) || 0);
    await this.actor?.update({ "system.recursos.ultimoDanoRecebido": dano });
    return dano;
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

  /**
   * v2.20.0 — Botões −/+ dos recursos extras (recursos.hbs): debita
   * ou recupera 1 ponto do recurso (travado em 0/máx. — ver
   * ajustarRecursoEspecial). O jogador usa para acompanhar o gasto
   * das habilidades que consomem o recurso.
   */
  static async #onAjustarRecurso(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const id = target.dataset.recurso ?? "";
    const delta = Number(target.dataset.delta ?? 0);
    if (!id || !delta || typeof actor.ajustarRecursoEspecial !== "function") return;
    await actor.ajustarRecursoEspecial(id, delta);
    this.render({ parts: ["recursos", "poderes"] });
  }

  /**
   * v2.20.0 — Sub-efeito Kami Ninpou com custo em PK (poderes.hbs):
   * Voar, Voo Rápido, Afastar Seguro e os estágios do Emissário
   * Divino (H1 p. 59–61). O débito e as validações vivem em
   * usarEfeitoPk(); aqui só avisa quando não dá e re-renderiza.
   */
  static async #onUsarEfeitoPk(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.usarEfeitoPk(target.dataset.efeitoId ?? "", target.dataset.subId ?? "");
    if (!res?.ok) ui.notifications.warn(res?.motivo ?? "Não foi possível usar o efeito.");
    this.render({ parts: ["recursos", "poderes"] });
  }

  /**
   * v2.22.0 — Efeito de tamanho com uso no HUD (poderes.hbs): Nikudan
   * Sensha, Bunbun Baika, Choudan Bakugeki, Membros de Ferro, Golem de
   * Pedra e Montaria. O débito e as validações vivem em
   * usarEfeitoTamanho(); aqui só avisa quando não dá e re-renderiza.
   */
  static async #onUsarEfeitoTamanho(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.usarEfeitoTamanho(target.dataset.efeitoId ?? "");
    if (!res?.ok) ui.notifications.warn(res?.motivo ?? "Não foi possível usar o efeito.");
    this.render({ parts: ["recursos", "poderes", "modos", "ataques"] });
  }

  /** v2.45.0 — Poder/técnica de clã/hijutsu possuída (poderes.hbs):
   * mesmo fluxo da aba Poderes (usarEfeitoClaHijutsu, com gate de
   * posse/par do Mangekyou). */
  static async #onUsarEfeitoClaHijutsu(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.usarEfeitoClaHijutsu(target.dataset.efeitoId ?? "");
    if (!res?.ok) ui.notifications.warn(res?.motivo ?? "Não foi possível usar o efeito.");
    this.render({ parts: ["recursos", "poderes"] });
  }

  /**
   * v2.22.0 — Divisão Animal (H1 p. 69): o Cachorro Quimera com
   * Vitalidade 0 se divide em duas cópias 1 categoria menores.
   */
  static async #onDividirCachorro() {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.dividirCachorroQuimera();
    if (!res?.ok) ui.notifications.warn(res?.motivo ?? "Não foi possível dividir o Cachorro Quimera.");
    this.render({ parts: ["kuchiyose", "recursos"] });
  }

  /** v2.20.0 — Recolhe as asas do Anjo de Papel (encerra o efeito sustentado). */
  static async #onRecolherAsas() {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.recolherAsas();
    if (!res?.ok) ui.notifications.warn(res?.motivo ?? "As asas do Anjo de Papel não estão criadas.");
    this.render({ parts: ["poderes"] });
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
    // v2.18.0 — com o modo Investida armado, a Lâmina de Chakra é vetada (ação parcial com ataque — o ataque da Investida é só Golpear ou Atropelar/Derrubar/Empurrar, LB p. 263–264).
    if (this.#vetado({ tipo: "samurai", id: "laminaChakra" })) return;
    await this.actor.rollLaminaChakra();
    this.render({ parts: ["samurai", "recursos"] });
  }

  /** Corte de Chakra (Sabre Samurai, H1 p. 76) — ação padrão, custo metade do Espírito. */
  static async #onCorteChakra() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, o Corte de Chakra é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "samurai", id: "corteChakra" })) return;
    const c = this.#controlesSamurai();
    await this.actor.rollCorteChakra({ danoArma: c.danoArma, duasEspadas: c.duasEspadas, laminaAtiva: c.laminaAtiva });
    this.render({ parts: ["samurai", "recursos"] });
  }

  /** Corte Rápido (Iaido, H1 p. 77) — ataque após sacar a espada. */
  static async #onCorteRapido() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, o Corte Rápido é vetado (é um ataque — e o ataque da Investida é só Golpear ou Atropelar/Derrubar/Empurrar, LB p. 263–264).
    if (this.#vetado({ tipo: "samurai", id: "corteRapido" })) return;
    const c = this.#controlesSamurai();
    await this.actor.rollCorteRapido({ danoArma: c.danoArma, katana: c.katana });
    this.render({ parts: ["samurai"] });
  }

  /** Yojinbo (H1 p. 77) — Investida + sacar + atacar, +0,5 no grau. */
  static async #onYojinbo() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, o Yojinbo é vetado: o Yojinbo É uma Investida própria (H1 p. 77) e não combina com o modo Investida.
    if (this.#vetado({ tipo: "samurai", id: "yojinbo" })) return;
    const c = this.#controlesSamurai();
    await this.actor.rollYojinbo({ danoArma: c.danoArma });
    this.render({ parts: ["samurai"] });
  }

  /** Hadan (Issen, H1 p. 77) — ação completa, Corte de Chakra contra inimigo que se aproxima. */
  static async #onHadan() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, o Hadan é vetado (ação completa — a do turno já foi gasta, LB p. 254–255).
    if (this.#vetado({ tipo: "samurai", id: "hadan" })) return;
    const c = this.#controlesSamurai();
    await this.actor.rollHadan({ danoArma: c.danoArma, duasEspadas: c.duasEspadas, laminaAtiva: c.laminaAtiva });
    this.render({ parts: ["samurai", "recursos"] });
  }

  /** Iaigiri (H1 p. 78) — só como Golpe de Misericórdia, +1 no grau. */
  static async #onIaigiri() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, o Iaigiri é vetado (só como Golpe de Misericórdia — ação completa, LB p. 254–255).
    if (this.#vetado({ tipo: "samurai", id: "iaigiri" })) return;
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
  /**
   * v2.18.0 — Alternar condição. Condições direcionadas (Fintado,
   * Flanqueado, Agarrado, Assustado/Amedrontado/Aterrorizado,
   * Fascinado — LB p. 263, 267–268, 275–277) guardam quem causou a
   * condição: o nome digitado no campo de origem (ou o alvo marcado
   * com T) é registrado na flag do efeito. O botão de remover de um
   * efeito dirigido (data-effect-id) remove só aquele efeito — um
   * Fintado por cada jogador fica separado. Condições gerais
   * continuam com o comportamento antigo (um efeito, sem origem).
   */
  static async #onToggleCondicao(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const statusId = `sns-${target.dataset.condicao}`;
    const condicao = CONDICOES.find((c) => `sns-${c.id}` === statusId);
    // Remover um efeito dirigido específico (um Fintado por jogador).
    if (target.dataset.effectId) {
      const efeito = actor.effects?.get(target.dataset.effectId);
      if (efeito) await efeito.delete();
      this.render({ parts: ["condicoes"] });
      return;
    }
    const id = target.dataset.condicao;
    if (typeof actor.aplicarCondicao === "function" && condicaoEhDirecionada(id)) {
      const secao = target.closest(".hud-condicoes");
      const origemNome = secao?.querySelector("[data-condicao-origem]")?.value?.trim() ?? "";
      const origemAtor = origemNome ? this._resolverAtorPorNome(origemNome) : null;
      const origem = origemNome
        ? { actorId: origemAtor?.id ?? null, nome: origemNome }
        : (() => { const a = this._alvoMarcado(); return a ? { actorId: a.id ?? null, nome: a.name ?? "" } : null; })();
      const existentes = typeof actor.condicoesDirecionadas === "function" ? actor.condicoesDirecionadas().filter((c) => c.id === id) : [];
      if (existentes.length) {
        await actor.removerCondicao(id);
      } else {
        await actor.aplicarCondicao(id, { origem });
      }
      this.render({ parts: ["condicoes"] });
      return;
    }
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
    // v2.18.0 — com o modo Investida armado, o Tiro é vetado (o ataque da Investida é corpo a corpo, LB p. 263–264).
    if (this.#vetado({ tipo: "ataque", id: "cd" })) return;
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
    // v2.18.0 — com o modo Investida armado, a ferramenta é vetada
    // conforme a ação efetiva dela (Padrão ou Movimento — ambas
    // gastas pela ação completa, LB p. 254–255; Parcial/Livre ficam).
    if (this.modoInvestida) {
      const acao = typeof actor.acaoEfetivaFerramenta === "function" ? actor.acaoEfetivaFerramenta(item) : "";
      const grupo = grupoAcaoDeTexto(acao);
      if (this.#vetado({ tipo: "manobra", id: "ferramenta", grupos: [grupo] }, this._flagsAptidoes())) return;
    }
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
    // v2.18.0 — com o modo Investida armado, Avaliar é vetado (ação padrão — ou de movimento com Avaliador do Perigo; ambas gastas, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "avaliar" }, this._flagsAptidoes())) return;
    const res = await actor.rollAvaliar(target.dataset.atributo ?? "per", { comoPadrao: target.dataset.comoPadrao === "true" });
    if (res) {
      // v2.18.0 — marca a ação gasta conforme a categoria do botão:
      // Padrão (base) ou Movimento (Avaliador do Perigo, GAS p. 23–30).
      const acao = target.dataset.acao ?? "padrao";
      if (acao === "movimento") this.acoesGastas.movimento = true;
      else if (acao === "padrao") this.acoesGastas.padrao = true;
      if (res.sucesso) this.avaliacaoAtiva = { atributo: target.dataset.atributo ?? "per", imediato: !!res.imediato };
    }
    this.render({ parts: ["manobras", "acoes"] });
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
    // v2.18.0 — com o modo Investida armado, Auxiliar Aliado é vetado (ação padrão — ou de movimento com Auxiliador Especialista; ambas gastas, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "auxiliarAliado" }, this._flagsAptidoes())) return;
    await actor.rollAuxiliarAliado(target.dataset.teste ?? "lm");
    // v2.18.0 — marca a ação gasta conforme a categoria do botão:
    // Padrão (base) ou Movimento (Auxiliador Especialista, GAS p. 23–30).
    const acaoAux = target.dataset.acao ?? "padrao";
    if (acaoAux === "movimento") this.acoesGastas.movimento = true;
    else if (acaoAux === "padrao") this.acoesGastas.padrao = true;
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Prestar Ajuda (LB p. 37): mesmo teste do líder, Dif −2 (−5 com Auxiliador Especialista). */
  static async #onPrestarAjuda(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, Prestar Ajuda é vetado (ação de movimento, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "prestarAjuda" })) return;
    const secao = target.closest(".hud-manobras");
    const teste = secao?.querySelector("[data-prestar-teste]")?.value ?? "pericia:";
    const [tipo, id] = teste.split(":");
    const dif = Number(secao?.querySelector("[data-prestar-dif]")?.value);
    await actor.rollPrestarAjuda(tipo, id, dif);
    // v2.18.0 — Prestar Ajuda é ação de movimento (LB p. 37).
    this.acoesGastas.movimento = true;
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Desarme à Distância (GAS p. 32): CD contra Dif 9 + ESQ do alvo. */
  static async #onDesarmeDistancia(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, o Desarme à Distância é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "desarmeDistancia" })) return;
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
    // v2.18.0 — com o modo Investida armado, a Flechada no Joelho é vetada (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "flechadaJoelho" })) return;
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
    await actor.rollAmarrar({ usarFuuma: target.dataset.usarFuuma === "true" });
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
    // v2.18.0 — com o modo Investida armado, o Ataque Furtivo é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "ataqueFurtivo" })) return;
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
    // v2.18.0 — com o modo Investida armado, o Deslocamento é vetado (a ação de movimento já foi gasta na Corrida, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "deslocamento" })) return;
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
    // v2.18.0 — com o modo Investida armado, Disparar é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "disparar" })) return;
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
    // v2.18.0 — com o modo Investida armado, Fintar é vetada (Padrão
    // ou Movimento — a ação completa já gastou as duas, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "fintar" }, this._flagsAptidoes())) return;
    if (this.fintarUsada) {
      ui.notifications.warn("Fintar: só 1 finta por rodada por jogador (LB p. 263).");
      return;
    }
    // v2.18.0 — os inputs (aliado, nome do aliado, Prontidão) são lidos
    // do BLOCO clicado (data-fintar-bloco): há até 3 blocos Fintar no
    // HUD (Padrão, Movimento com Ponto Cego, Livre com Iaido).
    const secao = target.closest("[data-fintar-bloco]") ?? target.closest(".hud-manobras");
    const paraAliado = !!secao?.querySelector("[data-fintar-aliado]")?.checked;
    const prontidaoTexto = secao?.querySelector("[data-fintar-prontidao]")?.value ?? "";
    const prontidaoAlvo = prontidaoTexto.trim() === "" ? null : Number(prontidaoTexto);
    // v2.18.0 — Fintado direcionado (LB p. 263): o −2 vale SÓ para o
    // beneficiário — o nome do aliado é resolvido para o ator (o alvo
    // marcado com T com esse nome, um token da cena ou um ator do
    // mundo). Sem nome, a finta não tem para quem valer: avisa e não
    // rola.
    let beneficiario = null;
    if (paraAliado) {
      const nomeAliado = secao?.querySelector("[data-fintar-aliado-nome]")?.value ?? "";
      if (!nomeAliado.trim()) {
        ui.notifications.warn("Fintar para um aliado: informe o nome do aliado — o −2 só vale para ele (LB p. 263).");
        return;
      }
      const aliado = this._resolverAtorPorNome(nomeAliado);
      beneficiario = { actorId: aliado?.id ?? null, nome: nomeAliado.trim() };
    }
    const res = await actor.rollFintar({ paraAliado, prontidaoAlvo, beneficiario });
    if (res) {
      this.fintarUsada = true;
      // v2.18.0 — marca a ação gasta conforme a categoria do botão:
      // Padrão (base), Movimento (Ponto Cego, LB p. 58–60) ou Livre
      // (Iaido/Corte Rápido, H1 p. 77).
      const acao = target.dataset.acao ?? "padrao";
      if (acao === "movimento") this.acoesGastas.movimento = true;
      else if (acao === "padrao") this.acoesGastas.padrao = true;
    }
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Golpe de Misericórdia (LB p. 263): ação completa; acerto crítico automático contra indefeso/paralisado. */
  static async #onGolpeMisericordia(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, a ação completa já foi
    // gasta (LB p. 254–255) — o Golpe de Misericórdia é vetado.
    if (this.#vetado({ tipo: "manobra", id: "golpeMisericordia" })) return;
    const secao = target.closest(".hud-manobras");
    const tipo = secao?.querySelector("[data-misericordia-tipo]")?.value ?? "cc";
    const danoArma = Number(secao?.querySelector("[data-misericordia-dano]")?.value ?? 0);
    await actor.rollGolpeMisericordia({ tipo, danoArma });
    this.render({ parts: ["manobras"] });
  }

  /**
   * v2.18.0 — Investida como MODO de ação completa (LB p. 263–264):
   * armar rola a Corrida (Atletismo, LB p. 38) e mostra a distância
   * alcançável; a ação completa (Padrão + Movimento) é marcada como
   * gasta. O ataque em si é feito com o Golpear ou com Atropelar/
   * Derrubar/Empurrar — que consomem o modo com +1 no acerto e −1
   * na defesa até o início do próximo turno. Sem a Corrida mínima
   * de 3 m em linha reta, o modo não arma (aviso, sem bloqueio).
   */
  static async #onModoInvestida() {
    const actor = this.actor;
    if (!actor) return;
    if (this.modoInvestida) { await this.#onCancelarInvestida(); return; }
    // v2.21.0 — Combate Defensivo ativo não combina com a Investida
    // (LB p. 58–60): desative o modo antes de armar a Investida.
    if (typeof actor.modoAtivo === "function" && actor.modoAtivo("combateDefensivo")) {
      ui.notifications.warn("Investida não combina com o Combate Defensivo (LB p. 58–60): desative o modo antes de armar a Investida.");
      return;
    }
    if (this.#vetado({ tipo: "manobra", id: "investida" })) return;
    if (this.acoesGastas.completa || this.acoesGastas.padrao || this.acoesGastas.movimento) {
      ui.notifications.warn("Investida: a ação completa (ou a ação padrão/movimento) já foi gasta nesta rodada (LB p. 254–255).");
      return;
    }
    const corrida = await actor.rollCorrida();
    if (!corrida) return;
    if (corrida.distancia < 3) {
      ui.notifications.warn(`Investida: a Corrida alcançou ${corrida.distancia} m — a Investida exige ao menos 3 m em linha reta (LB p. 263–264). A ação completa NÃO foi gasta.`);
      return;
    }
    this.modoInvestida = { distancia: corrida.distancia, resultadoCorrida: corrida.resultado };
    this.acoesGastas = { padrao: true, movimento: true, parcial: this.acoesGastas.parcial, completa: true };
    this.render({ parts: ["acoes", "ataques", "manobras", "poderes"] });
  }

  /** Desarma o modo Investida (a ação completa continua gasta — LB p. 254–255). */
  static async #onCancelarInvestida() {
    if (!this.modoInvestida) return;
    this.modoInvestida = null;
    this.render({ parts: ["acoes", "ataques", "manobras", "poderes"] });
  }

  /**
   * v2.18.0 — Ativar/desativar um modo (MODOS, config.mjs). data-modo:
   * o id do modo; data-acao: "ativar" ou "desativar"; data-nivel: o
   * portão Hachimon; data-estagio: o estágio do Juuinka. O Modo
   * Eremita pede concentração primeiro: o botão marca a concentração
   * (ação padrão) e o modo ativa no início do próximo turno
   * (LB p. 239; GAS p. 16–20) — ver sincronizarTurno.
   */
  static async #onModo(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const id = target.dataset.modo ?? "";
    const acao = target.dataset.acao ?? "ativar";
    // v2.21.0 — Combate Defensivo não combina com a Investida
    // (LB p. 58–60): nem armar o modo com a Investida armada, nem
    // o contrário (ver #onModoInvestida).
    if (id === "combateDefensivo" && acao === "ativar" && this.modoInvestida) {
      ui.notifications.warn("Combate Defensivo não combina com a Investida (LB p. 58–60): cancele a Investida antes de declarar o modo.");
      return;
    }
    if (id === "modoEremita" && acao === "ativar" && !this.concentracaoEremita && !actor.modoAtivo("modoEremita")) {
      this.concentracaoEremita = true;
      this.acoesGastas.padrao = true;
      ui.notifications.info("Modo Eremita: concentração iniciada (ação padrão). Se for atacado e receber dano, ou forçado a se defender, a concentração é perdida (LB p. 239; GAS p. 16–20) — o mestre desmarca a concentração na parte Modos.");
      this.render({ parts: ["modos", "acoes"] });
      return;
    }
    if (id === "modoEremita" && acao === "cancelarConcentracao") {
      this.concentracaoEremita = false;
      this.render({ parts: ["modos"] });
      return;
    }
    // v2.24.0 — Hachimon Tonkou (LB p. 203): após fechar os portões,
    // é preciso esperar pelo menos um turno antes de abri-los
    // novamente. O fechamento é registrado com o turno do combate.
    if (id === "hachimon" && acao === "ativar" && this.hachimonFechadoEm) {
      const combate = globalThis.game?.combat;
      if (combate?.active && combate.round === this.hachimonFechadoEm.round && combate.turn === this.hachimonFechadoEm.turn) {
        ui.notifications.warn("Hachimon Tonkou: após fechar os portões, é preciso esperar pelo menos um turno antes de abri-los novamente (LB p. 203).");
        return;
      }
      this.hachimonFechadoEm = null;
    }
    const nivelEscolhido = Number(target.dataset.nivel || target.closest(".hud-modos")?.querySelector("[data-modo-nivel]")?.value || 1);
    const res = acao === "desativar"
      ? await actor.desativarModo(id)
      : await actor.ativarModo(id, {
          nivel: nivelEscolhido,
          estagio: Number(target.dataset.estagio || target.closest(".hud-modos")?.querySelector("[data-modo-estagio]")?.value || 1),
          // v2.22.0 — Baika no Jutsu: o tamanho escolhido no seletor
          // (Grande/Enorme/Imenso — LB p. 151–152).
          tamanho: target.closest(".hud-modos")?.querySelector("[data-modo-tamanho]")?.value ?? ""
        });
    if (!res.ok) {
      ui.notifications.warn(`${id}: ${res.motivo}`);
      this.render({ parts: ["modos", "recursos", "acoes", "ataques", "manobras", "condicoes"] });
      return;
    }
    if (acao === "desativar") {
      if (id === "hachimon") this.#registrarFechamentoHachimon();
      this.render({ parts: ["modos", "recursos", "acoes", "ataques", "manobras", "condicoes"] });
      return;
    }
    // v2.24.0 — Custo de ação da ativação: o livro define a ação de
    // cada modo (antes, ativar um modo não gastava ação nenhuma).
    // Sharingan/Byakugan/Juuinka/Modo Chou: parcial; Baika/Yamata:
    // movimento; Monstro de Água: padrão; Hachimon (LB p. 203):
    // parcial até metade dos portões possíveis (arredondado para
    // cima), movimento para liberar todos de uma só vez. Ações livres
    // (modos de aptidão, Shikigami, Jinchuuriki) não gastam nada — e
    // o Modo Eremita já gasta a padrão na concentração, acima.
    // Aviso, não bloqueio: se a ação já estava gasta, o mestre
    // confirma e a ativação fica registrada mesmo assim.
    let acaoAtivacao = null;
    if (["sharingan", "byakugan", "juuinka", "modoChou"].includes(id)) acaoAtivacao = "parcial";
    else if (["baika", "yamataNoJutsu"].includes(id)) acaoAtivacao = "movimento";
    else if (id === "monstroDeAgua") acaoAtivacao = "padrao";
    else if (id === "hachimon") acaoAtivacao = nivelEscolhido <= Math.ceil((actor.nivelHachimon() || 1) / 2) ? "parcial" : "movimento";
    if (acaoAtivacao) {
      if (this.acoesGastas[acaoAtivacao]) {
        ui.notifications.warn(`A ação ${acaoAtivacao} já estava gasta neste turno — a ativação do modo foi registrada mesmo assim; o mestre confirma.`);
      } else {
        this.acoesGastas[acaoAtivacao] = true;
      }
    }
    // v2.24.0 — Hachimon Tonkou (LB p. 203): usá-lo pela terceira vez
    // consecutiva na mesma cena deixa o personagem exausto por um dia.
    if (id === "hachimon") {
      this.hachimonUsosNaCena += 1;
      if (this.hachimonUsosNaCena >= 3) {
        await actor._marcarCondicao("exausto");
        ui.notifications.warn("Hachimon Tonkou: 3º uso consecutivo nesta cena — o personagem fica exausto por um dia (LB p. 203).");
      }
    }
    this.render({ parts: ["modos", "recursos", "acoes", "ataques", "manobras", "condicoes"] });
  }

  /** v2.24.0 — Registra o turno do fechamento dos portões (LB p. 203: esperar pelo menos um turno para reabrir). */
  #registrarFechamentoHachimon() {
    const combate = globalThis.game?.combat;
    this.hachimonFechadoEm = combate?.active ? { round: combate.round, turn: combate.turn } : null;
  }

  /** v2.24.0 — Ataque Pesado do Hachimon Tonkou (LB p. 204–205). */
  static async #onAtaquePesado() {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.ativarAtaquePesado();
    if (!res.ok) {
      ui.notifications.warn(`Ataque Pesado: ${res.motivo}`);
      return;
    }
    this.#registrarFechamentoHachimon();
    this.render({ parts: ["modos", "recursos", "condicoes"] });
  }

  /**
   * v2.18.0 — Localizar um alvo em névoa total (LB p. 41, 273):
   * teste de Procurar resistido pela Furtividade do alvo (Dif 9 +
   * Furtividade). Ação padrão — com o modo Investida armado, é
   * vetado (a ação padrão já foi gasta). Em caso de sucesso, o alvo
   * fica marcado como localizado (o ataque passa a ser possível, com
   * o dado de erro de camuflagem).
   */
  static async #onLocalizar() {
    const actor = this.actor;
    if (!actor) return;
    if (this.#vetado({ tipo: "manobra", id: "localizar" })) return;
    const alvoToken = this._tokenAlvoMarcado();
    if (!alvoToken) { ui.notifications.warn("Localizar: mire um alvo primeiro (LB p. 41)."); return; }
    const alvo = alvoToken.actor;
    const res = await actor.rollLocalizar(alvo);
    if (res.sucesso) {
      this.alvosLocalizados.add(alvoToken.id);
      ui.notifications.info(`Localizar: localização aproximada de ${alvoToken.name ?? "o alvo"} encontrada (LB p. 41) — o ataque é possível, mas sofre o erro de camuflagem (LB p. 273).`);
    }
    this.render({ parts: ["ataques"] });
  }

  /**
   * v2.18.0 — Configuração de regiões de névoa (só o mestre): marca
   * ou desmarca uma região da cena como Névoa Nv 2 (parcial) ou Nv 5
   * (total). A mecânica de camuflagem passa a valer automaticamente
   * nos ataques contra alvos dentro da região (LB p. 273).
   */
  static async #onNevoaRegiao(event, target) {
    if (!game.user?.isGM) { ui.notifications.warn("Só o mestre configura as regiões de névoa."); return; }
    const region = canvas?.scene?.regions?.get(target.dataset.regiaoId ?? "");
    if (!region) { ui.notifications.warn("Região não encontrada na cena."); return; }
    const nivel = Number(target.dataset.nivel || 0);
    if (nivel === 0) {
      await region.update({ "flags.shinobi-no-sho": { "-=nevoa": null } });
    } else {
      await region.update({ "flags.shinobi-no-sho.nevoa": { nivel } });
    }
    this.render({ parts: ["nevoa", "ataques"] });
  }

  /** Lançar Projétil (LB p. 264): ação padrão, CD — mesmo em combate próximo. */
  static async #onLancarProjetil(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, Lançar Projétil é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "lancarProjetil" })) return;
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
    // v2.18.0 — o alvo das ações é o token marcado com T: sem Des
    // digitado, usa a Destreza do alvo marcado (LB p. 264).
    let desOponente = desTexto.trim() === "" ? null : Number(desTexto);
    if (desOponente === null) {
      const alvo = this._alvoMarcado();
      if (alvo && typeof alvo.atributo === "function") desOponente = alvo.atributo("des");
    }
    await actor.rollRebaterProjetil({ desOponente });
    this.render({ parts: ["manobras"] });
  }

  /** Lutar na Defensiva (LB p. 265): −3 no ataque corporal, +2 Esquiva até o próximo turno. */
  static async #onLutarDefensiva() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, Lutar na Defensiva é
    // vetada só com Combate Defensivo (LB p. 58–60: "Você não pode
    // usar esta aptidão se atacar usando a manobra Investida").
    if (this.#vetado({ tipo: "postura", id: "defensiva" }, { temCombateDefensivo: typeof this.actor.temAptidao === "function" ? this.actor.temAptidao("combateDefensivo") : false })) return;
    await this.actor.definirPostura("defensiva");
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Defesa Total (LB p. 265): +3 Esquiva e +3 Antecipar (LM) até o início do próximo turno. */
  static async #onDefesaTotal() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, a Defesa Total é vetada
    // (LB p. 265: "Desiste dos ataques do turno" — incompatível com
    // atacar com a Investida).
    if (this.#vetado({ tipo: "postura", id: "defesaTotal" })) return;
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
    // v2.18.0 — com o modo Investida armado, o Passo Seguro é vetado (ação de movimento, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "passoSeguro" })) return;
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
    // v2.18.0 — com o modo Investida armado, Preparar é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "preparar" })) return;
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
    // v2.18.0 — com o modo Investida armado, Recuar é vetado (ação completa — a do turno já foi gasta, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "recuar" })) return;
    await this.actor.rollRecuar();
    this.render({ parts: ["manobras"] });
  }

  /** Evadir (LB p. 266–267; GAS p. 86): defesa (ação de movimento); LM ou 2d8 + Esquiva. */
  static async #onEvadir(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, Evadir é vetado (ação de movimento, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "evadir" })) return;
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
    // v2.18.0 — com o modo Investida armado, Anular Técnica é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "anularTecnica" })) return;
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
    // v2.18.0 — com o modo Investida armado, Superar Técnica é vetado (ação de movimento, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "superarTecnica" })) return;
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
    // v2.18.0 — com o modo Investida armado, Atropelar/Derrubar/
    // Empurrar são o próprio ataque da Investida (LB p. 263–264):
    // consomem o modo com +1 no acerto e −1 na defesa até o início
    // do próximo turno. As outras manobras especiais (Agarrar,
    // Desarmar) são vetadas — a ação padrão já foi gasta.
    if (this.modoInvestida) {
      if (["atropelar", "derrubar", "empurrar"].includes(id)) {
        const cam = this._camuflagemParaAtaque();
        if (cam.bloqueado) { ui.notifications.warn(cam.motivo); return; }
        await actor.rollInvestida({ manobra: id, ...c, camuflagem: cam.camuflagem });
        this.modoInvestida = null;
        this.penalidadeInvestida = true;
        this.render({ parts: ["acoes", "ataques", "manobras", "poderes"] });
        return;
      }
      if (this.#vetado({ tipo: "manobra", id }, this._flagsAptidoes())) return;
    }
    // v2.33.0 — sem Investida, a manobra especial com alvo mirado
    // entra no fluxo ataque-vs-defesa (rollManobraEspecial roteia);
    // a camuflagem do alvo vale como nos outros ataques corporais
    // (LB p. 273) e névoa total sem localizar bloqueia.
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(cam.motivo); return; }
    await actor.rollManobraEspecial(id, { ...c, camuflagem: cam.camuflagem });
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
    // v2.18.0 — os valores do agarrador vêm, nesta ordem: o campo
    // digitado; o alvo marcado com T (normalmente o agarrador); a
    // origem guardada na condição Agarrado (LB p. 267–268 — a fuga é
    // testada contra quem agarrou).
    let ccAtacante = ccTexto.trim() === "" ? null : Number(ccTexto);
    let forcaAtacante = forcaTexto.trim() === "" ? null : Number(forcaTexto);
    if (ccAtacante === null || forcaAtacante === null) {
      const agarrador = this._alvoMarcado()
        ?? (() => {
          const c = typeof actor.condicoesDirecionadas === "function"
            ? actor.condicoesDirecionadas().find((x) => x.id === "agarrado") : null;
          const id = c?.origem?.actorId ?? null;
          return id && globalThis.game?.actors?.get ? globalThis.game.actors.get(id) : null;
        })();
      if (agarrador) {
        if (ccAtacante === null && typeof agarrador.habilidade === "function") ccAtacante = agarrador.habilidade("cc");
        if (forcaAtacante === null && typeof agarrador.atributo === "function") forcaAtacante = agarrador.atributo("for");
      }
    }
    await actor.rollEscaparAgarrar({ metodo, base, ccAtacante, forcaAtacante });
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
    // v2.18.0 — com o modo Investida armado, Invocar é vetado (LB p. 224: a invocação é uma técnica — e a Investida não combina com técnicas, LB p. 263–264).
    if (this.#vetado({ tipo: "invocar" })) return;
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
    // v2.18.0 — com o modo Investida armado, o ataque da marionete é vetado (a marionete não pode usar a Investida, H2 p. 101–102 — e o ataque dela não é o ataque da Investida).
    if (this.#vetado({ tipo: "marionete" })) return;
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
