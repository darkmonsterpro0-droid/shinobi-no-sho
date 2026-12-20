/**
 * main.mjs — Ponto de entrada do sistema Shinobi no Sho (Foundry VTT v14)
 * ---------------------------------------------------------------------------
 * Declarado em system.json > "esmodules".
 * Ordem dos hooks: init → setup → ready.
 *  - init:  só CONFIG, data models, classes, fichas, iniciativa, condições.
 *  - setup: localização extra / API pública do sistema.
 *  - ready: mundo carregado — listeners globais e HUD.
 * ---------------------------------------------------------------------------
 */

import * as CONFIG_SNS from "./config.mjs";
import { INITIATIVE_FORMULA, CONDICOES, dadosCondicao, removerCondicoesForaDoSistema, condicaoPorId, idAptidaoItem, idAptidaoParaMigracao, escolhaParaMigracao, basicoIdPorNome, hijutsuIdPorNome, naturezaItemPoder, nivelCompradoValido } from "./config.mjs";
import { ShinobiActor, ShinobiItem } from "./documents.mjs";
import { ShinobiData, NpcData, InvocacaoData, MarioneteData } from "./data/actor.mjs";
import { JutsuData, EquipamentoData, TalentoData, HijutsuData } from "./data/item.mjs";
import { ShinobiSheet, EstudanteAcademiaSheet } from "./sheets/actor-sheet.mjs";
import { ShinobiItemSheet, ShinobiEfeitoSheet, abrirFichaEfeitoClaHijutsu } from "./sheets/item-sheet.mjs";
import { resolverSubtipoItem, iconeReservaSubtipo } from "./item-subtipo.mjs";
import { CombatHud } from "./hud/combat-hud.mjs";
import { ACOES_CANONICAS, acaoCanonicaPorId, acaoCanonicaPorHandler, validarRegistroAcoes, snsIdDeItem, validarItensCompendio, MIGRACOES, VERSAO_SCHEMA, migracoesPendentes, ligarUmaVez, escaparHtml, executarMigracoes, coletarAtoresMigracao, reivindicarTransacao, desfazerDanoPorDelta, validarTiposHijutsu, relatorioLegadoHijutsu, EXCECOES_HIJUTSU, snsIdDeAtor } from "./registro.mjs";
import * as AUTOMACAO_SNS from "./automacao.mjs";
// v3.20.0 — Onda 11: fonte única de sentidos + modos de detecção.
import * as SENSORES_SNS from "./sensores.mjs";

// v2.40.2 — Liga/desliga do HUD de combate na barra de controles da
// esquerda (pedido do usuário, estilo Argon), no lugar do botão que
// ficava na ficha. Registrado já na carga do módulo para o hook
// existir quando os controles de cena forem inicializados.
Hooks.on("getSceneControlButtons", (controls) => {
  CombatHud.registrarControleCena(controls);
});

/**
 * v3.13.0 — Setting de mundo mudou (regra opcional/PP por NC):
 * derivados dependem dela, então re-prepara e re-renderiza só o que
 * está aberto (fichas de ator renderizadas + HUD). Nada grava;
 * ator fechado re-prepara na próxima abertura, como sempre.
 */
function reRenderizarAbertos() {
  for (const ator of game.actors ?? []) {
    if (!ator.sheet?.rendered) continue;
    ator.prepareData?.();
    if (typeof ator.sheet.atualizarAposDocumento === "function")
      void ator.sheet.atualizarAposDocumento();
    else void ator.sheet.render();
  }
  const hud = CombatHud.instance;
  if (hud?.rendered) {
    hud.actor?.prepareData?.();
    void hud.render();
  }
}

Hooks.once("init", () => {
  // v2.57.0 — Alt+H registrável p/ abrir/fechar o HUD de combate.
  CombatHud.registrarAtalho();
  // Classes de documento customizadas.
  CONFIG.Actor.documentClass = ShinobiActor;
  CONFIG.Item.documentClass = ShinobiItem;
  // v2.55.0 — traits/gate/identidade no índice do compêndio
  // (filtro por origem/natureza/gate sem carregar o documento).
  CONFIG.Item.compendiumIndexFields = [
    "system.traits", "system.requerAptidaoId", "system.origemTipo",
    "system.origemId", "system.efeitoRestritoId", "system.poderId",
    "system.efeitoId", "system.hijutsuId", "system.claId",
    "system.aptidaoId", "system.naturezaId",
    // v3.17.0 — picker filtrado lê categoria/nível do índice.
    "system.categoria", "system.nivel", "system.nivelComprado"
  ];

  // DataModels — o manifesto (system.json > documentTypes) declara os
  // tipos; aqui eles ganham schema, defaults e validação.
  Object.assign(CONFIG.Actor.dataModels, { shinobi: ShinobiData, npc: NpcData, invocacao: InvocacaoData, marionete: MarioneteData });
  Object.assign(CONFIG.Item.dataModels, {
    jutsu: JutsuData,
    equipamento: EquipamentoData,
    talento: TalentoData,
    hijutsu: HijutsuData
  });

  // Fichas. Na v14 não há ficha padrão do core para desregistrar.
  foundry.documents.collections.Actors.registerSheet("shinobi-no-sho", ShinobiSheet, {
    types: ["shinobi", "npc", "invocacao", "marionete"],
    makeDefault: true,
    label: "SHINOBI.Sheet.Shinobi"
  });
  // v2.80.0 — Estudante da Academia como tipo de ficha diferente
  // (Sheet Configuration): mesma ficha, regra ligada pela escolha
  // do tipo (derivado lê flags.core.sheetClass). Não é o padrão.
  foundry.documents.collections.Actors.registerSheet("shinobi-no-sho", EstudanteAcademiaSheet, {
    types: ["shinobi"],
    makeDefault: false,
    label: "SHINOBI.Sheet.EstudanteAcademia"
  });
  foundry.documents.collections.Items.registerSheet("shinobi-no-sho", ShinobiItemSheet, {
    types: ["jutsu", "equipamento", "talento", "hijutsu"],
    makeDefault: true,
    label: "SHINOBI.Sheet.Jutsu"
  });

  // Iniciativa: 1d8 + Agilidade + Prontidão (LB p. 253).
  CONFIG.Combat.initiative = { formula: INITIATIVE_FORMULA, decimals: 2 };

  // v2.17.0 — Regras opcionais como configurações de MUNDO
  // (scope "world"): valem para todos os jogadores e só o mestre
  // altera (Configure Settings → Shinobi no Sho). Por isso saíram
  // da ficha: o toggle por ator não fazia sentido para uma regra do
  // mundo. O código lê de game.settings (opcaoAtiva / ppPorNC);
  // mundos antigos precisam religar as regras aqui — os toggles da
  // ficha viraram só fallback legado e não têm mais efeito.
  for (const r of CONFIG_SNS.REGRAS_OPCIONAIS) {
    game.settings.register("shinobi-no-sho", r.id, {
      name: r.nome,
      hint: `${r.descricao} (${r.fonte})`,
      scope: "world",
      config: true,
      type: Boolean,
      // v2.40.5 — padrão por regra: quase todas nascem desligadas,
      // mas o Estudante da Academia (padrao: true) já funcionava sem
      // opção até a v2.40.4 — mundos existentes não mudam de
      // comportamento sem o mestre desligar em Configure Settings.
      default: r.padrao ?? false,
      onChange: reRenderizarAbertos
    });
  }
  // v3.2.0 — versão de schema p/ migrações numeradas (estudo 10
  // sistemas): mundo antigo nasce 0 e roda as pendentes uma vez.
  game.settings.register("shinobi-no-sho", "versaoSchema", {
    name: "Versão de schema (migrações)", scope: "world", config: false,
    type: Number, default: 0
  });
  // v3.17.0 — Leitura do jogador (scope client: só este navegador;
  // acessibilidade, NÃO personalização de HUD tema/abas, rejeitada).
  // Contraste/movimento nascem em "sistema": o SO manda
  // (prefers-contrast/prefers-reduced-motion no CSS) até o jogador
  // escolher diferente aqui.
  const aplicarLeitura = () => {
    const raiz = document.documentElement;
    raiz.dataset.snsFonte = String(game.settings.get("shinobi-no-sho", "fonteLeitura"));
    raiz.dataset.snsDensidade = game.settings.get("shinobi-no-sho", "densidadeLeitura");
    raiz.dataset.snsContraste = game.settings.get("shinobi-no-sho", "contrasteLeitura");
    raiz.dataset.snsMovimento = game.settings.get("shinobi-no-sho", "movimentoLeitura");
  };
  for (const [id, nome, padrao, choices] of [
    ["fonteLeitura", "Leitura: tamanho da fonte", 100, { 100: "100%", 112: "112%", 125: "125%" }],
    ["densidadeLeitura", "Leitura: densidade", "padrao", { padrao: "Padrão", compacta: "Compacta", confortavel: "Confortável" }],
    ["contrasteLeitura", "Leitura: contraste", "sistema", { sistema: "Do sistema (SO)", padrao: "Padrão", alto: "Alto" }],
    ["movimentoLeitura", "Leitura: movimento", "sistema", { sistema: "Do sistema (SO)", reduzido: "Reduzido", completo: "Completo" }]
  ]) game.settings.register("shinobi-no-sho", id, {
    name: nome, scope: "client", config: true,
    type: id === "fonteLeitura" ? Number : String, default: padrao, choices,
    onChange: aplicarLeitura
  });
  Hooks.once("ready", aplicarLeitura);
  game.settings.register("shinobi-no-sho", "pontosPoderPorNC", {
    name: "Pontos de Poder por Nível de Campanha",
    hint: "2 = padrão (LB p. 31); 3 = regra opcional (GAS p. 88–89); 4 = planilha Ficha SnS 2.1e.",
    scope: "world",
    config: true,
    type: Number,
    default: 2,
    choices: { 2: "2 (padrão)", 3: "3", 4: "4" },
    onChange: reRenderizarAbertos
  });
  // v3.19.0 (Onda 10) — Scene Region efêmera de área de poder:
  // nasce DESLIGADO (decisão de mesa; forma só do livro, sem forma
  // nenhuma região). Ligar não aplica dano: região só mostra a área.
  game.settings.register("shinobi-no-sho", "regioesAreaEfemeras", {
    name: "Regiões efêmeras de área de poder",
    hint: "Desenha Scene Region efêmera a partir do descritor estruturado de área (forma do livro). Nasce desligado; sem forma no livro, nenhuma região é criada.",
    scope: "world", config: true, type: Boolean, default: false
  });
  // v3.20.0 (Onda 11) — Sensores no canvas: nasce DESLIGADO
  // (revelar posição é irreversível na mesa; decisões 2026-12-13).
  // Ligado, os DetectionModes sns* mostram marcador genérico
  // (walls:false, sem identidade/quantidade, hidden nunca).
  game.settings.register("shinobi-no-sho", "sensoresCanvas", {
    name: "Sensores no canvas (detecção)",
    hint: "Liga os modos de detecção dos sentidos (Sensor/Solo/Hakken/Kagura/Byakugan/Senjutsu/Kurama/Mentes) no mapa: marcador genérico através de parede, sem identidade nem quantidade, token hidden nunca revelado. Nasce desligado; desligado, nada muda no mapa.",
    scope: "world", config: true, type: Boolean, default: false,
    onChange: () => {
      for (const ator of game.actors ?? [])
        void ator.sincronizarSentidosToken?.();
      reRenderizarAbertos();
    }
  });

  // v3.20.0 — DetectionModes da base (v14: CONFIG.Canvas.
  // detectionModes por id; token.detectionModes é objeto por id).
  // _canDetect filtra pelo sentido (podeDetectarSentido puro):
  // hidden nunca, chakra>0, solo só tocando, mente só consciência.
  // Flags do mestre no ator alvo: tocandoSolo/consciencia/
  // supressaoChakra (flags.shinobi-no-sho.*) corrigem caso a caso.
  const DetectionModeBase = foundry.canvas?.perception?.DetectionMode;
  if (DetectionModeBase && CONFIG.Canvas?.detectionModes) {
    for (const modo of SENSORES_SNS.MODOS_DETECCAO_SNS) {
      const snsIds = modo.snsIds;
      CONFIG.Canvas.detectionModes[modo.id] = new (class extends DetectionModeBase {
        _canDetect(visionSource, target) {
          const doc = target?.document ?? target;
          const atorAlvo = target?.actor ?? doc?.actor ?? null;
          const flags = atorAlvo?.flags?.["shinobi-no-sho"] ?? {};
          const alvo = {
            hidden: !!(doc?.hidden ?? target?.hidden),
            chakra: atorAlvo?.system?.recursos?.chakra?.value ?? 0,
            elevacao: doc?.elevation ?? target?.elevation ?? 0,
            tocandoSolo: flags.tocandoSolo,
            consciencia: flags.consciencia,
            tipoAtor: atorAlvo?.type ?? "",
            suprimidoChakra: !!flags.supressaoChakra
          };
          return snsIds.some((id) =>
            SENSORES_SNS.podeDetectarSentido(id, alvo));
        }
      })({
        id: modo.id, label: modo.label, type: modo.type,
        walls: modo.walls, angle: modo.angle
      });
    }
  }

  // v2.13.1 — Retrato padrão do sistema: atores criados sem imagem
  // (ou com o retrato padrão do núcleo) recebem o retrato incluído
  // no pacote (assets/retrato-padrao.svg). No primeiro teste ao vivo
  // o retrato não carregou em nenhuma ficha; o asset do pacote é
  // servido pelo mesmo caminho dos estilos do sistema (que carregam),
  // então não depende do caminho de ícones do núcleo. Atores com
  // imagem própria ou vindos de compêndio (que já trazem a sua) não
  // são tocados.
  Hooks.on("preCreateActor", (actor, data) => {
    // v2.64.0 — updateSource, não mutação de `data`: o documento já
    // foi construído quando o hook roda e o payload é toObject();
    // mutar `data` não chegava ao _source (ator novo 10/30, legado
    // preso em true). Vale p/ os três preCreate abaixo.
    if (!data.img || data.img === "icons/svg/mystery-man.svg") {
      actor.updateSource({ img: "systems/shinobi-no-sho/assets/retrato-padrao.svg" });
    }
    // v2.45.0 — Ator novo não é legado de clã/hijutsu: só vê aptidões
    // restritas que possuir (item talento). Ator existente mantém o
    // initial legado=true do schema (nada possuído some). Criação com
    // dados completos (compêndio/importação com itens ou clã) também
    // não é tocada — só a ficha nova vazia nasce não-legado.
    const sys = data.system ?? {};
    const vazio = !(data.items?.length) && !(sys.identidade?.cla ?? "").trim()
      && !data._id
      && (sys.claHijutsu?.legado === undefined
        || ((sys.recursos?.vitalidade?.value ?? 10) === 10
          && (sys.recursos?.chakra?.value ?? 10) === 10));
    if (vazio) {
      const fonte = { system: { claHijutsu: { legado: false } } };
      // v2.63.2 — ator novo nasce cheio: Vitalidade/Chakra atuais =
      // máximos derivados (NC/Vigor/Espírito dos dados de criação);
      // antes nascia 10/30 (initial do schema × máximo NC 4).
      if ((data.type ?? "shinobi") === "shinobi") {
        const nc = sys.nivel ?? 4;
        const vig = sys.atributos?.vig?.valor ?? 0;
        const esp = sys.atributos?.esp?.valor ?? 0;
        fonte.system.recursos = {
          vitalidade: { value: 10 + 3 * vig + 5 * nc },
          chakra: { value: 10 + 3 * esp }
        };
      }
      actor.updateSource(fonte);
    }
  });

  // v2.41.0 (bloco 1) — Item criado sem imagem (ou com o genérico de
  // item do núcleo) recebe o ícone de reserva do subtipo resolvido —
  // o ícone quebrado/vazio da ficha antiga não volta. Item do
  // compêndio já traz o ícone ilustrado e não é tocado.
  Hooks.on("preCreateItem", (item, data) => {
    // v2.64.1 — mesma aptidão duas vezes no mesmo ator: bloqueia
    // (Diligente duplicava e o bônus contava em dobro). Repetíveis
    // p/ outra escolha (Especialista, Perito etc.) continuam livres.
    if (data.type === "talento" && item.parent?.items) {
      const idNovo = idAptidaoItem({ type: data.type, name: data.name, system: data.system ?? {} })
        || idAptidaoParaMigracao({ type: data.type, name: data.name, system: data.system ?? {} });
      const repetiveis = ["especialista", "danoExtra", "usarArma", "maestria",
        "perito", "periciaInata", "resistenciaMaior"];
      if (idNovo && !repetiveis.includes(idNovo)
        && [...item.parent.items].some((i) => i.type === "talento" && idAptidaoItem(i) === idNovo)) {
        ui.notifications?.warn(`${data.name}: o personagem já possui esta aptidão — duplicata bloqueada (evoluir é na ficha da aptidão).`);
        return false;
      }
    }
    // v2.46.0 — talento criado à mão sem identidade ganha o aptidaoId
    // pelo nome na criação (uma vez); depois, renomear não desliga.
    const fonteItem = {};
    if (data.type === "talento") {
      const id = idAptidaoParaMigracao({ type: data.type, name: data.name, system: data.system ?? {} });
      if (id) fonteItem.aptidaoId = id;
      const escolha = escolhaParaMigracao({ type: data.type, name: data.name, system: data.system ?? {} });
      if (escolha) fonteItem.escolha = escolha;
    }
    // v2.51.0 — identidade dos poderes na criação (uma vez, pelo
    // nome/catálogo); depois renomear não desliga.
    if (data.type === "jutsu") {
      const sysNovo = { ...(data.system ?? {}) };
      if (!(sysNovo.basicoId ?? "").trim() && !(sysNovo.poderId ?? "").trim()
        && !(sysNovo.efeitoId ?? "").trim()) {
        const id = basicoIdPorNome(data.name);
        if (id) sysNovo.basicoId = id;
      }
      const natureza = naturezaItemPoder({ type: data.type, name: data.name, system: sysNovo });
      if (natureza) sysNovo.naturezaId = natureza;
      if ((sysNovo.poderId ?? "").trim() && !(sysNovo.efeitoId ?? "").trim() && !sysNovo.nivelComprado) {
        sysNovo.nivelComprado = nivelCompradoValido({ system: sysNovo });
      }
      Object.assign(fonteItem, sysNovo);
    }
    if (data.type === "hijutsu" && !(data.system?.hijutsuId ?? "").trim()) {
      const id = hijutsuIdPorNome(data.name);
      if (id) fonteItem.hijutsuId = id;
    }
    if (Object.keys(fonteItem).length) item.updateSource({ system: fonteItem });
    if (!data.img || data.img === "icons/svg/item-bag.svg") {
      item.updateSource({ img: iconeReservaSubtipo(resolverSubtipoItem({ type: data.type, name: data.name, system: data.system ?? {} })) });
    }
  });

  // Condições do sistema (LB p. 275–278) — v14: statusEffects é
  // Proxy indexado por id; registra por id (nunca substitui a
  // lista). v2.75.1 (pedido Ricardo): paleta do Token HUD só com
  // condições do sistema — remove as do núcleo (delete por id)
  // antes de registrar as sns-*. v2.60.0: ícone distinto por
  // condição (simples provisório, TODO arte) + showIcon ALWAYS,
  // p/ alternar pelo Token HUD já nascer visível no token.
  removerCondicoesForaDoSistema(CONFIG.statusEffects, CONFIG.specialStatusEffects);
  for (const condicao of CONDICOES) {
    CONFIG.statusEffects[`sns-${condicao.id}`] = {
      id: `sns-${condicao.id}`,
      ...dadosCondicao(condicao.id)
    };
  }
  // AE de condição criado por qualquer caminho (Token HUD, macro)
  // nasce com ícone/showIcon certos.
  Hooks.on("preCreateActiveEffect", (efeito, data) => {
    const status = [...(data.statuses ?? [])].find((s) => String(s).startsWith("sns-"));
    const condicao = status ? condicaoPorId(String(status).slice(4)) : null;
    if (!condicao) return;
    const dados = dadosCondicao(condicao.id);
    efeito.updateSource({
      name: data.name && data.name !== status ? data.name : dados.name,
      img: dados.img,
      showIcon: dados.showIcon
    });
  });
});

Hooks.once("setup", () => {
  // API pública do sistema (para macros e outros módulos).
  // v3.2.0 — API pública mínima documentada (game.shinobi, padrão
  // game.dnd5e/game.swade do estudo); game.system.shinobi segue
  // como compatibilidade. Registro canônico + validadores puros.
  const api = { CombatHud, ShinobiItemSheet, ShinobiEfeitoSheet, abrirFichaEfeitoClaHijutsu,
    config: CONFIG_SNS, compendioDisponivel: CONFIG_SNS.compendioDisponivel,
    acoes: ACOES_CANONICAS, acaoPorId: acaoCanonicaPorId,
    acaoPorHandler: acaoCanonicaPorHandler, validarRegistroAcoes,
    snsIdDeItem, validarItensCompendio, migracoes: MIGRACOES,
    versaoSchema: VERSAO_SCHEMA,
    // v3.3.0 frente C — validadores/puros existentes expostos
    // (sem depender de automacao.mjs, que pode nao existir).
    escaparHtml, executarMigracoes, coletarAtoresMigracao,
    reivindicarTransacao, desfazerDanoPorDelta,
    validarTiposHijutsu, relatorioLegadoHijutsu,
    excecoesHijutsu: EXCECOES_HIJUTSU,
    // v3.3.0 — motor genérico de automação e matriz de cobertura
    // (642 descritores) para macros, testes e HUD/ficha futuros.
    automacao: AUTOMACAO_SNS,
    // v3.12.0 — ações disponíveis (pura) + execução delegada aos
    // fluxos existentes; hooks shinobi.pre/posUsarAcao notificam.
    acoesDisponiveis: AUTOMACAO_SNS.acoesDisponiveis,
    executarAcao: (ator, id, opts) => ator.executarAcao(id, opts),
    // v3.13.0 — conferência de criação do ator p/ macros/módulos
    // (mesmos métodos que a ficha usa; só leitura).
    validarCriacao: (ator) => ator.validarCriacao(),
    resumoCriacao: (ator) => ator.resumoCriacao(),
    breakdownPassivas: AUTOMACAO_SNS.breakdownPassivas,
    // v3.19.0 — Onda 10: clones/Kyoudo/técnicas/área/DOM p/ macros.
    breakdownRestritos: AUTOMACAO_SNS.breakdownRestritos,
    planoClone: AUTOMACAO_SNS.planoClone,
    estadoKyoudo: AUTOMACAO_SNS.estadoKyoudo,
    planoTecnicaAptidao: AUTOMACAO_SNS.planoTecnicaAptidao,
    descritorAreaEfeito: AUTOMACAO_SNS.descritorAreaEfeito,
    // v3.20.0 — Onda 11: fonte única de sentidos p/ macros.
    sensores: SENSORES_SNS,
    sentidosDoAtor: SENSORES_SNS.sentidosDoAtor,
    sentidos: (ator) => ator.sentidos(),
    avaliarOrcamentoDom: AUTOMACAO_SNS.avaliarOrcamentoDom,
    medirDom: (raiz = document) => AUTOMACAO_SNS.avaliarOrcamentoDom({
      total: raiz?.querySelectorAll?.("*")?.length ?? 0 }),
    validarModificadores: AUTOMACAO_SNS.validarModificadores,
    matrizCobertura: AUTOMACAO_SNS.matrizCobertura,
    classificarHudAutomacao: AUTOMACAO_SNS.classificarHud };
  game.shinobi = api;
  game.system.shinobi = api;
});

Hooks.once("ready", () => {
  // v2.75.1 — módulo que registrou condição própria no init
  // (depois do sistema) também sai: paleta só sns-*.
  removerCondicoesForaDoSistema(CONFIG.statusEffects, CONFIG.specialStatusEffects);
  // v2.57.0 — arrastar ação do HUD/item possuído p/ hotbar gera macro.
  CombatHud.registrarHotbarDrop();
  // v2.27.0 — O compêndio vive no módulo próprio "Shinobi no Sho —
  // Compêndio" (obrigatório desde a v2.27.0): sem ele, os 25 compêndios
  // não existem no mundo e o arrastar do compêndio não funciona. Aviso
  // só ao mestre (só ele instala o módulo), uma vez por abertura do
  // mundo; a ficha também mostra o aviso (banner) para todo mundo.
  if (game.user?.isGM && !CONFIG_SNS.compendioDisponivel()) {
    ui.notifications.warn("Shinobi no Sho | Módulo do compêndio ausente: instale o módulo \"Shinobi no Sho — Compêndio\" (mesmo repositório do sistema) para ter os compêndios de poderes, aptidões, armas e hijutsus. Sem ele, o sistema funciona, mas não dá para arrastar do compêndio.", { permanent: true });
  }

  // Migração em massa com PORTÃO REAL (v3.3.0 frente C; antes
  // carimbava antes de migrar e rodava as históricas toda abertura
  // fora do portão): só quando há pendente, aguarda cada ator,
  // carimba só após sucesso total; erro avisa o mestre, NÃO
  // carimba e a próxima abertura tenta de novo (idempotente).
  // Inclui ator sintético de token não vinculado (ActorDelta —
  // grava no delta, sem tocar o ator base); vinculado não duplica.
  if (game.user?.isGM) {
    const versaoAtual = game.settings.get("shinobi-no-sho", "versaoSchema");
    if (migracoesPendentes(versaoAtual).length) {
      // v3.18.0 — aviso prévio ao mestre ANTES de migrar (o que vai
      // rodar, em quantos atores) e relatório por ator ao final,
      // sussurrado só ao mestre. Sem reorganização de packs nesta
      // onda: nenhum _id/pack muda, uuidRedirects desnecessário.
      const pendentes = migracoesPendentes(versaoAtual);
      ui.notifications?.info(`Shinobi no Sho | Migração pendente (${pendentes.map((m) => `${m.versao}:${m.nome}`).join(", ")}): será aplicada agora nos atores do mundo e tokens não vinculados, antes de carimbar a versão de schema. Um relatório por ator será sussurrado ao mestre ao final.`, { permanent: true });
      void (async () => {
        const relatorioMigracao = [];
        const resultado = await executarMigracoes({
          versaoAtual,
          aplicar: async (migracao) => {
            console.info(`Shinobi no Sho | Migração ${migracao.versao}:${migracao.nome}…`);
            const atores = coletarAtoresMigracao({ atores: game.actors ?? [], cenas: game.scenes ?? [] });
            const falhas = [];
            for (const ator of atores) {
              // Sequencial por ator: ordem estável e erro atribuível.
              for (const metodo of ["migrarPoderes", "migrarIdentidadeAptidoes",
                "migrarIdentidadePoderes", "migrarCondicoesToken"]) {
                if (typeof ator[metodo] !== "function") continue;
                try { await ator[metodo](); }
                catch (erro) { falhas.push(`${ator.name ?? ator.id}:${metodo}`); console.warn(`Shinobi no Sho | ${metodo} falhou para`, ator.name, erro); }
              }
              if (migracao.versao >= 3) {
                // v3.18.0 — carimba system.snsId onde já derivável
                // (ator + itens embutidos); quem já tem, fica.
                const linhas = [];
                try {
                  const idAtor = snsIdDeAtor(ator);
                  if (idAtor && !ator.system?.snsId) { await ator.update({ "system.snsId": idAtor }); linhas.push(`ator ${idAtor}`); }
                  const updates = [];
                  for (const item of ator.items ?? []) {
                    const id = snsIdDeItem(item);
                    if (id && !item.system?.snsId) updates.push({ _id: item.id, "system.snsId": id });
                  }
                  if (updates.length && typeof ator.updateEmbeddedDocuments === "function") {
                    await ator.updateEmbeddedDocuments("Item", updates);
                    linhas.push(`${updates.length} item(ns) com snsId`);
                  }
                } catch (erro) { falhas.push(`${ator.name ?? ator.id}:snsId`); console.warn("Shinobi no Sho | snsId falhou para", ator.name, erro); }
                relatorioMigracao.push(`${ator.name ?? ator.id}: ${linhas.length ? linhas.join("; ") : "nada a carimbar"}`);
              }
            }
            if (falhas.length) throw new Error(`migração incompleta em ${falhas.join(", ")}`);
          },
          gravarVersao: (versao) => game.settings.set("shinobi-no-sho", "versaoSchema", versao)
        });
        if (relatorioMigracao.length) {
          // Relatório por ator, só ao mestre (whisper GM).
          await ChatMessage.create({
            speaker: { alias: "Shinobi no Sho" },
            whisper: ChatMessage.getWhisperRecipients("GM").map((u) => u.id),
            content: `<p><strong>Relatório de migração (schema ${VERSAO_SCHEMA})</strong></p><ul>${relatorioMigracao.map((l) => `<li>${escaparHtml(l)}</li>`).join("")}</ul>`
          }).catch(() => {});
        }
        if (!resultado.ok) {
          ui.notifications?.warn(`Shinobi no Sho | Migração não concluída (${resultado.erro?.message ?? resultado.erro}) — a versão de schema não foi carimbada e será tentada de novo na próxima abertura do mundo.`, { permanent: true });
        }
      })();
    }
  }
  // v2.60.0 — condição mudou (HUD, Token HUD, ficha, outro cliente):
  // HUD e ficha do mesmo ator sincronizam sem fechar/reabrir.
  const sincronizarCondicoes = (efeito) => {
    const ator = efeito?.parent;
    if (!ator?.id) return;
    // v2.64.0 — condição muda iniciativa derivada (Acelerado/Surdo):
    // re-prepara SEMPRE (ficha aberta sem HUD lia derivado velho) e
    // com prepareData — reset() só volta os dados à fonte, não
    // recalcula derivados.
    ator.prepareData?.();
    // v3.20.0 — condição desliga sentido (cego/surdo/inconsciente/
    // Anular Sentido): ponte ator→token acompanha na hora.
    void ator.sincronizarSentidosToken?.();
    if (CombatHud.instance?.sincronizarAtorAtualizado(ator)) {
      CombatHud.instance.render({ parts: ["recursos", "rolagens", "aptidoes"] });
    }
    if (ator.sheet?.rendered && typeof ator.sheet.atualizarAposDocumento === "function") {
      ator.sheet.atualizarAposDocumento();
    }
  };
  Hooks.on("createActiveEffect", sincronizarCondicoes);
  Hooks.on("updateActiveEffect", sincronizarCondicoes);
  Hooks.on("deleteActiveEffect", sincronizarCondicoes);

  // HUD de combate: re-renderiza só a parte afetada quando o Actor muda.
  // v2.40.1 — A ficha aberta também re-renderiza header/tabs/aba
  // ativa quando o ator muda fora dela (HUD, macro, outro cliente):
  // derivados/chips/barras não ficam velhos até fechar/reabrir.
  // Quando a própria ficha salvou, ela já re-renderiza uma vez e
  // marca o ator (_snsAtualizandoPelaFicha) para não duplicar aqui.
  Hooks.on("updateActor", (actor) => {
    // v3.20.0 — modo/flag de sentido mudou: token acompanha
    // (comparação antes de gravar evita loop).
    void actor.sincronizarSentidosToken?.();
    if (CombatHud.instance?.sincronizarAtorAtualizado(actor)) {
      CombatHud.instance.render({ parts: ["recursos", "poderes", "aptidoes", "modos", "armasFogo", "ferramentas", "kuchiyose", "kugutsu", "ataques", "acoes", "rolagens"] });
    }
    if (!actor._snsAtualizandoPelaFicha && actor.sheet?.rendered
      && typeof actor.sheet.atualizarAposDocumento === "function") {
      actor.sheet.atualizarAposDocumento();
    }
  });

  // v2.40.1 — Item embutido criado/alterado/removido muda derivados
  // e pontos da ficha (PP, grupos, condicionais): mesma atualização.
  const atualizarFichaDoItem = (item) => {
    const ator = item?.parent;
    // v2.63.2 — item muda derivados (Diligente +3 iniciativa):
    // re-prepara o ator antes de ficha/HUD lerem o número velho.
    ator?.prepareData?.();
    if (ator?.sheet?.rendered && typeof ator.sheet.atualizarAposDocumento === "function") {
      ator.sheet.atualizarAposDocumento();
    }
    // v2.43.2 — Item criado/alterado/removido também atualiza o HUD
    // do mesmo ator (teste ao vivo 2026-12-13: Kunai equipada na
    // ficha não aparecia em Ataques — o botão continuava "Desarmado"
    // e só o chat mostrava "Golpear (Kunai)", porque updateItem não
    // re-renderizava o HUD e updateActor não incluía "ataques").
    if (ator && CombatHud.instance?.sincronizarAtorAtualizado(ator)) {
      CombatHud.instance.render({ parts: ["recursos", "poderes", "aptidoes", "ataques", "acoes", "armasFogo", "ferramentas", "rolagens"] });
    }
  };
  Hooks.on("createItem", atualizarFichaDoItem);
  Hooks.on("updateItem", atualizarFichaDoItem);
  Hooks.on("deleteItem", atualizarFichaDoItem);

  // Nova rodada: as ações do turno voltam (LB p. 254–255 — ações são
  // recebidas no início de cada rodada). Kawarimi só volta numa cena
  // nova (1×/cena, LB p. 123–125). v2.18.0 — no início do turno do
  // ator do HUD, a penalidade da Investida termina, a concentração
  // do Modo Eremita se completa e o portão Hachimon perde 1 turno
  // (ver CombatHud.sincronizarTurno).
  // v2.59.0 — estado/turno sem HUD aberto: rodada e início de turno
  // processam no ator (execução única); HUD aberto só re-renderiza.
  Hooks.on("updateCombat", (combat) => {
    if (!combat?.active) {
      for (const c of combat?.combatants ?? []) void c.actor?.resetarEstadoCena?.();
      CombatHud.instance?.resetarCena();
    } else {
      for (const c of combat.combatants ?? []) void c.actor?.sincronizarEstadoRodada?.(combat);
      // v3.14.0 — expiração ancorada (Fintado/vítima) sem lembrete.
      for (const c of combat.combatants ?? []) void c.actor?.expirarCondicoesAncoradas?.(combat);
      void combat.combatant?.actor?.processarInicioTurnoCombate?.(combat, combat.combatant);
      void combat.combatant?.actor?.perguntarManutencaoShunjutsu?.(combat, combat.combatant);
      CombatHud.instance?.sincronizarRodada(combat.round, combat.id);
      void CombatHud.instance?.sincronizarTurno(combat);
    }
  });
  // v3.20.0 — cena pronta: sentidos ligados refletem nos tokens
  // (só com o setting sensoresCanvas ligado; desligado não toca).
  // Alvo só detectado marcado com T: o núcleo decide se aceita —
  // o fluxo de ataque já lê game.user.targets (verificar ao vivo).
  Hooks.on("canvasReady", () => {
    for (const ator of game.actors ?? [])
      void ator.sincronizarSentidosToken?.();
  });
  // Alvo T mudou: partes que leem o alvo (sem faixa de alvo, v2.68.0).
  Hooks.on("targetToken", () => {
    CombatHud.instance?.render({ parts: ["ataques", "manobras", "poderes"] });
  });

  // v2.26.2 — o HUD abre ao selecionar o token (como o Token HUD do
  // D&D): selecionar abre para o ator, trocar a seleção troca o ator,
  // desselecionar fecha; fechar manualmente dispensa até a próxima
  // mudança de seleção (ver CombatHud.sincronizarSelecao).
  Hooks.on("controlToken", (token, controlled) => {
    CombatHud.sincronizarSelecao(token, controlled);
  });

  // v3.8.5 — Sidebar recolheu/expandiu: fichário recentraliza
  // na área útil nova. rAF imediato media a sidebar ainda na
  // animação de largura (centro 792/1920 no teste v3.8.4);
  // espera a transição terminar p/ medir a largura final.
  Hooks.on("collapseSidebar", () => {
    setTimeout(() => CombatHud.recentralizarHud(), 400);
  });

  // v2.43.2 — HUD órfão (teste ao vivo 2026-12-13): apagar o ator ou
  // o token dele fecha o HUD. deleteToken recebe o documento do
  // token (actorId/token id); deleteActor, o ator.
  Hooks.on("deleteActor", (actor) => {
    void CombatHud.fecharSeDocumentoApagado({ actorId: actor?.id ?? null });
  });
  Hooks.on("deleteToken", (tokenDoc) => {
    void CombatHud.fecharSeDocumentoApagado({
      actorId: tokenDoc?.actorId ?? tokenDoc?.actor?.id ?? null,
      tokenId: tokenDoc?.id ?? null
    });
  });

  // v2.68.0 — sem faixa turno/alvo/iniciativa no HUD (Combat
  // Tracker/mira do canvas mostram); hooks de combate só mantêm
  // estado/cena, sem re-render de faixa.
  const atualizarTurnoHud = () => {};
  Hooks.on("createCombat", atualizarTurnoHud);
  Hooks.on("deleteCombat", (combat) => {
    for (const c of combat?.combatants ?? []) void c.actor?.resetarEstadoCena?.();
    CombatHud.instance?.resetarCena();
    atualizarTurnoHud();
  });
  // v2.44.1 — Combatente novo aproveita a iniciativa rolada fora de
  // combate (flag ultimaIniciativa), em vez de nascer "—".
  Hooks.on("createCombatant", (combatente) => {
    void ShinobiActor.aplicarUltimaIniciativaAoCombatente(combatente);
    atualizarTurnoHud();
  });
  Hooks.on("updateCombatant", atualizarTurnoHud);
  Hooks.on("deleteCombatant", atualizarTurnoHud);

  // v2.29.0 — Botões do fluxo ataque-vs-defesa e da Técnica Eficiente
  // no chat (LB p. 256, 74): o prompt de defesa é resolvido por quem
  // clica. Mensagem já resolvida tem os botões desativados (o
  // resolver também barra o re-uso).
  // v2.30.0 — Botões de defesa de aliado (LB p. 266–267): o nível
  // usado e o teste do Ajudar Aliado são lidos da linha (<li>) do
  // botão clicado.
  // v2.38.0 — Gate de permissão: neste cliente, botão de ator que o
  // usuário não controla (nem é o mestre) já nasce desativado, com o
  // motivo no title — defesa própria = dono do defensor, defesa de
  // aliado = dono daquele aliado, re-rolar grau = dono do atacante.
  // É só a parte visual: quem barra de verdade é o resolver
  // (ShinobiActor._gateBotaoChat), então clique forçado/console de
  // terceiro também é recusado sem gastar nada. O mestre clica por
  // qualquer um (saída quando um jogador some no meio do anúncio).
  // v3.3.0 — renderChatMessageHTML (v14; o renderChatMessage
  // jQuery sai no v15): html ja e HTMLElement nativo; o corpo so
  // usa querySelectorAll/dataset/classList, compativel sem jQuery.
  Hooks.on("renderChatMessageHTML", (msg, html) => {
    const el = html;
    if (!el || typeof el.querySelectorAll !== "function") return;
    const flags = msg?.flags?.["shinobi-no-sho"] ?? {};
    // v3.1.0 — Cartões de todas as ações (pedido Ricardo): toda
    // mensagem do sistema (speaker de ator ou flags shinobi-no-sho)
    // ganha o cartão no padrão do ataque — cabeçalho Ator/Ação
    // rotulado + conteúdo original preservado (botões/rolagens
    // intactos; listeners abaixo ligam depois de envolver). Chat
    // comum do jogador não muda. Ataque já tem cartão próprio:
    // só recebe o cabeçalho, sem duplicar a conta.
    const ehSistema = !!(msg?.speaker?.actor || msg?.flags?.["shinobi-no-sho"]);
    const conteudo = el.querySelector?.(".message-content");
    if (ehSistema && conteudo && !conteudo.dataset.snsCartao) {
      conteudo.dataset.snsCartao = "1";
      el.classList?.add("sns-mensagem-cartao");
      const cartao = document.createElement("div");
      cartao.className = "sns-cartao-acao";
      const cabecalho = document.createElement("div");
      cabecalho.className = "sns-cartao-cabecalho";
      const atorNome = msg?.speaker?.alias || game.actors?.get(msg?.speaker?.actor)?.name || "";
      const acaoNome = String(msg?.flavor ?? "").trim();
      cabecalho.innerHTML = CONFIG_SNS.cartaoAcaoHtml({ ator: atorNome, acao: acaoNome })
        .replace(/^<div class="sns-cartao-acao">|<\/div>$/g, "");
      if (cabecalho.innerHTML) cartao.append(cabecalho);
      while (conteudo.firstChild) cartao.append(conteudo.firstChild);
      conteudo.append(cartao);
      if (cartao.querySelector(".sns-cartao-ataque")) cartao.classList.add("sns-cartao-com-ataque");
    }
    const travarBotao = (botao, ator) => {
      botao.disabled = true;
      if (ator) botao.title = `Só o dono de ${ator.name} ou o mestre pode clicar aqui.`;
    };
    if (flags.fluxo?.resolvido) {
      for (const botao of el.querySelectorAll("[data-sns-defesa]")) botao.disabled = true;
      for (const botao of el.querySelectorAll("[data-sns-defesa-aliado]")) botao.disabled = true;
    } else {
      const defensor = game.actors?.get(flags.fluxo?.defensorId) ?? null;
      const podeDefesa = !defensor || ShinobiActor.usuarioPodeControlarAtor(defensor);
      if (!podeDefesa) {
        for (const campo of el.querySelectorAll("[data-desaparecer], [data-tecnica-nome], [data-tecnica-custo]")) campo.disabled = true;
      }
      for (const botao of el.querySelectorAll("[data-sns-defesa]")) {
        if (!podeDefesa) { travarBotao(botao, defensor); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          const escolha = botao.dataset.snsDefesa;
          const desaparecer = !!el.querySelector("[data-desaparecer]")?.checked;
          const tecnica = el.querySelector("[data-tecnica-nome]")?.value?.trim() ?? "";
          const custoChakra = Number(el.querySelector("[data-tecnica-custo]")?.value) || 0;
          await ShinobiActor.resolverDefesaChat(msg, escolha, { desaparecer, tecnica, custoChakra });
        });
      }
      for (const botao of el.querySelectorAll("[data-sns-defesa-aliado]")) {
        const aliado = game.actors?.get(botao.dataset.aliadoId) ?? null;
        if (aliado && !ShinobiActor.usuarioPodeControlarAtor(aliado)) {
          travarBotao(botao, aliado);
          const li = botao.closest("li");
          if (li) for (const campo of li.querySelectorAll("input, select")) campo.disabled = true;
          continue;
        }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          const escolha = botao.dataset.snsDefesaAliado;
          const aliadoId = botao.dataset.aliadoId ?? "";
          const li = botao.closest("li");
          const nivel = Number(li?.querySelector(`[data-nivel-${escolha}]`)?.value) || 0;
          const ajudarTeste = li?.querySelector("[data-ajudar-teste]")?.value || "lm";
          await ShinobiActor.resolverDefesaAliadoChat(msg, escolha, { aliadoId, nivel, ajudarTeste });
        });
      }
    }
    const claimGrau = game.actors?.get(flags.atacanteId)?.flags?.["shinobi-no-sho"]?.claimsChat?.[`${msg.id}_rerolarGrau`];
    if (flags.tecnicaEficienteUsada || claimGrau?.estado === "usado") {
      for (const botao of el.querySelectorAll("[data-sns-rerolar-grau]")) botao.disabled = true;
    } else {
      const atacante = game.actors?.get(flags.atacanteId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-rerolar-grau]")) {
        if (atacante && !ShinobiActor.usuarioPodeControlarAtor(atacante)) { travarBotao(botao, atacante); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.rerolarGrauChat(msg);
        });
      }
    }
    // v2.41.0 bloco 3 — Resistência Maior (LB p. 76): botão de
    // refazer o teste de resistência, com o mesmo gate da v2.38.0
    // (dono do ator ou mestre; já usado = desativado). Quem barra
    // de verdade é o resolver (rerolarResistenciaChat).
    // v2.55.0 — AE aplicado/manutenção do poder (gate no resolver).
    if (flags.tipo === "efeito-poder-aplicavel") {
      const origem = game.actors?.get(flags.atorId) ?? null;
      const claimEfeito = origem?.flags?.["shinobi-no-sho"]?.claimsChat?.[`${msg.id}_aplicarEfeitoPoder`];
      for (const botao of el.querySelectorAll("[data-sns-aplicar-efeito-poder]")) {
        if (flags.consumido || claimEfeito?.estado === "consumido") { botao.disabled = true; continue; }
        if (origem && !ShinobiActor.usuarioPodeControlarAtor(origem)) { travarBotao(botao, origem); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.aplicarEfeitoPoderChat(msg);
        });
      }
    }
    // v2.61.0 — cartão-proposta de dano: aplicar/desfazer com gate
    // dono da vítima/mestre; estado nas flags desativa o botão.
    if (flags.propostaDano) {
      const vitima = ShinobiActor._vitimaProposta(flags.propostaDano);
      const expiradoAplicar = flags.propostaDano.estado === "processando" && flags.propostaDano.estadoAnterior === "pendente" && Date.now() - (flags.propostaDano.claimEm ?? 0) > 120000;
      for (const botao of el.querySelectorAll("[data-sns-aplicar-dano]")) {
        if (flags.propostaDano.estado !== "pendente" && !expiradoAplicar) { botao.disabled = true; continue; }
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          const ajuste = el.querySelector("[data-sns-ajuste-dano]")?.value;
          await ShinobiActor.aplicarDanoChat(msg, { ajuste: ajuste === undefined ? null : Number(ajuste) });
        });
      }
      const expiradoDesfazer = flags.propostaDano.estado === "processando" && flags.propostaDano.estadoAnterior === "aplicado" && Date.now() - (flags.propostaDano.claimEm ?? 0) > 120000;
      for (const botao of el.querySelectorAll("[data-sns-desfazer-dano]")) {
        if (flags.propostaDano.estado !== "aplicado" && !expiradoDesfazer) { botao.disabled = true; continue; }
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerDanoChat(msg);
        });
      }
    }
    if (flags.tipo === "uso-assistido") {
      const ator = game.actors?.get(flags.atorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-desfazer-uso]")) {
        if (flags.transacao?.estado !== "aplicado") { botao.disabled = true; continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerUsoAssistidoChat(msg);
        });
      }
    }
    // v3.15.0 — Perícia Inata / Duro de Matar / Réplica: oferta no
    // card, gate dono/mestre, resolver barra de verdade.
    if (flags.tipo === "pericia-inata") {
      const ator = game.actors?.get(flags.atorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-rerolar-pericia-inata]")) {
        if (flags.usada) { botao.disabled = true; continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.rerolarPericiaInataChat(msg);
        });
      }
    }
    if (flags.propostaDano) {
      const vitima = ShinobiActor._vitimaProposta(flags.propostaDano);
      for (const botao of el.querySelectorAll("[data-sns-duro-de-matar]")) {
        if (flags.propostaDano.estado !== "pendente" || flags.propostaDano.duroDeMatar) { botao.disabled = true; continue; }
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.duroDeMatarChat(msg);
        });
      }
    }
    if (flags.replica) {
      const defensor = game.actors?.get(flags.replica.defensorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-replica]")) {
        if (flags.replica.usada) { botao.disabled = true; continue; }
        if (defensor && !ShinobiActor.usuarioPodeControlarAtor(defensor)) { travarBotao(botao, defensor); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.replicaEnganadoraChat(msg);
        });
      }
    }
    // v3.16.0 — Genjutsu/economia/invocação: botões dos cards
    // (sussurrados no genjutsu; gate dono/mestre no clique).
    for (const botao of el.querySelectorAll("[data-sns-notar-genjutsu]")) {
      ligarUmaVez(botao, "chatClick", "click", async (ev) => {
        ev.preventDefault();
        const vitima = game.actors?.get(botao.dataset.vitimaId) ?? null;
        if (vitima) await vitima.notarGenjutsu(botao.dataset.effectId || null);
      });
    }
    for (const botao of el.querySelectorAll("[data-sns-kai-genjutsu]")) {
      ligarUmaVez(botao, "chatClick", "click", async (ev) => {
        ev.preventDefault();
        const vitima = game.actors?.get(botao.dataset.vitimaId) ?? null;
        if (!vitima) return;
        if (botao.dataset.emSi) { await vitima.rollKai(null, { effectId: botao.dataset.effectId || null }); return; }
        const quem = game.user?.character ?? null;
        if (!quem || quem.id === vitima.id) {
          ui.notifications.warn("Kai em outro: quem usa precisa de personagem atribuído (ou use ator.rollKai(vitima) via macro) — custo/teste são de quem usa (LB p. 124).");
          return;
        }
        await quem.rollKai(vitima, { effectId: botao.dataset.effectId || null });
      });
    }
    if (flags.tipo === "economia") {
      const ator = game.actors?.get(flags.atorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-desfazer-economia]")) {
        if (flags.estado !== "aplicado") { botao.disabled = true; continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerEconomiaChat(msg);
        });
      }
    }
    for (const botao of el.querySelectorAll("[data-sns-dispensar-invocacao]")) {
      const ator = game.actors?.get(botao.dataset.atorId) ?? null;
      if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
      ligarUmaVez(botao, "chatClick", "click", async (ev) => {
        ev.preventDefault();
        if (ator) await ator.dispensarInvocacao({ motivo: botao.dataset.motivo || "dispensada" });
      });
    }
    if (flags.tipo === "dispensa-invocacao") {
      const ator = game.actors?.get(flags.atorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-desfazer-dispensa]")) {
        if (flags.estado !== "aplicado") { botao.disabled = true; continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerDispensaChat(msg);
        });
      }
    }
    if (flags.tipo === "clones") {
      const ator = game.actors?.get(flags.atorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-dispensar-clones]")) {
        if (flags.estado !== "aplicado") { botao.disabled = true; continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerClonesChat(msg);
        });
      }
    }
    if (flags.tipo === "resistencia-maior") {
      const ator = game.actors?.get(flags.atorId) ?? null;
      for (const botao of el.querySelectorAll("[data-sns-rerolar-resistencia]")) {
        if (flags.usada) { botao.disabled = true; continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarUmaVez(botao, "chatClick", "click", async (ev) => {
          ev.preventDefault();
          await ShinobiActor.rerolarResistenciaChat(msg);
        });
      }
    }
  });
});
