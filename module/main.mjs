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

import { INITIATIVE_FORMULA, REGRAS_OPCIONAIS, distanciaBordasM, gatilhoFalangeMovimento, planoFalangeOportuno, lerModos, maximosRecursosCriacao, compendioDisponivel, cartaoAcaoHtml, CONDICOES, dadosCondicao, removerCondicoesForaDoSistema, condicaoPorId, idAptidaoItem, idAptidaoParaMigracao, escolhaParaMigracao, basicoIdPorNome, hijutsuIdPorNome, naturezaItemPoder, nivelCompradoValido, APTIDOES_REPETIVEIS, podeApagarItemCompartimento } from "./config.mjs";
import { ShinobiActor, ShinobiItem } from "./documents.mjs";
import { filaMestreLocal } from "./fila-mestre.mjs";
import { ShinobiData, NpcData, InvocacaoData, MarioneteData } from "./data/actor.mjs";
import { JutsuData, EquipamentoData, TalentoData, HijutsuData } from "./data/item.mjs";
import { DESCARTES_MIGRACAO, linhasDescartesMigracao, legadoUnicoItem, legadoUnicoAtor, legadoPendenteDe, sistemaAtorVazio } from "./data/enums.mjs";
import { ShinobiSheet, EstudanteAcademiaSheet } from "./sheets/actor-sheet.mjs";
import { ShinobiItemSheet, abrirFichaEfeitoClaHijutsu } from "./sheets/item-sheet.mjs";
import { resolverSubtipoItem, iconeReservaSubtipo } from "./item-subtipo.mjs";
import { CombatHud } from "./hud/combat-hud.mjs";
import { partesHudParaMudancaAtor, partesHudParaMudancaItem } from "./hud/fluxo-uso.mjs";
import { FLAG_ESTADO_COMBATE, clienteExecutaTurno } from "./hud/estado-combate.mjs";
import { ACOES_CANONICAS, acaoCanonicaPorId, acaoCanonicaPorHandler, validarRegistroAcoes, snsIdDeItem, validarItensCompendio, MIGRACOES, VERSAO_SCHEMA, migracoesPendentes, ligarUmaVez, escaparHtml, executarMigracoes, planoMigracoes, coletarAtoresMigracao, desfazerDanoPorDelta, validarTiposHijutsu, relatorioLegadoHijutsu, EXCECOES_HIJUTSU, snsIdDeAtor } from "./registro.mjs";
import * as AUTOMACAO_SNS from "./automacao.mjs";
// v3.20.0 — Onda 11: fonte única de sentidos + modos de detecção.
import * as SENSORES_SNS from "./sensores.mjs";
import * as ARMAZENAMENTO_SNS from "./lote-c-armazenamento.mjs";

/**
 * Onda 106 — passo de hook isolado: erro (sync ou rejeição) num
 * passo não derruba os outros passos do mesmo hook nem vira
 * unhandled rejection. Só p/ passos independentes (render, sync,
 * registro cosmético); preCreate/migração seguem com erro próprio.
 */
function tentarHook(nome, fn) {
  try {
    const resultado = fn();
    if (resultado?.catch) resultado.catch((erro) =>
      console.warn(`Shinobi no Sho | hook: passo ${nome} falhou`, erro));
    return resultado;
  } catch (erro) {
    console.warn(`Shinobi no Sho | hook: passo ${nome} falhou`, erro);
    return undefined;
  }
}

// Onda 184 — coleção forjada/não-iterável (tokens/combatants/actors
// virando número/objeto) não derruba o evento inteiro no spread;
// .contents cobre coleção Foundry sem iterador. Getter que lança na
// leitura da coleção/ator idem: vira lista vazia/ator nulo e os
// demais seguem. Chave de dedupe sem id/uuid é o próprio ator
// (undefined juntava atores distintos e só o primeiro processava).
// Integração 182–184: copia array/.contents — por referência, o
// snapshot do combate perdia a cópia de turns da onda 89.
const listaSegura = (colecao) => {
  try {
    if (!colecao || typeof colecao === "string") return [];
    if (Array.isArray(colecao)) return [...colecao];
    if (Array.isArray(colecao.contents)) return [...colecao.contents];
    return [...colecao];
  } catch { return []; }
};
const listaSeguraDe = (ler) => { try { return listaSegura(ler()); } catch { return []; } };
const atorDe = (dono) => { try { return dono?.actor ?? null; } catch { return null; } };
const chaveAtorDedupe = (ator) => {
  try { return ator?.uuid ?? ator?.id ?? ator; } catch { return ator; }
};
// Onda 198 — leitura escalar que lança (id/round/combatant/changes)
// vira undefined e o evento segue; antes derrubava o hook inteiro
// ou perdia rodada/reset/limpeza mesmo com o resto íntegro.
const lerSeguro = (obj, prop) => {
  try { return obj?.[prop]; } catch { return undefined; }
};

// v3.77.326 — packFolders do module.json só é aplicado na 1ª
// instalação do módulo no mundo: pack novo (armas/venenos do Guia
// Avançado) nasce sem pasta em mundo existente e some da árvore
// LIVROS. No ready (só GM, quem pode criar Folder/mover pack),
// garante o caminho de pastas declarado só p/ pack sem pasta:
// pack já organizado pelo GM nunca é movido e ramo sem pack órfão
// não recria árvore vazia. Nunca lança: ramo/pack que falha só
// avisa no console e os demais seguem.
async function registrarPastasCompendio() {
  try {
    if (!globalThis.game?.user?.isGM) return;
    const modulo = game.modules.get("shinobi-no-sho-compendium");
    const arvore = modulo?.packFolders;
    if (!Array.isArray(arvore) || modulo?.active === false) return;
    const packsDe = (no) => Array.isArray(no?.packs) ? no.packs : [];
    const filhosDe = (no) => Array.isArray(no?.folders) ? no.folders : [];
    const paiIdDe = (pasta) => {
      try {
        const pai = pasta?.folder;
        return typeof pai === "string" ? pai : pai?.id ?? null;
      } catch { return null; }
    };
    // Só pack existente e sem pasta (folder null) precisa de lugar.
    const orfaoDe = (nome) => {
      try {
        const pack = game.packs?.get?.(`shinobi-no-sho-compendium.${nome}`);
        return pack && pack.folder == null ? pack : null;
      } catch { return null; }
    };
    const precisa = (no) => packsDe(no).some((nome) => orfaoDe(nome))
      || filhosDe(no).some((filho) => precisa(filho));
    const garantir = async (no, pai) => {
      if (!no?.name || !precisa(no)) return;
      // Acha pelo caminho de nomes: mesmo nome sob outro pai
      // (Hijutsus em cada livro) é outra pasta.
      let pasta = listaSeguraDe(() => game.folders).find((f) => {
        try {
          return f?.type === "Compendium" && f?.name === no.name
            && paiIdDe(f) === (pai?.id ?? null);
        } catch { return false; }
      }) ?? null;
      if (!pasta) {
        pasta = await globalThis.Folder?.create?.({
          name: no.name, type: "Compendium", folder: pai?.id ?? null,
          ...(no.color ? { color: no.color } : {}),
          sorting: no.sorting === "a" ? "a" : "m" });
      }
      if (!pasta) return;
      for (const nome of packsDe(no)) {
        const pack = orfaoDe(nome);
        if (!pack) continue;
        try { await pack.setFolder(pasta); }
        catch (erro) {
          console.warn(`Shinobi no Sho | pastas do compêndio: pack ${nome} sem pasta`, erro);
        }
      }
      for (const filho of filhosDe(no)) await garantir(filho, pasta);
    };
    for (const no of arvore) {
      try { await garantir(no, null); }
      catch (erro) {
        console.warn("Shinobi no Sho | pastas do compêndio: ramo falhou", erro);
      }
    }
  } catch (erro) {
    console.warn("Shinobi no Sho | pastas do compêndio falhou", erro);
  }
}

// Onda 134 — renderChatMessageHTML registrado já na carga do
// módulo (aberto da onda 106): registrado só no ready, mensagem
// renderizada antes do ready (chat inicial) nascia sem cartão e
// com botões mortos até re-renderizar. O handler vigente é
// instalado no ready (depende de game carregado); antes disso a
// mensagem entra na fila e é repassada no ready — handler é
// idempotente (dataset.snsCartao/ligarUmaVez/status recriado).
let renderChatHandler = null;
const filaRenderChat = [];
Hooks.on("renderChatMessageHTML", (msg, html) => {
  if (!renderChatHandler) {
    filaRenderChat.push([msg, html]);
    if (filaRenderChat.length > 500) filaRenderChat.splice(0, filaRenderChat.length - 500);
    return;
  }
  tentarHook("renderChat", () => renderChatHandler(msg, html));
});

// Onda 106 — trava do "Nova cena" no módulo: o tool é substituído
// a cada getSceneControlButtons, e a trava no tool se perdia com o
// diálogo aberto (clique duplo resetava 2×).
let novaCenaExecutando = false;

// v2.40.2 — Liga/desliga do HUD de combate na barra de controles da
// esquerda (pedido do usuário, estilo Argon), no lugar do botão que
// ficava na ficha. Registrado já na carga do módulo para o hook
// existir quando os controles de cena forem inicializados.
Hooks.on("getSceneControlButtons", (controls) => {
  tentarHook("controle de cena do HUD", () =>
    CombatHud.registrarControleCena(controls));
  // Onda 78 — "Nova cena" explícita do mestre (mínimo, sem mexer no
  // HUD aprovado): desativar combate no tracker não reseta mais a
  // cena; reset é delete do combate ou este botão, com confirmação.
  // Onda 134: tool forjada/congelada não derruba os controles de cena.
  tentarHook("Nova cena controle", () => {
  if (!globalThis.game?.user?.isGM || !controls?.tokens) return;
  controls.tokens.tools ??= {};
  controls.tokens.tools.shinobiNovaCena = {
    name: "shinobiNovaCena",
    title: "Nova cena (Shinobi no Sho)",
    icon: "fa-solid fa-rotate-left",
    order: Object.keys(controls.tokens.tools).length,
    button: true,
    onChange: async () => {
      // Onda 86: clique duplo não abre dois diálogos nem reseta 2×.
      if (novaCenaExecutando) return;
      novaCenaExecutando = true;
      try {
      let confirmar = false;
      try {
        confirmar = await foundry.applications.api.DialogV2.confirm({
          window: { title: "Nova cena" },
          content: `<div class="shinobi-no-sho shinobi-dialogo"><p>Resetar o estado de cena (usos 1×/cena, modos temporários) dos atores da cena/combate?</p></div>`,
          yes: { label: "Nova cena" }, no: { label: "Cancelar" }
        });
      } catch { confirmar = false; }
      if (!confirmar) return;
      // Onda 89: dedupe por uuid — tokens sintéticos do mesmo ator
      // base têm o mesmo id, mas estado próprio (ActorDelta).
      const vistos = new Set();
      const atores = [
        ...listaSeguraDe(() => globalThis.canvas?.scene?.tokens).map(atorDe),
        ...listaSeguraDe(() => globalThis.game?.combat?.combatants).map(atorDe)
      ];
      let resetOk = true;
      for (const ator of atores) {
        const chaveAtor = chaveAtorDedupe(ator);
        if (!ator || vistos.has(chaveAtor)) continue;
        vistos.add(chaveAtor);
        // Onda 148: ator que lança/rejeita não bloqueia o reset
        // dos demais nem o aviso (antes a rejeição vazava do tool).
        try {
          if (await ator.resetarEstadoCena?.({ explicito: true }) === false)
            resetOk = false;
        } catch (erro) {
          resetOk = false;
          console.warn("Shinobi no Sho | Nova cena: ator não resetou", erro);
        }
      }
      try {
        await CombatHud.instance?.resetarCena(globalThis.game?.combat ?? null);
      } catch (erro) {
        resetOk = false;
        console.warn("Shinobi no Sho | Nova cena: HUD não resetou", erro);
      }
      // Onda 198: aviso que lança não rejeita o tool (reset já feito).
      tentarHook("Nova cena aviso", () => {
        if (resetOk) ui.notifications?.info("Nova cena: estado de cena resetado.");
        else ui.notifications?.warn("Nova cena: algum ator não resetou por completo (confira modos/flags de cena).");
      });
      } finally { novaCenaExecutando = false; }
    }
  };
  });
});

/**
 * v3.13.0 — Setting de mundo mudou (regra opcional/PP por NC):
 * derivados dependem dela, então re-prepara e re-renderiza só o que
 * está aberto (fichas de ator renderizadas + HUD). Nada grava;
 * ator fechado re-prepara na próxima abertura, como sempre.
 */
function reRenderizarAbertos() {
  // Onda 106: ator que lança no prepareData não bloqueia os outros
  // nem o HUD (setting mudou p/ todo mundo).
  for (const ator of listaSeguraDe(() => game.actors)) {
    // Onda 184: sheet/rendered que lança num ator não bloqueia os
    // outros nem o HUD (a leitura ficava fora do tentarHook).
    tentarHook("re-render ficha", () => {
      if (!ator?.sheet?.rendered) return;
      ator.prepareData?.();
      if (typeof ator.sheet.atualizarAposDocumento === "function")
        agendarFichaAtor(ator);
      else agendarRenderCoalescido(chaveFichaAtor(ator), () => { if (ator.sheet?.rendered) return ator.sheet.render(); });
    });
  }
  // Onda 213: instance que lança ficava fora do passo e vazava
  // do onChange da setting (fichas já re-renderizadas, HUD perdido).
  tentarHook("re-render HUD", () => {
    const hud = CombatHud.instance;
    if (!hud?.rendered) return;
    hud.actor?.prepareData?.();
    agendarHud(null);
  });
}

/** Vários updates no mesmo tick (claim+recurso+flag) viram um render
 * só por ficha/HUD; parts do HUD se unem, render completo vence. */
const rendersPendentes = new Map();
function agendarRenderCoalescido(chave, fn, parts = null) {
  let pendente = rendersPendentes.get(chave);
  if (!pendente) {
    pendente = { fn, parts: parts ? new Set(parts) : null };
    rendersPendentes.set(chave, pendente);
    queueMicrotask(() => {
      rendersPendentes.delete(chave);
      // Onda 106: render que lança/rejeita não vaza do microtask.
      tentarHook(`render ${chave}`, () =>
        pendente.fn(pendente.parts ? [...pendente.parts] : null));
    });
    return;
  }
  pendente.fn = fn;
  if (parts) {
    // Onda 76 — completo pendente (null) continua completo:
    // parcial depois não rebaixa o render já agendado.
    if (pendente.parts) for (const parte of parts) pendente.parts.add(parte);
  } else pendente.parts = null;
}
// Onda 184: sem id/uuid a chave é o próprio ator — "ficha:undefined"
// coalescia fichas distintas e só a última re-renderizava.
const chaveFichaAtor = (ator) => {
  const chave = chaveAtorDedupe(ator);
  return (typeof chave === "string" || typeof chave === "number")
    ? `ficha:${typeof chave}:${chave}` : ator;
};
const agendarFichaAtor = (ator) => agendarRenderCoalescido(chaveFichaAtor(ator), () => {
  if (ator.sheet?.rendered && typeof ator.sheet.atualizarAposDocumento === "function")
    return ator.sheet.atualizarAposDocumento();
});
const agendarHud = (parts) => agendarRenderCoalescido("hud", (partsFinais) => {
  if (CombatHud.instance?.rendered)
    return CombatHud.instance.render(partsFinais ? { parts: partsFinais } : undefined);
}, parts);

Hooks.once("init", () => {
  // v2.57.0 — Alt+H registrável p/ abrir/fechar o HUD de combate.
  // Onda 198: atalho que lança não derruba o resto do init.
  tentarHook("atalho HUD", () => CombatHud.registrarAtalho());
  // Classes de documento customizadas.
  // Onda 213: CONFIG congelado/forjado lançava na atribuição e
  // derrubava o init inteiro (settings/preCreate nunca registravam).
  tentarHook("classe ator", () => { CONFIG.Actor.documentClass = ShinobiActor; });
  // Onda 134: query que não registra não derruba o init; contexto
  // null vira {} (destructure do executor só cobre undefined).
  tentarHook("query claim", () => { CONFIG.queries = { ...(CONFIG.queries ?? {}),
    "shinobi-claim-canonico": (dados, contexto) =>
      ShinobiActor._executarQueryClaimCanonico(dados, contexto ?? {}),
    "shinobi-agarre": (dados, contexto) =>
      ShinobiActor._executarQueryAgarre(dados, contexto ?? {}),
    // Decisão 3: fila serial no mestre p/ ação que gasta/aplica.
    "shinobi-fila-mestre": (dados, contexto) =>
      filaMestreLocal().executar(dados, contexto ?? {}) }; });
  tentarHook("classe item", () => { CONFIG.Item.documentClass = ShinobiItem; });
  // v2.55.0 — traits/gate/identidade no índice do compêndio
  // (filtro por origem/natureza/gate sem carregar o documento).
  tentarHook("índice compêndio item", () => { CONFIG.Item.compendiumIndexFields = [
    // Onda 68 — identidade completa no índice (snsId e todos os ids
    // de catálogo que registro.snsIdDeItem deriva), sem carregar o
    // documento: picker/validador leem identidade do índice.
    "system.snsId", "system.fonte", "system.traits", "system.origemTipo",
    "system.origemId", "system.efeitoRestritoId", "system.poderId",
    "system.efeitoId", "system.basicoId", "system.hijutsuId", "system.claId",
    "system.aptidaoId", "system.requerAptidaoId", "system.restrita",
    "system.naturezaId", "system.armaId", "system.equipamentoId",
    "system.armaFogoId", "system.ferramentaId", "system.dispositivoId",
    "system.tipo",
    // v3.17.0 — picker filtrado lê categoria/nível do índice.
    "system.categoria", "system.nivel", "system.nivelComprado"
  ]; });
  // Onda 68 — ator de compêndio (invocação/marionete) idem: espécie,
  // tamanho da marionete e NC sem carregar o documento.
  tentarHook("índice compêndio ator", () => { CONFIG.Actor.compendiumIndexFields = [
    "system.snsId", "system.fonte", "system.nivel", "system.tamanho",
    "system.kuchiyose.especie", "system.kuchiyose.nivelPoder",
    "system.marionete.tamanho", "system.identidade.claId"
  ]; });

  // DataModels — o manifesto (system.json > documentTypes) declara os
  // tipos; aqui eles ganham schema, defaults e validação.
  tentarHook("dataModels ator", () => Object.assign(CONFIG.Actor.dataModels,
    { shinobi: ShinobiData, npc: NpcData, invocacao: InvocacaoData, marionete: MarioneteData }));
  tentarHook("dataModels item", () => Object.assign(CONFIG.Item.dataModels, {
    jutsu: JutsuData,
    equipamento: EquipamentoData,
    talento: TalentoData,
    hijutsu: HijutsuData
  }));

  // Fichas. Na v14 não há ficha padrão do core para desregistrar.
  // Onda 134: ficha que lança ao registrar não mata settings/preCreate.
  tentarHook("ficha ator", () =>
  foundry.documents.collections.Actors.registerSheet("shinobi-no-sho", ShinobiSheet, {
    types: ["shinobi", "npc", "invocacao", "marionete"],
    makeDefault: true,
    label: "SHINOBI.Sheet.Shinobi"
  }));
  // v2.80.0 — Estudante da Academia como tipo de ficha diferente
  // (Sheet Configuration): mesma ficha, regra ligada pela escolha
  // do tipo (derivado lê flags.core.sheetClass). Não é o padrão.
  tentarHook("ficha estudante", () =>
  foundry.documents.collections.Actors.registerSheet("shinobi-no-sho", EstudanteAcademiaSheet, {
    types: ["shinobi"],
    makeDefault: false,
    label: "SHINOBI.Sheet.EstudanteAcademia"
  }));
  tentarHook("ficha item", () =>
  foundry.documents.collections.Items.registerSheet("shinobi-no-sho", ShinobiItemSheet, {
    types: ["jutsu", "equipamento", "talento", "hijutsu"],
    makeDefault: true,
    label: "SHINOBI.Sheet.Jutsu"
  }));

  // Iniciativa: 1d8 + Agilidade + Prontidão (LB p. 253).
  tentarHook("iniciativa", () => {
    CONFIG.Combat.initiative = { formula: INITIATIVE_FORMULA, decimals: 2 }; });

  // Onda 106 — setting que lança ao registrar (id duplicado de
  // módulo etc.) não derruba o resto do init (preCreate/condições
  // vêm depois dos settings).
  const registrarSetting = (id, dados) => tentarHook(`setting ${id}`, () =>
    game.settings.register("shinobi-no-sho", id, dados));

  // v2.17.0 — Regras opcionais como configurações de MUNDO
  // (scope "world"): valem para todos os jogadores e só o mestre
  // altera (Configure Settings → Shinobi no Sho). Por isso saíram
  // da ficha: o toggle por ator não fazia sentido para uma regra do
  // mundo. O código lê de game.settings (opcaoAtiva / ppPorNC);
  // mundos antigos precisam religar as regras aqui — os toggles da
  // ficha viraram só fallback legado e não têm mais efeito.
  for (const r of REGRAS_OPCIONAIS) {
    registrarSetting(r.id, {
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
  registrarSetting("versaoSchema", {
    name: "Versão de schema (migrações)", scope: "world", config: false,
    type: Number, default: 0
  });
  // Onda 68 — hash do último relatório de descartes/legado já
  // sussurrado ao mestre: migrateData roda a cada abertura e o
  // mesmo relatório não se repete até o conteúdo mudar.
  registrarSetting("relatorioMigracaoHash", {
    name: "Hash do relatório de migração", scope: "world", config: false,
    type: String, default: ""
  });
  // v3.17.0 — Leitura do jogador (scope client: só este navegador;
  // acessibilidade, NÃO personalização de HUD tema/abas, rejeitada).
  // Contraste/movimento nascem em "sistema": o SO manda
  // (prefers-contrast/prefers-reduced-motion no CSS) até o jogador
  // escolher diferente aqui.
  const aplicarLeitura = () => {
    // Onda 213: dataset que lança numa chave perdia as leituras
    // seguintes e vazava do onChange/ready.
    const definirLeitura = (prop, valor) =>
      tentarHook(`leitura ${prop}`, () => {
        document.documentElement.dataset[prop] = valor; });
    const leituraValida = (id, aceitos, padrao, numerico = false) => {
      // Onda 106: setting ausente/quebrada volta ao padrão sem
      // derrubar as outras leituras nem o ready.
      let v;
      try { v = game.settings.get("shinobi-no-sho", id); } catch { return padrao; }
      // Onda 134: choices de select devolvem string ("112") —
      // comparar só número ignorava a fonte escolhida em silêncio.
      // Onda 148: só número/string de dígitos — Number([112]) e
      // Number("0x7d") coagiam valor forjado p/ fonte válida.
      if (numerico) {
        const n = typeof v === "number" ? v
          : (typeof v === "string" && /^\d+$/.test(v.trim()) ? Number(v) : NaN);
        return aceitos.includes(n) ? n : padrao;
      }
      return aceitos.includes(v) ? v : padrao;
    };
    definirLeitura("snsFonte", String(leituraValida("fonteLeitura", [100, 112, 125], 100, true)));
    definirLeitura("snsDensidade", leituraValida("densidadeLeitura", ["padrao", "compacta", "confortavel"], "padrao"));
    definirLeitura("snsContraste", leituraValida("contrasteLeitura", ["sistema", "padrao", "alto"], "sistema"));
    definirLeitura("snsMovimento", leituraValida("movimentoLeitura", ["sistema", "reduzido", "completo"], "sistema"));
    atualizarPulsoSensores();
  };
  // Frente 3 R2 — pulso do sensor no canvas segue a mesma leitura de
  // movimento do CSS (regra pura em sensores.pulsoSensorAtivo). O
  // filtro é cacheado por modo (getDetectionFilter), então trocar a
  // escolha ou o SO atualiza o animated dos filtros já criados; filtro
  // ainda não criado nasce certo em criarFiltroVisao.
  const pulsoAtual = (wave) => SENSORES_SNS.pulsoSensorAtivo(wave,
    document.documentElement.dataset.snsMovimento,
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true);
  const atualizarPulsoSensores = () => tentarHook("pulso sensores", () => {
    for (const modo of SENSORES_SNS.MODOS_DETECCAO_SNS) {
      const filtro = CONFIG.Canvas?.detectionModes?.[modo.id]
        ?.constructor?._detectionFilter;
      if (filtro) filtro.animated = pulsoAtual(modo.visao.wave);
    }
  });
  try {
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")
      ?.addEventListener?.("change", atualizarPulsoSensores);
  } catch { /* SO sem listener: escolha manual continua valendo */ }
  for (const [id, nome, padrao, choices] of [
    ["fonteLeitura", "SHINOBI.Settings.LeituraFonte", 100, { 100: "100%", 112: "112%", 125: "125%" }],
    ["densidadeLeitura", "SHINOBI.Settings.LeituraDensidade", "padrao", { padrao: "SHINOBI.Settings.Padrao", compacta: "SHINOBI.Settings.Compacta", confortavel: "SHINOBI.Settings.Confortavel" }],
    ["contrasteLeitura", "SHINOBI.Settings.LeituraContraste", "sistema", { sistema: "SHINOBI.Settings.DoSistema", padrao: "SHINOBI.Settings.Padrao", alto: "SHINOBI.Settings.Alto" }],
    ["movimentoLeitura", "SHINOBI.Settings.LeituraMovimento", "sistema", { sistema: "SHINOBI.Settings.DoSistema", reduzido: "SHINOBI.Settings.Reduzido", completo: "SHINOBI.Settings.Completo" }]
  ]) registrarSetting(id, {
    name: nome, scope: "client", config: true,
    type: id === "fonteLeitura" ? Number : String, default: padrao, choices,
    onChange: aplicarLeitura
  });
  Hooks.once("ready", aplicarLeitura);
  registrarSetting("avisoAmbidestriaIncompativel", {
    name: "SHINOBI.Settings.AvisoAmbidestria",
    hint: "SHINOBI.Settings.AvisoAmbidestriaDica",
    scope: "client", config: true, type: Boolean, default: true
  });
  // Decisão 7 (v3.77.358 lote B) — penalidade de compartimento
  // excedente (LB p. 127) desativável pelo mestre; padrão ligada
  // seguindo o livro. Desligada, limite/excedente continuam
  // exibidos e só −3 m/−1 precisão zeram (resumoCompartimentos).
  registrarSetting("penalidadeCompartimentos", {
    name: "SHINOBI.Settings.PenalidadeCompartimentos",
    hint: "SHINOBI.Settings.PenalidadeCompartimentosDica",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: reRenderizarAbertos
  });
  registrarSetting("ocultarQuantidadeZero", {
    name: "SHINOBI.Settings.OcultarQuantidadeZero",
    hint: "SHINOBI.Settings.OcultarQuantidadeZeroDica",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: reRenderizarAbertos
  });
  // v3.77.330 — Ricardo: preço das armas por operação
  // pré-estabelecida nas configurações do jogo (mundo = mestre).
  registrarSetting("precoArmasOperacao", {
    name: "SHINOBI.Settings.PrecoArmasOperacao",
    hint: "SHINOBI.Settings.PrecoArmasOperacaoDica",
    scope: "world", config: true, type: String, default: "nenhuma",
    choices: { nenhuma: "SHINOBI.Settings.PrecoNenhuma",
      multiplicar: "SHINOBI.Settings.PrecoMultiplicar",
      dividir: "SHINOBI.Settings.PrecoDividir",
      aumentarPorcentagem: "SHINOBI.Settings.PrecoAumentarPorcentagem",
      diminuirPorcentagem: "SHINOBI.Settings.PrecoDiminuirPorcentagem",
      somar: "SHINOBI.Settings.PrecoSomar", subtrair: "SHINOBI.Settings.PrecoSubtrair" },
    onChange: reRenderizarAbertos
  });
  registrarSetting("precoArmasValor", {
    name: "SHINOBI.Settings.PrecoArmasValor",
    hint: "SHINOBI.Settings.PrecoArmasValorDica",
    scope: "world", config: true, type: Number, default: 1,
    onChange: reRenderizarAbertos
  });
  registrarSetting("senjutsuFonte", {
    name: "SHINOBI.Settings.SenjutsuFonte",
    hint: "SHINOBI.Settings.SenjutsuFonteDica",
    scope: "world", config: true, type: String, default: "gas",
    choices: { gas: "SHINOBI.Settings.SenjutsuGas", lb: "SHINOBI.Settings.SenjutsuLb" },
    onChange: reRenderizarAbertos
  });
  registrarSetting("pontosPoderPorNC", {
    name: "SHINOBI.Settings.PontosPoderPorNc",
    hint: "SHINOBI.Settings.PontosPoderPorNcDica",
    scope: "world",
    config: true,
    type: Number,
    default: 2,
    choices: { 2: "SHINOBI.Settings.DoisPadrao", 3: "3", 4: "4" },
    onChange: reRenderizarAbertos
  });
  // v3.19.0 (Onda 10) — Scene Region efêmera de área de poder:
  // nasce DESLIGADO (decisão de mesa; forma só do livro, sem forma
  // nenhuma região). Ligar não aplica dano: região só mostra a área.
  registrarSetting("regioesAreaEfemeras", {
    name: "SHINOBI.Settings.RegioesArea",
    hint: "SHINOBI.Settings.RegioesAreaDica",
    scope: "world", config: true, type: Boolean, default: false
  });
  // v3.20.0 (Onda 11) — Sensores no canvas: nasce DESLIGADO
  // (revelar posição é irreversível na mesa; decisões 2026-12-13).
  // Ligado, os DetectionModes sns* mostram marcador genérico
  // (walls:false, sem identidade/quantidade, hidden nunca).
  registrarSetting("sensoresCanvas", {
    name: "SHINOBI.Settings.SensoresCanvas",
    hint: "SHINOBI.Settings.SensoresCanvasDica",
    scope: "world", config: true, type: Boolean, default: false,
    onChange: () => {
      // Onda 134: coleta que lança não impede o re-render abaixo.
      tentarHook("sensores setting", () => {
      // Onda 125: sintéticos das cenas também (estado próprio) —
      // só game.actors deixava modo ligado no token sintético ao
      // desligar o setting.
      const vistos = new Set();
      const atores = [...listaSeguraDe(() => game.actors),
        ...listaSeguraDe(() => game.scenes).flatMap((cena) =>
          listaSeguraDe(() => cena?.tokens).map(atorDe))];
      for (const ator of atores) {
        const chave = chaveAtorDedupe(ator);
        if (!ator || vistos.has(chave)) continue;
        vistos.add(chave);
        tentarHook("sensores do ator", () => ator.sincronizarSentidosToken?.());
      }
      });
      // v3.77.357: desligar apaga as barras já desenhadas (o
      // redesenho destrói a camada e retorna sem sensoresCanvas).
      desenharBarrasChakraSensor();
      reRenderizarAbertos();
    }
  });

  // v3.77.337 — barra de chakra do sensor que mede quantidade:
  // selecionável desliga SÓ o número exato; a barra continua.
  registrarSetting("sensorChakraNumeroExato", {
    name: "SHINOBI.Settings.SensorNumeroExato",
    hint: "SHINOBI.Settings.SensorNumeroExatoDica",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: () => tentarHook("barra chakra setting",
      () => desenharBarrasChakraSensor())
  });
  // v3.20.0 — DetectionModes da base (v14: CONFIG.Canvas.
  // detectionModes por id; token.detectionModes é objeto por id).
  // _canDetect filtra pelo sentido (podeDetectarSentido puro):
  // hidden nunca, chakra>0, solo só tocando, mente só consciência.
  // Flags do mestre no ator alvo: tocandoSolo/consciencia/
  // supressaoChakra (flags.shinobi-no-sho.*) corrigem caso a caso.
  // Onda 228: foundry.canvas/CONFIG.Canvas que lança derrubava o
  // init aqui e os preCreate/condições abaixo nunca registravam.

  // v3.77.337 — projeto visões: silhueta é o OutlineOverlayFilter
  // do núcleo (percepção às cegas além da visão/parede), parametrizado
  // por sentido (cor + knockout + wave + espessura). Sem shader
  // próprio: textura interna vazava a forma/identidade do token.
  const rgbaDeHex = (hex) => {
    const n = Number.parseInt(String(hex).slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255,
      (n & 255) / 255, 1];
  };
  const criarFiltroVisao = (modo) => {
    try {
      const Outline = foundry.canvas?.rendering?.filters?.OutlineOverlayFilter;
      if (!Outline) return undefined;
      const filtro = Outline.create({
        outlineColor: rgbaDeHex(modo.cor),
        thickness: modo.visao.espessura,
        alphaThreshold: modo.visao.alphaThreshold,
        knockout: modo.visao.knockout,
        wave: modo.visao.wave });
      // Frente 3 R2: wave desenha o contorno; animated (o pulso) só
      // com movimento permitido — reduzido/SO congela o contorno.
      filtro.animated = pulsoAtual(modo.visao.wave);
      return filtro;
    } catch { return undefined; }
  };
  // v3.77.337 — barra de chakra ao lado do token detectado, só
  // neste cliente e só p/ observador que mede quantidade (regra
  // pura em sensores.barraChakraSensor). Observador = token do
  // jogador (dono) ou controlado pelo mestre; alvo na área do
  // sensor ganha barra vertical + número exato (setting desliga
  // só o número). Sem sensoresCanvas, nada desenha.
  let camadaBarrasChakra = null, redesenhoBarrasPendente = false;
  const lerSettingSensor = () => {
    try { return game.settings.get("shinobi-no-sho",
      "sensoresCanvas") === true; } catch { return false; }
  };
  function desenharBarrasChakraSensor() {
    // v3.77.358 lote C — desligado (padrão) e sem camada: nem
    // agenda rAF. Antes todo refreshToken de arrastar token
    // agendava frame p/ destruir camada nula e retornar.
    if (!camadaBarrasChakra && !lerSettingSensor()) return;
    if (redesenhoBarrasPendente) return;
    redesenhoBarrasPendente = true;
    requestAnimationFrame(() => {
      redesenhoBarrasPendente = false;
      tentarHook("barras chakra sensor", () => {
        const cvs = globalThis.canvas;
        camadaBarrasChakra?.destroy?.({ children: true });
        camadaBarrasChakra = null;
        if (!cvs?.ready || !globalThis.PIXI) return;
        const ler = (chave) => {
          try { return game.settings.get("shinobi-no-sho", chave) === true; }
          catch { return false; }
        };
        if (!ler("sensoresCanvas")) return;
        const mostrarNumero = ler("sensorChakraNumeroExato");
        const tokens = listaSegura(cvs.tokens?.placeables);
        // v3.77.357: mestre é isOwner de TODOS os atores — como
        // observador universal, todo alvo era "observador" e a
        // barra nunca desenhava p/ o GM. GM observa pelo token
        // controlado; jogador, pelos próprios/controlados.
        const ehGM = game.user?.isGM === true;
        const observadores = tokens.filter((t) => t?.actor
          && (ehGM ? t.controlled : (t.controlled || t.actor.isOwner)));
        if (!observadores.length) return;
        // P1 lote A: sentidos() do observador 1× por redesenho
        // (era observadores × alvos, cada um varrendo itens).
        const observadoresComSentidos = observadores.map((t) => ({
          token: t, sentidos: t.actor.sentidos?.() ?? [] }));
        const tamanhoGrade = cvs.grid?.size || 100;
        const metrosPorGrade = cvs.grid?.distance || 1;
        const centro = (t) => ({ x: (t.x ?? 0) + (t.w ?? tamanhoGrade) / 2,
          y: (t.y ?? 0) + (t.h ?? tamanhoGrade) / 2 });
        const camada = new PIXI.Container();
        camada.zIndex = 900;
        for (const alvoToken of tokens) {
          const atorAlvo = alvoToken?.actor;
          if (!atorAlvo) continue;
          const flags = atorAlvo.flags?.["shinobi-no-sho"] ?? {};
          const alvo = {
            hidden: alvoToken.document?.hidden === true,
            chakra: atorAlvo.system?.recursos?.chakra?.value ?? 0,
            chakraMax: atorAlvo.system?.recursos?.chakra?.max ?? 0,
            elevacao: alvoToken.document?.elevation ?? 0,
            tocandoSolo: typeof flags.tocandoSolo === "boolean"
              ? flags.tocandoSolo : undefined,
            consciencia: typeof flags.consciencia === "boolean"
              ? flags.consciencia : undefined,
            tipoAtor: atorAlvo.type ?? "",
            suprimidoChakra: flags.supressaoChakra === true,
            suprimidoForma: flags.supressaoForma === true,
            sementeTransmissora: flags.sementeTransmissora ?? false
          };
          let barra = null;
          for (const obs of observadoresComSentidos) {
            if (obs.token === alvoToken) continue; // sem barra em si
            const a = centro(obs.token), b = centro(alvoToken);
            const distanciaM = Math.hypot(b.x - a.x, b.y - a.y)
              / tamanhoGrade * metrosPorGrade;
            barra = SENSORES_SNS.barraChakraSensor(
              obs.sentidos, alvo, distanciaM,
              { mostrarNumero });
            if (barra) break;
          }
          if (!barra) continue;
          const x = (alvoToken.x ?? 0) + (alvoToken.w ?? tamanhoGrade) + 4;
          const y = alvoToken.y ?? 0;
          const altura = alvoToken.h ?? tamanhoGrade, largura = 9;
          const g = new PIXI.Graphics();
          g.beginFill(0x111827, 0.85).drawRect(x, y, largura, altura).endFill();
          const preenchida = Math.max(2, altura * barra.fracao);
          g.beginFill(Number.parseInt(String(barra.cor).slice(1), 16) || 0x2563eb, 0.95)
            .drawRect(x + 1, y + altura - preenchida, largura - 2, preenchida)
            .endFill();
          g.lineStyle(1, 0xf8fafc, 0.9).drawRect(x, y, largura, altura);
          camada.addChild(g);
          if (barra.mostrarNumero) {
            const texto = new PIXI.Text(`${barra.atual}/${barra.max}`, {
              fontFamily: "Signika, sans-serif", fontSize: 15,
              fontWeight: "bold", fill: 0xffffff,
              stroke: 0x111827, strokeThickness: 4 });
            texto.position.set(x + largura + 3, y + altura / 2 - 9);
            camada.addChild(texto);
          }
        }
        if (!camada.children.length) { camada.destroy({ children: true }); return; }
        (cvs.interface ?? cvs.stage).addChild(camada);
        camadaBarrasChakra = camada;
      });
    });
  }
  // v3.77.338 Kumo Soukei: token entra na teia fixa -> aviso dono/mestre.
  // v3.77.357: sentido é snsId (x.id nunca casava); memória
  // dentro/fora evita sussurro a cada passo dentro da teia e só o
  // cliente executor cria (antes cada cliente sussurrava).
  const kumoDentro = new Set();
  Hooks.on("updateToken",(doc,changes)=>{
    try{
      if(changes?.x===undefined&&changes?.y===undefined) return;
      const cena=doc?.parent; if(!cena) return;
      for(const r of cena.regions??[]){
        const k=r.flags?.["shinobi-no-sho"]?.kumoSoukei; if(!k||k.atorId===doc.actorId) continue;
        const chaveKumo=`${r.id}:${doc.id}`;
        const centro={x:(changes.x??doc.x)+(doc.width??1)*(cena.grid?.size??50)/2,y:(changes.y??doc.y)+(doc.height??1)*(cena.grid?.size??50)/2};
        let dentro=false; try{dentro=r.testPoint(centro);}catch{}
        if(!dentro){ kumoDentro.delete(chaveKumo); continue; }
        if(kumoDentro.has(chaveKumo)) continue;
        kumoDentro.add(chaveKumo);
        const dono=game.actors?.get(k.atorId);
        if(dono ? !clienteExecutaTurno(dono) : !game.user?.isGM) continue;
        const sentidos=doc.actor?.sentidos?.()??[];
        if(sentidos.some(x=>x.ligado&&["sns.aptidao.sensor",
          "sns.efeito-restrito.cla-hyuuga.byakugan",
          "sns.efeito-restrito.cla-uzumaki.kaguraShingan"].includes(x.snsId))) continue;
        const alvos=game.users.filter(u=>u.isGM||dono?.testUserPermission?.(u,"OWNER")).map(u=>u.id);
        ChatMessage.create({content:`<p><strong>Kumo Soukei</strong>: algo tocou a teia.</p>`,whisper:alvos});
      }
    }catch{}
  });
  // Lote B2 — Instância de Falange (GAS p. 34–35): inimigo que
  // ADENTRA a área de 1 m gera oportuno só com a arma longa (sem
  // impedir a aproximação, sem aumentar o máximo); dono que se
  // desloca (ou é deslocado) sai da instância. preUpdate guarda
  // a posição antiga; updateToken confirma o movimento. Só o
  // cliente executor do dono (ou mestre) anuncia — sem duplicar.
  const falangeAntes = new Map();
  const retTokenM = (doc, x, y) => {
    const size = doc?.parent?.grid?.size > 0 ? doc.parent.grid.size : 50;
    return { x: x / size, y: y / size,
      largura: doc?.width ?? 1, altura: doc?.height ?? 1 };
  };
  Hooks.on("preUpdateToken", (doc, changes) => {
    try {
      if (changes?.x === undefined && changes?.y === undefined) return;
      falangeAntes.set(doc.id, { x: doc.x, y: doc.y });
    } catch { /* movimento segue sem gatilho */ }
  });
  Hooks.on("updateToken", (doc, changes) => {
    try {
      if (changes?.x === undefined && changes?.y === undefined) return;
      const antes = falangeAntes.get(doc.id) ?? null;
      falangeAntes.delete(doc.id);
      const cena = doc?.parent;
      if (!cena || !doc.actor) return;
      const tokens = listaSegura(cena.tokens);
      // Dono deslocado sai da Falange.
      const modosMovido = lerModos(doc.actor);
      if (modosMovido?.instanciaFalange?.ativo
        && (antes ? (antes.x !== doc.x || antes.y !== doc.y) : true)) {
        if (clienteExecutaTurno(doc.actor) || game.user?.isGM)
          doc.actor.desativarModo?.("instanciaFalange")?.catch?.(() => {});
        return;
      }
      if (doc.hidden) return;
      for (const outro of tokens) {
        const dono = outro?.actor;
        if (!dono || outro === doc || outro.hidden) continue;
        if (!lerModos(dono)?.instanciaFalange?.ativo) continue;
        if (typeof dono._armaLongaEquipada === "function"
          && !dono._armaLongaEquipada()) continue;
        const dispDono = outro.disposition, dispMovido = doc.disposition;
        if (typeof dispDono !== "number" || typeof dispMovido !== "number"
          || dispDono === dispMovido) continue;
        const retDono = retTokenM(outro, outro.x, outro.y);
        const distDepois = distanciaBordasM(retDono, retTokenM(doc, doc.x, doc.y));
        const distAntes = antes
          ? distanciaBordasM(retDono, retTokenM(doc, antes.x, antes.y))
          : null;
        if (!gatilhoFalangeMovimento({ distanciaAntesM: distAntes,
          distanciaDepoisM: distDepois })) continue;
        if (!(clienteExecutaTurno(dono) || game.user?.isGM)) continue;
        const plano = planoFalangeOportuno({
          cc: typeof dono.habilidadeEfetiva === "function"
            ? dono.habilidadeEfetiva("cc") : 0 });
        const alvos = game.users.filter((u) => u.isGM
          || dono.testUserPermission?.(u, "OWNER")).map((u) => u.id);
        ChatMessage.create({
          content: `<p><strong>Instância de Falange</strong> (GAS p. 34–35): ${escaparHtml(doc.actor.name ?? "Um inimigo")} adentrou a área de 1 m de ${escaparHtml(dono.name ?? "quem está em Falange")} — ataque oportuno disponível só com a arma longa empunhada, sem impedir a aproximação e sem aumentar o máximo de oportunos. Passo Seguro evita; Cambalhota evita com Acrobacia Dif ${plano.difCambalhota}. Mire o alvo (T) e use Ataque Oportuno no HUD.</p>`,
          whisper: alvos });
      }
    } catch { /* gatilho nunca trava movimento */ }
  });
  for (const hook of ["canvasReady", "createToken",
    "deleteToken", "controlToken"])
    Hooks.on(hook, () => desenharBarrasChakraSensor());
  // P1 lote A: guarda barata antes da varredura — refresh de
  // hover/alvo/barras/nome não move barra de chakra; update sem
  // posição/visibilidade/chakra/sentidos também não. Sem
  // flags/changes (compat), redesenha como antes.
  Hooks.on("refreshToken", (token, flags) => {
    if (flags && typeof flags === "object" && !flags.refresh
      && !flags.refreshPosition && !flags.refreshVisibility
      && !flags.refreshSize && !flags.refreshState
      && !flags.refreshElevation) return;
    desenharBarrasChakraSensor();
  });
  const changesBarrasChakraToken = (changes) => !changes
    || typeof changes !== "object"
    || ["x", "y", "hidden", "elevation", "width", "height", "actorId"]
      .some((k) => k in changes);
  Hooks.on("updateToken", (doc, changes) => {
    if (changesBarrasChakraToken(changes)) desenharBarrasChakraSensor();
  });
  const changesBarrasChakraAtor = (changes) => {
    if (!changes || typeof changes !== "object") return true;
    if ("flags" in changes) return true;
    const sys = changes.system;
    if (!sys || typeof sys !== "object") return false;
    return ["recursos", "atributos", "pericias", "nivel", "recursosEspeciais"]
      .some((k) => k in sys);
  };
  Hooks.on("updateActor", (ator, changes) => {
    if (changesBarrasChakraAtor(changes)) desenharBarrasChakraSensor();
  });
  tentarHook("modos de detecção", () => {
  const DetectionModeBase = foundry.canvas?.perception?.DetectionMode;
  if (DetectionModeBase && CONFIG.Canvas?.detectionModes) {
    for (const modo of SENSORES_SNS.MODOS_DETECCAO_SNS) {
      // Onda 106: modo que lança ao registrar não derruba o init.
      try {
      const snsIds = modo.snsIds;
      CONFIG.Canvas.detectionModes[modo.id] = new (class extends DetectionModeBase {
        _canDetect(visionSource, target) {
          // Onda 198: getter que lança (actor/flags/system) fecha o
          // filtro deste alvo, não vaza p/ o loop de percepção.
          try {
          const doc = target?.document ?? target;
          const atorAlvo = target?.actor ?? doc?.actor ?? null;
          // Onda 125: token sem ator (ator apagado) não é criatura
          // nem mente — Hakken/Byakugan/Mentes marcavam o vazio.
          if (!atorAlvo) return false;
          const flags = atorAlvo?.flags?.["shinobi-no-sho"] ?? {};
          const alvo = {
            hidden: !!(doc?.hidden ?? target?.hidden),
            chakra: atorAlvo?.system?.recursos?.chakra?.value ?? 0,
            elevacao: doc?.elevation ?? target?.elevation ?? 0,
            // Onda 106: flag do mestre só vale boolean ("false"
            // string suprimia chakra / provava solo).
            tocandoSolo: typeof flags.tocandoSolo === "boolean"
              ? flags.tocandoSolo : undefined,
            consciencia: typeof flags.consciencia === "boolean"
              ? flags.consciencia : undefined,
            tipoAtor: atorAlvo?.type ?? "",
            suprimidoChakra: flags.supressaoChakra === true,
            suprimidoForma: flags.supressaoForma === true,
            sementeTransmissora: flags.sementeTransmissora ?? false
          };
          const observador = visionSource?.object?.actor ?? visionSource?.actor ?? null;
          if (typeof alvo.sementeTransmissora === "string" && observador
            && alvo.sementeTransmissora !== (observador.uuid ?? observador.id))
            alvo.sementeTransmissora = false;
          return snsIds.some((id) =>
            SENSORES_SNS.podeDetectarSentido(id, alvo));
          } catch { return false; }
        }
        // v3.77.336: static, como o núcleo chama; classe própria
        // por modo, então o cache é o filtro daquele sensor.
        static getDetectionFilter() {
          try { return this._detectionFilter ??= criarFiltroVisao(modo); }
          catch { return undefined; }
        }
      })({
        id: modo.id, label: modo.label, type: modo.type,
        walls: modo.walls, angle: modo.angle, tokenConfig: false
      });
      } catch (erro) {
        console.warn(`Shinobi no Sho | modo de detecção ${modo.id} não registrado`, erro);
      }
    }
  }
  });

  // v2.13.1 — Retrato padrão do sistema: atores criados sem imagem
  // (ou com o retrato padrão do núcleo) recebem o retrato incluído
  // no pacote (assets/retrato-padrao.svg). No primeiro teste ao vivo
  // o retrato não carregou em nenhuma ficha; o asset do pacote é
  // servido pelo mesmo caminho dos estilos do sistema (que carregam),
  // então não depende do caminho de ícones do núcleo. Atores com
  // imagem própria ou vindos de compêndio (que já trazem a sua) não
  // são tocados.
  Hooks.on("preCreateActor", (actor, data) => {
    // Onda 148: payload forjado (data nula, items não-array, item
    // nulo) não derruba a criação/importação do ator.
    if (!data || typeof data !== "object") return;
    // Onda 213: getter de data/updateSource que lança bloqueava a
    // criação inteira e perdia legado/snsId/recursos seguintes.
    const itensBrutos = lerSeguro(data, "items");
    const itensData = Array.isArray(itensBrutos) ? itensBrutos : [];
    // v2.64.0 — updateSource, não mutação de `data`: o documento já
    // foi construído quando o hook roda e o payload é toObject();
    // mutar `data` não chegava ao _source (ator novo 10/30, legado
    // preso em true). Vale p/ os três preCreate abaixo.
    tentarHook("preCreateActor retrato", () => {
      const imgAtor = lerSeguro(data, "img");
      if (!imgAtor || imgAtor === "icons/svg/mystery-man.svg")
        actor.updateSource({ img: "systems/shinobi-no-sho/assets/retrato-padrao.svg" });
    });
    // v2.45.0 — Ator novo não é legado de clã/hijutsu: só vê aptidões
    // restritas que possuir (item talento). Ator existente mantém o
    // initial legado=true do schema (nada possuído some). Criação com
    // dados completos (compêndio/importação com itens ou clã) também
    // não é tocada — só a ficha nova vazia nasce não-legado.
    const sistemaBruto = lerSeguro(data, "system");
    const sys = (sistemaBruto && typeof sistemaBruto === "object")
      ? sistemaBruto : {};
    const tipo = lerSeguro(data, "type") ?? "shinobi";
    // Onda 68 — legado único preservado já na criação/importação
    // (antes só no ready, p/ quem já existia no mundo): ator e itens
    // embutidos ganham flags.legadoMigracao sem sobrescrever chave
    // já presente.
    const mesclarLegado = (atual, legado) => {
      if (!legado) return null;
      // Onda 111 — flag atual forjada não-objeto lançava no `in`.
      const base = (atual && typeof atual === "object"
        && !Array.isArray(atual)) ? atual : {};
      // Onda 136 — chave própria, não herdada ("constructor").
      const novas = Object.fromEntries(Object.entries(legado)
        .filter(([k]) => !Object.hasOwn(base, k)));
      return Object.keys(novas).length ? { ...base, ...novas } : null;
    };
    // Onda 77: o pendente capturado antes do super manda; o data
    // do hook já vem limpo pelo migrateData.
    // Onda 228: flags do ator que lança perdia também o legado dos
    // itens (mesmo passo); idem flags de um item p/ os seguintes.
    tentarHook("preCreateActor legado ator", () => {
    const legadoAtor = mesclarLegado(
      lerSeguro(data, "flags")?.["shinobi-no-sho"]?.legadoMigracao,
      legadoPendenteDe(actor) ?? legadoUnicoAtor(sys));
    if (legadoAtor)
      actor.updateSource({ flags: { "shinobi-no-sho": { legadoMigracao: legadoAtor } } });
    });
    tentarHook("preCreateActor legado itens", () => {
    if (itensData.length) {
      let mudouItem = false;
      // Onda 198: actor.items forjado não-iterável não bloqueia a criação.
      const embutidos = listaSeguraDe(() => actor.items);
      const itens = itensData.map((item, indice) => {
        try {
        if (!item || typeof item !== "object") return item;
        const documento = embutidos.find((i) => lerSeguro(i, "id") === item._id)
          ?? embutidos[indice];
        const legado = mesclarLegado(
          item.flags?.["shinobi-no-sho"]?.legadoMigracao,
          legadoPendenteDe(documento)
            ?? legadoUnicoItem(item.type, item.system ?? {}));
        if (!legado) return item;
        mudouItem = true;
        return { ...item, flags: { ...(item.flags ?? {}),
          "shinobi-no-sho": { ...(item.flags?.["shinobi-no-sho"] ?? {}),
            legadoMigracao: legado } } };
        } catch { return item; }
      });
      if (mudouItem) actor.updateSource({ items: itens });
    }
    });
    // Onda 68 — snsId reconciliado na criação: derivável do catálogo
    // carimba/corrige o explícito divergente.
    tentarHook("preCreateActor snsId", () => {
      const snsAtor = snsIdDeAtor({ type: tipo, system: sys });
      if (snsAtor && sys.snsId !== snsAtor)
        actor.updateSource({ system: { snsId: snsAtor } });
    });
    // Onda 77: vazio só sem dado além do padrão — importado
    // 10/10 com ficha cheia não nasce cheio nem perde o legado.
    tentarHook("preCreateActor recursos", () => {
    const vazio = !itensData.length && !lerSeguro(data, "_id")
      && sistemaAtorVazio(sys);
    // Onda 68 — nasce cheio p/ TODO tipo (shinobi/NPC/invocação/
    // marionete) e criação/importação com value acima do máximo
    // derivado prende em value<=max (não cunha recurso).
    const maximos = maximosRecursosCriacao(tipo, sys,
      itensData.filter((i) => i && typeof i === "object"));
    const fonte = { system: {} };
    if (vazio) fonte.system.claHijutsu = { legado: false };
    const recursos = {};
    for (const [campo, max] of [["vitalidade", maximos.vitalidade],
      ["chakra", maximos.chakra]]) {
      const atual = sys.recursos?.[campo]?.value;
      if (vazio) recursos[campo] = { value: max, max };
      else if (Number.isFinite(atual) && atual > max)
        recursos[campo] = { value: Math.min(atual, max), max };
    }
    const absorcaoAtual = sys.recursos?.absorcao?.value;
    const absorcaoMax = sys.recursos?.absorcao?.max;
    if (!vazio && maximos.absorcaoArmadura != null) {
      // Onda 77: teto é o da armadura vestida, não o max forjado.
      const teto = maximos.absorcaoArmadura;
      if ((Number.isFinite(absorcaoAtual) && absorcaoAtual > teto)
        || (Number.isFinite(absorcaoMax) && absorcaoMax > teto))
        recursos.absorcao = {
          value: Math.min(Number.isFinite(absorcaoAtual) ? absorcaoAtual : teto, teto),
          max: teto };
    } else if (!vazio && Number.isFinite(absorcaoAtual) && Number.isFinite(absorcaoMax)
      && absorcaoAtual > absorcaoMax)
      recursos.absorcao = { value: Math.min(absorcaoAtual, absorcaoMax) };
    if (Object.keys(recursos).length) fonte.system.recursos = recursos;
    if (tipo === "marionete") {
      const atual = sys.marionete?.absorcaoAtual;
      if (vazio) fonte.system.marionete = { absorcaoAtual: maximos.absorcaoMarionete };
      else if (Number.isFinite(atual) && atual > maximos.absorcaoMarionete)
        fonte.system.marionete = { absorcaoAtual: Math.min(atual, maximos.absorcaoMarionete) };
    }
    if (Object.keys(fonte.system).length) actor.updateSource(fonte);
    });
  });

  // v2.41.0 (bloco 1) — Item criado sem imagem (ou com o genérico de
  // item do núcleo) recebe o ícone de reserva do subtipo resolvido —
  // o ícone quebrado/vazio da ficha antiga não volta. Item do
  // compêndio já traz o ícone ilustrado e não é tocado.
  Hooks.on("preCreateItem", (item, data) => {
    if (!data || typeof data !== "object") return; // Onda 148
    // Onda 213: getter de data/updateSource que lança bloqueava a
    // criação e perdia identidade/legado/ícone seguintes.
    const tipoItem = lerSeguro(data, "type");
    const nomeItem = lerSeguro(data, "name");
    const sistemaItemBruto = lerSeguro(data, "system");
    const sistemaItem = (sistemaItemBruto && typeof sistemaItemBruto === "object"
      && !Array.isArray(sistemaItemBruto)) ? sistemaItemBruto : {};
    // v2.64.1 — mesma aptidão duas vezes no mesmo ator: bloqueia
    // (Diligente duplicava e o bônus contava em dobro). Repetíveis
    // p/ outra escolha (Especialista, Perito etc.) continuam livres.
    // Onda 198: parent que lança / parent.items forjado não bloqueia.
    const paiItem = lerSeguro(item, "parent");
    // Onda 228: getter aninhado de system na duplicata/identidade
    // bloqueava a criação e perdia legado/ícone seguintes.
    let duplicata = false;
    tentarHook("preCreateItem duplicata", () => {
    if (tipoItem === "talento" && lerSeguro(paiItem, "items")) {
      const idNovo = idAptidaoItem({ type: tipoItem, name: nomeItem, system: sistemaItem })
        || idAptidaoParaMigracao({ type: tipoItem, name: nomeItem, system: sistemaItem });
      if (idNovo && !APTIDOES_REPETIVEIS.includes(idNovo)
        && listaSeguraDe(() => paiItem.items).some((i) => {
          try { return i.type === "talento" && idAptidaoItem(i) === idNovo; }
          catch { return false; } })) {
        // Onda 113: nome do item é entrada do usuário e a
        // notificação do Foundry é sink HTML.
        // Onda 213: aviso que lança não vira erro de criação —
        // a duplicata continua bloqueada.
        tentarHook("preCreateItem aviso duplicata", () =>
          ui.notifications?.warn(`${escaparHtml(nomeItem)}: o personagem já possui esta aptidão — duplicata bloqueada (evoluir é na ficha da aptidão).`));
        duplicata = true;
      }
    }
    });
    if (duplicata) return false;
    // v2.46.0 — talento criado à mão sem identidade ganha o aptidaoId
    // pelo nome na criação (uma vez); depois, renomear não desliga.
    const fonteItem = {};
    tentarHook("preCreateItem fonte identidade", () => {
    if (tipoItem === "talento") {
      const id = idAptidaoParaMigracao({ type: tipoItem, name: nomeItem, system: sistemaItem });
      if (id) fonteItem.aptidaoId = id;
      const escolha = escolhaParaMigracao({ type: tipoItem, name: nomeItem, system: sistemaItem });
      if (escolha) fonteItem.escolha = escolha;
    }
    // v2.51.0 — identidade dos poderes na criação (uma vez, pelo
    // nome/catálogo); depois renomear não desliga.
    if (tipoItem === "jutsu") {
      const sysNovo = { ...sistemaItem };
      if (!String(sysNovo.basicoId ?? "").trim() && !String(sysNovo.poderId ?? "").trim()
        && !String(sysNovo.efeitoId ?? "").trim()) {
        const id = basicoIdPorNome(nomeItem);
        if (id) sysNovo.basicoId = id;
      }
      const natureza = naturezaItemPoder({ type: tipoItem, name: nomeItem, system: sysNovo });
      if (natureza) sysNovo.naturezaId = natureza;
      if (String(sysNovo.poderId ?? "").trim() && !String(sysNovo.efeitoId ?? "").trim() && !sysNovo.nivelComprado) {
        sysNovo.nivelComprado = nivelCompradoValido({ system: sysNovo });
      }
      Object.assign(fonteItem, sysNovo);
    }
    if (tipoItem === "hijutsu" && !String(sistemaItem.hijutsuId ?? "").trim()) {
      const id = hijutsuIdPorNome(nomeItem);
      if (id) fonteItem.hijutsuId = id;
    }
    });
    // Onda 68 — snsId reconciliado na criação/importação (derivável
    // do catálogo carimba/corrige explícito divergente) e legado
    // único preservado em flags já no preCreate (antes só no ready,
    // item criado/importado depois perdia o campo fora do schema).
    tentarHook("preCreateItem identidade", () => {
      const sysFinal = { ...sistemaItem, ...fonteItem };
      const snsItem = snsIdDeItem({ type: tipoItem, system: sysFinal });
      if (snsItem && sysFinal.snsId !== snsItem) fonteItem.snsId = snsItem;
      if (Object.keys(fonteItem).length) item.updateSource({ system: fonteItem });
    });
    tentarHook("preCreateItem legado", () => {
    const legadoItem = legadoPendenteDe(item)
      ?? legadoUnicoItem(tipoItem, sistemaItem);
    if (legadoItem) {
      const brutoAtual = lerSeguro(data, "flags")?.["shinobi-no-sho"]?.legadoMigracao ?? {};
      const atual = (brutoAtual && typeof brutoAtual === "object"
        && !Array.isArray(brutoAtual)) ? brutoAtual : {};
      const novas = Object.fromEntries(Object.entries(legadoItem)
        .filter(([k]) => !Object.hasOwn(atual, k)));
      if (Object.keys(novas).length)
        item.updateSource({ flags: { "shinobi-no-sho":
          { legadoMigracao: { ...atual, ...novas } } } });
    }
    });
    tentarHook("preCreateItem ícone", () => {
      const imgItem = lerSeguro(data, "img");
      if (!imgItem || imgItem === "icons/svg/item-bag.svg")
        item.updateSource({ img: iconeReservaSubtipo(resolverSubtipoItem(
          { type: tipoItem, name: nomeItem, system: sistemaItem })) });
    });
  });

  // Condições do sistema (LB p. 275–278) — v14: statusEffects é
  // Proxy indexado por id; registra por id (nunca substitui a
  // lista). v2.75.1 (pedido Ricardo): paleta do Token HUD só com
  // condições do sistema — remove as do núcleo (delete por id)
  // antes de registrar as sns-*. v2.60.0: ícone distinto por
  // condição (simples provisório, TODO arte) + showIcon ALWAYS,
  // p/ alternar pelo Token HUD já nascer visível no token.
  // Onda 134: paleta que lança não mata o preCreateActiveEffect abaixo.
  tentarHook("condições init", () => {
  removerCondicoesForaDoSistema(CONFIG.statusEffects, CONFIG.specialStatusEffects);
  for (const condicao of CONDICOES) {
    CONFIG.statusEffects[`sns-${condicao.id}`] = {
      id: `sns-${condicao.id}`,
      ...dadosCondicao(condicao.id)
    };
  }
  });
  // AE de condição criado por qualquer caminho (Token HUD, macro)
  // nasce com ícone/showIcon certos.
  Hooks.on("preCreateActiveEffect", (efeito, data) => {
    // Onda 148: statuses forjado não-iterável lançava no spread.
    const brutoStatuses = lerSeguro(data, "statuses"); // Onda 198: getter que lança
    const statuses = Array.isArray(brutoStatuses) ? brutoStatuses
      : (brutoStatuses instanceof Set ? [...brutoStatuses] : []);
    const status = statuses.find((s) => String(s).startsWith("sns-"));
    const condicao = status ? condicaoPorId(String(status).slice(4)) : null;
    if (!condicao) return;
    const dados = dadosCondicao(condicao.id);
    // Onda 213: name/updateSource que lança não bloqueia a criação.
    const nomeEfeito = lerSeguro(data, "name");
    tentarHook("preCreateActiveEffect", () => efeito.updateSource({
      name: nomeEfeito && nomeEfeito !== status ? nomeEfeito : dados.name,
      img: dados.img,
      showIcon: dados.showIcon
    }));
  });
});

Hooks.once("setup", () => {
  // API pública do sistema (para macros e outros módulos).
  // v3.2.0 — API pública mínima documentada (game.shinobi, padrão
  // game.dnd5e/game.swade do estudo); game.system.shinobi segue
  // como compatibilidade. Registro canônico + validadores puros.
  // Onda 64 — API mínima congelada, sem namespaces crus
  // (config/automacao/sensores inteiros), sem classes de ficha e
  // sem executores internos (migração/claim): só aliases curados
  // abaixo. CombatHud fica: macro da hotbar chama por ele.
  const api = { CombatHud, abrirFichaEfeitoClaHijutsu,
    compendioDisponivel: compendioDisponivel,
    acoes: ACOES_CANONICAS, acaoPorId: acaoCanonicaPorId,
    acaoPorHandler: acaoCanonicaPorHandler, validarRegistroAcoes,
    snsIdDeItem, validarItensCompendio, migracoes: MIGRACOES,
    versaoSchema: VERSAO_SCHEMA,
    // v3.3.0 frente C — validadores/puros existentes expostos
    // (sem depender de automacao.mjs, que pode nao existir).
    escaparHtml, desfazerDanoPorDelta,
    validarTiposHijutsu, relatorioLegadoHijutsu,
    // Onda 59 — descartes de enum da sessão (cópia; relatório do mestre).
    descartesMigracao: () => [...DESCARTES_MIGRACAO],
    // Onda 77: leitura do legado preservado, só p/ o mestre
    // (cópia — macro não muta a flag pela referência).
    legadoMigracao: (documento) => {
      // Onda 213: user/getFlag que lança vira null, como a circular.
      try {
        if (!game.user?.isGM) return null;
        const legado = documento?.getFlag?.("shinobi-no-sho", "legadoMigracao")
          ?? documento?.flags?.["shinobi-no-sho"]?.legadoMigracao ?? null;
        // Onda 136 — flag forjada circular não lança na leitura.
        return legado ? structuredClone(legado) : null;
      } catch { return null; }
    },
    excecoesHijutsu: EXCECOES_HIJUTSU,
    // v3.12.0 — ações disponíveis (pura) + execução delegada aos
    // fluxos existentes; hooks shinobi.pre/posUsarAcao notificam.
    acoesDisponiveis: AUTOMACAO_SNS.acoesDisponiveis,
    // Onda 213: getter de método que lança não vaza p/ a macro.
    executarAcao: (ator, id, opts) => {
      try {
        return typeof ator?.executarAcao === "function"
          ? ator.executarAcao(id, opts) : { ok: false, motivo: "Ator inválido." };
      } catch { return { ok: false, motivo: "Ator inválido." }; }
    },
    // v3.13.0 — conferência de criação do ator p/ macros/módulos
    // (mesmos métodos que a ficha usa; só leitura).
    validarCriacao: (ator) => {
      try { return ator?.validarCriacao?.() ?? null; } catch { return null; } },
    resumoCriacao: (ator) => {
      try { return ator?.resumoCriacao?.() ?? null; } catch { return null; } },
    breakdownPassivas: AUTOMACAO_SNS.breakdownPassivas,
    // v3.19.0 — Onda 10: clones/Kyoudo/técnicas/área/DOM p/ macros.
    breakdownRestritos: AUTOMACAO_SNS.breakdownRestritos,
    planoClone: AUTOMACAO_SNS.planoClone,
    // Onda 83 — 183 plano* só-teste/macro fora do grafo: dynamic.
    carregarPlanos: AUTOMACAO_SNS.carregarPlanos,
    estadoKyoudo: AUTOMACAO_SNS.estadoKyoudo,
    planoTecnicaAptidao: AUTOMACAO_SNS.planoTecnicaAptidao,
    descritorAreaEfeito: AUTOMACAO_SNS.descritorAreaEfeito,
    // v3.20.0 — Onda 11: fonte única de sentidos p/ macros.
    sentidosDoAtor: SENSORES_SNS.sentidosDoAtor,
    sentidos: (ator) => {
      try { return ator?.sentidos?.() ?? null; } catch { return null; } },
    avaliarOrcamentoDom: AUTOMACAO_SNS.avaliarOrcamentoDom,
    // Onda 228: raiz forjada (querySelectorAll/length que lança)
    // vazava p/ a macro em vez de medir 0.
    medirDom: (raiz = document) => {
      try { return AUTOMACAO_SNS.avaliarOrcamentoDom({
        total: raiz?.querySelectorAll?.("*")?.length ?? 0 }); }
      catch { return AUTOMACAO_SNS.avaliarOrcamentoDom({ total: 0 }); } },
    validarModificadores: AUTOMACAO_SNS.validarModificadores,
    matrizCobertura: AUTOMACAO_SNS.matrizCobertura,
    classificarHudAutomacao: AUTOMACAO_SNS.classificarHud,
    // Lote C: executor de armazenamento p/ a aba de compartimentos
    // (interface documentada no topo de lote-c-armazenamento.mjs).
    armazenamento: Object.freeze({ ...ARMAZENAMENTO_SNS }) };
  Object.freeze(api);
  // Onda 228: game.shinobi que lança derrubava o setup e a compat
  // abaixo (resíduo simétrico do game.system da onda 213).
  tentarHook("setup game.shinobi", () => { game.shinobi = api; });
  // Onda 213: game.system que lança não derruba o setup (API já posta).
  tentarHook("setup game.system", () => { game.system.shinobi = api; });
});

Hooks.once("ready", () => {
  // Onda 134: handler do chat instalado já no início do ready
  // (declaração hoisted no fim deste hook) e fila pré-ready
  // repassada isolando erro por mensagem — passo posterior do
  // ready que lance não deixa o chat sem cartão/botões.
  renderChatHandler = tratarRenderChat;
  for (const [msg, html] of filaRenderChat.splice(0))
    tentarHook("renderChat pré-ready", () => renderChatHandler(msg, html));
  // v2.75.1 — módulo que registrou condição própria no init
  // (depois do sistema) também sai: paleta só sns-*.
  // Onda 134: passo cosmético que lança não mata os hooks do ready.
  tentarHook("condições ready", () =>
    removerCondicoesForaDoSistema(CONFIG.statusEffects, CONFIG.specialStatusEffects));
  // v2.57.0 — arrastar ação do HUD/item possuído p/ hotbar gera macro.
  // Onda 198: registro que lança não derruba migração nem os hooks abaixo.
  tentarHook("hotbarDrop HUD", () => CombatHud.registrarHotbarDrop());
  // v2.27.0 — O compêndio vive no módulo próprio "Shinobi no Sho —
  // Compêndio" (obrigatório desde a v2.27.0): sem ele, os 28 compêndios
  // não existem no mundo e o arrastar do compêndio não funciona. Aviso
  // só ao mestre (só ele instala o módulo), uma vez por abertura do
  // mundo; a ficha também mostra o aviso (banner) para todo mundo.
  tentarHook("aviso compêndio", () => {
  if (game.user?.isGM && !compendioDisponivel()) {
    ui.notifications.warn(`Shinobi no Sho | ${game.i18n.localize("SHINOBI.CompendioAusente")}`, { permanent: true });
  }
  });
  // v3.77.326 — pack novo sem pasta em mundo existente entra na
  // árvore LIVROS (guarda de GM e de erro dentro da função).
  tentarHook("pastas compêndio", () => registrarPastasCompendio());

  // Onda 59 — legado único (hijutsu custom `efeitos`, talento livre
  // `gratuita`/`todo`) preservado em flags.legadoMigracao antes de
  // qualquer salvamento podar o campo; linhas vão ao relatório do
  // mestre (com os DESCARTES_MIGRACAO de enum), haja ou não
  // migração de schema pendente.
  const linhasLegadoMigracao = (async () => {
    const linhas = [];
    // Onda 228: game.actors/scenes que lança na avaliação do
    // argumento perdia a coleta inteira (sintético nunca alcançado).
    const atores = coletarAtoresMigracao({
      atores: listaSeguraDe(() => game.actors),
      cenas: listaSeguraDe(() => game.scenes) });
    // Onda 213: items que lança num ator / game.items forjado
    // derrubava a coleta e o relatório inteiro se perdia.
    const itens = [...atores.flatMap((a) => listaSeguraDe(() => a.items)),
      ...listaSeguraDe(() => game.items)];
    // Onda 68 — ator também preserva legado (identidade/biografia).
    for (const item of [...atores, ...itens]) {
      // Onda 228: isOwner/método que lança ficava fora do try e o
      // relatório inteiro se perdia no catch externo.
      try {
        if (!item?.isOwner || typeof item.preservarLegadoMigracao !== "function") continue;
        const chaves = await item.preservarLegadoMigracao();
        // Onda 213: retorno não-array / name que lança não perde as linhas.
        if (Array.isArray(chaves) && chaves.length)
          linhas.push(`${lerSeguro(item, "name") ?? lerSeguro(item, "id")}: legado preservado em flags (${chaves.join(", ")})`);
      } catch (erro) { console.warn("Shinobi no Sho | preservar legado falhou para", lerSeguro(item, "name"), erro); }
    }
    return linhas;
  // Onda 106: coleta que lança não vira unhandled rejection nem
  // impede o relatório/aviso de migração de sair.
  })().catch((erro) => {
    console.warn("Shinobi no Sho | coleta de legado falhou", erro);
    return [];
  });
  // Onda 77 (P0): criado/importado DEPOIS do ready também preserva
  // o legado capturado no construtor (antes só quem já existia no
  // ready; o preCreate grava na criação e isto é a rede de
  // segurança p/ embutido/caminho sem preCreate). Dono só; pack
  // nunca (preservarLegadoMigracao já barra).
  // Onda 213: retorno não-promise lançava no .catch e name que
  // lança no catch virava unhandled rejection.
  const preservarCriado = (documento) =>
    tentarHook("preservar legado criado", async () => {
      if (!documento?.isOwner
        || typeof documento.preservarLegadoMigracao !== "function") return;
      try { await documento.preservarLegadoMigracao(); }
      catch (erro) {
        console.warn("Shinobi no Sho | preservar legado falhou para",
          lerSeguro(documento, "name"), erro);
      }
    });
  Hooks.on("createActor", (actor) => { preservarCriado(actor);
    // Decisão 15: ator novo registra a categoria e alinha o
    // protótipo (sem ajuste manual p/ preservar ainda).
    tentarHook("createActor tamanho token", () =>
      actor?.semearTamanhoToken?.({ alinharPrototipo: true })); });
  // Decisão 15: mundo antigo sem registro semeia a categoria
  // atual sem tocar token (manual existente fica); daí em
  // diante o automático só escreve quando a categoria muda.
  // Mestre semeia todos; jogador, os que controla.
  tentarHook("ready semear tamanho token", () => {
    for (const ator of listaSeguraDe(() => game.actors))
      ator?.semearTamanhoToken?.(); });
  Hooks.on("createItem", (item) => preservarCriado(item));
  // Onda 68 — relatório sussurrado uma vez por conteúdo: hash das
  // linhas persistido em setting de mundo; reabrir o mundo com os
  // mesmos descartes não repete o sussurro (mudou, relata de novo).
  const sussurrarRelatorioMigracao = async (titulo, linhas, { sempre = false } = {}) => {
    if (!linhas.length) return;
    let hash = 5381;
    const texto = linhas.join("\n");
    for (let i = 0; i < texto.length; i++)
      hash = ((hash << 5) + hash + texto.charCodeAt(i)) >>> 0;
    const marca = `${linhas.length}:${hash.toString(16)}`;
    // Onda 134: hash ilegível (setting não registrada) não impede
    // o relatório — sussurra e a gravação do hash já tem catch.
    let hashAtual = null;
    try { hashAtual = game.settings.get("shinobi-no-sho", "relatorioMigracaoHash"); } catch { /* sussurra mesmo assim */ }
    if (!sempre && hashAtual === marca)
      return;
    // Onda 148: lookup que lança não vira unhandled rejection no
    // void async do ready nem pula o aviso de migração seguinte.
    let destinatarios = [];
    try {
      destinatarios = ChatMessage.getWhisperRecipients("GM").map((u) => u.id);
    } catch (erro) {
      console.warn("Shinobi no Sho | relatório de migração sem destinatário", erro);
      return;
    }
    if (!destinatarios.length) return;
    // Onda 77: hash só depois do sussurro criado — falhar o chat
    // e carimbar fazia o relatório sumir sem o mestre ver.
    try {
      await ChatMessage.create({
        speaker: { alias: "Shinobi no Sho" },
        whisper: destinatarios,
        content: `<p><strong>${escaparHtml(titulo)}</strong></p><ul>${linhas.map((l) => `<li>${escaparHtml(l)}</li>`).join("")}</ul>`
      });
    } catch (erro) {
      console.warn("Shinobi no Sho | relatório de migração não sussurrado", erro);
      return;
    }
    // Onda 148: set que lança síncrono (setting não registrada)
    // também não vaza — .catch só cobre rejeição.
    try { await game.settings.set("shinobi-no-sho", "relatorioMigracaoHash", marca); }
    catch { /* hash é só anti-repetição */ }
  };
  // Migração em massa com PORTÃO REAL (v3.3.0 frente C; antes
  // carimbava antes de migrar e rodava as históricas toda abertura
  // fora do portão): só quando há pendente, aguarda cada ator,
  // carimba só após sucesso total; erro avisa o mestre, NÃO
  // carimba e a próxima abertura tenta de novo (idempotente).
  // Inclui ator sintético de token não vinculado (ActorDelta —
  // grava no delta, sem tocar o ator base); vinculado não duplica.
  // Onda 134: setting que falhou ao registrar (isolado no init)
  // lançava aqui e matava TODOS os hooks registrados depois da
  // migração neste ready. Ilegível = sem migração nesta abertura.
  let versaoBruta = null, versaoIlegivel = false;
  try { versaoBruta = game.settings.get("shinobi-no-sho", "versaoSchema"); }
  catch { versaoIlegivel = true; /* sem migração nesta abertura */ }
  // Onda 148: valor forjado/legado (string lixo, bool, objeto,
  // NaN/Infinity, negativo) virava 0/1 em migracoesPendentes e a
  // migração rodava carimbando por cima; null/ilegível ainda
  // calava o relatório de descartes/legado (else abaixo). Só
  // número finito >= 0 ou string de dígitos migra; o resto é
  // preservado como está, com aviso, e o relatório sai.
  let versaoAtual = (typeof versaoBruta === "number"
      && Number.isFinite(versaoBruta) && versaoBruta >= 0)
    ? versaoBruta
    : (typeof versaoBruta === "string" && /^\d+$/.test(versaoBruta.trim())
      ? Number(versaoBruta) : null);
  // Onda 184: fracionário (1.5) pulava a migração 1 e carimbava a
  // atual; string de dígitos gigante vira Infinity. Schema é
  // inteiro — o resto é forjado, preservado com aviso abaixo.
  if (!Number.isInteger(versaoAtual)) versaoAtual = null;
  // Onda 198: isGM/aviso que lança não mata os hooks registrados
  // depois da migração neste ready.
  const ehGM = (() => { try { return !!game.user?.isGM; } catch { return false; } })();
  if (ehGM) {
    if (versaoAtual === null && !versaoIlegivel
      && versaoBruta !== null && versaoBruta !== undefined)
      tentarHook("aviso migração", () => ui.notifications?.warn(`Shinobi no Sho | Setting versaoSchema inválido (${typeof versaoBruta}): migração não roda e o valor foi preservado — corrija o valor p/ migrar.`, { permanent: true }));
    if (versaoAtual !== null && versaoAtual > VERSAO_SCHEMA)
      tentarHook("aviso migração", () => ui.notifications?.warn(`Shinobi no Sho | Mundo em schema ${versaoAtual}, sistema conhece até ${VERSAO_SCHEMA} (downgrade?): dados novos podem não ser lidos.`, { permanent: true }));
    if (versaoAtual !== null && migracoesPendentes(versaoAtual).length) {
      // v3.18.0 — aviso prévio ao mestre ANTES de migrar (o que vai
      // rodar, em quantos atores) e relatório por ator ao final,
      // sussurrado só ao mestre. Sem reorganização de packs nesta
      // onda: nenhum _id/pack muda, uuidRedirects desnecessário.
      const pendentes = migracoesPendentes(versaoAtual);
      tentarHook("aviso migração", () => ui.notifications?.info(`Shinobi no Sho | Migração pendente (${pendentes.map((m) => `${m.versao}:${m.nome}`).join(", ")}): será aplicada agora nos atores do mundo e tokens não vinculados, antes de carimbar a versão de schema. Um relatório por ator será sussurrado ao mestre ao final.`, { permanent: true }));
      void (async () => {
        const relatorioMigracao = [];
        let migracaoJaAplicada = false;
        const resultado = await executarMigracoes({
          versaoAtual,
          aplicar: async (migracao) => {
            // Onda 45/68 — executor pela LISTA do registro
            // (planoMigracoes): métodos declarados por versão,
            // deduplicados, conjunto roda uma vez e carimba todas
            // no fim; versão sem executor declarado lança e nada
            // é carimbado.
            const plano = planoMigracoes(pendentes);
            if (migracaoJaAplicada) return;
            migracaoJaAplicada = true;
            await linhasLegadoMigracao; // flags antes dos updates da migração
            console.info(`Shinobi no Sho | Migração ${migracao.versao}:${migracao.nome}…`);
            const atores = coletarAtoresMigracao({
              atores: listaSeguraDe(() => game.actors),
              cenas: listaSeguraDe(() => game.scenes) });
            const falhas = [];
            for (const ator of atores) {
              // Sequencial por ator: ordem estável e erro atribuível.
              for (const metodo of plano.metodos) {
                // Onda 213: getter de método que lança ficava fora
                // do try e bloqueava a migração dos demais atores.
                try {
                  if (typeof ator[metodo] === "function") await ator[metodo]();
                } catch (erro) {
                  falhas.push(`${lerSeguro(ator, "name") ?? lerSeguro(ator, "id")}:${metodo}`);
                  console.warn(`Shinobi no Sho | ${metodo} falhou para`, lerSeguro(ator, "name"), erro);
                }
              }
              if (plano.carimbaSnsId) { // roda uma vez (Onda 45): vale p/ o conjunto pendente inteiro
                // v3.18.0/Onda 68 — carimba/reconcilia system.snsId
                // derivável (ator + itens embutidos); explícito
                // divergente do catálogo é corrigido, igual fica.
                const linhas = [];
                try {
                  const idAtor = snsIdDeAtor(ator);
                  if (idAtor && lerSeguro(ator, "system")?.snsId !== idAtor) { await ator.update({ "system.snsId": idAtor }); linhas.push(`ator ${idAtor}`); }
                  const updates = [];
                  // Onda 228: items forjado/não-iterável virava falha
                  // e o stamp travava p/ sempre (idem game.items 213).
                  for (const item of listaSeguraDe(() => ator.items)) {
                    const id = snsIdDeItem(item);
                    if (id && lerSeguro(item, "system")?.snsId !== id) updates.push({ _id: lerSeguro(item, "id"), "system.snsId": id });
                  }
                  if (updates.length && typeof ator.updateEmbeddedDocuments === "function") {
                    await ator.updateEmbeddedDocuments("Item", updates);
                    linhas.push(`${updates.length} item(ns) com snsId`);
                  }
                } catch (erro) { falhas.push(`${lerSeguro(ator, "name") ?? lerSeguro(ator, "id")}:snsId`); console.warn("Shinobi no Sho | snsId falhou para", lerSeguro(ator, "name"), erro); }
                relatorioMigracao.push(`${lerSeguro(ator, "name") ?? lerSeguro(ator, "id")}: ${linhas.length ? linhas.join("; ") : "nada a carimbar"}`);
              }
            }
            // Itens soltos do mundo também carimbam/reconciliam snsId.
            // Onda 213: game.items forjado não-iterável impedia o carimbo.
            if (plano.carimbaSnsId) for (const item of listaSeguraDe(() => game.items)) {
              try {
                const id = snsIdDeItem(item);
                if (id && lerSeguro(item, "system")?.snsId !== id) await item.update({ "system.snsId": id });
              } catch (erro) { falhas.push(`${lerSeguro(item, "name") ?? lerSeguro(item, "id")}:snsId`); }
            }
            if (falhas.length) throw new Error(`migração incompleta em ${falhas.join(", ")}`);
          },
          gravarVersao: (versao) => game.settings.set("shinobi-no-sho", "versaoSchema", versao)
        });
        relatorioMigracao.push(...await linhasLegadoMigracao, ...linhasDescartesMigracao());
        await sussurrarRelatorioMigracao(
          `Relatório de migração (schema ${VERSAO_SCHEMA})`, relatorioMigracao,
          { sempre: true });
        if (!resultado.ok) {
          tentarHook("aviso migração", () => ui.notifications?.warn(`Shinobi no Sho | Migração não concluída (${escaparHtml(resultado.erro?.message ?? resultado.erro)}) — a versão de schema não foi carimbada e será tentada de novo na próxima abertura do mundo.`, { permanent: true }));
        }
      })();
    } else {
      // Sem migração de schema: descarte/legado ainda chega ao mestre.
      void (async () => {
        const linhas = [...await linhasLegadoMigracao, ...linhasDescartesMigracao()];
        await sussurrarRelatorioMigracao(
          "Relatório de migração (descartes e legado)", linhas);
      })();
    }
  }
  // v2.60.0 — condição mudou (HUD, Token HUD, ficha, outro cliente):
  // HUD e ficha do mesmo ator sincronizam sem fechar/reabrir.
  const sincronizarCondicoes = (efeito, tipoHook = "", changes = null) => {
    let ator = null;
    try { ator = efeito?.parent ?? null; } catch { return; } // Onda 184
    if (!lerSeguro(ator, "id")) return; // Onda 198: id que lança não vaza
    // v2.64.0 — condição muda iniciativa derivada (Acelerado/Surdo):
    // re-prepara SEMPRE (ficha aberta sem HUD lia derivado velho) e
    // com prepareData — reset() só volta os dados à fonte, não
    // recalcula derivados.
    // Onda 106: passo que lança não bloqueia os outros.
    tentarHook("condição prepareData", () => ator.prepareData?.());
    // R28 — Shikakyu (LB p.165: +2 iniciativa com a tecnica ativa)
    // aplicado/encerrado fora do executor (ficha, Token HUD,
    // macro): tracker acompanha sem rerolar (LB p.253). Pelo
    // aplicar efeito o executor ja sincroniza e este pula.
    tentarHook("shikakyu iniciativa", () =>
      ator.sincronizarIniciativaShikakyuLB?.(efeito, tipoHook, changes));
    // R29 — acelerado/super pelo Token HUD (sem executor)
    // sincroniza o tracker pelo delta, sem rerolar (LB p.253);
    // pelo aplicarCondicao o executor ja sincroniza (profundidade).
    tentarHook("acelerado iniciativa", () =>
      ator.sincronizarIniciativaExternaLB?.("condicao", efeito));
    // R29 — queda aerea pelo Token HUD (LB p.271): impedido/
    // inconsciente/indefeso(paralisado) em quem esta alado cai.
    // So o cliente executor unico; idempotente sem alado.
    tentarHook("queda aerea", () => {
      if (tipoHook === "delete" || efeito?.disabled === true) return;
      if (!clienteExecutaTurno(ator)) return;
      const statuses = efeito?.statuses instanceof Set
        ? [...efeito.statuses]
        : Array.isArray(efeito?.statuses) ? efeito.statuses : [];
      const condicao = ["impedido", "inconsciente", "indefeso"]
        .find((id) => statuses.includes(`sns-${id}`));
      if (condicao && ator._condicaoAtiva?.("alado"))
        void ator.aplicarQuedaAereaLB?.(condicao).catch(() => null);
    });
    // R30 — mais grave substitui pelo Token HUD (LB p.276): AE
    // fora do aplicarCondicao entra na cadeia de gravidade. So
    // o cliente executor unico; idempotente.
    tentarHook("mais grave condicao", () => {
      if (tipoHook === "delete" || efeito?.disabled === true) return;
      if (!clienteExecutaTurno(ator)) return;
      void ator.sincronizarMaisGraveLB?.(efeito).catch(() => null);
    });
    // v3.20.0 — condição desliga sentido (cego/surdo/inconsciente/
    // Anular Sentido): ponte ator→token acompanha na hora.
    tentarHook("condição sentidos", () => ator.sincronizarSentidosToken?.());
    tentarHook("condição HUD", () => {
      if (CombatHud.instance?.sincronizarAtorAtualizado(ator))
        agendarHud(["recursos", "rolagens", "aptidoes"]);
    });
    tentarHook("condição ficha", () => {
      if (ator.sheet?.rendered) agendarFichaAtor(ator);
    });
    // P1-6: condição pelo Token HUD não passa por
    // aplicarCondicao — Inconsciente libera o vínculo
    // sustentado/concentrado (Congelamento carimba só pelo
    // executor: impedido genérico não é Congelamento).
    // Um cliente só grava (mestre ou dono); valor igual = no-op.
    tentarHook("condição token hud", () => {
      // Apagar o AE não é ficar inconsciente.
      if (tipoHook === "delete" || efeito?.disabled === true) return;
      if (!(game.user?.isGM || ator.isOwner)) return;
      const statuses = efeito?.statuses instanceof Set
        ? [...efeito.statuses]
        : Array.isArray(efeito?.statuses) ? efeito.statuses : [];
      const tem = (id) => statuses.includes(`sns-${id}`)
        || statuses.includes(id);
      if (tem("inconsciente")
        && ator._flagAptidao?.("concentracaoPoder")?.ativa) {
        void (async () => {
          await ator._liberarVinculoConcentracao?.(
            ator._flagAptidao("concentracaoPoder")).catch(() => 0);
          await ator._setFlagAptidao?.("concentracaoPoder", null)
            .catch(() => null);
        })();
      }
    });
  };
  // R29 — pre-hooks capturam a composicao de iniciativa ANTES da
  // mudanca (AE/item/ficha) p/ o delta externo nao inventar o
  // "antes"; sem combate e sem base, nao captura (semeia depois).
  const capturarBaseIniciativa = (ator) => tentarHook(
    "capturar base iniciativa", () =>
      ator?.capturarBaseIniciativaLB?.());
  const aeIniciativa = (e) => {
    const statuses = e?.statuses instanceof Set ? [...e.statuses]
      : Array.isArray(e?.statuses) ? e.statuses : [];
    return statuses.some((st) => ["sns-acelerado",
      "sns-superAcelerado", "sns-surdo"].includes(st))
      || e?.flags?.["shinobi-no-sho"]?.efeitoPoder?.efeitoId
        === "shikakyuNoJutsu";
  };
  Hooks.on("preCreateActiveEffect", (e) => {
    if (aeIniciativa(e)) capturarBaseIniciativa(e?.parent); });
  Hooks.on("preUpdateActiveEffect", (e) => {
    if (aeIniciativa(e)) capturarBaseIniciativa(e?.parent); });
  Hooks.on("preDeleteActiveEffect", (e) => {
    if (aeIniciativa(e)) capturarBaseIniciativa(e?.parent); });
  const itemIniciativa = (item) =>
    ["talento", "equipamento"].includes(item?.type);
  Hooks.on("preCreateItem", (item) => {
    if (itemIniciativa(item)) capturarBaseIniciativa(item?.parent); });
  Hooks.on("preUpdateItem", (item) => {
    if (itemIniciativa(item)) capturarBaseIniciativa(item?.parent); });
  Hooks.on("preDeleteItem", (item) => {
    if (itemIniciativa(item)) capturarBaseIniciativa(item?.parent); });
  Hooks.on("preUpdateActor", (actor, changes) => {
    if (changes?.system?.atributos || changes?.system?.pericias)
      capturarBaseIniciativa(actor);
  });
  Hooks.on("createActiveEffect", (e) => sincronizarCondicoes(e, "create"));
  Hooks.on("updateActiveEffect", (e, changes) => sincronizarCondicoes(e, "update", changes));
  Hooks.on("deleteActiveEffect", (e) => sincronizarCondicoes(e, "delete"));

  // HUD de combate: re-renderiza só a parte afetada quando o Actor muda.
  // v2.40.1 — A ficha aberta também re-renderiza header/tabs/aba
  // ativa quando o ator muda fora dela (HUD, macro, outro cliente):
  // derivados/chips/barras não ficam velhos até fechar/reabrir.
  // Quando a própria ficha salvou, ela já re-renderiza uma vez e
  // marca o ator (_snsAtualizandoPelaFicha) para não duplicar aqui.
  Hooks.on("updateActor", (actor, changes, options) => {
    if (!actor) return; // Onda 148: hook forjado sem ator
    // Decisão 15: tamanho EFETIVO -> token automático e não
    // absoluto (base da ficha + temporário de modos/flags:
    // Baika, Monstro de Água, Yamata; Forma Bijuu entra pelo
    // item, abaixo). Roda no cliente que iniciou e também
    // no do mestre (jogador pode não ter permissão no token
    // da cena; escrita é idempotente — categoria registrada
    // igual não escreve, ajuste manual fica).
    tentarHook("updateActor tamanho token", () => {
      if ((changes?.system?.tamanho !== undefined || changes?.flags)
        && (!options?.userId || options.userId === game.user?.id
          || game.user?.isGM))
        actor.sincronizarTamanhoToken?.(); });
    // v3.20.0 — modo/flag de sentido mudou: token acompanha
    // (comparação antes de gravar evita loop). Só quando flags
    // mudam: recurso gasto não recalcula sentidos.
    // Onda 198: condição dentro do passo — changes que lança não
    // bloqueia HUD/ficha abaixo.
    tentarHook("updateActor sentidos", () => {
      if (changes?.flags) actor.sincronizarSentidosToken?.(); });
    // Onda 125: Rastrear/Espírito mudam o alcance gravado no token.
    tentarHook("updateActor sentidos alcance", () => {
      if (changes?.system?.pericias || changes?.system?.atributos)
        actor.sincronizarSentidosToken?.(); });
    // R29 — Agilidade/Prontidao editados na ficha sincronizam o
    // tracker ja rolado pelo delta, sem rerolar (LB p.253).
    tentarHook("updateActor iniciativa", () => {
      if (changes?.system?.pericias || changes?.system?.atributos)
        actor.sincronizarIniciativaExternaLB?.("ficha"); });
    tentarHook("updateActor HUD", () => {
      if (CombatHud.instance?.sincronizarAtorAtualizado(actor)) {
        // Onda 73 — só as parts que mostram o que mudou (fluxo-uso);
        // changes desconhecido/vazio agenda tudo e a vista filtra.
        const partes = partesHudParaMudancaAtor(changes);
        if (partes.length) agendarHud(partes);
      }
    });
    tentarHook("updateActor ficha", () => {
      if (!actor._snsAtualizandoPelaFicha && actor.sheet?.rendered)
        agendarFichaAtor(actor);
    });
  });

  // v2.40.1 — Item embutido criado/alterado/removido muda derivados
  // e pontos da ficha (PP, grupos, condicionais): mesma atualização.
  const atualizarFichaDoItem = (item, changes = null) => {
    let ator = null;
    try { ator = item?.parent ?? null; } catch { ator = null; } // Onda 184
    // v2.63.2 — item muda derivados (Diligente +3 iniciativa):
    // re-prepara o ator antes de ficha/HUD lerem o número velho.
    tentarHook("item prepareData", () => ator?.prepareData?.());
    // R29 — Diligente (item) criado/editado/removido sincroniza
    // o tracker ja rolado pelo delta, sem rerolar (LB p.253).
    tentarHook("item iniciativa", () =>
      ator?.sincronizarIniciativaExternaLB?.("item"));
    // Onda 125: item de sentido/modo criado/alterado/apagado muda
    // tem/ligado/alcance — token acompanha (compara antes de gravar).
    tentarHook("item sentidos", () => ator?.sincronizarSentidosToken?.());
    tentarHook("item ficha", () => {
      if (ator?.sheet?.rendered) agendarFichaAtor(ator);
    });
    // v2.43.2 — Item criado/alterado/removido também atualiza o HUD
    // do mesmo ator (teste ao vivo 2026-12-13: Kunai equipada na
    // ficha não aparecia em Ataques — o botão continuava "Desarmado"
    // e só o chat mostrava "Golpear (Kunai)", porque updateItem não
    // re-renderizava o HUD e updateActor não incluía "ataques").
    tentarHook("item HUD", () => {
      if (ator && CombatHud.instance?.sincronizarAtorAtualizado(ator)) {
        const partes = partesHudParaMudancaItem(item?.type, changes);
        if (partes.length) agendarHud(partes);
      }
    });
  };
  // Criado/apagado sem changes = tudo; update estreita pelas chaves.
  // Decisão 15: item embutido muda tamanho temporário (Forma
  // Bijuu no item Jinchuuriki, nível do Yamata/Baika) ->
  // token acompanha sem abrir configuração em combate.
  const sincronizarTamanhoDoItem = (item, userId) => {
    const pai = item?.parent;
    if (!pai || typeof pai.sincronizarTamanhoToken !== "function") return;
    if (userId && userId !== game.user?.id && !game.user?.isGM) return;
    tentarHook("item tamanho token", () => pai.sincronizarTamanhoToken());
  };
  Hooks.on("createItem", (item, options, userId) => {
    atualizarFichaDoItem(item); sincronizarTamanhoDoItem(item, userId); });
  Hooks.on("updateItem", (item, changes, options, userId) => {
    atualizarFichaDoItem(item, changes);
    sincronizarTamanhoDoItem(item, userId); });
  Hooks.on("deleteItem", (item, options, userId) => {
    atualizarFichaDoItem(item); sincronizarTamanhoDoItem(item, userId); });
  // Decisão 7 — item que concede compartimento não é apagado da
  // ficha pelo jogador (aba/conteúdo órfãos); mestre pode. Vale
  // p/ qualquer caminho (ficha, sidebar, macro do jogador).
  Hooks.on("preDeleteItem", (item, options) => {
    // Lote A: sem contorno deleteAll — apagar o ator inteiro
    // também passa por aqui; mestre segue podendo (isGM).
    if (!item?.parent || podeApagarItemCompartimento(item,
      { mestre: game.user?.isGM === true })) return;
    ui.notifications?.warn(
      `${item.name}: concede compartimento e não pode ser apagado da ficha — peça ao mestre.`);
    return false;
  });
  // Lote A — edição que desliga a proteção (quantidade zero,
  // identidade do recipiente, vínculo forjado, equipar guardado)
  // barrada p/ jogador; executor interno e mestre passam.
  Hooks.on("preUpdateItem", (item, changes, options) => {
    if (!item?.parent) return;
    const motivo = ARMAZENAMENTO_SNS.mudancaProtegidaArmazenamento(
      item, changes, { mestre: game.user?.isGM === true,
        interno: options?.snsArmazenamento === true });
    if (!motivo) return;
    ui.notifications?.warn(`${item.name}: ${motivo}.`);
    return false;
  });

  // Nova rodada: as ações do turno voltam (LB p. 254–255 — ações são
  // recebidas no início de cada rodada). Kawarimi só volta numa cena
  // nova (1×/cena, LB p. 123–125). v2.18.0 — no início do turno do
  // ator do HUD, a penalidade da Investida termina, a concentração
  // do Modo Eremita se completa e o portão Hachimon perde 1 turno
  // (ver CombatHud.sincronizarTurno).
  // v2.59.0 — estado/turno sem HUD aberto: rodada e início de turno
  // processam no ator (execução única); HUD aberto só re-renderiza.
  // Onda 58 — serializado: updateCombat/deleteCombat entram numa
  // fila única e cada evento aguarda rodada → expiração → início de
  // turno → Shunjutsu → HUD, com snapshot de round/turn/combatente
  // do momento do hook (o documento vivo já pode ter avançado
  // quando a fila chegar nele). Antes tudo era `void` paralelo:
  // HUD relia a flag antes do turno gravar e dois turnos rápidos
  // se intercalavam cobrando efeito 2×.
  let filaCombate = Promise.resolve();
  const enfileirarCombate = (tarefa) => {
    filaCombate = filaCombate.then(tarefa).catch((erro) =>
      console.warn("Shinobi no Sho | fila de combate falhou", erro));
    return filaCombate;
  };
  const passoCombate = async (nome, fn) => {
    try { await fn(); } catch (erro) {
      console.warn(`Shinobi no Sho | combate: passo ${nome} falhou`, erro);
    }
  };
  const snapshotCombate = (combat) => combat ? {
    // Onda 198: escalar que lança vira undefined, evento não se perde.
    id: lerSeguro(combat, "id"), active: lerSeguro(combat, "active"),
    round: lerSeguro(combat, "round"), turn: lerSeguro(combat, "turn"),
    started: lerSeguro(combat, "started"),
    // Onda 89: turns copiado — a fila roda depois e a lista viva já
    // pode ter outro tamanho/ordem que o round/turn do snapshot.
    turns: listaSeguraDe(() => combat.turns),
    combatants: listaSeguraDe(() => combat.combatants),
    combatant: lerSeguro(combat, "combatant") ?? null
  } : null;
  Hooks.on("updateCombat", (combatVivo) => {
    // Onda 134: snapshot que lança (combatants forjado) não vaza do hook.
    tentarHook("updateCombat", () => {
    const combat = snapshotCombate(combatVivo);
    enfileirarCombate(async () => {
      if (!combat?.active) {
        // Onda 78 — desativar o combate (trocar de tracker) NÃO é
        // fim de cena: nada reseta; HUD só relê/renderiza. Reset é
        // deleteCombat ou botão "Nova cena" do mestre.
        await limparReinicioCombate(combat);
        await passoCombate("HUD sincronizar", () => CombatHud.instance?.resetarCena(combat));
      } else if (!((combat.round ?? 0) >= 1 || combat.started)) {
        // Onda 70: active na rodada 0 = tracker montado, combate
        // não iniciado — nenhum passo de turno/rodada roda ainda.
        await limparReinicioCombate(combat);
        // Onda 158: passo isolado como os demais (HUD que lança não
        // derruba a fila nem os passos seguintes).
        await passoCombate("HUD rodada", () =>
          CombatHud.instance?.sincronizarRodada(combat.round, combat.id, combat));
      } else {
        await sincronizarCombateAtual(combat);
      }
    });
    });
  });
  // Onda 116 — sincronização completa do combate iniciado, reusada
  // no updateCombat e na troca de cena (canvasReady): chaves de
  // turno/manutenção tornam a repetição idempotente.
  const sincronizarCombateAtual = async (combat) => {
    const vistos = new Set();
    for (const c of combat.combatants ?? []) {
      // Onda 89: sintéticos do mesmo ator base (mesmo id, uuid
      // próprio) também sincronizam rodada/expiração.
      // Onda 184: actor que lança/sem id não bloqueia os demais.
      const ator = atorDe(c);
      const chaveAtor = chaveAtorDedupe(ator);
      if (!ator || vistos.has(chaveAtor)) continue;
      vistos.add(chaveAtor);
      // R29: semeia a base da iniciativa neste cliente (se
      // ausente) p/ edicoes futuras terem "antes" conhecido.
      tentarHook("base iniciativa", () =>
        ator.registrarBaseIniciativaLB?.());
      await passoCombate("rodada", () => ator.sincronizarEstadoRodada?.(combat));
      // Onda 78 — durações pendentes ancoram na entrada/início.
      await passoCombate("ancorar condições", () => ator.ancorarCondicoesPendentes?.(combat));
      // v3.14.0 — expiração ancorada (Fintado/vítima) sem lembrete.
      await passoCombate("expiração", () => ator.expirarCondicoesAncoradas?.(combat));
    }
    // Onda 139: combatente apagado (ou combate apagado) entre o
    // snapshot do hook e a fila não ticka nem cobra manutenção —
    // o snapshot existe p/ turnos rápidos, não p/ quem saiu do
    // tracker. Reentrada com combatente novo sincroniza no
    // updateCombat dela. Sem coleção de combates, vale o snapshot.
    // Onda 198: get que lança vale o snapshot, como sem coleção —
    // antes a fila caía e turno/HUD não rodavam.
    // Onda 213: a leitura de game.combats também (getter que lança
    // ficava fora do try e perdia turno/HUD).
    let combatVivo = combat;
    try {
      const colecaoCombates = globalThis.game?.combats;
      combatVivo = typeof colecaoCombates?.get === "function"
        ? colecaoCombates.get(combat.id)
        : (globalThis.game?.combat?.id === combat.id
          ? globalThis.game.combat : combat);
    } catch { combatVivo = combat; }
    const idCombatenteAtual = lerSeguro(combat.combatant, "id");
    const combatenteVivo = !combat.combatant
      || (idCombatenteAtual != null && !!combatVivo
        && listaSeguraDe(() => combatVivo.combatants)
          .some((c) => lerSeguro(c, "id") === idCombatenteAtual));
    if (combatenteVivo) {
      await passoCombate("início de turno", async () => {
        await combat.combatant?.actor?.processarInicioTurnoCombate?.(combat, combat.combatant);
      });
      await passoCombate("Shunjutsu", async () => {
        await combat.combatant?.actor?.perguntarManutencaoShunjutsu?.(combat, combat.combatant);
      });
    }
    // Onda 158: único passo sem isolamento — lançar aqui pulava o
    // HUD turno e vazava p/ o catch da fila.
    await passoCombate("HUD rodada", () =>
      CombatHud.instance?.sincronizarRodada(combat.round, combat.id, combat));
    await passoCombate("HUD turno", () => CombatHud.instance?.sincronizarTurno(combat));
  };
  // Onda 116 — combate reiniciado (rodada 0, mesmo id): limpa as
  // chaves daquele combate p/ a rodada 1 nova tickar/cobrar.
  const limparReinicioCombate = async (combat) => {
    const vistos = new Set();
    const limparAtor = async (ator) => {
      const chaveAtor = chaveAtorDedupe(ator);
      if (!ator || vistos.has(chaveAtor)) return;
      vistos.add(chaveAtor);
      await passoCombate("limpar reinício", () => ator.limparChavesCombateReiniciado?.(combat));
    };
    for (const c of combat?.combatants ?? []) await limparAtor(atorDe(c));
    // Onda 158 (pendência 155) — combatente AUSENTE do tracker no
    // restart não era alcançado: reentrar na rodada 1 nova reusava
    // turnosProcessados velha + teto de rodada e não tickava (em
    // documents é indistinguível de mestre voltou o tracker, onda
    // 139). Varre mundo + sintéticos das cenas, só quem tem estado
    // DESSE combate na flag — outro combate/cena não é tocado e a
    // guarda de documents (round 0, não iniciado, combatId igual)
    // segue como segunda linha. Volta manual (started/rodada ≥1)
    // nem varre: não refila limite nenhum.
    if (!combat?.id || combat.started === true
      || !(combat.round === 0 || combat.round == null)) return;
    await passoCombate("limpar reinício ausentes", async () => {
      const atores = coletarAtoresMigracao({
        atores: listaSeguraDe(() => globalThis.game?.actors),
        cenas: listaSeguraDe(() => globalThis.game?.scenes) });
      for (const ator of atores) {
        // Flag lida dentro do passo: ator forjado que lança ao ler
        // flags não bloqueia a limpeza dos demais.
        await passoCombate("limpar reinício ausente", async () => {
          if (ator?.flags?.["shinobi-no-sho"]?.[FLAG_ESTADO_COMBATE]?.combatId
            === combat.id) await limparAtor(ator);
        });
      }
    });
  };
  // v3.20.0 — cena pronta: sentidos ligados refletem nos tokens
  // (só com o setting sensoresCanvas ligado; desligado não toca).
  // Alvo só detectado marcado com T: o núcleo decide se aceita —
  // o fluxo de ataque já lê game.user.targets (verificar ao vivo).
  Hooks.on("canvasReady", () => {
    tentarHook("canvasReady tokens", () => {
    const vistos = new Set();
    // Onda 106: sem cena não lança; dedupe por uuid (sintético do
    // mesmo ator base tem estado próprio, idem onda 89).
    for (const token of listaSeguraDe(() => globalThis.canvas?.scene?.tokens)) {
      const ator = atorDe(token);
      const chaveAtor = chaveAtorDedupe(ator);
      if (!ator || vistos.has(chaveAtor)) continue;
      vistos.add(chaveAtor);
      tentarHook("canvasReady sentidos", () => ator.sincronizarSentidosToken?.());
    }
    });
    // Onda 116 — troca de cena troca o combate ativo sem
    // updateCombat: sincroniza o combate da cena nova (rodada,
    // condições, turno/manutenção pendentes) na mesma fila.
    tentarHook("canvasReady combate", () => {
    // Onda 228: game.combat que lança impedia até enfileirar a
    // verificação de combate apagado abaixo.
    let combatBruto = null;
    try { combatBruto = globalThis.game?.combat ?? null; } catch { combatBruto = null; }
    const combat = snapshotCombate(combatBruto);
    if (combat?.active && ((combat.round ?? 0) >= 1 || combat.started))
      enfileirarCombate(() => sincronizarCombateAtual(combat));
    else if (combat) enfileirarCombate(() => limparReinicioCombate(combat));
    // Onda 139: combate do estado apagado com mestre+dono offline
    // não resetou a cena no deleteCombat; verifica os atores da
    // cena/combate na mesma fila (depois da sincronização acima,
    // que já atualiza o combatId de quem está no combate vivo).
    enfileirarCombate(async () => {
      const vistosCena = new Set();
      const verificarApagado = async (ator) => {
        const chaveAtor = chaveAtorDedupe(ator);
        if (!ator || vistosCena.has(chaveAtor)) return;
        vistosCena.add(chaveAtor);
        await passoCombate("cena combate apagado", () => {
          // Onda 213: game.combats que lança não perde a verificação.
          let combates = null;
          try { combates = globalThis.game?.combats ?? null; } catch { combates = null; }
          return ator.resetarEstadoCenaSeCombateApagado?.(combates);
        });
      };
      const atoresCena = [
        ...listaSeguraDe(() => globalThis.canvas?.scene?.tokens).map(atorDe),
        ...listaSeguraDe(() => globalThis.game?.combat?.combatants).map(atorDe)
      ];
      for (const ator of atoresCena) await verificarApagado(ator);
      // Onda 158 — mesma classe de ausente no canvasReady: ator fora
      // da cena/combate com estado de combate apagado nunca resetava
      // (1×/cena e modos temporários presos). Varre mundo +
      // sintéticos, só estado apontando p/ combate que não existe
      // mais; combate guardado em outra cena existe e não reseta.
      await passoCombate("cena combate apagado ausentes", async () => {
        let combates = null;
        try { combates = globalThis.game?.combats ?? null; } catch { combates = null; }
        if (typeof combates?.get !== "function") return;
        const atores = coletarAtoresMigracao({
          atores: listaSeguraDe(() => globalThis.game?.actors),
          cenas: listaSeguraDe(() => globalThis.game?.scenes) });
        for (const ator of atores) {
          await passoCombate("cena combate apagado ausente", async () => {
            const combatId = ator?.flags?.["shinobi-no-sho"]
              ?.[FLAG_ESTADO_COMBATE]?.combatId;
            // Onda 213: get que lança não perde a verificação
            // (quem decide se apagou é o ator, como na onda 198).
            let existe = false;
            try { existe = !!(typeof combatId === "string" && combatId
              && combates.get(combatId)); } catch { existe = false; }
            if (typeof combatId === "string" && combatId && !existe)
              await verificarApagado(ator);
          });
        }
      });
    });
    });
  });
  // Alvo T mudou: partes que leem o alvo (sem faixa de alvo, v2.68.0).
  Hooks.on("targetToken", () => {
    // Onda 86: instância fechada/não renderizada não reabre no alvo.
    // Onda 213: instance/rendered que lança ficava fora do passo.
    tentarHook("targetToken HUD", () => {
      // v3.77.299 — coalescido como os outros hooks: mirar +
      // updateActor no mesmo tick era 2 renders; mirar rápido em
      // vários tokens, 1 render por evento.
      if (CombatHud.instance?.rendered)
        agendarHud(["ataques", "manobras", "poderes"]);
    });
  });

  // v2.26.2 — o HUD abre ao selecionar o token (como o Token HUD do
  // D&D): selecionar abre para o ator, trocar a seleção troca o ator,
  // desselecionar fecha; fechar manualmente dispensa até a próxima
  // mudança de seleção (ver CombatHud.sincronizarSelecao).
  Hooks.on("controlToken", (token, controlled) => {
    tentarHook("controlToken HUD", () =>
      CombatHud.sincronizarSelecao(token, controlled));
  });

  // v3.8.5 — Sidebar recolheu/expandiu: fichário recentraliza
  // na área útil nova. rAF imediato media a sidebar ainda na
  // animação de largura (centro 792/1920 no teste v3.8.4);
  // espera a transição terminar p/ medir a largura final.
  let timerSidebar = null;
  Hooks.on("collapseSidebar", () => {
    clearTimeout(timerSidebar);
    timerSidebar = setTimeout(() =>
      tentarHook("collapseSidebar HUD", () => CombatHud.recentralizarHud()), 400);
  });

  // v2.43.2 — HUD órfão (teste ao vivo 2026-12-13): apagar o ator ou
  // o token dele fecha o HUD. deleteToken recebe o documento do
  // token (actorId/token id); deleteActor, o ator.
  Hooks.on("deleteActor", (actor) => {
    tentarHook("deleteActor HUD", () =>
      CombatHud.fecharSeDocumentoApagado({ actorId: actor?.id ?? null }));
    // Onda 112 — memória da sessão por ator (HUD/ficha) não retém
    // ator apagado nos Maps estáticos até recarregar a página.
    // Onda 134: uma memória que lança não retém a outra.
    tentarHook("deleteActor memória HUD", () =>
      CombatHud.esquecerMemoriaAtor(actor));
    tentarHook("deleteActor memória ficha", () =>
      ShinobiSheet.esquecerMemoriaAtor(actor));
  });
  // Onda 243 — token criado na cena (arrastar ator p/ o mapa,
  // colar, invocação) sincroniza os sentidos na hora: a ponte
  // ator→token só escreve nos tokens de cena existentes e o
  // prototypeToken não carrega os modos sns*, então sem este hook
  // o token novo nascia sem detectionModes até o próximo
  // canvasReady/flag/item/condição. Setting desligado não toca o
  // token (guarda em sincronizarSentidosToken); compara antes de
  // gravar, sem loop entre clientes.
  Hooks.on("createToken", (tokenDoc) => {
    tentarHook("createToken sentidos", () =>
      atorDe(tokenDoc)?.sincronizarSentidosToken?.());
  });
  // v3.77.329 — mestre apagando prompt de grupo em área cancela
  // as defesas pendentes (só o cliente do mestre que apagou age).
  Hooks.on("deleteChatMessage", (msg, _options, userId) => {
    tentarHook("deleteChatMessage grupo", () =>
      ShinobiActor.cancelarGrupoAreaApagado(msg, userId));
  });
  Hooks.on("deleteToken", (tokenDoc) => {
    // v3.77.326 — tokenId + actorId: apagar o token exibido fecha
    // pelo token (inclusive sintético actor.token) e apagar token
    // do ator exibido fecha pelo ator — HUD órfão nunca fica.
    tentarHook("deleteToken HUD", () => CombatHud.fecharSeDocumentoApagado({
      tokenId: tokenDoc?.id ?? null,
      actorId: tokenDoc?.actorId ?? null
    }));
  });

  // v2.68.0 — sem faixa turno/alvo/iniciativa no HUD (Combat
  // Tracker/mira do canvas mostram); hooks de combate só mantêm
  // estado/cena, sem re-render de faixa (onda 73: hooks vazios fora).
  Hooks.on("deleteCombat", (combatVivo) => {
    tentarHook("deleteCombat", () => {
    const combat = snapshotCombate(combatVivo);
    enfileirarCombate(async () => {
      // Onda 89: apagar um tracker guardado com OUTRO combate ativo
      // não é fim de cena — não reseta quem está jogando no ativo.
      // Onda 184 (residual 158): relido DENTRO da fila — lido no
      // hook, combate novo que nascia enquanto a fila esperava
      // (diálogo de manutenção) perdia modos/1×cena no reset do
      // apagado, e outro ativo que sumia roubava o reset devido.
      let combateAtual = null;
      try { combateAtual = globalThis.game?.combat ?? null; } catch { combateAtual = null; }
      const outroCombateAtivo = !!lerSeguro(combateAtual, "active")
        && lerSeguro(combateAtual, "id") !== combat?.id; // Onda 198
      if (outroCombateAtivo) {
        await passoCombate("HUD resetar cena", () => CombatHud.instance?.resetarCena(combat));
        return;
      }
      // Onda 78 — reset único por ator (tokens duplicados do mesmo
      // ator não resetam 2×); HUD só relê/renderiza depois.
      // Onda 89: dedupe por uuid (sintético tem estado próprio).
      const vistos = new Set();
      for (const c of combat?.combatants ?? []) {
        const ator = atorDe(c);
        const chaveAtor = chaveAtorDedupe(ator);
        if (!ator || vistos.has(chaveAtor)) continue;
        vistos.add(chaveAtor);
        await passoCombate("resetar cena", async () => {
          // Onda 184: estado já aponta p/ outro combate existente
          // (ator entrou nele enquanto a fila esperava) — resetar
          // apagaria modos/1×cena do combate novo, não do apagado.
          // Onda 228: flags que lança perdia o reset (vale como
          // sem outro combate, idem combats.get da onda 213).
          let estadoCombatId = null;
          try { estadoCombatId = ator.flags?.["shinobi-no-sho"]
            ?.[FLAG_ESTADO_COMBATE]?.combatId; } catch { estadoCombatId = null; }
          // Onda 213: game.combats/combats.get que lança perdia o
          // reset (resíduo da 198, que já cobria sincronizar/saída).
          let outroExiste = false;
          try {
            const combates = globalThis.game?.combats;
            outroExiste = !!(estadoCombatId && estadoCombatId !== combat?.id
              && typeof combates?.get === "function"
              && combates.get(estadoCombatId));
          } catch { outroExiste = false; }
          if (outroExiste) return;
          await ator.resetarEstadoCena?.();
        });
      }
      await passoCombate("HUD resetar cena", () => CombatHud.instance?.resetarCena(combat));
    });
    });
  });
  // Onda 78 — combatente removido: limpa flags da rodada dele
  // (estado de cena/chaves ficam p/ reentrada sem recobrar).
  Hooks.on("deleteCombatant", (combatente) => {
    tentarHook("deleteCombatant", () => {
    const combat = snapshotCombate(lerSeguro(combatente, "parent") ?? null);
    const ator = atorDe(combatente);
    if (!combat || !ator) return;
    // Onda 89: outro combatente do mesmo ator (token duplicado)
    // continua no combate — flags da rodada dele não limpam.
    // Onda 198: uuid/id/actor que lança não perde a limpeza;
    // undefined não é identidade (sem id não colide com sem ator)
    // e uuid numérico não quebra o includes.
    const chaveAtor = chaveAtorDedupe(ator);
    const idAtor = lerSeguro(ator, "id");
    const uuidAtor = lerSeguro(ator, "uuid");
    const idCombatente = lerSeguro(combatente, "id");
    const mesmoAtor = (c) => lerSeguro(c, "id") !== idCombatente
      && (chaveAtorDedupe(atorDe(c)) === chaveAtor
        || (!atorDe(c) && idAtor != null && lerSeguro(c, "actorId") === idAtor
          && !(typeof uuidAtor === "string" && uuidAtor.includes("Token"))));
    if ((combat.combatants ?? []).some(mesmoAtor)) return;
    enfileirarCombate(async () => {
      // Onda 158: reentrou (combatente novo) enquanto a limpeza
      // esperava na fila — limpar agora apagaria flag da rodada
      // nova (mira/trespassar reusados). Confere o combate vivo
      // dentro da fila; sem coleção/combate apagado, vale o
      // snapshot (limpar flag de combate morto é inofensivo).
      // Onda 198: get que lança vale o snapshot (limpeza segue).
      // Onda 228: a leitura de game.combats também (ficava fora).
      let combateVivo = null;
      try {
        const combates = globalThis.game?.combats;
        combateVivo = typeof combates?.get === "function"
          ? combates.get(combat.id) : null;
      } catch { combateVivo = null; }
      const voltou = !!combateVivo && listaSeguraDe(() => combateVivo.combatants)
        .some(mesmoAtor);
      if (voltou) return;
      await passoCombate("limpar saída combate", () => ator.limparSaidaCombate?.(combat));
    });
    });
  });
  // v2.44.1 — Combatente novo aproveita a iniciativa rolada fora de
  // combate (flag ultimaIniciativa), em vez de nascer "—".
  Hooks.on("createCombatant", (combatente) => {
    // Onda 134: iniciativa que lança/rejeita não vira unhandled
    // nem bloqueia a âncora abaixo.
    tentarHook("iniciativa combatente", () =>
      ShinobiActor.aplicarUltimaIniciativaAoCombatente(combatente));
    // R28 — Juntando-se a uma Luta (LB p.254): entrou depois do
    // inicio, age na rodada seguinte (marca no combatente + card
    // so Alvo; sem contar acoes, sem iniciativa no HUD).
    // R29 — marca a entrada tardia ANTES de ancorar duracoes
    // pendentes, na mesma fila: ancorar sem a marca queimava a
    // rodada de espera (LB pp.253-254). Onda 78: ancora na entrada.
    tentarHook("createCombatant entrada tardia", () => {
    const combat = snapshotCombate(lerSeguro(combatente, "parent") ?? null);
    const ator = atorDe(combatente); // Onda 198
    tentarHook("base iniciativa combatente", () =>
      ator?.registrarBaseIniciativaLB?.());
    enfileirarCombate(async () => {
      await passoCombate("entrada tardia", () =>
        ShinobiActor.marcarEntradaTardiaLB(combatente));
      if (combat && ator)
        await passoCombate("ancorar condições", () => ator.ancorarCondicoesPendentes?.(combat));
    });
    });
  });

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
  function tratarRenderChat(msg, html) {
    const el = html;
    if (!el || typeof el.querySelectorAll !== "function") return;
    // Onda 228: flags/speaker/conteúdo que lança derrubava o
    // cartão inteiro; cartão/grupo isolados não matam os botões.
    let flags = {};
    try { flags = msg?.flags?.["shinobi-no-sho"] ?? {}; } catch { flags = {}; }
    // v3.1.0 — Cartões de todas as ações (pedido Ricardo): toda
    // mensagem do sistema (speaker de ator ou flags shinobi-no-sho)
    // ganha o cartão no padrão do ataque — cabeçalho Ação rotulado
    // (ator não: o Foundry já mostra o speaker; Ricardo 2026-12-28)
    // + conteúdo original preservado (botões/rolagens
    // intactos; listeners abaixo ligam depois de envolver). Chat
    // comum do jogador não muda. Ataque já tem cartão próprio:
    // só recebe o cabeçalho, sem duplicar a conta.
    let conteudo = null;
    try { conteudo = el.querySelector?.(".message-content") ?? null; }
    catch { conteudo = null; }
    tentarHook("renderChat cartão", () => {
    const ehSistema = !!(msg?.speaker?.actor || msg?.flags?.["shinobi-no-sho"]);
    if (ehSistema && conteudo && !conteudo.dataset.snsCartao) {
      conteudo.dataset.snsCartao = "1";
      el.classList?.add("sns-mensagem-cartao");
      const cartao = document.createElement("div");
      cartao.className = "sns-cartao-acao";
      const cabecalho = document.createElement("div");
      cabecalho.className = "sns-cartao-cabecalho";
      const acaoNome = String(msg?.flavor ?? "").trim();
      cabecalho.innerHTML = cartaoAcaoHtml({ acao: acaoNome })
        .replace(/^<div class="sns-cartao-acao">|<\/div>$/g, "");
      if (cabecalho.innerHTML) cartao.append(cabecalho);
      while (conteudo.firstChild) cartao.append(conteudo.firstChild);
      conteudo.append(cartao);
      if (cartao.querySelector(".sns-cartao-ataque")) cartao.classList.add("sns-cartao-com-ataque");
    }
    });
    // Frente 3 R3: botão consumido/resolvido/usado também passa por
    // aqui (antes disabled puro: fora do Tab, sem motivo audível).
    // Onda 74: botão travado continua focável e anuncia o motivo
    // (disabled + title só no hover escondia o porquê do teclado/
    // leitor de tela); clique só avisa, resolver segue barrando.
    const travarBotao = (botao, ator, motivo = null) => {
      const texto = motivo
        ?? (ator ? `Só o dono de ${ator.name} ou o mestre pode clicar aqui.` : "Indisponível.");
      botao.disabled = false;
      botao.setAttribute("aria-disabled", "true");
      botao.tabIndex = 0;
      botao.title = texto;
      botao.setAttribute("aria-label",
        `${botao.textContent?.trim() || "Ação"} — indisponível: ${texto}`);
      botao._snsChatHandler = (ev) => {
        ev.preventDefault();
        ui.notifications?.warn(texto);
      };
      ligarUmaVez(botao, "chatClick", "click",
        (ev) => botao._snsChatHandler?.(ev));
    };
    // Onda 120: botão real limpa a trava visual de render anterior
    // no mesmo nó (disabled/aria/title stale) e re-liga o handler
    // atual (ligarUmaVez substitui, registro.mjs).
    const ligarBotaoChat = (botao, handler) => {
      botao.disabled = false;
      botao.removeAttribute("aria-disabled");
      botao.removeAttribute("aria-label");
      botao.removeAttribute("title");
      // Dispatcher único por botão: re-render troca o handler
      // vigente (travar↔real, closure msg/el nova) sem acumular
      // listener e sem mudar o contrato do ligarUmaVez.
      botao._snsChatHandler = handler;
      ligarUmaVez(botao, "chatClick", "click",
        (ev) => botao._snsChatHandler?.(ev));
    };
    // Onda 243: cada grupo de botões isolado (cartão/grupo já
    // eram, onda 228) — grupo que lança não mata os seguintes
    // do mesmo cartão.
    tentarHook("renderChat fluxo", () => {
    if (flags.fluxo?.resolvido) {
      for (const botao of el.querySelectorAll("[data-sns-defesa]")) travarBotao(botao, null, "Defesa já resolvida.");
      for (const botao of el.querySelectorAll("[data-sns-defesa-aliado]")) travarBotao(botao, null, "Defesa já resolvida.");
      // v3.77.360 lote B: campo de prompt resolvido não fica
      // editável (nível/técnica/Desaparecer/Ajudar stale).
      for (const campo of el.querySelectorAll(
        "[data-desaparecer], [data-tecnica-defensiva], [data-tecnica-nivel], [data-nivel-barreira], [data-nivel-repelir], [data-ajudar-teste]"))
        campo.disabled = true;
    } else {
      const defensor = ShinobiActor._atorPorReferencia(flags.fluxo?.defensorUuid, flags.fluxo?.defensorId);
      const podeDefesa = !defensor || ShinobiActor.usuarioPodeControlarAtor(defensor);
      for (const campo of el.querySelectorAll("[data-desaparecer], [data-tecnica-defensiva], [data-tecnica-nivel]")) campo.disabled = !podeDefesa;
      // v3.77.360 lote B: nível da técnica preso ao comprado da
      // opção (antes 1–10 genérico: fora da faixa só falhava no
      // clique, depois de anunciar a intenção).
      const seletorTecnica = el.querySelector("[data-tecnica-defensiva]");
      const campoNivelTecnica = el.querySelector("[data-tecnica-nivel]");
      const prenderNivelTecnica = () => {
        const opcao = seletorTecnica?.selectedOptions?.[0];
        if (!campoNivelTecnica || !opcao) return;
        campoNivelTecnica.min = opcao.dataset.nivelMin ?? "1";
        campoNivelTecnica.max = opcao.dataset.nivelMax ?? "10";
        campoNivelTecnica.placeholder = `máx. ${campoNivelTecnica.max}`;
      };
      prenderNivelTecnica();
      if (seletorTecnica) ligarUmaVez(seletorTecnica, "tecnicaNivelFaixa",
        "change", prenderNivelTecnica);
      for (const botao of el.querySelectorAll("[data-sns-defesa]")) {
        if (!podeDefesa) { travarBotao(botao, defensor); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          const escolha = botao.dataset.snsDefesa;
          const desaparecer = !!el.querySelector("[data-desaparecer]")?.checked;
          const tecnicaChave = el.querySelector("[data-tecnica-defensiva]")?.value ?? "";
          const tecnicaNivel = Number(el.querySelector("[data-tecnica-nivel]")?.value) || null;
          await ShinobiActor.resolverDefesaChat(msg, escolha, { desaparecer, tecnicaChave, tecnicaNivel });
        });
      }
      for (const botao of el.querySelectorAll("[data-sns-defesa-aliado]")) {
        const aliado = ShinobiActor._atorPorReferencia(botao.dataset.aliadoUuid, botao.dataset.aliadoId);
        if (aliado && !ShinobiActor.usuarioPodeControlarAtor(aliado)) {
          travarBotao(botao, aliado);
          const li = botao.closest("li");
          if (li) for (const campo of li.querySelectorAll("input, select")) campo.disabled = true;
          continue;
        }
        const liPode = botao.closest("li");
        if (liPode) for (const campo of liPode.querySelectorAll("input, select")) campo.disabled = false;
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          const escolha = botao.dataset.snsDefesaAliado;
          const aliadoId = botao.dataset.aliadoId ?? "";
          const li = botao.closest("li");
          // Onda 86: escolha vem do dataset (card forjado injeta
          // seletor/quebra querySelector) — só as três conhecidas.
          const nivel = ["barreira", "repelir", "ajudarAliado"].includes(escolha)
            ? Number(li?.querySelector(`[data-nivel-${escolha}]`)?.value) || 0 : 0;
          const ajudarTeste = li?.querySelector("[data-ajudar-teste]")?.value || "lm";
          await ShinobiActor.resolverDefesaAliadoChat(msg, escolha, { aliadoId, aliadoUuid: botao.dataset.aliadoUuid ?? "", nivel, ajudarTeste });
        });
      }
    }
    });
    // Onda 70 — status do grupo multi-alvo: quem falta anunciar
    // (aria-live) e, com todos anunciados mas sem resolução
    // fechada, botão Retomar (claim falhou/resolução quebrou —
    // retomar não repaga anúncio nem re-rola o ataque).
    // Onda 101: grupoArea forjado (string/sem id) injetava status
    // + Retomar em cartão qualquer.
    // Onda 120: status recriado a cada render do mesmo nó — o
    // anterior (faltam/sem Retomar) ficava stale p/ sempre.
    tentarHook("renderChat grupo", () => {
    el.querySelector("[data-sns-grupo-status]")?.remove();
    if (flags.fluxo?.grupoArea && typeof flags.fluxo.grupoArea === "object"
      && typeof flags.fluxo.grupoArea.id === "string" && flags.fluxo.grupoArea.id
      && conteudo) {
      const grupo = flags.fluxo.grupoArea;
      const prompts = [...(game.messages?.values?.() ?? game.messages ?? [])]
        .filter((m) => m?.flags?.["shinobi-no-sho"]?.fluxo?.grupoArea?.id === grupo.id
          && (m.author?.id ?? m.user) === (msg.author?.id ?? msg.user));
      // Onda 141: anúncio/falta pela chave (uuid) — sintéticos
      // irmãos têm o mesmo id e um anúncio contava pelos dois.
      const defensorUuids = Array.isArray(grupo.defensorUuids)
        ? grupo.defensorUuids : [];
      const chaveGrupo = (uuid, id) => ShinobiActor._chaveDefensorGrupo(
        defensorUuids.length ? uuid : null, id);
      const anunciados = new Set(prompts
        .filter((m) => m.flags["shinobi-no-sho"].fluxo.anuncio)
        .map((m) => chaveGrupo(m.flags["shinobi-no-sho"].fluxo.defensorUuid,
          m.flags["shinobi-no-sho"].fluxo.defensorId)));
      // Onda 86: flags forjadas (defensorIds string etc.) não derrubam
      // o render do chat de todos os clientes.
      const defensorIds = Array.isArray(grupo.defensorIds) ? grupo.defensorIds : [];
      const semDefesa = Array.isArray(grupo.semDefesa) ? grupo.semDefesa : [];
      const faltam = defensorIds
        .map((id, i) => ({ id, chave: chaveGrupo(defensorUuids[i], id),
          nome: (Array.isArray(grupo.defensorNomes)
            ? grupo.defensorNomes[i] : null) ?? id }))
        .filter(({ chave }) => !semDefesa.some((s) =>
            chaveGrupo(s?.defensorUuid, s?.defensorId) === chave)
          && !anunciados.has(chave));
      const atacanteGrupo = ShinobiActor._atorPorReferencia(flags.fluxo.atacanteUuid, flags.fluxo.atacanteId);
      const claimGrupo = atacanteGrupo
        ?.flags?.["shinobi-no-sho"]?.claimsChat?.[ShinobiActor._chaveClaimChat({ id: grupo.id }, "grupoArea")];
      const status = document.createElement("p");
      status.setAttribute("data-sns-grupo-status", "1");
      status.setAttribute("aria-live", "polite");
      if (flags.fluxo.cancelado === true || claimGrupo?.estado === "cancelado") {
        status.textContent = "Ataque em área: grupo cancelado pelo mestre — defesas pendentes canceladas.";
      } else if (faltam.length) {
        status.textContent = `Ataque em área: aguardando defesa de ${faltam.map((f) => f.nome).join(", ")} (${anunciados.size}/${Math.max(0, defensorIds.length - semDefesa.length)} anunciadas).`;
      } else if (claimGrupo?.estado === "resolvido") {
        status.textContent = "Ataque em área: grupo resolvido.";
      } else if (claimGrupo?.estado === "processando"
        && Number.isFinite(claimGrupo.claimEm)
        && Date.now() - claimGrupo.claimEm >= 0
        && Date.now() - claimGrupo.claimEm < 120000) {
        status.textContent = "Ataque em área: resolvendo o grupo…";
      } else {
        status.textContent = "Ataque em área: todos anunciaram — se a resolução não saiu, retome sem pagar de novo. ";
        const botao = document.createElement("button");
        botao.type = "button";
        botao.setAttribute("data-sns-retomar-grupo", "1");
        botao.textContent = "Retomar resolução do grupo";
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.retomarGrupoAreaChat(msg);
        });
        const defensorGrupo = ShinobiActor._atorPorReferencia(flags.fluxo.defensorUuid, flags.fluxo.defensorId);
        const aliadoGrupo = flags.fluxo.anuncio?.tipo === "aliado"
          ? ShinobiActor._atorPorReferencia(flags.fluxo.anuncio.aliadoUuid, flags.fluxo.anuncio.aliadoId) : null;
        const podeRetomar = [atacanteGrupo, defensorGrupo, aliadoGrupo]
          .some((a) => a && ShinobiActor.usuarioPodeControlarAtor(a));
        if (!podeRetomar) travarBotao(botao, atacanteGrupo,
          "Retomar o grupo: só o dono do atacante, do defensor ou do aliado anunciado (ou o mestre) pode clicar.");
        status.append(botao);
      }
      (conteudo.querySelector(".sns-cartao-acao") ?? conteudo).append(status);
    }
    });
    tentarHook("renderChat grau", () => {
    const claimGrau = ShinobiActor._atorPorReferencia(flags.atacanteUuid, flags.atacanteId)?.flags?.["shinobi-no-sho"]?.claimsChat?.[ShinobiActor._chaveClaimChat(msg, "rerolarGrau")];
    if (flags.tecnicaEficienteUsada || claimGrau?.estado === "usado") {
      for (const botao of el.querySelectorAll("[data-sns-rerolar-grau]")) travarBotao(botao, null, "Re-rolagem de grau já usada.");
    } else {
      const atacante = ShinobiActor._atorPorReferencia(flags.atacanteUuid, flags.atacanteId);
      for (const botao of el.querySelectorAll("[data-sns-rerolar-grau]")) {
        if (atacante && !ShinobiActor.usuarioPodeControlarAtor(atacante)) { travarBotao(botao, atacante); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.rerolarGrauChat(msg);
        });
      }
    }
    });
    // v2.41.0 bloco 3 — Resistência Maior (LB p. 76): botão de
    // refazer o teste de resistência, com o mesmo gate da v2.38.0
    // (dono do ator ou mestre; já usado = desativado). Quem barra
    // de verdade é o resolver (rerolarResistenciaChat).
    // v2.55.0 — AE aplicado/manutenção do poder (gate no resolver).
    tentarHook("renderChat efeito poder", () => {
    if (flags.tipo === "efeito-poder-aplicavel") {
      const origem = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      const claimEfeito = origem?.flags?.["shinobi-no-sho"]?.claimsChat?.[ShinobiActor._chaveClaimChat(msg, "aplicarEfeitoPoder")];
      for (const botao of el.querySelectorAll("[data-sns-aplicar-efeito-poder]")) {
        if (flags.consumido || claimEfeito?.estado === "consumido") { travarBotao(botao, null, "Efeito já consumido."); continue; }
        if (origem && !ShinobiActor.usuarioPodeControlarAtor(origem)) { travarBotao(botao, origem); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.aplicarEfeitoPoderChat(msg);
        });
      }
    }
    });
    // v2.61.0 — cartão-proposta de dano: aplicar/desfazer com gate
    // dono da vítima/mestre; estado nas flags desativa o botão.
    tentarHook("renderChat proposta dano", () => {
    if (flags.propostaDano) {
      const vitima = ShinobiActor._vitimaProposta(flags.propostaDano);
      // v3.77.360 lote B: ajuste (mestre)/PK/fogo só editáveis com
      // a proposta pendente — aplicado/desfeito não deixa controle
      // vivo sugerindo que ainda muda o dano já resolvido.
      const propostaPendente = flags.propostaDano.estado === "pendente";
      for (const campo of el.querySelectorAll("[data-sns-dano-pk], [data-sns-dano-fogo]"))
        campo.disabled = !propostaPendente;
      for (const campo of el.querySelectorAll("[data-sns-ajuste-dano]")) {
        campo.disabled = !propostaPendente || !game.user?.isGM;
        if (!game.user?.isGM) campo.title = "Ajuste do valor do dano é só do mestre.";
      }
      const expiradoAplicar = flags.propostaDano.estado === "processando" && flags.propostaDano.estadoAnterior === "pendente" && (!Number.isFinite(flags.propostaDano.claimEm) || flags.propostaDano.claimEm > Date.now() + 120000 || Date.now() - flags.propostaDano.claimEm > 120000);
      for (const botao of el.querySelectorAll("[data-sns-aplicar-dano]")) {
        if (flags.propostaDano.estado !== "pendente" && !expiradoAplicar) { travarBotao(botao, null, "Proposta de dano já resolvida."); continue; }
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          // Onda 92: valor cru — Number("")=0 anulava o ajuste
          // vazio = valor do cartão (onda 80) e zerava o dano.
          const ajuste = el.querySelector("[data-sns-ajuste-dano]")?.value;
          await ShinobiActor.aplicarDanoChat(msg, { ajuste: ajuste ?? null,
            usarPk: el.querySelector("[data-sns-dano-pk]")?.checked === true,
            fogo: el.querySelector("[data-sns-dano-fogo]")?.checked === true });
        });
      }
      const expiradoDesfazer = flags.propostaDano.estado === "processando" && flags.propostaDano.estadoAnterior === "aplicado" && (!Number.isFinite(flags.propostaDano.claimEm) || flags.propostaDano.claimEm > Date.now() + 120000 || Date.now() - flags.propostaDano.claimEm > 120000);
      for (const botao of el.querySelectorAll("[data-sns-desfazer-dano]")) {
        if (flags.propostaDano.estado !== "aplicado" && !expiradoDesfazer) { travarBotao(botao, null, "Nada para desfazer: dano não está aplicado."); continue; }
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerDanoChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat uso assistido", () => {
    // v3.77.357: as 8 técnicas Bijuu/Jinchuuriki gravam custoPago
    // + botão Desfazer com tipo próprio; só "uso-assistido" ligava
    // o clique (botão morto). Resolver já aceita custoPago.
    // Botão velho morto: tipo fora da lista com carga acionável
    // (custoPago/transacao) também liga — o resolver já aceita
    // qualquer tipo com custoPago e barra sem transação aplicada.
    if (flags.tipo === "uso-assistido" || flags.custoPago || flags.transacao
      || ["ondaChakra", "bracoChakra", "disparoChakra", "bijuudama",
        "transformacaoParcial", "tsunoori", "tornadoPolvo",
        "modoKurama"].includes(flags.tipo)) {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-desfazer-uso]")) {
        if (flags.transacao?.estado !== "aplicado") { travarBotao(botao, null, "Uso já desfeito ou não aplicado."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerUsoAssistidoChat(msg);
        });
      }
    }
    });
    // v3.15.0 — Perícia Inata / Duro de Matar / Réplica: oferta no
    // card, gate dono/mestre, resolver barra de verdade.
    tentarHook("renderChat pericia inata", () => {
    if (flags.tipo === "pericia-inata") {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-rerolar-pericia-inata]")) {
        if (flags.usada) { travarBotao(botao, null, "Perícia Inata já usada."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.rerolarPericiaInataChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat duro de matar", () => {
    if (flags.propostaDano) {
      const vitima = ShinobiActor._vitimaProposta(flags.propostaDano);
      for (const botao of el.querySelectorAll("[data-sns-duro-de-matar]")) {
        if (flags.propostaDano.estado !== "pendente" || flags.propostaDano.duroDeMatar) { travarBotao(botao, null, "Duro de Matar indisponível: proposta resolvida ou já usado."); continue; }
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.duroDeMatarChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat replica", () => {
    if (flags.replica) {
      const defensor = ShinobiActor._atorPorReferencia(flags.replica.defensorUuid, flags.replica.defensorId);
      for (const botao of el.querySelectorAll("[data-sns-replica]")) {
        if (flags.replica.usada) { travarBotao(botao, null, "Réplica Enganadora já usada."); continue; }
        if (defensor && !ShinobiActor.usuarioPodeControlarAtor(defensor)) { travarBotao(botao, defensor); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.replicaEnganadoraChat(msg);
        });
      }
    }
    });
    // v3.16.0 — Genjutsu/economia/invocação: botões dos cards
    // (sussurrados no genjutsu; gate dono/mestre no clique).
    tentarHook("renderChat genjutsu", () => {
    if (["genjutsu", "genjutsu-notar"].includes(flags.tipo)) {
      const vitima = ShinobiActor._atorPorReferencia(flags.vitimaUuid, flags.vitimaId);
      for (const botao of el.querySelectorAll("[data-sns-notar-genjutsu]")) {
        if (vitima && !ShinobiActor.usuarioPodeControlarAtor(vitima)) { travarBotao(botao, vitima); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.notarGenjutsuChat(msg);
        });
      }
      for (const botao of el.querySelectorAll("[data-sns-kai-genjutsu]")) {
        // Onda 74: Kai em si = dono da vítima; Kai em outro = quem
        // paga/testa (personagem atribuído ≠ vítima, ou mestre).
        const emSi = !!botao.dataset.emSi;
        const quem = game.user?.character ?? null;
        const podeKai = emSi
          ? (!vitima || ShinobiActor.usuarioPodeControlarAtor(vitima))
          : (game.user?.isGM || (quem && quem.id !== vitima?.id
              && ShinobiActor.usuarioPodeControlarAtor(quem)));
        if (!podeKai) {
          travarBotao(botao, emSi ? vitima : quem,
            emSi ? undefined
              : "Kai em outro: quem usa precisa de personagem atribuído diferente da vítima (custo/teste são de quem usa — LB p. 124).");
          continue;
        }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.kaiGenjutsuChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat armazenamento", () => {
    if (flags.tipo === "armazenamento") {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-desfazer-armazenamento]")) {
        if (flags.estado !== "aplicado") { travarBotao(botao, null, "Nada para desfazer: estado já revertido."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          if (ator) await ARMAZENAMENTO_SNS.desfazerArmazenamentoChat(msg, ator);
        });
      }
    }
    });
    tentarHook("renderChat economia", () => {
    if (flags.tipo === "economia") {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-desfazer-economia]")) {
        if (flags.estado !== "aplicado") { travarBotao(botao, null, "Nada para desfazer: estado já revertido."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerEconomiaChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat dispensar invocacao", () => {
    if (flags.propostaDano) for (const botao of el.querySelectorAll("[data-sns-dispensar-invocacao]")) {
      const ator = ShinobiActor._vitimaProposta(flags.propostaDano);
      if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
      ligarBotaoChat(botao, async (ev) => {
        ev.preventDefault();
        await ShinobiActor.dispensarInvocacaoChat(msg);
      });
    }
    });
    tentarHook("renderChat dispensa invocacao", () => {
    if (flags.tipo === "dispensa-invocacao") {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-desfazer-dispensa]")) {
        if (flags.estado !== "aplicado") { travarBotao(botao, null, "Nada para desfazer: estado já revertido."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerDispensaChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat libertar aliado", () => {
    if (flags.tipo === "libertar-aliado") {
      const ator = ShinobiActor._atorPorReferencia(flags.libertadorUuid, flags.libertadorId);
      for (const botao of el.querySelectorAll("[data-sns-desfazer-libertar]")) {
        if (flags.estado !== "aplicado") { travarBotao(botao, null, "Nada para desfazer: estado já revertido."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.restaurarParAgarreChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat clones", () => {
    if (flags.tipo === "clones") {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-dispensar-clones]")) {
        if (flags.estado !== "aplicado") { travarBotao(botao, null, "Nada para desfazer: estado já revertido."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.desfazerClonesChat(msg);
        });
      }
    }
    });
    tentarHook("renderChat resistencia maior", () => {
    if (flags.tipo === "resistencia-maior") {
      const ator = ShinobiActor._atorPorReferencia(flags.atorUuid, flags.atorId);
      for (const botao of el.querySelectorAll("[data-sns-rerolar-resistencia]")) {
        if (flags.usada) { travarBotao(botao, null, "Resistência Maior já usada."); continue; }
        if (ator && !ShinobiActor.usuarioPodeControlarAtor(ator)) { travarBotao(botao, ator); continue; }
        ligarBotaoChat(botao, async (ev) => {
          ev.preventDefault();
          await ShinobiActor.rerolarResistenciaChat(msg);
        });
      }
    }
    });
  }
});
