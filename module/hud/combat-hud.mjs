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
 *   Completa (Padrão + Movimento) + Parcial (LB p. 254–255) — só
 *   organizam as abas; o sistema NÃO conta ações gastas/restantes
 *   (v2.66.1, decisão do Ricardo: regra básica lembrada pelo jogador).
 * - Ataque CC/CD: 2d8 + precisão vs. Dif 9 + precisão do alvo (LB p. 249)
 * - Defesas: Esquiva (Dif 9 + ESQ, sem teste), Bloqueio (teste de CC),
 *   Antecipar (teste de LM), Defender com Técnica (teste de LM + técnica,
 *   consome chakra) (LB p. 255–256)
 * - Kawarimi: 1 vez por cena, ação defensiva, 1 de chakra, evita o
 *   ataque completamente, sem teste (LB p. 123–125). Não pode ser usado
 *   desprevenido, fintado, com restrição de movimento, nem contra área.
 * - Condições (LB p. 275–278): ativas em destaque, ícone no token
 *   (v2.60.0) e penalidades no fluxo de defesa; o resto é da mesa.
 * - Sangrando: acúmulos no efeito, tick de 2 Vit/acúmulo no turno
 *   (LB p. 277, v2.60.0).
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
 *   ficha — o HUD não a duplica.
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
 * - v2.57.0 — HUD incremento 1 (acesso rápido): Alt+H registrável,
 *   arrastar ação/item p/ hotbar gera macro do mesmo fluxo, Shift+
 *   clique usa sem diálogo de nível, clique-direito abre o item e
 *   botões principais mostram custo de ação/chakra + saldo.
 * - v2.59.0 — HUD incremento 3 (alvo/turno/estado): alvo T visível
 *   com hook targetToken, estado de rodada/cena persistente em flag
 *   do ator, efeitos de turno sem HUD aberto (documents.mjs) e
 *   iniciativa numa via só (fórmula do tracker = conta do HUD).
 * - v2.58.0 — HUD incremento 2 (busca + favoritos): busca no topo
 *   filtra ações/seções sem acento/caixa (setas+Enter executa, Esc
 *   limpa) e favoritos do verbo (estrela ou arrastar p/ faixa curta
 *   no topo, máx. 8 avisando) persistem em flag do ator; clicar no
 *   favorito dispara o botão original (mesmo usar()/alvo T/defesa/
 *   diálogo e gestos do incremento 1).
 * - v2.62.0 — HUD incremento 6 (refino visual): seções colapsáveis
 *   persistentes por ator (flag hudApresentacao + fallback em
 *   memória, grupos de Manobras inclusos; busca/filtro suspendem o
 *   colapso), ícone por seção, filtro/selo por custo de ação
 *   (LB p. 254–255; sem custo declarado fica visível e marcado —
 *   filtro lembra, não trava), condições ativas em destaque com a
 *   lista completa sob demanda, recurso extra Shift+clique = ±5,
 *   modo compacto persistente e botão "Fechar HUD" redundante fora.
 * - v2.68.0 — simplificação das mecânicas (pesquisa aprovada):
 *   clique usa direto (diálogo só com escolha real; Shift = opções),
 *   selects lembrados por ator, manobra uma vez (custos alternativos
 *   no botão), indisponível some (exceto modo ativo/favorito), sem
 *   faixa turno/alvo/iniciativa nem chip de oportunos, só a aba
 *   aberta é montada (busca monta tudo), seção vazia some, custo/
 *   saldo no botão, condições em gaveta com busca e sem lembretes
 *   de regra na UI (decisão do Ricardo: nunca mais colocar).
 * ---------------------------------------------------------------------------
 */

import { lerEstadoCombate, gravarEstadoCombate, resetarRodadaEstado, resetarCenaEstado, estadoCombatePadrao } from "./estado-combate.mjs";
import { ligarUmaVez, snsIdDeItem, escaparHtml } from "../registro.mjs";
import { escolhasPoderItem, efeitosAprendidosPoder, CONDICOES, resolverEscolhaAptidao, MANOBRAS_DETALHES, PERICIAS, ATRIBUTOS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS, ACOES_SOCIAIS_YIN_YANG, ESPECIES_KUCHIYOSE, ELEMENTOS, ELEMENTOS_BASICOS, ncMaximoKuchiyose, custoChakraKuchiyose, usosPorCenaKuchiyose, dispositivoKugutsuPorId, efeitosDoItemHijutsu, efeitosDeCla, efeitoClaHijutsuVisivel, posseClaHijutsu, claIdDoAtor, claNomeDoAtor, efeitoComumPorId, poderComumPorId, BONUS_SENJUTSU, GRUPOS_ACAO, grupoAcaoDeTexto, flanqueadores, camuflagemDoAlvo, MODOS, MODOS_MANOBRA_DETALHES, grupoDoModo, lerModos, iconeCondicao, duracaoCondicaoRestante, manobraNoHud, EXCECOES_INVESTIDA, vetoInvestida, baikaTamanhosDisponiveis, ehKatana, tamanhoPorId, tamanhoIdPorNome, indiceTamanho, previaAcaoHud, previewUsoPoderComum, previewUsoEfeitoRestrito, armaTabelaPorNome, modoPorId, basicoPorId } from "../config.mjs";

// v2.26.2 — sincronizarSelecao precisa de ShinobiActor (o documento
// de todos os 4 tipos de ator do sistema). Sem ciclo: documents.mjs
// não importa o HUD.
import { ShinobiActor } from "../documents.mjs";
import { garantirJanelaNaTela, updatePositionNaTela, renderizarJanelaNaTela, clampPosicaoJanela } from "../janela.mjs";
import { valorSelectLembrado, sanitizarPadroesHud, ORCAMENTO_HUD,
  podeControlarHud, classificarItemHud, partesParaVistaHud,
  partesParaBuscaHud, limitarFavoritosTopoHud, chaveTravaAcaoHud,
  criarTravaDuploCliqueHud, agruparPoderesPorOrigemHud,
  indiceBuscaHud, custosDescritorHud, parteHudDaSecao, descritorHud,
  secaoObsoletaHud, aberturaDetailsHud } from "./fluxo-uso.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatHud extends HandlebarsApplicationMixin(ApplicationV2) {
  /** v2.40.2 — Nome da ferramenta do HUD nos controles de cena
   * (barra da esquerda, pedido do usuário no estilo Argon): o
   * liga/desliga manual do HUD mora lá, não mais num botão da ficha. */
  static NOME_FERRAMENTA_CENA = "shinobiHudCombate";

  static DEFAULT_OPTIONS = {
    id: "shinobi-combat-hud",
    classes: ["shinobi-no-sho", "combat-hud"],
    position: { width: 880, height: 240, top: 100, left: 100 },
    window: { title: "SHINOBI.Hud.Titulo", resizable: true, minimizable: true },
    actions: {
      atacarCC: CombatHud.#onAtacarCC,
      atacarArma: CombatHud.#onAtacarArma,
      equiparArmaHud: CombatHud.#onEquiparArmaHud,
      abrirItemHud: CombatHud.#onAbrirItemHud,
      atacarCD: CombatHud.#onAtacarCD,
      defenderEsquiva: CombatHud.#onDefenderEsquiva,
      abrirJinchuuriki: CombatHud.#onAbrirJinchuuriki,
      defenderBloqueio: CombatHud.#onDefenderBloqueio,
      defenderAntecipar: CombatHud.#onDefenderAntecipar,
      defenderEsquivaRisco: CombatHud.#onDefenderEsquivaRisco,
      usarJutsu: CombatHud.#onUsarJutsu,
      usarKawarimi: CombatHud.#onUsarKawarimi,
      rollAtributo: CombatHud.#onRollAtributoHud,
      rollPericia: CombatHud.#onRollPericiaHud,
      rollHabilidade: CombatHud.#onRollHabilidadeHud,
      rollSocial: CombatHud.#onRollSocialHud,
      // v2.43.0 — Aptidões de Combate base: usos declarados.
      usarAptidaoCombate: CombatHud.#onUsarAptidaoCombate,
      roubar: CombatHud.#onRoubar,
      rashoumon: CombatHud.#onRashoumon,
      rashoumonDefesa: CombatHud.#onRashoumonDefesa,
      mirarApurada: CombatHud.#onMirarApurada,
      refazerIniciativa: CombatHud.#onRefazerIniciativa,
      cambalhota: CombatHud.#onCambalhota,
      sofrerSangramento: CombatHud.#onSofrerSangramento,
      ajustarSangrando: CombatHud.#onAjustarSangrando,
      dispararArmaFogo: CombatHud.#onDispararArmaFogo,
      recarregarArmaFogo: CombatHud.#onRecarregarArmaFogo,
      recargaRapida: CombatHud.#onRecargaRapida,
      repararArmaFogo: CombatHud.#onRepararArmaFogo,
      falhaPolvora: CombatHud.#onFalhaPolvora,
      bloqueioGunFu: CombatHud.#onBloqueioGunFu,
      usarFerramenta: CombatHud.#onUsarFerramenta,
      prestarAjuda: CombatHud.#onPrestarAjuda,
      desarmeDistancia: CombatHud.#onDesarmeDistancia,
      flechadaJoelho: CombatHud.#onFlechadaJoelho,
      // v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86).
      ataqueOportuno: CombatHud.#onAtaqueOportuno,
      atrasarIniciativa: CombatHud.#onAtrasarIniciativa,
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
      preparar: CombatHud.#onPreparar,
      sacarArma: CombatHud.#onSacarArma,
      recuar: CombatHud.#onRecuar,
      evadir: CombatHud.#onEvadir,
      anularTecnica: CombatHud.#onAnularTecnica,
      defenderComTecnica: CombatHud.#onDefenderComTecnica,
      manobraEspecial: CombatHud.#onManobraEspecial,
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
      subAbaModos: CombatHud.#onSubAbaModos,
      subAbaEquipamentos: CombatHud.#onSubAbaEquipamentos,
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
      dividirCachorro: CombatHud.#onDividirCachorro
      // v3.5.0 — sem ação manual de condição/Agarrar no HUD:
      // condição só pelo token; Agarrar fica com a mesa.
    }
  };

  // v2.28.0 — ordem das partes (só apresentação): o que se consulta
  // e usa em todo turno primeiro (recursos, turno, ações, ataques,
  // condições); poderes e modos depois; manobras (a parte mais longa)
  // depois dos usos diretos; o resto condicional no fim; névoa por
  // último (só o mestre). Os renders parciais usam nomes, não posição.
  /** v2.63.0 — Lista única das partes (ordem de apresentação):
   * PARTS e a lista de render completo derivam daqui — nenhuma
   * outra lista de nomes de parte no HUD. */
  static PARTES_HUD = [
    ["recursos", "recursos"], ["acoes", "acoes"],
    ["ataques", "ataques"], ["equipamentos", "equipamentos"], ["modos", "modos"],
    ["rolagens", "rolagens"], ["poderes", "poderes"],
    ["aptidoes", "aptidoes"], ["manobras", "manobras"],
    ["armasFogo", "armas-fogo"], ["ferramentas", "ferramentas"],
    ["kuchiyose", "kuchiyose"], ["kugutsu", "kugutsu"], ["bijuu", "bijuu"],
    ["jinchuuriki", "jinchuuriki"], ["samurai", "samurai"],
    ["nevoa", "nevoa"]
  ];

  /** v2.64.0 — Secundárias nascem recolhidas: o HUD abre no que
   * resolve o turno (topo, ações básicas, ataques, modos,
   * condições e rolagens); catálogos longos ficam a um clique,
   * busca ou favorito. A escolha do jogador persiste em
   * hudApresentacao.abertas/recolhidas. */
  static SECOES_SECUNDARIAS_HUD = new Set([
    "hud-rolagens", "hud-jutsus", "hud-aptidoes", "hud-manobras", "hud-armas-fogo",
    "hud-ferramentas", "hud-kuchiyose", "hud-kugutsu", "hud-bijuu",
    "hud-jinchuuriki", "hud-samurai", "hud-nevoa"
  ]);

  static PARTS = Object.fromEntries(CombatHud.PARTES_HUD.map(([id, arquivo]) =>
    [id, { template: `systems/shinobi-no-sho/templates/hud/${arquivo}.hbs` }]));

  static TODAS_PARTES_HUD = CombatHud.PARTES_HUD.map(([id]) => id);

  /** v3.3.0 — Só a vista aberta é montada (aba+divisão, fluxo-uso);
   * a parte "acoes" (defesas) nunca monta — defesa vive no card de
   * chat. Busca monta só as partes cujo índice casa o termo
   * (partesParaBuscaHud), nunca todas; limpar a busca não desmonta
   * nada (só refiltra e o registro de montadas volta p/ a vista). */
  static partesDaAbaHud(aba, { busca = "", atributo = null, ehMestre = false,
    divisao = "ataque", indiceBusca = null } = {}) {
    if (busca) return partesParaBuscaHud(busca, indiceBusca ?? {});
    return partesParaVistaHud(aba, { atributo, ehMestre, divisao });
  }

  /* --- v2.68.0 — Padrões lembrados dos selects por ator ---
   * Flag "hudPadroes" {selects:{chave:valor}} + memória da sessão
   * (mesma filosofia da apresentação/favoritos). */
  static _padroesMemoria = new Map();
  static lerPadroesHud(actor) {
    const chave = CombatHud._chaveAtorHud(actor);
    if (CombatHud._padroesMemoria.has(chave)) {
      return sanitizarPadroesHud(CombatHud._padroesMemoria.get(chave));
    }
    const bruto = actor?.getFlag?.("shinobi-no-sho", "hudPadroes")
      ?? actor?.flags?.["shinobi-no-sho"]?.hudPadroes ?? null;
    return sanitizarPadroesHud(bruto);
  }
  static async salvarPadraoSelectHud(actor, chaveSelect, valor) {
    if (!chaveSelect) return { persistiu: false };
    const atual = CombatHud.lerPadroesHud(actor);
    atual.selects[chaveSelect] = String(valor ?? "");
    CombatHud._padroesMemoria.set(CombatHud._chaveAtorHud(actor), atual);
    if (!actor?.setFlag) return { persistiu: false };
    try {
      await actor.setFlag("shinobi-no-sho", "hudPadroes", atual);
      return { persistiu: true };
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao salvar padrão do HUD (fica em memória)", erro);
      return { persistiu: false };
    }
  }

  /** Instância única aberta (ou null). */
  static instance = null;

  /* --- v2.62.0 — Apresentação persistente (incremento 6) ---
   * Seções recolhidas + modo compacto por ator, em flag
   * "hudApresentacao" {recolhidas: [chaves], compacto: bool}.
   * Chave de seção: classe hud-* + título normalizado (ex.:
   * "hud-manobras:manobras"); grupo de Manobras: "manobras:<grupo>"
   * (o texto do h3, como no mapa legado). Sem permissão de escrita
   * na flag, o estado vive em memória nesta sessão — nunca quebra
   * abrir/usar o HUD (mesma filosofia dos favoritos, v2.58.0). */
  static _apresentacaoMemoria = new Map();

  static _chaveAtorHud(actor) {
    return actor?.id ?? actor?.uuid ?? actor?.name ?? "?";
  }

  static sanitizarApresentacaoHud(bruto) {
    const recolhidas = Array.isArray(bruto?.recolhidas)
      ? [...new Set(bruto.recolhidas.filter((c) => typeof c === "string" && c).map(String))]
      : [];
    const abertas = Array.isArray(bruto?.abertas)
      ? [...new Set(bruto.abertas.filter((c) => typeof c === "string" && c).map(String))]
      : [];
    return { recolhidas, abertas, compacto: !!bruto?.compacto };
  }

  /** Apresentação do ator: memória da sessão (fallback/espelho) ou flag. */
  static lerApresentacaoHud(actor) {
    const chave = CombatHud._chaveAtorHud(actor);
    if (CombatHud._apresentacaoMemoria.has(chave)) {
      return CombatHud.sanitizarApresentacaoHud(CombatHud._apresentacaoMemoria.get(chave));
    }
    const bruto = actor?.getFlag?.("shinobi-no-sho", "hudApresentacao")
      ?? actor?.flags?.["shinobi-no-sho"]?.hudApresentacao ?? null;
    return CombatHud.sanitizarApresentacaoHud(bruto);
  }

  /**
   * Grava a apresentação: memória sempre (sessão não perde o
   * estado), flag quando houver permissão. Retorna se persistiu.
   */
  static async salvarApresentacaoHud(actor, apresentacao) {
    const limpa = CombatHud.sanitizarApresentacaoHud(apresentacao);
    CombatHud._apresentacaoMemoria.set(CombatHud._chaveAtorHud(actor), limpa);
    if (!actor?.setFlag) return { apresentacao: limpa, persistiu: false };
    try {
      await actor.setFlag("shinobi-no-sho", "hudApresentacao", limpa);
      return { apresentacao: limpa, persistiu: true };
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao salvar apresentação do HUD (fica em memória)", erro);
      return { apresentacao: limpa, persistiu: false };
    }
  }

  /** Alterna uma seção/grupo recolhido e persiste (nunca lança). */
  static async alternarRecolhidaHud(actor, chaveSecao, base = null, padraoRecolhida = false) {
    const atual = CombatHud.sanitizarApresentacaoHud(base ?? CombatHud.lerApresentacaoHud(actor));
    const recolhidas = new Set(atual.recolhidas);
    const abertas = new Set(atual.abertas);
    let recolhida;
    if (padraoRecolhida) {
      if (abertas.has(chaveSecao)) { abertas.delete(chaveSecao); recolhida = true; }
      else { abertas.add(chaveSecao); recolhida = false; }
      recolhidas.delete(chaveSecao);
    } else {
      if (recolhidas.has(chaveSecao)) recolhidas.delete(chaveSecao);
      else recolhidas.add(chaveSecao);
      abertas.delete(chaveSecao);
      recolhida = recolhidas.has(chaveSecao);
    }
    const resultado = await CombatHud.salvarApresentacaoHud(actor,
      { ...atual, recolhidas: [...recolhidas], abertas: [...abertas] });
    return { ...resultado, recolhida };
  }

  /** Liga/desliga o modo compacto e persiste (nunca lança). */
  static async definirCompactoHud(actor, compacto, base = null) {
    const atual = CombatHud.sanitizarApresentacaoHud(base ?? CombatHud.lerApresentacaoHud(actor));
    return CombatHud.salvarApresentacaoHud(actor, { ...atual, compacto: !!compacto });
  }

  /** v2.62.0 — Ícone por seção: reusa assets/design/icone-*.svg da
   * ficha onde existe; genérico (principal) onde não — TODO arte
   * dedicada p/ ações/ataques/condições/modos/manobras/samurai/
   * bijuu/jinchuuriki/névoa (sem arte nova pesada neste incremento). */
  static ICONES_SECAO_HUD = {
    "hud-jutsus": "icone-poderes.svg",
    "hud-aptidoes": "icone-aptidoes.svg",
    "hud-kuchiyose": "icone-kuchiyose.svg",
    "hud-kugutsu": "icone-kugutsu.svg",
    "hud-ferramentas": "icone-equipamentos.svg",
    "hud-armas-fogo": "icone-equipamentos.svg",
    "hud-bijuu": "icone-cla.svg",
    "hud-jinchuuriki": "icone-cla.svg"
  };

  static iconeSecaoHud(classeSecao) {
    const arquivo = CombatHud.ICONES_SECAO_HUD[classeSecao] ?? "icone-principal.svg";
    return `systems/shinobi-no-sho/assets/design/${arquivo}`;
  }

  /** v2.62.0 — Chips do filtro por custo de ação (LB p. 254–255;
   * ids/rótulos de GRUPOS_ACAO, config.mjs, + "Todas"). */
  static FILTROS_ACAO_HUD = [{ id: "todas", nome: "Todas" },
    ...GRUPOS_ACAO.map((g) => ({ id: g.id, nome: g.nome }))];

  /** v2.65.0 — Abas do HUD compacto (prévia aprovada): tipos de
   * ação numa linha + Modos. Sem Favoritos/Rolagens/Condições/
   * Aptidões como aba: favorito sobe p/ o topo da aba dele,
   * rolagens vivem nos atributos clicáveis da info, condições
   * ativas são informação e aptidão entra pelo custo dela.
   * v2.75.0 — aba Livre fora (pedido Ricardo: técnicas livres
   * eram Kinobori/Tadayou, já fora do HUD; aptidões de uso
   * livre vivem em Modos). Botão de custo só livre cai na
   * Padrão (abaDoBotaoHud), sem sumir do painel. */
  static ABAS_HUD = [
    { id: "padrao", nome: "Padrão" }, { id: "movimento", nome: "Movimento" },
    { id: "parcial", nome: "Parcial" }, { id: "completa", nome: "Completa" },
    { id: "equipamentos", nome: "Equipamentos" },
    { id: "modos", nome: "Modos" }
  ];

  /** v3.3.0 — Aba/divisão de um botão pela classificação do
   * descritor (automacao.mjs, via snsId) quando o item tem
   * identidade; senão dataset data-hud-* + listas conhecidas
   * (fluxo-uso classificarItemHud).
   * null = fora da lista comum (defesa/passiva/controle/fora-do-HUD). */
  static abaDoBotaoHud({ acao = "", dataset = {}, secao = "", custos = [] } = {}) {
    return classificarItemHud({ acao, dataset, secao, custos }).aba;
  }


  /**
   * v2.62.0 — Controles que NÃO são ação de turno (marcadores,
   * condições, recursos, status, configuração do mestre): o filtro
   * por custo não os esconde nem os marca — filtrar é lembrar a
   * economia de ação, não travar o HUD (Argon).
   */
  /** v2.94.0 — Divisões das abas Padrão/Movimento (pedido Ricardo,
   * mesma lógica das subabas de Modos): Manobras (ataques, manobras,
   * ações e aptidões) × Poder (efeitos de poder/jutsu usáveis).
   * Classifica por ação/seção, nunca pelo nome; busca varre as duas. */
  static divisaoBotaoHud({ acao = "", dataset = {}, secao = "" } = {}) {
    return classificarItemHud({ acao, dataset, secao }).divisao;
  }

  static caminhoBuscaHud({ acao = "", dataset = {}, secao = "", grupo = "" } = {}) {
    const classe = classificarItemHud({ acao, dataset, secao });
    const nomeAba = CombatHud.ABAS_HUD.find((a) => a.id === classe.aba)?.nome ?? "";
    const nomeDivisao = { ataque: "Ataque", manobras: "Manobras", poder: "Poder" }[classe.divisao] ?? "";
    const nomeGrupo = { manobra: "Manobra", poder: "Poder", aptidao: "Aptidão",
      armas: "Armas", utilitarios: "Utilitários", consumiveis: "Consumíveis" }[grupo || dataset.hudGrupo || classe.grupoEquipamento || classe.grupoModo] ?? "";
    return [nomeAba, nomeGrupo || nomeDivisao]
      .filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(" › ");
  }

  static ACOES_SEM_FILTRO_HUD = new Set([
    "ajustarSangrando", "sofrerSangramento", "defenderEsquiva",
    "rollAtributo", "rollPericia", "rollHabilidade", "rollSocial",
    "ajustarRecurso", "descansar", "nevoaRegiao"
  ]);

  /**
   * v2.62.0 — Custos já declarados no código/livro p/ botões sem
   * data-custo-acao nem grupo de Manobras: defesas são reação
   * (LB p. 254–256; Antecipar também ação livre, LB p. 266–267),
   * Kawarimi é ação defensiva (LB p. 123–125), Recarga Rápida é
   * livre (GAS p. 57), Invocar é Padrão (LB p. 224–232), conectar
   * fios é parcial e desconectar é livre (H2 p. 85–86), Impedir
   * Selos/Seguir Passo são parciais (rótulo do botão). O resto sem
   * custo declarado NÃO ganha custo inventado: fica visível e
   * marcado "sem custo declarado" durante o filtro.
   */
  static CUSTOS_ACAO_CONHECIDOS_HUD = {
    defenderBloqueio: ["reacao"], defenderAntecipar: ["reacao", "livre"],
    defenderEsquivaRisco: ["reacao"], usarKawarimi: ["reacao"],
    recargaRapida: ["livre"], invocar: ["padrao"],
    conectarMarionete: ["parcial"], desconectarMarionete: ["livre"],
    impedirSelos: ["parcial"], seguirPasso: ["parcial"]
  };

  /** Custos citados num texto ("Padrão", "Parcial / Movimento",
   * "Ação de Movimento", "Reação") — ids de GRUPOS_ACAO. */
  static custosAcaoDoTexto(texto) {
    const t = CombatHud.normalizarBuscaHud(texto);
    if (!t) return [];
    const custos = [];
    if (/\bpadrao\b/.test(t)) custos.push("padrao");
    if (/\bmovimento\b/.test(t)) custos.push("movimento");
    if (/\bparcial\b/.test(t)) custos.push("parcial");
    if (/\bcompleta\b/.test(t)) custos.push("completa");
    if (/\blivre\b/.test(t)) custos.push("livre");
    if (/\breacao\b/.test(t)) custos.push("reacao");
    return custos;
  }

  /**
   * Custos conhecidos de um botão, das fontes já exibidas:
   * data-custo-acao, data-acao (ids de Manobras), grupo h3 de
   * Manobras, selo .hud-custo, custo da linha (.item-custo, só o
   * começo — o resto é fonte), custo no próprio rótulo
   * ("(ação parcial)") e o mapa de custos declarados acima.
   */
  static custosAcaoBotaoHud({ acao = "", dataset = {}, textoBotao = "",
    textoCusto = "", textoLinhaCusto = "", grupo = "" } = {}) {
    // Item catalogado (snsId): custo do descritor de automacao.mjs,
    // sem regex sobre selo/rótulo/grupo (P1-7). Custos alternativos
    // estruturados do dataset (manobra) somam; texto só p/ legado.
    const doDescritor = custosDescritorHud(dataset?.snsId);
    if (doDescritor !== null) {
      const custos = new Set(doDescritor);
      for (const c of String(dataset?.custosAcao ?? "").split(/[\s,]+/)) {
        if (GRUPOS_ACAO.some((g) => g.id === c)) custos.add(c);
      }
      if (GRUPOS_ACAO.some((g) => g.id === dataset?.acao)) custos.add(dataset.acao);
      return [...custos];
    }
    const custos = new Set(CombatHud.CUSTOS_ACAO_CONHECIDOS_HUD[acao] ?? []);
    for (const c of CombatHud.custosAcaoDoTexto(dataset?.custoAcao)) custos.add(c);
    // v2.68.0 — manobra única com custo alternativo (data-custos-acao
    // = "padrao movimento"): aparece em cada aba do custo dela.
    for (const c of String(dataset?.custosAcao ?? "").split(/[\s,]+/)) {
      if (GRUPOS_ACAO.some((g) => g.id === c)) custos.add(c);
    }
    if (GRUPOS_ACAO.some((g) => g.id === dataset?.acao)) custos.add(dataset.acao);
    for (const c of CombatHud.custosAcaoDoTexto(grupo)) custos.add(c);
    for (const c of CombatHud.custosAcaoDoTexto(textoCusto)) custos.add(c);
    for (const c of CombatHud.custosAcaoDoTexto(String(textoLinhaCusto).split("·")[0])) custos.add(c);
    // Rótulo: só a frase de custo entre parênteses/antes do selo,
    // p/ não ler custo de nota longa ("...sem gastar ação padrão").
    const rotulo = CombatHud.normalizarBuscaHud(textoBotao);
    const frase = rotulo.match(/\(([^)]*acao[^)]*)\)/)?.[1]
      ?? rotulo.match(/\bacao (?:de )?(padrao|movimento|parcial|completa|livre)\b/)?.[0] ?? "";
    for (const c of CombatHud.custosAcaoDoTexto(frase)) custos.add(c);
    return [...custos];
  }

  /**
   * Botão passa no filtro? "Todas" passa tudo; custo conhecido
   * precisa casar; sem custo declarado passa e é marcado (opção
   * menos enganosa: esconder o desconhecido fingiria que ele não
   * custa a ação filtrada — e travaria o uso, contra o Argon).
   */
  static correspondeFiltroAcaoHud(custos, filtro) {
    if (!filtro || filtro === "todas") return true;
    if (!custos?.length) return true;
    return custos.includes(filtro);
  }

  /** v2.62.0 — Recurso extra: Shift+clique ajusta ±5 (clamp no ator). */
  static deltaRecursoHud(delta, shiftKey = false) {
    const base = Number(delta) || 0;
    return shiftKey ? base * 5 : base;
  }

  /** Apresentação atual (flag hudApresentacao ou memória da sessão;
   * grupos de Manobras são chaves "manobras:<grupo>" na mesma lista). */
  _apresentacaoAtual() {
    return CombatHud.lerApresentacaoHud(this.actor);
  }

  async _alternarRecolhida(chaveSecao, padraoRecolhida = false) {
    const base = this._apresentacaoAtual();
    await CombatHud.alternarRecolhidaHud(this.actor, chaveSecao, base, padraoRecolhida);
    this._ligarApresentacaoHud();
    this.aplicarBuscaHud();
  }

  async _alternarCompacto() {
    const base = this._apresentacaoAtual();
    await CombatHud.definirCompactoHud(this.actor, !base.compacto, base);
    this._ligarApresentacaoHud();
  }

  /**
   * v2.62.0 — Aplica a apresentação ao DOM (cada render, inclusive
   * parcial): compacto na raiz (só classe — nenhuma declaração de
   * position/display/margin/width na raiz, regra do bug v2.44.3),
   * ícone + botão recolher/expandir em cada h2 de seção (exceto
   * recursos/nome e turno), conteúdo recolhido por classe (a
   * busca/filtro suspende via .hud-apresentacao-suspensa no CSS),
   * grupos h3 de Manobras e chips de filtro/botão compacto.
   */
  _ligarApresentacaoHud() {
    const el = this.element;
    if (!el) return;
    const apres = this._apresentacaoAtual();
    const recolhidas = new Set(apres.recolhidas);
    const abertas = new Set(apres.abertas);
    if (apres.compacto) el.classList.add("hud-compacto");
    else el.classList.remove("hud-compacto");
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    for (const secao of el.querySelectorAll("section")) {
      if (secao.classList.contains("window-content")) continue;
      if (secao.classList.contains("hud-recursos")) continue;
      const titulo = secao.querySelector(":scope > h2");
      if (!titulo) continue;
      const classe = String(secao.className ?? "").split(/\s+/)
        .find((c) => c.startsWith("hud-")) ?? "hud-secao";
      const nome = (secao.getAttribute?.("aria-label")
        || (titulo.textContent ?? "").replace(/[▾▸]/g, "")).trim();
      const chave = `${classe}:${CombatHud.normalizarBuscaHud(nome)}`;
      secao.dataset.snsSecaoChave = chave;
      if (!titulo.querySelector(".hud-secao-icone")) {
        const icone = document.createElement("img");
        icone.className = "hud-secao-icone";
        icone.setAttribute("src", CombatHud.iconeSecaoHud(classe));
        icone.setAttribute("alt", "");
        icone.setAttribute("aria-hidden", "true");
        titulo.appendChild(icone);
      }
      let botao = titulo.querySelector(".hud-secao-alternar");
      if (!botao) {
        botao = document.createElement("button");
        botao.type = "button";
        botao.className = "hud-secao-alternar";
        botao.addEventListener("click", (event) => {
          event.preventDefault();
          void this._alternarRecolhida(botao.dataset.chave, botao.dataset.padraoRecolhida === "1");
        });
        titulo.appendChild(botao);
      }
      botao.dataset.chave = chave;
      const padraoRecolhida = CombatHud.SECOES_SECUNDARIAS_HUD.has(classe);
      botao.dataset.padraoRecolhida = padraoRecolhida ? "1" : "0";
      secao.classList.toggle("hud-secao-secundaria", padraoRecolhida);
      const recolhida = padraoRecolhida ? !abertas.has(chave) : recolhidas.has(chave);
      botao.textContent = recolhida ? "▸" : "▾";
      botao.setAttribute("aria-expanded", recolhida ? "false" : "true");
      const rotulo = loc(recolhida ? "SHINOBI.ExpandirSecao" : "SHINOBI.RecolherSecao",
        recolhida ? "Expandir seção" : "Recolher seção");
      botao.setAttribute("aria-label", nome ? `${rotulo}: ${nome}` : rotulo);
      botao.title = botao.getAttribute("aria-label");
      for (let irmao = titulo.nextElementSibling; irmao; irmao = irmao.nextElementSibling) {
        if (recolhida) irmao.classList.add("hud-recolhido-conteudo");
        else irmao.classList.remove("hud-recolhido-conteudo");
      }
    }
    this._ligarColapsoManobras(apres);
    this._ligarFiltroCompacto(apres);
    this._restaurarDetalhesHud();
  }

  /** v2.64.1 — <details> do HUD (Rolagens etc.) mantêm aberto/
   * fechado entre renders: favoritar grava flag no ator, o render
   * completo voltava Perícias ao padrão recolhido. Busca/filtro
   * abrem por conta própria e não gravam a escolha. */
  _restaurarDetalhesHud() {
    const el = this.element;
    if (!el) return;
    this._detalhesHud ??= new Map();
    for (const det of el.querySelectorAll("details")) {
      const chave = det.querySelector(":scope > summary")?.textContent?.trim();
      if (!chave) continue;
      if (this._detalhesHud.has(chave)) det.open = this._detalhesHud.get(chave);
      if (!det.dataset.snsDetalhe) {
        det.dataset.snsDetalhe = "1";
        det.addEventListener("toggle", () => {
          if (!this._buscaHud && (this._filtroAcaoHud ?? "todas") === "todas")
            this._detalhesHud.set(chave, det.open);
        });
      }
    }
  }

  /**
   * Grupos h3 de Manobras na mesma persistência (chave
   * "manobras:<grupo>"). Mantém o hidden nos irmãos do v2.41.0 —
   * a busca já sabe suspender/restaurar esse colapso.
   */
  _ligarColapsoManobras(apres = null) {
    const secao = this.element?.querySelector(".hud-manobras");
    if (!secao) return;
    const recolhidas = new Set((apres ?? this._apresentacaoAtual()).recolhidas);
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    for (const titulo of secao.querySelectorAll(":scope > h3")) {
      const grupo = titulo.dataset.grupo
        || (titulo.textContent ?? "").replace(/[▾▸]/g, "").trim();
      if (!grupo) continue;
      titulo.dataset.grupo = grupo;
      titulo.classList.add("hud-grupo-titulo");
      let botao = titulo.querySelector(".hud-grupo-alternar");
      if (!botao) {
        botao = document.createElement("button");
        botao.type = "button";
        botao.className = "hud-grupo-alternar";
        botao.addEventListener("click", (event) => {
          event.preventDefault();
          void this._alternarRecolhida(`manobras:${grupo}`);
        });
        titulo.appendChild(botao);
      }
      const recolhido = recolhidas.has(`manobras:${grupo}`);
      for (let irmao = titulo.nextElementSibling;
        irmao && irmao.tagName !== "H3"; irmao = irmao.nextElementSibling) {
        irmao.hidden = recolhido;
      }
      botao.textContent = recolhido ? "▸" : "▾";
      botao.setAttribute("aria-expanded", recolhido ? "false" : "true");
      const rotulo = loc(recolhido ? "SHINOBI.ExpandirSecao" : "SHINOBI.RecolherSecao",
        recolhido ? "Expandir seção" : "Recolher seção");
      botao.setAttribute("aria-label", `${rotulo}: ${grupo}`);
      botao.title = botao.getAttribute("aria-label");
    }
  }

  /**
   * v2.62.0 — Faixa de chips do filtro por custo + botão compacto
   * (topo, parte "recursos"): chip ativo com aria-pressed e ✓
   * (nunca só cor); clicar de novo no ativo volta p/ "Todas".
   * Filtro é apresentação: não gasta nem trava ação nenhuma.
   */
  _ligarFiltroCompacto(apres = null) {
    const el = this.element;
    if (!el) return;
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    const faixa = el.querySelector("[data-hud-filtro-acao]");
    if (faixa) {
      const focado = faixa.contains?.(globalThis.document?.activeElement)
        ? globalThis.document.activeElement?.dataset?.filtroAcao : null;
      faixa.replaceChildren();
      faixa.setAttribute("aria-label",
        loc("SHINOBI.Hud.FiltroAcao", "Filtrar por custo de ação"));
      for (const filtro of CombatHud.FILTROS_ACAO_HUD) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "hud-filtro-chip";
        chip.dataset.filtroAcao = filtro.id;
        const ativo = (this._filtroAcaoHud ?? "todas") === filtro.id;
        chip.setAttribute("aria-pressed", ativo ? "true" : "false");
        chip.textContent = ativo && filtro.id !== "todas" ? `${filtro.nome} ✓` : filtro.nome;
        chip.addEventListener("click", () => {
          this._filtroAcaoHud = ativo && filtro.id !== "todas" ? "todas" : filtro.id;
          this._ligarFiltroCompacto();
          this.aplicarBuscaHud();
          const novo = faixa.querySelector(`[data-filtro-acao="${this._filtroAcaoHud}"]`);
          novo?.focus?.();
        });
        faixa.appendChild(chip);
        if (focado && focado === filtro.id) chip.focus?.();
      }
    }
    const botaoCompacto = el.querySelector("[data-hud-compacto]");
    if (botaoCompacto) {
      const compacto = !!(apres ?? this._apresentacaoAtual()).compacto;
      botaoCompacto.setAttribute("aria-pressed", compacto ? "true" : "false");
      const rotulo = loc("SHINOBI.Hud.Compacto", "Compacto");
      botaoCompacto.textContent = compacto ? `${rotulo} ✓` : rotulo;
      botaoCompacto.title = loc("SHINOBI.Hud.CompactoDica",
        "Modo compacto: seções e botões mais densos (alvo mínimo 24px)");
      if (!botaoCompacto.dataset.snsCompacto) {
        botaoCompacto.dataset.snsCompacto = "1";
        botaoCompacto.addEventListener("click", () => { void this._alternarCompacto(); });
      }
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

  /** v2.58.0 — Termo da busca do HUD (instância; render parcial não apaga). */
  _buscaHud = "";
  _buscaFocada = false;

  /** v2.62.0 — Filtro por custo de ação (instância; "todas" = sem filtro). */
  _filtroAcaoHud = "todas";
  /** v2.65.0 — Estado único da view: aba × atributo × busca. */
  _abaHud = "padrao"; // v2.66.1 abre na Padrao (painel nao vazio)
  _atributoHud = null;
  _abaAntesBuscaHud = null;
  _antesBuscaHud = null;
  /** v2.68.0 — gaveta de condições aberta + partes já montadas. */
  _partesMontadasHud = new Set();

  /**
   * v2.59.0 — Estado de rodada/cena persistente em flag do ator
   * (estado-combate.mjs): fechar o HUD não apaga, mestre vê, outro
   * cliente sincroniza. Acessores mantêm os nomes antigos; toda
   * escrita agenda gravação (debounce) na flag.
   */
  _estado = estadoCombatePadrao();
  _alvosSet = null;
  _salvarEstadoTimer = null;
  _estadoPendente = false;
  get _est() { return this._estado ??= estadoCombatePadrao(); }
  get _ultimaRodada() { return this._est.round; }
  set _ultimaRodada(v) { this._est.round = v; this._agendarSalvarEstado(); }
  get alvosLocalizados() {
    if (!this._alvosSet) {
      this._alvosSet = new Set(this._est.alvosLocalizados ?? []);
      const hud = this, conjunto = this._alvosSet;
      const sincronizar = () => { hud._estado.alvosLocalizados = [...conjunto]; hud._agendarSalvarEstado(); };
      const add = conjunto.add.bind(conjunto), del = conjunto.delete.bind(conjunto), clear = conjunto.clear.bind(conjunto);
      conjunto.add = (v) => { const r = add(v); sincronizar(); return r; };
      conjunto.delete = (v) => { const r = del(v); sincronizar(); return r; };
      conjunto.clear = () => { clear(); sincronizar(); };
    }
    return this._alvosSet;
  }
  set alvosLocalizados(v) {
    this._alvosSet = null;
    this._est.alvosLocalizados = [...(v ?? [])];
    this._agendarSalvarEstado();
  }
  get kawarimiUsado() { return this._est.kawarimiUsado; }
  set kawarimiUsado(v) { this._est.kawarimiUsado = v; this._agendarSalvarEstado(); }
  get hachimonUsosNaCena() { return this._est.hachimonUsosNaCena; }
  set hachimonUsosNaCena(v) { this._est.hachimonUsosNaCena = v; this._agendarSalvarEstado(); }
  get hachimonFechadoEm() { return this._est.hachimonFechadoEm; }
  set hachimonFechadoEm(v) { this._est.hachimonFechadoEm = v; this._agendarSalvarEstado(); }
  get recargasRapidas() { return this._est.recargasRapidas; }
  set recargasRapidas(v) { this._est.recargasRapidas = v; this._agendarSalvarEstado(); }
  get utilitaristaUsado() { return this._est.utilitaristaUsado; }
  set utilitaristaUsado(v) { this._est.utilitaristaUsado = v; this._agendarSalvarEstado(); }
  get ataqueOportunoUsado() { return this._est.ataqueOportunoUsado; }
  set ataqueOportunoUsado(v) { this._est.ataqueOportunoUsado = v; this._agendarSalvarEstado(); }
  get fintarUsada() { return this._est.fintarUsada; }
  set fintarUsada(v) { this._est.fintarUsada = v; this._agendarSalvarEstado(); }
  get modoInvestida() { return this._est.modoInvestida; }
  set modoInvestida(v) { this._est.modoInvestida = v; this._agendarSalvarEstado(); }
  get penalidadeInvestida() { return this._est.penalidadeInvestida; }
  set penalidadeInvestida(v) { this._est.penalidadeInvestida = v; this._agendarSalvarEstado(); }
  get concentracaoEremita() { return this._est.concentracaoEremita; }
  set concentracaoEremita(v) { this._est.concentracaoEremita = v; this._agendarSalvarEstado(); }

  _agendarSalvarEstado() {
    if (!this.actor) return;
    this._estadoPendente = true;
    clearTimeout(this._salvarEstadoTimer);
    this._salvarEstadoTimer = setTimeout(() => { void this._salvarEstado(); }, 200);
  }
  async _salvarEstado() {
    // v3.3.0 — pendente só limpa DEPOIS de gravar: sincronização da
    // flag durante a gravação não atropela o estado novo.
    if (!this.actor) { this._estadoPendente = false; return; }
    const gravou = await gravarEstadoCombate(this.actor, this._estado);
    if (gravou) this._estadoPendente = false;
  }
  _carregarEstado() {
    this._estado = lerEstadoCombate(this.actor);
    this._alvosSet = null;
    const combate = globalThis.game?.combat ?? null;
    if (combate?.active && (this._estado.combatId !== combate.id || this._estado.round !== combate.round)) {
      resetarRodadaEstado(this._estado, combate.round, combate.id);
      this._agendarSalvarEstado();
    }
  }
  /** Outro cliente gravou a flag: relê (sem atropelar gravação pendente). */
  _sincronizarEstadoDaFlag() {
    if (!this.actor || this._estadoPendente) return;
    const daFlag = lerEstadoCombate(this.actor);
    if (JSON.stringify(daFlag) !== JSON.stringify(this._estado)) {
      this._estado = daFlag; this._alvosSet = null;
    }
  }

  /** v2.20.0 — "Queimar calorias" (Corpulência, LB p. 150–151): pagar o custo de chakra da técnica em Vitalidade (2 Vit = 1 chakra). Escolha da sessão; o débito vive em ShinobiItem.usar(). */
  queimarCalorias = false;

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

  /** v2.57.0 — Atalho registrável (Configure Controls): Alt+H abre/fecha. */
  static registrarAtalho() {
    if (!globalThis.game?.keybindings?.register) return false;
    game.keybindings.register("shinobi-no-sho", "toggleCombatHud", {
      name: "SHINOBI.Hud.AtalhoNome",
      hint: "SHINOBI.Hud.AtalhoNota",
      editable: [{ key: "KeyH", modifiers: ["Alt"] }],
      onDown: () => { void CombatHud.alternarPorAtalho(); return true; },
      restricted: false,
      precedence: globalThis.CONST?.KEYBINDING_PRECEDENCE?.NORMAL
    });
    return true;
  }

  static async alternarPorAtalho() {
    return CombatHud.alternarPeloControleCena(!CombatHud.instance?.rendered);
  }

  /** Ações do HUD que podem virar macro sem depender de formulário aberto. */
  static ACOES_HOTBAR = new Set([
    "atacarArma", "atacarCC", "atacarCD", "fintar", "manobraEspecial",
    "modo", "usarJutsu", "usarEfeitoClaHijutsu",
    "usarEfeitoPk", "usarEfeitoTamanho", "usarAptidaoCombate",
    "mirarApurada", "refazerIniciativa", "cambalhota",
    "dispararArmaFogo", "recarregarArmaFogo", "usarFerramenta",
    "defenderEsquiva", "defenderBloqueio", "defenderAntecipar", "defenderEsquivaRisco",
    "usarKawarimi", "rollAtributo", "rollPericia",
    "rollHabilidade", "rollSocial",
    "lutarDefensiva", "defesaTotal", "equiparArmaHud", "abrirItemHud"
  ]);

  static payloadAcaoHotbar({ actor, item = null, acao, dataset = {}, label = "", img = "" } = {}) {
    if (!actor?.uuid || !CombatHud.ACOES_HOTBAR.has(acao)) return null;
    const dados = {};
    for (const [k, v] of Object.entries(dataset ?? {})) {
      if (k !== "action" && v !== undefined && v !== null) dados[k] = String(v);
    }
    return {
      type: "ShinobiHudAction", actorUuid: actor.uuid,
      itemUuid: item?.uuid ?? null, acao, dataset: dados,
      label: label || item?.name || acao, img: img || item?.img || actor.img || ""
    };
  }

  static async executarAcaoHotbar(payload = {}) {
    const actor = payload.actorUuid && typeof globalThis.fromUuid === "function"
      ? await globalThis.fromUuid(payload.actorUuid) : null;
    if (!actor || !CombatHud.ACOES_HOTBAR.has(payload.acao)) {
      ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarInvalida")
        ?? "A macro do HUD não encontrou o personagem ou a ação.");
      return false;
    }
    if (payload.itemUuid) {
      const item = typeof globalThis.fromUuid === "function"
        ? await globalThis.fromUuid(payload.itemUuid) : null;
      if (!item || item.parent?.id !== actor.id) {
        ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarItemAusente")
          ?? "O item desta macro não está mais no personagem.");
        return false;
      }
    }
    // v3.3.0 — macro/hotbar também respeita o gate dono/mestre.
    if (!podeControlarHud(actor, globalThis.game?.user)) {
      ui.notifications?.warn("Você não controla este personagem: a macro não executou.");
      return false;
    }
    const token = (globalThis.canvas?.tokens?.controlled ?? [])
      .find((t) => t?.actor?.id === actor.id) ?? null;
    const hud = await CombatHud.show(actor, { token });
    const handler = CombatHud.DEFAULT_OPTIONS.actions[payload.acao];
    const target = {
      dataset: { ...(payload.dataset ?? {}), action: payload.acao },
      closest: () => null, querySelector: () => null
    };
    await handler.call(hud, { shiftKey: false, semDialogoUso: !!payload.rapido, preventDefault() {} }, target);
    return true;
  }

  /** v2.58.0 — Teto da faixa de favoritos (avisando, sem travar o resto). */
  static MAX_FAVORITOS_HUD = 8;

  /** v2.58.0 — Normaliza p/ busca: sem acento, sem caixa, espaços únicos. */
  static normalizarBuscaHud(texto) {
    return String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/\s+/g, " ").trim();
  }

  /** v2.58.0 — Todos os termos da busca aparecem no texto (sem acento). */
  static correspondeBuscaHud(texto, termo) {
    const busca = CombatHud.normalizarBuscaHud(termo);
    if (!busca) return true;
    const alvo = CombatHud.normalizarBuscaHud(texto);
    return busca.split(" ").every((t) => alvo.includes(t));
  }

  /** v2.58.0 — Dataset limpo p/ favorito: fora flags de ligação e saldo
   * (volátil); custo fica só p/ exibição na faixa. */
  static _datasetFavorito(dataset = {}) {
    const dados = {};
    for (const [k, v] of Object.entries(dataset ?? {})) {
      // snsId fica: é a identidade p/ classificar pelo descritor;
      // os demais sns* são flags de ligação voláteis.
      if (k === "action" || k === "acao" || (k.startsWith("sns") && k !== "snsId") || k.startsWith("saldo")
        || k === "favoritoAcao" || k === "hudAba" || k === "hudAbaAtual"
        || k === "hudAbaBotao" || k === "hudBuscaCaminho" || v === undefined || v === null) continue;
      dados[k] = String(v);
    }
    return dados;
  }

  /** v2.58.0 — Identidade do favorito: ação + dataset sem custo/saldo
   * (custo muda com nível/saldo e não pode duplicar o favorito). */
  static chaveFavoritoHud(favorito = {}) {
    const dados = CombatHud._datasetFavorito(favorito.dataset);
    const partes = Object.keys(dados)
      .filter((k) => !k.startsWith("custo") && k !== "hudGrupo").sort()
      .map((k) => `${k}=${dados[k]}`);
    return [favorito.acao ?? "", ...partes].join("|");
  }

  static _itemPorIdHud(actor, itemId) {
    if (!actor || !itemId) return null;
    return actor.items?.get?.(itemId)
      ?? [...(actor.items ?? [])].find((i) => i.id === itemId) ?? null;
  }

  /** v2.58.0 — Favoritos gravados na flag do ator (saneados/dedup/teto). */
  static lerFavoritosHud(actor) {
    const bruto = actor?.getFlag?.("shinobi-no-sho", "hudFavoritos")
      ?? actor?.flags?.["shinobi-no-sho"]?.hudFavoritos ?? [];
    if (!Array.isArray(bruto)) return [];
    const vistos = new Set();
    const lista = [];
    for (const f of bruto) {
      if (!f || !CombatHud.ACOES_HOTBAR.has(f.acao)) continue;
      if (f.acao === "manobraEspecial" && f.dataset?.manobra === "agarrar") continue;
      const favorito = {
        acao: f.acao, dataset: CombatHud._datasetFavorito(f.dataset),
        label: String(f.label || f.acao), itemUuid: f.itemUuid ?? null,
        img: f.img ?? ""
      };
      const chave = CombatHud.chaveFavoritoHud(favorito);
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      lista.push(favorito);
      if (lista.length >= CombatHud.MAX_FAVORITOS_HUD) break;
    }
    return lista;
  }

  /** v2.58.0 — Órfão: aponta p/ item que não está mais no ator. */
  static favoritoOrfaoHud(actor, favorito = {}) {
    if (!actor) return true;
    const itemId = favorito.dataset?.itemId ?? favorito.dataset?.armaId
      ?? (favorito.itemUuid ? String(favorito.itemUuid).split(".Item.").pop() : null);
    if (!itemId || itemId === favorito.itemUuid) return false;
    return !CombatHud._itemPorIdHud(actor, itemId);
  }

  static favoritosValidosHud(actor) {
    const todos = CombatHud.lerFavoritosHud(actor);
    return {
      validos: todos.filter((f) => !CombatHud.favoritoOrfaoHud(actor, f)),
      orfaos: todos.filter((f) => CombatHud.favoritoOrfaoHud(actor, f))
    };
  }

  static async _salvarFavoritosHud(actor, lista) {
    try {
      await actor.setFlag("shinobi-no-sho", "hudFavoritos", lista);
      return true;
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao salvar favoritos do HUD", erro);
      return false;
    }
  }

  /**
   * v2.58.0 — Favoritar/desfavoritar (estrela, arrastar p/ faixa, ×).
   * Teto de 8: avisa pelo retorno (motivo "limite") e não adiciona —
   * nenhuma outra ação é bloqueada. Órfãos são podados ao salvar.
   */
  static async alternarFavoritoHud(actor, payload = {}, { somenteAdicionar = false } = {}) {
    if (!actor?.uuid || !CombatHud.ACOES_HOTBAR.has(payload.acao)) {
      return { ok: false, motivo: "invalido", favoritos: [] };
    }
    if (payload.actorUuid && payload.actorUuid !== actor.uuid) {
      return { ok: false, motivo: "outro-ator", favoritos: CombatHud.favoritosValidosHud(actor).validos };
    }
    const favorito = {
      acao: payload.acao, dataset: CombatHud._datasetFavorito(payload.dataset),
      label: String(payload.label || payload.acao),
      itemUuid: payload.itemUuid ?? null, img: payload.img ?? ""
    };
    if (CombatHud.favoritoOrfaoHud(actor, favorito)) {
      return { ok: false, motivo: "orfao", favoritos: CombatHud.favoritosValidosHud(actor).validos };
    }
    const atuais = CombatHud.favoritosValidosHud(actor).validos;
    const chave = CombatHud.chaveFavoritoHud(favorito);
    const existe = atuais.some((f) => CombatHud.chaveFavoritoHud(f) === chave);
    if (existe && somenteAdicionar) return { ok: true, jaEra: true, favoritos: atuais };
    let lista;
    if (existe) {
      lista = atuais.filter((f) => CombatHud.chaveFavoritoHud(f) !== chave);
    } else {
      if (atuais.length >= CombatHud.MAX_FAVORITOS_HUD) {
        return { ok: false, motivo: "limite", favoritos: atuais };
      }
      lista = [...atuais, favorito];
    }
    if (!await CombatHud._salvarFavoritosHud(actor, lista)) {
      return { ok: false, motivo: "sem-permissao", favoritos: atuais };
    }
    return { ok: true, adicionado: !existe, removido: existe, favoritos: lista };
  }

  static async criarMacroHotbar(data, slot) {
    let payload = data?.type === "ShinobiHudAction" ? data : null;
    if (!payload && data?.type === "Item" && /^Actor\./.test(data.uuid ?? "")) {
      const item = typeof globalThis.fromUuid === "function"
        ? await globalThis.fromUuid(data.uuid) : null;
      if (item?.parent) payload = CombatHud.payloadAcaoHotbar({
        actor: item.parent, item, acao: "usarJutsu",
        dataset: { itemId: item.id }, label: item.name
      });
    }
    if (!payload) return null;
    const command = `await game.system.shinobi.CombatHud.executarAcaoHotbar(${JSON.stringify(payload)});`;
    let macro = [...(globalThis.game?.macros ?? [])]
      .find((m) => m.name === payload.label && m.command === command);
    if (!macro) {
      macro = await globalThis.Macro.create({
        name: payload.label, type: "script", img: payload.img || undefined,
        command, flags: { "shinobi-no-sho": { hudAction: payload } }
      });
    }
    await game.user.assignHotbarMacro(macro, slot);
    return macro;
  }

  /** hotbarDrop nativo: só intercepta nossa ação/item possuído. */
  static registrarHotbarDrop() {
    if (!globalThis.Hooks?.on) return false;
    Hooks.on("hotbarDrop", (_bar, data, slot) => {
      const nosso = data?.type === "ShinobiHudAction"
        || (data?.type === "Item" && /^Actor\./.test(data.uuid ?? ""));
      if (!nosso) return true;
      void CombatHud.criarMacroHotbar(data, slot).catch((erro) => {
        console.error("Shinobi no Sho | Falha ao criar macro do HUD", erro);
        ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarFalha")
          ?? "Não consegui criar a macro na hotbar.");
      });
      return false;
    });
    return true;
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
      if (CombatHud.instance?.actor?.uuid && CombatHud.instance.actor.uuid === ator.uuid) return;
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

  /** v2.64.0 — Ator atualizado fora do HUD (aplicar dano no chat,
   * ficha, outro cliente): se é o mesmo personagem mas outra
   * instância (base × sintético do token não-vinculado), adota a
   * instância atualizada — senão o HUD re-renderiza lendo a
   * Vitalidade velha da outra instância. Token diferente do HUD
   * não sequestra a exibição. Retorna true se é o ator do HUD. */
  sincronizarAtorAtualizado(actor) {
    if (!actor || !this.actor || actor.id !== this.actor.id) return false;
    const tokenAtualizado = actor.token?.id ?? null;
    if (tokenAtualizado && this._tokenId && tokenAtualizado !== this._tokenId) return false;
    if (actor.uuid && this.actor.uuid && actor.uuid !== this.actor.uuid) {
      this.actor = actor;
      if (tokenAtualizado) this._tokenId = tokenAtualizado;
      this._carregarEstado();
    }
    return true;
  }

  setActor(actor, token = null) {
    // v2.58.0 — busca é do personagem exibido: trocar de ator limpa.
    const chaveAtor = (a) => a?.uuid ?? a?.id ?? null;
    if (chaveAtor(actor) !== chaveAtor(this.actor)) this._buscaHud = "";
    const trocouAtor = chaveAtor(actor) !== chaveAtor(this.actor);
    this.actor = actor ?? null;
    if (trocouAtor) {
      this._carregarEstado();
      // P1-2: DOM montado é do ator anterior — desregistra as partes
      // (a próxima vista/busca re-renderiza em vez de reusar botão
      // obsoleto) e esconde já as seções carimbadas com outro ator.
      this._partesMontadasHud = new Set();
      this._esconderSecoesObsoletasHud();
    }
    // v2.43.2 — token dono do HUD, para fechar quando ator/token é
    // apagado (HUD órfão do teste ao vivo 2026-12-13).
    if (token) this._tokenId = token.id ?? token.document?.id ?? null;
    else if (actor?.token?.id) this._tokenId = actor.token.id;
    // v3.3.0 — trocar de ator re-renderiza só a vista aberta; as
    // demais partes ficam escondidas como obsoletas até remontar.
    if (this.rendered) this.render();
  }

  /** Chave do ator p/ carimbar seção montada (uuid; id de reserva). */
  _chaveAtorDomHud() {
    return this.actor?.uuid ?? this.actor?.id ?? null;
  }

  /** Seção do DOM está obsoleta? (outro ator ou fora da busca) */
  _secaoObsoletaDomHud(secao, partesValidas = null) {
    if (!secao || secao.classList?.contains("window-content")) return false;
    return secaoObsoletaHud({
      parte: secao.dataset?.snsParteHud ?? parteHudDaSecao(secao.className ?? ""),
      atorSecao: secao.dataset?.snsAtorHud ?? null,
      atorAtual: this._chaveAtorDomHud(),
      partesValidas
    });
  }

  /** Esconde seções obsoletas (botão de outro ator/fora do índice
   * nunca aparece nem conta no teto da busca). */
  _esconderSecoesObsoletasHud(partesValidas = null) {
    const el = this.element;
    if (!el) return;
    for (const secao of el.querySelectorAll("section")) {
      if (this._secaoObsoletaDomHud(secao, partesValidas)) secao.hidden = true;
    }
  }

  /** Carimba as seções das partes recém-renderizadas com
   * parte+ator; seção não re-renderizada mantém o carimbo antigo
   * e é reconhecida como obsoleta após troca de ator. */
  _carimbarSecoesHud(partesRenderizadas) {
    const el = this.element;
    if (!el) return;
    const chave = this._chaveAtorDomHud();
    for (const secao of el.querySelectorAll("section")) {
      if (secao.classList?.contains("window-content")) continue;
      const parte = parteHudDaSecao(secao.className ?? "");
      if (!parte || !partesRenderizadas.has(parte)) continue;
      secao.dataset.snsParteHud = parte;
      if (chave) secao.dataset.snsAtorHud = chave;
      else delete secao.dataset.snsAtorHud;
    }
  }

  /** snsId de um botão: data-sns-id ou item dono (itemId/armaId). */
  _snsIdDoBotao(botao) {
    if (botao?.dataset?.snsId) return botao.dataset.snsId;
    const itemId = botao?.dataset?.itemId ?? botao?.dataset?.armaId;
    const item = itemId ? CombatHud._itemPorIdHud(this.actor, itemId) : null;
    return item ? snsIdDeItem(item) : null;
  }

  /** P2-3: registra abertura/fechamento MANUAL de cada details
   * (toggle do jogador); abertura programática é marcada antes
   * p/ o listener não confundir com toque manual. */
  _ligarDetailsManualHud() {
    const el = this.element;
    if (!el) return;
    for (const detalhes of el.querySelectorAll("details")) {
      if (detalhes.dataset.snsToggleLigado) continue;
      detalhes.dataset.snsToggleLigado = "1";
      detalhes.addEventListener("toggle", () => {
        const esperado = detalhes.dataset.snsOpenProgramatico;
        if (esperado !== undefined
          && esperado === (detalhes.open ? "1" : "0")) {
          delete detalhes.dataset.snsOpenProgramatico;
          return;
        }
        detalhes.dataset.snsAbertoManual = detalhes.open ? "1" : "0";
      });
    }
  }

  /** Abre/fecha details por código sem virar "manual". */
  _definirDetailsAbertoHud(detalhes, aberto) {
    if (detalhes.open === !!aberto) return;
    detalhes.dataset.snsOpenProgramatico = aberto ? "1" : "0";
    detalhes.open = !!aberto;
  }

  /** v2.44.2 — Clamp no _updatePosition oficial + abertura
   * force/focus com frente depois do await (ver janela.mjs). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  static partesRenderizaveisHud(partes = []) {
    const validas = new Set(CombatHud.TODAS_PARTES_HUD);
    return [...new Set((partes ?? [])
      .map((id) => id === "condicoes" ? "recursos" : id)
      .filter((id) => validas.has(id)))];
  }

  async render(options, _options) {
    this._capturarFocoHud?.();
    // v2.68.0 — render completo monta só a aba aberta (+ esquerda);
    // busca monta tudo. Render parcial pedido é respeitado.
    let opcoes = options;
    const completo = !options || options === true
      || (typeof options === "object" && !Array.isArray(options.parts));
    if (completo && this.actor) {
      const partes = CombatHud.partesDaAbaHud(this._abaHud, {
        busca: this._buscaHud, atributo: this._atributoHud,
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        indiceBusca: this._buscaHud ? this._indiceBuscaHud() : null,
        ehMestre: !!globalThis.game?.user?.isGM });
      opcoes = { ...(typeof options === "object" ? options : {}), parts: partes };
    } else if (options && typeof options === "object" && Array.isArray(options.parts)) {
      // v3.5.1 — parte removida/legada nunca chega ao Foundry
      // (banner Part "condicoes" do teste ao vivo v3.5.0).
      opcoes = { ...options, parts: CombatHud.partesRenderizaveisHud(options.parts) };
    }
    return renderizarJanelaNaTela(this, super.render, opcoes, _options);
  }

  /** v2.68.0 — Abre/troca aba montando só as partes dela. */
  async _abrirAbaHud(abaId) {
    this._abaHud = this._abaHud === abaId ? null : abaId;
    // v3.5.0 — Modos lembra a última subaba na sessão (desligar
    // Sharingan não cobra voltar p/ Aptidão toda vez).
    // v2.95.0 — abrir Padrão/Movimento volta p/ Ataque.
    if (["padrao", "movimento"].includes(this._abaHud)) {
      this._divisaoHud ??= {};
      this._divisaoHud[this._abaHud] = "ataque";
    }
    this._atributoHud = null;
    if (this._abaHud) {
      const partes = CombatHud.partesDaAbaHud(this._abaHud, {
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        ehMestre: !!globalThis.game?.user?.isGM });
      const faltam = partes.filter((id) => !this._partesMontadasHud.has(id));
      if (faltam.length) { await this.render({ parts: faltam }); return; }
    }
    this.aplicarBuscaHud();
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
    if (!podeControlarHud(actor, globalThis.game?.user)) {
      ui.notifications?.warn("Você não controla este personagem: item não adicionado.");
      return false;
    }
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
      this.render({ parts: CombatHud.partesDaAbaHud(this._abaHud, {
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        ehMestre: !!globalThis.game?.user?.isGM }) });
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
    // v2.68.0 — partes montadas (só a aba aberta; busca monta só o
    // índice). P1-2: carimba parte+ator nas seções renderizadas —
    // seção de render anterior mantém o carimbo e some se obsoleta.
    this._partesMontadasHud ??= new Set();
    const partesRenderizadas = new Set(
      Array.isArray(options?.parts) ? options.parts : []);
    for (const id of partesRenderizadas) this._partesMontadasHud.add(id);
    this._carimbarSecoesHud(partesRenderizadas);
    this._ligarDetailsManualHud();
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
    // v3.2.0 — change idempotente (re-render parcial não acumula).
    const selDesarmado = el.querySelector("[data-ataque-desarmado]");
    if (selDesarmado) ligarUmaVez(selDesarmado, "snsChangeLigadoDesarmado", "change", async (ev) => {
      const ok = await this.actor?.selecionarAtaqueDesarmado(ev.target.value);
      this.render({ parts: ok ? ["ataques", "recursos"] : ["ataques"] });
    });
    const cxCalorias = el.querySelector("[data-queimar-calorias]");
    if (cxCalorias) ligarUmaVez(cxCalorias, "snsChangeLigadoCalorias", "change", (ev) => {
      this.queimarCalorias = !!ev.target.checked;
      this.render({ parts: ["poderes"] });
    });
    // v2.62.0 — apresentação persistente: colapso de seções/grupos
    // de Manobras, ícone por seção, chips de filtro e compacto
    // reaplicados a cada render (inclusive parcial).
    this._ligarApresentacaoHud();
    // v2.58.0 — faixa de favoritos + estrelas + busca (antes do
    // acesso rápido p/ favorito também arrastar p/ hotbar) e filtro
    // reaplicado a cada render parcial (termo vive na instância).
    this._ligarBuscaFavoritos();
    this._ligarAcessoRapido();
    this._ligarPreviaAcaoHud();
    this._ligarPadroesSelectHud();
    this._ligarSelosCustoHud();
    this._ligarGateTravaHud();
    // v2.65.1 — Apresentação nunca deixa o HUD em branco: se a
    // camada compacta lançar (DOM parcial, nó movido, favorito
    // estranho), degrada p/ o layout anterior visível e loga.
    try {
      this._ligarLayoutCompactoHud();
      this.aplicarBuscaHud();
      // v3.3.0 — ícones DEPOIS do layout criar o painel: na 1ª
      // abertura eles não existiam (auditoria §7.2).
      this._padronizarIconesHud();
      this._aplicarGateVisualHud();
      this._restaurarFocoHud();
    } catch (erro) {
      console.error("Shinobi no Sho | Layout compacto do HUD falhou; voltando ao layout visível", erro);
      el.classList.remove("hud-layout-compacto", "hud-painel-aberto");
      for (const no of el.querySelectorAll("section, button[data-action]")) no.hidden = false;
      // Mesmo degradado, botão de outro ator não volta (P1-2).
      this._esconderSecoesObsoletasHud();
    }
  }


  /** v3.3.0 — Gate de permissão + trava de duplo clique nos
   * handlers do HUD, em captura na raiz (antes da delegação de
   * ações do ApplicationV2): observador (sem isOwner e sem GM)
   * vê mas não executa; 2º clique rápido na mesma ação é barrado.
   * Navegação (abas/divisões/subabas) nunca é barrada. */
  _ligarGateTravaHud() {
    const el = this.element;
    if (!el || el.dataset.snsGateTrava) return;
    el.dataset.snsGateTrava = "1";
    this._travaCliqueHud ??= criarTravaDuploCliqueHud();
    el.addEventListener("click", (event) => {
      const botao = event.target?.closest?.("button[data-action]");
      if (!botao || ["subAbaModos", "subAbaEquipamentos"].includes(botao.dataset.action)) return;
      if (!podeControlarHud(this.actor, globalThis.game?.user)) {
        event.preventDefault();
        event.stopPropagation();
        const agora = Date.now();
        if (agora - (this._avisoGateHud ?? 0) > 3000) {
          this._avisoGateHud = agora;
          ui.notifications?.warn("Você não controla este personagem: o HUD é só leitura.");
        }
        return;
      }
      const chave = chaveTravaAcaoHud(botao.dataset.action, botao.dataset);
      if (!this._travaCliqueHud.tentar(chave)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
    // Favoritar pelo teclado (estrela fora da ordem de Tab): F no
    // botão focado alterna o favorito dele.
    el.addEventListener("keydown", (event) => {
      if (event.key?.toLowerCase() !== "f" || event.ctrlKey || event.metaKey || event.altKey) return;
      const botao = event.target?.closest?.("button[data-action]");
      if (!botao || !CombatHud.ACOES_HOTBAR.has(botao.dataset.action)) return;
      event.preventDefault();
      const payload = this._payloadDoBotao(botao);
      if (payload) void this._alternarFavorito(payload);
    });
  }

  /** v3.3.0 — Gate visual: sem controle, ações ganham marca de
   * leitura (classe + aria-disabled + motivo no title, não só cor)
   * e selects/inputs de contexto desabilitam; busca/abas seguem. */
  _aplicarGateVisualHud() {
    const el = this.element;
    if (!el) return;
    const pode = podeControlarHud(this.actor, globalThis.game?.user);
    el.classList.toggle("hud-sem-controle", !pode);
    for (const botao of el.querySelectorAll("button[data-action]")) {
      if (["subAbaModos", "subAbaEquipamentos"].includes(botao.dataset.action)) continue;
      if (pode) {
        if (botao.dataset.snsGateTitle !== undefined) {
          botao.title = botao.dataset.snsGateTitle;
          delete botao.dataset.snsGateTitle;
        }
        botao.removeAttribute?.("aria-disabled");
      } else {
        if (botao.dataset.snsGateTitle === undefined) botao.dataset.snsGateTitle = botao.title ?? "";
        botao.setAttribute?.("aria-disabled", "true");
        botao.title = "Sem controle deste personagem (só leitura)";
      }
    }
    for (const campo of el.querySelectorAll("select, input")) {
      if (campo.hasAttribute?.("data-hud-busca")) continue;
      campo.disabled = !pode;
    }
  }

  /** v3.3.0 — Foco restaurado após render parcial: guarda a
   * identidade do botão focado antes do render e refoca o
   * equivalente visível se o foco caiu p/ o body. */
  _capturarFocoHud() {
    const ativo = globalThis.document?.activeElement;
    if (!ativo || !this.element?.contains?.(ativo)) return;
    const botao = ativo.closest?.("button[data-action], [data-hud-aba-botao], [data-divisao-acao]");
    if (botao) {
      this._focoAntesRenderHud = {
        acao: botao.dataset.action ?? null,
        chave: botao.dataset.action
          ? chaveTravaAcaoHud(botao.dataset.action, botao.dataset) : null,
        aba: botao.dataset.hudAbaBotao ?? null,
        divisao: botao.dataset.divisaoAcao ?? null
      };
    }
  }

  _restaurarFocoHud() {
    const foco = this._focoAntesRenderHud;
    if (!foco || this._buscaFocada) return;
    const ativo = globalThis.document?.activeElement;
    if (ativo && ativo !== globalThis.document?.body && this.element?.contains?.(ativo)) return;
    const candidatos = [...(this.element?.querySelectorAll(
      "button[data-action], [data-hud-aba-botao], [data-divisao-acao]") ?? [])];
    const alvo = candidatos.find((b) => !b.hidden && !b.disabled && (
      (foco.chave && b.dataset.action
        && chaveTravaAcaoHud(b.dataset.action, b.dataset) === foco.chave)
      || (foco.aba && b.dataset.hudAbaBotao === foco.aba)
      || (foco.divisao && b.dataset.divisaoAcao === foco.divisao)));
    alvo?.focus?.();
  }

  /** v2.68.0 — Selects lembram a última escolha por ator; sem
   * escolha anterior vale o padrão do template (equipada/principal
   * vem primeiro). Valor que não existe mais não restaura. */
  /** v2.69.0 — Contexto de cena não é preferência: não lembra. */
  static SELECTS_SEM_PADRAO_HUD = new Set([
    "ataqueDesarmado", "confrontoElemento", "manobraDefesa",
    "fintarAliadoNome", "condicaoOrigem"
  ]);

  _ligarPadroesSelectHud() {
    const el = this.element;
    if (!el || !this.actor) return;
    const padroes = CombatHud.lerPadroesHud(this.actor).selects;
    for (const select of el.querySelectorAll("select")) {
      const chave = Object.keys(select.dataset ?? {})
        .find((k) => !k.startsWith("sns"));
      if (!chave || CombatHud.SELECTS_SEM_PADRAO_HUD.has(chave)) continue;
      // v2.69.0 — equipada vence a lembrada (estado atual > preferência).
      const equipada = [...(select.options ?? [])]
        .find((o) => o.dataset?.equipada || o.getAttribute?.("data-equipada"));
      if (equipada) { select.value = equipada.value; continue; }
      const lembrado = valorSelectLembrado(
        [...(select.options ?? [])].map((o) => o.value), padroes[chave]);
      if (lembrado !== null && select.value !== lembrado) select.value = lembrado;
      if (select.dataset.snsPadrao) continue;
      select.dataset.snsPadrao = "1";
      select.addEventListener("change", () => {
        void CombatHud.salvarPadraoSelectHud(this.actor, chave, select.value);
      });
    }
  }

  /** v2.68.0 — Custo/saldo no próprio botão (selo .hud-custo):
   * dataset custoChakra/saldoChakra, custoAcao e saldo (quantidade)
   * viram selo quando o template ainda não trouxe um. */
  _ligarSelosCustoHud() {
    const el = this.element;
    if (!el) return;
    for (const botao of el.querySelectorAll("button[data-action]")) {
      if (botao.querySelector?.(".hud-custo")) continue;
      const d = botao.dataset ?? {};
      const partes = [];
      if (d.custoAcao) partes.push(d.custoAcao);
      if (d.custosAcao) {
        const nomes = { padrao: "Padrão", movimento: "Movimento", parcial: "Parcial",
          completa: "Completa", livre: "Livre", reacao: "Reação" };
        partes.push(d.custosAcao.split(/[\s,]+/).map((c) => nomes[c] ?? c).join("/"));
      }
      if (d.custoChakra !== undefined && d.custoChakra !== "") {
        partes.push(d.saldoChakra !== undefined && d.saldoChakra !== ""
          ? `${d.custoChakra}/${d.saldoChakra} Chakra` : `${d.custoChakra} Chakra`);
      } else if (d.saldo !== undefined && d.saldo !== "") {
        partes.push(`× ${d.saldo}`);
      }
      if (!partes.length) continue;
      const selo = document.createElement("span");
      selo.className = "hud-custo";
      selo.textContent = partes.join(" · ");
      botao.appendChild(selo);
    }
  }

  /** v2.68.0 — Indisponível some em vez de botão morto; exceções:
   * modo ativo (2º clique desliga), favorito e destaque (condição
   * ativa). Aviso sem bloquear continua nos avisos da seção. */
  _indisponivelOcultoHud(botao, chavesFavoritos = new Set()) {
    if (!botao?.disabled) return false;
    if (botao.getAttribute?.("aria-pressed") === "true") return false;
    if (botao.dataset?.hudDestaque) return false;
    if (chavesFavoritos.size && CombatHud.ACOES_HOTBAR.has(botao.dataset?.action)) {
      const chave = CombatHud.chaveFavoritoHud(this._payloadDoBotao?.(botao) ?? {});
      if (chavesFavoritos.has(chave)) return false;
    }
    return true;
  }

  /** v2.85.0 — Ícone pequeno expressivo por categoria de ação
   * (antes ✦ genérico em tudo): uma metáfora por classe, grade
   * 24/traço 2 no CSS. Classifica por data-action e, na falta,
   * pelo texto; estrela/condição têm ícone próprio e ficam fora. */
  static _classeIconeHud(acao = "", dataset = {}) {
    const regras = [
      [/atacar|disparar|golpe|investida|oportuno|furtivo|misericordia|lamina/i, "hud-ic-ataque"],
      [/manobra|fintar|escape|evadir/i, "hud-ic-manobra"],
      [/jutsu|poder|efeito|kawarimi|invocar|nevoa|selos/i, "hud-ic-poder"],
      [/ferramenta|equip|recarreg|reparar|usarItem|consum|abrirItem/i, "hud-ic-equipamento"],
      [/^modo|lutarDefensiva|defesaTotal|modoInvestida|mirarApurada/i, "hud-ic-modo"],
      [/roll|pericia|atributo|social|habilidade|iniciativa|localizar|avaliar/i, "hud-ic-rolagem"],
      [/recurso|sangr|descansar|recuper/i, "hud-ic-recurso"],
      [/aptidao|dominio|combo/i, "hud-ic-aptidao"]
    ];
    const chave = `${dataset.hudTipo ?? ""} ${dataset.hudDivisao ?? ""} ${acao ?? ""}`;
    return regras.find(([re]) => re.test(chave))?.[1] ?? "hud-ic-padrao";
  }

  _padronizarIconesHud() {
    const el = this.element;
    if (!el) return;
    const regras = [
      [/atacar|disparar|golpe|investida|oportuno|furtivo|misericordia|lamina/i, "hud-ic-ataque"],
      [/manobra|agarrar|atropelar|derrubar|desarmar|empurrar|fintar|escape|evadir/i, "hud-ic-manobra"],
      [/jutsu|poder|efeito|kawarimi|invocar|nevoa|selos/i, "hud-ic-poder"],
      [/ferramenta|equip|recarreg|reparar|usarItem|consum/i, "hud-ic-equipamento"],
      [/^modo |lutarDefensiva|defesaTotal|modoInvestida|mirarApurada/i, "hud-ic-modo"],
      [/^defesa /, "hud-ic-modo"],
      [/roll|pericia|atributo|social|habilidade|iniciativa|localizar|avaliar/i, "hud-ic-rolagem"],
      [/recurso|sangr|descansar|recuper/i, "hud-ic-recurso"],
      [/aptidao|dominio|combo/i, "hud-ic-aptidao"]
    ];
    for (const b of el.querySelectorAll("button[data-action]")) {
      if (b.classList.contains("hud-favorito-estrela") || b.classList.contains("hud-condicao-tile")) continue;
      if (b.closest?.(".hud-recursos")) continue;
      // v3.3.0 — ícone pelo dataset estruturado/ação, nunca pelo texto.
      const tipo = b.dataset.hudTipo ?? "";
      const chave = `${tipo} ${b.dataset.hudDivisao ?? ""} ${b.dataset.action ?? ""}`;
      const classe = regras.find(([re]) => re.test(chave))?.[1] ?? "hud-ic-padrao";
      b.classList.remove(...[...b.classList].filter((c) => c.startsWith("hud-ic-")));
      b.classList.add(classe);
    }
  }

  /**
   * v2.57.0 — Gestos de acesso rápido nos botões de ação: arrastar
   * p/ hotbar (macro do mesmo fluxo), clique-direito abre o item.
   * Shift+clique abre as opções nos handlers de uso (v2.68.0).
   * Botão continua botão p/ teclado/leitor de tela; título ensina.
   */
  _ligarAcessoRapido() {
    const el = this.element;
    if (!el || !this.actor) return;
    const dica = game.i18n?.localize?.("SHINOBI.Hud.AcessoRapidoDica")
      ?? "Arraste para a hotbar · Shift+clique: opções · Clique-direito: abrir item";
    for (const botao of el.querySelectorAll("button[data-action]")) {
      const acao = botao.dataset.action;
      if (!CombatHud.ACOES_HOTBAR.has(acao)) continue;
      botao.draggable = true;
      botao.classList.add("hud-acao-arrastavel");
      if (!botao.title) botao.title = dica;
      if (botao.dataset.snsAcessoRapido) continue;
      botao.dataset.snsAcessoRapido = "1";
      botao.addEventListener("dragstart", (event) => {
        const payload = this._payloadDoBotao(botao);
        if (!payload || !event.dataTransfer) return;
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", JSON.stringify(payload));
      });
      botao.addEventListener("contextmenu", (event) => {
        const item = this._itemDoBotao(botao);
        if (!item?.sheet) return;
        event.preventDefault();
        item.sheet.render({ force: true });
      });
    }
  }


  /** v3.0.0 — Prévia rica da ação (pedido Ricardo): passar o mouse
   * (ou focar) num botão mostra cartão flutuante ao lado dele —
   * alcance, área/alvo, dano base, custo e resumo do efeito —
   * sem abrir janela. Dados resolvidos na hora do item/catálogo
   * (previewUsoPoderComum já calcula dano/custo do diálogo de uso);
   * nada é duplicado no template. Delegação única na raiz. */
  static posicaoPreviaHud({ botao, previa, viewport, margem = 8 }) {
    let left = botao.right + margem;
    if (left + previa.width > viewport.width - margem) {
      left = botao.left - previa.width - margem;
    }
    left = Math.max(margem, Math.min(left, viewport.width - previa.width - margem));
    const top = Math.max(margem,
      Math.min(botao.top, viewport.height - previa.height - margem));
    return { left, top };
  }

  _ligarPreviaAcaoHud() {
    const el = this.element;
    if (!el) return;
    this._esconderPreviaAcaoHud();
    if (el.dataset.snsPrevia) return;
    el.dataset.snsPrevia = "1";
    const botaoDe = (alvo) => alvo?.closest?.(
      "button[data-action]:not(.hud-favorito-estrela), button[data-favorito-acao]") ?? null;
    el.addEventListener("mouseover", (ev) => {
      const botao = botaoDe(ev.target);
      if (!botao || botao === this._previaBotaoHud) return;
      clearTimeout(this._previaTimerHud);
      this._previaTimerHud = setTimeout(() => this._mostrarPreviaAcaoHud(botao), 300);
    });
    el.addEventListener("mouseout", (ev) => {
      const botao = botaoDe(ev.target);
      if (botao && !botao.contains?.(ev.relatedTarget)) {
        clearTimeout(this._previaTimerHud);
        if (botao === this._previaBotaoHud) this._esconderPreviaAcaoHud();
      }
    });
    el.addEventListener("focusin", (ev) => {
      const botao = botaoDe(ev.target);
      if (botao) this._mostrarPreviaAcaoHud(botao);
    });
    el.addEventListener("focusout", (ev) => {
      const botao = botaoDe(ev.target);
      if (botao && botao === this._previaBotaoHud) this._esconderPreviaAcaoHud();
    });
    el.addEventListener("click", () => this._esconderPreviaAcaoHud(), true);
  }

  _esconderPreviaAcaoHud() {
    clearTimeout(this._previaTimerHud);
    this._previaElHud?.remove();
    this._previaElHud = null;
    const botao = this._previaBotaoHud;
    if (botao?.dataset?.snsTituloPrevia) {
      botao.title = botao.dataset.snsTituloPrevia;
      delete botao.dataset.snsTituloPrevia;
    }
    botao?.removeAttribute?.("aria-describedby");
    this._previaBotaoHud = null;
  }

  _mostrarPreviaAcaoHud(botao) {
    const previa = this._previaDoBotaoHud(botao);
    if (!previa || !this.element) return;
    this._esconderPreviaAcaoHud();
    const cartao = document.createElement("div");
    cartao.className = "hud-previa-acao";
    cartao.id = "shinobi-hud-previa-acao";
    cartao.setAttribute("role", "tooltip");
    const titulo = document.createElement("strong");
    titulo.className = "hud-previa-titulo";
    titulo.textContent = previa.titulo;
    cartao.appendChild(titulo);
    if (previa.subtitulo) {
      const sub = document.createElement("span");
      sub.className = "hud-previa-subtitulo";
      sub.textContent = previa.subtitulo;
      cartao.appendChild(sub);
    }
    if (previa.linhas.length) {
      const dl = document.createElement("dl");
      dl.className = "hud-previa-linhas";
      for (const linha of previa.linhas) {
        const dt = document.createElement("dt"); dt.textContent = linha.rotulo;
        const dd = document.createElement("dd"); dd.textContent = linha.valor;
        dl.append(dt, dd);
      }
      cartao.appendChild(dl);
    }
    if (previa.resumo) {
      const resumo = document.createElement("p");
      resumo.className = "hud-previa-resumo";
      resumo.textContent = previa.resumo;
      cartao.appendChild(resumo);
    }
    // title nativo duplicaria o cartão: guarda e restaura ao sair.
    if (botao.title) {
      botao.dataset.snsTituloPrevia = botao.title;
      botao.removeAttribute("title");
    }
    botao.setAttribute?.("aria-describedby", cartao.id);
    this.element.appendChild(cartao);
    const rect = botao.getBoundingClientRect();
    const pos = CombatHud.posicaoPreviaHud({
      botao: rect,
      previa: { width: cartao.offsetWidth || 260, height: cartao.offsetHeight || 160 },
      viewport: { width: globalThis.innerWidth ?? 1024, height: globalThis.innerHeight ?? 720 }
    });
    cartao.style.left = `${pos.left}px`;
    cartao.style.top = `${pos.top}px`;
    this._previaElHud = cartao;
    this._previaBotaoHud = botao;
  }

  /** Dados da prévia por tipo de botão; genérico cai p/ custo do
   * dataset + title (veto/fórmula), sem inventar mecânica. */
  _previaDoBotaoHud(botao) {
    const actor = this.actor;
    const d = botao.dataset ?? {};
    const acao = d.action ?? d.favoritoAcao ?? "";
    const item = this._itemDoBotao(botao);
    const nomeLinha = botao.closest?.(".item")?.querySelector?.(".item-nome")
      ?.childNodes?.[0]?.textContent?.trim();
    const clone = botao.cloneNode?.(true);
    clone?.querySelector?.(".hud-custo")?.remove();
    const nomeBotao = (clone?.textContent ?? botao.textContent ?? "")
      .replace(/\s+/g, " ").replace(/\s*✓\s*$/, "").trim();
    const custoDataset = [
      d.custoChakra !== undefined && d.custoChakra !== ""
        ? `${d.custoChakra}${d.saldoChakra ? `/${d.saldoChakra}` : ""} Chakra` : "",
      d.saldo !== undefined && d.saldo !== "" ? `× ${d.saldo}` : ""
    ].filter(Boolean).join(" · ");
    const base = { nome: item?.name || nomeLinha || nomeBotao,
      acao: d.custoAcao ?? "", custo: custoDataset };

    if (acao === "usarJutsu" && item) {
      const efeito = efeitoComumPorId(item.system?.efeitoId ?? "");
      if (efeito) {
        const dono = poderComumPorId(item.system?.poderId || efeito.poderId);
        const p = previewUsoPoderComum(efeito, {
          comprado: item.system?.nivelComprado || efeito.nivel,
          espirito: actor?.atributo?.("esp") ?? 0,
          inteligencia: actor?.atributo?.("int") ?? 0,
          poderDonoId: item.system?.poderId ?? "" });
        return previaAcaoHud({ ...base, nome: efeito.nome,
          subtitulo: dono?.nome ?? "", acao: p.execucao.acao,
          custo: p.chakraVariavel ? "Chakra variável" : `${p.chakra} Chakra`,
          alcance: p.execucao.alcance, alvo: p.execucao.alvo,
          area: p.execucao.area, danoBase: p.danoBase, danoFixo: p.danoFixo,
          duracao: p.execucao.duracao, selos: p.execucao.selos,
          resumo: efeito.descricao });
      }
      const basico = basicoPorId(item.system?.basicoId ?? "");
      if (basico) return previaAcaoHud({ ...base, nome: basico.nome,
        subtitulo: `Jutsu básico · Rank ${basico.rank ?? ""}`.trim(),
        acao: basico.acao, custo: basico.custoChakra ? `${basico.custoChakra} Chakra` : "",
        alcance: basico.alcance, duracao: basico.duracao,
        selos: basico.selos === "Opcional" ? null : undefined,
        resumo: basico.nota });
    }
    if (["usarEfeitoClaHijutsu", "usarEfeitoPk", "usarEfeitoTamanho"].includes(acao) && d.efeitoId) {
      const efeitos = [
        ...(actor?.items ?? []).filter((i) => i.type === "hijutsu")
          .flatMap((i) => efeitosDoItemHijutsu(i)),
        ...(claIdDoAtor(actor) ? efeitosDeCla(claIdDoAtor(actor)) : [])
      ];
      const efeito = efeitos.find((e) => e.id === d.efeitoId);
      if (efeito) {
        const p = previewUsoEfeitoRestrito(efeito, { comprado: efeito.nivel });
        return previaAcaoHud({ ...base, nome: efeito.nome,
          subtitulo: efeito.fonte && !/p\.\s*\d/.test(efeito.fonte) ? efeito.fonte : "Poder restrito",
          acao: efeito.acao,
          custo: [p.chakra !== null ? `${p.chakra} Chakra` : "",
            p.vitalidade ? `${p.vitalidade} Vitalidade` : ""].filter(Boolean).join(" + "),
          alcance: efeito.alcance ?? "", alvo: efeito.alvo ?? "",
          duracao: efeito.duracao ?? "", resumo: efeito.descricao ?? "" });
      }
    }
    if (acao === "atacarArma" && d.armaId) {
      const arma = CombatHud._itemPorIdHud(actor, d.armaId);
      if (arma) {
        const tabela = armaTabelaPorNome(arma.name);
        const cd = d.modo === "cd";
        const atributo = cd ? actor?.atributo?.("des") ?? 0 : actor?.atributo?.("for") ?? 0;
        const danoArma = arma.system?.danoArma ?? tabela?.danoArma ?? 0;
        return previaAcaoHud({ ...base, nome: `${arma.name} (${cd ? "CD" : "CC"})`,
          subtitulo: [tabela?.classe, tabela?.categoria].filter(Boolean).join(" · "),
          acao: "Padrão", custo: "",
          alcance: cd ? (tabela?.alcanceTexto ?? "") : "Corpo a corpo",
          danoBase: Math.ceil(atributo / 2) + danoArma,
          resumo: [tabela?.tipo, tabela?.critico && tabela.critico !== "—"
            ? `Crítico ${tabela.critico}` : "", tabela?.notas]
            .filter(Boolean).join(" · ") });
      }
    }
    if (acao === "atacarCC") {
      const forma = actor?.ataqueDesarmado?.();
      return previaAcaoHud({ ...base,
        nome: `${forma?.nome ?? "Desarmado"} (CC)`, acao: "Padrão",
        alcance: "Corpo a corpo",
        danoBase: Math.ceil((actor?.atributo?.("for") ?? 0) / 2) + (forma?.danoArma ?? 0),
        resumo: forma?.descricao ?? forma?.nota ?? "" });
    }
    if (acao === "dispararArmaFogo" && item) {
      const alcance = actor?.alcanceEfetivoArmaFogo?.(item);
      return previaAcaoHud({ ...base, nome: item.name, acao: "Padrão",
        alcance: alcance ? `${alcance} m` : "",
        danoBase: actor?.danoBaseDistanciaArmaFogo?.(item) ?? null,
        resumo: item.system?.descricao ?? "" });
    }
    if (acao === "usarFerramenta" && item) {
      const detalhe = actor?.detalheFerramenta?.(item);
      const alcance = actor?.alcanceEfetivoFerramenta?.(item) ?? detalhe?.alcance;
      return previaAcaoHud({ ...base, nome: item.name,
        acao: actor?.acaoEfetivaFerramenta?.(item) ?? detalhe?.acao ?? base.acao,
        alcance: alcance ? `${alcance} m` : "",
        alvo: detalhe?.area ?? "", area: !!detalhe?.area,
        danoBase: detalhe?.danoArma ? Math.ceil((actor?.atributo?.("des") ?? 0) / 2) + detalhe.danoArma : null,
        resumo: detalhe?.efeito ?? item.system?.descricao ?? "" });
    }
    if (acao === "modo" && d.modo) {
      const modo = modoPorId(d.modo);
      if (modo) return previaAcaoHud({ ...base, nome: modo.nome,
        subtitulo: grupoDoModo(modo.id) === "manobra" ? "Modo de manobra"
          : grupoDoModo(modo.id) === "poder" ? "Modo de poder" : "Modo de aptidão",
        acao: modo.ativacao ?? "", custo: modo.custo ?? "",
        duracao: modo.duracao ?? "",
        resumo: [...(modo.beneficios ?? []), modo.estagios ?? ""]
          .filter(Boolean).join("; ") });
    }
    if (acao === "manobraEspecial" && d.manobra) {
      const manobra = MANOBRAS_DETALHES.find((m) => m.id === d.manobra);
      if (manobra) return previaAcaoHud({ ...base, nome: manobra.nome,
        subtitulo: "Manobra especial", acao: manobra.acaoBase ?? "Padrão",
        resumo: manobra.efeito ?? "" });
    }
    const dica = game.i18n?.localize?.("SHINOBI.Hud.AcessoRapidoDica") ?? "";
    const titulo = botao.title && botao.title !== dica ? botao.title : "";
    return previaAcaoHud({ ...base, resumo: titulo });
  }

  /** v2.58.0 — Item dono de um botão (itemId ou técnica restrita). */
  _itemDoBotao(botao) {
    if (botao?.dataset?.itemId) return CombatHud._itemPorIdHud(this.actor, botao.dataset.itemId);
    if (botao?.dataset?.armaId) return CombatHud._itemPorIdHud(this.actor, botao.dataset.armaId);
    if (botao?.dataset?.efeitoId) {
      return [...(this.actor?.items ?? [])].find((i) =>
        (i.system?.efeitoRestritoId ?? "") === botao.dataset.efeitoId) ?? null;
    }
    return null;
  }

  /** v2.58.0 — Payload único do botão (hotbar, estrela e faixa). */
  _payloadDoBotao(botao) {
    const item = this._itemDoBotao(botao);
    const acao = botao.dataset.action ?? botao.dataset.favoritoAcao;
    const linha = botao.closest?.(".item")?.querySelector?.(".item-nome")
      ?.childNodes?.[0]?.textContent?.trim();
    const clone = botao.cloneNode?.(true);
    clone?.querySelector?.(".hud-custo")?.remove();
    const textoBotao = (clone?.textContent ?? botao.textContent ?? "")
      .replace(/\s+/g, " ").replace(/\s*✓\s*$/, "").trim();
    const label = acao === "atacarArma" && item
      ? `${item.name} (${String(botao.dataset.modo ?? "cc").toUpperCase()})`
      : acao === "modo" ? (linha || textoBotao)
      : item?.name || linha || textoBotao;
    return CombatHud.payloadAcaoHotbar({
      actor: this.actor, item, acao,
      dataset: { ...botao.dataset },
      label
    });
  }

  _avisarFavorito(resultado, label = "") {
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    if (resultado.ok && resultado.adicionado) {
      ui.notifications?.info(loc("SHINOBI.Hud.FavoritoAdicionado", "Favorito adicionado: {nome}").replace("{nome}", label));
    } else if (resultado.ok && resultado.removido) {
      ui.notifications?.info(loc("SHINOBI.Hud.FavoritoRemovido", "Favorito removido: {nome}").replace("{nome}", label));
    } else if (resultado.ok && resultado.jaEra) {
      ui.notifications?.info(loc("SHINOBI.Hud.FavoritoJaEra", "{nome} já está nos favoritos.").replace("{nome}", label));
    } else if (resultado.motivo === "limite") {
      ui.notifications?.warn(loc("SHINOBI.Hud.FavoritoLimite",
        "Faixa de favoritos cheia (máx. {max}): remova um favorito p/ adicionar outro.")
        .replace("{max}", String(CombatHud.MAX_FAVORITOS_HUD)));
    } else if (resultado.motivo === "outro-ator") {
      ui.notifications?.warn(loc("SHINOBI.Hud.FavoritoOutroAtor", "Esse favorito é de outro personagem."));
    } else if (resultado.motivo === "orfao") {
      ui.notifications?.warn(loc("SHINOBI.Hud.FavoritoOrfao", "Favorito removido da faixa: {nome} não está mais no personagem.").replace("{nome}", label));
    } else if (!resultado.ok) {
      ui.notifications?.warn(loc("SHINOBI.Hud.FavoritoFalha", "Não consegui salvar o favorito (permissão no personagem?)."));
    }
  }

  async _alternarFavorito(payload, opcoes = {}) {
    if (!podeControlarHud(this.actor, globalThis.game?.user)) {
      ui.notifications?.warn("Você não controla este personagem: favorito não alterado.");
      return { ok: false, motivo: "sem-controle" };
    }
    const resultado = await CombatHud.alternarFavoritoHud(this.actor, payload, opcoes);
    this._avisarFavorito(resultado, payload?.label ?? "");
    if (resultado.ok) this.render({ parts: ["recursos"] });
    return resultado;
  }

  /**
   * v2.58.0 — Busca + favoritos no topo (parte "recursos"): monta a
   * faixa a partir da flag, injeta/atualiza a estrela ao lado de cada
   * ação favorável (mesma whitelist da hotbar) e liga o campo de
   * busca. Rebuild da faixa preserva foco (busca/favorito) no
   * re-render parcial.
   */

  /** v3.3.0 — Índice de busca sem montar o DOM (fluxo-uso
   * indiceBuscaHud, P1-2): tipos reais de item + campos system de
   * identidade + efeitos aprendidos via descritor, catálogos
   * estáticos (manobras/modos/condições) e favoritos.
   * partesParaBuscaHud decide o que montar; favorito já sobe no
   * topo sem montar a parte dele. */
  _indiceBuscaHud() {
    const actor = this.actor;
    const indice = indiceBuscaHud([...(actor?.items ?? [])], {
      ehArma: (item) => !!(actor?.ehArmaCorpoACorpo?.(item)
        || actor?.ehArmaDistancia?.(item)),
      extras: {
        manobras: (MANOBRAS_DETALHES ?? []).filter((m) => manobraNoHud(m.id))
          .map((m) => m.nome ?? m.id ?? ""),
        modos: (MODOS ?? []).map((m) => m.nome ?? m.id ?? "")
      }
    });
    for (const f of CombatHud.favoritosValidosHud(actor).validos) {
      const aba = CombatHud.abaDoBotaoHud({ acao: f.acao, dataset: f.dataset });
      const parte = aba === "modos" ? "modos" : aba === "equipamentos" ? "equipamentos" : "manobras";
      indice[parte]?.push(f.label);
    }
    return indice;
  }

  _ligarBuscaFavoritos() {
    const el = this.element;
    if (!el || !this.actor) return;
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    const { validos } = CombatHud.favoritosValidosHud(this.actor);
    const chaves = new Set(validos.map((f) => CombatHud.chaveFavoritoHud(f)));

    // Faixa de favoritos.
    const faixa = el.querySelector("[data-hud-favoritos]");
    if (faixa) {
      const focado = faixa.contains?.(globalThis.document?.activeElement)
        ? globalThis.document.activeElement?.dataset?.favoritoChave : null;
      faixa.replaceChildren();
      faixa.setAttribute("aria-label",
        `${loc("SHINOBI.Hud.Favoritos", "Favoritos")} (${validos.length}/${CombatHud.MAX_FAVORITOS_HUD})`);
      if (!validos.length) {
        const vazio = document.createElement("span");
        vazio.className = "hud-favoritos-vazio";
        vazio.textContent = loc("SHINOBI.Hud.FavoritosVazio",
          "☆ numa ação ou arraste p/ cá (máx. 8)");
        faixa.appendChild(vazio);
      }
      for (const favorito of limitarFavoritosTopoHud(validos)) {
        const chave = CombatHud.chaveFavoritoHud(favorito);
        const grupo = document.createElement("span");
        grupo.className = "hud-favorito-grupo";
      grupo.dataset.divisao = CombatHud.divisaoBotaoHud({ acao: favorito.acao, dataset: favorito.dataset });
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "hud-favorito";
        botao.dataset.favoritoAcao = favorito.acao;
        botao.dataset.favoritoChave = chave;
        for (const [k, v] of Object.entries(favorito.dataset)) botao.dataset[k] = v;
        const custo = [favorito.dataset.custoAcao,
          favorito.dataset.custoChakra ? `${favorito.dataset.custoChakra}${favorito.dataset.saldoChakra ? `/${favorito.dataset.saldoChakra}` : ""} ${loc("SHINOBI.Chakra", "Chakra")}` : ""]
          .filter(Boolean).join(" · ");
        botao.textContent = favorito.label;
        if (custo) {
          const selo = document.createElement("span");
          selo.className = "hud-custo";
          selo.textContent = custo;
          botao.appendChild(selo);
        }
        botao.title = loc("SHINOBI.Hud.AcessoRapidoDica",
          "Arraste para a hotbar · Shift+clique: opções · Clique-direito: abrir item");
        botao.draggable = true;
        botao.addEventListener("click", (event) => { void this._usarFavorito(favorito, event); });
        botao.addEventListener("dragstart", (event) => {
          const payload = CombatHud.payloadAcaoHotbar({
            actor: this.actor, item: this._itemDoBotao(botao), acao: favorito.acao,
            dataset: { ...favorito.dataset }, label: favorito.label, img: favorito.img
          });
          if (!payload || !event.dataTransfer) return;
          event.dataTransfer.effectAllowed = "copy";
          event.dataTransfer.setData("text/plain", JSON.stringify(payload));
        });
        botao.addEventListener("contextmenu", (event) => {
          const item = this._itemDoBotao(botao);
          if (!item?.sheet) return;
          event.preventDefault();
          item.sheet.render({ force: true });
        });
        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "hud-favorito-remover";
        remover.textContent = "×";
        remover.setAttribute("aria-label",
          loc("SHINOBI.Hud.RemoverFavorito", "Remover favorito {nome}").replace("{nome}", favorito.label));
        remover.addEventListener("click", () => {
          void this._alternarFavorito({ ...favorito, actorUuid: this.actor.uuid });
        });
        grupo.append(botao, remover);
        faixa.appendChild(grupo);
        if (focado && focado === chave) botao.focus?.();
      }
      if (!faixa.dataset.snsDropFavorito) {
        faixa.dataset.snsDropFavorito = "1";
        faixa.addEventListener("dragover", (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
        });
        faixa.addEventListener("drop", (event) => { void this._receberDropFavorito(event); });
      }
    }

    // Estrela ao lado de cada ação favorável (nunca em seção
    // obsoleta de outro ator — P1-2).
    for (const botao of el.querySelectorAll("button[data-action]")) {
      if (!CombatHud.ACOES_HOTBAR.has(botao.dataset.action)) continue;
      if (this._secaoObsoletaDomHud(botao.closest?.("section"))) continue;
      const payload = this._payloadDoBotao(botao);
      if (!payload) continue;
      const chave = CombatHud.chaveFavoritoHud(payload);
      let estrela = botao.nextElementSibling?.classList?.contains("hud-favorito-estrela")
        ? botao.nextElementSibling : null;
      if (!estrela) {
        estrela = document.createElement("button");
        estrela.type = "button";
        estrela.className = "hud-favorito-estrela";
      }
      // v2.84.1 — estrela solta virava celula propria da grade
      // achatada (vao ao lado do Desarmado no print): botao e
      // estrela moram num grupo flex, uma celula so.
      if (!botao.parentElement?.classList?.contains("hud-acao-grupo")) {
        const grupo = document.createElement("span");
        grupo.className = "hud-acao-grupo";
        botao.before(grupo);
        grupo.append(botao, estrela);
      } else if (estrela.parentElement !== botao.parentElement) {
        botao.parentElement.appendChild(estrela);
      }
      const ativo = chaves.has(chave);
      estrela.textContent = ativo ? "★" : "☆";
      estrela.setAttribute("aria-pressed", ativo ? "true" : "false");
      estrela.setAttribute("aria-label", loc(
        ativo ? "SHINOBI.Hud.Desfavoritar" : "SHINOBI.Hud.Favoritar",
        ativo ? "Desfavoritar {nome}" : "Favoritar {nome}").replace("{nome}", payload.label));
      estrela.title = `${estrela.getAttribute("aria-label")} (tecla F no botão focado)`;
      // v3.3.0 — estrela fora da ordem de Tab (dezenas de paradas a
      // menos); teclado favorita com F no botão focado, clique segue.
      estrela.tabIndex = -1;
      if (!estrela.dataset.snsEstrela) {
        estrela.dataset.snsEstrela = "1";
        estrela.addEventListener("click", (event) => {
          event.preventDefault();
          const atual = this._payloadDoBotao(botao);
          if (atual) void this._alternarFavorito(atual);
        });
      }
    }

    // Campo de busca (valor/foco restaurados após re-render).
    const campo = el.querySelector("[data-hud-busca]");
    if (campo) {
      if (campo.value !== this._buscaHud) campo.value = this._buscaHud;
      if (!campo.dataset.snsBusca) {
        campo.dataset.snsBusca = "1";
        campo.addEventListener("input", () => {
          if (campo.value && !this._buscaHud) this._guardarAntesBuscaHud();
          this._buscaHud = campo.value;
          if (!campo.value) this._restaurarAntesBuscaHud();
          // v3.3.0 — busca monta só as partes cujo índice casa o
          // termo (P1-2: parte montada mas obsoleta — outro ator —
          // remonta; fora do índice fica escondida em aplicarBuscaHud);
          // limpar não desmonta (só refiltra, foco/scroll ficam).
          const faltam = !campo.value
            ? CombatHud.partesDaAbaHud(this._abaHud, {
                atributo: this._atributoHud,
                divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
                ehMestre: !!globalThis.game?.user?.isGM })
              .filter((id) => !this._partesMontadasHud?.has(id))
            : partesParaBuscaHud(campo.value, this._indiceBuscaHud())
              .filter((id) => !this._partesMontadasHud?.has(id)
                || [...el.querySelectorAll("section")].some((secao) =>
                  (secao.dataset?.snsParteHud ?? parteHudDaSecao(secao.className ?? "")) === id
                  && this._secaoObsoletaDomHud(secao)));
          if (faltam.length) void this.render({ parts: faltam });
          else this.aplicarBuscaHud();
        });
        campo.addEventListener("focus", () => { this._buscaFocada = true; });
        campo.addEventListener("blur", () => { this._buscaFocada = false; });
        campo.addEventListener("keydown", (event) => this._teclaBusca(event, campo));
      }
      if (this._buscaFocada && globalThis.document?.activeElement !== campo) {
        campo.focus?.();
        campo.setSelectionRange?.(campo.value.length, campo.value.length);
      }
    }
    // Setas/Esc também com foco num botão de ação (delegação 1×/elemento).
    if (!el.dataset.snsTeclasBusca) {
      el.dataset.snsTeclasBusca = "1";
      el.addEventListener("keydown", (event) => {
        const alvo = event.target?.closest?.("button[data-action]");
        if (!alvo || alvo.closest?.("[data-hud-favoritos]")) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          this._moverFocoBusca(alvo, event.key === "ArrowDown" ? 1 : -1);
        } else if (event.key === "Escape" && this._buscaHud) {
          event.preventDefault();
          this._limparBusca();
        }
      });
    }
  }

  /** v2.58.0 — Soltar ação/item possuído na faixa favorita. */
  async _receberDropFavorito(event) {
    let dados = null;
    try { dados = JSON.parse(event?.dataTransfer?.getData("text/plain") || "null"); }
    catch { dados = null; }
    const nosso = dados?.type === "ShinobiHudAction"
      || (dados?.type === "Item" && /^Actor\./.test(dados.uuid ?? ""));
    if (!nosso) return false; // compêndio/mundo: fluxo de adicionar do HUD
    event.preventDefault();
    event.stopPropagation();
    let payload = dados.type === "ShinobiHudAction" ? dados : null;
    if (!payload) {
      const item = typeof globalThis.fromUuid === "function"
        ? await globalThis.fromUuid(dados.uuid) : null;
      if (item?.parent) payload = CombatHud.payloadAcaoHotbar({
        actor: item.parent, item, acao: "usarJutsu",
        dataset: { itemId: item.id }, label: item.name
      });
    }
    if (!payload) return false;
    await this._alternarFavorito(payload, { somenteAdicionar: true });
    return true;
  }

  /**
   * v2.58.0 — Clicar no favorito dispara o botão original da lista
   * (mesmo usar()/alvo T/defesa, caixa da linha, veto e
   * Shift = opções); sem botão na tela, chama o handler com
   * o dataset guardado. Órfão/desabilitado avisa, não quebra.
   */
  async _usarFavorito(favorito, event = {}) {
    if (!podeControlarHud(this.actor, globalThis.game?.user)) {
      ui.notifications?.warn("Você não controla este personagem: o HUD é só leitura.");
      return false;
    }
    this._travaCliqueHud ??= criarTravaDuploCliqueHud();
    if (!this._travaCliqueHud.tentar(
      chaveTravaAcaoHud(favorito.acao, favorito.dataset))) return false;
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    if (CombatHud.favoritoOrfaoHud(this.actor, favorito)) {
      this._avisarFavorito({ ok: false, motivo: "orfao" }, favorito.label);
      // Poda direta: alternarFavoritoHud recusa órfão (não favorita).
      await CombatHud._salvarFavoritosHud(this.actor,
        CombatHud.favoritosValidosHud(this.actor).validos);
      this.render({ parts: ["recursos"] });
      return false;
    }
    const chave = CombatHud.chaveFavoritoHud(favorito);
    const original = [...(this.element?.querySelectorAll("button[data-action]") ?? [])]
      .find((b) => !b.closest?.("[data-hud-favoritos]")
        && CombatHud.ACOES_HOTBAR.has(b.dataset.action)
        && CombatHud.chaveFavoritoHud(this._payloadDoBotao(b) ?? {}) === chave);
    if (original) {
      if (original.disabled) {
        ui.notifications?.warn(original.title
          || loc("SHINOBI.Hud.FavoritoIndisponivel", "{nome} está indisponível agora.").replace("{nome}", favorito.label));
        return false;
      }
      if (typeof globalThis.MouseEvent === "function") {
        original.dispatchEvent(new MouseEvent("click", {
          bubbles: true, cancelable: true, shiftKey: !!event.shiftKey
        }));
      } else original.click();
      return true;
    }
    const handler = CombatHud.DEFAULT_OPTIONS.actions[favorito.acao];
    if (!handler) return false;
    const target = {
      dataset: { ...favorito.dataset, action: favorito.acao },
      closest: () => null, querySelector: () => null
    };
    await handler.call(this, { shiftKey: !!event.shiftKey, preventDefault() {} }, target);
    return true;
  }

  /** v2.58.0 — Botões de ação visíveis e habilitados (p/ setas/Enter).
   * v2.62.0 — seção recolhida (sem busca/filtro suspendendo) também
   * fica fora da navegação por setas. */
  _botoesBuscaVisiveis() {
    const suspenso = this.element?.classList?.contains("hud-apresentacao-suspensa");
    return [...(this.element?.querySelectorAll("button[data-action]") ?? [])]
      .filter((b) => !b.disabled && !b.hidden && !b.closest?.("[hidden]")
        && !b.closest?.(".hud-recursos") && !b.closest?.(".hud-info")
        && !b.closest?.("details:not([open])")
        && !b.closest?.("[data-hud-favoritos]")
        && (suspenso || !b.closest?.(".hud-recolhido-conteudo")));
  }

  _moverFocoBusca(atual, direcao) {
    const botoes = this._botoesBuscaVisiveis();
    if (!botoes.length) return null;
    const indice = botoes.indexOf(atual);
    const proximo = indice < 0
      ? (direcao > 0 ? botoes[0] : botoes[botoes.length - 1])
      : botoes[(indice + direcao + botoes.length) % botoes.length];
    for (const b of botoes) b.classList?.remove("hud-busca-atual");
    proximo.classList?.add("hud-busca-atual");
    proximo.focus?.();
    proximo.scrollIntoView?.({ block: "nearest" });
    return proximo;
  }

  _guardarAntesBuscaHud() {
    this._abaAntesBuscaHud = this._abaHud;
    this._antesBuscaHud = {
      aba: this._abaHud,
      divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
      subAbaModos: this._subAbaModos ?? "manobra",
      grupoEquipamento: this._grupoEquipamentoHud ?? "armas",
      atributo: this._atributoHud
    };
  }

  _restaurarAntesBuscaHud() {
    const antes = this._antesBuscaHud;
    this._abaHud = antes ? antes.aba : (this._abaAntesBuscaHud ?? null);
    if (antes && ["padrao", "movimento"].includes(this._abaHud)) {
      this._divisaoHud ??= {};
      this._divisaoHud[this._abaHud] = antes.divisao ?? "ataque";
    }
    if (antes) {
      this._subAbaModos = antes.subAbaModos ?? "manobra";
      this._grupoEquipamentoHud = antes.grupoEquipamento ?? "armas";
      this._atributoHud = antes.atributo ?? null;
    }
    // Não reivindicar parte não renderizada: quem limpa renderiza
    // as que faltam da vista restaurada antes de contar.
  }

  _limparBusca() {
    this._buscaHud = "";
    this._restaurarAntesBuscaHud();
    const campo = this.element?.querySelector("[data-hud-busca]");
    if (campo) { campo.value = ""; campo.focus?.(); }
    const faltam = CombatHud.partesDaAbaHud(this._abaHud, {
      atributo: this._atributoHud,
      divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
      ehMestre: !!globalThis.game?.user?.isGM })
      .filter((id) => !this._partesMontadasHud?.has(id));
    if (faltam.length) void this.render({ parts: faltam });
    else this.aplicarBuscaHud();
  }

  _teclaBusca(event, campo) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (this._buscaHud) this._limparBusca();
      else { this._abaHud = null; this._atributoHud = null; this.aplicarBuscaHud(); }
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      this._moverFocoBusca(null, event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const visiveis = this._botoesBuscaVisiveis();
      const atual = this.element?.querySelector("button.hud-busca-atual:not([hidden])");
      const alvo = visiveis.includes(atual) ? atual : visiveis[0];
      if (!alvo) return;
      if (typeof globalThis.MouseEvent === "function") {
        alvo.dispatchEvent(new MouseEvent("click", {
          bubbles: true, cancelable: true, shiftKey: !!event.shiftKey
        }));
      } else alvo.click();
    }
  }

  /**
   * v2.58.0 — Filtro da busca (só DOM): casa sem acento/caixa no
   * nome da linha, botão, grupo (h3) e seção (h2); esconde botão,
   * linha e seção vazios; abre <details> com resultado; durante a
   * busca o colapso de Manobras é suspenso e volta ao limpar.
   * Recursos/turno (status + a própria busca) nunca somem.
   * v2.62.0 — combina (AND) com o filtro por custo de ação:
   * custo conhecido fora do filtro some; sem custo declarado fica
   * visível com selo "sem custo declarado"; controles que não são
   * ação (ACOES_SEM_FILTRO_HUD) e condições ativas em destaque
   * nunca somem pelo filtro. Busca OU filtro suspendem o colapso
   * de seções (classe na raiz, CSS) e de grupos de Manobras —
   * limpar os dois restaura a apresentação persistida.
   */
  /**
   * v2.65.0 — Layout compacto da prévia aprovada, no design da
   * ficha: bloco único, info à esquerda (mesma altura da direita
   * minimizada), busca + abas por tipo de ação à direita e painel
   * que só expande ao clicar numa aba/atributo. Só apresentação:
   * os botões, handlers e estado são os de sempre — esta camada
   * classifica (abaDoBotaoHud), esconde o que saiu do HUD (turno/
   * alvo/iniciativa, movimento comum, condições completas,
   * rolagens soltas) e monta abas/favoritos-no-topo/atributos.
   * Nenhuma `position` na raiz da janela (regra v2.44.3).
   */
  _ligarLayoutCompactoHud() {
    const el = this.element;
    if (!el || !this.actor) return;
    el.classList.add("hud-layout-compacto");
    const conteudo = el.querySelector(".window-content") ?? el;
    const recursos = el.querySelector(".hud-recursos");
    // Barra direita: busca (movida da info) + abas numa linha.
    let barra = conteudo.querySelector(":scope > .hud-barra-abas");
    if (!barra) {
      barra = document.createElement("nav");
      barra.className = "hud-barra-abas";
      barra.setAttribute("aria-label", "Ações por tipo");
      const abas = document.createElement("div");
      abas.className = "hud-abas";
      abas.setAttribute("role", "tablist");
      for (const aba of CombatHud.ABAS_HUD) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hud-aba";
        b.dataset.hudAbaBotao = aba.id;
        b.setAttribute("role", "tab");
        b.setAttribute("aria-controls", "shinobi-hud-painel");
        b.textContent = aba.nome;
        b.title = aba.nome; // v2.86.0: nome inteiro quando a aba trunca
        b.addEventListener("keydown", (ev) => {
          const abasEls = [...barra.querySelectorAll("[data-hud-aba-botao]")];
          const i = abasEls.indexOf(b);
          const alvo = ev.key === "ArrowRight" ? abasEls[(i + 1) % abasEls.length]
            : ev.key === "ArrowLeft" ? abasEls[(i - 1 + abasEls.length) % abasEls.length]
            : ev.key === "Home" ? abasEls[0] : ev.key === "End" ? abasEls.at(-1) : null;
          if (alvo) { ev.preventDefault(); alvo.focus(); alvo.click(); }
        });
        b.addEventListener("click", () => { void this._abrirAbaHud(aba.id); });
        abas.appendChild(b);
      }
      barra.appendChild(abas);
      recursos?.after(barra);
    }
    // v2.94.0 — barra Manobras|Poder (só Padrão/Movimento; a
    // visibilidade é de _aplicarDivisaoAcaoHud).
    if (!barra.querySelector(":scope > .hud-divisoes-acao")) {
      const divisoes = document.createElement("div");
      divisoes.className = "hud-subabas hud-divisoes-acao";
      divisoes.setAttribute("role", "tablist");
      divisoes.setAttribute("aria-label", "Ataque, Manobras ou Poder");
      for (const [id, nome] of [["ataque", "Ataque"], ["manobras", "Manobras"], ["poder", "Poder"]]) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.setAttribute("aria-controls", "shinobi-hud-painel");
        b.dataset.divisaoAcao = id;
        b.textContent = nome;
        b.title = nome;
        b.addEventListener("keydown", (ev) => {
          const botoes = [...divisoes.querySelectorAll("[data-divisao-acao]")];
          const i = botoes.indexOf(b);
          const alvo = ev.key === "ArrowRight" ? botoes[(i + 1) % botoes.length]
            : ev.key === "ArrowLeft" ? botoes[(i - 1 + botoes.length) % botoes.length]
            : ev.key === "Home" ? botoes[0] : ev.key === "End" ? botoes.at(-1) : null;
          if (alvo) { ev.preventDefault(); alvo.focus(); alvo.click(); }
        });
        b.addEventListener("click", () => {
          if (!["padrao", "movimento"].includes(this._abaHud)) return;
          this._divisaoHud ??= {};
          this._divisaoHud[this._abaHud] = id;
          // v3.3.0 — divisão monta só as partes dela.
          const partes = CombatHud.partesDaAbaHud(this._abaHud, {
            divisao: id, ehMestre: !!globalThis.game?.user?.isGM });
          const faltam = partes.filter((pid) => !this._partesMontadasHud?.has(pid));
          if (faltam.length) void this.render({ parts: faltam });
          else this.aplicarBuscaHud();
        });
        divisoes.appendChild(b);
      }
      barra.appendChild(divisoes);
    }
    // v2.65.1 — Render parcial substitui a part dona e recria o nó
    // movido: deduplica antes de mover (busca/condições/fintas).
    const buscas = [...el.querySelectorAll(".hud-busca")];
    const busca = buscas.find((b) => b.parentElement === barra) ?? buscas[0] ?? null;
    for (const extra of buscas) if (extra !== busca) extra.remove();
    if (busca && busca.parentElement !== barra) barra.prepend(busca);
    // Favoritos: seção no topo do painel (a faixa antiga some).
    if (!conteudo.querySelector(":scope > .hud-favoritos-topo")) {
      const fav = document.createElement("section");
      fav.className = "hud-favoritos-topo";
      fav.setAttribute("aria-label", "Favoritos");
      barra.after(fav);
    }
    // v2.66.0 — painel rolavel proprio: info fixa, janela sem
    // scroll, teto de altura so no painel da aba.
    let painel = conteudo.querySelector(":scope > .hud-painel-rolavel");
    if (!painel) {
      painel = document.createElement("div");
      painel.className = "hud-painel-rolavel";
      barra.after(painel);
    }
    painel.id = "shinobi-hud-painel";
    painel.setAttribute("role", "tabpanel");
    painel.setAttribute("aria-label", "Ações do personagem");
    for (const filho of [...conteudo.children]) {
      if (filho === recursos || filho === barra || filho === painel) continue;
      painel.appendChild(filho);
    }
    // Atributos/sociais clicáveis da info.
    for (const chip of el.querySelectorAll("[data-hud-atributo]")) {
      if (chip.dataset.snsAtributo) continue;
      chip.dataset.snsAtributo = "1";
      chip.addEventListener("click", () => {
        const id = chip.dataset.hudAtributo;
        this._atributoHud = this._atributoHud === id ? null : id;
        this._abaHud = null;
            if (this._atributoHud && !this._partesMontadasHud?.has("rolagens")) {
          void this.render({ parts: ["rolagens"] });
        } else this.aplicarBuscaHud();
      });
    }
    // v2.85.0 — condições do jogador nascem na info (recursos.hbs,
    // faixa .hud-condicoes-jogador); nada é movido da gaveta.
    // v2.72.0 — sem separacoes: Fintar fica junto das demais
    // manobras, sem secao Fintas propria.

  }

  /** v2.67.0 refino 9/10 — altura adaptativa sem setPosition por
      aba (height auto + teto CSS) e scroll do painel preservado
      entre renders parciais. */
  _ajustarAlturaHud() {
    const painel = this.element?.querySelector(".hud-painel-rolavel");
    if (painel && this._scrollPainelHud != null) painel.scrollTop = this._scrollPainelHud;
    if (painel && !painel.dataset.snsScroll) {
      painel.dataset.snsScroll = "1";
      painel.addEventListener("scroll", () => { this._scrollPainelHud = painel.scrollTop; }, { passive: true });
    }
  }

  /** v2.70.0 — Expande para cima (referencia Argon: barra embaixo,
      bandeja abre p/ cima): base inferior fixa, topo sobe ao abrir
      aba e volta ao fechar. Base 880x240 minimizada (v2.84.0: menor/compacto, pedido Ricardo;
      antes 1100x240 da v2.72.2).
      v2.70.1 — causa do "nao expande" ao vivo: _onRender roda com
      rendered=false e antes de o nucleo posicionar a janela
      (pesquisa-janela-v14.md), entao o guard !rendered descartava a
      expansao na abertura e na 1a aba (que renderiza partes novas).
      Agora a intencao e registrada e o setPosition e adiado p/ o
      proximo frame, ja com a janela posicionada pelo nucleo. */
  _expandirParaCimaHud(aberto) {
    if (!this.element?.getBoundingClientRect) return;
    if (!!this._hudExpandido === !!aberto) return;
    this._hudExpandido = !!aberto;
    const aplicar = () => {
      const el = this.element;
      if (!el?.getBoundingClientRect || el.isConnected === false) return;
      const rect = el.getBoundingClientRect();
      if (!rect.height) return;
      const base = rect.top + rect.height;
      const altura = aberto
        ? Math.min(340, Math.max(240, (globalThis.innerHeight ?? 720) - 32))
        : 240;
      if (Math.abs(altura - rect.height) < 2) return;
      this.setPosition({ top: base - altura, height: altura });
    };
    if (typeof globalThis.requestAnimationFrame === "function") {
      globalThis.requestAnimationFrame(aplicar);
    } else aplicar();
  }

  /** v2.65.0 — Visibilidade do layout compacto (aba/atributo/busca). */
  _aplicarLayoutCompactoHud(busca = "") {
    const el = this.element;
    if (!el?.classList?.contains("hud-layout-compacto")) return;
    const aberto = !!busca || !!this._abaHud || !!this._atributoHud;
    el.classList.toggle("hud-painel-aberto", aberto);
    this._expandirParaCimaHud(aberto);
    for (const b of el.querySelectorAll("[data-hud-aba-botao]")) {
      const ativa = b.dataset.hudAbaBotao === this._abaHud && !busca;
      b.classList.toggle("on", ativa);
      b.setAttribute("aria-selected", ativa ? "true" : "false");
      b.setAttribute("aria-expanded", ativa ? "true" : "false");
      // roving tabindex: setas/Home/End navegam, Tab entra uma vez
      b.tabIndex = ativa || (!this._abaHud && b.dataset.hudAbaBotao === "padrao") ? 0 : -1;
    }
    for (const chip of el.querySelectorAll("[data-hud-atributo]")) {
      const ativo = chip.dataset.hudAtributo === this._atributoHud && !busca;
      chip.classList.toggle("on", ativo);
      chip.setAttribute("aria-expanded", ativo ? "true" : "false");
      chip.setAttribute("aria-pressed", ativo ? "true" : "false");
    }
    // Fora do painel: filtro/compacto/faixa antiga. Condições
    // ativas seguem só como informação à esquerda (token ativa).
    for (const sel of [".hud-filtro-detalhes",
      "[data-hud-favoritos]", "[data-hud-compacto]"]) {
      for (const no of el.querySelectorAll(sel)) no.hidden = true;
    }
    // Rolagens só no painel do atributo: resistência + perícias
    // ligadas (sociais: resistência + testes sociais ligados).
    const rolagens = el.querySelector(".hud-rolagens");
    if (rolagens) {
      const mostrar = !!this._atributoHud && !busca
        && !this._secaoObsoletaDomHud(rolagens);
      rolagens.hidden = !mostrar;
      if (mostrar) {
        for (const det of rolagens.querySelectorAll("details")) det.open = true;
        for (const b of rolagens.querySelectorAll("button[data-action]")) {
          const id = this._atributoHud;
          b.hidden = !(
            (b.dataset.action === "rollAtributo" && b.dataset.atributo === id)
            || (b.dataset.action === "rollPericia" && b.dataset.atributo === id)
            || (b.dataset.action === "rollSocial"
              && (b.dataset.social === id || b.dataset.atributoSocial === id)));
          if (this._indisponivelOcultoHud(b)) b.hidden = true;
          const estrela = b.nextElementSibling;
          if (estrela?.classList?.contains("hud-favorito-estrela")) estrela.hidden = b.hidden;
        }
        for (const det of rolagens.querySelectorAll("details")) {
          det.hidden = ![...det.querySelectorAll("button[data-action]")]
            .some((b) => !b.hidden);
        }
      }
    }
    // Painel fechado: nenhuma seção de mecânica aparece. Info e
    // barra de abas nunca somem. v2.65.2 — causa do branco ao vivo:
    // o .window-content do Foundry v14 é um <section>
    // (window.contentTag padrão "section"), então esconder "toda
    // section exceto recursos" escondia o próprio contêiner.
    const recursos = el.querySelector(".hud-recursos");
    if (recursos) recursos.hidden = false;
    const barra = el.querySelector(".hud-barra-abas");
    if (barra) barra.hidden = false;
    const conteudo = el.querySelector(".window-content");
    if (conteudo) conteudo.hidden = false;
    if (!aberto) {
      for (const secao of el.querySelectorAll("section")) {
        if (secao.classList.contains("window-content")) continue;
        if (!secao.classList.contains("hud-recursos")) secao.hidden = true;
      }
    }
    // v2.72.0 — sem separacoes: nenhum rotulo de secao na aba.
    this._montarFavoritosTopoHud(busca);
  }

  /** v2.65.0 — Favoritos no topo da aba/busca (estrela sobe o
   * item; o original some p/ não duplicar — identidade por chave). */
  _montarFavoritosTopoHud(busca = "") {
    const el = this.element;
    const topo = el?.querySelector(".hud-favoritos-topo");
    if (!topo) return;
    const { validos } = CombatHud.favoritosValidosHud(this.actor);
    const visiveis = validos.filter((f) => {
      const custos = CombatHud.custosAcaoBotaoHud({
        acao: f.acao, dataset: f.dataset, textoBotao: f.label });
      const aba = CombatHud.abaDoBotaoHud({ acao: f.acao, dataset: f.dataset, custos });
      if (busca) return CombatHud.correspondeBuscaHud(f.label, busca);
      return !!this._abaHud && (aba === this._abaHud || aba === "todas" || custos.includes(this._abaHud));
    });
    // v3.3.0 — teto visual de 4 no topo (orçamento); os demais
    // seguem favoritados na lista/busca, sem subir nem sumir.
    const noTopo = limitarFavoritosTopoHud(visiveis);
    topo.replaceChildren();
    topo.hidden = !noTopo.length;
    if (!noTopo.length) return;
    // v2.72.0 — favoritos sobem sem rotulo de separacao.
    const grade = document.createElement("div");
    grade.className = "hud-favoritos-grade";
    topo.appendChild(grade);
    const chaves = new Set(noTopo.map((f) => CombatHud.chaveFavoritoHud(f)));
    for (const favorito of noTopo) {
      const grupo = document.createElement("span");
      grupo.className = "hud-favorito-grupo";
      grupo.dataset.divisao = CombatHud.divisaoBotaoHud({ acao: favorito.acao, dataset: favorito.dataset });
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "hud-favorito";
      botao.setAttribute("aria-label", favorito.label);
      botao.textContent = favorito.label;
      // v2.68.0 — custo/saldo também no favorito do topo.
      const custoFav = [favorito.dataset.custoAcao,
        favorito.dataset.custoChakra ? `${favorito.dataset.custoChakra}${favorito.dataset.saldoChakra ? `/${favorito.dataset.saldoChakra}` : ""} Chakra` : ""]
        .filter(Boolean).join(" · ");
      if (custoFav) {
        const selo = document.createElement("span");
        selo.className = "hud-custo";
        selo.textContent = custoFav;
        botao.appendChild(selo);
      }
      botao.title = `${favorito.label} — clique usa · Shift+clique: opções`;
      if (busca) botao.setAttribute("data-hud-busca-caminho",
        CombatHud.caminhoBuscaHud({ acao: favorito.acao, dataset: favorito.dataset }));
      botao.classList.add(CombatHud._classeIconeHud(favorito.acao, favorito.dataset));
      if (favorito.acao === "modo" && favorito.dataset.modo) {
        botao.setAttribute("aria-pressed",
          this.actor?.modoAtivo?.(favorito.dataset.modo) ? "true" : "false");
      }
      botao.addEventListener("click", (event) => { void this._usarFavorito(favorito, event); });
      const remover = document.createElement("button");
      remover.type = "button";
      remover.className = "hud-favorito-remover";
      remover.textContent = "×";
      remover.setAttribute("aria-label", `Remover favorito ${favorito.label}`);
      remover.addEventListener("click", () => {
        void this._alternarFavorito({ ...favorito, actorUuid: this.actor.uuid });
      });
      grupo.append(botao, remover);
      grade.appendChild(grupo);
    }
    for (const b of el.querySelectorAll("button[data-action]")) {
      if (b.closest?.(".hud-favoritos-topo, [data-hud-favoritos]")) continue;
      if (!CombatHud.ACOES_HOTBAR.has(b.dataset.action)) continue;
      if (this._secaoObsoletaDomHud(b.closest?.("section"))) continue;
      const chave = CombatHud.chaveFavoritoHud(this._payloadDoBotao(b) ?? {});
      if (chaves.has(chave)) {
        b.hidden = true;
        const estrela = b.nextElementSibling;
        if (estrela?.classList?.contains("hud-favorito-estrela")) estrela.hidden = true;
        const linha = b.closest?.("li.item, .item");
        if (linha && ![...linha.querySelectorAll("button[data-action]")]
          .some((x) => !x.hidden)) linha.hidden = true;
      }
    }
  }

  _atualizarStatusBuscaHud({ busca = "", filtro = "todas", ativo = false, ocultosBusca = 0 } = {}) {
    const el = this.element;
    const statusEl = el?.querySelector("[data-hud-busca-status]");
    if (!el || !statusEl) return 0;
    const visivel = (no) => !!no && !no.hidden && !no.closest?.("[hidden]")
      && !no.closest?.("details:not([open])")
      && !no.closest?.(".hud-recursos, [data-hud-favoritos], .hud-filtro-detalhes");
    const botoes = [...el.querySelectorAll(".hud-painel-rolavel button[data-action]")]
      .filter((b) => visivel(b)
        && !["subAbaModos", "subAbaEquipamentos"].includes(b.dataset.action)
        && !b.classList.contains("hud-favorito-estrela"));
    const favoritos = [...el.querySelectorAll(".hud-favoritos-topo .hud-favorito")]
      .filter(visivel);
    const passivos = [...el.querySelectorAll(".hud-painel-rolavel [data-hud-busca-nome]")]
      .filter((c) => c.tagName !== "BUTTON" && visivel(c));
    const totalVisivel = botoes.length + favoritos.length + passivos.length;
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    if (!ativo) statusEl.textContent = "";
    else if (!totalVisivel) {
      statusEl.textContent = loc("SHINOBI.Hud.BuscaSemResultado", "Nenhuma ação encontrada.");
    } else if (busca) {
      statusEl.textContent = ocultosBusca
        ? `mostrando ${totalVisivel} de ${totalVisivel + ocultosBusca} — refine a busca`
        : loc("SHINOBI.Hud.BuscaResultados", "{n} ação(ões) encontrada(s)")
          .replace("{n}", String(totalVisivel));
    } else {
      const nomeFiltro = CombatHud.FILTROS_ACAO_HUD.find((f) => f.id === filtro)?.nome ?? filtro;
      statusEl.textContent = loc("SHINOBI.Hud.FiltroResultados", "{n} ação(ões) no filtro {filtro}")
        .replace("{n}", String(totalVisivel)).replace("{filtro}", nomeFiltro);
    }
    return totalVisivel;
  }

  aplicarBuscaHud(termo = this._buscaHud) {
    const el = this.element;
    if (!el) return 0;
    const busca = CombatHud.normalizarBuscaHud(termo);
    // v2.65.0 — a aba É o filtro por custo; busca suspende a aba e
    // limpar restaura a anterior. Atributo aberto mostra rolagens.
    const filtro = busca ? "todas" : (this._abaHud ?? "todas");
    const filtrando = !busca && !!this._abaHud;
    const ativo = !!busca || filtrando || !!this._atributoHud;
    const chavesFavoritos = new Set(CombatHud.favoritosValidosHud(this.actor).validos
      .map((f) => CombatHud.chaveFavoritoHud(f)));
    if (ativo) el.classList.add("hud-apresentacao-suspensa");
    else el.classList.remove("hud-apresentacao-suspensa");
    el.classList.toggle("hud-buscando", !!busca);
    const favoritosTopoBusca = busca
      ? limitarFavoritosTopoHud(CombatHud.favoritosValidosHud(this.actor).validos
        .filter((f) => CombatHud.correspondeBuscaHud(f.label, busca))) : [];
    const chavesTopoBusca = new Set(favoritosTopoBusca
      .map((f) => CombatHud.chaveFavoritoHud(f)));
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    const textoSemCusto = loc("SHINOBI.Hud.SemCustoDeclarado", "sem custo declarado");
    let visiveis = 0;
    let ocultosBusca = 0;
    this._vistosBuscaHud = new Set();
    // P1-2: na busca, só as partes do índice podem exibir botão;
    // seção de outro ator ou fora do índice fica escondida e fora
    // da contagem/teto (botão obsoleto nunca aparece).
    const partesValidasBusca = busca
      ? partesParaBuscaHud(termo, this._indiceBuscaHud()) : null;
    for (const secao of el.querySelectorAll("section")) {
      // v2.65.2 — .window-content é <section> no v14: não é seção
      // do HUD (processar escondia/duplicava tudo; ver layout).
      if (secao.classList.contains("window-content")) continue;
      if (this._secaoObsoletaDomHud(secao, partesValidasBusca)) {
        secao.hidden = true;
        continue;
      }
      const tituloSecao = secao.querySelector(":scope > h2")?.textContent ?? "";
      let tituloGrupo = "";
      const botoes = [];
      for (const no of secao.querySelectorAll("h3, button[data-action]")) {
        if (no.tagName === "H3") { tituloGrupo = no.textContent ?? ""; continue; }
        if (no.closest?.("[data-hud-favoritos]")) continue;
        // v2.62.0 — condição ativa em destaque: sempre visível
        // (a busca acha a mesma condição na lista completa).
        if (no.dataset.hudDestaque) { no.hidden = false; continue; }
        botoes.push(no);
        // v2.93.0 — subaba de Modos não é ação: visível só na aba
        // Modos sem busca (busca varre os três grupos).
        if (no.dataset.action === "subAbaModos") {
          no.hidden = !(filtrando && filtro === "modos");
          continue;
        }
        if (no.dataset.action === "subAbaEquipamentos") {
          no.hidden = !(filtrando && filtro === "equipamentos");
          continue;
        }
        const linha = no.closest?.("li, .item");
        let passa = true;
        if (busca) {
          // v2.63.2 — busca só no nome da ação/item: título de
          // seção/grupo, tooltip e texto vizinho faziam "bunshin"
          // casar manobras genéricas.
          const nomeLinha = linha?.querySelector?.(".item-nome")?.textContent ?? "";
          const contexto = [nomeLinha, no.dataset?.buscaNome ?? "", no.getAttribute?.("aria-label") ?? "",
            (no.textContent ?? "").replace(textoSemCusto, "")].join(" ");
          passa = CombatHud.correspondeBuscaHud(contexto, busca);
        }
        let semCusto = false;
        const isento = CombatHud.ACOES_SEM_FILTRO_HUD.has(no.dataset.action);
        const classeSecao = String(secao.className ?? "").split(/\s+/)
          .find((c) => c.startsWith("hud-")) ?? "";
        // Identidade p/ o descritor: data-sns-id ou item dono.
        const datasetBotao = { ...no.dataset, snsId: this._snsIdDoBotao(no) ?? undefined };
        const custos = CombatHud.custosAcaoBotaoHud({
          acao: no.dataset.action, dataset: datasetBotao,
          textoBotao: no.textContent ?? "",
          textoCusto: no.querySelector?.(".hud-custo")?.textContent ?? "",
          textoLinhaCusto: linha?.querySelector?.(".item-custo")?.textContent ?? "",
          grupo: secao.classList?.contains("hud-manobras") ? tituloGrupo : ""
        });
        const abaBotao = CombatHud.abaDoBotaoHud({
          acao: no.dataset.action, dataset: datasetBotao, secao: classeSecao, custos
        });
        // Saída p/ depuração/estilo — nunca entrada da classificação.
        no.dataset.hudAbaAtual = abaBotao ?? "";
        // v2.65.1 — Esconder tudo só com o layout compacto aplicado
        // e nunca os controles da info (descansar/recursos extras):
        // sem a classe, vale o comportamento v2.64.2 (visível).
        const compacto = el.classList?.contains("hud-layout-compacto");
        const naInfo = secao.classList?.contains("hud-recursos");
        if (!compacto || naInfo) passa = busca ? passa : true;
        else if (abaBotao === null) passa = false;
        else if (passa && filtrando) passa = abaBotao === filtro || abaBotao === "todas" || custos.includes(filtro);
        else if (passa && !busca && !this._atributoHud) passa = false;
        if (compacto && !naInfo && this._atributoHud && !busca) passa = false;
        // v2.68.0 — indisponível some (exceto modo ativo/favorito).
        if (passa && this._indisponivelOcultoHud(no, chavesFavoritos)) passa = false;
        // v2.65.0 — busca sem duplicados (mesma ação em duas
        // seções/grupos aparece uma vez; identidade por chave).
        if (passa && busca) {
          const chaveDup = CombatHud.chaveFavoritoHud(
            this._payloadDoBotao?.(no) ?? { acao: no.dataset.action, dataset: no.dataset });
          this._vistosBuscaHud ??= new Set();
          if (chavesTopoBusca.has(chaveDup)
            || this._vistosBuscaHud.has(chaveDup)) passa = false;
          else this._vistosBuscaHud.add(chaveDup);
        }
        if (busca && passa) {
          const nomeAba = CombatHud.ABAS_HUD.find((a) => a.id === abaBotao)?.nome
            ?? tituloSecao ?? "";
          const divisao = CombatHud.divisaoBotaoHud({
            acao: no.dataset.action, dataset: datasetBotao, secao: classeSecao });
          const nomeDivisao = { ataque: "Ataque", manobras: "Manobras", poder: "Poder" }[divisao] ?? "";
          const grupo = no.closest?.("[data-grupo-modos]")?.dataset?.grupoModos
            ?? no.closest?.("[data-grupo-equipamento]")?.dataset?.grupoEquipamento ?? "";
          const nomeGrupo = { manobra: "Manobra", poder: "Poder", aptidao: "Aptidão",
            armas: "Armas", utilitarios: "Utilitários", consumiveis: "Consumíveis" }[grupo] ?? "";
          no.setAttribute("data-hud-busca-caminho",
            CombatHud.caminhoBuscaHud({ acao: no.dataset.action, dataset: datasetBotao, secao: classeSecao, grupo })
            || [nomeAba, nomeGrupo || nomeDivisao].filter(Boolean).join(" › "));
        } else no.removeAttribute("data-hud-busca-caminho");
        // v3.3.0 — teto do orçamento na busca: exibe no máx. o teto
        // por vista; o resto conta no status (refinar o termo acha).
        if (passa && busca && visiveis + favoritosTopoBusca.length >= ORCAMENTO_HUD.tetoPorVista) {
          passa = false;
          ocultosBusca++;
        }
        no.hidden = !passa;
        if (passa && ativo && (busca || !isento)) visiveis++;
        // Selo do desconhecido: só durante o filtro, nunca só cor.
        let selo = no.querySelector?.(".hud-sem-custo") ?? null;
        if (passa && filtrando && semCusto) {
          if (!selo) {
            selo = document.createElement("span");
            selo.className = "hud-sem-custo";
            selo.setAttribute("aria-hidden", "true");
            no.appendChild(selo);
          }
          selo.textContent = textoSemCusto;
        } else if (selo) {
          if (selo.remove) selo.remove();
          else if (selo.parent) selo.parent.children.splice(selo.parent.children.indexOf(selo), 1);
        }
        // Estrela acompanha o botão filtrado (fora de linha também).
        const estrela = no.nextElementSibling;
        if (estrela?.classList?.contains("hud-favorito-estrela")) estrela.hidden = no.hidden;
      }
      // v3.5.0 — chip passivo casa na busca como informação (sem
      // botão, decisão preservada); fora da busca não muda.
      for (const chip of secao.querySelectorAll("[data-hud-busca-nome]")) {
        if (chip.tagName === "BUTTON") continue;
        if (!busca) { chip.hidden = false; continue; }
        let passaChip = CombatHud.correspondeBuscaHud(
          chip.dataset.hudBuscaNome ?? chip.textContent ?? "", busca);
        if (passaChip && visiveis + favoritosTopoBusca.length >= ORCAMENTO_HUD.tetoPorVista) {
          passaChip = false; ocultosBusca++;
        }
        chip.hidden = !passaChip;
        if (passaChip) {
          chip.setAttribute("data-hud-busca-caminho",
            secao.classList?.contains("hud-jutsus") ? "Padrão › Poder" : "Padrão › Aptidão");
          visiveis++;
        } else chip.removeAttribute("data-hud-busca-caminho");
      }
      if (!ativo) visiveis += botoes.length;
      // Linhas: somem se todos os botões somem; linha só de
      // informação casa pelo próprio texto na busca e fica no filtro.
      for (const linha of secao.querySelectorAll("li.item, .item, li.hud-estado")) {
        if (linha.closest?.("[data-hud-favoritos]")) continue;
        if (linha.querySelector?.("[data-hud-destaque]")) { linha.hidden = false; continue; }
        if (!ativo) { linha.hidden = false; continue; }
        const dentro = [...linha.querySelectorAll("button[data-action]")]
          .filter((b) => !b.dataset.hudDestaque);
        const chipVisivel = [...linha.querySelectorAll("[data-hud-busca-nome]")]
          .some((c) => c.tagName !== "BUTTON" && !c.hidden);
        linha.hidden = chipVisivel ? false : dentro.length
          ? dentro.every((b) => b.hidden)
          : !!busca && !CombatHud.correspondeBuscaHud(linha.querySelector?.(".item-nome")?.textContent ?? linha.textContent ?? "", busca);
      }
      for (const detalhes of secao.querySelectorAll("details")) {
        // P2-3: abertura manual do jogador (snsAbertoManual, via
        // toggle) sempre vence — details aberto não fecha sozinho
        // no próximo filtro/render/busca. Sem toque manual: busca
        // abre só o ramo que casa; limpar restaura o de antes dela
        // (snsAntesBusca); filtro mantém o recolhido de origem.
        const manual = detalhes.dataset.snsAbertoManual === undefined ? null
          : detalhes.dataset.snsAbertoManual === "1";
        if (!ativo) {
          detalhes.hidden = false;
          const antesBusca = detalhes.dataset.snsAntesBusca === undefined ? null
            : detalhes.dataset.snsAntesBusca === "1";
          this._definirDetailsAbertoHud(detalhes, aberturaDetailsHud({
            busca: "", manual, atual: detalhes.open, antesBusca }));
          delete detalhes.dataset.snsAntesBusca;
          continue;
        }
        if (busca && manual === null
          && detalhes.dataset.snsAntesBusca === undefined) {
          detalhes.dataset.snsAntesBusca = detalhes.open ? "1" : "0";
        }
        const temVisivel = [...detalhes.querySelectorAll("button[data-action]")]
          .some((b) => !b.hidden && !b.dataset.hudDestaque)
          || [...detalhes.querySelectorAll("[data-hud-busca-nome]")]
            .some((c) => c.tagName !== "BUTTON" && !c.hidden);
        const antesBusca = !busca && detalhes.dataset.snsAntesBusca !== undefined
          ? detalhes.dataset.snsAntesBusca === "1" : null;
        this._definirDetailsAbertoHud(detalhes, aberturaDetailsHud({
          busca, temVisivel, manual, atual: detalhes.open, antesBusca }));
        if (!busca) delete detalhes.dataset.snsAntesBusca;
        if (detalhes.classList?.contains("hud-poder-origem")
          || detalhes.classList?.contains("hud-contexto-poder")) {
          const divisaoAtual = this._divisaoHud?.[this._abaHud] ?? "ataque";
          detalhes.hidden = busca ? !temVisivel
            : !(filtrando && ["padrao", "movimento"].includes(filtro)
              && divisaoAtual === "poder");
        }
      }
      // v2.63.2 — títulos h4 das manobras somem sem resultado até o
      // próximo h4/h3 (busca "bunshin" deixava todos os títulos).
      for (const titulo of secao.querySelectorAll("h4")) {
        if (!ativo) { titulo.hidden = false; continue; }
        let algum = false;
        for (let irmao = titulo.nextElementSibling;
          irmao && !["H3", "H4"].includes(irmao.tagName); irmao = irmao.nextElementSibling) {
          if (irmao.matches?.("button[data-action]:not([hidden])")
            || irmao.querySelector?.("button[data-action]:not([hidden])")) { algum = true; break; }
        }
        titulo.hidden = !algum;
      }
      // Grupos (h3): título some sem resultado até o próximo h3;
      // irmãos recolhidos de Manobras reaparecem p/ busca/filtro.
      for (const titulo of secao.querySelectorAll(":scope > h3")) {
        let algum = false;
        for (let irmao = titulo.nextElementSibling;
          irmao && irmao.tagName !== "H3"; irmao = irmao.nextElementSibling) {
          if (!ativo) continue;
          if (irmao.hidden && !irmao.matches?.("li.item, .item, li.hud-estado")
            && irmao.querySelector?.("button[data-action]:not([hidden])")) {
            irmao.hidden = false;
          }
          if (!irmao.hidden) algum = true;
        }
        titulo.hidden = ativo && !algum
          && !(busca && CombatHud.correspondeBuscaHud(titulo.textContent ?? "", busca));
      }
      const status = secao.classList?.contains("hud-recursos");
      // v2.68.0 — seção vazia some (sem botão visível nem conteúdo
      // de informação); recursos nunca some.
      const secaoVazia = botoes.length === 0
        && !secao.querySelector?.(".hud-chip-info, .item-nome, select, input");
      const chipSecaoVisivel = [...secao.querySelectorAll("[data-hud-busca-nome]")]
        .some((c) => c.tagName !== "BUTTON" && !c.hidden);
      secao.hidden = status ? false : ativo && !chipSecaoVisivel
        && (secaoVazia || (botoes.length > 0 && botoes.every((b) => b.hidden)));
    }
    if (!ativo) this._ligarColapsoManobras();
    this._aplicarLayoutCompactoHud(busca);
    this._aplicarSubAbaModos(busca);
    this._aplicarDivisaoEquipamentosHud(busca);
    this._aplicarDivisaoAcaoHud(busca);
    // v3.5.1 — contador só depois de aba/divisão/subaba esconderem
    // o que não está na vista (Manobras contava o Desarmado oculto).
    const visiveisFinais = this._atualizarStatusBuscaHud({
      busca, filtro, ativo, ocultosBusca });
    this._ajustarAlturaHud();
    return visiveisFinais;
  }

  /** v2.93.0 — Subaba ativa de Modos: só o grupo dela aparece;
   * busca mostra os três (resultado não some atrás da subaba). */
  _aplicarSubAbaModos(busca = "") {
    const el = this.element;
    if (!el) return;
    let sub = this._subAbaModos ?? "manobra";
    const botaoSub = el.querySelector(`[data-subaba-modos="${sub}"]`);
    if (botaoSub?.disabled) { sub = "manobra"; this._subAbaModos = sub; }
    for (const grupo of el.querySelectorAll("[data-grupo-modos]")) {
      grupo.hidden = !busca && grupo.dataset.grupoModos !== sub;
    }
    for (const b of el.querySelectorAll("[data-subaba-modos]")) {
      const ativa = b.dataset.subabaModos === sub;
      b.classList.toggle("on", ativa);
      b.setAttribute("aria-selected", ativa ? "true" : "false");
      b.setAttribute("aria-controls", "shinobi-hud-painel");
      b.tabIndex = ativa ? 0 : -1;
    }
  }

  /** v2.94.0 — Divisão ativa de Padrão/Movimento: só a divisão
   * escolhida aparece (menos scroll); busca varre as duas e a
   * barra some. Favoritos do topo seguem a divisão deles. */
  _aplicarDivisaoAcaoHud(busca = "") {
    const el = this.element;
    if (!el) return;
    const barra = el.querySelector(".hud-divisoes-acao");
    const ativa = !busca && ["padrao", "movimento"].includes(this._abaHud);
    if (barra) barra.hidden = !ativa;
    if (!ativa) return;
    const divisao = this._divisaoHud?.[this._abaHud] ?? "ataque";
    for (const b of el.querySelectorAll("[data-divisao-acao]")) {
      const on = b.dataset.divisaoAcao === divisao;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    }
    for (const secao of el.querySelectorAll("section")) {
      if (secao.classList.contains("window-content")
        || secao.classList.contains("hud-recursos")) continue;
      const classe = String(secao.className ?? "").split(/\s+/)
        .find((c) => c.startsWith("hud-")) ?? "";
      for (const b of secao.querySelectorAll("button[data-action]")) {
        if (b.hidden || b.dataset.action === "subAbaModos") continue;
        if (CombatHud.divisaoBotaoHud({ acao: b.dataset.action,
          dataset: b.dataset, secao: classe }) !== divisao) {
          b.hidden = true;
          const estrela = b.nextElementSibling;
          if (estrela?.classList?.contains("hud-favorito-estrela")) estrela.hidden = true;
        }
      }
      for (const linha of secao.querySelectorAll("li.item, .item, li.hud-estado")) {
        const dentro = [...linha.querySelectorAll("button[data-action]")]
          .filter((b) => !b.dataset.hudDestaque);
        if (dentro.length && dentro.every((b) => b.hidden)) linha.hidden = true;
      }
      for (const detalhes of secao.querySelectorAll(
        "details.hud-poder-origem, details.hud-contexto-poder")) {
        detalhes.hidden = divisao !== "poder";
      }
      const visiveis = [...secao.querySelectorAll("button[data-action]")]
        .some((b) => !b.hidden);
      if (!visiveis) secao.hidden = true;
    }
    for (const grupo of el.querySelectorAll(".hud-favorito-grupo")) {
      if (grupo.dataset.divisao && grupo.dataset.divisao !== divisao) grupo.hidden = true;
    }
    const topo = el.querySelector(".hud-favoritos-topo");
    if (topo && ![...topo.querySelectorAll(".hud-favorito-grupo")].some((g) => !g.hidden)) {
      topo.hidden = true;
    }
  }

  static #onSubAbaModos(event, target) {
    if (target.disabled) return;
    this._subAbaModos = target.dataset.subabaModos ?? "manobra";
    this.aplicarBuscaHud();
  }

  /** v3.3.0 — Divisão de Equipamentos: Armas|Utilitários|Consumíveis,
   * uma por vez; busca varre as três. */
  static #onSubAbaEquipamentos(event, target) {
    if (target.disabled) return;
    this._grupoEquipamentoHud = target.dataset.divisaoEquipamento ?? "armas";
    this.aplicarBuscaHud();
  }

  _aplicarDivisaoEquipamentosHud(busca = "") {
    const el = this.element;
    if (!el) return;
    const grupos = [...el.querySelectorAll("[data-grupo-equipamento]")];
    if (!grupos.length) {
      for (const b of el.querySelectorAll("[data-divisao-equipamento]")) {
        b.classList.remove("on"); b.setAttribute("aria-selected", "false"); b.tabIndex = -1;
      }
      return;
    }
    let ativo = this._grupoEquipamentoHud;
    if (!grupos.some((g) => g.dataset.grupoEquipamento === ativo)) {
      ativo = grupos[0].dataset.grupoEquipamento;
      this._grupoEquipamentoHud = ativo;
    }
    for (const grupo of grupos) {
      grupo.hidden = !busca && grupo.dataset.grupoEquipamento !== ativo;
    }
    for (const b of el.querySelectorAll("[data-divisao-equipamento]")) {
      const on = b.dataset.divisaoEquipamento === ativo;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.setAttribute("aria-controls", "shinobi-hud-painel");
      b.tabIndex = on ? 0 : -1;
    }
  }

  /** Nova rodada: limites por rodada voltam (estado persistente). */
  sincronizarRodada(rodada, combatId = null) {
    if (this._estado.round === null || rodada !== this._estado.round || (combatId && this._estado.combatId !== combatId)) {
      resetarRodadaEstado(this._estado, rodada, combatId ?? this._estado.combatId);
      this._alvosSet = null;
      this._agendarSalvarEstado();
    }
  }

  /**
   * v2.59.0 — Efeitos de início de turno vivem no ator
   * (processarInicioTurnoCombate, documents.mjs) e rodam sem HUD
   * aberto; aqui só re-renderiza as partes afetadas.
   */
  async sincronizarTurno(combat) {
    if (combat?.combatant?.actor?.id === this.actor?.id) {
      this._sincronizarEstadoDaFlag();
      this.render({ parts: ["ataques", "modos", "recursos"] });
    }
  }

  /** Cena nova / combate encerrado: estado volta e modos de cena caem. */
  resetarCena() {
    resetarCenaEstado(this._estado);
    this._alvosSet = null;
    this._agendarSalvarEstado();
    if (this.actor) {
      for (const id of ["sharingan", "byakugan", "hachimon", "juuinka", "shunjutsu"]) {
        if (typeof this.actor.modoAtivo === "function" && this.actor.modoAtivo(id)) {
          this.actor.desativarModo(id, { silencioso: true });
        }
      }
      if (typeof this.actor._gravarModos === "function" && lerModos(this.actor).ataquePesado) {
        const modos = { ...lerModos(this.actor) };
        delete modos.ataquePesado;
        this.actor._gravarModos(modos);
      }
      if (typeof this.actor._gravarModos === "function" && lerModos(this.actor).esquivaCombateDefensivo) {
        const modos = { ...lerModos(this.actor) };
        delete modos.esquivaCombateDefensivo;
        this.actor._gravarModos(modos);
      }
      this.actor._usosKuchiyoseCena = 0;
    }
  }

  async close(options = {}) {
    this._esconderPreviaAcaoHud?.();
    // v3.3.0 — flush do debounce: fechar logo após mudar estado persiste.
    if (this._estadoPendente) {
      clearTimeout(this._salvarEstadoTimer);
      await this._salvarEstado();
    }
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
    this._sincronizarEstadoDaFlag();
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const sys = actor?.system ?? null;
    context.actor = actor;
    context.system = sys;
    // v2.63.0 — Contexto por parte de verdade: render parcial só
    // prepara os blocos das partes pedidas (sem parts = tudo, como
    // na abertura). Padrões vazios mantêm o bloco de veto seguro.
    const partesPedidas = Array.isArray(options?.parts) && options.parts.length
      ? new Set(options.parts) : null;
    const querParte = (...ids) => !partesPedidas || ids.some((id) => partesPedidas.has(id));
    context.jutsus = []; context.gruposPoderesHud = [];
    context.ferramentas = []; context.bijuu = [];
    context.jinchuuriki = { tem: false };
    // Poderes enriquecidos: custo efetivo (custo explícito, senão nível
    // usado — LB p. 84–86) e se há chakra para usar (o botão desabilita;
    // a validação de verdade vive em ShinobiItem.usar()).
    const chakraAtual = sys?.recursos?.chakra?.value ?? 0;
    const vitalidadeAtual = sys?.recursos?.vitalidade?.value ?? 0;
    context.saldoChakra = chakraAtual;
    context.saldoVitalidade = vitalidadeAtual;
    if (querParte("recursos")) {
    // v2.58.0 — favoritos válidos p/ faixa; órfão (item apagado) some
    // da faixa e avisa uma vez por ator/favorito, sem quebrar o HUD
    // (a poda na flag acontece no próximo favoritar/desfavoritar).
    {
      const { orfaos } = CombatHud.favoritosValidosHud(actor);
      CombatHud._orfaosAvisados ??= new Set();
      for (const orfao of orfaos) {
        const chaveAviso = `${actor?.id ?? "?"}|${CombatHud.chaveFavoritoHud(orfao)}`;
        if (CombatHud._orfaosAvisados.has(chaveAviso)) continue;
        CombatHud._orfaosAvisados.add(chaveAviso);
        const modelo = game.i18n?.localize?.("SHINOBI.Hud.FavoritoOrfao")
          ?? "Favorito removido da faixa: {nome} não está mais no personagem.";
        ui.notifications?.warn(modelo.replace("{nome}", orfao.label));
      }
    }
    }
    if (querParte("poderes", "manobras")) {
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): com o toggle
    // "queimar calorias", o custo de chakra é pago em Vitalidade
    // (2 Vit = 1 chakra) — o botão "Rolar" desabilita pela Vitalidade
    // nesse caso; a validação de verdade vive em ShinobiItem.usar().
    const temCorpulencia = typeof actor?.temCorpulencia === "function" ? actor.temCorpulencia() : false;
    // Poderes: jutsus + hijutsus (v0.4.0). O HUD mostra só o uso em
    // combate (nome, custo, botão) — a mecânica vive na ficha/item.
    const listarPoder = (i, hijutsu) => {
      const custo = (i.system.custoChakra ?? 0) > 0 ? i.system.custoChakra : (hijutsu ? (i.system.nivel ?? 0) : (i.system.nivelComprado ?? 0));
      // v2.3.0 — Selos de mão (LB p. 86): o selo é um pré-requisito — a
      // técnica usa selos ou não. Hijutsus não têm campo `selos` (vale a
      // regra geral: sim, salvo "sem selos" no texto da mecânica).
      // v2.8.0 — Efeitos catalogados do hijutsu (só nome, nível, ação e
      // custo — o texto completo vive na ficha; `acima` marca efeito de
      // nível maior que o do item, só aviso).
      // v2.20.0 — `custosPk`: sub-efeitos Kami Ninpou com custo em
      // Pontos Kami (H1 p. 59–61) — cada um vira um botão "Usar (N PK)".
      const nivelItem = hijutsu ? (i.system.nivel ?? 1) : (i.system.nivelComprado ?? 1);
      // Identidade do efeito p/ classificar pelo descritor (P1-7).
      const origemTipoEfeito = (i.system?.claId ?? "").trim() ? "cla" : "hijutsu";
      const origemIdEfeito = (i.system?.claId ?? "").trim()
        || (i.system?.hijutsuId ?? "").trim();
      const efeitos = hijutsu
        ? efeitosDoItemHijutsu(i)
          .filter((e) => (e.acao ?? "") !== "Item" && efeitoClaHijutsuVisivel(e, { ...posseClaHijutsu(actor), container: i }))
          .map((e) => ({
            id: e.id, nome: e.nome, nivel: e.nivel, acao: e.acao,
            snsId: origemIdEfeito
              ? `sns.efeito-restrito.${origemTipoEfeito}-${origemIdEfeito}.${e.id}` : "",
            custoChakra: e.custoChakra, custoVitalidade: e.custoVitalidade ?? null,
            saldoChakra: chakraAtual, fonte: e.fonte,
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
      const efeitoComum = efeitoComumPorId(i.system?.efeitoId ?? "");
      const donoItem = (actor?.items ?? []).find((x) => x.type === "jutsu"
        && (x.system?.poderId ?? "") === (i.system?.poderId ?? "") && !(x.system?.efeitoId ?? ""));
      const tierAprendido = donoItem
        ? (efeitosAprendidosPoder(i.system?.poderId ?? "", escolhasPoderItem(donoItem))
          .find((a) => a.efeitoId === (i.system?.efeitoId ?? ""))?.tier ?? 0) : 0;
      return { id: i.id, name: i.name, snsId: snsIdDeItem(i) ?? "",
        // v3.3.0 — origem p/ agrupar a vista Poder (poder dono, ou o
        // próprio hijutsu/clã; técnica avulsa cai em "Técnicas").
        origemHud: hijutsu ? i.name
          : (poderComumPorId(efeitoComum?.poderId ?? i.system?.poderId ?? "")?.nome ?? "Técnicas"),
        nomeBusca: [i.name, efeitoComum?.nome ?? "",
          poderComumPorId(efeitoComum?.poderId ?? i.system?.poderId ?? "")?.nome ?? ""].join(" "),
        acao: i.system?.acao || efeitoComum?.acao || "",
        custoChakra: custo, custoVitalidade: i.system.custoVitalidade ?? 0,
        saldoChakra: chakraAtual, saldoVitalidade: vitalidadeAtual,
        semChakra, hijutsu: !!hijutsu, exigeSelos: hijutsu ? true : (i.system.selos ?? true), nivel: nivelItem, tier: tierAprendido, efeitoId: i.system?.efeitoId ?? "", meteoros: (i.system?.efeitoId ?? "") === "meteoros", efeitos };
    };
    // v2.26.2 — itens de PODER (poderId) não são roláveis: só os
    // efeitos agrupados sob eles rolam. Sem isso o poder apareceria
    // como "Katon — 1 Chakra".
    // v2.94.0 — efeito aprendido tem poderId do dono e ENTRA no HUD;
    // só o item de poder (poderId sem efeitoId) fica fora.
    context.jutsus = [
      ...(actor?.items.filter((i) => i.type === "jutsu"
        && !((i.system?.poderId ?? "") && !(i.system?.efeitoId ?? ""))
        && !(i.system?.efeitoRestritoId ?? "")) ?? []).map((i) => listarPoder(i, false)),
      ...(actor?.items.filter((i) => i.type === "hijutsu") ?? []).map((i) => listarPoder(i, true))
    ];
    // v2.45.0 — Técnicas do clã possuídas no HUD (ex.: par do
    // Mangekyou + Susanoo, LB p. 183): grupo do clã com só os poderes
    // visíveis/possuídos, roláveis pelo mesmo fluxo da aba Poderes.
    const claNomeHud = claNomeDoAtor(actor);
    const temContainerCla = (actor?.items ?? []).some((i) => i.type === "hijutsu"
      && (i.system?.claId ?? "").trim() === claIdDoAtor(actor));
    if (claIdDoAtor(actor) && !temContainerCla) {
      const posseHud = posseClaHijutsu(actor);
      const efeitosClaHud = efeitosDeCla(claIdDoAtor(actor))
        .filter((e) => (e.acao ?? "") !== "Item" && (e.acao ?? "") !== "Aptidão"
          && efeitoClaHijutsuVisivel(e, posseHud))
        .map((e) => ({
          id: e.id, nome: e.nome, nivel: e.nivel, acao: e.acao,
          snsId: `sns.efeito-restrito.cla-${claIdDoAtor(actor)}.${e.id}`,
          custoChakra: e.custoChakra, custoVitalidade: e.custoVitalidade ?? null,
          saldoChakra: chakraAtual, fonte: e.fonte, img: e.img ?? null,
          acima: false, custosPk: [], botaoTamanho: false, rolavel: true
        }));
      if (efeitosClaHud.length) {
        context.jutsus.push({
          id: "cla", name: claNomeHud, origemHud: claNomeHud, custoChakra: 0, custoVitalidade: 0,
          semChakra: false, hijutsu: true, exigeSelos: true, nivel: null,
          efeitoId: "", meteoros: false, efeitos: efeitosClaHud
        });
      }
    }
    context.gruposPoderesHud = agruparPoderesPorOrigemHud(context.jutsus)
      .map((grupo) => ({ ...grupo,
        // Contagem de ações, não de entradas: poder rolável + efeito
        // rolável/tamanho + sub-efeito PK (passiva não conta).
        acoesHud: grupo.poderes.reduce((total, poder) => total
          + (poder.hijutsu ? 0 : 1)
          + (poder.efeitos ?? []).reduce((n, e) => n
            + ((e.rolavel || e.botaoTamanho) ? 1 : 0)
            + (e.custosPk?.length ?? 0), 0), 0)
      }));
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
      return e ? { id: e.id, nome: `${e.nome} (${e.poderId} Nv ${i.system?.nivelComprado || e.nivel})`, nivel: i.system?.nivelComprado || e.nivel } : null;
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
    context.contextoPoderHud = !!(context.jutsus.length
      || context.efeitosCombo.length || context.temSenjutsu);
    context.estadoKami = typeof actor?.estadoKami === "function"
      ? actor.estadoKami()
      : { voar: false, vooRapido: false, emissarioEstagio: 0, vooNivel: 0 };
    }
    if (querParte("recursos")) {
    const ativos = new Set();
    if (actor) {
      for (const e of actor.effects?.values() ?? []) {
        if (e.disabled) continue;
        for (const s of e.statuses ?? []) ativos.add(s);
      }
    }
    context.acumulosSangrando = typeof actor?.acumulosSangrando === "function" ? actor.acumulosSangrando() : 0;
    // v3.5.0 — só ativas, como informação; ativar/desativar é no token.
    context.condicoesAtivasLista = CONDICOES
      .filter((c) => ativos.has(`sns-${c.id}`))
      .map((c) => ({
        ...c,
        icone: iconeCondicao(c.id),
        acumulos: c.id === "sangrando" ? context.acumulosSangrando : 0,
        turnosRestantes: (() => { const e=[...(actor?.effects?.values() ?? [])].find((x)=>!x.disabled && x.statuses?.has(`sns-${c.id}`)); return e ? duracaoCondicaoRestante(e) : null; })()
      }));
    }
    if (querParte("acoes", "recursos", "modos")) {
    context.kawarimiUsado = this.kawarimiUsado;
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
        return { id, chaveNome: nomesEspeciais[id], atual: r.value ?? 0, max: r.max ?? 0 };
      });
    context.difEsquiva = actor?.difEsquiva?.() ?? 9;
    }
    if (querParte("ataques", "aptidoes", "acoes", "manobras", "modos", "rolagens", "recursos")) {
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
    context.temEsquivaDeRisco = !!bonus.esquivaDeRisco;
    const aptidoes = typeof actor?.aptidoesCombate === "function" ? actor.aptidoesCombate() : [];
    context.aptidoes = aptidoes.map(({ item, detalhe }) => {
      const escolha = resolverEscolhaAptidao(item,
        { parMangekyou: actor?.system?.claHijutsu?.parMangekyou ?? "" });
      return {
        id: item.id, name: item.name, efeito: detalhe.efeito, fonte: detalhe.fonte,
        categoria: escolha ? (escolha.pendente ? "escolha pendente" : escolha.nome) : "",
        nivel: item.system?.nivel ?? 1, todo: detalhe.todo ?? ""
      };
    });
    // v2.43.0 — botões de uso das Aptidões de Combate base no HUD.
    const temApt = (id) => typeof actor?.temAptidao === "function" ? actor.temAptidao(id) : false;
    context.usosAptidoesCombate = [
      ["ataqueEmMovimento", "Ataque em Movimento"], ["dePe", "De Pé"], ["rolamento", "Rolamento"],
      ["retiradaRapida", "Retirada Rápida"], ["trespassar", "Trespassar"],
      ["oportunistaNv2", "Oportunista Nível 2"], ["diligenteNv2", "Diligente Nível 2"]
    ].filter(([id]) => temApt(id) || (id === "diligenteNv2" && (actor?.nivelAptidao?.("diligente") ?? 0) >= 2))
      .map(([id, nome]) => ({ id, nome }));
    // v3.4.0 — só AÇÃO com aba vira botão na lista comum do HUD
    // (passiva=chip, modo=Modos, defesa/reação=card, controle=ficha).
    const rotuloAcao = { padrao: "Padrão", movimento: "Movimento", parcial: "Parcial", completa: "Completa" };
    for (const { detalhe } of aptidoes) {
      const desc = descritorHud(`sns.aptidao.${detalhe.id}`);
      if (!desc || desc.foraDoHud) continue;
      if (desc.tipoSuperficie !== "acao") continue;
      if (!["padrao", "movimento", "parcial", "completa"].includes(desc.categoriaAcao)) continue;
      if (context.usosAptidoesCombate.some((u) => u.id === detalhe.id)) continue;
      context.usosAptidoesCombate.push({ id: detalhe.id, nome: detalhe.nome, snsId: desc.snsId, custoAcao: rotuloAcao[desc.categoriaAcao] });
    }
    context.temMiraApurada = temApt("miraApurada");
    context.temRoubar = temApt("roubar");
    context.temRashoumon = temApt("rashoumon");
    // v2.88.0 — Oportunista: calculo visivel no HUD (pedido Ricardo)
    context.ataquesOportunosHud = bonus.ataquesOportunos ?? 1;
    context.temDiligente = temApt("diligente");
    context.temMobilidade = temApt("mobilidade");
    }
    if (querParte("armasFogo")) {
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
    }
    if (querParte("ferramentas")) {
    // v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
    // LB p. 130, 134–135): só as ferramentas do personagem, com
    // alcance efetivo (Arremessador) e ação efetiva (Utilitarista
    // Rápido). O catálogo vive na ficha.
    const bonusFerramentas = typeof actor?.bonusFerramentas === "function" ? actor.bonusFerramentas() : {};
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
    }
    if (querParte("manobras", "modos", "acoes", "ataques", "equipamentos")) {
    context.temSaqueRapido = typeof actor?.temAptidao === "function" ? actor.temAptidao("saqueRapido") : false;
    // v2.94.3 — Avaliar/Auxiliar Aliado fora do HUD (mesa resolve).
    context.temManobraDistancia = typeof actor?.temManobra === "function"
      ? (actor.temManobra("desarmeDistancia") || actor.temManobra("flechadaJoelho")) : false;
    // v2.6.0 — Manobras de combate restantes (LB p. 261–268): postura
    // atual (lida do ator), limites por rodada e jutsus que podem
    // anular técnicas (só Ninpou — LB p. 266–267).
    context.postura = typeof actor?.postura === "function" ? actor.postura() : "nenhuma";
    context.ataqueOportunoUsado = this.ataqueOportunoUsado;
    context.fintarUsada = this.fintarUsada;
    // v2.69.0 — escolhas, não texto livre: atores da cena (aliado da
    // finta/origem da condição) e técnicas conhecidas (Defender).
    context.atoresCena = [...new Set(
      [...(globalThis.canvas?.tokens?.placeables ?? [])].map((t) => t?.name ?? t?.document?.name)
        .concat([...(globalThis.game?.actors ?? [])].map((a) => a?.name))
        .filter((n) => n && n !== actor?.name))].map((nome) => ({ nome }));
    context.tecnicasDefensivas = (context.jutsus ?? []).filter((j) => !j.hijutsu)
      .map((j) => ({ id: j.id, nome: j.name, custoChakra: j.custoChakra }));
    context.jutsusNinpou = typeof actor?.jutsus === "function"
      ? actor.jutsus().filter((j) => !(j.system?.poderId ?? "") && (j.system?.danoBaseTipo ?? "").toLowerCase() === "ninpou").map((j) => ({ id: j.id, name: j.name, nivelUsado: j.system?.nivelComprado ?? 0 }))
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
    // Equipamentos da ficha (para Desarme à Distância / Flechada no Joelho:
    // o jogador escolhe a arma de Arremesso ou de Disparo usada — GAS p. 32–33).
    context.equipamentos = [...(actor?.items ?? [])].filter((i) => i.type === "equipamento" && (actor.ehArmaCorpoACorpo?.(i) || actor.ehArmaDistancia?.(i)))
      .sort((a, b) => Number(!!b.system?.equipada) - Number(!!a.system?.equipada))
      .map((i) => ({ id: i.id, name: i.name, equipada: !!i.system?.equipada })); // v2.68.0 equipada primeiro = padrao do select
    // v2.71.0 — ataques por arma do inventario + aba Equipamentos
    // (so armas: o que o sistema precisa saber p/ dano etc.).
    // v2.85.1 — item "Ataque Desarmado" no inventario duplicava o
    // botao fixo Desarmado (CC) do template: fora dos ataques por arma.
    const ehItemDesarmadoHud = (i) => ["desarmado", "ataque desarmado"]
      .includes(String(i?.name ?? "").trim().toLowerCase());
    context.ataquesArmas = [...(actor?.items ?? [])]
      .filter((i) => i.type === "equipamento" && !ehItemDesarmadoHud(i) && (actor.ehArmaCorpoACorpo?.(i) || actor.ehArmaDistancia?.(i)))
      .sort((a, b) => Number(!!b.system?.equipada) - Number(!!a.system?.equipada))
      .map((i) => ({ id: i.id, name: i.name, equipada: !!i.system?.equipada,
        cc: !!actor.ehArmaCorpoACorpo?.(i), cd: !!actor.ehArmaDistancia?.(i),
        danoArma: i.system?.danoArma ?? 0 }));
    context.armasEquipaveis = context.ataquesArmas;
    // v2.74.0 — Aba Equipamentos separada em Armas / Utilitarios /
    // Consumiveis (pedido Ricardo), mesma classificacao da ficha:
    // utilitario = ferramentaId (Ferramentas Shinobi Utilitarias,
    // GAS p. 59-60); consumivel = secao "itens" do
    // secaoEquipamento (grupo Consumiveis da ficha, v2.29.0).
    // Armaduras/municoes ficam fora (so os 3 grupos pedidos).
    context.utilitariosHud = typeof actor?.ferramentas === "function"
      ? actor.ferramentas().map((item) => ({
        id: item.id, name: item.name,
        quantidade: item.system?.quantidade ?? 0,
        acao: typeof actor.acaoEfetivaFerramenta === "function"
          ? actor.acaoEfetivaFerramenta(item) : ""
      })) : [];
    context.consumiveisHud = [...(actor?.items ?? [])]
      .filter((i) => i.type === "equipamento"
        && typeof actor.secaoEquipamento === "function"
        && actor.secaoEquipamento(i) === "itens")
      .map((i) => ({ id: i.id, name: i.name, quantidade: i.system?.quantidade ?? 0 }));
    }
    if (querParte("kuchiyose")) {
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
    }
    if (querParte("kugutsu")) {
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
    }
    if (querParte("bijuu")) {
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
    }
    if (querParte("jinchuuriki", "modos")) {
    // v2.1.0 — Jinchuuriki completo (H1 p. 22–52): só o uso em combate
    // — técnicas gerais e efeitos exclusivos da Bijuu escolhida. A
    // tabela completa vive na ficha.
    context.jinchuuriki = typeof actor?.resumoJinchuuriki === "function" ? actor.resumoJinchuuriki() : { tem: false };
    }
    if (querParte("samurai")) {
    // v2.5.0 — Samurai completo (H1 p. 75–78): resumo das 7 aptidões
    // restantes (as 2 de selos ficam na parte "poderes", v2.3.0).
    context.samurai = typeof actor?.resumoSamurai === "function" ? actor.resumoSamurai() : { tem: false };
    }
    // v2.18.0 — HUD reorganizado por ataque e por ação.
    const flagsAptidoes = this._flagsAptidoes();
    context.temPontoCego = flagsAptidoes.pontoCego;
    context.temIaido = flagsAptidoes.iaido;
    // Modo Investida (LB p. 263–264) e penalidade de defesa.
    context.modoInvestida = this.modoInvestida ? { ...this.modoInvestida, ativo: true } : null;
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
    if (querParte("ataques")) {
    // Camuflagem em névoa (LB p. 273): detecção da região + teste de
    // localização (LB p. 41) + dado de erro no ataque.
    context.camuflagemAlvo = this._detectarCamuflagem();
    }
    // Modos (LB/H1): só os que o ator tem; o Jinchuuriki fica na
    // parte dele (sem duplicar).
    context.modos = querParte("modos") ? this._listarModos() : [];
    // v2.64.0 — Modos de poder × modos de combate: Jinchuuriki,
    // Juuinka, Sennin/Eremita, Hachimon, doujutsu e formas de um
    // lado; declaração p/ o próximo ataque (Combate Defensivo,
    // Ataque Poderoso, Golpe Atemi) do outro, junto de postura e
    // Mira Apurada no template. Mesmo toggle/estado de sempre.
    // v2.93.0 — aba Modos dividida (pedido Ricardo): Manobra
    // primeiro, depois Poder (Jinchuuriki/Eremita) e Aptidão
    // (Juuinka/Sharingan); subabas alternam sem sair da aba.
    context.modosManobra = context.modos.filter((m) => grupoDoModo(m.id) === "manobra");
    context.modosPoder = context.modos.filter((m) => grupoDoModo(m.id) === "poder");
    context.modosAptidao = context.modos.filter((m) => grupoDoModo(m.id) === "aptidao");
    context.modosCombate = context.modosManobra; // alias legado
    // v3.3.0 — bloco único Poder/Aptidão no template (sem cópia).
    context.gruposModosHud = [
      { id: "poder", modos: context.modosPoder },
      { id: "aptidao", modos: context.modosAptidao }
    ];
    context.subAbaModos = ["poder", "aptidao"].includes(this._subAbaModos)
      && !(this._subAbaModos === "poder" ? context.modosPoder : context.modosAptidao).length
      ? "manobra" : (this._subAbaModos ?? "manobra");
    this._subAbaModos = context.subAbaModos;
    context.temModosHud = !!actor;
    // v2.64.0 — Rolagens rápidas (mesmos fluxos da ficha Principal):
    // atributos, habilidades, perícias e sociais com o valor que
    // entra no 2d8. Perícia treinada sem ponto nasce desabilitada
    // com o motivo no title (LB p. 35), como na ficha.
    if (querParte("rolagens", "recursos")) {
      const yinYang = typeof actor?.opcaoAtiva === "function"
        ? actor.opcaoAtiva("yinYang") : !!sys?.configuracoes?.yinYang;
      context.rolagensAtributos = ATRIBUTOS.map((a) => ({
        ...a, valor: typeof actor?.precisaoAtributo === "function"
          ? actor.precisaoAtributo(a.id) : (sys?.atributos?.[a.id]?.precisao ?? 0)
      }));
      context.rolagensHabilidades = [
        ["cc", "Combate Corporal", "CC"], ["cd", "Combate à Distância", "CD"],
        ["esq", "Esquiva", "ESQ"], ["lm", "Ler Movimento", "LM"]
      ].map(([id, nome, abrev]) => ({
        id, nome, abrev,
        valor: typeof actor?.habilidadeEfetiva === "function"
          ? actor.habilidadeEfetiva(id) : (sys?.habilidades?.[id]?.valor ?? 0)
      }));
      context.rolagensPericias = PERICIAS
        .filter((per) => actor?.type === "invocacao" || !per.somenteInvocacao)
        .map((per) => {
          const pontos = sys?.pericias?.[per.id]?.pontos ?? 0;
          const bloqueada = !!per.treinada && pontos < 1 && actor?.type !== "invocacao";
          return {
            ...per, pontos, bloqueada,
            valor: typeof actor?.periciaEfetiva === "function"
              ? actor.periciaEfetiva(per.id) : (sys?.pericias?.[per.id]?.precisao ?? 0)
          };
        });
      context.rolagensSociaisAtributos = yinYang
        ? [{ id: "yin", nome: "Yin", valor: sys?.sociais?.yin?.valor ?? 0 },
           { id: "yang", nome: "Yang", valor: sys?.sociais?.yang?.valor ?? 0 }]
        : ATRIBUTOS_SOCIAIS.map((a) => ({ ...a, valor: sys?.sociais?.[a.id]?.valor ?? 0 }));
      context.rolagensSociaisTestes = yinYang
        ? ACOES_SOCIAIS_YIN_YANG.map((a) => ({ ...a, valor: sys?.derivados?.acoesSociais?.[a.id] ?? 0 }))
        : TESTES_SOCIAIS.map((t) => ({ ...t, valor: sys?.derivados?.testesSociais?.[t.id] ?? 0 }));
    }
    // Regiões de névoa da cena (só o mestre vê — a configuração é do
    // mestre, não do jogador).
    context.regioesNevoa = (querParte("nevoa") && globalThis.game?.user?.isGM) ? this._listarRegioesNevoa() : null;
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
    if ((actor.nivelSenjutsu?.() ?? 0) > 0) {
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
    if (temApt("shunjutsu")) push("shunjutsu"); // v2.97.0 modo Shinobi
    for (const m of MODOS_MANOBRA_DETALHES) if (temApt(m.id)) push(m.id);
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
  /** v2.71.0 — Ataque por arma do inventario: equipa se preciso e
   * segue a sequencia do sistema (CC Golpear / CD Disparar-Lancar
   * pelo fluxo ataque-vs-defesa). */
  static async #onAtacarArma(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.armaId ?? "");
    if (!item) return;
    if (!item.system?.equipada && typeof actor.equiparArma === "function") {
      await actor.equiparArma(item);
    }
    if (target.dataset.modo === "cd") await CombatHud.#onAtacarCD.call(this, event, target);
    else await CombatHud.#onAtacarCC.call(this, event, target);
    this.render({ parts: ["ataques", "equipamentos"] });
  }

  /** v2.71.0 — Aba Equipamentos: equipar/desequipar arma (toggle). */
  static async #onEquiparArmaHud(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.armaId ?? "");
    if (!item) return;
    if (item.system?.equipada) await item.update({ "system.equipada": false });
    else if (typeof actor.equiparArma === "function") await actor.equiparArma(item);
    this.render({ parts: ["equipamentos", "ataques", "manobras"] });
  }

  /** v2.74.0 — Consumivel da aba Equipamentos: sem automacao de
   * uso (o livro nao define efeito generico) — clique abre a
   * ficha do item, onde quantidade/descricao vivem. */
  static async #onAbrirItemHud(event, target) {
    const item = this.actor?.items.get(target.dataset.itemId ?? "");
    item?.sheet?.render({ force: true });
  }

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
    const flanqueando = detec.flanqueado; // v2.72.2 sem caixa no HUD: so deteccao automatica
    const difAlvo = difBase === null ? null : difBase - (flanqueando ? 1 : 0);
    const arma = typeof actor.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    // v2.20.0 — Desarmado: a forma em uso (básica com Punho de Ferro,
    // Juuken, Potência da Besta ou Nekozume) define o dano, o rótulo
    // e o tipo de dano — ver ataqueDesarmado(). Com arma, como antes.
    const forma = !arma && typeof actor.ataqueDesarmado === "function" ? actor.ataqueDesarmado() : null;
    // v2.88.0 — Ambidestria: soma o dano das duas leves equipadas.
    const parAmbidestria = typeof actor.armasAmbidestria === "function" ? actor.armasAmbidestria() : [];
    const danoArma = parAmbidestria.length
      ? parAmbidestria.reduce((s, a) => s + (a.system?.danoArma ?? 0), 0)
      : arma ? (arma.system?.danoArma ?? 0) : (forma?.danoArma ?? 0);
    const label = parAmbidestria.length ? `Golpear (${parAmbidestria.map((a) => a.name).join(" + ")})`
      : arma ? `Golpear (${arma.name})` : `Golpear (${forma?.nome ?? "desarmado"})`;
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
      await actor.rollInvestida({ manobra: "ataque", danoArma, danoBase: forma ? forma.danoBase : null, flanqueando, camuflagem: cam.camuflagem, label, desarmado: !arma, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", armaNome: arma ? arma.name : "", tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, acaoCompleta: acaoCompletaInv, distancia: cam.distanciaM });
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
      await actor.iniciarFluxoAtaqueDefesa("cc", { difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, nota, camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, acaoCompleta, defensor: alvoCC, flanqueando });
      return;
    }
    await actor.rollAtaque("cc", { difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, nota, camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, acaoCompleta });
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
    const label = arma ? `Ataque à Distância (${arma.name})` : "Ataque à Distância (desarmado)";
    // v2.88.0 — Atirador + Mira Apurada tambem no CD atual do HUD
    // (antes so Disparar/Lancar legados somavam).
    const danoBaseCD = arma && typeof actor._danoBaseArmaDistancia === "function"
      ? actor._danoBaseArmaDistancia(arma) : actor.danoBaseDistancia(0);
    const bonusMira = typeof actor._consumirMiraApurada === "function" ? await actor._consumirMiraApurada() : 0;
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(cam.motivo); return; }
    // v2.26.0 — passa o nome da arma (Usar Arma −3, crítico da arma,
    // pré-requisitos) e a distância do alvo mirado (penalidade de
    // alcance, LB p. 129) ao rollAtaque.
    // v2.29.0 — Com alvo marcado com T, o ataque passa pelo fluxo
    // ataque-vs-defesa (LB p. 256); sem alvo, o fluxo atual continua.
    const alvoCD = this._alvoMarcado();
    if (alvoCD) {
      await actor.iniciarFluxoAtaqueDefesa("cd", { difAlvo, danoBase: danoBaseCD, label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, defensor: alvoCD, flanqueando: false, bonusPrecisao: bonusMira, nota: bonusMira ? "Mira Apurada: +1 de precisão em CD (LB p. 58–60)." : "" });
      return;
    }
    await actor.rollAtaque("cd", { difAlvo, danoBase: danoBaseCD, label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", distancia: cam.distanciaM, bonusPrecisao: bonusMira, nota: bonusMira ? "Mira Apurada: +1 de precisão em CD (LB p. 58–60)." : "" });
  }

  /** Bloqueio: teste resistido de CC (LB p. 255). Compare com o ataque. */
  static async #onDefenderBloqueio() {
    if (this.actor) await this.actor.rollDefesa("cc", "Bloqueio (CC) — compare com o total do ataque");
  }

  /** Antecipar: teste resistido de LM (LB p. 255–256). */
  static async #onDefenderAntecipar() {
    if (this.actor) await this.actor.rollDefesa("lm", "Antecipar (LM) — compare com o total do ataque");
  }

  /** v2.64.0 — Esquiva é Dif fixa (9 + ESQ, LB p. 255–256), sem
   * teste do defensor: um clique anuncia a Dif no chat p/ resolver
   * contra o total do ataque, sem inventar rolagem. */
  static async #onDefenderEsquiva() {
    if (!this.actor) return;
    const dif = typeof this.actor.difEsquiva === "function" ? this.actor.difEsquiva() : 9;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      flavor: "Esquiva",
      content: `<p><strong>${escaparHtml(this.actor.name)}</strong> defende com <strong>Esquiva</strong>: o atacante testa contra <strong>Dif ${dif}</strong> (9 + ESQ, LB p. 255–256).</p>`,
      messageMode: "public"
    });
  }

  /** Jinchuuriki: estado nos Modos de Poder, técnicas na parte dele. */
  static async #onAbrirJinchuuriki() {
    const secao = this.element?.querySelector(".hud-jinchuuriki");
    if (!secao) return;
    if (secao.classList.contains("hud-secao-recolhida")) {
      secao.querySelector(".hud-secao-alternar")?.click();
    }
    secao.scrollIntoView?.({ block: "start", behavior: "smooth" });
  }

  /* --- v2.64.0 — Rolagens rápidas: mesmos fluxos da ficha
   * Principal (rollAtributo/rollTeste/rollTesteSocial), um clique. */
  static async #onRollAtributoHud(event, target) {
    const actor = this.actor; if (!actor) return;
    const id = target.dataset.atributo;
    const nome = ATRIBUTOS.find((a) => a.id === id)?.nome ?? id;
    if (id === "int" && actor.falhaAutomaticaInteligencia?.()) {
      await actor.postarFalhaInteligencia(nome); return;
    }
    if (typeof actor.rollAtributo === "function") await actor.rollAtributo(id);
    else await actor.rollTeste(actor.precisaoAtributo(id), nome);
  }

  static async #onRollPericiaHud(event, target) {
    const actor = this.actor; if (!actor) return;
    const id = target.dataset.pericia;
    const per = PERICIAS.find((x) => x.id === id);
    if (per?.atributo === "int" && actor.falhaAutomaticaInteligencia?.()) {
      await actor.postarFalhaInteligencia(per.nome); return;
    }
    const pontos = actor.system?.pericias?.[id]?.pontos ?? 0;
    if (per?.treinada && pontos < 1 && actor.type !== "invocacao") {
      ui.notifications.warn(`${per.nome} é uma perícia treinada — precisa de ao menos 1 ponto gasto para ser usada (LB p. 35).`);
      return;
    }
    await actor.rollTeste(actor.periciaEfetiva(id), per?.nome ?? id);
  }

  static async #onRollHabilidadeHud(event, target) {
    const actor = this.actor; if (!actor) return;
    const id = target.dataset.habilidade;
    const nome = { cc: "Combate Corporal", cd: "Combate à Distância", esq: "Esquiva", lm: "Ler Movimento" }[id] ?? id;
    const valor = typeof actor.habilidadeEfetiva === "function"
      ? actor.habilidadeEfetiva(id) : actor.habilidade(id);
    await actor.rollTeste(valor, nome);
  }

  static async #onRollSocialHud(event, target) {
    const actor = this.actor; if (!actor) return;
    const id = target.dataset.social;
    const atributo = [...ATRIBUTOS_SOCIAIS, { id: "yin", nome: "Yin" }, { id: "yang", nome: "Yang" }]
      .find((a) => a.id === id);
    if (atributo) {
      await actor.rollTeste(actor.system?.sociais?.[id]?.valor ?? 0, atributo.nome);
      return;
    }
    const teste = [...TESTES_SOCIAIS, ...ACOES_SOCIAIS_YIN_YANG].find((t) => t.id === id);
    await actor.rollTesteSocial(id, teste?.nome ?? id);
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
    if (this.modoInvestida && !(excecao && (item.system?.nivelComprado ?? item.system?.nivel ?? 0) >= excecao.nivelMin)) {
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
    // v2.69.0 — CC do inimigo é o do alvo marcado (LB p. 40); sem
    // alvo, 0 (não inventa).
    const alvoCc = combateProximo ? this._alvoMarcado() : null;
    const ccInimigo = alvoCc && typeof alvoCc.habilidade === "function" ? alvoCc.habilidade("cc") : 0;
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
    await item.usar({ elementoOponente, combateProximo, ccInimigo, aceitarMenos3, pagarComVitalidade, danoRecebido, meteorosMirado, abrirOpcoesUso: !!event?.shiftKey, semDialogoUso: !!event?.semDialogoUso });
  }

  /** v2.43.0 — Uso declarado de Aptidão de Combate base (documents.usarAptidaoCombate). */
  static async #onUsarAptidaoCombate(event, target) {
    if (target.dataset.snsId) await this.actor?.usarDescritor(target.dataset.snsId);
    else await this.actor?.usarAptidaoCombate(target.dataset.aptidao);
    this.render({ parts: ["aptidoes"] });
  }
  static async #onMirarApurada() { await this.actor?.mirarApurada(); this.render({ parts: ["modos", "aptidoes"] }); }
  static async #onRoubar() { await this.actor?.rollRoubar(); this.render({ parts: ["aptidoes", "equipamentos", "ataques"] }); }
  static async #onRashoumon() { await this.actor?.rollRashoumon(); this.render({ parts: ["aptidoes", "recursos"] }); }
  static async #onRashoumonDefesa() { await this.actor?.rollRashoumonDefesa(); }

  static async #onRefazerIniciativa() { await this.actor?.refazerIniciativaDiligente(); this.render({ parts: ["aptidoes"] }); }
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
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: "In'yu Shoumetsu" },
      content: `<p><label>${game.i18n.localize("SHINOBI.UltimoDanoRecebido")} <input type="number" name="dano" value="${guardado}" min="0" step="1" autofocus /></label></p>`,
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
   * v2.62.0 — Shift+clique ajusta ±5 (title/aria do botão ensinam;
   * o clamp 0/máx. continua no ator).
   */
  static async #onAjustarRecurso(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const id = target.dataset.recurso ?? "";
    const delta = CombatHud.deltaRecursoHud(target.dataset.delta ?? 0, !!event?.shiftKey);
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
    const res = await actor.usarEfeitoClaHijutsu(target.dataset.efeitoId ?? "", { abrirOpcoesUso: !!event?.shiftKey, semDialogoUso: !!event?.semDialogoUso });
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

  /** Identificar a posição de quem disparou (Perceber Dif 14, GAS p. 56). */
  static async #onIdentificarDisparo() {
    const actor = this.actor;
    if (!actor) return;
    await actor.rollIdentificarDisparo();
  }

  /* --- v2.5.0 — Samurai completo (H1 p. 75–78) --- */

  /** v2.69.0 — Dano/katana derivam da espada equipada; só estado
   * declarado fica (lâmina ativa, duas espadas). */
  #controlesSamurai() {
    const secao = this.element?.querySelector(".hud-samurai");
    const arma = typeof this.actor?.armaCorpoACorpoEquipada === "function"
      ? this.actor.armaCorpoACorpoEquipada() : null;
    return {
      danoArma: arma?.system?.danoArma ?? 0,
      laminaAtiva: !!secao?.querySelector("[data-lamina-ativa]")?.checked,
      duasEspadas: !!secao?.querySelector("[data-duas-espadas]")?.checked,
      katana: ehKatana(arma)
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

  /** Tick manual de Sangrando (fora de combate/o automático é no início do turno). */
  static async #onSofrerSangramento() {
    const actor = this.actor;
    if (!actor) return;
    const acumulos = typeof actor.acumulosSangrando === "function" ? actor.acumulosSangrando() : 0;
    if (!acumulos) { ui.notifications.warn("Sem acúmulos de Sangrando marcados."); return; }
    const res = await actor.sofrerSangramento(acumulos);
    ui.notifications.info(`Sangrando ×${acumulos}: −${2 * acumulos} Vit. Vitalidade: ${res.valor} (${res.faixa}).`);
    this.render({ parts: ["recursos"] });
  }

  /** +/− acúmulo de Sangrando (0 remove a condição e o ícone do token). */
  static async #onAjustarSangrando(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const delta = Number(target.dataset.delta || 0);
    if (delta > 0) await actor.aplicarSangrando(delta);
    else if (delta < 0) await actor.reduzirSangrando(-delta);
    this.render({ parts: ["recursos"] });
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
    // v2.74.0 — utilitario tambem vive na aba Equipamentos:
    // re-renderiza as duas partes p/ quantidade nao ficar velha.
    this.render({ parts: ["ferramentas", "equipamentos"] });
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
    this.render({ parts: ["manobras", "acoes"] });
  }

  /** Desarme à Distância (GAS p. 32): CD contra Dif 9 + ESQ do alvo. */
  static async #onDesarmeDistancia(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, o Desarme à Distância é vetado (ação padrão, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "desarmeDistancia" })) return;
    const secao = target.closest(".hud-manobras");
    const itemId = actor.armaDistanciaEquipada?.()?.id ?? ""; // v2.71.0 arma equipada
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
    const itemId = actor.armaDistanciaEquipada?.()?.id ?? ""; // v2.71.0 arma equipada
    const item = actor.items.get(itemId);
    if (!item) {
      ui.notifications.warn("Flechada no Joelho: escolha a arma de Arremesso ou de Disparo usada (GAS p. 33).");
      return;
    }
    await actor.rollFlechadaJoelho(item);
    this.render({ parts: ["manobras"] });
  }

  /* --- v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86) --- */

  /** v2.69.0 — Só escolhas/contexto: arma, flanqueio, defesa usada.
   * Tamanho deriva do alvo marcado (LB p. 267–268); permissões da
   * arma derivam em documents.rollManobraEspecial. */
  #controlesManobraEspecial(secao) {
    const el = this.element;
    const alvo = this._tokenAlvoMarcado()?.actor ?? null;
    const alvoTamanhoId = alvo?.system?.derivados?.tamanho?.efetivoId
      ?? (alvo?.system?.tamanho ? tamanhoIdPorNome(alvo.system.tamanho) : null);
    const meuTamanhoId = typeof this.actor?.tamanhoEfetivoId === "function"
      ? this.actor.tamanhoEfetivoId()
      : (tamanhoIdPorNome(this.actor?.system?.tamanho ?? "") ?? "medio");
    return {
      armaId: this.actor?.armaCorpoACorpoEquipada?.()?.id ?? "", // v2.71.0 arma equipada, sem select
      flanqueando: this._detectarFlanqueamento().flanqueado, // v2.72.2 sem caixa no HUD
      tamanhoAlvo: alvoTamanhoId
        ? Math.max(0, indiceTamanho(alvoTamanhoId) - indiceTamanho(meuTamanhoId)) : 0,
      defesaAlvo: "esquiva" // v2.71.0 defesa escolhida no cartao de chat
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
    await actor.rollAtaqueOportuno(actor.danoArmaGolpear());
    this.ataqueOportunoUsado = true;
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
    const paraAliado = false; // v2.71.0 finta p/ aliado fora do HUD
    // v2.69.0 — Prontidão é a do alvo marcado; sem alvo, null.
    const alvoFinta = this._alvoMarcado();
    const prontidaoAlvo = alvoFinta && typeof alvoFinta.periciaEfetiva === "function"
      ? alvoFinta.periciaEfetiva("prontidao") : null;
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
    // v2.69.0 — dano da arma equipada do tipo escolhido.
    const danoArma = tipo === "cd"
      ? (actor.armaDistanciaEquipada?.()?.system?.danoArma ?? 0)
      : actor.danoArmaGolpear();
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
    const corrida = await actor.rollCorrida();
    if (!corrida) return;
    if (corrida.distancia < 3) {
      ui.notifications.warn(`Investida: a Corrida alcançou ${corrida.distancia} m — a Investida exige ao menos 3 m em linha reta (LB p. 263–264).`);
      return;
    }
    this.modoInvestida = { distancia: corrida.distancia, resultadoCorrida: corrida.resultado };
    this.render({ parts: ["acoes", "ataques", "manobras", "poderes"] });
  }

  /** Desarma o modo Investida. */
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
    const acao = target.dataset.acao
      ?? (actor.modoAtivo?.(id) ? "desativar" : "ativar");
    // v2.21.0 — Combate Defensivo não combina com a Investida
    // (LB p. 58–60): nem armar o modo com a Investida armada, nem
    // o contrário (ver #onModoInvestida).
    if (id === "combateDefensivo" && acao === "ativar" && this.modoInvestida) {
      ui.notifications.warn("Combate Defensivo não combina com a Investida (LB p. 58–60): cancele a Investida antes de declarar o modo.");
      return;
    }
    if (id === "modoEremita" && acao === "ativar" && !this.concentracaoEremita && !actor.modoAtivo("modoEremita")) {
      this.concentracaoEremita = true;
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
          tamanho: target.closest(".hud-modos")?.querySelector("[data-modo-tamanho]")?.value ?? "",
          golpes: Number(target.closest(".item")?.querySelector("[data-modo-golpes]")?.value || 2)
        });
    if (!res.ok) {
      ui.notifications.warn(`${id}: ${res.motivo}`);
      this.render({ parts: ["modos", "recursos", "acoes", "ataques", "manobras"] });
      return;
    }
    if (acao === "desativar") {
      if (id === "hachimon") this.#registrarFechamentoHachimon();
      this.render({ parts: ["modos", "recursos", "acoes", "ataques", "manobras"] });
      return;
    }
    // v2.24.0 — Hachimon Tonkou \(LB p\. 203\): usá-lo pela terceira vez
    // consecutiva na mesma cena deixa o personagem exausto por um dia.
    if (id === "hachimon") {
      this.hachimonUsosNaCena += 1;
      if (this.hachimonUsosNaCena >= 3) {
        await actor._marcarCondicao("exausto");
        ui.notifications.warn("Hachimon Tonkou: 3º uso consecutivo nesta cena — o personagem fica exausto por um dia (LB p. 203).");
      }
    }
    this.render({ parts: ["modos", "recursos", "acoes", "ataques", "manobras"] });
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
    this.render({ parts: ["modos", "recursos"] });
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
    // v2.69.0 — Des é a do alvo marcado (LB p. 264); sem alvo, null.
    const alvo = this._alvoMarcado();
    const desOponente = alvo && typeof alvo.atributo === "function" ? alvo.atributo("des") : null;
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
    await this.actor.definirPostura(this.actor.postura() === "defensiva" ? "nenhuma" : "defensiva"); // v2.66.0 toggle 2a vez
    this.render({ parts: ["manobras", "acoes", "modos"] });
  }

  /** Defesa Total (LB p. 265): +3 Esquiva e +3 Antecipar (LM) até o início do próximo turno. */
  static async #onDefesaTotal() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, a Defesa Total é vetada
    // (LB p. 265: "Desiste dos ataques do turno" — incompatível com
    // atacar com a Investida).
    if (this.#vetado({ tipo: "postura", id: "defesaTotal" })) return;
    await this.actor.definirPostura(this.actor.postura() === "defesaTotal" ? "nenhuma" : "defesaTotal"); // v2.66.0 toggle 2a vez
    this.render({ parts: ["manobras", "acoes", "modos"] });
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
    await actor.rollSacarArma({ oQue: "arma ou objeto" });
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

  /** Defender com Técnica (LB p. 266–267): teste de LM; a técnica defensiva consome chakra (pago antes do teste). */
  static async #onDefenderComTecnica(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const secao = target.closest(".hud-manobras");
    // v2.69.0 — escolha entre técnicas conhecidas; nome e custo
    // derivam do item (custo explícito, senão nível comprado).
    const item = actor.items.get(secao?.querySelector("[data-defender-tecnica]")?.value ?? "");
    if (!item) return;
    const custoChakra = (item.system?.custoChakra ?? 0) > 0
      ? item.system.custoChakra : (item.system?.nivelComprado ?? item.system?.nivel ?? 0);
    await actor.rollDefenderComTecnica({ tecnica: item.name, custoChakra });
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
}
