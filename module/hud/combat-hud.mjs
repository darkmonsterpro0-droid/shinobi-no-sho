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
 *     override; o alvo com Byakugan/Sharingan Nidan não flanqueia.
 * - v2.57.0 — HUD incremento 1 (acesso rápido): Alt+H registrável,
 *   arrastar ação/item p/ hotbar gera macro do mesmo fluxo, Shift+
 *   clique usa sem diálogo de nível, clique-direito abre o item e
 *   botões principais mostram custo de ação/chakra + saldo.
 * - v2.59.0 — HUD incremento 3 (alvo/turno/estado): alvo T visível
 *   com hook targetToken, estado de rodada/cena persistente em flag
 *   do ator, efeitos de turno sem HUD aberto (documents.mjs) e
 *   iniciativa numa via só (fórmula do tracker = conta do HUD).
 * - v2.58.0 — busca + favoritos (removidos na v3.8.0, Fichário:
 *   sem faixa superior; flag legada de favoritos fica intacta).
 * - v2.62.0 — HUD incremento 6 (refino visual): seções colapsáveis
 *   persistentes por ator (flag hudApresentacao + fallback em
 *   memória, grupos de Manobras inclusos), ícone por seção, selo por custo
 *   (LB p. 254–255; sem custo declarado fica visível e marcado —
 *   filtro lembra, não trava), condições ativas em destaque com a
 *   lista completa sob demanda, recurso extra Shift+clique = ±5,
 *   modo compacto persistente e botão "Fechar HUD" redundante fora.
 * - v2.68.0 — simplificação das mecânicas (pesquisa aprovada):
 *   clique usa direto (diálogo só com escolha real; Shift = opções),
 *   selects lembrados por ator, manobra uma vez (custos alternativos
 *   no botão), indisponível some (exceto modo ativo), sem faixa
 *   turno/alvo/iniciativa, só a carta aberta é montada, seção vazia
 *   some, custo/saldo no botão e sem lembretes
 *   de regra na UI (decisão do Ricardo: nunca mais colocar).
 * ---------------------------------------------------------------------------
 */

import { lerEstadoCombate, gravarEstadoCombate, resetarRodadaEstado, estadoCombatePadrao, chaveTurno, clienteExecutaTurno } from "./estado-combate.mjs";
// v3.20.0 — Onda 11: névoa confere sentido ligado + alcance.
import { ignoraCamuflagemSentido } from "../sensores.mjs";
import { criarEscopoListeners, snsIdDeItem, escaparHtml, itemQuantidadeZeroOculto } from "../registro.mjs";
import { itemGuardado } from "../lote-c-armazenamento.mjs";
import { localizarMotivoExecutor, estadoGateH1, gateH1Bloqueia, estadoUsoTsubaki, estadoExclusivoJinH1, nomeModoJinH1, estadoGateAptidaoRequerida, motivoVertenteJitonTexto } from "../localizar-motivo.mjs";
import { resumoModoJinTexto } from "../sheets/jin-modo-resumo.mjs"; // R36
import { estadoLariatDistancia, distanciaDeclaradaLariat, notaLariatDistancia } from "../lariat-distancia-ficha.mjs"; // R39
import { estadoArmaNaturalJuuinkaHud, optsDeclaradasArmaNaturalJuuinkaHud } from "../arma-natural-juuinka-hud.mjs"; // R40/R42
import { estadoSenninkaLiberacaoHud } from "../senninka-liberacao-hud.mjs"; // R41
import { textoPlanoArmaEspecialHud, regrasGeraisArmaEspecialHud, cheiroNotaArmaEspecialHud, estadoTransferirChakraHud, optsTransferirChakraHud, notaTecnicaArmaEspecialHud, nomeTecnicaArmaEspecialHud } from "../arma-especial-hud.mjs"; // R42/R43
import { estadoRegeneracaoVigorHud, optsRegeneracaoVigorHud } from "../regeneracao-vigor-hud.mjs"; // R43
import { tilesConcedidosBakutonHud, tilesConcedidosMokutonHud } from "../concedido-bakuton-hud.mjs"; // R44/R45
import { contextoDaikigaHud, carregarPlanosDaikiga, planosDaikigaCache, temDaikigaAtivo } from "../daikiga-hud.mjs"; // R46
import { contextoOlhoAranhaHud, temOlhoAranha } from "../olho-aranha-hud.mjs"; // R47
import { rotuloCustoAcaoHud, localizarCustoAcaoHud, textoChipAlcanceSentido, localizarRotuloChipHud, localizarCustoTextoHud } from "../rotulo-custo-acao-hud.mjs";
import { abrirDialogoUsoPericia } from "../dialogo-pericia.mjs";
import { escolhasPoderItem, efeitosAprendidosPoder, estadoEscolhaPoderComum, CONDICOES, resolverEscolhaAptidao, valoresEscolhaAptidao, MANOBRAS_DETALHES, PERICIAS, ATRIBUTOS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS, ACOES_SOCIAIS_YIN_YANG, ESPECIES_KUCHIYOSE, ELEMENTOS, ELEMENTOS_BASICOS, custoChakraKuchiyose, ncMaximoKuchiyose, usosPorCenaKuchiyose, custoForcaVapor, custoEspelhoAgua, custoVulcao, dispositivoKugutsuPorId, efeitosDoItemHijutsu, efeitosDeCla, efeitosEscolhidosItem, estadoEscolhaHijutsu, efeitoClaHijutsuVisivel, posseClaHijutsu, acessoEfeitoCla, claIdDoAtor, claNomeDoAtor, efeitoComumPorId, poderComumPorId, BONUS_SENJUTSU, BONUS_SENJUTSU_LB, fonteSenjutsuMesa, GRUPOS_ACAO, grupoAcaoDeTexto, flanqueadores, camuflagemDoAlvo, alvosNoAlcanceCC, MODOS, MODOS_MANOBRA_DETALHES, grupoDoModo, lerModos, motivoModoManobra, iconeCondicao, duracaoCondicaoRestante, condicaoVigente, condicoesDerivadas, EXCECOES_INVESTIDA, vetoInvestida, baikaTamanhosDisponiveis, ehKatana, ehItemAtaqueDesarmado, tamanhoPorId, tamanhoIdPorNome, indiceTamanho, previaAcaoHud, previewUsoPoderComum, bonusElementoNatural, previewUsoEfeitoRestrito, armaTabelaDoItem, DUREZA_OBJETOS_EXEMPLOS_LB, modoPorId, portaoHachimon, basicoPorId, idHijutsuItem, idAptidaoItem, APTIDOES_REPETIVEIS, PERITO_BONUS } from "../config.mjs";
import { CANHAO_RESTRITO, linhasPlanoEfeito, apresentacaoEfeito, planoDokujutsu, planoLote4H1H2, JUUINKA_BONUS, planoTecnicasEspecie, planoDispositivoKugutsu, planoComandarParceiroLB, planoBijuuExclusivasH1, tecnicasTesouroH2, planoArmaEspecialH1, planoArmaEspecialH2, planoRegeneracaoVigor, BONUS_SENNINKA, planoSenninkaH1, planoJuuinkaH1, planoSenjutsuRestrito } from "../automacao.mjs";

// v2.26.2 — sincronizarSelecao precisa de ShinobiActor (o documento
// de todos os 4 tipos de ator do sistema). Sem ciclo: documents.mjs
// não importa o HUD.
import { ShinobiActor } from "../documents.mjs";
import { garantirJanelaNaTela, updatePositionNaTela, renderizarJanelaNaTela, areaUtilJanela, ambienteJanela, tornarMotivoFocavel, envolverAcoesComTrava, devolverFocoDialogo } from "../janela.mjs";
import { valorSelectLembrado, sanitizarPadroesHud,
  podeControlarHud, classificarItemHud, partesParaVistaHud,
  chaveTravaAcaoHud, criarTravaDuploCliqueHud, agruparPoderesPorOrigemHud, separarEfeitosTecnicasHud,
  custosDescritorHud, parteHudDaSecao, descritorHud,
  secaoObsoletaHud, resolverNivelUsadoHud,
  CARTAS_HUD, SUBABAS_CARTA_HUD, sanitizarCartasMinimizadasHud,
  transicaoCartaHud, reconciliarCartaHud, posicaoFicharioHud, temCartaSensoresHud,
  primeiroSlotLivreHotbarHud } from "./fluxo-uso.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

// Onda 130 — nome da carta do fichário localizado onde já há chave
// (Personagem/Parcial/Completa sem chave ficam no nome do fluxo-uso;
// tradução completa é decisão de Ricardo). Id manda, nome é rótulo.
const CHAVE_CARTA_HUD = Object.freeze({
  personagem: "SHINOBI.Hud.CartaPersonagem",
  padrao: "SHINOBI.Hud.CustoAcaoPadrao",
  movimento: "SHINOBI.Hud.CustoAcaoMovimento",
  parcial: "SHINOBI.Hud.CartaParcial",
  completa: "SHINOBI.Hud.CartaCompleta",
  equipamentos: "SHINOBI.Equipamentos",
  modos: "SHINOBI.Hud.Modos",
  sensores: "SHINOBI.Hud.CartaSensores"
});
const locHud = (chave, reserva) => {
  const v = globalThis.game?.i18n?.localize?.(chave);
  return v && v !== chave ? v : reserva;
};

// Frente 3 R9 — motivos do config (vetoInvestida/motivoModoManobra)
// chegavam prontos em PT ao title/aria-label/data-motivo: em en o
// botão vetado explicava em português. A decisão continua do
// config (null = liberado); só o texto é mapeado na superfície,
// por tipo/id (veto) e por padrão com {nomes} (modo de manobra).
// Texto novo no config sem padrão aqui cai no PT original.
const CHAVE_VETO_INVESTIDA = {
  manobra: "VetoInvestidaManobra", ataque: "VetoInvestidaAtaqueCc",
  poder: "VetoInvestidaPoder", efeito: "VetoInvestidaEfeito",
  invocar: "VetoInvestidaInvocar", marionete: "VetoInvestidaMarionete",
  "postura:defesaTotal": "VetoInvestidaDefesaTotal",
  "postura:defensiva": "VetoInvestidaCombateDefensivo",
  "samurai:yojinbo": "VetoInvestidaYojinbo",
  "samurai:corteChakra": "VetoInvestidaSabre",
  "samurai:laminaChakra": "VetoInvestidaSabre",
  "samurai:corteRapido": "VetoInvestidaCorteRapido",
  "samurai:iaigiri": "VetoInvestidaIaigiri",
  "samurai:hadan": "VetoInvestidaHadan"
};
const vetoInvestidaLocalizado = (acao, flags) => {
  const motivo = vetoInvestida(acao, flags);
  if (!motivo) return null;
  const nome = CHAVE_VETO_INVESTIDA[`${acao?.tipo}:${acao?.id}`]
    ?? CHAVE_VETO_INVESTIDA[acao?.tipo];
  return nome ? locHud(`SHINOBI.Loc.${nome}`, motivo) : motivo;
};
const PADROES_MOTIVO_MODO = [
  [/^Só uma aptidão de manobra defensiva por vez: (.+)\.$/, "MotivoModoDefensivaUnica"],
  [/^Ataque Progressivo exige Ataque Múltiplo ativo\.$/, "MotivoModoProgressivoExigeMultiplo"],
  [/^Ataque Progressivo não combina com outra aptidão de manobra além do Ataque Múltiplo: (.+)\.$/, "MotivoModoProgressivoNaoCombina"],
  [/^Ataque Poderoso não combina com aptidão de manobra que conceda bônus de precisão ou de dano: (.+)\.$/, "MotivoModoPoderosoNaoCombina"],
  [/^Ataque extra do Seguir Sombra só admite Ataque Múltiplo e Ataque Progressivo\.$/, "MotivoModoSeguirSombraExtra"],
  [/^Combate Defensivo não combina com aptidão de manobra que conceda bônus de precisão: (.+)\.$/, "MotivoModoDefensivoNaoCombina"],
  [/^Ataque extra do Seguir Sombra só admite Ataque Múltiplo e Ataque Progressivo: (.+)\.$/, "MotivoModoSeguirSombraExtraNomes"],
  [/^Seguir Sombra não vale se Arremessar foi executado com Derrubar Agressivo \(LB p\. 71\)\.$/, "MotivoModoSeguirSombraDerrubar"],
  [/^Seguir Sombra não vale se Arremessar foi executado com Ataque Múltiplo \(LB p\. 71\); declare o Múltiplo só no ataque extra\.$/, "MotivoModoSeguirSombraMultiplo"],
  [/^Chute Duplo exige Ataque Múltiplo ativo \(LB p\. 70\)\.$/, "MotivoModoChuteDuploExigeMultiplo"],
  [/^Chute Duplo exige Chute Giratório ativo no 1º golpe \(LB p\. 70\)\.$/, "MotivoModoChuteDuploExigeGiratorio"],
  [/^Soco em Gancho exige Ataque Múltiplo ativo \(LB p\. 72\)\.$/, "MotivoModoSocoGanchoExigeMultiplo"],
  [/^Voadora exige Derrubar Agressivo ativo \(LB p\. 72\)\.$/, "MotivoModoVoadoraExigeDerrubar"],
  [/^Ataque Múltiplo admite só 1 outra aptidão de manobra em um dos ataques divididos\.$/, "MotivoModoMultiploUmaOutra"],
  [/^Só uma aptidão de manobra ofensiva por vez: (.+) não combinam\.$/, "MotivoModoOfensivaUnica"]
];
const localizarMotivoModoManobra = (motivo) => {
  if (!motivo) return motivo ?? "";
  for (const [padrao, nome] of PADROES_MOTIVO_MODO) {
    const m = padrao.exec(motivo);
    if (m) return locHud(`SHINOBI.Loc.${nome}`, motivo)
      .replace("{nomes}", m[1] ?? "");
  }
  return motivo;
};
const SEM_PREVIA_HUD = new Set(["subAbaModos", "subAbaEquipamentos",
  "ajustarRecurso", "ajustarSangrando", "descansar"]);
// Caça-quebras 2026-12-28: tile lia cadeia curta e 34 efeitos
// mostravam sem custo/sem bloqueio cobrando no executor. Mesma
// cadeia do executor: preview -> plano -> lote4 -> dokujutsu.
const custoBaseEfeitoRestrito = (actor, e, { nivelUsado, comprado,
  origemId = "", dokujutsu = false } = {}) =>
  // R46 — Cortina de Poeira (H2 p.32): executor cobra metade
  // do nivel do Tremor (sem nivelTremor informado, o nivel do
  // container clampado ao Doton), nao metade do nivel usado
  // da caixa — tile = cobranca.
  e.id === "cortinaDePoeira" && origemId === "daikiga"
    ? Math.ceil(Math.max(1, Math.min(
        Math.max(1, actor?.nivelPoderComum?.("doton") ?? 1),
        comprado ?? 1)) / 2)
  : previewUsoEfeitoRestrito(e, { nivelUsado, comprado,
    ocultismo: actor?.pericia?.("ocultismo") ?? null,
    origemId })?.chakra
  ?? linhasPlanoEfeito(e.id, { nivelUsado, comprado,
    ocultismo: actor?.pericia?.("ocultismo") ?? null,
    inteligencia: actor?.atributo?.("int") ?? null,
    rastrear: actor?.pericia?.("rastrear") ?? null,
    forca: actor?.atributo?.("for") ?? null,
    espirito: actor?.atributo?.("esp") ?? null }).custoChakra
  ?? planoLote4H1H2(origemId, e.id, { nivelUsado, comprado,
    ocultismo: actor?.pericia?.("ocultismo") ?? null,
    espirito: actor?.atributo?.("esp") ?? null,
    forca: actor?.atributo?.("for") ?? null,
    cd: actor?.habilidade?.("cd") ?? null,
    concentracao: actor?.pericia?.("concentracao") ?? null,
    rastrear: actor?.pericia?.("rastrear") ?? null })?.custoChakra
  ?? (dokujutsu && e.efeitoComumId ? nivelUsado : null);
const nomeCartaHud = (carta) => {
  const chave = Object.hasOwn(CHAVE_CARTA_HUD, carta?.id ?? "")
    ? CHAVE_CARTA_HUD[carta.id] : null; // onda 133
  const v = chave ? globalThis.game?.i18n?.localize?.(chave) : null;
  return v && v !== chave ? v : (carta?.nome ?? "");
};

export class CombatHud extends HandlebarsApplicationMixin(ApplicationV2) {
  /** v3.19.0 — Listener no escopo AbortController da janela:
   * idempotente por elemento+evento+chave; _onClose aborta tudo. */
  _ligar(elemento, evento, handler, opcoes) {
    this._escopoListeners ??= criarEscopoListeners();
    // Onda 57: todo listener do HUD vive neste escopo (sem guarda
    // dataset: guarda sobrevivia ao abort e o nó
    // reaproveitado reabria morto). Rejeição async avisa em vez
    // de sumir no console (comportamento do ligador antigo).
    return this._escopoListeners.ligar(elemento, evento, (ev) => {
      try {
        const r = handler(ev);
        if (r?.catch) r.catch((erro) => {
          console.error("Shinobi no Sho:", erro);
          globalThis.ui?.notifications?.warn(locHud("SHINOBI.Loc.NotifAcaoFalhouConferir",
            "Algo falhou ao executar a ação — confira o estado antes de clicar de novo."));
        });
      } catch (erro) {
        console.error("Shinobi no Sho:", erro);
        globalThis.ui?.notifications?.warn(locHud("SHINOBI.Loc.NotifAcaoFalhouConferir",
            "Algo falhou ao executar a ação — confira o estado antes de clicar de novo."));
      }
    }, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }
  /** Onda 96 — Escopo por render (idem ficha): o render parcial
   * troca nós da parte e os handlers dos nós destacados ficavam
   * retidos pelo AbortSignal até fechar (escopo só crescia numa
   * sessão longa de combate). Todo _ligar do HUD é religado no
   * _onRender (raiz, fichário, detalhes, botões), então abortar
   * no início do render não perde listener vivo. */
  _reiniciarEscopoListeners() { this._fecharEscopoListeners(); }
  _onClose(options) {
    this._esconderPreviaAcaoHud?.();
    clearTimeout(this._anuncioTimerHud);
    // Onda 168 — timer de salvar sem pendência não retém o HUD
    // fechado (com pendência, close() já fez flush antes daqui).
    if (!this._estadoPendente) {
      clearTimeout(this._salvarEstadoTimer);
      this._salvarEstadoTimer = null;
    }
    this._fecharEscopoListeners();
    super._onClose?.(options);
  }

  /** v2.40.2 — Nome da ferramenta do HUD nos controles de cena
   * (barra da esquerda, pedido do usuário no estilo Argon): o
   * liga/desliga manual do HUD mora lá, não mais num botão da ficha. */
  static NOME_FERRAMENTA_CENA = "shinobiHudCombate";

  static DEFAULT_OPTIONS = {
    id: "shinobi-combat-hud",
    classes: ["shinobi-no-sho", "combat-hud", "hud-layout-compacto", "hud-fichario"],
    position: { width: 880, height: 438, top: 100, left: 100 },
    window: { positioned: true, title: "SHINOBI.Hud.Titulo", resizable: false, minimizable: false },
    actions: {
      atacarCC: CombatHud.#onAtacarCC,
      atacarArmaNaturalJuuinka: CombatHud.#onAtacarArmaNaturalJuuinka, // R40
      atacarArma: CombatHud.#onAtacarArma,
      equiparArmaHud: CombatHud.#onEquiparArmaHud,
      abrirItemHud: CombatHud.#onAbrirItemHud,
      ocultarArma: CombatHud.#onOcultarArma,
      defenderEsquiva: CombatHud.#onDefenderEsquiva,
      abrirJinchuuriki: CombatHud.#onAbrirJinchuuriki,
      defenderBloqueio: CombatHud.#onDefenderBloqueio,
      defenderAntecipar: CombatHud.#onDefenderAntecipar,
      defenderEsquivaRisco: CombatHud.#onDefenderEsquivaRisco,
      usarJutsu: CombatHud.#onUsarJutsu,
      usarKawarimi: CombatHud.#onUsarKawarimi,
      rollAtributo: CombatHud.#onRollAtributoHud,
      rollPericia: CombatHud.#onRollPericiaHud,
      alternarOlhoVisualHud: CombatHud.#onAlternarOlhoVisualHud, // R47
      rollHabilidade: CombatHud.#onRollHabilidadeHud,
      rollSocial: CombatHud.#onRollSocialHud,
      // v2.43.0 — Aptidões de Combate base: usos declarados.
      usarAptidaoCombate: CombatHud.#onUsarAptidaoCombate,
      usarRegeneracaoVigor: CombatHud.#onUsarRegeneracaoVigor, // R43
      alternarMetaControle: CombatHud.#onAlternarMetaControle, // v3.15.0
      alternarSentido: CombatHud.#onAlternarSentido, // v3.20.0
      alternarAlcanceSentido: CombatHud.#onAlternarAlcanceSentido,
      recolherKumoSoukei: CombatHud.#onRecolherKumoSoukei,
      marcarSementeTransmissora: CombatHud.#onMarcarSementeTransmissora,
      alternarSupressao: CombatHud.#onAlternarSupressao,
      roubar: CombatHud.#onRoubar,
      usarOukashou: CombatHud.#onUsarOukashou,
      usarVenenoHud: CombatHud.#onUsarVenenoHud,
      usarKongounyoiHud: CombatHud.#onUsarKongounyoiHud,
      armadilhaMecanico: CombatHud.#onArmadilhaMecanico,
      lutarCegasNv2: CombatHud.#onLutarCegasNv2,
      rashoumon: CombatHud.#onRashoumon,
      rashoumonDefesa: CombatHud.#onRashoumonDefesa,
      tecnicaTesouro: CombatHud.#onTecnicaTesouro,
      usarTecnicaArmaEspecial: CombatHud.#onUsarTecnicaArmaEspecial,
      mirarApurada: CombatHud.#onMirarApurada,
      refazerIniciativa: CombatHud.#onRefazerIniciativa,
      cambalhota: CombatHud.#onCambalhota,
      sofrerSangramento: CombatHud.#onSofrerSangramento,
      ajustarSangrando: CombatHud.#onAjustarSangrando,
      estabilizarSangramento: CombatHud.#onEstabilizarSangramento, // v3.22.0
      refocarDebilitado: CombatHud.#onRefocarDebilitado, // decisão 4
      danoQueda: CombatHud.#onDanoQueda, // v3.77.318
      usarPilulas: CombatHud.#onUsarPilulas, // v3.77.319
      usarMedicina: CombatHud.#onUsarMedicina, // v3.77.319
      simularDados: CombatHud.#onSimularDados, // v3.77.319
      dispararArmaFogo: CombatHud.#onDispararArmaFogo,
      recarregarArmaFogo: CombatHud.#onRecarregarArmaFogo,
      recargaRapida: CombatHud.#onRecargaRapida,
      repararArmaFogo: CombatHud.#onRepararArmaFogo,
      falhaPolvora: CombatHud.#onFalhaPolvora,
      bloqueioGunFu: CombatHud.#onBloqueioGunFu,
      usarFerramenta: CombatHud.#onUsarFerramenta,
      desarmeDistancia: CombatHud.#onDesarmeDistancia,
      flechadaJoelho: CombatHud.#onFlechadaJoelho,
      // v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86).
      fintar: CombatHud.#onFintar,
      // v2.18.0 — Investida como MODO de ação completa (LB p. 263–264):
      // armar/desarmar, em vez do botão direto da v2.6.0.
      modoInvestida: CombatHud.#onModoInvestida,
      cancelarInvestida: CombatHud.#onCancelarInvestida,
      rebaterProjetil: CombatHud.#onRebaterProjetil,
      lutarDefensiva: CombatHud.#onLutarDefensiva,
      danoNaoLetal: CombatHud.#onDanoNaoLetal,
      defesaTotal: CombatHud.#onDefesaTotal,
      anularTecnica: CombatHud.#onAnularTecnica,
      manobraEspecial: CombatHud.#onManobraEspecial,
      soltarAgarre: CombatHud.#onSoltarAgarre,
      imobilizarAgarre: CombatHud.#onImobilizarAgarre,
      estrangularAgarre: CombatHud.#onEstrangularAgarre,
      seSoltar: CombatHud.#onSeSoltar,
      seSoltarModo: CombatHud.#onSeSoltarModo,
      seSoltarVoltar: CombatHud.#onSeSoltarVoltar,
      escaparVinculoNara: CombatHud.#onEscaparVinculoNara,
      soltarAliado: CombatHud.#onSoltarAliado,
      invocar: CombatHud.#onInvocar,
      conectarMarionete: CombatHud.#onConectarMarionete,
      possessaoKugutsu: CombatHud.#onPossessaoKugutsu,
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
      executorR19: CombatHud.#onExecutorR19,
      hiraishin: CombatHud.#onHiraishin,
      usarConcedidoMokuton: CombatHud.#onUsarConcedidoMokuton,
      seguirPasso: CombatHud.#onSeguirPasso,
      // v2.9.0 — Descansar (LB p. 259–260), Combo de Elementos (LB p. 90–91),
      // bônus de Senjutsu (GAS p. 18), Imobilização (GAS p. 34),
      // identificar disparo (GAS p. 56), recarga dupla com Ambidestria (GAS p. 57).
      descansar: CombatHud.#onDescansar,
      validarCombo: CombatHud.#onValidarCombo,
      bonusSenjutsu: CombatHud.#onBonusSenjutsu,
      bonusSenninka: CombatHud.#onBonusSenninka,
      liberarSenninka: CombatHud.#onLiberarSenninka, // R41
      usarDaikiga: CombatHud.#onUsarDaikiga, // R46
      senjutsuNivel: CombatHud.#onSenjutsuNivel,
      recargaSenjutsu: CombatHud.#onRecargaSenjutsu,
      tecnicaAcelerada: CombatHud.#onTecnicaAcelerada,
      reconhecerVenenoHud: CombatHud.#onReconhecerVenenoHud,
      antidotoVenenoHud: CombatHud.#onAntidotoVenenoHud,
      usarPlanoGuiaHud: CombatHud.#onUsarPlanoGuiaHud,
      limparEstadoNinpouNovo: CombatHud.#onLimparEstadoNinpouNovo,
      shurikenKageHud: CombatHud.#onShurikenKageHud,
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
      juuinkaBonus: CombatHud.#onJuuinkaBonus,
      juuinkaSelo: CombatHud.#onJuuinkaSelo, // R38
      subAbaModos: CombatHud.#onSubAbaModos,
      subAbaEquipamentos: CombatHud.#onSubAbaEquipamentos,
      // v2.24.0 — Ataque Pesado do Hachimon Tonkou (LB p. 204–205).
      ataquePesado: CombatHud.#onAtaquePesado,
      localizar: CombatHud.#onLocalizar,
      nevoaRegiao: CombatHud.#onNevoaRegiao,
      rodadaSurpresa: CombatHud.#onRodadaSurpresa, // Frente 3 R28 (LB pp.252/254, só mestre)
      montariaLB: CombatHud.#onMontariaLB, // Frente 3 R30 (LB pp.269–270)
      comandarParceiroLB: CombatHud.#onComandarParceiroLB, // Frente 3 R30 (LB p.269)
      limparParceiroLB: CombatHud.#onLimparParceiroLB,
      declararCenaLB: CombatHud.#onDeclararCenaLB, // Frente 3 R31 (LB pp.273-276)
      durezaObjetoLB: CombatHud.#onDurezaObjetoLB, // Frente 3 R31 (LB pp.274-275)
      limparCenaLB: CombatHud.#onLimparCenaLB,
      planejarCombateLB: CombatHud.#onPlanejarCombateLB, // Frente 3 R32 (LB p.282)
      // v2.20.0 — Recursos extras gerenciáveis (botões −/+) e custos
      // alternativos em PK (Kami Ninpou, H1 p. 59–61).
      ajustarRecurso: CombatHud.#onAjustarRecurso,
      usarEfeitoPk: CombatHud.#onUsarEfeitoPk,
      usarSubAcaoLote4: CombatHud.#onUsarSubAcaoLote4,
      usarSenjutsuRestrito: CombatHud.#onUsarSenjutsuRestrito,
      usarTecnicaEspecie: CombatHud.#onUsarTecnicaEspecie,
      usarDispositivoKugutsu: CombatHud.#onUsarDispositivoKugutsu,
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
    ["recursos", "recursos"], // Onda 82: part "acoes" morta deletada (nunca montava)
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
   * condições e rolagens); catálogos longos ficam a um clique
   * na subaba. A escolha do jogador persiste em
   * hudApresentacao.abertas/recolhidas. */
  static SECOES_SECUNDARIAS_HUD = new Set([
    "hud-rolagens", "hud-jutsus", "hud-aptidoes", "hud-manobras", "hud-armas-fogo",
    "hud-ferramentas", "hud-kuchiyose", "hud-kugutsu", "hud-bijuu",
    "hud-jinchuuriki", "hud-samurai", "hud-nevoa"
  ]);

  static PARTS = Object.fromEntries(CombatHud.PARTES_HUD.map(([id, arquivo]) =>
    [id, { template: `systems/shinobi-no-sho/templates/hud/${arquivo}.hbs` }]));

  static TODAS_PARTES_HUD = CombatHud.PARTES_HUD.map(([id]) => id);

  /** v3.3.0 — Só a carta aberta é montada (carta+divisão,
   * fluxo-uso); Personagem monta recursos (+ rolagens). */
  static partesDaAbaHud(aba, { atributo = null, ehMestre = false,
    divisao = "ataque" } = {}) {
    return partesParaVistaHud(aba, { atributo, ehMestre, divisao });
  }

  /* --- v2.68.0 — Padrões lembrados dos selects por ator ---
   * Flag "hudPadroes" {selects:{chave:valor}} + memória da sessão. */
  static _padroesMemoria = new Map();
  static lerPadroesHud(actor) {
    const chave = CombatHud._chaveAtorHud(actor);
    if (CombatHud._padroesMemoria.has(chave)) {
      return sanitizarPadroesHud(CombatHud._padroesMemoria.get(chave));
    }
    // Onda 231: getFlag/flags que lança não derruba o render.
    let bruto = null;
    try { bruto = actor?.getFlag?.("shinobi-no-sho", "hudPadroes")
      ?? actor?.flags?.["shinobi-no-sho"]?.hudPadroes ?? null; } catch { bruto = null; }
    return sanitizarPadroesHud(bruto);
  }
  static async salvarPadraoSelectHud(actor, chaveSelect, valor) {
    // Onda 231: mesma faixa do sanitizarPadroesHud na escrita —
    // chave proto/gigante ou valor não-escalar não persiste.
    if (typeof chaveSelect !== "string" || !chaveSelect || chaveSelect.length > 128
      || ["__proto__", "constructor", "prototype"].includes(chaveSelect)
      || !["string", "number", "boolean"].includes(typeof valor))
      return { persistiu: false };
    const atual = CombatHud.lerPadroesHud(actor);
    atual.selects[chaveSelect] = String(valor).slice(0, 256);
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

  /** v3.6.0 — Caixa "Nível usado" lembrada por ator (null = máx). */
  static async salvarNivelUsadoPoderHud(actor, valor) {
    const atual = CombatHud.lerPadroesHud(actor);
    // Onda 231: só decimal (idem numeroOu do fluxo) — hex/boolean/
    // array/Symbol não cunha nível nem lança.
    const bruto = typeof valor === "number" ? valor
      : typeof valor === "string" && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(valor.trim())
        ? Number(valor.trim()) : NaN;
    atual.nivelUsadoPoder = Number.isFinite(bruto) && bruto >= 1
      ? Math.min(10, Math.floor(bruto)) : null;
    CombatHud._padroesMemoria.set(CombatHud._chaveAtorHud(actor), atual);
    if (!actor?.setFlag) return { persistiu: false, nivelUsadoPoder: atual.nivelUsadoPoder };
    try {
      await actor.setFlag("shinobi-no-sho", "hudPadroes", atual);
      return { persistiu: true, nivelUsadoPoder: atual.nivelUsadoPoder };
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao salvar nível usado do HUD (fica em memória)", erro);
      return { persistiu: false, nivelUsadoPoder: atual.nivelUsadoPoder };
    }
  }

  /** Instância única aberta (ou null). */
  static instance = null;
  // Onda 69 — geração abrir/fechar: show/close assíncronos obsoletos
  // (seleção trocou no meio do render/flush) não ressuscitam HUD,
  // não desligam o toggle do HUD novo nem trazem órfão p/ frente.
  static _geracaoHud = 0;

  /* --- v2.62.0 — Apresentação persistente (incremento 6) ---
   * Seções recolhidas + cartas minimizadas por ator, em flag
   * "hudApresentacao" {recolhidas, abertas, cartasMinimizadas}.
   * Chave de seção: classe hud-* + título normalizado (ex.:
   * "hud-manobras:manobras"); grupo de Manobras: "manobras:<grupo>"
   * (o texto do h3, como no mapa legado). Sem permissão de escrita
   * na flag, o estado vive em memória nesta sessão — nunca quebra
   * abrir/usar o HUD. */
  static _apresentacaoMemoria = new Map();

  static _chaveAtorHud(actor) {
    try { return actor?.uuid ?? actor?.id ?? "?"; } catch { return "?"; } // onda 231
  }

  /** Onda 112 — memória da sessão (padrões/apresentação) do ator
   * apagado sai dos Maps estáticos: sem isso cada ator que já abriu
   * o HUD ficava retido até recarregar a página. Chave pode ser
   * uuid ou id (ator sem uuid), limpa as duas. */
  static esquecerMemoriaAtor(actor) {
    let chaves = [];
    try { chaves = [actor?.uuid, actor?.id]; } catch { chaves = []; } // onda 231
    for (const chave of chaves) {
      if (!chave) continue;
      CombatHud._padroesMemoria.delete(chave);
      CombatHud._apresentacaoMemoria.delete(chave);
    }
  }

  static sanitizarApresentacaoHud(bruto) {
    // Onda 231: teto de contagem/comprimento (idem hudPadroes) —
    // flag forjada não persiste bloat a cada gravação.
    const lista = (v) => Array.isArray(v)
      ? [...new Set(v.filter((c) => typeof c === "string" && c && c.length <= 256))]
        .slice(0, 256) : [];
    let recolhidas = [], abertas = [], cartas = [];
    try { recolhidas = lista(bruto?.recolhidas); } catch { /* padrão */ }
    try { abertas = lista(bruto?.abertas); } catch { /* padrão */ }
    try { cartas = sanitizarCartasMinimizadasHud(bruto?.cartasMinimizadas); } catch { /* padrão */ }
    return { recolhidas, abertas, cartasMinimizadas: cartas };
  }

  /** Apresentação do ator: memória da sessão (fallback/espelho) ou flag. */
  static lerApresentacaoHud(actor) {
    const chave = CombatHud._chaveAtorHud(actor);
    if (CombatHud._apresentacaoMemoria.has(chave)) {
      return CombatHud.sanitizarApresentacaoHud(CombatHud._apresentacaoMemoria.get(chave));
    }
    let bruto = null;
    try { bruto = actor?.getFlag?.("shinobi-no-sho", "hudApresentacao")
      ?? actor?.flags?.["shinobi-no-sho"]?.hudApresentacao ?? null; } catch { bruto = null; }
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
    // Onda 231: chave fora da faixa do sanitizador não grava.
    if (typeof chaveSecao !== "string" || !chaveSecao || chaveSecao.length > 256)
      return { apresentacao: atual, persistiu: false, recolhida: false };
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
    const arquivo = Object.hasOwn(CombatHud.ICONES_SECAO_HUD, classeSecao ?? "")
      ? CombatHud.ICONES_SECAO_HUD[classeSecao] : "icone-principal.svg"; // onda 133
    return `systems/shinobi-no-sho/assets/design/${arquivo}`;
  }

  // v3.8.0 — Fichário: as abas de ação são as cartas depois do
  // personagem (CARTAS_HUD, fluxo-uso.mjs, fonte única).
  static ABAS_HUD = CARTAS_HUD.slice(1).map(({ id, nome }) => ({ id, nome }));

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
   * Classifica por ação/seção, nunca pelo nome. */
  static divisaoBotaoHud({ acao = "", dataset = {}, secao = "" } = {}) {
    return classificarItemHud({ acao, dataset, secao }).divisao;
  }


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
    impedirSelos: ["parcial"], seguirPasso: ["parcial"],
    laminaChakra: ["parcial"], hadan: ["completa"],
    ejetarReceptaculo: ["completa"]
  };

  /** Custos citados num texto ("Padrão", "Parcial / Movimento",
   * "Ação de Movimento", "Reação") — ids de GRUPOS_ACAO. */
  static custosAcaoDoTexto(texto) {
    const t = CombatHud.normalizarTextoHud(texto);
    if (!t) return [];
    const custos = [];
    // Custo exibido localizado (en: Standard/Movement/…): sem
    // isto, com Foundry em inglês a carta Movimento esvaziava e
    // tudo caía na Padrão (teste ao vivo v3.77.94).
    if (/\b(padrao|standard)\b/.test(t)) custos.push("padrao");
    if (/\b(movimento|movement)\b/.test(t)) custos.push("movimento");
    if (/\b(parcial|partial)\b/.test(t)) custos.push("parcial");
    if (/\b(completa|full)\b/.test(t)) custos.push("completa");
    if (/\b(livre|free)\b/.test(t)) custos.push("livre");
    if (/\b(reacao|reaction)\b/.test(t)) custos.push("reacao");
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
    // Onda 133: acao "constructor" derrubava o Set (não-iterável).
    const custos = new Set(Object.hasOwn(CombatHud.CUSTOS_ACAO_CONHECIDOS_HUD, acao ?? "")
      ? CombatHud.CUSTOS_ACAO_CONHECIDOS_HUD[acao] : []);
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
    const rotulo = CombatHud.normalizarTextoHud(textoBotao);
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

  /** v3.77.300 — atual/max do chip em faixa (teto recursoEspecial
   * 999): cru string/bool quebrava o disabled nos limites e a
   * exibição; só número/string decimal converte, resto é 0. */
  static inteiroRecursoHud(v, teto = 999) {
    const n = typeof v === "number" ? v
      : typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : NaN;
    return Number.isFinite(n) ? Math.min(teto, Math.max(0, Math.trunc(n))) : 0;
  }

  /** v2.62.0 — Recurso extra: Shift+clique ajusta ±5 (clamp no ator). */
  static deltaRecursoHud(delta, shiftKey = false) {
    // Onda 231: botão é ±1 (shift ±5) — dataset forjado não aplica 999.
    const base = delta === 1 || delta === "1" ? 1
      : delta === -1 || delta === "-1" ? -1 : 0;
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
    this._aplicarVistaHud();
  }

  /** v3.8.0 — Clique na aba da carta (transicaoCartaHud): aberta
   * minimiza, minimizada restaura e abre, fechada abre fechando a
   * anterior. Estado por ator em hudApresentacao.cartasMinimizadas;
   * a carta aberta é da sessão (_abaHud). */
  /** Troca de ator: carta minimizada do novo ator não reabre
   * sozinha; estado secundário da sessão não atravessa atores. */
  _reconciliarCartaAtorHud() {
    this._abaHud = reconciliarCartaHud({
      aberta: this._abaHud,
      minimizadas: this._apresentacaoAtual().cartasMinimizadas
    }).aberta;
    this._atributoHud = null;
    this._divisaoHud = {};
    this._subAbaModos = "manobra";
    this._grupoEquipamentoHud = "armas";
    this._detalhesHud = new Map();
    this._scrollPainelHud = null;
    this.queimarCalorias = false;
    this.kuchiyoseEspecie = "";
    this.kuchiyoseQuantidade = 1;
    this._esconderPreviaAcaoHud?.();
    // Onda 147 — anúncio agendado é do ator anterior: sem cancelar,
    // o texto dele era lido na região aria-live do ator novo.
    clearTimeout(this._anuncioTimerHud);
    this._recursosAnunciadosHud = null;
    this._focoAntesRenderHud = null;
    this._travaCliqueHud = null;
    this._avisoGateHud = 0;
  }

  async _alternarCartaHud(cartaId) {
    const actor = this.actor;
    // Onda 133: dataset forjado não monta seletor inválido.
    if (!CARTAS_HUD.some((c) => c.id === cartaId)) return;
    // Onda 126: clique rápido noutra carta invalida esta
    // continuação (foco/anúncio da carta velha não valem).
    const geracao = (this._geracaoCartaHud = (this._geracaoCartaHud ?? 0) + 1);
    this._esconderPreviaAcaoHud?.();
    const base = this._apresentacaoAtual();
    const proximo = transicaoCartaHud(
      { aberta: this._abaHud, minimizadas: base.cartasMinimizadas }, cartaId);
    this._abaHud = proximo.aberta;
    this._atributoHud = null;
    await CombatHud.salvarApresentacaoHud(this.actor,
      { ...base, cartasMinimizadas: proximo.minimizadas });
    if (this._abaHud) {
      const partes = CombatHud.partesDaAbaHud(this._abaHud, {
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        ehMestre: !!globalThis.game?.user?.isGM });
      const faltam = partes.filter((id) => !this._partesMontadasHud?.has(id));
      if (faltam.length) { await this.render({ parts: faltam }); }
      else this._aplicarVistaHud();
    } else this._aplicarVistaHud();
    // Onda 110 — ator trocou durante os awaits: foco/anúncio da
    // carta antiga não valem p/ o ator novo. E não rouba o foco
    // de quem já clicou noutro controle enquanto salvava/renderizava.
    if (this.actor !== actor) return;
    if (geracao !== this._geracaoCartaHud) return;
    const ativo = globalThis.document?.activeElement;
    if (!ativo || ativo === globalThis.document?.body
      || ativo.dataset?.cartaAba === cartaId) {
      const alvoAbaHud = this.element?.querySelector(`[data-carta-aba="${cartaId}"]`);
      // Frente 3 R7 — aba focada é a entrada do roving: minimizar
      // carta não-1ª (clique/Escape) deixava o foco em tabindex=-1.
      for (const x of this.element?.querySelectorAll("[data-carta-aba]") ?? [])
        x.tabIndex = x === alvoAbaHud ? 0 : -1;
      alvoAbaHud?.focus?.();
    }
    const carta = CARTAS_HUD.find((c) => c.id === cartaId);
    if (carta) this._anunciarHud(locHud(this._abaHud === cartaId
      ? "SHINOBI.Loc.CartaAbertaAnuncio" : "SHINOBI.Loc.CartaMinimizadaAnuncio",
      this._abaHud === cartaId ? "Carta {nome} aberta" : "Carta {nome} minimizada")
      .replace("{nome}", nomeCartaHud(carta)));
  }

  /** v3.11.0 — Anúncio discreto p/ leitor de tela (aria-live polite):
   * coalesce rajadas em 500ms p/ não virar spam (dano/gasto em série
   * anuncia só o estado final). */
  _anunciarHud(texto) {
    if (!texto) return;
    clearTimeout(this._anuncioTimerHud);
    this._anuncioTimerHud = setTimeout(() => {
      // Onda 99 — região re-buscada no disparo (re-render pode ter
      // trocado o nó; anunciar no destacado era silêncio) e limpa
      // antes de escrever: texto igual ao anterior também anuncia
      // (a guarda !== engolia a repetição legítima).
      const regiao = this.element?.querySelector(".hud-anuncio");
      if (!regiao) return;
      regiao.textContent = "";
      regiao.textContent = texto;
    }, 500);
  }

  /**
   * v2.62.0 — Aplica a apresentação ao DOM (cada render, inclusive
   * parcial): ícone + botão recolher/expandir em cada h2 de seção (exceto
   * recursos/nome e turno), conteúdo recolhido por classe,
   * grupos h3 de Manobras.
   */
  /** Onda 135 — disclosure recolher seção/grupo aponta p/ os
   * irmãos que ele esconde (aria-controls, como a ficha na
   * onda 114); id estável por chave, sem reusar id alheio. */
  _ligarControlesRecolherHud(botao, irmaos, prefixo) {
    const base = `shinobi-hud-${prefixo}-${String(botao.dataset.chave ?? prefixo)
      .replace(/[^a-zA-Z0-9_-]/g, "-")}`;
    const ids = irmaos.map((irmao, i) => {
      if (!irmao.id) irmao.id = `${base}-${i}`;
      return irmao.id;
    });
    if (ids.length) botao.setAttribute("aria-controls", ids.join(" "));
    else botao.removeAttribute?.("aria-controls");
  }

  /** Onda 135 — tabpanel do HUD nomeado pela subaba ativa
   * (aria-labelledby), não por rótulo genérico; sem aba com
   * id, volta ao genérico. */
  _rotularPainelHud(abaAtiva) {
    const painel = this.element?.querySelector(".hud-painel-rolavel");
    if (!painel) return;
    if (abaAtiva?.id) {
      painel.setAttribute("aria-labelledby", abaAtiva.id);
      painel.removeAttribute?.("aria-label");
    } else {
      painel.removeAttribute?.("aria-labelledby");
      painel.setAttribute("aria-label", locHud("SHINOBI.Hud.AcoesPersonagem", "Ações do personagem"));
    }
  }

  _ligarApresentacaoHud() {
    const el = this.element;
    if (!el) return;
    const apres = this._apresentacaoAtual();
    const recolhidas = new Set(apres.recolhidas);
    const abertas = new Set(apres.abertas);
    const loc = (k, padrao) => { const v = game.i18n?.localize?.(k); return v && v !== k ? v : padrao; };
    for (const secao of el.querySelectorAll("section")) {
      if (secao.classList.contains("window-content")) continue;
      if (secao.classList.contains("hud-recursos")) continue;
      if (secao.classList.contains("hud-carta")) continue;
      const titulo = secao.querySelector(":scope > h2");
      if (!titulo) continue;
      const classe = String(secao.className ?? "").split(/\s+/)
        .find((c) => c.startsWith("hud-")) ?? "hud-secao";
      const nome = (secao.getAttribute?.("aria-label")
        || (titulo.textContent ?? "").replace(/[▾▸]/g, "")).trim();
      const chave = `${classe}:${CombatHud.normalizarTextoHud(nome)}`;
      secao.dataset.snsSecaoChave = chave;
      // Frente 3 R2 — seção do painel do fichário não recolhe: a
      // carta/subaba já é o filtro, e o h2 dela é título oculto
      // (aba diz o nome) — recolhida por padrão, o conteúdo sumia
      // com o botão de expandir dentro do h2 display:none, sem
      // caminho de volta p/ ator sem 'abertas' persistido. Só
      // Rolagens (carta Personagem, h2 visível) mantém o recolher.
      const secaoDoPainel = classe !== "hud-rolagens";
      if (secaoDoPainel) {
        titulo.querySelector(".hud-secao-alternar")?.remove();
        for (let irmao = titulo.nextElementSibling; irmao;
          irmao = irmao.nextElementSibling)
          irmao.classList.remove("hud-recolhido-conteudo");
        continue;
      }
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
        titulo.appendChild(botao);
      }
      this._ligar(botao, "click", (event) => {
        event.preventDefault();
        void this._alternarRecolhida(botao.dataset.chave, botao.dataset.padraoRecolhida === "1");
      });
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
      const irmaos = [];
      for (let irmao = titulo.nextElementSibling; irmao; irmao = irmao.nextElementSibling) {
        irmaos.push(irmao);
        if (recolhida) irmao.classList.add("hud-recolhido-conteudo");
        else irmao.classList.remove("hud-recolhido-conteudo");
      }
      this._ligarControlesRecolherHud(botao, irmaos, "secao");
    }
    this._ligarColapsoManobras(apres);
    this._restaurarDetalhesHud();
  }

  /** v2.64.1 — <details> do HUD mantêm aberto/fechado entre
   * renders: gravar flag no ator re-renderiza e voltava ao padrão. */
  _restaurarDetalhesHud() {
    const el = this.element;
    if (!el) return;
    this._detalhesHud ??= new Map();
    const ordinais = new Map();
    for (const det of el.querySelectorAll("details")) {
      // Onda 216 — contagem do summary ("(3 ações)") é exibição,
      // não identidade: aprender/remover efeito fechava o grupo.
      const resumo = det.querySelector(":scope > summary")?.textContent?.trim()
        .replace(/\s*\(\d+[^)]*\)\s*$/, "");
      if (!resumo) continue;
      const ancestral = det.closest("[data-poder-id], [data-origem], [data-item-id], section");
      const origem = ancestral?.dataset?.poderId ?? ancestral?.dataset?.origem
        ?? ancestral?.dataset?.itemId ?? det.closest("section")?.className ?? "";
      const base = `${origem}|${resumo}`;
      const ordinal = ordinais.get(base) ?? 0;
      ordinais.set(base, ordinal + 1);
      const chaveDetalheHud = `${base}|${ordinal}`;
      const chave = chaveDetalheHud;
      if (this._detalhesHud.has(chave)) det.open = this._detalhesHud.get(chave);
      det.dataset.snsDetalheChave = chave;
      this._ligar(det, "toggle", () => {
        this._detalhesHud.set(det.dataset.snsDetalheChave, det.open);
      }, { chave: "detalhe-restaurar" });
    }
  }

  /**
   * Grupos h3 de Manobras na mesma persistência (chave
   * "manobras:<grupo>"). Mantém o hidden nos irmãos do v2.41.0.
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
        titulo.appendChild(botao);
      }
      this._ligar(botao, "click", (event) => {
        event.preventDefault();
        void this._alternarRecolhida(`manobras:${titulo.dataset.grupo}`);
      });
      botao.dataset.chave = `manobras:${grupo}`;
      const recolhido = recolhidas.has(`manobras:${grupo}`);
      const irmaos = [];
      for (let irmao = titulo.nextElementSibling;
        irmao && irmao.tagName !== "H3"; irmao = irmao.nextElementSibling) {
        irmaos.push(irmao);
        irmao.hidden = recolhido;
        irmao.classList.toggle("hud-recolhido-conteudo", recolhido);
      }
      this._ligarControlesRecolherHud(botao, irmaos, "grupo");
      botao.textContent = recolhido ? "▸" : "▾";
      botao.setAttribute("aria-expanded", recolhido ? "false" : "true");
      const rotulo = loc(recolhido ? "SHINOBI.ExpandirSecao" : "SHINOBI.RecolherSecao",
        recolhido ? "Expandir seção" : "Recolher seção");
      botao.setAttribute("aria-label", `${rotulo}: ${grupo}`);
      botao.title = botao.getAttribute("aria-label");
    }
  }

  /**
   * v2.26.2 — Id do ator cujo HUD foi dispensado manualmente (fechado
   * com o token selecionado): não reabre enquanto o token continuar
   * selecionado; só reabre na próxima mudança de seleção. A abertura
   * manual (botão "HUD de Combate") sempre vale e limpa o estado.
   */
  // Onda 69 — identidade uuid+token (não actor.id): dispensar o
  // HUD de um token não bloqueia o irmão do mesmo ator.
  static dispensadoPara = null;
  static _chaveDispensadoHud(actor, tokenId = null) {
    const uuid = actor?.uuid ?? actor?.id ?? null;
    return uuid ? `${uuid}|${tokenId ?? actor?.token?.id ?? ""}` : null;
  }

  /** Actor exibido no HUD (o do token controlado, em geral). */
  actor = null;

  /** v3.8.0 — Carta aberta do fichário (id de CARTAS_HUD ou null
   * quando a aberta foi minimizada); atributo é sub-estado da
   * carta Personagem. */
  _abaHud = "padrao";
  _atributoHud = null;
  /** v2.68.0 — partes já montadas (só a carta aberta monta). */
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
  // Onda 58 — campos que o HUD mudou desde a última gravação: o
  // save mescla SÓ eles na flag relida, sem atropelar o que o
  // início de turno gravou (ultimoTurnoProcessado etc.).
  _estadoSujo = new Set();
  get _est() { return this._estado ??= estadoCombatePadrao(); }
  get _ultimaRodada() { return this._est.round; }
  set _ultimaRodada(v) { this._est.round = v; this._agendarSalvarEstado("round"); }
  get alvosLocalizados() {
    if (!this._alvosSet) {
      this._alvosSet = new Set(this._est.alvosLocalizados ?? []);
      const hud = this, conjunto = this._alvosSet;
      const sincronizar = () => { hud._estado.alvosLocalizados = [...conjunto]; hud._agendarSalvarEstado("alvosLocalizados"); };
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
    this._agendarSalvarEstado("alvosLocalizados");
  }
  get kawarimiUsado() { return this._est.kawarimiUsado; }
  set kawarimiUsado(v) { this._est.kawarimiUsado = v; this._agendarSalvarEstado("kawarimiUsado"); }
  get hachimonUsosNaCena() { return this._est.hachimonUsosNaCena; }
  set hachimonUsosNaCena(v) { this._est.hachimonUsosNaCena = v; this._agendarSalvarEstado("hachimonUsosNaCena"); }
  get hachimonFechadoEm() { return this._est.hachimonFechadoEm; }
  set hachimonFechadoEm(v) { this._est.hachimonFechadoEm = v; this._agendarSalvarEstado("hachimonFechadoEm"); }
  get recargasRapidas() { return this._est.recargasRapidas; }
  set recargasRapidas(v) { this._est.recargasRapidas = v; this._agendarSalvarEstado("recargasRapidas"); }
  get utilitaristaUsado() { return this._est.utilitaristaUsado; }
  set utilitaristaUsado(v) { this._est.utilitaristaUsado = v; this._agendarSalvarEstado("utilitaristaUsado"); }
  get ataqueOportunoUsado() { return this._est.ataqueOportunoUsado; }
  set ataqueOportunoUsado(v) { this._est.ataqueOportunoUsado = v; this._agendarSalvarEstado("ataqueOportunoUsado"); }
  get fintarUsada() { return this._est.fintarUsada; }
  set fintarUsada(v) { this._est.fintarUsada = v; this._agendarSalvarEstado("fintarUsada"); }
  get modoInvestida() { return this._est.modoInvestida; }
  set modoInvestida(v) { this._est.modoInvestida = v; this._agendarSalvarEstado("modoInvestida"); }
  get penalidadeInvestida() { return this._est.penalidadeInvestida; }
  set penalidadeInvestida(v) { this._est.penalidadeInvestida = v; this._agendarSalvarEstado("penalidadeInvestida"); }
  get danoNaoLetal() { return this._est.danoNaoLetal; }
  set danoNaoLetal(v) { this._est.danoNaoLetal = v === true; this._agendarSalvarEstado("danoNaoLetal"); }
  get concentracaoEremita() { return this._est.concentracaoEremita; }
  set concentracaoEremita(v) { this._est.concentracaoEremita = v; this._agendarSalvarEstado("concentracaoEremita"); }
  get concentracaoEremitaApos() { return this._est.concentracaoEremitaApos; }
  set concentracaoEremitaApos(v) { this._est.concentracaoEremitaApos = v; this._agendarSalvarEstado("concentracaoEremitaApos"); }

  _agendarSalvarEstado(chaves = null) {
    if (!this.actor) return;
    // Sem chave nomeada = mutação direta ampla (rodada/cena): tudo sujo.
    for (const k of chaves === null ? Object.keys(this._est)
      : Array.isArray(chaves) ? chaves : [chaves]) this._estadoSujo.add(k);
    this._estadoPendente = this._estadoSujo.size > 0;
    this._estadoGeracao = (this._estadoGeracao ?? 0) + 1;
    clearTimeout(this._salvarEstadoTimer);
    this._salvarEstadoTimer = setTimeout(() => { void this._salvarEstado(); }, 200);
  }
  _parcialEstadoSujo() {
    const parcial = {};
    for (const k of this._estadoSujo)
      parcial[k] = Array.isArray(this._estado[k]) ? [...this._estado[k]] : this._estado[k];
    return parcial;
  }
  async _salvarEstado() {
    // v3.3.0 — pendente só limpa DEPOIS de gravar. Onda 58 — grava
    // mesclando só os campos sujos na flag relida (fila por ator em
    // estado-combate); campo que mudou durante a gravação continua
    // sujo, e o retorno mesclado atualiza os campos limpos locais.
    if (!this.actor) { this._estadoPendente = false; this._estadoSujo.clear(); return; }
    if (!this._estadoSujo.size) { this._estadoPendente = false; return; }
    const actor = this.actor, parcial = this._parcialEstadoSujo();
    const gravou = await gravarEstadoCombate(actor, parcial, { mesclar: true });
    if (!gravou || this.actor !== actor) return;
    for (const k of Object.keys(parcial))
      if (JSON.stringify(this._estado[k]) === JSON.stringify(parcial[k])) this._estadoSujo.delete(k);
    for (const k of Object.keys(gravou))
      if (!this._estadoSujo.has(k)) this._estado[k] = gravou[k];
    if (!this._estadoSujo.has("alvosLocalizados")) this._alvosSet = null;
    this._estadoPendente = this._estadoSujo.size > 0;
  }
  /** Grava já o estado pendente do ator atual antes de trocar:
   * o timer de 200 ms não pode gravar o estado do próximo ator
   * nem perder o anterior. Mescla só os campos sujos. */
  _flushEstadoAnteriorHud() {
    clearTimeout(this._salvarEstadoTimer);
    if (!this.actor || !this._estadoPendente) return;
    const actor = this.actor, parcial = this._parcialEstadoSujo();
    this._estadoSujo.clear();
    this._estadoPendente = false;
    void gravarEstadoCombate(actor, parcial, { mesclar: true }).then((gravou) => {
      if (!gravou) ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifHudEstadoNaoGravado"));
    });
  }
  /** Onda 152: estado gravado depois de await pertence ao ator
   * do CLIQUE: trocar de token no meio trocava _estado (setActor)
   * e o write caía no ator novo exibido, salvo na flag dele.
   * Exibido = setter normal (debounce); trocou = mescla direto
   * na flag do dono, sem tocar o estado exibido. */
  _marcarEstadoHud(actor, parcial) {
    if (!actor) return;
    if (this.actor === actor) { for (const [k, v] of Object.entries(parcial)) this[k] = v; return; }
    void gravarEstadoCombate(actor, parcial, { mesclar: true });
  }
  _carregarEstado() {
    this._estado = lerEstadoCombate(this.actor);
    this._alvosSet = null;
    this._estadoSujo.clear();
    this._estadoPendente = false;
    const combate = globalThis.game?.combat ?? null;
    if (combate?.active && (this._estado.combatId !== combate.id || this._estado.round !== combate.round)) {
      resetarRodadaEstado(this._estado, combate.round, combate.id);
      this._agendarSalvarEstado(["combatId", "round", "recargasRapidas", "utilitaristaUsado",
        "ataqueOportunoUsado", "fintarUsada", "modoInvestida", "alvosLocalizados"]);
    }
  }
  /** Outro cliente/turno gravou a flag: relê adotando tudo, menos
   * os campos sujos ainda não gravados deste HUD. */
  _sincronizarEstadoDaFlag() {
    if (!this.actor) return;
    const daFlag = lerEstadoCombate(this.actor);
    let mudou = false;
    for (const k of Object.keys(daFlag)) {
      if (this._estadoSujo.has(k)) continue;
      if (JSON.stringify(daFlag[k]) !== JSON.stringify(this._estado[k])) {
        this._estado[k] = daFlag[k]; mudou = true;
      }
    }
    if (mudou && !this._estadoSujo.has("alvosLocalizados")) this._alvosSet = null;
  }

  /** v2.20.0 — "Queimar calorias" (Corpulência, LB p. 150–151): pagar o custo de chakra da técnica em Vitalidade (2 Vit = 1 chakra). Escolha da sessão; o débito vive em ShinobiItem.usar(). */
  queimarCalorias = false;

  /** Escolha transitória da parte Kuchiyose (espécie/quantidade a invocar) — não é dado da ficha, só da sessão. */
  kuchiyoseEspecie = "";
  kuchiyoseQuantidade = 1;

  /** v3.8.4 — Token órfão não abre HUD: ator base apagado
   * (document.actorId fora de game.actors), vinculado ou não —
   * o ActorDelta do não-vinculado mantém token.actor completo
   * mesmo sem o base (teste v3.8.3). Sintético válido tem o
   * base em game.actors; sem actorId (compendium) não barra. */
  static atorDoTokenValido(token) {
    try { // onda 231: token/actors hostil não derruba o hook
      const ator = token?.actor ?? null;
      if (!(ator instanceof ShinobiActor)) return null;
      const actorId = token?.document?.actorId ?? token?.actorId ?? null;
      const actors = globalThis.game?.actors;
      if (actorId && actors && typeof actors.has === "function" && !actors.has(actorId)) return null;
      return ator;
    } catch { return null; }
  }

  /** v3.8.4 — Abrir o HUD abre carta, não só a faixa de abas:
   * carta minimizada lembrada não deixa a primeira abertura
   * colapsada (2 cliques p/ fechar a faixa, teste v3.8.3). */
  async _garantirCartaAbertaHud() {
    const base = this._apresentacaoAtual();
    if (this._abaHud && !base.cartasMinimizadas.includes(this._abaHud)) return false;
    this._abaHud = this._abaHud ?? "padrao";
    if (base.cartasMinimizadas.includes(this._abaHud)) {
      await CombatHud.salvarApresentacaoHud(this.actor, { ...base,
        cartasMinimizadas: base.cartasMinimizadas.filter((c) => c !== this._abaHud) });
    }
    return true;
  }

  /** v3.8.4 — Sidebar recolheu/expandiu: recentraliza na área
   * útil nova (hook collapseSidebar, main.mjs). */
  static recentralizarHud() {
    const hud = CombatHud.instance;
    if (!hud?.rendered || hud.minimized) return;
    const posicao = CombatHud._posicaoFicharioHud();
    if (posicao) hud.setPosition(posicao);
  }

  static async show(actor, { token } = {}) {
    const geracao = ++CombatHud._geracaoHud;
    // Abertura manual sempre vale (limpa o "dispensado").
    CombatHud.dispensadoPara = null;
    const posicao = CombatHud._posicaoFicharioHud();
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
      const hudAtual = CombatHud.instance;
      hudAtual.setActor(actor, token);
      const abriuCarta = await hudAtual._garantirCartaAbertaHud();
      if (geracao !== CombatHud._geracaoHud) return CombatHud.instance;
      if (abriuCarta && hudAtual.rendered) await hudAtual.render();
      if (geracao !== CombatHud._geracaoHud) return CombatHud.instance;
      // Minimizado não volta só com bringToFront: restaura antes
      // de posicionar (clamp pula janela minimizada).
      try { await hudAtual.maximize?.(); } catch { /* já maximizado */ }
      if (geracao !== CombatHud._geracaoHud) return CombatHud.instance;
      if (posicao) hudAtual.setPosition(posicao);
      hudAtual.bringToFront();
      CombatHud._garantirNaTela(hudAtual);
      CombatHud._sincronizarControleCena(true);
      return hudAtual;
    }
    const hud = new CombatHud();
    hud.setActor(actor, token);
    await hud._garantirCartaAbertaHud();
    // Onda 152: 2º show durante o await já criou/renderizou a
    // instância vigente; virar instance aqui sobrescrevia com
    // esta órfã (fechada logo abaixo) e o HUD visível ficava
    // sem instância registrada.
    if (geracao !== CombatHud._geracaoHud) return CombatHud.instance;
    CombatHud.instance = hud;
    try {
      // v2.40.3 — Renderizar ANTES de posicionar: setPosition numa
      // janela ainda sem elemento faz o núcleo ler `style` de
      // undefined ("Cannot read properties of undefined (reading
      // 'style')", reteste ao vivo da v2.40.2 — o HUD não abria nem
      // pela seleção do token nem pelo botão lateral). A posição
      // perto do token entra depois que o elemento existe.
      await hud.render({ force: true });
      if (geracao !== CombatHud._geracaoHud) {
        // Supersedido no meio do render: fecha o órfão sem tocar
        // na instância/toggle atuais.
        try { await hud.close({ pelaSelecao: true, _geracaoObsoleta: true }); } catch { /* já fechado */ }
        return CombatHud.instance;
      }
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
    let tokens = null;
    try { tokens = controls?.tokens; } catch { return null; } // onda 231
    if (!tokens || typeof tokens !== "object") return null;
    try { tokens.tools ??= {}; } catch { return null; }
    if (!tokens.tools || typeof tokens.tools !== "object" || Array.isArray(tokens.tools))
      return null;
    const ferramenta = {
      name: CombatHud.NOME_FERRAMENTA_CENA,
      title: "SHINOBI.Hud.ControleCena",
      icon: "fa-solid fa-user-ninja",
      order: Object.keys(tokens.tools).length,
      toggle: true,
      active: !!CombatHud.instance?.rendered,
      onChange: (_event, ativo) => { void CombatHud.alternarPeloControleCena(ativo); }
    };
    try { tokens.tools[CombatHud.NOME_FERRAMENTA_CENA] = ferramenta; }
    catch { return null; } // onda 231: tools congelado não derruba controles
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
    const querAbrir = !CombatHud.instance?.rendered || !CombatHud.instance?._abaHud;
    if (!querAbrir) {
      if (CombatHud.instance) await CombatHud.instance.close();
      else CombatHud._sincronizarControleCena(false);
      return false;
    }
    let controlados = [];
    try { controlados = [...(globalThis.canvas?.tokens?.controlled ?? [])]; }
    catch { controlados = []; } // onda 231
    const token = controlados.find((t) => CombatHud.atorDoTokenValido(t)) ?? null;
    if (!token) {
      if (CombatHud.instance?.rendered) { await CombatHud.instance.close(); return false; }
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

  // Onda 106 — registro de ciclo de vida idempotente e isolado:
  // CombatHud é API pública (macro pode chamar de novo) e registrar
  // 2× duplicava hook/keybinding; registro que lança (conflito no
  // núcleo) não pode derrubar o init/ready inteiro. Falhou, a
  // marca não fica e a retentativa vale.
  static _atalhoRegistrado = false;
  static _hotbarDropRegistrado = false;

  /** v2.57.0 — Atalho registrável (Configure Controls): Alt+H abre/fecha. */
  static registrarAtalho() {
    if (CombatHud._atalhoRegistrado) return true;
    if (!globalThis.game?.keybindings?.register) return false;
    try {
      game.keybindings.register("shinobi-no-sho", "toggleCombatHud", {
        name: "SHINOBI.Hud.AtalhoNome",
        hint: "SHINOBI.Hud.AtalhoNota",
        editable: [{ key: "KeyH", modifiers: ["Alt"] }],
        onDown: () => {
          void CombatHud.alternarPorAtalho().catch((erro) =>
            console.warn("Shinobi no Sho | atalho do HUD falhou", erro));
          return true;
        },
        restricted: false,
        precedence: globalThis.CONST?.KEYBINDING_PRECEDENCE?.NORMAL
      });
    } catch (erro) {
      console.warn("Shinobi no Sho | atalho do HUD não registrado", erro);
      return false;
    }
    CombatHud._atalhoRegistrado = true;
    return true;
  }

  static async alternarPorAtalho() {
    return CombatHud.alternarPeloControleCena(!CombatHud.instance?.rendered);
  }

  /** Ações do HUD que podem virar macro sem depender de formulário aberto. */
  static ACOES_HOTBAR = new Set([
    "atacarArma", "atacarCC", "atacarCD", "atacarArmaNaturalJuuinka", "fintar", "manobraEspecial",
    "modo", "usarJutsu", "usarEfeitoClaHijutsu",
    "usarEfeitoPk", "usarEfeitoTamanho", "usarAptidaoCombate",
    "mirarApurada", "refazerIniciativa", "cambalhota",
    "dispararArmaFogo", "recarregarArmaFogo", "usarFerramenta",
    "defenderEsquiva", "defenderBloqueio", "defenderAntecipar", "defenderEsquivaRisco",
    "usarKawarimi", "rollAtributo", "rollPericia",
    "rollHabilidade", "rollSocial",
    "lutarDefensiva", "defesaTotal", "danoNaoLetal", "equiparArmaHud", "abrirItemHud"
  ]);

  static payloadAcaoHotbar({ actor, item = null, acao, dataset = {}, label = "", img = "" } = {}) {
    // Onda 231: só escalar/texto — getter hostil não lança nem polui.
    const texto = (v) => { try { return typeof v === "string" ? v : ""; } catch { return ""; } };
    let actorUuid = "";
    try { actorUuid = texto(actor?.uuid); } catch { actorUuid = ""; }
    if (!actorUuid || !CombatHud.ACOES_HOTBAR.has(acao)) return null;
    const dados = {};
    let chaves = [];
    try { chaves = dataset && typeof dataset === "object" ? Object.keys(dataset) : []; }
    catch { chaves = []; }
    for (const k of chaves) {
      if (k === "action" || ["__proto__", "constructor", "prototype"].includes(k)) continue;
      let v;
      try { v = dataset[k]; } catch { continue; }
      if (["string", "number", "boolean"].includes(typeof v)) dados[k] = String(v);
    }
    let itemUuid = null, itemNome = "", itemImg = "", actorImg = "";
    try { itemUuid = texto(item?.uuid) || null; itemNome = texto(item?.name);
      itemImg = texto(item?.img); actorImg = texto(actor?.img); } catch { /* padrão */ }
    return {
      type: "ShinobiHudAction", actorUuid,
      itemUuid, acao, dataset: dados,
      label: texto(label) || itemNome || acao, img: texto(img) || itemImg || actorImg
    };
  }

  static async executarAcaoHotbar(payload = {}) {
    // Onda 231: payload de macro editável/forjado avisa, não lança.
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) payload = {};
    let actor = null;
    try {
      actor = typeof payload.actorUuid === "string" && payload.actorUuid
        && typeof globalThis.fromUuid === "function"
        ? await globalThis.fromUuid(payload.actorUuid) : null;
    } catch { actor = null; }
    if (!actor || !CombatHud.ACOES_HOTBAR.has(payload.acao)) {
      ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarInvalida")
        ?? "A macro do HUD não encontrou o personagem ou a ação. Arraste a ação do HUD de novo para criar outra macro.");
      return false;
    }
    if (payload.itemUuid) {
      let item = null;
      try {
        item = typeof payload.itemUuid === "string"
          && typeof globalThis.fromUuid === "function"
          ? await globalThis.fromUuid(payload.itemUuid) : null;
      } catch { item = null; }
      if (!item || item.parent?.id !== actor.id) {
        ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarItemAusente")
          ?? "O item desta macro não está mais no personagem. Apague a macro ou arraste o item de volta para o personagem e crie a macro de novo.");
        return false;
      }
    }
    // v3.3.0 — macro/hotbar também respeita o gate dono/mestre.
    if (!podeControlarHud(actor, globalThis.game?.user)) {
      ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifSemControleMacro"));
      return false;
    }
    const token = (globalThis.canvas?.tokens?.controlled ?? [])
      .find((t) => t?.actor?.id === actor.id) ?? null;
    const hud = await CombatHud.show(actor, { token });
    const handler = CombatHud.DEFAULT_OPTIONS.actions[payload.acao];
    const datasetMacro = payload.dataset && typeof payload.dataset === "object"
      && !Array.isArray(payload.dataset) ? payload.dataset : {};
    const target = {
      dataset: { ...datasetMacro, action: payload.acao },
      closest: () => null, querySelector: () => null
    };
    try {
      await handler.call(hud, { shiftKey: false, semDialogoUso: !!payload.rapido, preventDefault() {} }, target);
    } catch { return false; } // onda 231: handler já avisou (comAviso)
    return true;
  }

  /** Normaliza texto p/ chave/custo: sem acento, sem caixa. */
  static normalizarTextoHud(texto) {
    return String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/\s+/g, " ").trim();
  }

  static _itemPorIdHud(actor, itemId) {
    if (!actor || !itemId) return null;
    return actor.items?.get?.(itemId)
      ?? [...(actor.items ?? [])].find((i) => i.id === itemId) ?? null;
  }

  static async criarMacroHotbar(data, slot) {
    if (!data || typeof data !== "object") return null; // onda 231
    let payload = data?.type === "ShinobiHudAction" ? data : null;
    if (!payload && data?.type === "Item" && typeof data.uuid === "string"
      && /^Actor\./.test(data.uuid)) {
      const item = typeof globalThis.fromUuid === "function"
        ? await globalThis.fromUuid(data.uuid) : null;
      if (item?.parent) payload = CombatHud.payloadAcaoHotbar({
        actor: item.parent, item, acao: "usarJutsu",
        dataset: { itemId: item.id }, label: item.name
      });
    }
    if (!payload || typeof payload !== "object") return null;
    // Onda 231: payload direto do drop também só com tipos sãos.
    if (typeof payload.label !== "string") payload = { ...payload, label: "Ação do HUD" };
    if (typeof payload.img !== "string") payload = { ...payload, img: "" };
    let command;
    try {
      command = `await game.system.shinobi.CombatHud.executarAcaoHotbar(${JSON.stringify(payload)});`;
    } catch { return null; }
    // v3.54.0 (Onda 45): identidade pelo comando (ids do payload);
    // renomear a macro não duplica — nome é só exibição.
    let macro = [...(globalThis.game?.macros ?? [])]
      .find((m) => m.command === command);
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
    if (CombatHud._hotbarDropRegistrado) return true;
    if (!globalThis.Hooks?.on) return false;
    try {
    Hooks.on("hotbarDrop", (_bar, data, slot) => {
      const nosso = data?.type === "ShinobiHudAction"
        || (data?.type === "Item" && /^Actor\./.test(data.uuid ?? ""));
      if (!nosso) return true;
      void CombatHud.criarMacroHotbar(data, slot).catch((erro) => {
        console.error("Shinobi no Sho | Falha ao criar macro do HUD", erro);
        ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarFalha")
          ?? "Não consegui criar a macro na hotbar — tente de novo arrastando a ação do HUD.");
      });
      return false;
    });
    } catch (erro) {
      console.warn("Shinobi no Sho | hotbarDrop não registrado", erro);
      return false;
    }
    CombatHud._hotbarDropRegistrado = true;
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

  /** v3.8.2 — Posição fixa do fichário (protótipo): embaixo,
   * centrada na área útil sem sidebar. Sem ambiente (teste),
   * null e vale o DEFAULT_OPTIONS. */
  static _posicaoFicharioHud() {
    const ambiente = ambienteJanela();
    return ambiente ? posicaoFicharioHud(areaUtilJanela(ambiente)) : null;
  }

  /**
   * v2.26.2 — Abre/fecha/troca o HUD com a seleção do token (hook
   * controlToken, em main.mjs): selecionar um token shinobi abre o
   * HUD para ele; selecionar outro troca o ator; desselecionar fecha.
   * Fechar manualmente com o token selecionado dispensa o HUD para
   * aquele ator até a próxima mudança de seleção (ver close()).
   */
  static async sincronizarSelecao(token, controlled) {
    const ator = CombatHud.atorDoTokenValido(token) ?? token?.actor ?? null;
    if (controlled && CombatHud.atorDoTokenValido(token)) {
      if (CombatHud.dispensadoPara === CombatHud._chaveDispensadoHud(ator, token?.id ?? token?.document?.id)) return;
      const tokenIdSel = token?.id ?? token?.document?.id ?? null;
      if (CombatHud.instance?.actor?.uuid && CombatHud.instance.actor.uuid === ator.uuid
        && CombatHud.instance._tokenId === tokenIdSel) return;
      await CombatHud.show(ator, { token });
      return;
    }
    if (!controlled) {
      // v2.26.2 — a seleção mudou (o token foi desselecionado): o
      // "dispensado" daquele ator deixa de valer — na próxima seleção
      // o HUD reabre. Sem isso, um fechar manual bloqueava o HUD
      // para sempre naquele ator.
      if (CombatHud.dispensadoPara === CombatHud._chaveDispensadoHud(ator, token?.id ?? token?.document?.id)) CombatHud.dispensadoPara = null;
      if (!CombatHud.instance) return;
      const atual = CombatHud.instance.actor;
      if (!atual || atual.uuid !== ator?.uuid
        || (CombatHud.instance._tokenId
          && CombatHud.instance._tokenId !== (token?.id ?? token?.document?.id ?? null))) return;
      const outro = (globalThis.canvas?.tokens?.controlled ?? []).find((t) => CombatHud.atorDoTokenValido(t)
        && (t.actor.uuid !== ator?.uuid || (t.id ?? t.document?.id) !== (token?.id ?? token?.document?.id)));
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
    // Onda 69 — atualização do ator base (sem token) não adota a
    // instância base sobre a sintética exibida; e sintético não
    // sequestra HUD aberto pelo ator base (sem token).
    if (!tokenAtualizado && this._tokenId) return false;
    if (tokenAtualizado && !this._tokenId && actor.uuid !== this.actor.uuid) return false;
    if (actor.uuid && this.actor.uuid && actor.uuid !== this.actor.uuid) {
      this._flushEstadoAnteriorHud();
      this.actor = actor;
      this._tokenId = tokenAtualizado;
      this._reconciliarCartaAtorHud();
      this._partesMontadasHud = new Set();
      this._esconderSecoesObsoletasHud();
      this._carregarEstado();
    }
    return true;
  }

  setActor(actor, token = null) {
    const chaveAtor = (a) => a?.uuid ?? a?.id ?? null;
    const trocouAtor = chaveAtor(actor) !== chaveAtor(this.actor);
    if (trocouAtor) this._flushEstadoAnteriorHud();
    this.actor = actor ?? null;
    if (trocouAtor) {
      this._reconciliarCartaAtorHud();
      this._carregarEstado();
      // DOM montado é do ator anterior — desregistra as partes (a
      // próxima vista re-renderiza em vez de reusar botão obsoleto)
      // e esconde já as seções carimbadas com outro ator. A caixa
      // de nível é recarimbada/recarregada em _aplicarFicharioHud.
      this._partesMontadasHud = new Set();
      this._esconderSecoesObsoletasHud();
    }
    this._tokenId = token?.id ?? token?.document?.id ?? actor?.token?.id ?? null;
    if (this.rendered) this.render();
  }

  /** Chave do ator p/ carimbar seção montada (uuid; id de reserva). */
  _chaveAtorDomHud() {
    return this.actor?.uuid ?? this.actor?.id ?? null;
  }

  /** Seção do DOM está obsoleta? (de outro ator) */
  _secaoObsoletaDomHud(secao) {
    if (!secao || secao.classList?.contains("window-content")) return false;
    return secaoObsoletaHud({
      parte: secao.dataset?.snsParteHud ?? parteHudDaSecao(secao.className ?? ""),
      atorSecao: secao.dataset?.snsAtorHud ?? null,
      atorAtual: this._chaveAtorDomHud()
    });
  }

  /** Esconde seções obsoletas (botão de outro ator nunca aparece). */
  _esconderSecoesObsoletasHud() {
    const el = this.element;
    if (!el) return;
    for (const secao of el.querySelectorAll("section")) {
      if (this._secaoObsoletaDomHud(secao)) secao.hidden = true;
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
      this._ligar(detalhes, "toggle", () => {
        const esperado = detalhes.dataset.snsOpenProgramatico;
        if (esperado !== undefined
          && esperado === (detalhes.open ? "1" : "0")) {
          delete detalhes.dataset.snsOpenProgramatico;
          return;
        }
        detalhes.dataset.snsAbertoManual = detalhes.open ? "1" : "0";
      }, { chave: "detalhe-manual" });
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

  /** Onda 76 — Part pedida mas fora da vista não monta: sai das
   * montadas (suja), senão a troca de carta reusava DOM velho
   * achando que estava montado. Idem render completo: montada
   * fora da vista fica suja p/ re-renderizar ao abrir a carta. */
  _sujarPartesForaDaVistaHud(pedidas, renderizadas) {
    if (!this._partesMontadasHud?.size) return;
    const ficam = new Set(renderizadas);
    for (const id of pedidas) {
      if (!ficam.has(id)) this._partesMontadasHud.delete(id);
    }
  }

  async render(options, _options) {
    this._capturarFocoHud?.();
    this._capturarTransitoriosHud?.();
    // Render completo monta só a carta aberta (+ recursos).
    let opcoes = options;
    const completo = !options || options === true
      || (typeof options === "object" && !Array.isArray(options.parts));
    if (completo && this.actor) {
      const partes = CombatHud.partesDaAbaHud(this._abaHud, {
        atributo: this._atributoHud,
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        ehMestre: !!globalThis.game?.user?.isGM });
      this._sujarPartesForaDaVistaHud(CombatHud.TODAS_PARTES_HUD, partes);
      opcoes = { ...(typeof options === "object" ? options : {}), parts: partes };
    } else if (options && typeof options === "object" && Array.isArray(options.parts)) {
      // Parte fora da carta aberta não monta (troca de carta renderiza
      // o que falta); recursos sempre. Sem parte da vista, nada a fazer.
      const daVista = new Set(CombatHud.partesDaAbaHud(this._abaHud, {
        atributo: this._atributoHud,
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        ehMestre: !!globalThis.game?.user?.isGM }));
      const pedidas = CombatHud.partesRenderizaveisHud(options.parts);
      const partes = pedidas
        .filter((id) => daVista.has(id) || id === "recursos");
      this._sujarPartesForaDaVistaHud(pedidas, partes);
      if (!partes.length && this.element) return this;
      opcoes = { ...options, parts: partes };
    }
    return renderizarJanelaNaTela(this, super.render, opcoes, _options);
  }

  /**
   * v2.43.2 — Fecha o HUD se o ator ou o token dele foi apagado
   * (teste ao vivo 2026-12-13: apagar o ator deixava o HUD órfão
   * aberto). Chamado pelos hooks deleteActor/deleteToken (main.mjs).
   * Não dispensa o HUD (pelaSelecao) — ator novo selecionado reabre.
   */
  static async fecharSeDocumentoApagado({ actorId = null, tokenId = null } = {}) {
    const hud = CombatHud.instance;
    if (actorId && CombatHud.dispensadoPara?.includes(`Actor.${actorId}|`)) CombatHud.dispensadoPara = null;
    if (tokenId && CombatHud.dispensadoPara?.endsWith(`|${tokenId}`)) CombatHud.dispensadoPara = null;
    if (!hud) return false;
    const bateAtor = !!actorId && hud.actor?.id === actorId && (!tokenId || (!hud._tokenId && !hud.actor?.token?.id));
    // v3.77.326 — _tokenId é a exibição, mas HUD aberto pelo ator
    // pode ter _tokenId nulo/divergente e o token real ser o
    // sintético actor.token: apagar esse token também fecha.
    const bateToken = !!tokenId
      && (hud._tokenId === tokenId || hud.actor?.token?.id === tokenId);
    if (!bateAtor && !bateToken) return false;
    // Documento apagado: não grava estado nele (close não trava).
    await hud.close({ pelaSelecao: true, semSalvarEstado: true });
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
      ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifSemControleItem"));
      return false;
    }
    let dados = null;
    try {
      dados = JSON.parse(event?.dataTransfer?.getData("text/plain") || "null");
    } catch { dados = null; }
    if (!dados || dados.type !== "Item") {
      ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifSolteItemHud"));
      return false;
    }
    try {
      let item = null;
      if (dados.uuid && typeof globalThis.fromUuid === "function") item = await globalThis.fromUuid(dados.uuid);
      const origem = item?.toObject?.() ?? dados.data ?? null;
      if (!origem?.name || !origem?.type) {
        ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifItemSoltoIlegivel"));
        return false;
      }
      // Lote A v360: uuid manda — item de token irmão sintético
      // (mesmo actorId, outro token) não é item deste personagem.
      const paiUuid = item?.parent?.uuid, atorUuid = actor.uuid;
      if (item?.parent && (paiUuid && atorUuid
        ? paiUuid === atorUuid : item.parent.id === actor.id)) {
        ui.notifications?.info(game.i18n.format("SHINOBI.Loc.NotifJaEstaPersonagem", { nome: escaparHtml(origem.name) }));
        return false;
      }
      // v3.77.357: drop no HUD não fura as travas bloqueantes da
      // ficha (_onDropItem): aptidão duplicada não repetível e
      // dispositivo Kugutsu (instala na marionete, não embute).
      if (origem.type === "talento") {
        const idNovo = idAptidaoItem(origem);
        if (idNovo && !APTIDOES_REPETIVEIS.includes(idNovo)
          && [...(actor.items ?? [])].some((i) => i.type === "talento"
            && idAptidaoItem(i) === idNovo)) {
          ui.notifications?.warn(game.i18n.format("SHINOBI.Loc.NotifJaPossuiAptidaoEvoluir", { nome: escaparHtml(origem.name) }));
          return false;
        }
      }
      if (origem.type === "equipamento" && origem.system?.dispositivoId) {
        if (actor.type !== "marionete") {
          ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifKugutsuSoMarionete"));
          return false;
        }
        const res = typeof actor.instalarDispositivo === "function"
          ? await actor.instalarDispositivo(origem.system.dispositivoId) : null;
        for (const aviso of res?.avisos ?? []) ui.notifications?.warn(localizarMotivoExecutor(aviso));
        if (res?.ok) ui.notifications?.info(game.i18n.format("SHINOBI.Loc.NotifInstaladoMarionete", { nome: escaparHtml(origem.name) }));
        return !!res?.ok;
      }
      // Lote A v360: mesmo aviso de PP da ficha (LB p. 20/56/84) —
      // custo/restantes capturados ANTES de entrar; nunca bloqueia.
      const compraPP = ["talento", "jutsu", "hijutsu"].includes(origem.type)
        && typeof actor.custoAoAdicionar === "function";
      const custoPP = compraPP ? actor.custoAoAdicionar(origem) : 0;
      const ppAntes = compraPP && typeof actor.pontosPoderes === "function"
        ? actor.pontosPoderes() : null;
      const copia = { ...origem };
      delete copia._id;
      delete copia.folder;
      const criados = await actor.createEmbeddedDocuments("Item", [copia]);
      // v3.77.357: mesmo pós-drop da ficha — efeito solto ganha o
      // poder container e técnica restrita ganha acesso/container,
      // senão o item entrava órfão sem automação/PP do container.
      const criado = criados?.[0] ?? null;
      if (criado?.type === "jutsu" && criado.system?.efeitoRestritoId
        && typeof actor.garantirAcessoEfeitoRestrito === "function")
        await actor.garantirAcessoEfeitoRestrito(criado);
      else if (criado?.type === "jutsu" && criado.system?.efeitoId) {
        const efeito = efeitoComumPorId(criado.system.efeitoId);
        const temPoder = typeof actor.jutsus === "function"
          && actor.jutsus().some((j) => (j.system?.poderId ?? "") === efeito?.poderId
            && !(j.system?.efeitoId ?? ""));
        const poder = efeito ? poderComumPorId(efeito.poderId) : null;
        if (poder && !temPoder && typeof actor.dadosItemPoder === "function")
          await actor.createEmbeddedDocuments("Item",
            [actor.dadosItemPoder(poder, efeito.nivel ?? 1)]);
      }
      if (ppAntes && custoPP > 0) {
        const restantes = ppAntes.restantes - custoPP;
        if (restantes < 0) ui.notifications?.warn(game.i18n.format("SHINOBI.Loc.NotifPpNegativoItem", { nome: escaparHtml(origem.name), custo: custoPP, restam: ppAntes.restantes }));
        else ui.notifications?.info(game.i18n.format("SHINOBI.Loc.NotifPpRestam", { nome: escaparHtml(origem.name), custo: custoPP, restam: restantes }));
      } else if (ppAntes && origem.type === "talento" && custoPP === 0) {
        ui.notifications?.info(game.i18n.format("SHINOBI.Loc.NotifGratuitaAptidao", { nome: escaparHtml(origem.name) }));
      } else if (ppAntes && ppAntes.restantes >= 0
        && typeof actor.pontosPoderes === "function"
        && actor.pontosPoderes().restantes < 0) {
        // Efeito/técnica solta cria o container que cobra PP.
        ui.notifications?.warn(game.i18n.format("SHINOBI.Loc.NotifContainerPpNegativo", { nome: escaparHtml(origem.name), restam: actor.pontosPoderes().restantes }));
      }
      ui.notifications?.info(game.i18n.format("SHINOBI.Loc.NotifAdicionadoA", { nome: escaparHtml(origem.name), ator: escaparHtml(actor.name) }));
      this.render({ parts: CombatHud.partesDaAbaHud(this._abaHud, {
        divisao: this._divisaoHud?.[this._abaHud] ?? "ataque",
        ehMestre: !!globalThis.game?.user?.isGM }) });
      return criados?.[0] ?? true;
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao soltar item no HUD", erro);
      ui.notifications?.warn(game.i18n.format("SHINOBI.Loc.NotifAdicionarItemHudFalha", { erro: escaparHtml(erro?.message ?? erro) }));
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
    this._reiniciarEscopoListeners();
    const el = this.element;
    if (!el) return;
    // Partes montadas (só a carta aberta). Carimba parte+ator —
    // seção de render anterior mantém o carimbo e some se obsoleta.
    this._partesMontadasHud ??= new Set();
    const partesRenderizadas = new Set(
      Array.isArray(options?.parts) ? options.parts : []);
    for (const id of partesRenderizadas) this._partesMontadasHud.add(id);
    this._carimbarSecoesHud(partesRenderizadas);
    tornarMotivoFocavel(el);
    this._restaurarTransitoriosHud();
    this._ligarDetailsManualHud();
    // v2.43.2 — HUD dentro da área útil + soltar item adiciona ao
    // ator (delegação na raiz, uma vez por elemento).
    this._ligar(el, "dragover", (ev) => {
      ev.preventDefault();
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
    }, { chave: "drop" });
    this._ligar(el, "drop", (ev) => { void this._receberDrop(ev); }, { chave: "drop" });
    // change idempotente pelo escopo (re-render parcial não acumula).
    const selDesarmado = el.querySelector("[data-ataque-desarmado]");
    if (selDesarmado) this._ligar(selDesarmado, "change", async (ev) => {
      const ok = await this.actor?.selecionarAtaqueDesarmado(ev.target.value);
      this.render({ parts: ok ? ["ataques", "recursos"] : ["ataques"] });
    }, { chave: "ataque-desarmado" });
    const cxPs = el.querySelector("[data-pagar-ps]");
    if (cxPs) this._ligar(cxPs, "change", (ev) => {
      this.pagarComPs = !!ev.target.checked;
      this.render({ parts: ["poderes"] });
    }, { chave: "pagar-ps" });
    const cxCalorias = el.querySelector("[data-queimar-calorias]");
    if (cxCalorias) this._ligar(cxCalorias, "change", (ev) => {
      this.queimarCalorias = !!ev.target.checked;
      this.render({ parts: ["poderes"] });
    }, { chave: "queimar-calorias" });
    this._ligarApresentacaoHud();
    // Onda 73 — 1 varredura de botões p/ os 4 helpers do render
    // (acesso rápido, selos, ícones, gate): nenhum cria/remove
    // button[data-action] entre eles (fichário cria abas sem
    // data-action; selos só anexam span dentro do botão).
    const botoesAcaoHud = [...el.querySelectorAll("button[data-action]")];
    this._ligarAcessoRapido(botoesAcaoHud);
    this._ligarPreviaAcaoHud();
    this._ligarPadroesSelectHud();
    this._ligarSelosCustoHud(botoesAcaoHud);
    this._ligarGateTravaHud();
    // Apresentação nunca deixa o HUD em branco: se o fichário
    // lançar (DOM parcial, nó movido), degrada p/ visível e loga.
    try {
      this._ligarFicharioHud();
      this._aplicarVistaHud();
      this._padronizarIconesHud(botoesAcaoHud);
      this._aplicarGateVisualHud(botoesAcaoHud);
      this._restaurarFocoHud();
    } catch (erro) {
      console.error("Shinobi no Sho | Fichário do HUD falhou; voltando ao layout visível", erro);
      el.classList.remove("hud-layout-compacto", "hud-fichario", "hud-painel-aberto");
      for (const no of el.querySelectorAll("section, button[data-action], .hud-carta-corpo")) no.hidden = false;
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
    if (!el) return;
    this._travaCliqueHud ??= criarTravaDuploCliqueHud();
    this._ligar(el, "click", (event) => {
      const botao = event.target?.closest?.("button[data-action]");
      if (!botao) return;
      if (botao.getAttribute?.("aria-disabled") === "true" && botao.dataset.snsMotivo) {
        event.preventDefault();
        event.stopPropagation();
        ui.notifications?.warn(localizarMotivoExecutor(botao.dataset.snsMotivo));
        return;
      }
      if (["subAbaModos", "subAbaEquipamentos"].includes(botao.dataset.action)) return;
      if (!podeControlarHud(this.actor, globalThis.game?.user)) {
        event.preventDefault();
        event.stopPropagation();
        const agora = Date.now();
        if (agora - (this._avisoGateHud ?? 0) > 3000) {
          this._avisoGateHud = agora;
          ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifSemControleHudLeitura"));
        }
        return;
      }
      if (["ajustarRecurso", "ajustarSangrando"].includes(botao.dataset.action)) return;
      const chave = chaveTravaAcaoHud(botao.dataset.action, botao.dataset);
      if (!this._travaCliqueHud.tentar(chave)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, { capture: true, chave: "gate-trava" });
    // Sub-abas Modos/Equipamentos têm roving (tabIndex -1 nas
    // inativas): sem setas, só a ativa era alcançável por teclado.
    this._ligar(el, "keydown", (event) => {
      const atual = event.target?.closest?.(
        "[data-subaba-modos]:not(:disabled), [data-divisao-equipamento]:not(:disabled)");
      if (!atual) return;
      const seletor = atual.dataset.subabaModos !== undefined
        ? "[data-subaba-modos]:not(:disabled)"
        : "[data-divisao-equipamento]:not(:disabled)";
      const botoes = [...el.querySelectorAll(seletor)]
        .filter((b) => !b.closest("[hidden]"));
      const i = botoes.indexOf(atual);
      const alvo = event.key === "ArrowRight" ? botoes[(i + 1) % botoes.length]
        : event.key === "ArrowLeft" ? botoes[(i - 1 + botoes.length) % botoes.length]
        : event.key === "Home" ? botoes[0] : event.key === "End" ? botoes.at(-1) : null;
      if (alvo) { event.preventDefault();
        // v3.77.284 — roving acompanha o foco (onda 204 da ficha).
        for (const x of botoes) x.tabIndex = x === alvo ? 0 : -1;
        alvo.focus(); }
    }, { chave: "subabas-setas" });
  }

  /** v3.3.0 — Gate visual: sem controle, ações ganham marca de
   * leitura (classe + aria-disabled + motivo no title, não só cor)
   * e selects/inputs de contexto desabilitam; abas seguem. */
  _aplicarGateVisualHud(botoes = null) {
    const el = this.element;
    if (!el) return;
    const pode = podeControlarHud(this.actor, globalThis.game?.user);
    el.classList.toggle("hud-sem-controle", !pode);
    const semControle = locHud("SHINOBI.Hud.SemControle",
      "Sem controle deste personagem (só leitura)");
    // Frente 3 R3 — motivo audível, não só title: compõe no
    // aria-label guardando o original ("" = ausente) p/ restaurar.
    const comporGate = (no, nomeBase) => {
      if (no.dataset.snsGateRotulo !== undefined) return;
      no.dataset.snsGateRotulo = no.getAttribute?.("aria-label") ?? "";
      const base = (no.dataset.snsGateRotulo || nomeBase || "")
        .replace(/\s+/g, " ").trim();
      if (base && !base.includes(semControle))
        no.setAttribute?.("aria-label", `${base} — ${semControle}`);
    };
    const restaurarGate = (no) => {
      if (no.dataset.snsGateRotulo === undefined) return;
      if (no.dataset.snsGateRotulo)
        no.setAttribute?.("aria-label", no.dataset.snsGateRotulo);
      else no.removeAttribute?.("aria-label");
      delete no.dataset.snsGateRotulo;
    };
    for (const botao of botoes ?? el.querySelectorAll("button[data-action]")) {
      if (["subAbaModos", "subAbaEquipamentos"].includes(botao.dataset.action)) continue;
      if (pode) {
        if (botao.dataset.snsGateTitle !== undefined) {
          botao.title = botao.dataset.snsGateTitle;
          delete botao.dataset.snsGateTitle;
        }
        restaurarGate(botao);
        if (!botao.dataset.snsMotivo) botao.removeAttribute?.("aria-disabled");
      } else {
        if (botao.dataset.snsGateTitle === undefined) botao.dataset.snsGateTitle = botao.title ?? "";
        botao.setAttribute?.("aria-disabled", "true");
        comporGate(botao, botao.textContent);
        // Onda 174 — botão com motivo (disabled focável): o title
        // compõe motivo + sem controle; só "sem controle" divergia
        // do aria-label e do aviso do clique (motivo específico).
        botao.title = botao.dataset.snsMotivo
          ? `${botao.dataset.snsMotivo} · ${semControle}`
          : semControle;
      }
    }
    for (const campo of el.querySelectorAll("select, input")) {
      // Onda 76 — gate não reabilita disabled do template: o
      // original é carimbado na 1ª passagem e preservado.
      campo.dataset.disabledOriginal ??= campo.disabled ? "1" : "0";
      campo.disabled = !pode || campo.dataset.disabledOriginal === "1";
      // Onda 87 — campo travado pelo gate também diz o porquê
      // (botão já ganhava title; select/input ficavam mudos).
      if (!pode && campo.dataset.disabledOriginal !== "1") {
        if (campo.dataset.snsGateTitle === undefined)
          campo.dataset.snsGateTitle = campo.title ?? "";
        campo.title = semControle;
        // Frente 3 R3 — campo disabled fora do Tab: motivo no nome
        // p/ navegação por formulário/leitor (padrão tornarMotivoFocavel).
        comporGate(campo, campo.closest?.("label")?.textContent);
      } else {
        restaurarGate(campo);
        if (campo.dataset.snsGateTitle !== undefined) {
          campo.title = campo.dataset.snsGateTitle;
          delete campo.dataset.snsGateTitle;
        }
      }
    }
  }

  /** v3.3.0 — Foco restaurado após render parcial: guarda a
   * identidade do botão focado antes do render e refoca o
   * equivalente visível se o foco caiu p/ o body. */
  _assinaturaCampoHud(campo, indice) {
    const dados = Object.entries(campo.dataset ?? {})
      .filter(([k]) => !k.startsWith("sns"))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`).join("&");
    return `${campo.tagName}|${campo.type ?? ""}|${dados}|${indice}`;
  }
  _camposTransitoriosHud() {
    const vistos = new Map();
    // Onda 201 — "input[data-]" era atributo exato (não casa
    // data-*): checkbox/número de contexto resetava no render.
    return [...(this.element?.querySelectorAll(
      "input, select, textarea") ?? [])]
      .filter((c) => c.type !== "hidden" && !c.dataset.nivelUsadoPoder)
      .map((campo) => {
        const base = this._assinaturaCampoHud(campo, 0);
        const indice = vistos.get(base) ?? 0;
        vistos.set(base, indice + 1);
        return { campo, chave: this._assinaturaCampoHud(campo, indice) };
      });
  }
  _capturarTransitoriosHud() {
    if (!this.element || !this.actor) return;
    const valores = new Map();
    for (const { campo, chave } of this._camposTransitoriosHud())
      valores.set(chave, campo.type === "checkbox" ? !!campo.checked : campo.value);
    this._transitoriosHud = { atorChave: CombatHud._chaveAtorHud(this.actor), valores };
  }
  _restaurarTransitoriosHud() {
    const snap = this._transitoriosHud;
    if (!snap || snap.atorChave !== CombatHud._chaveAtorHud(this.actor)) return;
    for (const { campo, chave } of this._camposTransitoriosHud()) {
      if (!snap.valores.has(chave)) continue;
      const valor = snap.valores.get(chave);
      if (campo.type === "checkbox") campo.checked = !!valor;
      else if ([...campo.options ?? []].length
        && ![...campo.options].some((o) => o.value === String(valor))) continue;
      else campo.value = valor;
    }
  }
  /** Onda 90 — identidade de controle sem data-action (summary,
   * recolher seção/grupo, chip tabindex): classe + dataset
   * estável + aria-label sem o verbo de estado (Expandir↔
   * Recolher muda ao clicar e a assinatura não casaria). */
  _assinaturaGenericaHud(el) {
    const dados = Object.entries(el.dataset ?? {})
      .filter(([k]) => !k.startsWith("sns"))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`).join("&");
    const rotulo = (el.getAttribute?.("aria-label") ?? "")
      .replace(/^(Expandir|Recolher) seção: /, "");
    const texto = el.tagName === "SUMMARY"
      ? (el.textContent ?? "").trim().replace(/\s+/g, " ")
        .replace(/\s*\(\d+[^)]*\)\s*$/, "").slice(0, 80) : ""; // onda 216: contagem não é identidade
    return [el.tagName, el.className ?? "", dados, rotulo, texto].join("|");
  }
  _capturarFocoHud() {
    // Onda 69 — sem foco no HUD, limpa o stale (antes retornava e
    // o render seguinte refocava um botão de outro momento/ator).
    this._focoAntesRenderHud = null;
    const ativo = globalThis.document?.activeElement;
    if (!ativo || !this.element?.contains?.(ativo)) return;
    const botao = ativo.closest?.("button[data-action], [data-carta-aba], [data-divisao-acao], [data-hud-atributo]");
    const campo = this._camposTransitoriosHud().find((c) => c.campo === ativo);
    if (campo) {
      this._focoAntesRenderHud = { campo: campo.chave,
        atorChave: CombatHud._chaveAtorHud(this.actor) };
    } else if (botao) {
      this._focoAntesRenderHud = {
        atorChave: CombatHud._chaveAtorHud(this.actor),
        acao: botao.dataset.action ?? null,
        chave: botao.dataset.action
          ? chaveTravaAcaoHud(botao.dataset.action, botao.dataset) : null,
        aba: botao.dataset.cartaAba ?? null,
        divisao: botao.dataset.divisaoAcao ?? null,
        atributo: botao.dataset.hudAtributo ?? null
      };
    } else if (ativo.matches?.(
      "summary, .hud-secao-alternar, .hud-grupo-alternar, [tabindex]")) {
      // Onda 90 — summary/toggle/chip também mantêm o lugar no
      // teclado entre renders (antes o foco caía p/ o body).
      const assinatura = this._assinaturaGenericaHud(ativo);
      const iguais = [...this.element.querySelectorAll(
        "summary, .hud-secao-alternar, .hud-grupo-alternar, [tabindex]")]
        .filter((el) => !el.hidden && !el.disabled && !el.closest?.("[hidden]")
          && (el.tagName === "SUMMARY" || !el.closest?.("details:not([open])"))
          && this._assinaturaGenericaHud(el) === assinatura);
      this._focoAntesRenderHud = { generico: assinatura,
        indice: Math.max(0, iguais.indexOf(ativo)),
        atorChave: CombatHud._chaveAtorHud(this.actor) };
    } else this._focoAntesRenderHud = null;
  }

  _restaurarFocoHud() {
    const foco = this._focoAntesRenderHud;
    this._focoAntesRenderHud = null;
    if (!foco || foco.atorChave !== CombatHud._chaveAtorHud(this.actor)) return;
    const ativo = globalThis.document?.activeElement;
    // Foco já em outro lugar (outra janela) não é roubado.
    if (ativo && ativo !== globalThis.document?.body) return;
    // Onda 87 — ancestral [hidden]/details fechado também esconde:
    // focar lá dentro deixava o foco invisível (mesma ação em duas
    // cartas, a 1ª oculta vencia a visível).
    const visivelHud = (b) => !b.hidden && !b.disabled
      && !b.closest?.("[hidden]")
      && (b.tagName === "SUMMARY" || !b.closest?.("details:not([open])"));
    if (foco.campo) {
      const campo = this._camposTransitoriosHud()
        .find((c) => c.chave === foco.campo && visivelHud(c.campo))?.campo;
      if (campo) { campo.focus?.(); return; }
    }
    if (foco.generico) {
      const iguais = [...(this.element?.querySelectorAll(
        "summary, .hud-secao-alternar, .hud-grupo-alternar, [tabindex]") ?? [])]
        .filter((el) => visivelHud(el)
          && this._assinaturaGenericaHud(el) === foco.generico);
      const alvoGenerico = iguais[foco.indice ?? 0] ?? iguais[0];
      if (alvoGenerico) { alvoGenerico.focus?.(); return; }
    }
    const candidatos = [...(this.element?.querySelectorAll(
      "button[data-action], [data-carta-aba], [data-divisao-acao], [data-hud-atributo]") ?? [])];
    // Onda 90 — controle removido (item consumido, campo sumiu):
    // foco volta p/ a aba da carta aberta, nunca p/ o body.
    const alvo = candidatos.find((b) => visivelHud(b) && (
      (foco.chave && b.dataset.action
        && chaveTravaAcaoHud(b.dataset.action, b.dataset) === foco.chave)
      || (foco.aba && b.dataset.cartaAba === foco.aba)
      || (foco.divisao && b.dataset.divisaoAcao === foco.divisao)
      || (foco.atributo && b.dataset.hudAtributo === foco.atributo)))
      ?? candidatos.find((b) => b.dataset.cartaAba === this._abaHud && visivelHud(b))
      ?? (CARTAS_HUD.some((c) => c.id === this._abaHud)
        ? this.element?.querySelector?.(`[data-carta-aba="${this._abaHud}"]`) : null);
    alvo?.focus?.();
  }

  /** Frente 3 R29 — Retorno de foco pós-diálogo (surpresa/
   * Simular): fechado o DialogV2, se o foco caiu p/ o body ou
   * p/ nó desconectado, refoca o botão gatilho equivalente no
   * HUD; foco já num controle conectado (o núcleo devolveu ou
   * o jogador clicou noutro lugar) nunca é roubado. */
  _devolverFocoDialogoHud(acao) {
    devolverFocoDialogo(this.element, acao);
  }

  /** v2.68.0 — Selects lembram a última escolha por ator; sem
   * escolha anterior vale o padrão do template (equipada/principal
   * vem primeiro). Valor que não existe mais não restaura. */
  /** v2.69.0 — Contexto de cena não é preferência: não lembra. */
  static SELECTS_SEM_PADRAO_HUD = new Set([
    "ataqueDesarmado", "confrontoElemento", "manobraDefesa",
    "fintarAliadoNome", "condicaoOrigem", "kuchiyoseNivelUsado"
  ]);

  /** v3.8.0 — Nível da caixa: DOM só vale carimbado p/ o ator
   * atual (achado v3.7.0: caixa do ator anterior herdava o nível);
   * sem carimbo vale o lembrado do ator. null = máximo do poder. */
  _nivelUsadoPoderHud() {
    const campo = this.element?.querySelector("[data-nivel-usado-poder]");
    const ator = CombatHud._chaveAtorHud(this.actor);
    const bruto = campo && campo.dataset.snsAtorNivel === ator
      ? Number(campo.value)
      : Number(CombatHud.lerPadroesHud(this.actor).nivelUsadoPoder);
    return Number.isFinite(bruto) && bruto >= 1
      ? Math.min(10, Math.floor(bruto)) : null;
  }

  /** R14 — Toggle "queimar calorias" (Corpulência, LB p.151):
   * fonte única p/ todo clique que paga técnica (item comum,
   * tile clã/tamanho, modo Baika). Estado manda (a caixa só
   * renderiza na parte Poderes com jutsus; aba Modos não a tem)
   * e a caixa marcada também vale. Executor só queima com
   * Corpulência — sem ela, chakra normal. */
  _pagarComVitalidadeHud() {
    return this.queimarCalorias === true
      || !!this.element?.querySelector("[data-queimar-calorias]")?.checked;
  }

  /** Caixa única de nível usado (só subaba Poder, ver
   * _aplicarFicharioHud): digitar grava na memória do ator do
   * carimbo; change persiste e re-renderiza Poder montado. */
  _ligarNivelUsadoHud(campo) {
    if (!campo) return;
    this._ligar(campo, "focusout", (event) => {
      this._nivelDestinoFocoHud = event.relatedTarget ?? null;
    }, { chave: "nivel-usado" });
    this._ligar(campo, "change", () => {
      if (campo.dataset.snsAtorNivel !== CombatHud._chaveAtorHud(this.actor)) return;
      const nivel = this._nivelUsadoPoderHud();
      campo.value = nivel ?? "";
      void CombatHud.salvarNivelUsadoPoderHud(this.actor, nivel);
      // Onda 110 — digitar e clicar direto no poder: render no
      // blur trocava o nó do botão entre mousedown/mouseup e o
      // clique se perdia. O uso já lê o nível da memória; o tile
      // atualiza no render do gasto. Tab p/ fora renderiza normal.
      const destinoBotao = this._nivelDestinoFocoHud?.closest?.("button[data-action]")
        && this.element?.contains?.(this._nivelDestinoFocoHud);
      this._nivelDestinoFocoHud = null;
      if (!destinoBotao && this._partesMontadasHud?.has("poderes")) this.render({ parts: ["poderes"] });
    }, { chave: "nivel-usado" });
    this._ligar(campo, "input", () => {
      if (campo.dataset.snsAtorNivel !== CombatHud._chaveAtorHud(this.actor)) return;
      const atual = CombatHud.lerPadroesHud(this.actor);
      atual.nivelUsadoPoder = this._nivelUsadoPoderHud();
      CombatHud._padroesMemoria.set(CombatHud._chaveAtorHud(this.actor), atual);
    }, { chave: "nivel-usado" });
    this._ligar(campo, "keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      event.stopPropagation();
      campo.blur?.();
    }, { chave: "nivel-usado" });
  }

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
      this._ligar(select, "change", () => {
        const chaveAtual = Object.keys(select.dataset ?? {})
          .find((k) => !k.startsWith("sns"));
        if (chaveAtual && !CombatHud.SELECTS_SEM_PADRAO_HUD.has(chaveAtual))
          void CombatHud.salvarPadraoSelectHud(this.actor, chaveAtual, select.value);
      }, { chave: "padrao-select" });
    }
  }

  /** v2.68.0 — Custo/saldo no próprio botão (selo .hud-custo):
   * dataset custoChakra/saldoChakra, custoAcao e saldo (quantidade)
   * viram selo quando o template ainda não trouxe um. */
  _ligarSelosCustoHud(botoes = null) {
    const el = this.element;
    if (!el) return;
    for (const botao of botoes ?? el.querySelectorAll("button[data-action]")) {
      if (botao.querySelector?.(".hud-custo")) continue;
      const d = botao.dataset ?? {};
      const partes = [];
      if (d.custoAcao) partes.push(localizarCustoAcaoHud(d.custoAcao, locHud));
      if (d.custosAcao) {
        partes.push(d.custosAcao.split(/[\s,]+/)
          .map((c) => rotuloCustoAcaoHud(c, locHud)).join("/"));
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
   * modo ativo (2º clique desliga) e destaque (condição ativa). */
  _indisponivelOcultoHud(botao) {
    if (!botao?.disabled) return false;
    if (botao.getAttribute?.("aria-pressed") === "true") return false;
    if (botao.dataset?.hudDestaque) return false;
    return true;
  }

  _padronizarIconesHud(botoes = null) {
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
    for (const b of botoes ?? el.querySelectorAll("button[data-action]")) {
      if (["subAbaModos", "subAbaEquipamentos"].includes(b.dataset.action)) continue;
      if (b.classList.contains("hud-condicao-tile")) continue;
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
  _ligarAcessoRapido(botoes = null) {
    const el = this.element;
    if (!el || !this.actor) return;
    const dica = game.i18n?.localize?.("SHINOBI.Hud.AcessoRapidoDica")
      ?? "Arraste para a hotbar · Shift+clique: opções · Clique-direito: abrir item";
    for (const botao of botoes ?? el.querySelectorAll("button[data-action]")) {
      const acao = botao.dataset.action;
      if (!CombatHud.ACOES_HOTBAR.has(acao)) continue;
      botao.draggable = podeControlarHud(this.actor, globalThis.game?.user);
      botao.classList.add("hud-acao-arrastavel");
      // Onda 110 — title=nome (efeitos) também ensina o Shift.
      if (!botao.title) botao.title = dica;
      else if (!botao.title.includes(dica)) botao.title = `${botao.title} · ${dica}`;
      this._ligar(botao, "dragstart", (event) => {
        if (!podeControlarHud(this.actor, globalThis.game?.user)) {
          event.preventDefault(); return;
        }
        const payload = this._payloadDoBotao(botao);
        if (!payload || !event.dataTransfer) return;
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", JSON.stringify(payload));
      }, { chave: "acesso-rapido" });
      this._ligar(botao, "contextmenu", (event) => {
        if (!podeControlarHud(this.actor, globalThis.game?.user)) return;
        const item = this._itemDoBotao(botao);
        if (!item?.sheet) return;
        event.preventDefault();
        item.sheet.render({ force: true });
      }, { chave: "acesso-rapido" });
      // Decisão 10 (Ricardo 2026-12-28): botão discreto "Pôr na
      // hotbar" ao lado de quem já arrasta — arrastar nunca é o
      // único caminho (teclado/leitor de tela). Wrapper em fluxo
      // preserva a grade; some junto com a ação oculta via CSS
      // :has([hidden]). Sem data-action: gate/prévia/ícone do HUD
      // não o tratam como ação de combate.
      if (!podeControlarHud(this.actor, globalThis.game?.user)
        || !botao.parentNode) continue;
      // Nó reaproveitado em re-render parcial: escopo de listeners
      // foi abortado no início do render — religa o clique do
      // botão já embrulhado em vez de deixar morto.
      if (botao.parentElement?.classList?.contains("hud-hotbar-wrap")) {
        const porExistente = botao.parentElement.querySelector?.(".hud-hotbar-botao");
        if (porExistente) this._ligar(porExistente, "click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          void this._porNaHotbar(botao, porExistente);
        }, { chave: "acesso-rapido-hotbar" });
        continue;
      }
      const nome = this._payloadDoBotao(botao)?.label
        || botao.getAttribute?.("aria-label") || botao.textContent?.trim() || acao;
      const wrap = document.createElement("span");
      wrap.className = "hud-hotbar-wrap";
      botao.parentNode.insertBefore(wrap, botao);
      wrap.appendChild(botao);
      const por = document.createElement("button");
      por.type = "button";
      por.className = "hud-hotbar-botao";
      por.textContent = "+";
      por.title = game.i18n?.localize?.("SHINOBI.Hud.HotbarPor") ?? "Pôr na hotbar";
      por.setAttribute("aria-label",
        game.i18n?.format?.("SHINOBI.Hud.HotbarPorAcao", { nome })
        ?? `Pôr ${nome} na hotbar`);
      wrap.appendChild(por);
      this._ligar(por, "click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        void this._porNaHotbar(botao, por);
      }, { chave: "acesso-rapido-hotbar" });
    }
  }

  /** Decisão 10: põe a ação no primeiro espaço livre da hotbar do
   * usuário reusando criarMacroHotbar (mesma macro do arrastar,
   * mesmo payload saneado e gate ao usar). Sem espaço: recusa
   * nomeando o motivo, sem sobrescrever atalho existente. */
  async _porNaHotbar(botao, por = null) {
    if (!podeControlarHud(this.actor, globalThis.game?.user)) {
      ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifSemControleMacro"));
      return false;
    }
    if (por?.disabled) return false;
    const payload = this._payloadDoBotao(botao);
    if (!payload) return false;
    const slot = primeiroSlotLivreHotbarHud(globalThis.game?.user?.hotbar);
    if (!slot) {
      ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarSemEspaco")
        ?? "A hotbar está cheia — libere um espaço para pôr esta ação.");
      return false;
    }
    if (por) por.disabled = true;
    try {
      const macro = await CombatHud.criarMacroHotbar(payload, slot);
      if (!macro) throw new Error("macro não criada");
      ui.notifications?.info(game.i18n?.format?.("SHINOBI.Hud.HotbarPosta",
        { nome: payload.label, slot })
        ?? `${payload.label} na hotbar, espaço ${slot}.`);
      return true;
    } catch (erro) {
      console.error("Shinobi no Sho | Falha ao pôr na hotbar", erro);
      ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Hud.HotbarFalha")
        ?? "Não consegui criar a macro na hotbar.");
      return false;
    } finally {
      if (por) por.disabled = false;
    }
  }


  /** v3.0.0 — Prévia rica da ação (pedido Ricardo): passar o mouse
   * (ou focar) num botão mostra cartão flutuante ao lado dele —
   * alcance, área/alvo, dano base, custo e resumo do efeito —
   * sem abrir janela. Dados resolvidos na hora do item/catálogo
   * (previewUsoPoderComum já calcula dano/custo do diálogo de uso);
   * nada é duplicado no template. Delegação única na raiz. */
  static posicaoPreviaHud({ botao, previa, viewport, margem = 8 }) {
    // Onda 231: medida não-finita não joga o cartão p/ NaNpx.
    const num = (v, padrao) => Number.isFinite(v) ? v : padrao;
    margem = num(margem, 8);
    botao = { right: num(botao?.right, margem), left: num(botao?.left, margem),
      top: num(botao?.top, margem) };
    previa = { width: num(previa?.width, 260), height: num(previa?.height, 160) };
    viewport = { width: num(viewport?.width, 1024), height: num(viewport?.height, 720) };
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
    // Onda 186 — navegação, +/− de recurso e Descansar não são
    // ação com prévia: o cartão só duplicava title/nome (☾, −).
    const botaoDe = (alvo) => {
      const b = alvo?.closest?.("button[data-action]") ?? null;
      return b && !SEM_PREVIA_HUD.has(b.dataset.action) ? b : null;
    };
    this._ligar(el, "mouseover", (ev) => {
      const botao = botaoDe(ev.target);
      if (!botao || botao === this._previaBotaoHud) return;
      clearTimeout(this._previaTimerHud);
      this._previaTimerHud = setTimeout(() => this._mostrarPreviaAcaoHud(botao), 300);
    }, { chave: "previa" });
    this._ligar(el, "mouseout", (ev) => {
      const botao = botaoDe(ev.target);
      if (botao && !botao.contains?.(ev.relatedTarget)
        && !ev.relatedTarget?.closest?.(".hud-previa-acao")) {
        clearTimeout(this._previaTimerHud);
        // Onda 174 — botão ainda focado mantém a prévia ao sair o
        // mouse (focusout esconde depois); idem hover no focusout.
        if (botao === this._previaBotaoHud
          && globalThis.document?.activeElement !== botao)
          this._esconderPreviaAcaoHud();
      }
    }, { chave: "previa" });
    this._ligar(el, "focusin", (ev) => {
      const botao = botaoDe(ev.target);
      // Onda 174 — timer de hover pendente (outro botão) não pode
      // disparar depois e trocar a prévia do botão focado.
      if (botao) { clearTimeout(this._previaTimerHud); this._previaTimerHud = null;
        this._mostrarPreviaAcaoHud(botao); }
    }, { chave: "previa" });
    this._ligar(el, "focusout", (ev) => {
      const botao = botaoDe(ev.target);
      if (botao && botao === this._previaBotaoHud && !botao.matches?.(":hover"))
        this._esconderPreviaAcaoHud();
    }, { chave: "previa" });
    this._ligar(el, "click", () => this._esconderPreviaAcaoHud(), { capture: true, chave: "previa" });
    this._ligar(el, "keydown", (ev) => {
      // Onda 147 — Escape também cancela a prévia ainda agendada
      // pelo hover (300ms): antes ela aparecia depois do Escape.
      if (ev.key === "Escape" && (this._previaElHud || this._previaTimerHud)) {
        ev.preventDefault();
        this._esconderPreviaAcaoHud();
      }
    }, { chave: "previa" });
  }

  _esconderPreviaAcaoHud() {
    // Tooltip nativo do núcleo (title da condição/Close) preso
    // quando o elemento some sob o mouse: desativa se é do HUD.
    if (globalThis.game?.tooltip?.element?.closest?.(".combat-hud")) {
      globalThis.game.tooltip?.deactivate?.();
    }
    clearTimeout(this._previaTimerHud);
    this._previaTimerHud = null; // onda 147: id velho não é "agendada"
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
    // No body, não no HUD: o HUD é container (containment vira
    // bloco contentor do fixed) e a posição calculada em
    // coordenadas de viewport caía deslocada/rolável dentro dele.
    cartao.addEventListener("mouseleave", () => this._esconderPreviaAcaoHud());
    document.body.appendChild(cartao);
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
    const acao = d.action ?? "";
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
      acao: localizarCustoAcaoHud(d.custoAcao ?? "", locHud), custo: custoDataset };

    if (acao === "usarJutsu" && item) {
      const efeito = efeitoComumPorId(item.system?.efeitoId ?? "");
      if (efeito) {
        const dono = poderComumPorId(item.system?.poderId || efeito.poderId);
        const p = previewUsoPoderComum(efeito, {
          brisaDeNavalha: actor?._temBrisaDeNavalha?.() === true,
          nivelUsado: this._nivelUsadoPoderHud(),
          comprado: (typeof actor?.nivelPoderComum === "function"
            ? actor.nivelPoderComum(item.system?.poderId || efeito.poderId) : 0)
            || item.system?.nivelComprado || efeito.nivel,
          espirito: actor?.atributo?.("esp") ?? 0,
          inteligencia: actor?.atributo?.("int") ?? 0,
          capacidade: actor?.bonusCapacidadeTensai?.() > 0, bonusElementoNatural: bonusElementoNatural(item.system?.poderId || efeito.poderId, ["elementoNaturalSuiton","elementoNaturalTerra","tubosDeAr","elementoNaturalKaton"].filter((id) => actor?.temTalentoId?.(id))),
          poderDonoId: item.system?.poderId ?? "" });
        return previaAcaoHud({ ...base, nome: efeito.nome,
          subtitulo: dono?.nome ?? "", acao: localizarCustoAcaoHud(p.execucao.acao, locHud),
          custo: `${locHud("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${p.nivelUsado} · ${p.chakraVariavel ? locHud("SHINOBI.Loc.ChakraVariavel", "Chakra variável") : `${p.chakra} Chakra`}`,
          alcance: p.execucao.alcance, alvo: p.execucao.alvo,
          area: p.execucao.area, danoBase: p.danoBase, danoFixo: p.danoFixo,
          duracao: p.execucao.duracao, selos: p.execucao.selos,
          resumo: efeito.descricao });
      }
      const basico = basicoPorId(item.system?.basicoId ?? "");
      if (basico) return previaAcaoHud({ ...base, nome: basico.nome,
        subtitulo: `${locHud("SHINOBI.Loc.JutsuBasicoRotulo", "Jutsu básico")} · ${locHud("SHINOBI.Rank", "Rank")} ${basico.rank ?? ""}`.trim(),
        acao: localizarCustoAcaoHud(basico.acao, locHud), custo: basico.custoChakra ? `${basico.custoChakra} Chakra` : "",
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
        const containerPrevia = (actor?.items ?? []).find((i) => i.type === "hijutsu"
          && efeitosDoItemHijutsu(i).some((e) => e.id === efeito.id));
        const p = previewUsoEfeitoRestrito(efeito, {
          nivelUsado: this._nivelUsadoPoderHud(),
          ocultismo: actor?.pericia?.("ocultismo") ?? null,
          comprado: containerPrevia?.system?.nivel ?? efeito.nivel ?? 1 });
        // Onda 110 — prévia igual à cobrança: sem custo fixo, o
        // plano fechado manda (não "variável" com custo conhecido).
        const custoPlanoPrevia = p.chakra === null
          ? linhasPlanoEfeito(efeito.id, { nivelUsado: p.nivelUsado,
              comprado: p.comprado,
              ocultismo: actor?.pericia?.("ocultismo") ?? null }).custoChakra
          : null;
        // v3.77.320 — Dokujutsu (GAS p. 8-10): previa = executor.
        const dokuPrevia = containerPrevia && idHijutsuItem(containerPrevia) === "dokujutsu"
          ? planoDokujutsu({ veneficio: actor?.pericia?.("veneficio") ?? 0,
              temQuimico: !!actor?.temAptidao?.("quimico"),
              nivelUsado: p.nivelUsado })
          : null;
        const custoDokuPrevia = dokuPrevia && efeito.efeitoComumId
          && p.chakra === null && custoPlanoPrevia == null
          ? p.nivelUsado : null;
        return previaAcaoHud({ ...base, nome: efeito.nome,
          subtitulo: efeito.fonte && !/p\.\s*\d/.test(efeito.fonte) ? efeito.fonte : locHud("SHINOBI.Loc.PoderRestritoRotulo", "Poder restrito"),
          acao: localizarCustoAcaoHud(efeito.acao, locHud),
          custo: [`${locHud("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${p.nivelUsado}`,
            p.chakra !== null ? `${p.chakra} Chakra`
              : custoDokuPrevia !== null ? `${custoDokuPrevia} Chakra`
              : custoPlanoPrevia !== null && custoPlanoPrevia !== undefined
                ? `${custoPlanoPrevia} Chakra`
                : locHud("SHINOBI.Loc.ChakraVariavel", "Chakra variável"),
            p.vitalidade ? `${p.vitalidade} ${locHud("SHINOBI.Vitalidade", "Vitalidade")}` : ""].filter(Boolean).join(" · "),
          alcance: dokuPrevia ? locHud("SHINOBI.Loc.PreviaDokuAlcance", "{alcance} m (Venefício {veneficio})")
              .replace("{alcance}", dokuPrevia.alcanceMetros)
              .replace("{veneficio}", dokuPrevia.veneficio)
            : efeito.alcance ?? "",
          alvo: efeito.alvo ?? "",
          duracao: efeito.duracao ?? "",
          resumo: dokuPrevia
            ? `${locHud("SHINOBI.Loc.PreviaDokuResumo", "Dif do veneno {difVeneno} (8 + Venefício) · Dif do poder {difPoder} · tamanho até {tamanho} m.")
              .replace("{difVeneno}", dokuPrevia.difVeneno)
              .replace("{difPoder}", dokuPrevia.difPoder)
              .replace("{tamanho}", dokuPrevia.tamanhoMetros)} ${efeito.descricao ?? ""}`
            : efeito.descricao ?? "" });
      }
    }
    if (acao === "atacarArma" && d.armaId) {
      const arma = CombatHud._itemPorIdHud(actor, d.armaId);
      if (arma) {
        const tabela = armaTabelaDoItem(arma); // v3.43.0: id manda, nome só legado sem id
        const cd = d.modo === "cd";
        const danoArma = arma.system?.danoArma ?? tabela?.danoArma ?? 0;
        return previaAcaoHud({ ...base, nome: `${arma.name} (${cd ? "CD" : "CC"})`,
          subtitulo: [tabela?.classe, tabela?.categoria].filter(Boolean).join(" · "),
          acao: rotuloCustoAcaoHud("padrao", locHud), custo: "",
          alcance: cd ? (tabela?.alcanceTexto ?? "")
            : locHud("SHINOBI.Loc.CorpoACorpo", "Corpo a corpo"),
          danoBase: cd ? actor?.danoBaseDistancia?.(danoArma) ?? null : actor?.danoBaseCorporal?.(danoArma) ?? null,
          resumo: [tabela?.tipo, tabela?.critico && tabela.critico !== "—"
            ? `${locHud("SHINOBI.Critico", "Crítico")} ${tabela.critico}` : "", tabela?.notas]
            .filter(Boolean).join(" · ") });
      }
    }
    if (acao === "atacarArmaNaturalJuuinka") {
      // R40 — previa do tile asas/cauda: estado do executor
      // (helper), sem numero copiado na superficie.
      const natural = estadoArmaNaturalJuuinkaHud(actor, locHud);
      if (natural) return previaAcaoHud({ ...base,
        nome: `${natural.nome} (CC)`,
        subtitulo: natural.detalhe,
        acao: rotuloCustoAcaoHud("padrao", locHud), custo: "",
        alcance: locHud("SHINOBI.Loc.CorpoACorpo", "Corpo a corpo"),
        danoBase: natural.danoBase, resumo: natural.nota });
    }
    if (acao === "atacarCC") {
      const forma = actor?.ataqueDesarmado?.();
      return previaAcaoHud({ ...base,
        nome: `${forma?.nome ?? locHud("SHINOBI.Hud.Desarmado", "Desarmado")} (CC)`,
        acao: rotuloCustoAcaoHud("padrao", locHud),
        alcance: locHud("SHINOBI.Loc.CorpoACorpo", "Corpo a corpo"),
        danoBase: forma?.danoBase ?? null,
        resumo: forma?.descricao ?? forma?.nota ?? "" });
    }
    if (acao === "dispararArmaFogo" && item) {
      const alcance = actor?.alcanceEfetivoArmaFogo?.(item);
      return previaAcaoHud({ ...base, nome: item.name,
        acao: rotuloCustoAcaoHud("padrao", locHud),
        alcance: alcance ? `${alcance} m` : "",
        danoBase: actor?.danoBaseDistanciaArmaFogo?.(item) ?? null,
        resumo: item.system?.descricao ?? "" });
    }
    if (acao === "usarFerramenta" && item) {
      const detalhe = actor?.detalheFerramenta?.(item);
      const alcance = actor?.alcanceEfetivoFerramenta?.(item) ?? detalhe?.alcance;
      return previaAcaoHud({ ...base, nome: item.name,
        acao: localizarCustoAcaoHud(actor?.acaoEfetivaFerramenta?.(item) ?? detalhe?.acao ?? base.acao, locHud),
        alcance: alcance ? `${alcance} m` : "",
        alvo: detalhe?.area ?? "", area: !!detalhe?.area,
        danoBase: detalhe?.danoArma ? actor?.danoBaseDistancia?.(detalhe.danoArma) ?? null : null,
        resumo: detalhe?.efeito ?? item.system?.descricao ?? "" });
    }
    if (acao === "modo" && d.modo) {
      const modo = modoPorId(d.modo);
      if (modo) return previaAcaoHud({ ...base, nome: modo.nome,
        subtitulo: grupoDoModo(modo.id) === "manobra"
          ? locHud("SHINOBI.Loc.ModoDeManobra", "Modo de manobra")
          : grupoDoModo(modo.id) === "poder"
            ? locHud("SHINOBI.Loc.ModoDePoder", "Modo de poder")
            : locHud("SHINOBI.Loc.ModoDeAptidao", "Modo de aptidão"),
        acao: localizarCustoAcaoHud(modo.ativacao ?? "", locHud), custo: modo.custo ?? "",
        duracao: modo.duracao ?? "",
        resumo: [...(modo.beneficios ?? []), modo.estagios ?? ""]
          .filter(Boolean).join("; ") });
    }
    if (acao === "manobraEspecial" && d.manobra) {
      const manobra = MANOBRAS_DETALHES.find((m) => m.id === d.manobra);
      if (manobra) return previaAcaoHud({ ...base, nome: manobra.nome,
        subtitulo: locHud("SHINOBI.Loc.ManobraEspecial", "Manobra especial"),
        acao: localizarCustoAcaoHud(manobra.acaoBase ?? "", locHud)
          || rotuloCustoAcaoHud("padrao", locHud),
        resumo: manobra.efeito ?? "" });
    }
    const dica = game.i18n?.localize?.("SHINOBI.Hud.AcessoRapidoDica") ?? "";
    // Onda 186 — a dica anexada ao title (acesso rápido) não é
    // resumo da ação: fora do cartão (nome repetido + instrução).
    const tituloBruto = botao.title && botao.title !== dica ? botao.title : "";
    const titulo = dica && tituloBruto.endsWith(` · ${dica}`)
      ? tituloBruto.slice(0, -(dica.length + 3)) : tituloBruto;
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

  /** Payload único do botão (arrastar p/ hotbar). */
  _payloadDoBotao(botao) {
    const item = this._itemDoBotao(botao);
    const acao = botao.dataset.action;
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
    const escolhasModo = {};
    if (acao === "modo") {
      const raiz = botao.closest?.(".item") ?? botao.closest?.(".hud-modos");
      const modos = botao.closest?.(".hud-modos");
      const nivel = modos?.querySelector?.("[data-modo-nivel]")?.value;
      const estagio = modos?.querySelector?.("[data-modo-estagio]")?.value;
      const tamanho = modos?.querySelector?.("[data-modo-tamanho]")?.value;
      const golpes = raiz?.querySelector?.("[data-modo-golpes]")?.value;
      const golpeMultiplo = raiz?.querySelector?.("[data-modo-golpe]")?.value;
      // Onda 201 — nível do Modo Chou também é escolha do modo:
      // sem ele a macro caía no padrão "verde" do handler.
      const nivelChou = modos?.querySelector?.("[data-modo-chou]")?.value;
      if (nivel) escolhasModo.nivel = nivel;
      if (estagio) escolhasModo.estagio = estagio;
      if (tamanho) escolhasModo.tamanho = tamanho;
      if (golpes) escolhasModo.golpes = golpes;
      if (golpeMultiplo) escolhasModo.golpeMultiplo = golpeMultiplo;
      if (nivelChou) escolhasModo.nivelChou = nivelChou;
    }
    return CombatHud.payloadAcaoHotbar({
      actor: this.actor, item, acao,
      dataset: { ...botao.dataset, ...escolhasModo },
      label
    });
  }

  /**
   * v3.8.0 — Fichário (escolha de Ricardo 2026-12-18, protótipo
   * prototipo-hud-fichario.html; Ponytail full): cartas com abas
   * escalonadas embaixo, só a mais recente aberta acima, fechadas
   * só aba (sem corpo vazio, sem container/fundo fantasma, sem
   * faixa superior/busca/favoritos). Minimizar/restaurar é o clique
   * na própria aba (transicaoCartaHud); várias minimizadas; sem
   * minimizar o HUD total. Botões/handlers/partes são os de sempre:
   * o painel único mora na carta aberta e Personagem é a seção
   * recursos. Nenhuma `position` na raiz (regra v2.44.3).
   */
  _ligarFicharioHud() {
    const el = this.element;
    if (!el || !this.actor) return;
    el.classList.add("hud-layout-compacto", "hud-fichario");
    const conteudo = el.querySelector(".window-content") ?? el;
    let fichario = conteudo.querySelector(":scope > .hud-fichario");
    if (!fichario) {
      fichario = document.createElement("div");
      fichario.className = "hud-fichario";
      const carta = document.createElement("section");
      carta.className = "hud-carta";
      carta.id = "shinobi-hud-carta";
      // v3.77.74 (print Ricardo): sem título enorme da ação no
      // topo da carta — a aba embaixo já diz qual é; conteúdo sobe.
      const corpo = document.createElement("div");
      corpo.className = "hud-carta-corpo";
      carta.append(corpo);
      const abas = document.createElement("nav");
      abas.className = "hud-fichario-abas";
      abas.setAttribute("aria-label", locHud("SHINOBI.Hud.CartasFichario", "Cartas do fichário"));
      for (const c of CARTAS_HUD) {
        const aba = document.createElement("button");
        aba.type = "button";
        aba.className = "hud-fichario-aba";
        aba.dataset.cartaAba = c.id;
        aba.dataset.icone = c.icone;
        aba.setAttribute("aria-controls", "shinobi-hud-carta");
        const nome = document.createElement("span");
        nome.className = "hud-carta-nome";
        nome.textContent = nomeCartaHud(c);
        const sinal = document.createElement("span");
        sinal.className = "hud-fichario-sinal";
        sinal.setAttribute("aria-hidden", "true");
        aba.append(nome, sinal);
        abas.appendChild(aba);
      }
      fichario.append(carta, abas);
      conteudo.prepend(fichario);
    }
    // Liga a cada render: nó criado uma vez sobrevive ao fechar
    // (escopo abortado) e reabria sem listener. Setas/Home/End só
    // movem o foco; Enter/Espaço abre/minimiza. Id vem do dataset.
    const abas = fichario.querySelector(".hud-fichario-abas");
    for (const aba of abas.querySelectorAll("[data-carta-aba]")) {
      this._ligar(aba, "keydown", (ev) => {
        const els = [...abas.querySelectorAll("[data-carta-aba]:not([hidden])")]; // Sensores oculta fora das setas
        const i = els.indexOf(aba);
        const alvo = ev.key === "ArrowRight" ? els[(i + 1) % els.length]
          : ev.key === "ArrowLeft" ? els[(i - 1 + els.length) % els.length]
          : ev.key === "Home" ? els[0] : ev.key === "End" ? els.at(-1) : null;
        if (alvo) { ev.preventDefault();
          // Frente 3 R3 — roving acompanha o foco (como subabas,
          // onda 284): Tab de volta cai na aba focada, não na aberta.
          for (const x of els) x.tabIndex = x === alvo ? 0 : -1;
          alvo.focus(); }
      }, { chave: "fichario-aba" });
      this._ligar(aba, "click", () => { void this._alternarCartaHud(aba.dataset.cartaAba); },
        { chave: "fichario-aba" });
    }
    // Frente 3 — Escape minimiza a carta aberta (teclado completo,
    // WCAG 2.2): prévia aberta fecha só a prévia (handler próprio) e
    // campo editável (nível usado) mantém o Escape dele.
    this._ligar(el, "keydown", (ev) => {
      if (ev.key !== "Escape" || ev.defaultPrevented || !this._abaHud) return;
      if (this._previaElHud || this._previaTimerHud) return;
      const alvo = ev.target;
      if (alvo?.closest?.("input, textarea, select, [contenteditable]")) return;
      ev.preventDefault(); ev.stopPropagation();
      void this._alternarCartaHud(this._abaHud);
    }, { chave: "fichario-escape" });
    if (!fichario.querySelector(".hud-anuncio")) {
      const anuncio = document.createElement("span");
      anuncio.className = "hud-anuncio sr-only";
      anuncio.setAttribute("aria-live", "polite");
      anuncio.setAttribute("aria-atomic", "true");
      fichario.appendChild(anuncio);
    }
    const corpo = fichario.querySelector(".hud-carta-corpo");
    // Frente 3 R3 — região rolável focável: sem controle focável na
    // carta, teclado não rolava o corpo (setas/PageDown no foco).
    if (corpo) corpo.tabIndex = 0;
    // Subabas Ataque|Manobras|Poder (Padrão/Movimento) e Ações
    // (Parcial/Completa, protótipo); Modos/Equipamentos têm as
    // subabas próprias nos templates.
    let divisoes = el.querySelector(".hud-divisoes-acao");
    if (!divisoes) {
      divisoes = document.createElement("div");
      divisoes.className = "hud-subabas hud-divisoes-acao";
    }
    // Frente 3 R3 — tablist só com abas: o campo "Nv" mora na mesma
    // grade, mas fora do tablist (input dentro era filho inválido).
    // Wrapper display:contents + classe hud-subabas mantém grade e
    // seletores .hud-subabas>button; nó antigo migra no render.
    let abasDivisoes = divisoes.querySelector(":scope > .hud-divisoes-abas");
    if (!abasDivisoes) {
      abasDivisoes = document.createElement("div");
      abasDivisoes.className = "hud-subabas hud-divisoes-abas";
      abasDivisoes.setAttribute("role", "tablist");
      abasDivisoes.setAttribute("aria-label", locHud("SHINOBI.Hud.SubabasCarta", "Subabas da carta"));
      divisoes.removeAttribute("role");
      divisoes.removeAttribute("aria-label");
      divisoes.prepend(abasDivisoes);
      for (const b of divisoes.querySelectorAll(":scope > [data-divisao-acao]"))
        abasDivisoes.appendChild(b);
    }
    if (!abasDivisoes.querySelector("[data-divisao-acao]")) {
      for (const [id, nome] of [["ataque", locHud("SHINOBI.Hud.SubabaAtaque", "Ataque")],
        ["manobras", locHud("SHINOBI.Hud.SubabaManobras", "Manobras")],
        ["poder", locHud("SHINOBI.Hud.SubabaPoder", "Poder")],
        ["acoes", locHud("SHINOBI.Hud.SubabaAcoes", "Ações")],
        ["aptidoes", locHud("SHINOBI.Hud.SubabaAptidoes", "Aptidões")]]) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        // Frente 3: painel único da carta; antes lia dataset de
        // Equipamentos (inexistente aqui) e gerava "...-undefined".
        b.setAttribute("aria-controls", "shinobi-hud-painel");
        b.dataset.divisaoAcao = id;
        b.id = `shinobi-hud-divisao-${id}`;
        b.textContent = nome;
        b.title = nome;
        abasDivisoes.appendChild(b);
      }
    }
    for (const b of divisoes.querySelectorAll("[data-divisao-acao]")) {
      this._ligar(b, "keydown", (ev) => {
        const botoes = [...divisoes.querySelectorAll("[data-divisao-acao]:not([hidden])")];
        const i = botoes.indexOf(b);
        const alvo = ev.key === "ArrowRight" ? botoes[(i + 1) % botoes.length]
          : ev.key === "ArrowLeft" ? botoes[(i - 1 + botoes.length) % botoes.length]
          : ev.key === "Home" ? botoes[0] : ev.key === "End" ? botoes.at(-1) : null;
        if (alvo) { ev.preventDefault();
          for (const x of botoes) x.tabIndex = x === alvo ? 0 : -1;
          alvo.focus(); }
      }, { chave: "divisao-acao" });
      this._ligar(b, "click", () => {
        const id = b.dataset.divisaoAcao;
        const valida = (["padrao", "movimento"].includes(this._abaHud)
          && ["ataque", "manobras", "poder"].includes(id))
          || (["parcial", "completa"].includes(this._abaHud)
            && ["acoes", "aptidoes", "poder"].includes(id));
        if (!valida) return;
        this._divisaoHud ??= {};
        this._divisaoHud[this._abaHud] = id;
        const partes = CombatHud.partesDaAbaHud(this._abaHud, {
          divisao: id, ehMestre: !!globalThis.game?.user?.isGM });
        const faltam = partes.filter((pid) => !this._partesMontadasHud?.has(pid));
        if (faltam.length) void this.render({ parts: faltam });
        else this._aplicarVistaHud();
      }, { chave: "divisao-acao" });
    }
    // Caixa única de nível usado: chip compacto "Nv [máx]" na
    // linha das subabas (v3.77.79, Ricardo: ocupava muito espaço
    // em linha própria), visível só na subaba Poder, estado
    // único por ator; vaga reservada p/ clique não mudar.
    let nivel = el.querySelector(".hud-nivel-usado");
    if (!nivel) {
      nivel = document.createElement("span");
      nivel.className = "hud-nivel-usado";
      const rotulo = document.createElement("label");
      rotulo.htmlFor = "shinobi-hud-nivel-usado";
      rotulo.textContent = locHud("SHINOBI.Hud.NivelUsadoCurto", "Nv");
      const campo = document.createElement("input");
      campo.id = "shinobi-hud-nivel-usado";
      campo.type = "number";
      campo.dataset.nivelUsadoPoder = "";
      campo.min = "1"; campo.max = "10"; campo.step = "1";
      campo.inputMode = "numeric";
      campo.placeholder = locHud("SHINOBI.Hud.NivelUsadoMax", "máx");
      campo.autocomplete = "off";
      campo.title = locHud("SHINOBI.Hud.NivelUsadoDica", "Nível usado dos poderes");
      campo.setAttribute("aria-label", locHud("SHINOBI.Hud.NivelUsado", "Nível usado"));
      campo.setAttribute("aria-describedby", "shinobi-hud-nivel-usado-dica");
      const dica = document.createElement("span");
      dica.id = "shinobi-hud-nivel-usado-dica";
      dica.className = "sr-only";
      dica.textContent = locHud("SHINOBI.Hud.NivelUsadoDescricao", "Nível usado dos poderes.");
      nivel.append(rotulo, campo, dica);
    }
    if (nivel.parentElement !== divisoes) divisoes.appendChild(nivel);
    this._ligarNivelUsadoHud(nivel.querySelector("[data-nivel-usado-poder]"));
    // Painel único rolável dentro da carta aberta.
    let painel = el.querySelector(".hud-painel-rolavel");
    if (!painel) {
      painel = document.createElement("div");
      painel.className = "hud-painel-rolavel";
    }
    painel.id = "shinobi-hud-painel";
    painel.setAttribute("role", "tabpanel");
    painel.setAttribute("aria-label", locHud("SHINOBI.Hud.AcoesPersonagem", "Ações do personagem"));
    // Personagem: a seção recursos é o corpo da carta (deduplica
    // nó recriado por render parcial, preferindo o já no corpo).
    const recursosNos = [...el.querySelectorAll(".hud-recursos")];
    const recursos = recursosNos.find((n) => n.parentElement === corpo)
      ?? recursosNos[0] ?? null;
    for (const extra of recursosNos) if (extra !== recursos) extra.remove();
    if (recursos) corpo.appendChild(recursos);
    // Estado vazio fora do painel: painel hidden (Personagem sem
    // atributo, carta vazia) não pode esconder o aviso (v3.8.2).
    const vazios = [...el.querySelectorAll(".hud-vazio")];
    for (const extra of vazios.slice(1)) extra.remove();
    let vazio = vazios[0] ?? null;
    if (!vazio) {
      vazio = document.createElement("p");
      vazio.className = "hud-vazio";
      vazio.hidden = true;
    }
    corpo.append(divisoes, vazio, painel);
    // Todo o resto que o Foundry montou em conteudo é parte do painel.
    for (const filho of [...conteudo.children]) {
      if (filho === fichario || filho === painel) continue;
      painel.appendChild(filho);
    }
    // Atributos/sociais clicáveis da carta Personagem: abrem as
    // rolagens dentro da própria carta (sem suspender minimizada:
    // chip só é clicável com a carta aberta).
    for (const chip of el.querySelectorAll("[data-hud-atributo]")) {
      this._ligar(chip, "click", () => {
        const id = chip.dataset.hudAtributo;
        this._atributoHud = this._atributoHud === id ? null : id;
        // v3.77.354 — carta Personagem tem 238px fixos e as
        // rolagens abrem abaixo da dobra: sem rolar até elas, só
        // o título ROLAGENS aparecia cortado (print Ricardo).
        this._rolarRolagensPendenteHud = !!this._atributoHud;
        if (this._atributoHud && !this._partesMontadasHud?.has("rolagens")) {
          void this.render({ parts: ["rolagens"] });
        } else this._aplicarVistaHud();
      }, { chave: "chip-atributo" });
    }
  }

  /** Scroll do painel preservado entre renders parciais. */
  _ajustarAlturaHud() {
    const corpo = this.element?.querySelector(".hud-carta-corpo");
    if (!corpo) return;
    const chave = `${CombatHud._chaveAtorHud(this.actor)}|${this._abaHud ?? ""}|${this._divisaoHud?.[this._abaHud] ?? ""}`;
    this._scrollCartaHud ??= new Map();
    if (this._scrollCartaHud.has(chave)) corpo.scrollTop = this._scrollCartaHud.get(chave);
    this._ligar(corpo, "scroll", () => {
      const atual = `${CombatHud._chaveAtorHud(this.actor)}|${this._abaHud ?? ""}|${this._divisaoHud?.[this._abaHud] ?? ""}`;
      this._scrollCartaHud.set(atual, corpo.scrollTop);
    }, { passive: true, chave: "scroll-carta" });
  }

  /** Estado visual do fichário: carta aberta acima (ou nenhuma,
   * se minimizada), abas embaixo com minimizada marcada, subabas
   * da carta e caixa de nível só na subaba Poder. */
  _aplicarFicharioHud() {
    const el = this.element;
    if (!el?.classList?.contains("hud-fichario")) return;
    const minimizadas = new Set(this._apresentacaoAtual().cartasMinimizadas);
    // Carta Sensores condicional: sem sensor/Kumo Soukei a aba
    // some e a carta aberta volta p/ Personagem (nunca carta vazia).
    const temSensores = temCartaSensoresHud({
      sentidos: typeof this.actor?.sentidos === "function" ? this.actor.sentidos() : [],
      temKumoSoukei: (this.actor?.items ?? []).some((i) => idHijutsuItem(i) === "gorudogumo") });
    if (this._abaHud === "sensores" && !temSensores) this._abaHud = "personagem";
    const aberta = CARTAS_HUD.find((c) => c.id === this._abaHud) ?? null;
    el.classList.toggle("hud-painel-aberto", !!aberta);
    const carta = el.querySelector(".hud-carta");
    if (carta) {
      carta.hidden = !aberta;
      carta.dataset.carta = aberta?.id ?? "";
      // v3.77.355 — atributo aberto expande a carta Personagem
      // (CSS): ROLAGENS nasce abaixo da dobra dos 238px em todos
      // os atributos e só rolar escondia recursos/atributos.
      if (aberta?.id === "personagem" && this._atributoHud)
        carta.dataset.atributoAberto = this._atributoHud;
      else delete carta.dataset.atributoAberto;
      carta.setAttribute("aria-label", aberta ? locHud("SHINOBI.Hud.CartaNome", "Carta {nome}").replace("{nome}", nomeCartaHud(aberta)) : locHud("SHINOBI.Hud.NenhumaCartaAberta", "Nenhuma carta aberta"));
      // Frente 3 R3 — corpo focável anuncia a carta que rola.
      const corpoCarta = carta.querySelector(".hud-carta-corpo");
      if (corpoCarta) corpoCarta.setAttribute("aria-label",
        carta.getAttribute("aria-label"));
    }
    for (const aba of el.querySelectorAll("[data-carta-aba]")) {
      const c = CARTAS_HUD.find((x) => x.id === aba.dataset.cartaAba);
      if (!c) continue; // onda 231: aba desconhecida não degrada o fichário
      aba.hidden = c.id === "sensores" && !temSensores;
      const min = minimizadas.has(c.id) && aberta?.id !== c.id;
      const on = aberta?.id === c.id;
      aba.classList.toggle("on", on);
      aba.classList.toggle("min", min);
      aba.setAttribute("aria-expanded", on ? "true" : "false");
      // Frente 3 R7 — atalho anunciado só na carta aberta.
      if (on) aba.setAttribute("aria-keyshortcuts", "Escape");
      else aba.removeAttribute?.("aria-keyshortcuts");
      aba.tabIndex = on || (!aberta && aba === el.querySelector("[data-carta-aba]")) ? 0 : -1;
      const rotulo = locHud(min ? "SHINOBI.Hud.RestaurarCarta" : on ? "SHINOBI.Hud.MinimizarCarta" : "SHINOBI.Hud.AbrirCarta", min ? "Restaurar carta {nome}" : on ? "Minimizar carta {nome}" : "Abrir carta {nome}").replace("{nome}", nomeCartaHud(c));
      aba.setAttribute("aria-label", rotulo);
      // Frente 3 R9 — sem title: duplicava o aria-label (leitor
      // anunciava os dois) e o rótulo visível já diz Nome +/−.
      aba.removeAttribute?.("title");
      const sinal = aba.querySelector(".hud-fichario-sinal");
      if (sinal) sinal.textContent = on ? "−" : "+";
    }
    const recursos = el.querySelector(".hud-recursos");
    if (recursos) recursos.hidden = aberta?.id !== "personagem";
    const divisoes = el.querySelector(".hud-divisoes-acao");
    const subabas = Object.hasOwn(SUBABAS_CARTA_HUD, aberta?.id ?? "")
      ? SUBABAS_CARTA_HUD[aberta.id] : []; // onda 133
    if (divisoes) {
      divisoes.dataset.carta = aberta?.id ?? "";
      divisoes.hidden = !subabas.some((id) => ["ataque", "manobras", "poder", "acoes", "aptidoes"].includes(id))
        || ["equipamentos", "modos"].includes(aberta?.id);
      for (const b of divisoes.querySelectorAll("[data-divisao-acao]")) {
        b.hidden = !subabas.includes(b.dataset.divisaoAcao);
      }
    }
    // Nível usado nas vistas de poder (Padrão/Movimento › Poder e
    // Parcial/Completa), mesmo sem poder comprado: caixa some
    // parecia HUD quebrado no teste v3.8.1.
    const divisao = this._divisaoHud?.[this._abaHud]
      ?? (["parcial", "completa"].includes(aberta?.id) ? "acoes" : "ataque");
    const subabaPoder = (["padrao", "movimento"].includes(aberta?.id) && divisao === "poder")
      || (["parcial", "completa"].includes(aberta?.id) && divisao === "poder");
    const nivel = el.querySelector(".hud-nivel-usado");
    if (nivel) {
      nivel.hidden = !subabaPoder;
      const campo = nivel.querySelector("[data-nivel-usado-poder]");
      if (campo) campo.disabled = !subabaPoder; // vaga reservada, fora do Tab
      const ator = CombatHud._chaveAtorHud(this.actor);
      if (campo && campo.dataset.snsAtorNivel !== ator) {
        campo.dataset.snsAtorNivel = ator;
        campo.value = CombatHud.lerPadroesHud(this.actor).nivelUsadoPoder ?? "";
      }
    }
    const painel = el.querySelector(".hud-painel-rolavel");
    if (painel) painel.hidden = !aberta
      || (aberta.id === "personagem" && !this._atributoHud);
    // Onda 186 — Personagem (rolagens) não tem divisão/subaba:
    // sem reset, o painel ficava rotulado pela aba anterior oculta.
    if (!aberta || aberta.id === "personagem") this._rotularPainelHud(null);
    for (const chip of el.querySelectorAll("[data-hud-atributo]")) {
      const ativo = chip.dataset.hudAtributo === this._atributoHud;
      chip.classList.toggle("on", ativo);
      chip.setAttribute("aria-expanded", ativo ? "true" : "false");
    }
    // Rolagens só com atributo aberto na carta Personagem.
    const rolagens = el.querySelector(".hud-rolagens");
    if (rolagens) {
      const mostrar = aberta?.id === "personagem" && !!this._atributoHud
        && !this._secaoObsoletaDomHud(rolagens);
      rolagens.hidden = !mostrar;
      if (mostrar) {
        for (const det of rolagens.querySelectorAll("details")) det.open = true;
        for (const b of rolagens.querySelectorAll("button[data-action]")) {
          const id = this._atributoHud;
          b.hidden = !(
            (b.dataset.action === "rollHabilidade" && b.dataset.atributo === id)
            || (b.dataset.action === "rollAtributo" && b.dataset.atributo === id)
            || (b.dataset.action === "rollPericia" && b.dataset.atributo === id)
            || (b.dataset.action === "rollSocial"
              && (b.dataset.social === id
                || (b.dataset.atributoSocial ?? "").split(" ").includes(id))));
          if (this._indisponivelOcultoHud(b)) b.hidden = true;
        }
        for (const det of rolagens.querySelectorAll("details")) {
          det.hidden = ![...det.querySelectorAll("button[data-action]")]
            .some((b) => !b.hidden);
        }
      }
    }
    const conteudo = el.querySelector(".window-content");
    if (conteudo) conteudo.hidden = false;
    const rec = this.actor?.system?.recursos;
    if (rec?.vitalidade && rec?.chakra) {
      const estado = `${rec.vitalidade.value}/${rec.vitalidade.max}|${rec.chakra.value}/${rec.chakra.max}`;
      if (this._recursosAnunciadosHud && this._recursosAnunciadosHud !== estado)
        this._anunciarHud(locHud("SHINOBI.Loc.RecursosAnuncio",
          "Vitalidade {vit} de {vitMax}, Chakra {chakra} de {chakraMax}")
          .replace("{vit}", rec.vitalidade.value)
          .replace("{vitMax}", rec.vitalidade.max)
          .replace("{chakra}", rec.chakra.value)
          .replace("{chakraMax}", rec.chakra.max));
      this._recursosAnunciadosHud = estado;
    }
  }

  /**
   * Vista da carta aberta (só DOM): botão aparece se a classificação
   * (descritor/dataset, fluxo-uso) põe ele na carta; indisponível
   * some (exceto modo ativo/destaque); seção/linha/details vazios
   * somem; toque manual em details sempre vence. Personagem mostra
   * recursos (+ rolagens do atributo); sem carta aberta, painel some.
   */
  _aplicarVistaHud() {
    const el = this.element;
    if (!el) return 0;
    const filtro = ["padrao", "movimento", "parcial", "completa",
      "equipamentos", "modos", "sensores"].includes(this._abaHud) ? this._abaHud : null;
    const ativo = !!filtro || !!this._atributoHud;
    // Onda 168 — compacto 1× por vista e custo da linha 1× por
    // linha (antes classList.contains + querySelector por botão).
    const compacto = el.classList?.contains("hud-layout-compacto");
    const custoLinhaCache = new Map();
    let visiveis = 0;
    for (const secao of el.querySelectorAll("section")) {
      if (secao.classList.contains("window-content")
        || secao.classList.contains("hud-carta")) continue;
      if (this._secaoObsoletaDomHud(secao)) { secao.hidden = true; continue; }
      let tituloGrupo = "";
      const botoes = [];
      // Onda 168 — classe/naInfo da seção 1× (antes split por botão).
      const classeSecao = String(secao.className ?? "").split(/\s+/)
        .find((c) => c.startsWith("hud-")) ?? "";
      const naInfo = secao.classList?.contains("hud-recursos");
      const ehManobras = secao.classList?.contains("hud-manobras");
      for (const no of secao.querySelectorAll("h3, button[data-action]")) {
        if (no.tagName === "H3") { tituloGrupo = no.textContent ?? ""; continue; }
        if (no.dataset.hudDestaque) { no.hidden = false; continue; }
        botoes.push(no);
        if (no.dataset.action === "subAbaModos") {
          no.hidden = filtro !== "modos";
          continue;
        }
        if (no.dataset.action === "subAbaEquipamentos") {
          no.hidden = filtro !== "equipamentos";
          continue;
        }
        const linha = no.closest?.("li, .item");
        if (linha && !custoLinhaCache.has(linha))
          custoLinhaCache.set(linha,
            linha.querySelector?.(".item-custo")?.textContent ?? "");
        const datasetBotao = { ...no.dataset, snsId: this._snsIdDoBotao(no) ?? undefined };
        const custos = CombatHud.custosAcaoBotaoHud({
          acao: no.dataset.action, dataset: datasetBotao,
          textoBotao: no.textContent ?? "",
          textoCusto: no.querySelector?.(".hud-custo")?.textContent ?? "",
          textoLinhaCusto: linha ? custoLinhaCache.get(linha) : "",
          grupo: ehManobras ? tituloGrupo : ""
        });
        const abaBotao = CombatHud.abaDoBotaoHud({
          acao: no.dataset.action, dataset: datasetBotao, secao: classeSecao, custos
        });
        no.dataset.hudAbaAtual = abaBotao ?? "";
        let passa = true;
        if (!compacto || naInfo) passa = true;
        else if (abaBotao === null) passa = false;
        else if (filtro) passa = abaBotao === filtro || abaBotao === "todas"
          || custos.includes(filtro);
        else passa = false;
        if (filtro && no.dataset.action === "alternarMetaControle") passa = true;
        if (compacto && !naInfo && this._atributoHud) passa = false;
        if (passa && this._indisponivelOcultoHud(no)) passa = false;
        no.hidden = !passa;
        if (passa && ativo) visiveis++;
      }
      for (const linha of secao.querySelectorAll("li.item, .item, li.hud-estado")) {
        if (linha.querySelector?.("[data-hud-destaque]")) { linha.hidden = false; continue; }
        if (!ativo) { linha.hidden = false; continue; }
        const dentro = [...linha.querySelectorAll("button[data-action]")]
          .filter((b) => !b.dataset.hudDestaque);
        // v3.77.248 — chip de informação (passiva/defesa/reação)
        // mantém a linha-pai visível mesmo com botões ocultos.
        const chipVisivel = !!linha.querySelector?.(".hud-chip-info:not([hidden])");
        if (dentro.length) linha.hidden = !chipVisivel && dentro.every((b) => b.hidden);
      }
      for (const detalhes of secao.querySelectorAll("details")) {
        const manual = detalhes.dataset.snsAbertoManual === undefined ? null
          : detalhes.dataset.snsAbertoManual === "1";
        if (manual !== null) this._definirDetailsAbertoHud(detalhes, manual);
        if (detalhes.classList?.contains("hud-poder-origem")
          || detalhes.classList?.contains("hud-contexto-poder")) {
          const divisaoAtual = this._divisaoHud?.[this._abaHud] ?? (["parcial", "completa"].includes(this._abaHud) ? "acoes" : "ataque");
          // Poder por origem só na subaba Poder (Parcial/Completa
          // divididas, Ricardo 2026-12-21).
          detalhes.hidden = !((["padrao", "movimento", "parcial", "completa"].includes(filtro)
            && divisaoAtual === "poder"));
          // Só origem vazia some; contexto tem controles sem botão
          // e origem só com passivas continua sendo informação.
          if (detalhes.classList?.contains("hud-poder-origem")) {
            detalhes.hidden = detalhes.hidden
              || !detalhes.querySelector?.(
                "button[data-action]:not([hidden]), .hud-chip-info");
          }
        }
      }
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
      for (const titulo of secao.querySelectorAll(":scope > h3")) {
        let algum = false;
        for (let irmao = titulo.nextElementSibling;
          irmao && irmao.tagName !== "H3"; irmao = irmao.nextElementSibling) {
          if (!irmao.hidden) algum = true;
        }
        titulo.hidden = ativo && !algum;
      }
      const status = secao.classList?.contains("hud-recursos");
      const secaoVazia = botoes.length === 0
        && !secao.querySelector?.(".hud-chip-info, .item-nome, select, input");
      secao.hidden = status ? false
        : ativo && (secaoVazia || (botoes.length > 0 && botoes.every((b) => b.hidden)
          && !secao.querySelector?.(".hud-chip-info:not([hidden])")));
      if (!ativo && !status) secao.hidden = true;
    }
    this._aplicarSubAbaModos();
    this._aplicarDivisaoEquipamentosHud();
    this._aplicarDivisaoAcaoHud();
    this._aplicarEstadoVazioHud(filtro);
    this._aplicarFicharioHud();
    this._ajustarAlturaHud();
    if (this._rolarRolagensPendenteHud) this._rolarParaRolagensHud();
    return visiveis;
  }

  /** Rola o corpo da carta até o título ROLAGENS (abertura de
   * atributo): conteúdo nasce abaixo da dobra dos 238px. */
  _rolarParaRolagensHud() {
    this._rolarRolagensPendenteHud = false;
    const corpo = this.element?.querySelector(".hud-carta-corpo");
    const rolagens = this.element?.querySelector(".hud-rolagens");
    if (!corpo || !rolagens || rolagens.hidden) return;
    try {
      // Carta expandida já mostra tudo: rolar só na janela baixa,
      // quando ROLAGENS continua fora da vista (v3.77.355).
      if (rolagens.getBoundingClientRect().bottom
        <= corpo.getBoundingClientRect().bottom) return;
      corpo.scrollTop += rolagens.getBoundingClientRect().top
        - corpo.getBoundingClientRect().top - 6;
    } catch { /* DOM parcial: vista já aplicada */ }
  }

  /** Carta/subaba sem ação visível: estado vazio, não branco
   * (Movimento abre na divisão sem custo Movimento). */
  _aplicarEstadoVazioHud(filtro) {
    const painel = this.element?.querySelector(".hud-painel-rolavel");
    const vazio = this.element?.querySelector(".hud-vazio");
    if (!painel || !vazio) return;
    // Ação em seção recolhida existe (cabeçalho visível p/ expandir):
    // não é vista vazia (Manobras, teste v3.8.4).
    // Botão visível em qualquer parte da carta conta (parte
    // recém-montada pode estar fora do painel): aviso de vazio
    // junto de ataques listados foi o bug ao vivo v3.77.94.
    const algum = [...(this.element?.querySelectorAll("button[data-action]:not([hidden]), .hud-chip-info:not([hidden])") ?? [])]
      .some((b) => {
        const oculto = b.closest("[hidden]");
        return (!oculto || oculto.classList.contains("hud-recolhido-conteudo"))
          && !["subAbaModos", "subAbaEquipamentos"].includes(b.dataset?.action);
      });
    const nomes = Object.fromEntries(CARTAS_HUD.map((c) => [c.id, nomeCartaHud(c)]));
    // Motivo visível, não só tooltip (teste v3.8.4): poder sem
    // origem comprada, grupo de equipamento vazio, ator sem itens.
    const divisao = this._divisaoHud?.[filtro] ?? (["parcial", "completa"].includes(filtro) ? "acoes" : "ataque");
    const grupoEquip = ["armas", "utilitarios", "consumiveis"]
      .includes(this._grupoEquipamentoHud) ? this._grupoEquipamentoHud : "armas";
    const motivoEquip = filtro === "equipamentos"
      ? painel.querySelector(`[data-divisao-equipamento="${grupoEquip}"]`)?.title : "";
    vazio.textContent = motivoEquip?.startsWith("Sem ")
      ? `${motivoEquip} ${locHud("SHINOBI.Hud.NestePersonagem", "neste personagem")}.`
      : divisao === "poder" && !painel.querySelector(".hud-poder-origem")
        ? locHud("SHINOBI.Hud.NenhumPoderComprado", "Nenhum poder comprado neste personagem.")
        : locHud("SHINOBI.Hud.SemAcaoVista", "Nenhuma ação de {carta} nesta vista")
          .replace("{carta}", nomes[filtro] ?? "")
          + (this.actor?.items?.size ? "" : ` — ${locHud("SHINOBI.Hud.SemItensComprados", "personagem sem itens comprados")}`) + ".";
    // Modos sem modo visível também é vista vazia: a seção existir
    // (subabas) não é conteúdo (teste ao vivo v3.77.364).
    vazio.hidden = !filtro || algum;
  }

  /** Subaba ativa de Modos: só o grupo dela aparece. */
  _aplicarSubAbaModos() {
    const el = this.element;
    if (!el) return;
    // Onda 231: estado fora da whitelist não monta seletor inválido.
    let sub = ["manobra", "poder", "aptidao"].includes(this._subAbaModos)
      ? this._subAbaModos : "manobra";
    this._subAbaModos = sub;
    const botaoSub = el.querySelector(`[data-subaba-modos="${sub}"]`);
    if (botaoSub?.disabled || botaoSub?.getAttribute?.("aria-disabled") === "true") { sub = "manobra"; this._subAbaModos = sub; }
    for (const grupo of el.querySelectorAll("[data-grupo-modos]")) {
      grupo.hidden = this._abaHud !== "modos" || grupo.dataset.grupoModos !== sub;
    }
    for (const b of el.querySelectorAll("[data-subaba-modos]")) {
      const ativa = b.dataset.subabaModos === sub;
      b.classList.toggle("on", ativa);
      b.setAttribute("aria-selected", ativa ? "true" : "false");
      // Frente 3: grupo vazio não tem painel (template omite);
      // reaplicar sem condição recriava referência morta.
      if (el.querySelector(`[data-grupo-modos="${b.dataset.subabaModos}"]`))
        b.setAttribute("aria-controls", `shinobi-hud-painel-modos-${b.dataset.subabaModos}`);
      else b.removeAttribute?.("aria-controls");
      b.tabIndex = ativa ? 0 : -1;
    }
    if (this._abaHud === "modos")
      this._rotularPainelHud(el.querySelector(`[data-subaba-modos="${sub}"]`));
  }

  /** Divisão ativa: Padrão/Movimento (Ataque|Manobras|Poder),
   * Parcial/Completa (Ações|Aptidões|Poder, Ricardo
   * 2026-12-21). */
  _aplicarDivisaoAcaoHud() {
    const el = this.element;
    if (!el) return;
    const validas = ["parcial", "completa"].includes(this._abaHud)
      ? ["acoes", "aptidoes", "poder"]
      : ["ataque", "manobras", "poder"];
    const divisaoBruta = this._divisaoHud?.[this._abaHud] ?? validas[0];
    const divisao = validas.includes(divisaoBruta) ? divisaoBruta : validas[0];
    for (const b of el.querySelectorAll("[data-divisao-acao]")) {
      const on = b.dataset.divisaoAcao === divisao;
      b.classList.toggle("on", on);
      b.setAttribute("aria-controls", "shinobi-hud-painel");
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    }
    if (["padrao", "movimento", "parcial", "completa"].includes(this._abaHud))
      this._rotularPainelHud(el.querySelector(`[data-divisao-acao="${divisao}"]`));
    if (["parcial", "completa"].includes(this._abaHud)) {
      // Vista por seção: Aptidões = aptidões/sentidos; Poder =
      // jutsus/efeitos/bijuu/jinchuuriki/kuchiyose; Ações = resto
      // (manobras, ferramentas, kugutsu, samurai, armas de fogo).
      // Impedir Selos/Seguir Passo vivem na seção de jutsus mas
      // são ações: aparecem em Ações, somem em Poder.
      const vistaCarta = (classe) => classe === "hud-sentidos" ? "sensores" : ["hud-aptidoes"].includes(classe)
        ? "aptidoes"
        : ["hud-jutsus", "hud-bijuu", "hud-jinchuuriki", "hud-kuchiyose"].includes(classe)
          ? "poder" : "acoes";
      for (const secao of el.querySelectorAll("section")) {
        if (secao.classList.contains("window-content")
          || secao.classList.contains("hud-recursos")
          || secao.classList.contains("hud-carta")) continue;
        const classe = String(secao.className ?? "").split(/\s+/)
          .find((c) => c.startsWith("hud-")) ?? "";
        const vista = vistaCarta(classe);
        if (classe === "hud-jutsus" && divisao !== "aptidoes") {
          for (const b of secao.querySelectorAll("button[data-action]")) {
            if (["impedirSelos", "seguirPasso"].includes(b.dataset.action))
              b.hidden = divisao !== "acoes";
            else if (divisao === "acoes") b.hidden = true;
          }
          for (const det of secao.querySelectorAll(
            "details.hud-poder-origem, details.hud-contexto-poder"))
            det.hidden = divisao !== "poder" || det.hidden;
          const algum = [...secao.querySelectorAll("button[data-action]")]
            .some((b) => !b.hidden);
          secao.hidden = !algum;
        } else if (classe === "hud-meta-secao") {
          secao.hidden = divisao === "acoes"
            || !secao.querySelector("button[data-action]:not([hidden])");
        } else if (vista !== divisao) secao.hidden = true;
      }
      return;
    }
    if (this._abaHud === "sensores") {
      for (const secao of el.querySelectorAll("section")) {
        if (secao.classList.contains("window-content")
          || secao.classList.contains("hud-recursos")
          || secao.classList.contains("hud-carta")) continue;
        // Obsoleta (ator anterior) nunca desesconde: esta vista
        // roda antes do fichário voltar p/ Personagem sem sensor.
        secao.hidden = !secao.classList.contains("hud-sentidos")
          || this._secaoObsoletaDomHud(secao);
      }
      return;
    }
    if (!["padrao", "movimento"].includes(this._abaHud)) return;
    for (const secao of el.querySelectorAll("section")) {
      if (secao.classList.contains("window-content")
        || secao.classList.contains("hud-recursos")
        || secao.classList.contains("hud-carta")) continue;
      const classe = String(secao.className ?? "").split(/\s+/)
        .find((c) => c.startsWith("hud-")) ?? "";
      for (const b of secao.querySelectorAll("button[data-action]")) {
        if (b.hidden || b.dataset.action === "subAbaModos"
          || b.dataset.action === "alternarMetaControle") continue;
        if (CombatHud.divisaoBotaoHud({ acao: b.dataset.action,
          dataset: b.dataset, secao: classe }) !== divisao) b.hidden = true;
      }
      for (const linha of secao.querySelectorAll("li.item, .item, li.hud-estado")) {
        const dentro = [...linha.querySelectorAll("button[data-action]")]
          .filter((b) => !b.dataset.hudDestaque);
        const chipVisivel = !!linha.querySelector?.(".hud-chip-info:not([hidden])");
        if (dentro.length && !chipVisivel && dentro.every((b) => b.hidden)) linha.hidden = true;
      }
      for (const detalhes of secao.querySelectorAll(
        "details.hud-poder-origem, details.hud-contexto-poder")) {
        detalhes.hidden = divisao !== "poder"
          || (detalhes.classList?.contains("hud-poder-origem")
            && !detalhes.querySelector?.(
              "button[data-action]:not([hidden]), .hud-chip-info"));
      }
      const visiveis = [...secao.querySelectorAll("button[data-action]")]
        .some((b) => !b.hidden);
      if (!visiveis) secao.hidden = true;
    }
  }

  static #onSubAbaModos(event, target) {
    if (target.disabled || target.getAttribute?.("aria-disabled") === "true") return;
    this._subAbaModos = ["manobra", "poder", "aptidao"]
      .includes(target.dataset.subabaModos)
      ? target.dataset.subabaModos : "manobra"; // onda 133
    this._aplicarVistaHud();
  }

  /** Divisão de Equipamentos: Armas|Utilitários|Consumíveis. */
  static #onSubAbaEquipamentos(event, target) {
    if (target.disabled || target.getAttribute?.("aria-disabled") === "true") return;
    this._grupoEquipamentoHud = ["armas", "utilitarios", "consumiveis"]
      .includes(target.dataset.divisaoEquipamento)
      ? target.dataset.divisaoEquipamento : "armas"; // onda 133
    this._aplicarVistaHud();
  }

  _aplicarDivisaoEquipamentosHud() {
    const el = this.element;
    if (!el) return;
    const grupos = [...el.querySelectorAll("[data-grupo-equipamento]")];
    if (!grupos.length) {
      // Onda 90 — sem nenhum grupo, a aba ativa continua focável:
      // tabIndex -1 em todas deixava o tablist inalcançável e o
      // motivo ("Sem armas…") nunca era ouvido.
      if (!["armas", "utilitarios", "consumiveis"].includes(this._grupoEquipamentoHud))
        this._grupoEquipamentoHud = "armas"; // onda 231
      for (const b of el.querySelectorAll("[data-divisao-equipamento]")) {
        const on = b.dataset.divisaoEquipamento === this._grupoEquipamentoHud;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.removeAttribute?.("aria-controls"); // sem grupo, sem painel
        b.tabIndex = b.dataset.divisaoEquipamento === this._grupoEquipamentoHud ? 0 : -1;
      }
      if (this._abaHud === "equipamentos")
        this._rotularPainelHud(el.querySelector(
          `[data-divisao-equipamento="${this._grupoEquipamentoHud}"]`));
      return;
    }
    let ativo = ["armas", "utilitarios", "consumiveis"]
      .includes(this._grupoEquipamentoHud) ? this._grupoEquipamentoHud : "armas";
    if (!grupos.some((g) => g.dataset.grupoEquipamento === ativo)) {
      ativo = grupos.map((g) => g.dataset.grupoEquipamento)
        .find((g) => ["armas", "utilitarios", "consumiveis"].includes(g)) ?? "armas";
      this._grupoEquipamentoHud = ativo;
    }
    for (const grupo of grupos) {
      grupo.hidden = this._abaHud !== "equipamentos"
        || grupo.dataset.grupoEquipamento !== ativo;
    }
    for (const b of el.querySelectorAll("[data-divisao-equipamento]")) {
      const on = b.dataset.divisaoEquipamento === ativo;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      if (grupos.some((g) => g.dataset.grupoEquipamento === b.dataset.divisaoEquipamento))
        b.setAttribute("aria-controls", `shinobi-hud-painel-equipamento-${b.dataset.divisaoEquipamento}`);
      else b.removeAttribute?.("aria-controls");
      b.tabIndex = on ? 0 : -1;
    }
    if (this._abaHud === "equipamentos")
      this._rotularPainelHud(el.querySelector(
        `[data-divisao-equipamento="${ativo}"]`));
  }

  /** Nova rodada: limites por rodada voltam (estado persistente). */
  sincronizarRodada(rodada, combatId = null, combat = null) {
    if (combat) {
      const participa = [...(combat.combatants ?? [])].some((c) =>
        (c.actor?.uuid ?? "") === (this.actor?.uuid ?? "__sem-ator__")
        || (this._tokenId && (c.tokenId ?? c.token?.id) === this._tokenId));
      if (!participa) return;
    }
    if (this._estado.round === null || rodada !== this._estado.round || (combatId && this._estado.combatId !== combatId)) {
      resetarRodadaEstado(this._estado, rodada, combatId ?? this._estado.combatId);
      this._alvosSet = null;
      this._agendarSalvarEstado(["combatId", "round", "recargasRapidas", "utilitaristaUsado",
        "ataqueOportunoUsado", "fintarUsada", "modoInvestida", "alvosLocalizados"]);
    }
  }

  /**
   * v2.59.0 — Efeitos de início de turno vivem no ator
   * (processarInicioTurnoCombate, documents.mjs) e rodam sem HUD
   * aberto; aqui só re-renderiza as partes afetadas.
   */
  async sincronizarTurno(combat) {
    const cb = combat?.combatant;
    const mesmoToken = !this._tokenId || !cb?.tokenId || cb.tokenId === this._tokenId;
    if (cb?.actor?.uuid && cb.actor.uuid === this.actor?.uuid && mesmoToken) {
      this._sincronizarEstadoDaFlag();
      this.render({ parts: ["ataques", "modos", "recursos"] });
    }
  }

  /** Onda 78 — Cena nova/combate encerrado: o reset é ÚNICO no ator
   * (resetarEstadoCena, cliente executor); o HUD só relê a flag e
   * re-renderiza. Antes cada cliente com HUD aberto resetava o ator
   * exibido — inclusive fora do combate e duplicando o reset do
   * mestre. Gate: ator participante do combate dado; sem combate
   * (nova cena explícita), só relê/renderiza. */
  async resetarCena(combate = null) {
    if (!this.actor) return false;
    if (combate) {
      const participa = [...(combate.combatants ?? [])]
        .some((c) => (c.actorId ?? c.actor?.id) === this.actor.id);
      if (!participa) return false;
      if (!clienteExecutaTurno(this.actor)) {
        this._sincronizarEstadoDaFlag();
        this.render({ parts: ["ataques", "modos", "recursos"] });
        return false;
      }
    }
    this._sincronizarEstadoDaFlag();
    this._alvosSet = null;
    this.render({ parts: ["ataques", "modos", "recursos"] });
    return true;
  }

  async close(options = {}) {
    const geracao = options?._geracaoObsoleta
      ? CombatHud._geracaoHud : ++CombatHud._geracaoHud;
    clearTimeout(this._anuncioTimerHud);
    this._esconderPreviaAcaoHud?.();
    if (CombatHud.instance === this) {
      CombatHud.instance = null;
      // v2.26.2 — fechar manualmente com o token selecionado dispensa
      // o HUD para esse ator até a próxima mudança de seleção.
      if (!options?.pelaSelecao) CombatHud.dispensadoPara = CombatHud._chaveDispensadoHud(this.actor, this._tokenId);
    }
    // v3.3.0 — flush do debounce: fechar logo após mudar estado persiste.
    // v3.77.326 — sem travar: documento apagado não grava
    // (semSalvarEstado) e gravação que rejeita/demora (ator
    // apagado, socket) não segura o fechamento — teto de 2 s.
    if (this._estadoPendente) {
      clearTimeout(this._salvarEstadoTimer);
      if (options?.semSalvarEstado) {
        this._estadoPendente = false;
        this._estadoSujo?.clear?.();
      } else {
        await Promise.race([
          this._salvarEstado().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 2000))]);
      }
    }
    const fechado = await super.close(options);
    // Só desliga o toggle se nenhum show novo assumiu no meio.
    if (geracao === CombatHud._geracaoHud && !CombatHud.instance?.rendered)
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
    // Onda 168 — padrões vazios das listas gateadas por parte abaixo.
    context.equipamentos = []; context.ataquesArmas = [];
    context.armasEquipaveis = []; context.utilitariosHud = [];
    context.consumiveisHud = []; context.jutsusNinpou = [];
    context.jinchuuriki = { tem: false };
    // Poderes enriquecidos: custo efetivo (custo explícito, senão nível
    // usado — LB p. 84–86) e se há chakra para usar (o botão desabilita;
    // a validação de verdade vive em ShinobiItem.usar()).
    const chakraAtual = sys?.recursos?.chakra?.value ?? 0;
    const vitalidadeAtual = sys?.recursos?.vitalidade?.value ?? 0;
    context.nivelUsadoPoderHud = CombatHud.lerPadroesHud(actor).nivelUsadoPoder ?? "";
    context.saldoChakra = chakraAtual;
    context.saldoVitalidade = vitalidadeAtual;
    // Onda 96 — exausto é da carta Personagem (recursos): fora do
    // bloco de poderes, senão render só-recursos perdia o aviso.
    context.exaustoChakraZero = sys?.derivados?.exaustoChakraZero ?? false;
    if (querParte("poderes")) {
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): com o toggle
    // "queimar calorias", o custo de chakra é pago em Vitalidade
    // (2 Vit = 1 chakra) — o botão "Rolar" desabilita pela Vitalidade
    // nesse caso; a validação de verdade vive em ShinobiItem.usar().
    const temCorpulencia = typeof actor?.temCorpulencia === "function" ? actor.temCorpulencia() : false;
    // R14: tile desabilita pelo recurso que o clique vai pagar —
    // queima ligada: Vitalidade (2 por chakra + custo próprio);
    // senão chakra e custo de Vitalidade próprio (executor idem).
    const semSaldoQueima = (custoChakra, custoVitalidade = 0) => {
      const c = custoChakra ?? 0, cv = custoVitalidade ?? 0;
      return (this.queimarCalorias && temCorpulencia)
        ? vitalidadeAtual < 2 * c + cv
        : chakraAtual < c || vitalidadeAtual < cv;
    };
    // Poderes: jutsus + hijutsus (v0.4.0). O HUD mostra só o uso em
    // combate (nome, custo, botão) — a mecânica vive na ficha/item.
    // Onda 75: Poder/Ver Texto/sem ação = controle (chip), Baika/
    // portões = modo (dono do débito na aba Modos) — sem Rolar.
    // v3.77.248 — descritor central manda (tipoSuperficie); texto
    // de ação só é fallback manual. Baika/portões: dono em Modos.
    const classificarEfeito = (e, snsId) => {
      const apres = apresentacaoEfeito(snsId, {
        acao: e.acao ?? "",
        modoDono: e.id === "baikaNoJutsu"
          || ["kaimon", "kyuumon", "seimon", "shoumon", "tomon",
            "keimon", "kyoumon", "shimon"].includes(e.id) });
      // R16: rotuloChip (Passiva/Modo/…) localizado na superfície.
      // R17: custoTexto (fórmulas) idem; caixa de declaração Nara
      // (LB p.169) só nos efeitos que o executor aceita.
      return { ...apres,
        rotuloChip: localizarRotuloChipHud(apres.rotuloChip, locHud),
        custoTexto: localizarCustoTextoHud(apres.custoTexto, locHud),
        naraCena: ["kageShibari", "kageMane"].includes(e.id),
        naraIntencao: e.id === "kageManeShuriken",
        // R19 F3/R20: Hipnose sem subCustos no descritor — nota
        // honesta na linha; com subCustos (F1/F2) os sub-botões
        // abaixo registram o subefeito e a nota some.
        hipnoseEscolha: e.id === "hipnoseSharingan"
          && !(apres.subCustos?.length) };
    };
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
      // R37 — efeito escolhido com gate de aptidao fechado
      // (extras Shikigami) nao some: entra desabilitado com
      // motivo; nao escolhido segue fora (catalogo nao vaza).
      const listaEfeitosHud = hijutsu ? efeitosDoItemHijutsu(i) : [];
      const escolhaHud = hijutsu ? estadoEscolhaHijutsu(i) : null;
      const gateAptidaoDe = (e, lista) => estadoGateAptidaoRequerida(
        actor, e, lista.find((x) => x.id === (e.requerAptidaoId ?? ""))?.nome ?? "");
      const gateAptidaoBloqueiaEscolhido = (e) =>
        gateAptidaoDe(e, listaEfeitosHud).bloqueia
        && (escolhaHud.poderRestrito
          ? escolhaHud.disponiveis.includes(e.id)
          : escolhaHud.porNivel.includes(e.id));
      const efeitos = hijutsu
        ? listaEfeitosHud
          .filter((e) => (e.acao ?? "") !== "Item"
            && (efeitoClaHijutsuVisivel(e, { ...posseClaHijutsu(actor), container: i })
              || gateAptidaoBloqueiaEscolhido(e)))
          .map((e) => {
            // Onda 110 — tile no nível da caixa (o que a cobrança
            // usa em usarEfeitoClaHijutsu), não no do container:
            // "Nv 3 · 7 Chakra" cobrando 3 era saldo stale.
            const nivelEfeitoHud = resolverNivelUsadoHud({
              informado: context.nivelUsadoPoderHud === "" ? null : context.nivelUsadoPoderHud,
              minimo: typeof e.nivel === "number" ? e.nivel : 1, comprado: nivelItem }).nivel;
            // v3.77.320 — Dokujutsu/Ninpou: efeito comum sem custo
            // fechado custa o nivel usado (tile = cobranca).
            const custoEfeitoHud = custoBaseEfeitoRestrito(actor, e,
              { nivelUsado: nivelEfeitoHud, comprado: nivelItem,
                origemId: origemIdEfeito,
                dokujutsu: idHijutsuItem(i) === "dokujutsu" });
            // R33/R37 — gates visiveis: decisao do executor/
            // catalogo, texto localizado no mesmo campo que o
            // template mostra (nota + aria + data-motivo).
            const gateAptidao = gateAptidaoDe(e, listaEfeitosHud);
            const motivoVertente = motivoVertenteJitonTexto(actor, i, e.id);
            const preReqH1Texto = [gateAptidao.texto, motivoVertente,
              estadoGateH1(actor, e.id)].filter(Boolean).join("; ");
            const preReqH1Bloqueia = gateAptidao.bloqueia
              || !!motivoVertente || gateH1Bloqueia(actor, e.id);
            return {
            id: e.id, nome: e.nome, nivel: e.nivel, acao: localizarCustoAcaoHud(e.acao, locHud), tecnica: /^Técnica\b/.test(e.descricao??""),
            snsId: origemIdEfeito
              ? `sns.efeito-restrito.${origemTipoEfeito}-${origemIdEfeito}.${e.id}` : "",
            custoChakra: custoEfeitoHud,
            custoVitalidade: e.custoVitalidade ?? null,
            ...classificarEfeito(e, origemIdEfeito ? `sns.efeito-restrito.${origemTipoEfeito}-${origemIdEfeito}.${e.id}` : ""),
            nivelUsadoEfetivo: nivelEfeitoHud,
            // R39 — Lariat: campo de distancia da cena so com
            // a evolucao comprada (numeros do plano, helper).
            lariatDistancia: e.id === "lariat"
              ? (() => { const est = estadoLariatDistancia(nivelItem);
                  return est ? { nota: notaLariatDistancia(est,
                    locHud("SHINOBI.Loc.LariatDistanciaNota",
                      "Sem declarar a distância, nenhum bônus da evolução é somado. Se esse bônus soma com o bônus base do efeito não consta — mesa confere.")) } : null; })()
              : null,
            saldoChakra: chakraAtual,
            // v2.26.0 — emblema do clã nas aptidões de clã (Uchiha/Uzumaki).
            img: e.img ?? null,
            acima: typeof e.nivel === "number" && e.nivel > nivelItem,
            semChakra: semSaldoQueima(custoEfeitoHud, e.custoVitalidade),
            preReqH1Texto, preReqH1Bloqueia,
            desabilitado: preReqH1Bloqueia
              || (typeof e.nivel === "number" && e.nivel > nivelItem)
              || semSaldoQueima(custoEfeitoHud, e.custoVitalidade),
            custosPk: (e.custosPk ?? []).map((s) => ({ id: s.id, nome: s.nome, custoPk: s.custoPk, acao: localizarCustoAcaoHud(s.acao, locHud) })),
            // v3.77.323 — sub-acoes H1/H2 lote 4 (Caminhos, Armadura
            // de Raios, Shikigami): botao proprio quando o efeito nao
            // rola pelo fluxo principal; PK ja tem botao custosPk.
            // Lote C2: subações do descritor (Kamui/Kagutsuchi)
            // viram botão próprio via usarEfeitoClaHijutsu+subId.
            subAcoesUso: (() => {
              const apres = classificarEfeito(e, origemIdEfeito
                ? `sns.efeito-restrito.${origemTipoEfeito}-${origemIdEfeito}.${e.id}` : "");
              if (!["kamui", "kagutsuchi", "hipnoseSharingan"].includes(e.id)) return [];
              return (apres.subCustos ?? []).map((sc) => ({
                id: sc.id, nome: sc.nome, acao: localizarCustoAcaoHud(sc.acao ?? "", locHud),
                custoTexto: `${sc.custoChakra ?? (["paralisar", "roubarTecnica"].includes(sc.id) ? locHud("SHINOBI.Loc.HipnoseCustoBaseMais", "5 + valor declarado") : `${locHud("SHINOBI.Loc.FichaVerTexto", "ver texto")} Chakra`)}${sc.custoVisao ? ` + ${sc.custoVisao} ${locHud("SHINOBI.Loc.VisaoMinusculo", "visão")}` : ""}` }));
            })(),
            subAcoesLote4: (() => {
              const apres = classificarEfeito(e, origemIdEfeito
                ? `sns.efeito-restrito.${origemTipoEfeito}-${origemIdEfeito}.${e.id}` : "");
              const plano = planoLote4H1H2(origemIdEfeito, e.id,
                { nivelUsado: nivelEfeitoHud,
                  espirito: actor?.atributo?.("esp") ?? 0,
                  vigor: actor?.atributo?.("vig") ?? 0,
                  arte: actor?.pericia?.("arte") ?? 0,
                  forca: actor?.atributo?.("for") ?? 0 });
              // Rolável com subações exigidas (Tendō): sub-botões
              // aparecem; "uso" genérico não duplica o Rolar.
              if (apres.rolavel && e.acao !== "Aptidão"
                && !plano?.exigeSubAcao) return [];
              return (plano?.subAcoes ?? [])
                .filter((s) => s.custoPk === null
                  && !(apres.rolavel && s.id === "uso"))
                .map((s) => ({ ...s, origemId: origemIdEfeito,
                  preReqH1Texto, preReqH1Bloqueia,
                  custoTexto: s.custoVitalidade > 0
                    ? `${s.custoVitalidade} ${locHud("SHINOBI.Vitalidade", "Vitalidade")}`
                    : s.custoChakra === null
                      ? locHud("SHINOBI.Loc.CustoMesa", "mesa")
                    : s.custoChakra === 0
                      ? locHud("SHINOBI.Loc.CustoSemCusto", "sem custo")
                    : `${s.custoChakra} Chakra` }));
            })(),
            // v2.22.0 — Efeitos de tamanho com uso no HUD (Baika,
            // Jiton II, Jinton, Kibaku Nendo).
            botaoTamanho: ["nikudanSensha", "bunbunBaika", "choudanBakugeki", "membrosDeFerro", "golemDePedra", "montaria"].includes(e.id)
            };
          })
        : [];
      // Onda 75: botão Canhão restrito na vista do container quando
      // a origem é CANHAO_RESTRITO e o efeito-poder foi escolhido
      // (ou concedido Nv1) — chama usarCanhaoRestrito existente.
      if (hijutsu) {
        const idsOrigem = new Set([origemIdEfeito,
          ...efeitos.map((e) => e.id)]);
        const escolhidos = efeitosEscolhidosItem(i);
        for (const origem of CANHAO_RESTRITO) {
          if (!idsOrigem.has(origem.id)) continue;
          const escolhido = escolhidos.includes("canhao")
            || escolhidos.includes(origem.id) || origem.concedidoNivel1;
          if (!escolhido) continue;
          const nivelCanhaoHud = resolverNivelUsadoHud({
            informado: context.nivelUsadoPoderHud === "" ? null : context.nivelUsadoPoderHud,
            minimo: 1, comprado: nivelItem }).nivel;
          efeitos.push({ id: "canhao", nome: `Canhão (${origem.nome})`,
            nivel: null, acao: rotuloCustoAcaoHud("padrao", locHud), snsId: "",
            custoChakra: nivelCanhaoHud, custoVitalidade: null,
            nivelUsadoEfetivo: nivelCanhaoHud, saldoChakra: chakraAtual,
            img: null, acima: false, custosPk: [],
            botaoTamanho: false, rolavel: true, rotuloChip: "",
            canhaoRestrito: true, origemCanhao: origem.id });
        }
      }
      const efeitoComum = efeitoComumPorId(i.system?.efeitoId ?? "");
      const donoItem = (actor?.items ?? []).find((x) => x.type === "jutsu"
        && (x.system?.poderId ?? "") === (i.system?.poderId ?? "") && !(x.system?.efeitoId ?? ""));
      // v3.6.0 — tile já mostra o custo do nível da caixa (clamp ao
      // comprado do poder dono), p/ clicar sem diálogo nem surpresa.
      const compradoDono = donoItem?.system?.nivelComprado ?? nivelItem;
      const nivelCaixa = context.nivelUsadoPoderHud === "" ? null : context.nivelUsadoPoderHud;
      const minimoCaixa = efeitoComum?.id === "laminaDeVento"
        && actor?._temBrisaDeNavalha?.() === true && compradoDono < 7
        ? compradoDono : (efeitoComum?.nivel ?? 1);
      const resolvidoCaixa = efeitoComum ? resolverNivelUsadoHud({
        informado: nivelCaixa, minimo: minimoCaixa, comprado: compradoDono }) : null;
      // R26 — Capacidade (LB p.244): prévia com gate de Espírito
      // 8/12 do executor (bonusCapacidadeTensai), nunca só posse.
      const previewCaixa = efeitoComum ? previewUsoPoderComum(efeitoComum, {
        brisaDeNavalha: actor?._temBrisaDeNavalha?.() === true,
        nivelUsado: resolvidoCaixa.nivel, comprado: compradoDono,
        espirito: actor?.atributo?.("esp") ?? 0,
        inteligencia: actor?.atributo?.("int") ?? 0,
        capacidade: actor?.bonusCapacidadeTensai?.() > 0, bonusElementoNatural: bonusElementoNatural(i.system?.poderId ?? "", ["elementoNaturalSuiton","elementoNaturalTerra","tubosDeAr","elementoNaturalKaton"].filter((id) => actor?.temTalentoId?.(id))),
        poderDonoId: i.system?.poderId ?? "" }) : null;
      const custoEfetivo = previewCaixa && previewCaixa.chakra !== null
        ? previewCaixa.chakra : custo;
      const canhaoSemCustoHud = efeitoComum?.id === "canhao" && compradoDono >= 2;
      const semChakra = (this.queimarCalorias && temCorpulencia)
        ? (vitalidadeAtual < 2 * custoEfetivo)
        : (!canhaoSemCustoHud && chakraAtual < custoEfetivo);
      const estadoEscolhaHud = efeitoComum && donoItem
        ? estadoEscolhaPoderComum(i.system?.poderId ?? "", {
            nivel: compradoDono, escolhidos: [],
            efeitosItems: (actor?.items ?? []).filter((x) => x.type === "jutsu"
              && (x.system?.poderId ?? "") === (i.system?.poderId ?? "")
              && (x.system?.efeitoId ?? "")),
            escolhas: escolhasPoderItem(donoItem),
            temBrisaDeNavalha: actor?._temBrisaDeNavalha?.() === true }) : null;
      const conhecidoHud = !efeitoComum || !estadoEscolhaHud ? true
        : estadoEscolhaHud.modelo === "tecnicas-ganhas"
          ? estadoEscolhaHud.porNivel.includes(efeitoComum.id)
          : estadoEscolhaHud.escolhidos.includes(efeitoComum.id);
      const acimaHud = !!efeitoComum && (!conhecidoHud
        || (estadoEscolhaHud?.acima ?? []).includes(efeitoComum.id));
      const tierAprendido = donoItem
        ? (efeitosAprendidosPoder(i.system?.poderId ?? "", escolhasPoderItem(donoItem),
            { temBrisaDeNavalha: actor?._temBrisaDeNavalha?.() === true,
              nivelFuuton: compradoDono })
          .find((a) => a.efeitoId === (i.system?.efeitoId ?? ""))?.tier ?? 0) : 0;
      const apresentacaoJutsu = apresentacaoEfeito(
        efeitoComum ? `sns.efeito.${efeitoComum.poderId}.${efeitoComum.id}` : (snsIdDeItem(i) ?? ""),
        { acao: i.system?.acao || efeitoComum?.acao || "" });
      return { id: i.id, name: i.name, snsId: snsIdDeItem(i) ?? "",
        rolavel: apresentacaoJutsu.rolavel && conhecidoHud, acima: acimaHud,
        rotuloChip: localizarRotuloChipHud(acimaHud
          ? "Acima do nível / não escolhido" : apresentacaoJutsu.rotuloChip, locHud),
        tipoSuperficie: apresentacaoJutsu.tipoSuperficie,
        // v3.3.0 — origem p/ agrupar a vista Poder (poder dono, ou o
        // próprio hijutsu/clã; técnica avulsa cai em "Técnicas").
        origemHud: hijutsu ? i.name
          : (poderComumPorId(efeitoComum?.poderId ?? i.system?.poderId ?? "")?.nome
            ?? locHud("SHINOBI.Tecnicas", "Técnicas")),
        // Onda 231: identidade do grupo (homônimos não fundem).
        origemIdHud: hijutsu ? `item:${i.id}`
          : (efeitoComum?.poderId || i.system?.poderId)
            ? `poder:${efeitoComum?.poderId || i.system.poderId}` : null,
        acao: localizarCustoAcaoHud(i.system?.acao || efeitoComum?.acao || "", locHud),
        custoChakra: custoEfetivo, custoVitalidade: i.system.custoVitalidade ?? 0,
        nivelUsadoEfetivo: resolvidoCaixa?.nivel ?? null,
        danoBaseCaixa: previewCaixa?.danoBase ?? null,
        saldoChakra: chakraAtual, saldoVitalidade: vitalidadeAtual,
        semChakra, hijutsu: !!hijutsu, exigeSelos: hijutsu ? true : (efeitoComum ? efeitoComum.selos !== false : (i.system.selos ?? true)), nivel: nivelItem, tier: tierAprendido, efeitoId: i.system?.efeitoId ?? "", meteoros: (i.system?.efeitoId ?? "") === "meteoros", correnteza: (i.system?.efeitoId ?? "") === "correnteza",
        ninpouOpcao: ["energizar", "inflamavel", "ondaExplosiva", "flutuar"].includes(i.system?.efeitoId ?? "")
          ? i.system.efeitoId : "",
        // R25 — Desorientar como Aflição (LB p.237): escolha
        // só Nv9+; executor saneia pelo nível usado.
        desorientar: (i.system?.efeitoId ?? "") === "desorientar",
        desorientarAflicaoPode: (i.system?.efeitoId ?? "") === "desorientar" && nivelItem >= 9,
        // R19 — Arma Elétrica/Bakudan: sub-botões com o custo da
        // subação (preview = executor, opts.subId); o Rolar
        // genérico sem subação é recusado pelo executor.
        subAcoesComum: ["armaEletrica", "bakudan"].includes(efeitoComum?.id ?? "")
          ? (apresentacaoJutsu.subCustos ?? []).map((sc) => {
              const pvSub = previewUsoPoderComum(efeitoComum, {
                nivelUsado: resolvidoCaixa?.nivel ?? null,
                comprado: compradoDono, poderDonoId: i.system?.poderId ?? "",
                subId: sc.id });
              return { id: sc.id, nome: sc.nome,
                acao: localizarCustoAcaoHud(sc.acao ?? "", locHud),
                custoChakra: pvSub?.chakra ?? sc.custoChakra ?? null,
                saldoChakra: chakraAtual }; })
          : [],
        efeitos, ...(()=>{const x=separarEfeitosTecnicasHud(efeitos);return{efeitosGrade:x.efeitos,tecnicasGrade:x.tecnicas};})() };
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
    // Teste ao vivo v3.77.364: poder dono sem item de efeito
    // materializado (Iryou na ficha, técnica ganha por nível)
    // sumia da vista Poder — "nenhum poder comprado" com poder
    // comprado. Técnica ganha/escolhida sem item entra como linha
    // do próprio dono (botão leva data-efeito-id; item.usar valida
    // conhecido/nível pelo mesmo estado de escolha).
    const efeitosDonoSemItem = [];
    for (const dono of actor?.items.filter((i) => i.type === "jutsu"
      && (i.system?.poderId ?? "") && !(i.system?.efeitoId ?? "")) ?? []) {
      const poderId = dono.system.poderId;
      const itensEfeito = (actor?.items ?? []).filter((x) => x.type === "jutsu"
        && (x.system?.poderId ?? "") === poderId && (x.system?.efeitoId ?? ""));
      const estadoDono = estadoEscolhaPoderComum(poderId, {
        nivel: dono.system?.nivelComprado ?? 1,
        escolhidos: efeitosEscolhidosItem(dono),
        efeitosItems: itensEfeito, escolhas: escolhasPoderItem(dono),
        temBrisaDeNavalha: actor?._temBrisaDeNavalha?.() === true });
      const idsDono = estadoDono.modelo === "tecnicas-ganhas"
        ? estadoDono.porNivel : estadoDono.escolhidos;
      for (const efeitoId of idsDono) {
        if (itensEfeito.some((x) => x.system.efeitoId === efeitoId)) continue;
        const efeito = efeitoComumPorId(efeitoId);
        if (!efeito) continue;
        efeitosDonoSemItem.push(listarPoder({
          id: dono.id, name: efeito.nome,
          system: { ...dono.system, efeitoId: efeito.id,
            acao: efeito.acao ?? "",
            custoChakra: typeof efeito.custo === "number" ? efeito.custo : 0,
            selos: efeito.selos !== false }
        }, false));
      }
    }
    context.jutsus.push(...efeitosDonoSemItem);
    // R18/R20/R45 — Doton/Suiton concedidos pelo Mokuton
    // (LB p.176): mesmo helper puro do Bakuton (builder
    // unico, R45), teto = nivel Mokuton relido da ficha
    // (actor._nivelMokuton, executor confere de novo);
    // custo/saldo/dano do previewUsoPoderComum (preview =
    // executor), dono materializado nao duplica, sem saldo
    // (queima incluida) desabilitado focavel com motivo.
    {
      const efeitoCanhaoMok = efeitoComumPorId("canhao");
      context.jutsus.push(...tilesConcedidosMokutonHud({
        nivelMokuton: actor?._nivelMokuton?.() ?? 0,
        donos: ["doton", "suiton"].filter((poderId) =>
          (actor?.items ?? []).some((i) => i.type === "jutsu"
            && (i.system?.poderId ?? "") === poderId
            && !(i.system?.efeitoId ?? ""))),
        nivelUsadoInformado: context.nivelUsadoPoderHud === ""
          ? null : context.nivelUsadoPoderHud,
        saldoChakra: chakraAtual,
        acaoCanhao: localizarCustoAcaoHud(
          efeitoCanhaoMok?.acao ?? "Padrão", locHud),
        semSaldo: (custo) => semSaldoQueima(custo, 0),
        preview: (poderId, nivelUsado, teto) => efeitoCanhaoMok
          ? previewUsoPoderComum(efeitoCanhaoMok, { nivelUsado,
              comprado: teto, poderDonoId: poderId,
              espirito: actor?.atributo?.("esp") ?? 0,
              capacidade: actor?.bonusCapacidadeTensai?.() > 0 })
          : null,
        loc: locHud }));
    }
    // R44 — Doton/Raiton concedidos pelo Bakuton (H2 p.19):
    // mesmo tile do Mokuton, teto = nivel Bakuton relido da
    // ficha (actor._nivelBakuton, executor R43 confere de
    // novo); custo/saldo/dano do previewUsoPoderComum
    // (preview = executor), dono materializado nao duplica.
    // Doton com as duas origens: dois tiles nomeados pela
    // origem, cada um atras do seu executor/teto.
    {
      const efeitoCanhaoBak = efeitoComumPorId("canhao");
      context.jutsus.push(...tilesConcedidosBakutonHud({
        nivelBakuton: actor?._nivelBakuton?.() ?? 0,
        donos: ["doton", "raiton"].filter((poderId) =>
          (actor?.items ?? []).some((i) => i.type === "jutsu"
            && (i.system?.poderId ?? "") === poderId
            && !(i.system?.efeitoId ?? ""))),
        nivelUsadoInformado: context.nivelUsadoPoderHud === ""
          ? null : context.nivelUsadoPoderHud,
        saldoChakra: chakraAtual,
        acaoCanhao: localizarCustoAcaoHud(
          efeitoCanhaoBak?.acao ?? "Padrão", locHud),
        semSaldo: (custo) => semSaldoQueima(custo, 0),
        preview: (poderId, nivelUsado, teto) => efeitoCanhaoBak
          ? previewUsoPoderComum(efeitoCanhaoBak, { nivelUsado,
              comprado: teto, poderDonoId: poderId,
              espirito: actor?.atributo?.("esp") ?? 0,
              capacidade: actor?.bonusCapacidadeTensai?.() > 0 })
          : null,
        loc: locHud }));
    }
    // v2.45.0 — Técnicas do clã possuídas no HUD (ex.: par do
    // Mangekyou + Susanoo, LB p. 183): grupo do clã com só os poderes
    // visíveis/possuídos, roláveis pelo mesmo fluxo da aba Poderes.
    const claNomeHud = claNomeDoAtor(actor);
    const temContainerCla = (actor?.items ?? []).some((i) => i.type === "hijutsu"
      && (i.system?.claId ?? "").trim() === claIdDoAtor(actor));
    if (claIdDoAtor(actor) && !temContainerCla) {
      const posseHud = posseClaHijutsu(actor);
      // v3.77.248 — clã sem container = mesmo tile do container:
      // teto é o nível do efeito (executor), caixa/custo/disabled
      // idem; passiva entra como chip, não some.
      const listaClaHud = efeitosDeCla(claIdDoAtor(actor));
      const gateAptidaoClaDe = (e) => estadoGateAptidaoRequerida(
        actor, e, listaClaHud.find((x) => x.id === (e.requerAptidaoId ?? ""))?.nome ?? "");
      const efeitosClaHud = listaClaHud
        .filter((e) => (e.acao ?? "") !== "Item"
          && acessoEfeitoCla(actor, claIdDoAtor(actor), e).liberado
          && (efeitoClaHijutsuVisivel(e, posseHud)
            || gateAptidaoClaDe(e).bloqueia))
        .map((e) => {
          const nivelEfeitoHud = resolverNivelUsadoHud({
            informado: context.nivelUsadoPoderHud === "" ? null : context.nivelUsadoPoderHud,
            minimo: typeof e.nivel === "number" ? e.nivel : 1,
            comprado: typeof e.nivel === "number" ? e.nivel : 1 }).nivel;
          const custoCla = custoBaseEfeitoRestrito(actor, e,
            { nivelUsado: nivelEfeitoHud,
              comprado: typeof e.nivel === "number" ? e.nivel : 1,
              origemId: claIdDoAtor(actor) });
          const snsCla = `sns.efeito-restrito.cla-${claIdDoAtor(actor)}.${e.id}`;
          const gateAptidaoCla = gateAptidaoClaDe(e);
          const preReqH1Texto = [gateAptidaoCla.texto,
            estadoGateH1(actor, e.id)].filter(Boolean).join("; ");
          const preReqH1Bloqueia = gateAptidaoCla.bloqueia
            || gateH1Bloqueia(actor, e.id);
          return {
          id: e.id, nome: e.nome, nivel: e.nivel, acao: localizarCustoAcaoHud(e.acao, locHud), tecnica: /^Técnica\b/.test(e.descricao??""),
          snsId: snsCla, custoChakra: custoCla,
          custoVitalidade: e.custoVitalidade ?? null,
          nivelUsadoEfetivo: nivelEfeitoHud,
          saldoChakra: chakraAtual, img: e.img ?? null,
          acima: false,
          semChakra: semSaldoQueima(custoCla, e.custoVitalidade),
          preReqH1Texto, preReqH1Bloqueia,
          desabilitado: preReqH1Bloqueia
            || semSaldoQueima(custoCla, e.custoVitalidade),
          custosPk: (e.custosPk ?? []).map((x) => ({ id: x.id, nome: x.nome, custoPk: x.custoPk, acao: localizarCustoAcaoHud(x.acao, locHud) })),
          botaoTamanho: ["nikudanSensha", "bunbunBaika", "choudanBakugeki", "membrosDeFerro", "golemDePedra", "montaria"].includes(e.id),
          subAcoesLote4: [],
          subAcoesUso: ["kamui", "kagutsuchi", "hipnoseSharingan"].includes(e.id)
            ? (classificarEfeito(e, snsCla).subCustos ?? []).map((sc) => ({
                id: sc.id, nome: sc.nome, acao: localizarCustoAcaoHud(sc.acao ?? "", locHud),
                custoTexto: `${sc.custoChakra ?? (["paralisar", "roubarTecnica"].includes(sc.id) ? locHud("SHINOBI.Loc.HipnoseCustoBaseMais", "5 + valor declarado") : `${locHud("SHINOBI.Loc.FichaVerTexto", "ver texto")} Chakra`)}${sc.custoVisao ? ` + ${sc.custoVisao} ${locHud("SHINOBI.Loc.VisaoMinusculo", "visão")}` : ""}` }))
            : [],
          ...classificarEfeito(e, snsCla)
          };
        });
      if (efeitosClaHud.length) {
        context.jutsus.push({
          id: "cla", name: claNomeHud, origemHud: claNomeHud,
          origemIdHud: `cla:${claIdDoAtor(actor)}`, custoChakra: 0, custoVitalidade: 0,
          semChakra: false, hijutsu: true, exigeSelos: true, nivel: null,
          efeitoId: "", meteoros: false, efeitos: efeitosClaHud, efeitosGrade: separarEfeitosTecnicasHud(efeitosClaHud).efeitos, tecnicasGrade: separarEfeitosTecnicasHud(efeitosClaHud).tecnicas
        });
      }
    }
    context.gruposPoderesHud = agruparPoderesPorOrigemHud(context.jutsus);
    // v2.2.0 — Confronto de Elementos (LB p. 90): só os 5 elementos
    // básicos entram no ciclo (Ninpou fica fora — neutro).
    context.elementosConfronto = ELEMENTOS.filter((e) => ELEMENTOS_BASICOS.includes(e.id));
    // v2.3.0 — Selos de mão (H1 p. 77–78): botões de Impedir Selos e
    // Seguir Passo só aparecem para quem tem a aptidão na ficha.
    context.temImpedirSelos = typeof actor?.temTalentoId === "function" ? actor.temTalentoId("impedirSelos") : false;
    context.temSeguirPasso = typeof actor?.temTalentoId === "function" ? (actor.temTalentoId("impedirSelos") || actor.temTalentoId("seguirPasso")) : false; // R39: sub-efeito do Impedir (H1 p.78)
    // R19 — botões dos executores R18 (posse só p/ exibição; o
    // executor recalcula posse/gate/saldo e recusa sem debitar).
    {
      const tem = (id) => actor?._temEfeitoEscolhido?.(id) === true;
      const acoes = [];
      // R19 F3 (apresentação): custoAcao p/ divisão Padrão/Movimento
      // do fichário (só onde o livro/catálogo declara; manutenção/
      // Mensageiro/descanso sem custo declarado, sem inventar) e
      // desabilitado+motivo focável onde o executor recusaria.
      const add = (id, chave, reserva, chaveDetalhe, reservaDetalhe,
        opts = {}) => acoes.push({ id, rotulo: locHud(chave, reserva),
          detalhe: opts.detalhe
            ?? locHud(chaveDetalhe, reservaDetalhe),
          custoAcao: opts.custoAcao ?? "",
          desabilitado: !!opts.motivo, motivo: opts.motivo ?? "" });
      const nivelMokutonR19 = actor?._nivelMokuton?.() ?? 0;
      if (nivelMokutonR19 >= 7)
        add("curarGolemMokuton", "SHINOBI.Loc.CurarGolemMokuton",
          "Curar golem Mokuton",
          "SHINOBI.Loc.CurarGolemMokutonDetalhe",
          "movimento · metade do custo · alvo marcado (T) é o golem",
          { custoAcao: locHud("SHINOBI.Hud.CustoAcaoMovimento",
              "Movimento"),
            detalhe: locHud("SHINOBI.Loc.CurarGolemMokutonDetalhe",
              "movimento · {custo} de chakra (metade do Nv {nivel}) · alvo marcado (T) é o golem")
              .replace("{custo}", String(Math.ceil(nivelMokutonR19 / 2)))
              .replace("{nivel}", String(nivelMokutonR19)) });
      if (tem("elementoNaturalKaton")
        && (actor?._nivelPoderComumGravado?.("katon") ?? 0) === 0) {
        const espR19 = actor?.atributo?.("esp") ?? 0;
        add("usarSoproElementoNaturalKaton", "SHINOBI.Loc.SoproSemKaton",
          "Sopro Destrutivo 4 (sem Katon)",
          "SHINOBI.Loc.SoproSemKatonDetalhe",
          "dano Espírito +2 · metade do Espírito de chakra",
          { custoAcao: locHud("SHINOBI.Hud.CustoAcaoPadrao", "Padrão"),
            detalhe: locHud("SHINOBI.Loc.SoproSemKatonDetalhe",
              "padrão · dano base {dano} (Espírito +2) · {custo} de chakra (metade do Espírito)")
              .replace("{dano}", String(espR19 + 2))
              .replace("{custo}", String(Math.ceil(espR19 / 2))) });
      }
      if (tem("amaterasu"))
        add("manterAmaterasu", "SHINOBI.Loc.ManutencaoVisao",
          "Manter Amaterasu (concentração)",
          "SHINOBI.Loc.ManutencaoVisaoDetalhe", "+1 Ponto de Visão/turno");
      if (tem("susanoo")) {
        add("manterSusanoo", "SHINOBI.Loc.ManutencaoSusanoo",
          "Manter Susanoo (sustentado)",
          "SHINOBI.Loc.ManutencaoVisaoDetalhe", "+1 Ponto de Visão/turno");
        // R19 F3: estado/motivo da absorção da mesma fonte do
        // executor (AE buffLB ativo do Susanoo); sem AE, pool >10
        // ou forma já no destino = disabled+motivo, não clique
        // p/ recusar. Restaurar é ação de movimento (LB p.192).
        const aeSusanoo = [...(actor?.effects?.values() ?? [])]
          .find((e) => { const b = e?.flags?.["shinobi-no-sho"]?.buffLB;
            return b?.ativa === true && e.disabled !== true
              && b.efeitoId === "susanoo"
              && typeof b.durezaImaginaria === "number"; });
        const buffSusanoo = aeSusanoo?.flags?.["shinobi-no-sho"]?.buffLB;
        const poolSusanoo = buffSusanoo
          ? Math.max(0, Math.trunc(buffSusanoo.durezaImaginaria)) : null;
        const formaSusanoo = buffSusanoo?.formaSusanoo === "completo"
          ? "completo" : "incompleto";
        const estadoSusanoo = buffSusanoo
          ? locHud("SHINOBI.Loc.AbsorcaoEstado", "{forma} · pool {pool}")
            .replace("{forma}", locHud(formaSusanoo === "completo"
              ? "SHINOBI.Loc.AbsorcaoFormaCompleta"
              : "SHINOBI.Loc.AbsorcaoFormaIncompleta",
              formaSusanoo === "completo"
                ? "forma completa" : "forma incompleta"))
            .replace("{pool}", String(poolSusanoo))
          : locHud("SHINOBI.Loc.AbsorcaoSusanooDetalhe",
            "pool de absorção da forma atual");
        const semSusanoo = !buffSusanoo
          ? locHud("SHINOBI.Loc.AbsorcaoSemSusanooAtivo",
            "sem Susanoo ativo — conjure o Susanoo antes") : "";
        for (const [id, chave, reserva, motivo, custoAcao] of [
          ["absorcaoRestaurar", "SHINOBI.Loc.AbsorcaoRestaurar",
            "Restaurar absorção do Susanoo",
            semSusanoo || (poolSusanoo > 10
              ? locHud("SHINOBI.Loc.AbsorcaoRestaurarMotivo",
                "restaurar só com absorção em 10 ou menos (atual {pool})")
                .replace("{pool}", String(poolSusanoo)) : ""),
            locHud("SHINOBI.Hud.CustoAcaoMovimento", "Movimento")],
          ["absorcaoEvoluir", "SHINOBI.Loc.AbsorcaoEvoluir",
            "Evoluir Susanoo (forma completa)",
            semSusanoo || (formaSusanoo === "completo"
              ? locHud("SHINOBI.Loc.AbsorcaoJaCompleta",
                "o Susanoo já está na forma completa") : ""), ""],
          ["absorcaoRegredir", "SHINOBI.Loc.AbsorcaoRegredir",
            "Regredir Susanoo (forma incompleta)",
            semSusanoo || (formaSusanoo === "incompleto"
              ? locHud("SHINOBI.Loc.AbsorcaoJaIncompleta",
                "o Susanoo já está na forma incompleta") : ""), ""]])
          add(id, chave, reserva, "SHINOBI.Loc.AbsorcaoSusanooDetalhe",
            "pool de absorção da forma atual",
            { detalhe: estadoSusanoo, motivo, custoAcao });
      }
      if (tem("tsukuyomi"))
        add("usarTsukuyomiMensageiro", "SHINOBI.Loc.TsukuyomiMensageiro",
          "Tsukuyomi — Modo Mensageiro",
          "SHINOBI.Loc.TsukuyomiMensageiroDetalhe",
          "10 de chakra + 1 Ponto de Visão · sem penalidades ao alvo");
      if (actor?._flagAptidao?.("visaoZerou") === true
        && actor?._flagAptidao?.("visaoDescansoUsado") !== true
        && (actor?.system?.recursosEspeciais?.visao?.value ?? 10) < 5)
        add("descansoSharingan", "SHINOBI.Loc.DescansoSharingan",
          "Descanso do Sharingan (24h)",
          "SHINOBI.Loc.DescansoSharinganDetalhe",
          "regenera até 5 · ofuscado −3 fica");
      context.acoesEspeciaisR19 = acoes;
    }
    // R26 — Hiraishin (LB pp.244–247): tile p/ quem possui Deus
    // do Trovão (anular só exige Fuuinjutsu 8, LB p.245 — quem
    // tem Fuuinjutsu 8 sem a aptidão vê só o anular). Gates da
    // mesma fonte do executor R25 (usarHiraishin/
    // rollHiraishinDorai revalidam e recusam sem debitar);
    // custo/estado em texto e aria-label, sem alvo exibido.
    // espalharKunais/seloFuga: custo não consta — nomeado, o
    // executor não debita. Tabela de tamanho LB p.246: tele
    // 2+extra, Dörai só o valor da tabela.
    {
      const temDeus = actor?.temHiraishin?.() === true;
      const fuui = actor?._nivelFuuinjutsuHiraishin?.()
        ?? actor?.nivelPoderComum?.("fuuinjutsu") ?? 0;
      if (temDeus || fuui >= 8) {
        const nivelDeus = Math.max(
          actor?.nivelAptidao?.("deusDoTrovao") ?? 0, temDeus ? 1 : 0);
        const intAtual = actor?.atributo?.("int") ?? 0;
        const intExigida = nivelDeus >= 2 ? 18 : 14;
        const gateOk = temDeus && fuui >= 8 && intAtual >= intExigida;
        const saque = actor?.temAptidao?.("saqueRapido") === true
          || actor?.temTalentoId?.("saqueRapido") === true;
        const doraiOk = nivelDeus >= 2 && intAtual >= 18;
        // R27 — Ni no Dan (LB pp.246–247): gate do executor
        // rollHiraishinNiNoDan (Deus do Trovão + Int 16 +
        // Saque Rápido + Ponto Cego); custo não consta.
        const pontoCego = actor?.temAptidao?.("pontoCego") === true
          || actor?.temTalentoId?.("pontoCego") === true;
        const niOk = temDeus && intAtual >= 16 && saque && pontoCego;
        const TAM = { pequeno: 1, medio: 3, grande: 5,
          enorme: 7, imenso: 9, colossal: 11 };
        const nomeTam = (id) => locHud(
          `SHINOBI.Loc.Tamanho${id[0].toUpperCase()}${id.slice(1)}`, id);
        const rotTam = (id, custo) => locHud(
          "SHINOBI.Loc.HiraishinTamanhoCusto",
          "{tamanho} — {custo} de chakra")
          .replace("{tamanho}", nomeTam(id))
          .replace("{custo}", String(custo));
        context.hiraishinHud = {
          temDeus, saldo: chakraAtual,
          gateMotivo: gateOk ? "" : locHud(
            "SHINOBI.Loc.HiraishinGateMotivo",
            "Exige Deus do Trovão, Fuuinjutsu 8 e Inteligência {int} (LB p.244) — atual: Fuuinjutsu {fuui}, Inteligência {intAtual}")
            .replace("{int}", String(intExigida))
            .replace("{fuui}", String(fuui))
            .replace("{intAtual}", String(intAtual)),
          anularMotivo: fuui >= 8 ? "" : locHud(
            "SHINOBI.Loc.HiraishinAnularMotivo",
            "Anular exige Fuuinjutsu 8 (LB p.245) — atual: {fuui}")
            .replace("{fuui}", String(fuui)),
          semSaqueMotivo: saque ? "" : locHud(
            "SHINOBI.Loc.HiraishinSemSaqueMotivo",
            "Espalhar kunais exige Saque Rápido (LB p.246)"),
          doraiMotivo: doraiOk ? "" : locHud(
            "SHINOBI.Loc.HiraishinDoraiMotivo",
            "Dörai exige Inteligência 18 e Deus do Trovão Nv2 (LB p.247) — atual: Inteligência {intAtual}, Nv {nivel}")
            .replace("{intAtual}", String(intAtual))
            .replace("{nivel}", String(nivelDeus)),
          niNoDanMotivo: niOk ? "" : locHud(
            "SHINOBI.Loc.HiraishinNiNoDanMotivo",
            "Ni no Dan exige Inteligência 16, Saque Rápido e Ponto Cego (LB pp.246–247) — atual: Inteligência {intAtual}")
            .replace("{intAtual}", String(intAtual)),
          criarRotulo: locHud("SHINOBI.Loc.HiraishinCriarSelo",
            "Criar jutsu-shiki — parcial · 1/{saldo} Chakra")
            .replace("{saldo}", String(chakraAtual)),
          anularRotulo: locHud("SHINOBI.Loc.HiraishinAnularSelo",
            "Anular jutsu-shiki — parcial · 1/{saldo} Chakra (Fuuinjutsu 8)")
            .replace("{saldo}", String(chakraAtual)),
          tamanhosTele: Object.entries(TAM).map(([id, extra]) =>
            ({ id, rotulo: rotTam(id, 2 + extra) })),
          tamanhosDorai: Object.entries(TAM).map(([id, custo]) =>
            ({ id, rotulo: rotTam(id, custo) })) };
      } else context.hiraishinHud = null;
    }
    // v2.9.0 — Combo de Elementos (LB p. 90–91): efeitos comuns da
    // ficha (jutsus com efeitoId) para os dois seletores do validador.
    // v2.9.0 — Bônus de Senjutsu (GAS p. 18): só aparece com Chakra
    // Senjutsu disponível. v2.9.0 — Chakra 0 = exausto (LB p. 259–260).
    // v3.77.321 — só efeitos COMPRADOS que podem entrar no combo
    // (comum do Ninpou, ação padrão, instantâneo, com dano), com
    // o item como valor (dono/nível vêm da compra, não do texto).
    context.efeitosCombo = (actor?.items.filter((i) => i.type === "jutsu" && (i.system?.efeitoId ?? "")) ?? [])
      .map((i) => {
        const c = actor._efeitoComumComprado?.(i.id);
        const e = c?.efeito;
        if (!e || e.poderId !== "ninpou" || e.acao !== "padrao"
          || e.duracao !== "instantanea" || !e.dano) return null;
        return { id: i.id, nivelMax: c.nivelMax,
          nome: `${e.nome} (${c.poderDonoId} Nv ${c.nivelMax})` };
      }).filter(Boolean);
    context.temSenjutsu = (sys?.recursosEspeciais?.senjutsu?.max ?? 0) > 0;
    context.senjutsuAtual = sys?.recursosEspeciais?.senjutsu?.value ?? 0;
    // Decisão 20: bônus e botões pela fonte da mesa — LB tem
    // energia na lista e nenhum botão Nv2/Nv3 do Guia.
    context.senjutsuFonteLb = fonteSenjutsuMesa() === "lb";
    context.bonusSenjutsu = context.senjutsuFonteLb
      ? BONUS_SENJUTSU_LB : BONUS_SENJUTSU;
    // v3.77.334: Senjutsu Nv2/3 (GAS p. 16–21) — quadrados no mesmo bloco.
    context.nivelSenjutsuHud = actor?.nivelSenjutsu?.() ?? 0;
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): o toggle
    // "queimar calorias" paga o custo de chakra em Vitalidade.
    context.temCorpulencia = temCorpulencia;
    context.queimarCalorias = !!this.queimarCalorias;
    // Lote 4 Suika/Senninka: PS substitui chakra Suiton; seletor bônus.
    context.temSuika = (sys?.recursosEspeciais?.ps?.max ?? 0) > 0;
    context.pagarComPs = !!this.pagarComPs;
    const itemSenninka = (actor?.items ?? []).find((i) => i.type === "hijutsu"
      && idHijutsuItem(i) === "senninka");
    context.bonusSenninka = itemSenninka ? BONUS_SENNINKA.filter((b) =>
      !b.estagio2 || (Number(itemSenninka.system?.nivel) || 0) >= 5) : [];
    context.senninkaAtivos = actor?._flagAptidao?.("senninkaBonusAtivos") ?? [];
    // R41 — liberação Senninka (H1 pp.80-81): estado/%/ação/
    // custo do plano via helper puro; clique delega ao
    // executor liberarSenninka, sem segundo caminho.
    context.senninkaLiberacao = itemSenninka
      ? estadoSenninkaLiberacaoHud({
          nivel: Number(itemSenninka.system?.nivel) || 0,
          liberado: actor?._flagAptidao?.("senninkaLiberado") ?? null,
          chakra: chakraAtual }, locHud, planoSenninkaH1)
      : null;
    // R46 — Daikiga (H2 pp.30-32): saldo armazenado e
    // subacoes pelo helper puro (planos lazy fora do grafo
    // estatico; primeira abertura carrega e re-renderiza a
    // parte Poder, depois o cache monta sincrono). Clique
    // delega ao executor usarDaikiga, sem segundo caminho.
    context.daikigaHud = contextoDaikigaHud(actor,
      planosDaikigaCache(), locHud);
    if (!context.daikigaHud && temDaikigaAtivo(actor)
      && !planosDaikigaCache())
      carregarPlanosDaikiga().then((mod) => {
        if (mod && this.actor === actor)
          this.render({ parts: ["poderes"] }); });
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
        if (!condicaoVigente(e)) continue;
        for (const s of e.statuses ?? []) ativos.add(s);
      }
    }
    context.acumulosSangrando = typeof actor?.acumulosSangrando === "function" ? actor.acumulosSangrando() : 0;
    // v3.5.0 — só ativas, como informação; ativar/desativar é no token.
    // v3.14.0 — derivadas (Inconsciente⇒Indefeso, Aterrorizado⇒
    // Atordoado) aparecem como informação, sem AE próprio.
    const derivadas = condicoesDerivadas([...ativos]);
    // v3.22.0 — Morrendo derivado da faixa Vit −11..−20 (LB p. 259):
    // só exibição, sem AE; Estável marcado suprime o derivado.
    const vitHud = sys?.recursos?.vitalidade?.value ?? 0;
    if (vitHud <= -11 && vitHud >= -20 && !ativos.has("sns-morrendo")
      && !ativos.has("sns-estavel"))
      derivadas.push({ id: "morrendo", de: "vitalidade" });
    // v3.77.358 lote C — Morrendo (marcado ou derivado) também
    // mostra Estabilizar: antes o botão só existia com Sangrando,
    // e morrendo sem sangrando não tinha como estabilizar no HUD.
    context.morrendoHud = (vitHud <= -11 && vitHud >= -20
      && !ativos.has("sns-estavel")) || ativos.has("sns-morrendo");
    // v3.22.0 performance: mapas únicos (antes find por condição).
    const derivadaPorId = new Map(derivadas.map((d) => [d.id, d]));
    const nomePorId = new Map(CONDICOES.map((c) => [c.id, c.nome]));
    const efeitoPorStatus = new Map();
    for (const e of actor?.effects?.values() ?? []) {
      if (!condicaoVigente(e)) continue;
      for (const st of e.statuses ?? [])
        if (!efeitoPorStatus.has(st)) efeitoPorStatus.set(st, e);
    }
    context.condicoesAtivasLista = CONDICOES
      .filter((c) => ativos.has(`sns-${c.id}`) || derivadaPorId.has(c.id))
      .map((c) => {
        const derivada = derivadaPorId.get(c.id);
        const efeito = efeitoPorStatus.get(`sns-${c.id}`);
        return {
          ...c,
          ...(derivada ? { derivada: true, efeito: `${c.efeito} (derivada de ${nomePorId.get(derivada.de) ?? derivada.de})` } : {}),
          icone: iconeCondicao(c.id),
          acumulos: c.id === "sangrando" ? context.acumulosSangrando : 0,
          // Decisão 4: refocar só p/ debilitado do crítico
          // especializado removível (Florete não, GAS p.63).
          refocavel: ["ataqueDebilitado", "defesaDebilitada"].includes(c.id)
            && !!efeito?.flags?.["shinobi-no-sho"]?.condicao
              ?.criticoEspecializado
            && efeito.flags["shinobi-no-sho"].condicao
              .criticoEspecializado.naoRemovivel !== true,
          turnosRestantes: efeito ? duracaoCondicaoRestante(efeito) : null
        };
      });
    }
    if (querParte("recursos", "modos")) {
    context.kawarimiUsado = this.kawarimiUsado;
    // v2.20.0 — Recursos extras gerenciáveis no HUD: só os especiais
    // previstos nos livros (ps/pk/senjutsu/kujaku/jiongu, atrelados à
    // fonte desde a v2.17.0). O Recurso Extra genérico saiu na v2.26.2
    // (escopo 1) — cada um ganha botões −/+ (data-action=
    // "ajustarRecurso") — o débito ao usar as habilidades que os
    // consomem já existia (ex.: PK no Shikigami no Mai); aqui o
    // jogador também ajusta à mão.
    const nomesEspeciais = { ps: "SHINOBI.PontosSuika", pk: "SHINOBI.PontosKami", senjutsu: "SHINOBI.ChakraSenjutsu", kujaku: "SHINOBI.PontosKujaku", jiongu: "SHINOBI.CoracoesJiongu", argila: "SHINOBI.BombasArgila", areiaSelada: "SHINOBI.AreiaEspecialSelada", visao: "SHINOBI.PontosVisao" };
    context.recursosExtras = ["ps", "pk", "senjutsu", "kujaku", "jiongu", "argila", "areiaSelada", "visao"]
      .map((id) => {
        const r = sys?.recursosEspeciais?.[id] ?? {};
        return { id, chaveNome: nomesEspeciais[id],
          atual: CombatHud.inteiroRecursoHud(r.value),
          max: CombatHud.inteiroRecursoHud(r.max) };
      })
      .filter((r) => r.max > 0);
    context.bijuuSolta = sys?.derivados?.bijuuSolta === true;
    context.difEsquiva = actor?.difEsquiva?.() ?? 9;
    }
    // Onda 96 — cada sub-bloco só p/ a parte que o template lê:
    // recursos não prepara aptidões/sentidos, manobras/rolagens
    // não preparam nada daqui.
    if (querParte("ataques", "aptidoes", "modos", "recursos")) {
    if (querParte("ataques")) {
    // v2.15.0 — Golpear (LB p. 257, 263): a arma equipada na ficha
    // (uma corporal e uma à distância por vez) e o dano de arma que
    // ela dá; desarmado, o do Punho de Ferro (0 sem a aptidão). O
    // botão de ataque e os campos de dano das manobras usam isto.
    context.armaGolpear = typeof actor?.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    context.armaDistancia = typeof actor?.armaDistanciaEquipada === "function" ? actor.armaDistanciaEquipada() : null;
    // v2.26.0 — Machado Grande (LB p. 133): com ação completa, +1 dano
    // de arma — a caixa aparece na parte "ataques" quando ele é a arma
    // corporal equipada.
    context.machadoGrande = armaTabelaDoItem(context.armaGolpear)?.id === "machadoGrande"; // v3.50.0: id manda, nome legado sem id
    // Espada Longa/Kusarigama/Pá de Monge (GAS p. 61–66): tipo
    // de dano à escolha alimenta Sangrando/crítico no preparo.
    const tiposGolpear = String(
      armaTabelaDoItem(context.armaGolpear)?.tipoDano ?? "")
      .split("/").map((t) => t.trim()).filter(Boolean);
    context.tiposDanoGolpear = tiposGolpear.length > 1
      ? tiposGolpear.map((t) => ({ id: t, nome: t })) : [];
    // Ocultar Lâmina Oculta/Disparador Oculto +2 (GAS p. 62–64).
    context.ocultarArmaId = [...(actor?.items ?? [])].find((i) =>
      ["laminaOculta", "disparadorOculto"].includes(
        armaTabelaDoItem(i)?.id ?? i.system?.armaId ?? ""))?.id ?? null;
    // v2.20.0 — Forma desarmada em uso (sem arma equipada): básica
    // (Punho de Ferro), Juuken, Potência da Besta ou Nekozume — cada
    // uma com o dano calculado (ver ataqueDesarmado()). O seletor
    // aparece na parte "ataques" só quando há mais de uma forma.
    context.ataqueDesarmado = typeof actor?.ataqueDesarmado === "function" ? actor.ataqueDesarmado() : null;
    context.ataquesDesarmados = typeof actor?.ataquesDesarmadosDisponiveis === "function" ? actor.ataquesDesarmadosDisponiveis() : [];
    context.temMaisDeUmDesarmado = context.ataquesDesarmados.length > 1;
    // R40 — asas/cauda Ceu/Terra (H1 p.57): tile so com Ni
    // ativo + selo guardado (executor decide; helper localiza).
    context.armaNaturalJuuinkaHud =
      estadoArmaNaturalJuuinkaHud(actor, locHud);
    }
    context.deslocamento = sys?.derivados?.deslocamento ?? 10;
    if (querParte("aptidoes", "modos", "recursos")) {
    // v1.1.0 — Aptidões de Combate: só as do personagem, com efeito e
    // valor numérico quando houver. A mecânica completa vive na ficha.
    const bonus = typeof actor?.bonusAptidoes === "function" ? actor.bonusAptidoes() : {};
    context.temEsquivaDeRisco = !!bonus.esquivaDeRisco;
    const aptidoes = querParte("aptidoes") && typeof actor?.aptidoesCombate === "function" ? actor.aptidoesCombate() : [];
    context.aptidoes = aptidoes.filter(({detalhe}) => descritorHud(`sns.aptidao.${detalhe.id}`)?.tipoSuperficie === "passiva").map(({ item, detalhe }) => {
      const escolha = resolverEscolhaAptidao(item,
        { parMangekyou: actor?.system?.claHijutsu?.parMangekyou ?? "" });
      return {
        id: item.id, name: item.name, efeito: detalhe.efeito, fonte: detalhe.fonte,
        categoria: escolha ? (escolha.pendente ? "escolha pendente" : escolha.nome) : "",
        nivel: item.system?.nivel ?? 1, todo: detalhe.todo ?? ""
      };
    });
    // v2.43.0 — botões de uso das Aptidões de Combate base no HUD.
    // R34 — Retirada/Trespassar tambem concedidos pela Tsubaki
    // (H1 p.16; executor R32, estadoUsoTsubaki espelha sem
    // copiar regra): danca travada = botao bloqueado com
    // motivo visivel; custo/estado no proprio botao, nunca so
    // dataset/title. Uso direto executa no executor, nao no
    // descritor generico (que recusa o concedido).
    const temApt = (id) => typeof actor?.temAptidao === "function" ? actor.temAptidao(id) : false;
    context.usosAptidoesCombate = !querParte("aptidoes") ? [] : [
      ["dePe", "De Pé"], ["rolamento", "Rolamento"],
      ["retiradaRapida", "Retirada Rápida"],
      ["trespassar", "Trespassar"], ["oportunistaNv2", "Oportunista Nível 2"]
    ].map(([id, nome]) => {
      const tsubaki = ["retiradaRapida", "trespassar"].includes(id)
        ? estadoUsoTsubaki(actor, id) : null;
      if (tsubaki ? !tsubaki.mostra : !temApt(id)) return null;
      const custoAcao = id === "retiradaRapida"
        ? `${locHud("SHINOBI.Loc.Parcial", "Parcial")} + ${locHud("SHINOBI.Hud.CustoAcaoMovimento", "Movimento")}`
        : rotuloCustoAcaoHud("reacao", locHud);
      const estados = [];
      if (tsubaki?.concedido && !tsubaki.bloqueado)
        estados.push(locHud("SHINOBI.Loc.UsoTsubakiConcedido",
          "concedido pela Tsubaki no Mai"));
      if (id === "trespassar" && !tsubaki?.bloqueado)
        estados.push((tsubaki?.concedido
          || (actor?.nivelAptidao?.("trespassar") ?? 0) >= 2)
          ? locHud("SHINOBI.Loc.UsoTrespassarNv2",
            "Nível 2 — sem limite por rodada")
          : locHud("SHINOBI.Loc.UsoTrespassarRodada",
            "1×/rodada, só no próprio turno"));
      if (id === "retiradaRapida" && !tsubaki?.bloqueado)
        estados.push(actor?._flagAptidao?.("retiradaRapidaUsado") === true
          ? locHud("SHINOBI.Loc.UsoRetiradaBonusUsado",
            "bônus de +10 m já usado nesta cena")
          : locHud("SHINOBI.Loc.UsoRetiradaBonusDisponivel",
            "+10 m de deslocamento 1×/cena disponível"));
      const estadoTexto = estados.join(" · ");
      const motivo = tsubaki?.bloqueado ? tsubaki.motivo : "";
      return { id, nome, snsId: `sns.aptidao.${id}`, custoAcao,
        custosAcao: id === "retiradaRapida" ? "movimento parcial" : "",
        usoDireto: true, estadoTexto, motivo,
        bloqueado: !!tsubaki?.bloqueado,
        ariaLabel: [nome, custoAcao, estadoTexto, motivo]
          .filter(Boolean).join(" — ") };
    }).filter(Boolean);
    // v3.4.0 — só AÇÃO com aba vira botão na lista comum do HUD
    // (passiva=chip, modo=Modos, defesa/reação=card, controle=ficha).
    for (const { detalhe } of aptidoes) {
      // Onda 75: Sensor é o chip Sentidos pago (fonte única) — sem
      // botão genérico grátis duplicado.
      if (detalhe.id === "sensor") continue;
      // R43 — Regeneracao de Vigor tem tile dedicado (mirar o
      // aliado com T + manutencao); sem botao generico duplicado.
      if (detalhe.id === "regeneracaoDeVigor") continue;
      const desc = descritorHud(`sns.aptidao.${detalhe.id}`);
      if (!desc || desc.foraDoHud) continue;
      if (desc.tipoSuperficie !== "acao") continue;
      if (!["padrao", "movimento", "parcial", "completa"].includes(desc.categoriaAcao)) continue;
      if (context.usosAptidoesCombate.some((u) => u.id === detalhe.id)) continue;
      const custoAcao = rotuloCustoAcaoHud(desc.categoriaAcao, locHud);
      context.usosAptidoesCombate.push({ id: detalhe.id, nome: detalhe.nome, snsId: desc.snsId, custoAcao, custosAcao: "", usoDireto: false, estadoTexto: "", motivo: "", bloqueado: false, ariaLabel: `${detalhe.nome} — ${custoAcao}` });
    }
    context.metaControle = querParte("aptidoes") && typeof actor?.metaControle === "function" ? actor.metaControle() : [];
    // P1 lote A — aptidão de controle fora da meta (ex.: Trabalho
    // Duro) existia na ficha e sumia do HUD (passiva=chip, ação=
    // botão, controle=ninguém). Aparece como informação pelo
    // descritor (posse = item possuído, sem lista hard-coded);
    // meta e Senjutsu já têm seção própria, sem duplicar. Sem
    // botão: o executor da escolha não aplica o bônus hoje
    // (flag trabalhoDuroAtivo sem leitor) — botão seria clique morto.
    const idsMetaHud = new Set(context.metaControle.map((m) => m.id));
    context.aptidoesControle = aptidoes
      .filter(({ detalhe }) => descritorHud(`sns.aptidao.${detalhe.id}`)?.tipoSuperficie === "controle"
        && !idsMetaHud.has(detalhe.id) && !/^senjutsuNivel/.test(detalhe.id))
      .map(({ item, detalhe }) => ({ id: item.id, name: item.name,
        acao: localizarCustoAcaoHud(detalhe.acao ?? "", locHud), efeito: detalhe.resumo ?? detalhe.descricao ?? detalhe.efeito ?? "" }));
    // v3.20.0 — sentidos possuídos (fonte única): botão liga/desliga
    // ou usa (olfato), com alcance e estado; sem identidade/quantidade.
    context.sentidos = (querParte("aptidoes") && typeof actor?.sentidos === "function" ? actor.sentidos() : [])
      .filter((s) => s.tem)
      .map((s) => ({ ...s, acao: localizarCustoAcaoHud(s.acao ?? "", locHud),
        alcanceChipTexto: textoChipAlcanceSentido(s, locHud),
        // Onda 152 (pendência 146/151): desligadoPor manda no
        // rótulo, como na ficha — olfato inconsciente dizia "usar"
        // e o motivo só aparecia num span fora do botão.
        // R12 — mesmo rótulo localizado da ficha (R11): PT fixo
        // vazava em en no botão e no leitor de tela.
        rotulo: s.desligadoPor ? `${s.nome} — ${game.i18n.localize("SHINOBI.Loc.Desligado")} ${s.desligadoPor}`
          : s.usavel ? `${s.nome} — ${game.i18n.localize("SHINOBI.Usar").toLowerCase()}`
          : s.alternavel ? `${s.nome} — ${game.i18n.localize(s.ativo ? "SHINOBI.Loc.SentidoLigado" : "SHINOBI.Loc.SentidoDesligado")}`
          : `${s.nome} — ${game.i18n.localize(s.ligado ? "SHINOBI.Loc.SentidoLigado" : "SHINOBI.Loc.SentidoDesligado")}`,
        alcanceTexto: s.alcance !== null ? `${s.alcance} m`
          : game.i18n.localize("SHINOBI.Loc.AlcanceNaoConsta") }));
    // v3.77.339 — carta Sensores: Kumo Soukei (Gorudogumo) entra
    // mesmo sem sensor comum; botão usa o fluxo restrito de sempre.
    context.temTransmissor = querParte("aptidoes") && context.sentidos.some((s) => s.snsId === "sns.efeito-restrito.cla-senju.transmissor");
    context.temKumoSoukei = querParte("aptidoes") && (actor?.items ?? [])
      .some((i) => idHijutsuItem(i) === "gorudogumo");
    context.supressao = querParte("aptidoes") && typeof actor?.supressao === "function" ? actor.supressao() : null;
    context.temMiraApurada = querParte("modos") && temApt("miraApurada");
    context.temRoubar = querParte("aptidoes") && temApt("roubar");
    // Lote A: botões antes sem superfície (executor já existia).
    context.temOukashou = querParte("aptidoes")
      && (actor?.nivelAptidao?.("kyoudoKyouka") ?? 0) >= 2;
    context.temDominioMecanico = querParte("aptidoes") && temApt("dominioMecanico");
    context.temLutarCegasNv2 = querParte("aptidoes")
      && (actor?.nivelAptidao?.("lutarAsCegas") ?? 0) >= 2;
    context.venenosHud = !querParte("aptidoes") ? [] : (actor?.items ?? [])
      .filter((i) => typeof i.system?.snsId === "string"
        && i.system.snsId.startsWith("sns.veneno."))
      .map((i) => ({ venenoId: i.system.snsId, nome: i.name }));
    // Mesma posse do executor (Ricardo 2026-12-27): item OU
    // aptidão kongounyoiHijutsu OU já transformado, no ator
    // do HUD (o macaco) — sem posse, sem botões.
    context.temKongounyoi = querParte("aptidoes") && ((actor?.items ?? [])
      .some((i) => i.system?.armaId === "kongounyoi"
        || i.system?.snsId === "sns.arma.kongounyoi"
        || i.system?.equipamentoId === "kongounyoi")
      || temApt("kongounyoiHijutsu")
      || actor?._flagAptidao?.("kongounyoiEstado")?.transformado === true);
    context.temRashoumon = querParte("aptidoes") && temApt("rashoumon");
    // v2.88.0 — Oportunista: calculo visivel no HUD (pedido Ricardo)
    context.ataquesOportunosHud = bonus.ataquesOportunos ?? 1;
    context.temDiligente = querParte("aptidoes") && temApt("diligente");
    context.temMobilidade = querParte("aptidoes") && temApt("mobilidade");
    // GAS onda 2 — superfícies antes órfãs (executor já existia).
    context.temShurikenKage = querParte("aptidoes") && temApt("shurikenKageBunshin");
    context.temTecnicaAcelerada = querParte("poderes") && temApt("tecnicaAcelerada");
    context.aceleradaArmada = querParte("poderes")
      && !!actor?._flagAptidao?.("tecnicaAceleradaArmada");
    context.estadoNinpouNovoHud = querParte("aptidoes")
      ? (actor?._flagAptidao?.("efeitoNinpouNovo") ?? null) : null;
    context.planosGuiaHud = !querParte("aptidoes") ? [] : [
      ...(temApt("usarArma") ? [{ id: "substituicaoUsarArma", nome: locHud("SHINOBI.Loc.PlanoGuiaUsarArmaSubstituicao", "Usar Arma: substituição gratuita") }] : []),
      ...(temApt("roubar") ? [{ id: "roubarCompartimento", nome: locHud("SHINOBI.Loc.PlanoGuiaRoubarCompartimento", "Roubar compartimento") }] : []),
      ...(temApt("arremessar") ? [{ id: "colisaoArremessar", nome: locHud("SHINOBI.Loc.PlanoGuiaArremessarColisao", "Arremessar: colisão") }] : []),
      ...(temApt("desarmeDistancia") ? [{ id: "desarmeDistanciaCritico", nome: locHud("SHINOBI.Loc.PlanoGuiaDesarmeDistanciaCritico", "Desarme à Distância: crítico") }] : []),
      ...(temApt("flechadaJoelho") ? [{ id: "flechadaJoelhoCritico", nome: locHud("SHINOBI.Loc.PlanoGuiaFlechadaJoelhoCritico", "Flechada no Joelho: crítico") }] : [])
    ];
    // R43 — tile Regeneracao de Vigor (H2 pp.13-14): numeros
    // do plano, estado/motivo em texto; nenhum alvo exibido
    // (mirar com T e do Foundry, adjacencia e da cena).
    context.regeneracaoVigorHud = querParte("aptidoes")
      ? estadoRegeneracaoVigorHud({
        tem: temApt("regeneracaoDeVigor")
          || actor?.temTalentoId?.("regeneracaoDeVigor") === true,
        vigor: actor?.atributo?.("vig") ?? 0,
        espirito: actor?.atributo?.("esp") ?? 0,
        planoInicial: planoRegeneracaoVigor(
          actor?.atributo?.("esp") ?? 0),
        planoManutencao: planoRegeneracaoVigor(
          actor?.atributo?.("esp") ?? 0, { manutencao: true })
      }, locHud) : null;
    }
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
        carregada: item.system?.carregada === true || item.system?.carregada === "true",
        danificada: item.system?.danificada === true || item.system?.danificada === "true",
        modificada: item.system?.modificada === true || item.system?.modificada === "true"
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
        acao: localizarCustoAcaoHud(typeof actor.acaoEfetivaFerramenta === "function" ? actor.acaoEfetivaFerramenta(item) : (detalhe?.acao ?? ""), locHud),
        acaoBase: detalhe?.acao ?? "",
        quantidade: CombatHud.inteiroRecursoHud(item.system?.quantidade, 9999),
        area: detalhe?.area ?? "",
        dif: detalhe?.dif ?? "",
        efeito: detalhe?.efeito ?? "",
        todo: detalhe?.todo ?? ""
      };
    }) : [];
    }
    if (querParte("manobras", "modos", "ataques", "equipamentos")) {
    context.temSaqueRapido = typeof actor?.temAptidao === "function" ? actor.temAptidao("saqueRapido") : false;
    // Onda 168 — cada lista só p/ a parte que o template lê (antes
    // render só-modos preparava equipamentos/utilitários/
    // consumíveis/ataques: 200 itens = ehArmaCC 600×, ehArmaCD
    // 200×, secaoEquipamento 200×, acaoEfetivaFerramenta 50×).
    if (querParte("manobras")) {
    // v2.94.3 — Avaliar/Auxiliar Aliado fora do HUD (mesa resolve).
    context.temManobraDistancia = typeof actor?.temManobra === "function"
      ? (actor.temManobra("desarmeDistancia") || actor.temManobra("flechadaJoelho")) : false;
    // v2.6.0 — Manobras de combate restantes (LB p. 261–268): limites
    // por rodada e jutsus que podem anular técnicas (só Ninpou).
    context.fintarUsada = this.fintarUsada;
    // Finta acelerada (LB p. 205): custo livre no botão.
    context.aceleradoHud = actor?._condicaoAtiva?.("acelerado") === true
      || actor?._condicaoAtiva?.("superAcelerado") === true
      || actor?.modoAtivo?.("hachimon") === true;
    // Agarre (LB p. 268): papel pelo par ligado; Soltar Aliado só
    // com aliado agarrado mirado e perto (alcance CC).
    const vinculos = typeof actor?.vinculosAgarre === "function" ? actor.vinculosAgarre() : [];
    const alvoAgarre = this._alvoMarcado();
    const vinculoAliado = alvoAgarre && alvoAgarre !== actor
      && typeof alvoAgarre.vinculosAgarre === "function"
      ? alvoAgarre.vinculosAgarre().find((v) => v.papel === "agarrado"
        && v.parceiro?.uuid !== actor.uuid) : null;
    let pertoAliado = false;
    try {
      const tokens = globalThis.canvas?.tokens?.placeables ?? [];
      const meu = tokens.find((t) => t.actor?.id === actor.id);
      const dele = this._tokenAlvoMarcado();
      const grid = globalThis.canvas?.grid?.size ?? 50;
      if (meu && dele) pertoAliado = Math.hypot(meu.center.x - dele.center.x,
        meu.center.y - dele.center.y) / grid <= 1.5;
    } catch { pertoAliado = false; }
    context.agarre = {
      comoAgarrador: vinculos.filter((v) => v.papel === "agarrador")
        .map((v) => ({ id: v.id, parceiroNome: v.parceiro?.nome ?? "",
          temImobilizacao: actor.temAptidao?.("imobilizacao") === true,
          temEstrangular: actor.temAptidao?.("estrangular") === true
            || actor.aptidoesKugutsu?.().some(
              ({ detalhe }) => detalhe.id === "estrangular") === true })),
      comoAgarrado: vinculos.filter((v) => v.papel === "agarrado")
        .map((v) => ({ id: v.id, parceiroNome: v.parceiro?.nome ?? "" })),
      soltarAliado: vinculoAliado && pertoAliado ? {
        parId: vinculoAliado.id, aliadoNome: alvoAgarre.name,
        agarradorNome: vinculoAliado.parceiro?.nome ?? "" } : null,
      // R17: vítima do vínculo Nara (LB p.169) — botão escapar
      // só com vínculo vigente com Dif gravada (executor R16).
      vinculosNara: (typeof actor?._vinculosNara === "function"
        ? actor._vinculosNara() : [])
        .filter((v) => Number.isInteger(v?.dif)
          && typeof v?.efeitoId === "string")
        .map((v) => ({ efeitoId: v.efeitoId, dif: v.dif })),
      seSoltar: this._seSoltarHud
        && vinculos.some((v) => v.id === this._seSoltarHud && v.papel === "agarrado")
        ? { parId: this._seSoltarHud,
            parceiroNome: vinculos.find((v) => v.id === this._seSoltarHud)?.parceiro?.nome ?? "" }
        : null
    };
    // Frente 3 R30 — montaria/parceiro (LB pp.269–270): gate
    // Lidar lido da ficha (executor recalcula); parceiro só p/
    // quem possui detectável (kuchiyose/kugutsu/Lidar 2) ou já
    // declarou — sem vínculo dono↔parceiro no sistema, clone/
    // animal sem esses sinais segue gancho nomeado.
    const lidarMontaria = CombatHud.inteiroRecursoHud(
      actor?.system?.pericias?.lidarAnimais?.pontos);
    const declaradoParceiro = this._parceiroDeclaradoHud();
    context.montariaParceiroHud = {
      lidar: lidarMontaria,
      podeComum: lidarMontaria >= 2,
      temParceiro: !!(typeof actor?.temKuchiyose === "function"
        && actor.temKuchiyose())
        || actor?.resumoKugutsu?.()?.temKugutsu === true
        || lidarMontaria >= 2 || !!declaradoParceiro,
      parceiroDeclarado: declaradoParceiro
        ? { divisor: planoComandarParceiroLB(declaradoParceiro)
            .divisorDano ?? 0 } : null
    };
    // Frente 3 R31 — cena declarada (camuflagem/objeto/
    // assustado): estado em texto nas Manobras, sem alvo nem
    // iniciativa; sem declaração, bloco só com os botões.
    const cenaDeclarada = this._cenaDeclaradaHud();
    context.cenaDeclaradaHud = cenaDeclarada ? {
      resumo: [
        cenaDeclarada.camuflagemLB?.tipo === "parcial"
          ? locHud("SHINOBI.Loc.CenaResumoCamuflagemParcial",
            "camuflagem parcial") : null,
        cenaDeclarada.camuflagemLB?.tipo === "total"
          ? locHud("SHINOBI.Loc.CenaResumoCamuflagemTotal",
            "camuflagem total") : null,
        cenaDeclarada.camuflagemLB?.fontesAdicionais?.length
          ? locHud("SHINOBI.Loc.CenaResumoFonteAdicional",
            "segunda fonte de camuflagem") : null,
        cenaDeclarada.objetoAlvo
          ? locHud("SHINOBI.Loc.CenaResumoObjeto",
            "objeto alvo") : null,
        cenaDeclarada.assustadoSemAfastar
          ? locHud("SHINOBI.Loc.CenaResumoAssustado",
            "assustado sem afastar") : null,
        cenaDeclarada.defensorAssustadoSemAfastar
          ? locHud("SHINOBI.Loc.CenaResumoAssustadoDefensor",
            "defensor assustado sem afastar") : null
      ].filter(Boolean).join(", ")
    } : null;
    context.jutsusNinpou = typeof actor?.jutsus === "function"
      ? actor.jutsus().filter((j) => !(j.system?.poderId ?? "") && (j.system?.danoBaseTipo ?? "").toLowerCase() === "ninpou").map((j) => ({ id: j.id, name: j.name, nivelUsado: j.system?.nivelComprado ?? 0 }))
      : [];
    }
    if (querParte("manobras", "modos"))
      context.postura = typeof actor?.postura === "function" ? actor.postura() : "nenhuma";
    if (querParte("ataques", "equipamentos")) {
    // Onda 168 — classificação CC/CD 1× por item (antes a lista de
    // equipamentos, o filtro de ataques e o map chamavam
    // ehArmaCorpoACorpo/ehArmaDistancia 3-4× por item). Mesma
    // ordem (equipada primeiro, estável) e mesmo conteúdo:
    // equipamentos inclui o item desarmado, ataquesArmas não
    // (v2.85.1/v3.48.0, ehItemAtaqueDesarmado).
    const armasHud = [];
    let ocultarZeroHud = true;
    try { ocultarZeroHud = game.settings.get("shinobi-no-sho", "ocultarQuantidadeZero") !== false; } catch { /* padrão */ }
    const visivelInventarioHud = (i) => !itemQuantidadeZeroOculto(i, ocultarZeroHud)
      && !itemGuardado(i);
    for (const i of actor?.items ?? []) {
      if (i.type !== "equipamento" || !visivelInventarioHud(i)) continue;
      const cc = !!actor.ehArmaCorpoACorpo?.(i);
      const cd = !!actor.ehArmaDistancia?.(i);
      if (cc || cd) armasHud.push({ i, cc, cd });
    }
    // v3.77.218 — ordem estável do inventário: equipar não
    // reordena a grade (clique não pula de lugar).
    context.equipamentos = armasHud.map(({ i }) => // só armas ehArma CC/CD
      ({ id: i.id, name: i.name, equipada: !!i.system?.equipada }));
    context.ataquesArmas = armasHud
      .filter(({ i }) => !ehItemAtaqueDesarmado(i))
      .map(({ i, cc, cd }) => ({ id: i.id, name: i.name,
        equipada: !!i.system?.equipada, cc, cd,
        quantidade: CombatHud.inteiroRecursoHud(i.system?.quantidade, 9999),
        categoria: actor.categoriaEfetivaArma?.(i) ?? "",
        danoArma: i.system?.danoArma ?? 0,
        danoBaseCC: actor.danoBaseCorporal?.(i.system?.danoArma ?? 0) ?? null,
        danoBaseCD: actor.danoBaseDistancia?.(i.system?.danoArma ?? 0) ?? null,
        estoque: armaTabelaDoItem(i)?.minProjeteis ? CombatHud.inteiroRecursoHud(i.system?.quantidade, 9999) : null }));
    context.armasEquipaveis = context.ataquesArmas;
    // v3.77.219 — arma da ficha sem CC/CD (Explosivo, especial,
    // manual sem categoria) não some: informação + abrir item.
    context.armasSemAtaque = [...(actor?.items ?? [])]
      .filter((i) => i.type === "equipamento" && visivelInventarioHud(i) && !ehItemAtaqueDesarmado(i)
        && actor.secaoEquipamento?.(i) === "armas"
        && !actor.ehArmaCorpoACorpo?.(i) && !actor.ehArmaDistancia?.(i))
      .map((i) => ({ id: i.id, name: i.name, quantidade: CombatHud.inteiroRecursoHud(i.system?.quantidade, 9999) }));
    const maosHud = actor.maos?.() ?? { esquerda: null, direita: null };
    context.maoEsquerda = maosHud.esquerda?.name ?? locHud("SHINOBI.Loc.MaoLivre", "Livre");
    context.maoDireita = maosHud.direita?.name ?? locHud("SHINOBI.Loc.MaoLivre", "Livre");
    context.temArmasHud = context.armasEquipaveis.length + context.armasSemAtaque.length;
    // v3.77.334 — técnicas Tesouros/Bastão do item equipado (H2 p. 136-140).
    context.tecnicasTesouro = [...(actor?.items ?? [])]
      .filter((i) => i.type === "equipamento" && i.system?.equipada === true
        && !itemGuardado(i)
        && CombatHud.inteiroRecursoHud(i.system?.quantidade, 9999) > 0)
      .flatMap((i) => tecnicasTesouroH2(i.system?.equipamentoId
        ?? (i.system?.snsId ?? "").replace("sns.equipamento.", ""))
        .map((t) => ({ ...t, acao: localizarCustoAcaoHud(t.acao, locHud), itemNome: i.name })));
    // v3.77.334 — técnicas Armas Especiais H1 do item equipado.
    // R41 — quadrado de informação por arma com os campos do
    // plano (tipo/pré-requisito/tabela, H1 pp.82-92) e a nota
    // do Cheiro do Chakra em texto; o sensor em si segue no
    // chip existente da carta Sensores, sem duplicar toggle.
    context.armasEspeciaisHud = [];
    // R42 — regras gerais uma vez (texto do plano H1 sem
    // fonte) e estado do Transferir Chakra da flag do item.
    context.regrasGeraisArmaEspecialHud = [];
    context.tecnicasArmaEspecial = [...(actor?.items ?? [])]
      .filter((i) => i.type === "equipamento" && i.system?.equipada === true
        && !itemGuardado(i)
        && CombatHud.inteiroRecursoHud(i.system?.quantidade, 9999) > 0)
      .flatMap((i) => {
        const armaId = i.system?.equipamentoId
          ?? (i.system?.snsId ?? "").replace("sns.equipamento.", "");
        const plano = planoArmaEspecialH1(armaId, {
          forca: actor?.atributo?.("for") ?? 0, espirito: actor?.atributo?.("esp") ?? 0,
          inteligencia: actor?.atributo?.("int") ?? 0,
          chakraTotal: actor?.system?.recursos?.chakra?.max ?? 0 })
          ?? planoArmaEspecialH2(armaId, {
            forca: actor?.atributo?.("for") ?? 0,
            quantidadeEspadas: CombatHud.inteiroRecursoHud(i.system?.quantidade, 7) });
        // R44: plano H2 (Lança/Foice/Espadas) só tem
        // regrasGerais — sem ele no quadrado, a regra da
        // arma nunca aparecia em Equipamentos.
        if (plano?.tipoEspecial || plano?.preRequisito
          || plano?.regrasGerais) {
          const tab = plano.tabela;
          const regrasTexto =
            regrasGeraisArmaEspecialHud(plano, locHud);
          if (regrasTexto && !context.regrasGeraisArmaEspecialHud
              .some((r) => r.texto === regrasTexto))
            context.regrasGeraisArmaEspecialHud.push({
              rotulo: plano.tipoEspecial ? "" : i.name,
              texto: regrasTexto });
          context.armasEspeciaisHud.push({ armaId, itemNome: i.name,
            tipoEspecial: textoPlanoArmaEspecialHud(
              plano.tipoEspecial ?? "", locHud),
            preRequisito: textoPlanoArmaEspecialHud(
              plano.preRequisito ?? "", locHud),
            tabelaTexto: tab ? locHud("SHINOBI.Loc.ArmaEspecialTabela",
              "Dano de arma {danoArma} · alcance {alcance} · crítico {critico} · {compartimentos}")
              .replace("{danoArma}", tab.danoArma ?? "—")
              .replace("{alcance}", tab.alcance ?? "—")
              .replace("{critico}", tab.critico ?? "—")
              .replace("{compartimentos}", tab.compartimentos ?? "—")
              : "",
            cheiroNota: cheiroNotaArmaEspecialHud(plano, locHud) });
        }
        return (plano?.tecnicas ?? []).map((t) => {
          const transferir = estadoTransferirChakraHud(t,
            i.getFlag?.("shinobi-no-sho", "armaEspecial") ?? {},
            locHud);
          return { ...t,
            // R44 — nome localizado no botao/aria (executor
            // segue pelo id); R43 nota idem.
            nome: nomeTecnicaArmaEspecialHud(t, locHud),
            nota: notaTecnicaArmaEspecialHud(t, locHud),
            ...(transferir ? { nota: transferir.nota,
              transferir, bloqueada: transferir.bloqueada,
              motivo: transferir.motivo } : {}),
            acao: localizarCustoAcaoHud(t.acao, locHud), armaId,
            itemNome: i.name,
            custoTexto: t.custoChakra === null ? locHud("SHINOBI.Loc.CustoMesa", "mesa") : t.custoChakra === 0 ? locHud("SHINOBI.Loc.CustoSemCusto", "sem custo") : `${t.custoChakra} Chakra` };
        });
      });
    }
    if (querParte("equipamentos")) {
    // v2.74.0 — Aba Equipamentos separada em Armas / Utilitarios /
    // Consumiveis (pedido Ricardo), mesma classificacao da ficha:
    // utilitario = ferramentaId (Ferramentas Shinobi Utilitarias,
    // GAS p. 59-60); consumivel = secao "itens" do
    // secaoEquipamento (grupo Consumiveis da ficha, v2.29.0).
    // Armaduras/municoes ficam fora (so os 3 grupos pedidos).
    let ocultarZeroEq = true;
    try { ocultarZeroEq = game.settings.get("shinobi-no-sho", "ocultarQuantidadeZero") !== false; } catch { /* padrão */ }
    const visivelEq = (i) => !itemQuantidadeZeroOculto(i, ocultarZeroEq)
      && !itemGuardado(i);
    context.utilitariosHud = typeof actor?.ferramentas === "function"
      ? actor.ferramentas().filter(visivelEq).map((item) => ({
        id: item.id, name: item.name,
        quantidade: CombatHud.inteiroRecursoHud(item.system?.quantidade, 9999),
        acao: localizarCustoAcaoHud(typeof actor.acaoEfetivaFerramenta === "function"
          ? actor.acaoEfetivaFerramenta(item) : "", locHud),
        vetado: this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "manobra", id: "ferramenta",
          grupos: [grupoAcaoDeTexto(typeof actor.acaoEfetivaFerramenta === "function" ? actor.acaoEfetivaFerramenta(item) : "")] }, {}) : null
      })) : [];
    context.consumiveisHud = [...(actor?.items ?? [])]
      .filter((i) => i.type === "equipamento" && visivelEq(i)
        && typeof actor.secaoEquipamento === "function"
        && actor.secaoEquipamento(i) === "itens")
      .map((i) => ({ id: i.id, name: i.name, quantidade: CombatHud.inteiroRecursoHud(i.system?.quantidade, 9999),
        // v3.77.319 — Pílulas do Soldado ganham ação de uso (LB p. 260).
        ehPilulas: i.system?.snsId === "sns.equipamento.pilulasDoSoldado" }));
    }
    }
    if (querParte("kuchiyose")) {
    // v1.6.0 — Kuchiyose (LB p. 224–232): só o uso em combate — espécie,
    // quantidade, NC máx., custo e usos da cena. O catálogo vive na
    // ficha — o HUD não o duplica. A invocação em si não tem ficha no
    // HUD: age no turno do invocador (Comandar Parceiro, LB p. 269).
    const kuchiyose = typeof actor?.temKuchiyose === "function" ? actor.temKuchiyose() : null;
    if (kuchiyose) {
      const custo = custoChakraKuchiyose(kuchiyose.nivel);
      // R23 — nível usado (LB p.224): opções 1..comprado com
      // teto de NC e custo de cada uma, pelas fórmulas da casa
      // (ncMaximoKuchiyose/custoChakraKuchiyose — sem duplicar
      // regra). Teto com 2 criaturas é o padrão −2; espécie
      // numerosa pode ter penalidade própria e o cartão do
      // executor mostra o teto real. Padrão = comprado.
      const niveisUsados = Array.from(
        { length: Math.max(0, kuchiyose.nivel) }, (_, i) => {
          const u = i + 1;
          return { nivel: u, selecionado: u === kuchiyose.nivel,
            rotulo: locHud("SHINOBI.Loc.KuchiyoseNivelUsadoOpcao",
              "Nv {u} — NC máximo {nc1} (1 criatura) ou {nc2} (2 criaturas) · {custo} Chakra")
              .replace("{u}", u)
              .replace("{nc1}", ncMaximoKuchiyose(u, 1))
              .replace("{nc2}", ncMaximoKuchiyose(u, 2))
              .replace("{custo}", custoChakraKuchiyose(u)) };
        });
      context.kuchiyose = {
        nivel: kuchiyose.nivel,
        comoHijutsu: kuchiyose.comoHijutsu,
        custo,
        custoMinimo: custoChakraKuchiyose(1),
        niveisUsados,
        // R23 — sem chakra p/ o comprado não trava o usado
        // menor: só veda quando nem o usado 1 cabe; o executor
        // recusa nomeando se o usado escolhido não couber.
        semChakra: chakraAtual < custoChakraKuchiyose(1),
        usosRestantes: typeof actor.usosKuchiyoseRestantes === "function" ? actor.usosKuchiyoseRestantes() : 0,
        usosMax: usosPorCenaKuchiyose(kuchiyose.comoHijutsu),
        // v3.77.325: tecnicas da especie com botao + Senjutsu restrito
        senjutsuRestrito: (typeof actor.nivelSenjutsu === "function"
          && actor.nivelSenjutsu() >= 1 && kuchiyose.nivel >= 7)
          ? { nivelSenjutsu: actor.nivelSenjutsu(), nc: actor.system?.nivel ?? 4,
              // Decisão 6: preview = cobrança — custo da
              // invocação do plano (1 criatura NC14 do tile).
              custoRyousei: planoSenjutsuRestrito("senpouRyouseiNoJutsu", {
                fonte: fonteSenjutsuMesa(),
                nivelKuchiyose: kuchiyose.nivel,
                nivelSenjutsu: actor.nivelSenjutsu(),
                criaturas: [{ nc: 14 }] }).custoChakra } : null,
        fichas: (typeof actor.fichasInvocacaoSistema === "function" ? actor.fichasInvocacaoSistema() : []).map((a) => ({
          id: a.id, name: a.name, nc: a.system?.nivel ?? 4,
          especieNome: ESPECIES_KUCHIYOSE.find((e) => e.id === a.system?.kuchiyose?.especie)?.nome ?? "",
          selecionada: (actor.selecaoKuchiyoseIds?.() ?? []).includes(a.id),
          tecnicas: planoTecnicasEspecie(a.system?.kuchiyose?.especie ?? "",
            { nc: a.system?.nivel ?? 4,
              espirito: a.atributo?.("esp") ?? actor.atributo?.("esp") ?? 0,
              inteligencia: a.atributo?.("int") ?? 0,
              forca: a.atributo?.("for") ?? 0,
              veneficio: actor.pericia?.("veneficio") ?? 0,
              tamanho: a.system?.tamanho ?? "" })?.tecnicas ?? []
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
        // Lote C consumo: Possessão (H2 p. 88-89), alvo mirado.
        possessao: resumoKugutsu.possessao ?? null,
        possessaoSemCapacidade: (resumoKugutsu.conectadas?.length ?? 0)
          >= (resumoKugutsu.maxControladas ?? 0),
        receptaculo: resumoKugutsu.receptaculo,
        marionetes: (resumoKugutsu.marionetes ?? []).map((m) => ({
          id: m.id, name: m.name,
          tamanho: m.system?.marionete?.tamanho ?? "Média",
          // v3.77.306: cargas/absorção em faixa e booleanos estritos
          // ("false"/"0" crus habilitavam atacar sem cargas/conectada).
          absorcaoAtual: CombatHud.inteiroRecursoHud(m.system?.marionete?.absorcaoAtual),
          absorcaoMax: CombatHud.inteiroRecursoHud(m.system?.derivados?.marionete?.absorcaoMax),
          conectada: m.system?.marionete?.conectada === true,
          conjuntoAkahigi: m.system?.marionete?.conjuntoAkahigi === true,
          inutilizavel: m.system?.derivados?.marionete?.inutilizavel === true,
          dispositivos: (Array.isArray(m.system?.marionete?.dispositivos)
            ? m.system.marionete.dispositivos : []).map((d) => {
            const det = dispositivoKugutsuPorId(d?.id ?? "");
            const cargas = CombatHud.inteiroRecursoHud(d?.cargas);
            const planoDisp = planoDispositivoKugutsu(d?.id ?? "", {});
            return {
              id: d?.id, slot: d?.slot, cargas, robusto: d?.robusto === true,
              nome: det?.nome ?? d?.id, danoArma: det?.danoArma ?? 0, usos: det?.usos ?? null,
              semCargas: (det?.usos ?? 0) > 0 && cargas <= 0,
              ehAtaque: planoDisp?.tipo === "ataque",
              ehExecucao: planoDisp?.tipo === "execucao"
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
      // R21 — custo legível no botão (antes só data-custo-*).
      // R24 — custoChakra null não é "sem custo": o executor
      // debita nível do poder (Sangoshou/Manto de Lava/Vulcão/
      // Bolhas), custoForcaVapor(nível), custoEspelhoAgua
      // (anulada, mín. 3) e nível usado (Ebulição, padrão =
      // nível do poder no input). Número do executor/catálogo,
      // fórmulas importadas do config sem duplicar regra.
      efeitos: detalhe.efeitos.filter((e) => nivel >= e.nivelMin).map((e) => {
        // Decisão 21: Vulcão mostra/cobra o total com o
        // Tremor Nv4 automático (fonte única custoVulcao).
        const vul = e.id === "vulcao"
          ? custoVulcao(nivel,
              actor?.temEfeito?.("Tremor", 4) === true) : null;
        const custoEfetivo = vul ? vul.total
          : e.custoChakra
          ?? (e.id === "forcaVapor" ? custoForcaVapor(nivel)
            : e.id === "espelhoAgua" ? custoEspelhoAgua(0)
            : nivel);
        const custoTexto = vul?.tremor
          ? locHud("SHINOBI.Loc.CustoVulcaoTremorTexto",
              "{total} Chakra ({base} + Tremor {tremor})")
              .replace("{total}", vul.total)
              .replace("{base}", vul.base)
              .replace("{tremor}", vul.tremor)
          : e.id === "espelhoAgua"
          ? locHud("SHINOBI.Loc.CustoEspelhoAguaTexto",
              "custo da técnica anulada (mín. 3) Chakra")
          : e.id === "ebulicao"
            ? locHud("SHINOBI.Loc.CustoNivelUsadoTexto",
                "{n} Chakra (nível usado)").replace("{n}", custoEfetivo)
            : custoEfetivo ? `${custoEfetivo} Chakra`
              : locHud("SHINOBI.Loc.CustoSemCusto", "sem custo");
        const bloqueadoSaldo = !!vul && chakraAtual < vul.total;
        return { ...e, acao: localizarCustoAcaoHud(e.acao ?? "", locHud),
          nivelPoder: nivel, custoEfetivo, bloqueadoSaldo,
          motivoSaldo: bloqueadoSaldo
            ? locHud("SHINOBI.Loc.SemChakraTotalTexto",
                "chakra insuficiente — custa {total} no total, saldo {saldo}")
                .replace("{total}", vul.total)
                .replace("{saldo}", chakraAtual) : "",
          custoTexto: [localizarCustoAcaoHud(e.acao ?? "", locHud),
            custoTexto].filter(Boolean).join(" · ") };
      })
    })) : [];
    }
    if (querParte("jinchuuriki", "modos")) {
    // v2.1.0 — Jinchuuriki completo (H1 p. 22–52): só o uso em combate
    // — técnicas gerais e efeitos exclusivos da Bijuu escolhida. A
    // tabela completa vive na ficha.
    context.jinchuuriki = typeof actor?.resumoJinchuuriki === "function" ? actor.resumoJinchuuriki() : { tem: false };
    // R14 — acao do resumo (documents) localizada na cópia de
    // exibição; executor/catálogo intactos.
    if (context.jinchuuriki?.tem) {
      // R21 — custo e modo exigido legíveis no botão (antes só
      // data-custo-*; modo errado só aparecia no aviso do clique).
      // R22 — seletor chakra×Vitalidade nos tiles das 4 técnicas
      // do executor R21 (Onda/Braço/Disparo/Bijuudama via
      // opts.pagarVitalidade): Controle Total veda Vitalidade;
      // Cura em Frenesi (Kyuubi Nv2+ sem CT) metade p/ cima.
      // Transformação Parcial (sempre chakra) e Potência da
      // Besta (sem custo) sem seletor. R23 — mesmo seletor nos
      // 4 exclusivos com custo fechado do executor R22
      // (Tsunoori 4, Tornado nível, Modo Kurama 10, Areia
      // Suspensa 2); demais exclusivos custo 0/null no catálogo
      // seguem sem seletor (custo não cunhado). M exibido é o
      // custo base; o executor calcula sobre o total e o cartão
      // mostra o pago real.
      const nomeModoJin = { presenca: locHud("SHINOBI.Loc.JinModoPresenca", "Presença Bijuu"),
        manto: locHud("SHINOBI.Loc.JinModoManto", "Manto Bijuu"),
        modo: locHud("SHINOBI.Loc.JinModoModo", "Modo Bijuu"),
        forma: locHud("SHINOBI.Loc.JinModoForma", "Forma Bijuu"),
        kurama: locHud("SHINOBI.Loc.JinModoKurama", "Modo Kurama") };
      const custoJin = (acao, custo) => [acao,
        custo ? `${custo} Chakra`
          : locHud("SHINOBI.Loc.CustoSemCusto", "sem custo")]
        .filter(Boolean).join(" · ");
      const VITALIDADE_JIN = new Set(["ondaChakra", "bracoChakra",
        "disparoChakra", "bijuudama"]);
      // R23 — custo fechado dos exclusivos no executor R22;
      // Tornado segue as regras da Onda (custo = nível), não o
      // 0 do catálogo (tile exibia "sem custo").
      const CUSTO_EXCLUSIVO_JIN = { tsunoori: 4, modoKurama: 10,
        areiaSuspensa: 2 };
      // R24 — catálogo R23 (F2): 9 exclusivos custoChakra null
      // = nível usado (regra geral LB p.86, nota na descrição);
      // caíam em `?? 0` e o tile exibia "sem custo" mentindo.
      // Tinta/Cauda/Kagenade null = não consta (sem cunhar).
      // R25 — executor R24 debita os 9 e aceita
      // opts.pagarVitalidade: seletor ligado reusando
      // vitalidadeJin (CT veda c/ motivo visível, Frenesi
      // metade p/ cima; M = custo base, cartão mostra o real).
      const CUSTO_NIVEL_USADO_JIN = new Set(["armaduraAreia",
        "terceiroOlho", "prisaoAreia", "piramide",
        "corrosaoLesma", "poDePrata", "redeDeFios",
        "casuloFios", "selamentoPolvo"]);
      const controleTotalJin = context.jinchuuriki.controleTotal === true;
      const curaFrenesiJin = context.jinchuuriki.bijuuId === "kyuubi"
        && (context.jinchuuriki.nivel ?? 0) >= 2 && !controleTotalJin;
      const vitalidadeJin = (custoBase) => {
        const podeVitalidade = (custoBase ?? 0) > 0;
        const custoVitalidade = podeVitalidade
          ? (curaFrenesiJin ? Math.ceil(custoBase / 2) : custoBase) : 0;
        return { podeVitalidade,
          vitalidadeTexto: podeVitalidade && !controleTotalJin
            ? locHud("SHINOBI.Loc.JinVitalidadeOu", "ou {n} de Vitalidade")
              .replace("{n}", custoVitalidade)
            : "",
          vitalidadeVedada: podeVitalidade && controleTotalJin,
          curaFrenesi: podeVitalidade && curaFrenesiJin };
      };
      // R35 — exclusivas leem custo/modo do plano H1 (R34
      // Gobi->Kyuubi sem consumidor na superficie; Forca-
      // Vapor caia em "custo nao consta" debitando no
      // executor). Modo exigido/Restricao em texto visivel
      // + aria; bloqueado por modo desabilita focavel com
      // motivo visivel (padrao Tsubaki R34), sem debitar.
      const planoExJin = planoBijuuExclusivasH1({
        nivel: context.jinchuuriki.nivel ?? 1 });
      const modoAtualJin = context.jinchuuriki.modoAtual ?? "";
      // R36 — resumo completo do modo (acelerado/selos/
      // +tecnicas/Agi/bloqueio) do helper sincrono do
      // executor, composicao unica HUD+ficha; modo
      // forjado (sem beneficios.modo) nao se anuncia.
      const beneficiosJin = typeof actor?._beneficiosModoJinchuuriki
        === "function" ? actor._beneficiosModoJinchuuriki() : null;
      context.jinchuuriki = { ...context.jinchuuriki,
        modoAtualTexto: beneficiosJin
          ? (beneficiosJin.modo
            ? nomeModoJinH1(beneficiosJin.modo) : "")
          : (modoAtualJin ? nomeModoJinH1(modoAtualJin) : ""),
        beneficiosModoTexto: resumoModoJinTexto(
          { beneficios: beneficiosJin,
            bonusPotenciaMaior: typeof actor
              ?._bonusPotenciaMaiorAtual === "function"
              ? actor._bonusPotenciaMaiorAtual()
              : context.jinchuuriki.bonusPotenciaMaior }, locHud),
        efeitos: (context.jinchuuriki.efeitos ?? []).map((e) => {
          const exclusivo = e.id === "tornadoPolvo"
            || e.id in CUSTO_EXCLUSIVO_JIN
            || CUSTO_NIVEL_USADO_JIN.has(e.id);
          const estadoEx = estadoExclusivoJinH1(
            planoExJin, e.id, modoAtualJin);
          // R24 — null não-consta (Tinta/Cauda/Kagenade) nomeia
          // a mesa em texto visível/aria, nunca "sem custo";
          // custoBase 0 só p/ data-custo-chakra (nada debita).
          // R35 — custo do plano fecha o null (Forca-Vapor).
          const naoConsta = e.custoChakra === null
            && estadoEx.custoPlano === null
            && !exclusivo && !CUSTO_NIVEL_USADO_JIN.has(e.id);
          // Decisão 21: Vulcão do Jinchuuriki idem — total
          // com Tremor automático da fonte única.
          const vulJin = e.id === "vulcao"
            ? custoVulcao(context.jinchuuriki.nivel ?? 0,
                actor?.temEfeito?.("Tremor", 4) === true) : null;
          const custoBase = vulJin ? vulJin.total
            : e.id === "tornadoPolvo"
            || CUSTO_NIVEL_USADO_JIN.has(e.id)
            ? (context.jinchuuriki.nivel ?? 0)
            : naoConsta ? 0
            : estadoEx.custoPlano
              ?? CUSTO_EXCLUSIVO_JIN[e.id] ?? e.custoChakra ?? 0;
          const custoTexto = vulJin?.tremor
            ? [localizarCustoAcaoHud(e.acao ?? "", locHud),
                locHud("SHINOBI.Loc.CustoVulcaoTremorTexto",
                  "{total} Chakra ({base} + Tremor {tremor})")
                  .replace("{total}", vulJin.total)
                  .replace("{base}", vulJin.base)
                  .replace("{tremor}", vulJin.tremor)]
                .filter(Boolean).join(" · ")
            : naoConsta
            ? [localizarCustoAcaoHud(e.acao ?? "", locHud),
                locHud("SHINOBI.Loc.CustoNaoConstaMesa",
                  "custo não consta — mesa confere")]
                .filter(Boolean).join(" · ")
            : custoJin(localizarCustoAcaoHud(e.acao ?? "", locHud), custoBase);
          const bloqueadoSaldo = !!vulJin
            && chakraAtual < vulJin.total;
          const modosTexto = estadoEx.restricaoUso
            ? locHud("SHINOBI.Loc.JinRestricaoUsoGobi",
              "Restrição de Uso: só a Ebulição combina com Manto/Modo/Forma Bijuu — desative o modo para usar.")
            : estadoEx.modosExigidos.length
              ? locHud("SHINOBI.Loc.JinExigeModo", "exige {modos}")
                .replace("{modos}", estadoEx.modosExigidos
                  .map(nomeModoJinH1).join(" / "))
              : "";
          return { ...e,
            acao: localizarCustoAcaoHud(e.acao ?? "", locHud),
            custoEfetivo: custoBase, bloqueadoSaldo,
            motivoSaldo: bloqueadoSaldo
              ? locHud("SHINOBI.Loc.SemChakraTotalTexto",
                  "chakra insuficiente — custa {total} no total, saldo {saldo}")
                  .replace("{total}", vulJin.total)
                  .replace("{saldo}", chakraAtual) : "",
            custoTexto, modosTexto,
            bloqueadoModo: estadoEx.bloqueadoModo,
            motivoModo: estadoEx.bloqueadoModo
              ? estadoEx.motivo : "",
            ...(exclusivo ? vitalidadeJin(custoBase)
              : { podeVitalidade: false, vitalidadeTexto: "",
                  vitalidadeVedada: false, curaFrenesi: false }) };
        }),
        tecnicas: (context.jinchuuriki.tecnicas ?? []).map((e) => {
          const modosTexto = (e.modos ?? []).length
            ? locHud("SHINOBI.Loc.JinCustoModo", "exige {modos}")
              .replace("{modos}", e.modos.map((m) => nomeModoJin[m] ?? m).join(" / "))
            : "";
          return { ...e, acao: localizarCustoAcaoHud(e.acao ?? "", locHud),
            modosTexto, custoTexto: custoJin("", e.custo),
            ...(VITALIDADE_JIN.has(e.id) ? vitalidadeJin(e.custo)
              : { podeVitalidade: false, vitalidadeTexto: "",
                  vitalidadeVedada: false, curaFrenesi: false }) };
        }) };
    }
    }
    if (querParte("samurai")) {
    // v2.5.0 — Samurai completo (H1 p. 75–78): resumo das 7 aptidões
    // restantes (as 2 de selos ficam na parte "poderes", v2.3.0).
    context.samurai = typeof actor?.resumoSamurai === "function" ? actor.resumoSamurai() : { tem: false };
    }
    // v2.18.0 — HUD reorganizado por ataque e por ação.
    // Onda 168 — flags só p/ manobras (fintar) ou veto da
    // Investida; render só-recursos não varre aptidões/bônus.
    const flagsAptidoes = (this.modoInvestida || querParte("manobras"))
      ? this._flagsAptidoes()
      : { pontoCego: false, iaido: false, avaliadorPerigo: false,
          auxiliadorEspecialista: false, utilitaristaRapido: false,
          tecnicaAcelerada: false };
    context.temPontoCego = flagsAptidoes.pontoCego;
    context.temIaido = flagsAptidoes.iaido;
    // Modo Investida (LB p. 263–264) e penalidade de defesa.
    context.modoInvestida = this.modoInvestida ? { ...this.modoInvestida, ativo: true } : null;
    context.danoNaoLetal = this.danoNaoLetal === true;
    if (this.penalidadeInvestida) context.difEsquiva = (context.difEsquiva ?? 9) - 1;
    // Vetos da Investida (vetoInvestida, config.mjs): por manobra,
    // por poder (salvo Lâmina de Raios Nv 5+), por distância, por
    // invocação/marionete e por aptidão Samurai.
    const vetoManobra = {};
    if (this.modoInvestida)
      for (const m of MANOBRAS_DETALHES) vetoManobra[m.id] = vetoInvestidaLocalizado({ tipo: "manobra", id: m.id }, flagsAptidoes);
    context.vetoManobra = vetoManobra;
    context.vetoMotivoPoder = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "poder" }) : null;
    context.vetoMotivoDistancia = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "ataque", id: "cd" }) : null;
    context.vetoMotivoInvocar = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "invocar" }) : null;
    context.vetoMotivoMarionete = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "marionete" }) : null;
    context.vetoSamurai = {};
    if (this.modoInvestida)
      for (const id of ["yojinbo", "corteChakra", "laminaChakra", "corteRapido", "iaigiri", "hadan"])
        context.vetoSamurai[id] = vetoInvestidaLocalizado({ tipo: "samurai", id }, flagsAptidoes);
    context.vetoPosturaDefensiva = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "postura", id: "defensiva" }, { temCombateDefensivo: typeof actor?.temAptidao === "function" ? actor.temAptidao("combateDefensivo") : false }) : null;
    context.vetoPosturaDefesaTotal = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "postura", id: "defesaTotal" }) : null;
    context.vetoEfeito = {};
    if (this.modoInvestida) {
      for (const b of context.bijuu) for (const e of b.efeitos) context.vetoEfeito[e.id] = vetoInvestidaLocalizado({ tipo: "efeito", id: e.id });
      const j = context.jinchuuriki;
      if (j?.tem) for (const e of [...(j.efeitos ?? []), ...(j.tecnicas ?? [])]) context.vetoEfeito[e.id] = vetoInvestidaLocalizado({ tipo: "efeito", id: e.id });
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
      f.vetado = this.modoInvestida ? vetoInvestidaLocalizado({ tipo: "manobra", id: "ferramenta", grupos: [grupo] }, flagsAptidoes) : null;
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
    // Decisão Ricardo 2026-12-22: com Ataque Múltiplo ativo, cada
    // aptidão coexistente mostra em qual golpe vale (1º/2º/3º).
    const multiploAtivo = context.modosManobra.find((m) => m.id === "ataqueMultiplo" && m.ativo);
    const ativosManobra = context.modosManobra.filter((m) => m.ativo).map((m) => m.id);
    for (const m of context.modosManobra) {
      const det = MODOS_MANOBRA_DETALHES.find((x) => x.id === m.id);
      // v3.77.331 — golpe fixo não ganha seletor: Chute Giratório
      // no 1º do Chute Duplo, Progressivo no último; Poderoso e
      // demais coexistentes escolhem o golpe.
      m.mostraGolpeMultiplo = !!multiploAtivo && m.ativo && m.id !== "ataqueMultiplo"
        && !["chuteGiratorio","chuteDuplo","ataqueProgressivo"].includes(m.id)
        && (det?.coexisteCom.includes("ataqueMultiplo") || m.id === "ataquePoderoso"
          || (ativosManobra.includes("ataquePoderoso") && !det?.bonusPrecisao && !det?.bonusDano));
      m.golpesMultiplo = multiploAtivo?.estado?.golpes === 3 ? 3 : 2;
      m.golpeMultiplo = m.id === "chuteGiratorio" ? 1
        : [1,2,3].includes(m.estado?.golpeMultiplo) ? m.estado.golpeMultiplo
        : (m.id === "socoGancho" ? m.golpesMultiplo : 1);
      m.motivoModoManobra = m.ativo ? "" : localizarMotivoModoManobra(motivoModoManobra(ativosManobra, m.id));
      m.bloqueadoModoManobra = !m.ativo && m.id === "ataqueProgressivo" && !multiploAtivo;
    }
    context.modosPoder = context.modos.filter((m) => grupoDoModo(m.id) === "poder");
    context.modosAptidao = context.modos.filter((m) => grupoDoModo(m.id) === "aptidao");
    context.modosCombate = context.modosManobra; // alias legado
    // v3.3.0 — bloco único Poder/Aptidão no template (sem cópia).
    context.gruposModosHud = [
      { id: "poder", modos: context.modosPoder },
      { id: "aptidao", modos: context.modosAptidao }
    ];
    context.subAbaModos = querParte("modos")
      && ["poder", "aptidao"].includes(this._subAbaModos)
      && !(this._subAbaModos === "poder" ? context.modosPoder : context.modosAptidao).length
      ? "manobra" : (this._subAbaModos ?? "manobra");
    if (querParte("modos")) this._subAbaModos = context.subAbaModos;
    context.temModosHud = !!actor;
    // v2.64.0 — Rolagens rápidas (mesmos fluxos da ficha Principal):
    // atributos, habilidades, perícias e sociais com o valor que
    // entra no 2d8. Perícia treinada sem ponto nasce desabilitada
    // com o motivo no title (LB p. 35), como na ficha.
    if (querParte("rolagens", "recursos")) {
      const yinYang = typeof actor?.opcaoAtiva === "function"
        ? actor.opcaoAtiva("yinYang") : !!sys?.configuracoes?.yinYang;
      context.rolagensAtributos = ATRIBUTOS.map((a) => ({
        ...a,
        // v3.77.354 — chip da carta mostra o valor base (igual à
        // ficha Principal); `valor` segue a precisão do teste,
        // que é o número da rolagem em ROLAGENS.
        valorBase: sys?.atributos?.[a.id]?.valor ?? 0,
        valor: typeof actor?.precisaoAtributo === "function"
          ? actor.precisaoAtributo(a.id) : (sys?.atributos?.[a.id]?.precisao ?? 0)
      }));
      if (querParte("rolagens")) {
      // R47 — Olho de Aranha nas rolagens (onde Percepcao
      // rola): estado pago + declaracao do teste visual
      // pelo helper puro (planos lazy, mesmo cache do
      // Daikiga); declaracao guardada por ator, limpa
      // apos o proximo teste de Percepcao.
      context.olhoAranhaHud = contextoOlhoAranhaHud(actor,
        planosDaikigaCache(), locHud, {
          declarado: this._olhoVisualDeclarado?.atorId
            === actor?.id,
          bonusPerito: PERITO_BONUS });
      if (!context.olhoAranhaHud && temOlhoAranha(actor)
        && !planosDaikigaCache())
        carregarPlanosDaikiga().then((mod) => {
          if (mod && this.actor === actor)
            this.render({ parts: ["rolagens"] }); });
      context.rolagensHabilidades = [
        ["cc", "Combate Corporal", "CC", "for"], ["cd", "Combate à Distância", "CD", "des"],
        ["esq", "Esquiva", "ESQ", "agi"], ["lm", "Ler Movimento", "LM", "per"]
      ].map(([id, nome, abrev, atributo]) => ({
        id, nome, abrev, atributo,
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
      }
      context.rolagensSociaisAtributos = yinYang
        ? [{ id: "yin", nome: "Yin", valor: sys?.sociais?.yin?.valor ?? 0 },
           { id: "yang", nome: "Yang", valor: sys?.sociais?.yang?.valor ?? 0 }]
        : ATRIBUTOS_SOCIAIS.map((a) => ({ ...a, valor: sys?.sociais?.[a.id]?.valor ?? 0 }));
      if (querParte("rolagens")) context.rolagensSociaisTestes = (yinYang
        ? ACOES_SOCIAIS_YIN_YANG.map((a) => ({ ...a, valor: sys?.derivados?.acoesSociais?.[a.id] ?? 0 }))
        : TESTES_SOCIAIS.map((t) => ({ ...t, valor: sys?.derivados?.testesSociais?.[t.id] ?? 0 })))
        // Yin/Yang guarda o social em `social` (yinOuYang = os
        // dois); sem normalizar, o chip não casava teste nenhum.
        .map((t) => ({ ...t,
          atributoSocial: t.atributoSocial ?? (t.social === "yinOuYang" ? "yin yang" : t.social) }));
    }
    // Regiões de névoa da cena (só o mestre vê — a configuração é do
    // mestre, não do jogador).
    context.regioesNevoa = (querParte("nevoa") && globalThis.game?.user?.isGM) ? this._listarRegioesNevoa() : null;
    // Frente 3 R28 — Rodada surpresa (LB pp.252/254): seção do
    // mestre na mesma parte só-do-mestre; jogador nunca vê (sem
    // alvo/iniciativa no HUD dele). Motivo espelha os gates do
    // executor p/ exibição; aplicar continua dele.
    context.rodadaSurpresaHud = (querParte("nevoa") && globalThis.game?.user?.isGM)
      ? this._rodadaSurpresaHud() : null;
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
    try { return [...(globalThis.game?.user?.targets ?? [])][0] ?? null; }
    catch { return null; } // onda 231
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
    if (typeof nome !== "string") return null; // onda 231
    const alvo = nome.trim();
    if (!alvo) return null;
    const norm = (t) => (typeof t === "string" ? t : "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const marcado = this._tokenAlvoMarcado();
    if (marcado && norm(marcado.name) === norm(alvo)) return marcado.actor ?? null;
    const cena = globalThis.game?.scenes?.active ?? globalThis.canvas?.scene;
    let tokens = [], atores = [];
    try { tokens = [...(cena?.tokens?.values?.() ?? [])]; } catch { tokens = []; }
    try { atores = [...(globalThis.game?.actors?.values?.() ?? [])]; } catch { atores = []; }
    const porToken = tokens.find((t) => norm(t.name) === norm(alvo));
    if (porToken) return porToken.actor ?? null;
    return atores.find((a) => norm(a.name) === norm(alvo)) ?? null;
  }

  _flagsAptidoes() {
    const actor = this.actor;
    const tem = (id) => typeof actor?.temAptidao === "function" ? actor.temAptidao(id) : false;
    // Onda 168 — bonusManobras 1× (antes 2×, um por flag).
    const bonusManobras = typeof actor?.bonusManobras === "function"
      ? actor.bonusManobras() : {};
    return {
      pontoCego: tem("pontoCego"),
      iaido: tem("iaido"),
      avaliadorPerigo: !!bonusManobras.avaliadorPerigo,
      auxiliadorEspecialista: !!bonusManobras.auxiliadorEspecialista,
      utilitaristaRapido: typeof actor?.bonusFerramentas === "function" ? !!actor.bonusFerramentas().utilitaristaRapido : false,
      tecnicaAcelerada: tem("tecnicaAcelerada")
    };
  }

  /**
   * v2.18.0 — Flanqueado (LB p. 263; GAS p. 98): o alvo mirado está
   * flanqueado quando o ator do HUD e um aliado estão em lados
   * opostos dele (a linha entre os centros passa "por dentro" do
   * alvo) e ambos estão no alcance corpo-a-corpo. O alvo com
   * Byakugan ativo ou Sharingan Nidan ativo (Foco Aprimorado, LB p. 182) não pode ser flanqueado.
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
        return { flanqueado: false, parceiro: null, auto: true, motivo: "O alvo não pode ser flanqueado (Byakugan ou Sharingan Nidan)." };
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
   * Giratório (LB p. 68, 70): defensores MEDIDOS dos tokens da
   * cena — todas as criaturas com bordas ≤ alcance CC (aliados
   * incluídos: o livro diz todas). Hidden não vaza. Sem token do
   * ator na cena devolve null e a marcação T vira fallback.
   */
  _defensoresGiratorio(alcanceM) {
    try {
      const tokens = globalThis.canvas?.tokens?.placeables ?? [];
      const meu = tokens.find((t) => t?.actor?.uuid === this.actor?.uuid)
        ?? tokens.find((t) => t?.actor?.id === this.actor?.id);
      if (!meu) return null;
      const size = globalThis.canvas?.grid?.size > 0 ? globalThis.canvas.grid.size : 50;
      const ret = (t) => ({ id: t.actor?.uuid ?? t.actor?.id,
        x: t.x / size, y: t.y / size,
        largura: t.document?.width ?? 1, altura: t.document?.height ?? 1 });
      const candidatos = tokens.filter((t) => t?.actor && t !== meu
        && !t.document?.hidden
        && t.actor.uuid !== this.actor?.uuid);
      const ids = alvosNoAlcanceCC(ret(meu), candidatos.map(ret), alcanceM);
      const porId = new Map(candidatos.map((t) => [t.actor.uuid ?? t.actor.id, t.actor]));
      return ids.map((id) => porId.get(id)).filter(Boolean);
    } catch { return null; }
  }

  /**
   * v2.18.0 — Camuflagem em névoa (LB p. 273): o alvo mirado está
   * dentro de uma região marcada como névoa? Retorna o resultado de
   * camuflagemDoAlvo (config.mjs) + localizado/distancia/nivel.
   */
  _detectarCamuflagem() {
    const vazio = { tipo: "nenhuma", falhaMax: 0, precisaLocalizar: false, localizado: false, ignora: false, rerolarErro: false, motivo: "", distanciaM: null, nivelNevoa: 0 };
    try {
      const canvas = globalThis.canvas;
      const alvoToken = this._tokenAlvoMarcado();
      if (!alvoToken) return vazio;
      const actorToken = this.actor ? (canvas?.tokens?.placeables ?? []).find((t) => t.actor?.id === this.actor.id) : null;
      // Distância em metros: 1 quadrado = 1 m (GAS p. 98). Medida
      // SEMPRE (alcance LB p.129 vale sem névoa — antes distanciaM
      // vinha null fora de névoa e penalidade/veto nunca entravam).
      let distanciaM = null;
      try {
        if (actorToken && typeof canvas.grid.measureDistance === "function") {
          distanciaM = canvas.grid.measureDistance(actorToken.center, alvoToken.center, { gridSpaces: true });
        } else if (actorToken) {
          const grid = canvas?.grid?.size ?? 50;
          distanciaM = Math.hypot(actorToken.center.x - alvoToken.center.x, actorToken.center.y - alvoToken.center.y) / grid;
        }
      } catch { /* sem distância — camuflagemDoAlvo usa o pior caso */ }
      const distanciaArred = distanciaM === null ? null : Math.round(distanciaM * 10) / 10;
      const regioes = (canvas?.scene?.regions ?? []).filter((r) => {
        const flag = r.flags?.["shinobi-no-sho"]?.nevoa;
        if (!flag?.nivel) return false;
        try { return r.testPoint(alvoToken.center); } catch { return false; }
      });
      if (!regioes.length) return { ...vazio, distanciaM: distanciaArred };
      const nivelNevoa = Math.max(...regioes.map((r) => r.flags["shinobi-no-sho"].nevoa.nivel));
      const actor = this.actor;
      // v3.20.0 — fonte única: sentido de chakra ligado E alvo
      // dentro do alcance (antes: posse ignorava a qualquer
      // distância). Solo exige alvo tocando o solo (elevação ≤ 0
      // ou flag do mestre). Alvo só detectado marcado com T entra
      // aqui igual ao visível — localização exata, sem identidade.
      const sentidos = typeof actor?.sentidos === "function" ? actor.sentidos() : [];
      const flagsAlvo = alvoToken.actor?.flags?.["shinobi-no-sho"] ?? {};
      const alvoTocandoSolo = flagsAlvo.tocandoSolo === true ? true
        : flagsAlvo.tocandoSolo === false ? false
        : (alvoToken.document?.elevation ?? alvoToken.elevation ?? 0) <= 0;
      const flags = {
        sensor: ignoraCamuflagemSentido(sentidos, distanciaM, { alvoTocandoSolo }),
        byakugan: false,
        lutarAsCegas: typeof actor?.temAptidao === "function" ? actor.temAptidao("lutarAsCegas") : false,
        tiroPreciso: typeof actor?.temAptidao === "function" ? actor.temAptidao("tiroPreciso") : false,
        tiroPrecisoNv2: typeof actor?.nivelAptidao === "function" ? actor.nivelAptidao("tiroPreciso") >= 2 : false,
        avisadoPorSensor: !!this.element?.querySelector("[data-avisado-sensor]")?.checked
      };
      const res = camuflagemDoAlvo(distanciaM, nivelNevoa, flags);
      const localizado = this.alvosLocalizados.has(alvoToken.id);
      return { ...res, localizado, distanciaM: distanciaArred, nivelNevoa };
    } catch {
      return vazio;
    }
  }

  /** v2.18.0 — A camuflagem do alvo mirado, no formato que rollAtaque espera; bloqueado = não pode atacar (névoa total sem localizar). */
  _camuflagemParaAtaque() {
    const c = this._detectarCamuflagem();
    if (c.tipo === "nenhuma" || c.ignora) return { camuflagem: null, bloqueado: false, distanciaM: c.distanciaM ?? null };
    if (c.tipo === "total" && c.precisaLocalizar && !c.localizado) {
      return { camuflagem: null, bloqueado: true, distanciaM: c.distanciaM ?? null, motivo: locHud("SHINOBI.Loc.NotifCamuflagemTotalLocalizar",
        "Camuflagem total (LB p. 273): o alvo não foi localizado — use Localizar (Procurar) antes de atacar.") };
    }
    return { camuflagem: { tipo: c.tipo, falhaMax: c.falhaMax, rerolarErro: c.rerolarErro }, bloqueado: false, distanciaM: c.distanciaM ?? null };
  }

  /** v2.18.0 — Modos que o ator tem (MODOS, config.mjs), com estado atual. O Jinchuuriki entra só como referência à parte dele. */
  _listarModos() {
    const actor = this.actor;
    if (!actor) return [];
    const modos = lerModos(actor);
    const tem = (ids, nomeLegado = null) => typeof actor.temTalentoId === "function" ? actor.temTalentoId(ids, nomeLegado) : false;
    const temHijutsu = (id) => typeof actor.nivelHijutsu === "function" ? actor.nivelHijutsu(id) > 0 : false;
    const lista = [];
    const push = (id, extra = {}) => {
      const m = MODOS.find((x) => x.id === id);
      if (!m || lista.some((x) => x.id === id)) return;
      lista.push({ ...m, ...extra, ativo: extra.ativo ?? !!modos[id], estado: modos[id] ?? null });
    };
    if (tem(["sharinganNv1", "sharingan"], "Sharingan")) push("sharingan");
    if (tem("byakugan", "Byakugan")) push("byakugan");
    if (temHijutsu("hachimon")) {
      const h = modos.hachimon;
      const nivelPoderH = Math.min(10, Math.max(0,
        Math.floor(Number(h?.nivelPoder ?? actor.nivelHachimon())) || 0));
      if (!h) push("hachimon", { nivelPoder: nivelPoderH });
      else {
        // R20 — liberar gradualmente (LB p. 203): botão subir p/ o
        // próximo portão dominado, reusando ativarModo (executor
        // R19: só aumentando, duração intacta, sem débito
        // imediato; dano do portão novo vale do próximo turno).
        // Estado/custo vêm de portaoHachimon (fonte única).
        const atualH = Math.min(8, Math.max(1,
          Math.floor(Number(h.nivel)) || 1));
        const tetoH = Math.min(8, nivelPoderH);
        const proximo = atualH < tetoH ? atualH + 1 : null;
        const portaoProx = proximo
          ? portaoHachimon(proximo, nivelPoderH) : null;
        const portaoAtualH = portaoHachimon(atualH, nivelPoderH);
        const turnosH = Math.max(0,
          Math.floor(Number(h.turnosRestantes)) || 0);
        // Ataque Pesado (LB pp. 204–205): grau/dano dos turnos
        // futuros, mesma conta do executor — rótulo sem surpresa.
        const futurosH = Math.max(0, turnosH - 1);
        push("hachimon", { portaoAtual: atualH,
          turnosRestantes: h.turnosRestantes, nivelPoder: nivelPoderH,
          podeAtaquePesado: atualH >= 2,
          ataquePesadoDetalhe: locHud("SHINOBI.Loc.AtaquePesadoDetalhe",
            "grau mínimo {grau} neste turno · {dano} de Vitalidade de uma vez · fecha os portões (exausto ao fechar)")
            .replace("{grau}", String(Math.min(4, futurosH)))
            .replace("{dano}",
              String((portaoAtualH?.danoPorTurno ?? 0) * futurosH)),
          podeSubirPortao: !!portaoProx,
          proximoPortao: proximo,
          danoProximoPortao: portaoProx?.danoPorTurno ?? null,
          rotuloSubirPortao: portaoProx
            ? locHud("SHINOBI.Loc.SubirPortao",
                "Subir para o {portao}º portão ({nome})")
                .replace("{portao}", String(proximo))
                .replace("{nome}", portaoProx.nome) : "",
          detalheSubirPortao: portaoProx
            ? locHud("SHINOBI.Loc.SubirPortaoDetalhe",
                "sem custo imediato · For +{forca}{agi} · {dano} de Vitalidade/turno a partir do próximo turno · duração intacta ({turnos} restantes)")
                .replace("{forca}", String(portaoProx.forca))
                .replace("{agi}", portaoProx.agi
                  ? `, Agi +${portaoProx.agi}` : "")
                .replace("{dano}", String(portaoProx.danoPorTurno))
                .replace("{turnos}", String(turnosH)) : "" });
      }
    }
    if ((actor.nivelSenjutsu?.() ?? 0) > 0) {
      push("modoEremita", {
        concentracao: this.concentracaoEremita,
        senjutsuAtual: actor.system?.recursosEspeciais?.senjutsu?.value ?? 0,
        senjutsuMax: actor.system?.recursosEspeciais?.senjutsu?.max ?? 0,
        nivel: actor.nivelSenjutsu()
      });
    }
    if (tem(["juuinkaIchi", "juuinkaNi"])) {
      const guardado = typeof actor.juuinkaBonusGuardado === "function"
        ? actor.juuinkaBonusGuardado() : null;
      const opcoes = (selecionado) => JUUINKA_BONUS.map((b) =>
        ({ id: b.id, nome: b.nome, selecionado: b.id === selecionado }));
      const opcoesNi = (selecionado) => [
        { id: "acelerado", nome: "Acelerado", selecionado: selecionado === "acelerado" },
        { id: "chakra", nome: "Chakra +20 (1x/cena)", selecionado: selecionado === "chakra" },
        ...opcoes(selecionado)];
      // R38 — selo Ceu/Terra (executor R37; beneficio so no
      // Ni, numeros de planoJuuinkaH1): estado em texto +
      // seletor bloqueado sem Ni/travado com motivo visivel.
      const seloAtual = typeof actor.juuinkaSelo === "function"
        ? actor.juuinkaSelo() : null;
      const temNiSelo = tem("juuinkaNi");
      const rotulosSelo = {
        ceu: locHud("SHINOBI.Loc.JuuinkaSeloCeu", "Selo do Céu"),
        terra: locHud("SHINOBI.Loc.JuuinkaSeloTerra", "Selo da Terra") };
      const beneficioSelo = (selo) => {
        const extra = planoJuuinkaH1({ selo }).seloExtra;
        if (!extra) return "";
        return locHud(selo === "ceu"
          ? "SHINOBI.Loc.JuuinkaSeloBeneficioCeu"
          : "SHINOBI.Loc.JuuinkaSeloBeneficioTerra",
          selo === "ceu"
            ? "Com o Ni liberado: asas — Voo {voo} até {altura} m, +{desloc} m de deslocamento e de salto; não é considerado alado."
            : "Com o Ni liberado: cauda — +{agi} de precisão em Agilidade e perícias dependentes, +{desloc} m de deslocamento.")
          .replace("{voo}", String(extra.vooNivel ?? ""))
          .replace("{altura}", String(extra.alturaVooMetros ?? ""))
          .replace("{agi}", String(extra.precisaoAgilidade ?? ""))
          .replace("{desloc}",
            String(extra.deslocamentoExtraMetros ?? ""));
      };
      const mestreSelo = game.user?.isGM === true;
      push("juuinka", { estagio: modos.juuinka?.estagio ?? 0,
        temNi: temNiSelo, juuinkaBonusGuardado: !!guardado,
        juuinkaSeloDefinido: !!seloAtual,
        juuinkaSeloAtualTexto: rotulosSelo[seloAtual] ?? "",
        juuinkaSeloSemNi: !temNiSelo,
        juuinkaSeloOpcoes: ["ceu", "terra"].map((id) => ({ id,
          rotulo: rotulosSelo[id], ativa: id === seloAtual,
          beneficioTexto: beneficioSelo(id),
          travada: !temNiSelo
            || (!!seloAtual && id !== seloAtual && !mestreSelo),
          motivoChave: !temNiSelo
            ? "SHINOBI.Loc.JuuinkaSeloSemNiMotivo"
            : "SHINOBI.Loc.JuuinkaSeloTravadoMotivo" })),
        juuinkaBonus1: opcoes(guardado?.escolhidos?.[0] ?? "forca"),
        juuinkaBonus2: opcoes(guardado?.escolhidos?.[1] ?? "danoBase"),
        juuinkaNi1: opcoesNi(guardado?.trocasNi?.[0] ?? "acelerado"),
        juuinkaNi2: opcoesNi(guardado?.trocasNi?.[1] ?? "chakra") });
    }
    if (tem(["shikigamiNoMaiNivel1", "shikigamiNoMaiNivel2"], "Shikigami no Mai")) {
      push("shikigamiNoMai", { pkAtual: actor.system?.recursosEspeciais?.pk?.value ?? 0, pkMax: actor.system?.recursosEspeciais?.pk?.max ?? 0 });
    }
    if (typeof actor.resumoJinchuuriki === "function" && actor.resumoJinchuuriki()?.tem) push("jinchuuriki");
    // v2.21.0 — Modos de aptidão: só para quem tem a aptidão.
    const temApt = (id) => typeof actor.temAptidao === "function" ? actor.temAptidao(id) : false;
    if (temApt("combateDefensivo")) push("combateDefensivo");
    if (temApt("shunjutsu")) push("shunjutsu"); // v2.97.0 modo Shinobi
    if (tem("relampagoNegro", "Relâmpago Negro") || temApt("relampagoNegro")) push("relampagoNegro");
    // Decisao 14: Souma fundido (ativo) / separado, estado
    // relido da ficha; padrao fundido mesmo sem entrada em modos.
    if (tem("soumaNoKouNv1")) {
      const estadoSouma = typeof actor.soumaEstado === "function"
        ? actor.soumaEstado() : "fundido";
      push("soumaFundidos", { ativo: estadoSouma === "fundido",
        soumaEstado: estadoSouma,
        soumaEstadoTexto: locHud(estadoSouma === "fundido"
          ? "SHINOBI.Loc.SoumaEstadoFundido"
          : "SHINOBI.Loc.SoumaEstadoSeparado",
          estadoSouma === "fundido" ? "Fundidos" : "Separados") });
    }
    const manobrasMestre = new Set(valoresEscolhaAptidao(actor.items, "mestreDeManobras"));
    for (const m of MODOS_MANOBRA_DETALHES)
      if (temApt(m.id) && !(manobrasMestre.has(m.id) && !tem(m.id)
        && !actor.armaEquipada?.())) push(m.id); // concedida só armado (H2 p.23-24)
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
    if (tem("suika") && actor.nivelPoderComum("suiton") >= 7) push("monstroDeAgua");
    if (tem(["armaduraDeRaiosNivel1","armaduraDeRaiosNivel2","armaduraDeRaiosNivel3"]))
      push("armaduraDeRaios", { nivel: tem("armaduraDeRaiosNivel3") ? 3 : tem("armaduraDeRaiosNivel2") ? 2 : 1 });
    if (tem("yamataNoJutsu") || actor.itemPoderCla("Yamata no Jutsu")) {
      push("yamataNoJutsu", { nivel: actor.nivelYamata() || 1 });
    }
    // Modo Chou (LB p. 154): clã Akimichi ou item "Controle de Caloria".
    if (actor.temControleDeCaloria()) push("modoChou");
    // v3.77.356 — modo ATIVO nunca some da UI: aptidão removida/
    // legado deixava o modo ligado sem botão p/ desativar
    // (Giratório ativo, Deactivate inalcançável). Ativo entra
    // mesmo sem posse; desativar continua no mesmo toggle.
    for (const id of Object.keys(modos)) if (modos[id]) push(id);
    // Idem flag crua: dedupe de combo legado em lerModos descartava
    // o perdedor, que ressuscitava sem UI p/ desativar.
    const brutos = actor.flags?.["shinobi-no-sho"]?.modos ?? {};
    for (const id of Object.keys(brutos)) if (brutos[id]) push(id, { ativo: true });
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

  /** Frente 3 R28 — Estado exibível da rodada surpresa (LB
   * pp.252/254): motivo quando indisponível, espelhando os gates
   * do executor ShinobiActor.aplicarRodadaSurpresaLB (só início,
   * flag já aplicada) sem cunhar regra — quem decide é ele.
   * Sem alvo/iniciativa lidos; combatentes só contados. */
  _rodadaSurpresaHud() {
    const loc = (chave) => globalThis.game?.i18n?.localize?.(chave) ?? chave;
    try {
      const combate = globalThis.game?.combat ?? null;
      if (!combate) return { motivo: loc("SHINOBI.Loc.RodadaSurpresaSemCombate") };
      const jaAplicada = combate.getFlag?.(
        "shinobi-no-sho", "rodadaSurpresa")?.combatId === combate.id
        || combate.flags?.["shinobi-no-sho"]?.rodadaSurpresa
          ?.combatId === combate.id;
      if (jaAplicada) return { motivo: loc("SHINOBI.Loc.RodadaSurpresaJaAplicada") };
      if (!(combate.round <= 1))
        return { motivo: loc("SHINOBI.Loc.RodadaSurpresaJaComecou") };
      const total = [...(combate.turns ?? combate.combatants ?? [])]
        .filter((c) => c?.actor && typeof c.actor === "object").length;
      if (total < 2)
        return { motivo: loc("SHINOBI.Loc.RodadaSurpresaPoucosCombatentes") };
      return { motivo: null };
    } catch {
      return { motivo: loc("SHINOBI.Loc.RodadaSurpresaSemCombate") };
    }
  }

  /** Veto da Investida para um handler: avisa e retorna true quando a ação é incompatível com o modo armado. */
  #vetado(acao, flags = {}) {
    if (!this.modoInvestida) return false;
    const motivo = vetoInvestidaLocalizado(acao, flags);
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
    // Onda 152: #onAtacarCC/CD lê this.actor; trocar de token
    // durante o equipar fazia o ator NOVO atacar. Equipar do
    // ator do clique vale; o ataque não rola com outro ator.
    if (this.actor !== actor) return;
    if (target.dataset.modo === "cd") await CombatHud.#onAtacarCD.call(this, event, target);
    else await CombatHud.#onAtacarCC.call(this, event, target, { forcarDesarmado: false });
    this.render({ parts: ["ataques", "equipamentos"] });
  }

  /** v2.71.0 — Aba Equipamentos: equipar/desequipar arma (toggle). */
  static async #onEquiparArmaHud(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const item = actor.items.get(target.dataset.armaId ?? "");
    if (!item) return;
    // R8: desequipar pela fonte única (encerra Energizar ao guardar).
    if (item.system?.equipada) await actor.desequiparArma?.(item);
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

  static async #onOcultarArma(event, target) {
    const actor = this.actor;
    const item = actor?.items.get(target.dataset.armaId ?? "");
    if (actor && item) await actor.rollOcultarArma?.(armaTabelaDoItem(item)?.id ?? item.system?.armaId ?? "");
  }

  static async #onAtacarCC(event, target, opts = {}) {
    const forcarDesarmado = opts?.forcarDesarmado !== false;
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
    const arma = forcarDesarmado ? null
      : typeof actor.armaCorpoACorpoEquipada === "function" ? actor.armaCorpoACorpoEquipada() : null;
    // v2.20.0 — Desarmado: a forma em uso (básica com Punho de Ferro,
    // Juuken, Potência da Besta ou Nekozume) define o dano, o rótulo
    // e o tipo de dano — ver ataqueDesarmado(). Com arma, como antes.
    const forma = !arma && typeof actor.ataqueDesarmado === "function" ? actor.ataqueDesarmado() : null;
    // v2.88.0 — Ambidestria: soma o dano das duas leves equipadas.
    const parAmbidestria = forcarDesarmado ? []
      : typeof actor.armasAmbidestria === "function" ? actor.armasAmbidestria() : [];
    const danoArma = parAmbidestria.length
      ? (actor.danoArmaPar?.() ?? parAmbidestria.reduce((s, a) => s + (a.system?.danoArma ?? 0), 0))
      : arma ? (arma.system?.danoArma ?? 0) : (forma?.danoArma ?? 0);
    const label = parAmbidestria.length ? `Golpear (${parAmbidestria.map((a) => a.name).join(" + ")})`
      : arma ? `Golpear (${arma.name})` : `Golpear (${forma?.nome ?? "desarmado"})`;
    // v2.18.0 — Camuflagem em névoa (LB p. 273): na total sem
    // localizar, não pode atacar; na parcial/total localizada, o
    // dado de erro entra no rollAtaque.
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(localizarMotivoExecutor(cam.motivo)); return; }
    const investida = this.modoInvestida;
    // v3.77.318 — converter letal/não-letal (LB p. 259–260).
    const converterLetalidade = this.danoNaoLetal === true;
    const formaDesarmadaId = forma?.id ?? null;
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
      await actor.rollInvestida({ ...this._cenaDeclaradaHud(), manobra: "ataque", danoArma, danoBase: forma ? forma.danoBase : null, flanqueando, camuflagem: cam.camuflagem, label, desarmado: !arma, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "", tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, converterLetalidade, formaDesarmadaId, acaoCompleta: acaoCompletaInv, distancia: cam.distanciaM });
      this._marcarEstadoHud(actor, { modoInvestida: null, penalidadeInvestida: true });
      this.render({ parts: ["ataques", "manobras", "poderes"] });
      return;
    }
    // v2.26.0 — Machado Grande (LB p. 133): a caixa "ação completa" dá
    // +1 dano de arma. A distância do alvo mirado vai para o rollAtaque
    // (Lança arremessada usa CC — LB p. 132 — com a penalidade de alcance).
    const acaoCompleta = !!this.element?.querySelector("[data-machado-acao-completa]")?.checked;
    const tipoDanoEscolhido = this.element?.querySelector("[data-tipo-dano]")?.value || null;
    // v2.29.0 — Com alvo marcado com T, o ataque passa pelo fluxo
    // ataque-vs-defesa (o prompt de defesa vai para o chat antes de
    // rolar, LB p. 256); sem alvo, o fluxo atual continua igual.
    const alvoCC = this._alvoMarcado();
    // v3.77.358 lote B — categoria da arma do alvo p/ o Soco
    // Agarrado (LB p. 72: sem Bloqueio só desarmado/arma leve).
    const armaAlvo = alvoCC?.armaCorpoACorpoEquipada?.() ?? null;
    const categoriaAlvo = armaAlvo ? (armaAlvo.system?.categoria ?? "") : "desarmado";
    // Auditoria v358 lote B: finta inclusa (Chute Inverso/Zui
    // Quan) vive em documents (documents) — vale no
    // HUD, no direto e em macro, sem duplicar aqui.
    // Ataque/Chute Giratório (LB p. 68, 70): um teste contra
    // todos no alcance, defesa por alvo. Marque com T quem está
    // no alcance (o sistema não mede o token); 1 alvo = fluxo
    // normal. Chute Duplo fica no alvo único (golpes divididos).
    const giratorio = typeof actor.modoAtivo === "function"
      && (actor.modoAtivo("ataqueGiratorio")
        || (actor.modoAtivo("chuteGiratorio") && !arma && !actor.modoAtivo("chuteDuplo")));
    if (giratorio) {
      // Alcance real medido dos tokens (LB p. 68: todas as
      // criaturas no alcance CC); T só sem token na cena.
      const alcanceGir = arma && typeof actor.alcanceCC === "function"
        ? actor.alcanceCC()
        : (actor.system?.derivados?.alcanceCC ?? 1);
      const medidos = this._defensoresGiratorio(alcanceGir);
      const defensores = medidos ?? [...new Set([...(globalThis.game?.user?.targets ?? [])]
        .map((t) => t?.actor).filter((a) => a && a.uuid !== actor.uuid))];
      if (medidos && !defensores.length) {
        ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifGiratorioSemCriatura", { alcance: alcanceGir }));
        return;
      }
      if (defensores.length >= 1) {
        await actor.iniciarFluxoAreaMultiAlvo("cc", { ...this._cenaDeclaradaHud(), difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", categoriaAlvo, tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, converterLetalidade, formaDesarmadaId, nota: `${nota} Giratório: um teste contra todas as criaturas no alcance (${alcanceGir} m${medidos ? ", medido dos tokens" : ", marcados com T"}), defesa por alvo (LB p. 68).`.trim(), camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "", distancia: cam.distanciaM, acaoCompleta, tipoDanoEscolhido, area: false, defensores, flanqueando });
        return;
      }
    }
    if (alvoCC) {
      await actor.iniciarFluxoAtaqueDefesa("cc", { ...this._cenaDeclaradaHud(), parceiroPadrao: this._parceiroDeclaradoHud(), difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", categoriaAlvo, tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, converterLetalidade, formaDesarmadaId, nota, camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "", distancia: cam.distanciaM, acaoCompleta, tipoDanoEscolhido, defensor: alvoCC, flanqueando });
      return;
    }
    await actor.rollAtaque("cc", { ...this._cenaDeclaradaHud(), parceiroPadrao: this._parceiroDeclaradoHud(), difAlvo, danoBase: forma ? forma.danoBase : actor.danoBaseCorporal(danoArma), label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", categoriaAlvo, tipoDano: forma?.tipoDano ?? "", letal: forma ? forma.letal : true, converterLetalidade, formaDesarmadaId, nota, camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "", distancia: cam.distanciaM, acaoCompleta, tipoDanoEscolhido });
  }

  /** R40/R42 — Ataque com asas/cauda do selo Céu/Terra (H1
   * p.57): executor decide existência/Força/dano e, desde a
   * R41, investida/camuflagem parcial/flanqueando/fluxo de
   * defesa. O HUD passa só o fato da cena: caixas declaradas
   * do tile (padrão Correnteza/Nara) somadas ao que já valia
   * (modo Investida armado, flanqueio detectado dos tokens,
   * camuflagem de névoa, cena declarada das Manobras — a cena
   * já declarada vence a caixa parcial, sem rebaixar total).
   * Dif como no Golpear: flanqueio tira 1 da Dif sem defensor;
   * com defensor/investida quem aplica é o executor, sem
   * dupla contagem. Camuflagem total bloqueia como antes. */
  static async #onAtacarArmaNaturalJuuinka() {
    const actor = this.actor;
    if (!actor
      || typeof actor.rollAtaqueArmaNaturalJuuinka !== "function")
      return;
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) {
      ui.notifications.warn(localizarMotivoExecutor(cam.motivo));
      return;
    }
    const declaradas = optsDeclaradasArmaNaturalJuuinkaHud({
      investida: !!this.element
        ?.querySelector("[data-arma-natural-investida]")?.checked,
      camuflagemParcial: !!this.element
        ?.querySelector("[data-arma-natural-camuflagem-parcial]")
        ?.checked,
      flanqueando: !!this.element
        ?.querySelector("[data-arma-natural-flanqueando]")?.checked
    });
    const cena = this._cenaDeclaradaHud() ?? {};
    const investida = declaradas.investida === true
      || !!this.modoInvestida;
    const flanqueando = declaradas.flanqueando === true
      || this._detectarFlanqueamento().flanqueado;
    const difBase = typeof actor._difAlvoMirado === "function"
      ? actor._difAlvoMirado("cc") : null;
    const difAlvo = difBase === null ? null
      : difBase - (flanqueando ? 1 : 0);
    const res = await actor.rollAtaqueArmaNaturalJuuinka({
      difAlvo, defensor: this._alvoMarcado(),
      ...(investida ? { investida: true } : {}),
      ...(flanqueando ? { flanqueando: true } : {}),
      ...(cam.camuflagem ? { camuflagem: cam.camuflagem } : {}),
      ...(cena.camuflagemLB
        ? { camuflagemLB: cena.camuflagemLB }
        : declaradas.camuflagemLB
          ? { camuflagemLB: declaradas.camuflagemLB } : {}),
      ...(cena.assustadoSemAfastar === true
        ? { assustadoSemAfastar: true } : {}),
      ...(cena.defensorAssustadoSemAfastar === true
        ? { defensorAssustadoSemAfastar: true } : {}) });
    if (res?.ok === false && res.motivo)
      ui.notifications.warn(escaparHtml(
        localizarMotivoExecutor(res.motivo)));
    // Investida aplicada consome o modo e abre a guarda, como
    // no Golpear; recusa do executor não marca nada.
    if (investida && res?.ok)
      this._marcarEstadoHud(actor,
        { modoInvestida: null, penalidadeInvestida: true });
    this.render({ parts: ["ataques", "manobras", "modos",
      "recursos"] });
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
    // Onda 69 — camuflagem antes da Mira: ataque bloqueado (total
    // sem localizar) não consome a Mira Apurada preparada.
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(localizarMotivoExecutor(cam.motivo)); return; }
    // v3.77.223 — estoque antes da Mira: veto não consome a Mira.
    const consumoHud = typeof actor._consumoProjeteisAtaque === "function"
      ? actor._consumoProjeteisAtaque("cd", arma?.name ?? "", arma ? (armaTabelaDoItem(arma)?.id ?? "") : "") : null;
    if (consumoHud && consumoHud.estoque < consumoHud.quantidade) {
      // P1 lote A: falta de flechas/virotes avisa (consumo segue
      // silencioso); motivo único do ator, sem duplicar texto.
      ui.notifications.warn(typeof actor._motivoSemProjeteis === "function"
        ? localizarMotivoExecutor(actor._motivoSemProjeteis(consumoHud))
        : game.i18n.localize("SHINOBI.Loc.NotifProjeteisInsuficientes"));
      return;
    }
    // Mira só consome após preparo sem veto (Yamata/tamanho/alcance).
    const preparoCD = typeof actor._prepararAtaque === "function"
      ? actor._prepararAtaque("cd", { danoBase: danoBaseCD, label,
          categoria: arma ? (arma.system?.categoria ?? "") : "desarmado",
          armaNome: arma ? arma.name : "",
          armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "",
          distancia: cam.distanciaM, defensor: this._alvoMarcado() }) : null;
    if (preparoCD?.vetado) { ui.notifications.warn(localizarMotivoExecutor(preparoCD.motivo)); return; }
    const bonusMira = typeof actor._consumirMiraApurada === "function" ? await actor._consumirMiraApurada() : 0;
    // v2.26.0 — passa o nome da arma (Usar Arma −3, crítico da arma,
    // pré-requisitos) e a distância do alvo mirado (penalidade de
    // alcance, LB p. 129) ao rollAtaque.
    // v2.29.0 — Com alvo marcado com T, o ataque passa pelo fluxo
    // ataque-vs-defesa (LB p. 256); sem alvo, o fluxo atual continua.
    const converterLetalidade = this.danoNaoLetal === true;
    const alvoCD = this._alvoMarcado();
    if (alvoCD) {
      await actor.iniciarFluxoAtaqueDefesa("cd", { ...this._cenaDeclaradaHud(), parceiroPadrao: this._parceiroDeclaradoHud(), difAlvo, danoBase: danoBaseCD, label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "", distancia: cam.distanciaM, defensor: alvoCD, flanqueando: false, converterLetalidade, bonusPrecisao: bonusMira, nota: bonusMira ? "Mira Apurada: +1 de precisão em CD (LB p. 58–60)." : "" });
      return;
    }
    await actor.rollAtaque("cd", { ...this._cenaDeclaradaHud(), parceiroPadrao: this._parceiroDeclaradoHud(), difAlvo, danoBase: danoBaseCD, label, categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", camuflagem: cam.camuflagem, armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "", distancia: cam.distanciaM, converterLetalidade, bonusPrecisao: bonusMira, nota: bonusMira ? "Mira Apurada: +1 de precisão em CD (LB p. 58–60)." : "" });
  }

  /** Bloqueio: teste resistido de CC (LB p. 255). Compare com o ataque. */
  static async #onDefenderBloqueio() {
    if (this.actor) await this.actor.rollBloqueioDireto();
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

  /** Jinchuuriki: estado nos Modos de Poder, técnicas na parte dele.
   * Onda 69 — o botão vive na carta Modos, onde a parte
   * "jinchuuriki" NÃO monta (só Padrão/Movimento › Poder e
   * Parcial/Completa): navegar p/ Padrão › Poder, montar a parte,
   * expandir a seção e focar o título — antes o clique era morto
   * (querySelector numa seção ausente/oculta). */
  static async #onAbrirJinchuuriki() {
    this._abaHud = "padrao";
    this._atributoHud = null;
    this._divisaoHud = { ...(this._divisaoHud ?? {}), padrao: "poder" };
    const base = this._apresentacaoAtual();
    if (base.cartasMinimizadas.includes("padrao")) {
      await CombatHud.salvarApresentacaoHud(this.actor, { ...base,
        cartasMinimizadas: base.cartasMinimizadas.filter((c) => c !== "padrao") });
    }
    const partes = CombatHud.partesDaAbaHud("padrao", {
      divisao: "poder", ehMestre: !!globalThis.game?.user?.isGM });
    const faltam = partes.filter((id) => !this._partesMontadasHud?.has(id));
    if (faltam.length) await this.render({ parts: faltam });
    else this._aplicarVistaHud();
    const secao = this.element?.querySelector(".hud-jinchuuriki");
    if (!secao || secao.hidden) return;
    const alternar = secao.querySelector(".hud-secao-alternar");
    if (alternar?.getAttribute("aria-expanded") === "false") alternar.click();
    const movimentoReduzido = document.documentElement.dataset.snsMovimento === "reduzido"
      || (document.documentElement.dataset.snsMovimento !== "completo"
        && globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    secao.scrollIntoView?.({ block: "start", behavior: movimentoReduzido ? "auto" : "smooth" });
    (alternar ?? secao.querySelector("button"))?.focus?.({ preventScroll: true });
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
    // R47 — Perito visual do Olho so declarado e so em
    // Percepcao; executor cobra/relê e recusa nomeando.
    const olhoVisual = id === "per"
      && this._olhoVisualDeclarado?.atorId === actor.id;
    if (typeof actor.rollAtributo === "function") {
      const res = await actor.rollAtributo(id, { assustadoSemAfastar: this._cenaDeclaradaHud()?.assustadoSemAfastar === true, ...(olhoVisual ? { olhoVisual: true } : {}) });
      if (olhoVisual) {
        this._olhoVisualDeclarado = null;
        if (res && !res.ok && res.motivo)
          ui.notifications.warn(localizarMotivoExecutor(res.motivo));
        this.render({ parts: ["rolagens"] });
      }
    } else await actor.rollTeste(actor.precisaoAtributo(id), nome);
  }

  // R47 — toggle da declaracao do teste visual do Olho
  // (estado no HUD, por ator; bloqueado focavel com
  // motivo visivel nao chega aqui — guarda de motivo).
  static async #onAlternarOlhoVisualHud() {
    const actor = this.actor; if (!actor) return;
    this._olhoVisualDeclarado =
      this._olhoVisualDeclarado?.atorId === actor.id
        ? null : { atorId: actor.id };
    this.render({ parts: ["rolagens"] });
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
      ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifPericiaTreinada", { nome: per.nome }));
      return;
    }
    // Shift+clique: uso especial com Dif da tabela (LB p.37–53).
    if (event?.shiftKey && per) {
      const usoEspecial = await abrirDialogoUsoPericia(actor, per);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "rollPericia");
      if (usoEspecial !== null) return;
    }
    // R47 — idem atributo: so pericia de Percepcao
    // declarada; limpa a declaracao apos rolar/recusar.
    const olhoVisual = per?.atributo === "per"
      && this._olhoVisualDeclarado?.atorId === actor.id;
    const res = await actor.rollPericia(id, { label: per?.nome ?? id, assustadoSemAfastar: this._cenaDeclaradaHud()?.assustadoSemAfastar === true, ...(olhoVisual ? { olhoVisual: true } : {}) });
    if (olhoVisual) {
      this._olhoVisualDeclarado = null;
      if (res && !res.ok && res.motivo)
        ui.notifications.warn(localizarMotivoExecutor(res.motivo));
      this.render({ parts: ["rolagens"] });
    }
  }

  static async #onRollHabilidadeHud(event, target) {
    const actor = this.actor; if (!actor) return;
    const id = target.dataset.habilidade;
    const NOMES_HAB = { cc: "Combate Corporal", cd: "Combate à Distância", esq: "Esquiva", lm: "Ler Movimento" };
    const nome = Object.hasOwn(NOMES_HAB, id ?? "") ? NOMES_HAB[id] : id; // onda 133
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
    const pagarComVitalidade = this._pagarComVitalidadeHud();
    const pagarComPs = !!this.element?.querySelector("[data-pagar-ps]")?.checked;
    // v2.36.0 — Meteoros mirado (LB p. 108): a caixa fica na linha do
    // próprio item; sem marcar, é área comum como antes.
    const meteorosMirado = !!target.closest(".item")?.querySelector("[data-meteoros-mirado]")?.checked;
    // GAS p.48–56: opção do efeito na linha do item (Energizar
    // ambas armas / Inflamável contínuo / Onda movimento /
    // Flutuar descer suave) — executor valida/cobra.
    const ninpouOpcao = !!target.closest(".item")?.querySelector("[data-ninpou-opcao]")?.checked;
    // R8 — Correnteza (LB p.101): colisão é fato da cena, declarado
    // na linha do item; sem marcar, só empurrão (fluxo decide).
    const colisaoDeclarada = efeitoId === "correnteza"
      && !!target.closest(".item")?.querySelector("[data-correnteza-colisao]")?.checked;
    // R25 — Desorientar como Aflição (LB p.237), só marcado.
    const comoAflicao = efeitoId === "desorientar"
      && !!target.closest(".item")?.querySelector("[data-desorientar-aflicao]")?.checked;
    // v2.23.0 — In'yu Shoumetsu (LB p. 121): o dano do último ataque
    // NÃO tem campo visível no HUD (a aba Combate da ficha foi
    // removida e o campo sumiu com ela); o valor é perguntado na hora
    // do uso, com o valor guardado (recursos.ultimoDanoRecebido) como
    // padrão quando existir. Cancelar aborta o uso.
    // Onda 110 — nível da caixa é do clique/ator atual: ler antes
    // do diálogo (troca de ator durante o diálogo mudava o nível).
    const nivelUsadoHud = this._nivelUsadoPoderHud();
    let danoRecebido = 0;
    if (efeitoId === "inyuShoumetsu") {
      danoRecebido = await this.#perguntarDanoInyu();
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarJutsu");
      if (danoRecebido === null) return;
    }
    // R19 F3 — Bakudan Criação (LB p.116): nº de tarjas é escolha
    // real da mesa (1 de chakra por tarja); sem perguntar, o custo
    // fechava em 1 tarja sem o jogador escolher. Cancelar aborta.
    let tarjas;
    if (efeitoId === "bakudan" && target.dataset.subId === "criacao") {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: item.name },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${locHud("SHINOBI.Loc.BakudanTarjas", "Tarjas criadas (1 de chakra por tarja)")} <input type="number" inputmode="numeric" name="tarjas" value="1" min="1" max="99" step="1" autofocus /></label></p></div>`,
        modal: true, rejectClose: false,
        ok: { label: locHud("SHINOBI.Usar", "Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarJutsu");
      if (!r) return;
      tarjas = Math.max(1, Math.min(99,
        CombatHud.inteiroRecursoHud(r.tarjas) || 1));
    }
    await item.usar({ efeitoId: target.dataset.efeitoId || "", subId: target.dataset.subId || undefined, tarjas, elementoOponente, combateProximo, ccInimigo, aceitarMenos3, pagarComVitalidade, pagarComPs, danoRecebido, meteorosMirado, ninpouOpcao, colisaoDeclarada, comoAflicao, nivelUsadoHud, abrirOpcoesUso: !!event?.shiftKey, semDialogoUso: !!event?.semDialogoUso });
    // R32 — diálogos internos de item.usar: foco volta ao botão.
    this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarJutsu");
  }

  /** v2.43.0 — Uso declarado de Aptidão de Combate base (documents.usarAptidaoCombate).
   * R34 — uso direto vai ao executor mesmo com snsId (identidade
   * p/ carta/custo): usarDescritor recusa o concedido da
   * Tsubaki e nao executa o ataque extra do Trespassar. */
  static async #onUsarAptidaoCombate(event, target) {
    if (target.dataset.usoDireto === "1")
      await this.actor?.usarAptidaoCombate(target.dataset.aptidao);
    else if (target.dataset.snsId) await this.actor?.usarDescritor(target.dataset.snsId);
    else await this.actor?.usarAptidaoCombate(target.dataset.aptidao);
    this.render({ parts: ["aptidoes"] });
  }
  /** R43 — Regeneracao de Vigor: delega ao executor
   * (usarTecnicaAptidao le o aliado mirado com T e recusa
   * sem aliado/pre-requisito); a superficie so passa o modo
   * (mordida inicial ou manutencao) e localiza o motivo. */
  static async #onUsarRegeneracaoVigor(event, target) {
    const res = await this.actor?.usarTecnicaAptidao(
      "regeneracaoDeVigor",
      optsRegeneracaoVigorHud(target?.dataset?.modo));
    if (!res?.ok) ui.notifications.warn(
      localizarMotivoExecutor(res?.motivo)
      || game.i18n.localize("SHINOBI.Loc.NotifTecnicaFalha"));
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onAlternarMetaControle(event, target) {
    await this.actor?.alternarMetaControle(target.dataset.metaId, target.dataset.opcao || null);
    this.render({ parts: ["aptidoes"] });
  }
  // v3.20.0 — Liga/desliga sentido (ou usa o olfato) pela fonte
  // única do ator; custo/alcance/desligamento são do ator.
  static async #onAlternarSentido(event, target) {
    await this.actor?.alternarSentido(target.dataset.snsId,
      { ambienteForte: !!event?.shiftKey });
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onAlternarAlcanceSentido(event, target) {
    await this.actor?.alternarAlcanceSentido(target.dataset.snsId);
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onRecolherKumoSoukei() {
    await this.actor?.recolherKumoSoukei();
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onMarcarSementeTransmissora() {
    const res = await this.actor?.marcarSementeTransmissora(this._alvoMarcado());
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifSementeFalha"));
    this.render({ parts: ["aptidoes"] });
  }
  static async #onAlternarSupressao() {
    await this.actor?.alternarSupressao();
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onMirarApurada() { await this.actor?.mirarApurada(); this.render({ parts: ["modos", "aptidoes"] }); }
  static async #onRoubar() { await this.actor?.rollRoubar(); this.render({ parts: ["aptidoes", "equipamentos", "ataques"] }); }
  static async #onUsarOukashou(event, target) {
    await this.actor?.usarOukashou(target?.dataset?.tecnica ?? "oukashou");
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onUsarVenenoHud(event, target) {
    await this.actor?.usarVeneno(target?.dataset?.venenoId ?? "");
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onRecargaSenjutsu(event, target) {
    await this.actor?.usarRecargaSenjutsu(target?.dataset?.forma ?? "", {});
    this.render({ parts: ["poderes", "recursos"] });
  }
  static async #onTecnicaAcelerada(event, target) {
    await this.actor?.armarTecnicaAcelerada(
      { danoZero: target?.dataset?.danoZero === "1" });
    this.render({ parts: ["poderes"] });
  }
  static async #onReconhecerVenenoHud(event, target) {
    await this.actor?.reconhecerVeneno(target?.dataset?.venenoId ?? "",
      { parcial: event?.shiftKey === true });
    this.render({ parts: ["aptidoes"] });
  }
  static async #onAntidotoVenenoHud(event, target) {
    await this.actor?.usarAntidotoVeneno(target?.dataset?.venenoId ?? "");
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onUsarPlanoGuiaHud(event, target) {
    await this.actor?.usarPlanoGuia(target?.dataset?.planoId ?? "", {});
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onLimparEstadoNinpouNovo(event, target) {
    await this.actor?.limparEstadoNinpouNovo(
      { movimento: event?.shiftKey === true });
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onShurikenKageHud(event, target) {
    const actor = this.actor;
    const item = (actor?.items ?? []).find((i) => i.type === "equipamento"
      && ["shuriken", "kunai", "senbon"].includes(
        i.system?.armaId ?? (i.system?.snsId ?? "").replace("sns.arma.", "")));
    if (!item) {
      ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifShurikenKageSemProjetil"));
      return;
    }
    await actor?.rollLancarProjetil(item,
      { shurikenKageChakra: Number(target?.dataset?.chakra) || 1 });
    this.render({ parts: ["aptidoes", "recursos", "equipamentos"] });
  }
  static async #onUsarKongounyoiHud(event, target) {
    await this.actor?.usarKongounyoi(target?.dataset?.acaoId ?? "alongar");
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onArmadilhaMecanico() {
    await this.actor?.usarArmadilhaMecanico();
    this.render({ parts: ["aptidoes", "recursos"] });
  }
  static async #onLutarCegasNv2() {
    await this.actor?.usarLutarAsCegasNv2();
    this.render({ parts: ["aptidoes"] });
  }
  static async #onRashoumon() { await this.actor?.rollRashoumon(); this.render({ parts: ["aptidoes", "recursos"] }); }
  static async #onRashoumonDefesa() { await this.actor?.rollRashoumonDefesa(); this.render({ parts: ["recursos"] }); }
  static async #onTecnicaTesouro(event, target) { await this.actor?.rollTecnicaTesouro(target?.dataset?.tecnicaId); this.render({ parts: ["equipamentos", "recursos"] }); }

  /** v3.77.334/R42 — Técnica de Arma Especial H1
   * (equipamentos.hbs). Transferir Chakra (Samehada, H1
   * p.91) é escolha real: diálogo de quantidade/destino
   * (chakra ou Vitalidade — destino é escolha do jogador,
   * nenhum alvo exibido no HUD), nota/limite e estado
   * armazenado em texto visível lidos do plano/flag; o
   * executor recalcula teto/limite dia/rodada e debita. */
  static async #onUsarTecnicaArmaEspecial(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const armaId = target?.dataset?.armaId ?? "";
    const tecnicaId = target?.dataset?.tecnicaId ?? "";
    let opts = {};
    if (tecnicaId === "transferirChakra") {
      const item = [...(actor.items ?? [])].find((i) =>
        i.type === "equipamento" && i.system?.equipada === true
        && (i.system?.equipamentoId === armaId
          || i.system?.snsId === `sns.equipamento.${armaId}`));
      const plano = planoArmaEspecialH1(armaId, {
        espirito: actor.atributo?.("esp") ?? 0,
        chakraTotal: actor.system?.recursos?.chakra?.max ?? 0 });
      const tecnica = (plano?.tecnicas ?? [])
        .find((t) => t.id === tecnicaId);
      const estado = estadoTransferirChakraHud(tecnica,
        item?.getFlag?.("shinobi-no-sho", "armaEspecial") ?? {},
        locHud);
      const resultado = await foundry.applications.api.DialogV2.input({
        window: { title: locHud(
          "SHINOBI.Loc.TransferirChakraTitulo",
          "Transferir Chakra — quantidade e destino") },
        content: `<div class="shinobi-no-sho shinobi-dialogo">
          ${estado ? `<p class="transferir-chakra-estado" role="note">${escaparHtml(estado.nota)} · ${escaparHtml(estado.estadoTexto)}${estado.bloqueada ? ` · ${escaparHtml(estado.motivo)}` : ""}</p>` : ""}
          <p><label class="transferir-chakra-opcao">${locHud("SHINOBI.Loc.TransferirChakraDestino", "Destino da transferência")} <select name="destino" autofocus>
            <option value="chakra" selected>${locHud("SHINOBI.Loc.TransferirChakraDestinoChakra", "Restaurar chakra (1 armazenado = 1 de chakra)")}</option>
            <option value="vitalidade">${locHud("SHINOBI.Loc.TransferirChakraDestinoVitalidade", "Curar Vitalidade (2 armazenados = 1 de Vitalidade)")}</option>
          </select></label></p>
          <p><label class="transferir-chakra-opcao">${locHud("SHINOBI.Loc.TransferirChakraQuantidade", "Quantidade no destino escolhido")} <input type="number" inputmode="numeric" name="quantidade" min="1" step="1"></label></p>
          <p>${locHud("SHINOBI.Loc.TransferirChakraQuantidadeNota", "Quantidade vazia usa o máximo permitido nesta ação; acima do armazenado ou do teto da ação, transfere só o que cabe. O limite por dia e por rodada é conferido ao usar.")}</p>
        </div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(
        target?.dataset?.action ?? "usarTecnicaArmaEspecial");
      if (!resultado || this.actor !== actor) return;
      opts = optsTransferirChakraHud(resultado) ?? {};
    }
    const res = await actor.usarTecnicaArmaEspecial(
      armaId, tecnicaId, opts);
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifTecnicaFalha"));
    this.render({ parts: ["equipamentos", "recursos"] });
  }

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
    // Onda 110 — ator do clique: diálogo aberto + troca de token
    // gravava o dano no ator novo.
    const actor = this.actor;
    const guardado = CombatHud.inteiroRecursoHud(actor?.system?.recursos?.ultimoDanoRecebido);
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: "In'yu Shoumetsu" },
      content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.UltimoDanoRecebido")} <input type="number" inputmode="numeric" name="dano" value="${guardado}" min="0" max="999" step="1" autofocus /></label></p></div>`,
      modal: true,
      rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Usar") }
    }).catch(() => null);
    if (!resultado) return null;
    const dano = CombatHud.inteiroRecursoHud(resultado?.dano);
    await actor?.update({ "system.recursos.ultimoDanoRecebido": dano });
    return dano;
  }

  /** R20/R44 — Canhão concedido (Mokuton LB p.176:
   * Doton/Suiton; Bakuton H2 p.19: Doton/Raiton): delega ao
   * executor da origem declarada no botão pelo contrato
   * actor.usarPoderConcedidoMokuton/Bakuton(poderId,
   * {efeitoId, nivelUsado, pagarComVitalidade,
   * abrirOpcoesUso, semDialogoUso}) -> {ok, motivo?}
   * (posse/nível/saldo recalculados lá, débito único; origem
   * forjada cai no Mokuton e o executor recusa sem gastar).
   * Sem o executor, avisa honesto sem debitar — nenhum
   * caminho paralelo é cunhado aqui. */
  static async #onUsarConcedidoMokuton(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const bakuton = target.dataset.origemConcedido === "bakuton";
    const executor = bakuton
      ? actor.usarPoderConcedidoBakuton
      : actor.usarPoderConcedidoMokuton;
    if (typeof executor !== "function") {
      // R45 — aviso nomeia a origem do botao (Bakuton nao
      // avisa Mokuton nem exige o executor dele).
      ui.notifications.warn(bakuton
        ? locHud("SHINOBI.Loc.ConcedidoBakutonSemExecutor",
          "Poder concedido pelo Bakuton: uso ainda não disponível nesta versão — nada foi gasto.")
        : locHud("SHINOBI.Loc.ConcedidoSemExecutor",
          "Poder concedido pelo Mokuton: uso ainda não disponível nesta versão — nada foi gasto."));
      return;
    }
    const optsConc = { efeitoId: target.dataset.efeitoId ?? "canhao",
        // Nível exibido no tile (caixa clampada à origem):
        // preview = executor, sem surpresa de custo.
        nivelUsado: Number(target.dataset.nivelUsado) || undefined,
        pagarComVitalidade: this._pagarComVitalidadeHud(),
        abrirOpcoesUso: !!event?.shiftKey,
        semDialogoUso: !!event?.semDialogoUso };
    const res = bakuton
      ? await actor.usarPoderConcedidoBakuton(
          target.dataset.poderId ?? "", optsConc)
      : await actor.usarPoderConcedidoMokuton(
          target.dataset.poderId ?? "", optsConc);
    if (res && !res.ok)
      ui.notifications.warn(localizarMotivoExecutor(res.motivo)
        || game.i18n.localize("SHINOBI.Loc.NotifEfeitoFalha"));
    this.render({ parts: ["recursos", "poderes"] });
    // R45 — dialogos internos do executor: foco volta ao tile.
    this._devolverFocoDialogoHud(
      target?.dataset?.action ?? "usarConcedidoMokuton");
  }

  /** R19 — executores R18 pelo HUD Poder: dispatch fechado por
   * id; posse/gate/saldo são recalculados no executor. Curar
   * golem usa o ator do token marcado (T) como golem declarado
   * pela mesa (sem alvo marcado o executor recusa sem debitar;
   * nenhum alvo é exibido no HUD). */
  static async #onExecutorR19(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const id = target.dataset.executor ?? "";
    if (id === "curarGolemMokuton") {
      const alvo = [...(game.user?.targets ?? [])][0]?.actor ?? null;
      await actor.curarGolemMokuton(alvo);
    } else if (id === "usarSoproElementoNaturalKaton")
      await actor.usarSoproElementoNaturalKaton();
    else if (id === "manterAmaterasu")
      await actor.manterTecnicaMangekyou("amaterasu");
    else if (id === "manterSusanoo")
      await actor.manterTecnicaMangekyou("susanoo");
    else if (id === "usarTsukuyomiMensageiro")
      await actor.usarTsukuyomiMensageiro();
    else if (id === "absorcaoRestaurar")
      await actor.ajustarAbsorcaoSusanoo("restaurar");
    else if (id === "absorcaoEvoluir")
      await actor.ajustarAbsorcaoSusanoo("evoluir");
    else if (id === "absorcaoRegredir")
      await actor.ajustarAbsorcaoSusanoo("regredir");
    else if (id === "descansoSharingan") {
      // R19 F3: as 24h sem usar são declaradas pela mesa e o
      // descanso é único/irreversível — confirma antes de gravar
      // (cancelar não gasta nada; executor revalida a posse).
      const confirmou = await foundry.applications.api.DialogV2.confirm({
        window: { title: locHud("SHINOBI.Loc.DescansoSharingan",
          "Descanso do Sharingan (24h)") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p>${locHud("SHINOBI.Loc.DescansoSharinganConfirmar", "Declarar 24h sem usar o Sharingan? Os Pontos de Visão regeneram até 5, mantendo ofuscado −3 permanente. É uma única vez: zerar de novo é a 2ª vez (cego).")}</p></div>`,
        modal: true, rejectClose: false
      }).catch(() => false);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "executorR19");
      if (!confirmou || this.actor !== actor) return;
      await actor.descansoSharingan();
    }
    else return;
    this.render({ parts: ["recursos", "poderes"] });
  }

  /** R26 — Hiraishin (LB pp.244–247): delega ao executor R25
   * (usarHiraishin/rollHiraishinDorai revalidam posse/gate/
   * saldo e recusam sem debitar). Superfície/tamanho/distância
   * são fatos declarados pela mesa nos campos do tile; nenhum
   * alvo é lido ou exibido. Dörai sem custo do jutsu defendido
   * nem tamanho: executor recusa nomeando que não consta. */
  static async #onHiraishin(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const bloco = target.closest("[data-hiraishin]");
    const op = target.dataset.operacao ?? "";
    const valor = (sel) => bloco?.querySelector(sel)?.value ?? "";
    const numero = (sel) => {
      const v = valor(sel).trim();
      return v === "" ? null : Number(v);
    };
    if (op === "niNoDan") {
      // R27: forma saneada; custo não consta, executor não debita.
      const forma = valor("[data-hiraishin-ni-forma]");
      await actor.rollHiraishinNiNoDan(
        ["kunai", "marcado", "reaparecer"].includes(forma)
          ? forma : "kunai");
    } else if (op === "dorai") {
      await actor.rollHiraishinDorai({
        distanciaSeloM: numero("[data-hiraishin-distancia]"),
        custoJutsuDefendido: numero("[data-hiraishin-custo-jutsu]"),
        tamanho: valor("[data-hiraishin-dorai-tamanho]") });
    } else if (["criarSelo", "teletransporte", "anularSelo",
      "espalharKunais", "seloFuga"].includes(op)) {
      await actor.usarHiraishin(op, {
        superficie: valor("[data-hiraishin-superficie]") || undefined,
        tamanho: valor("[data-hiraishin-tamanho]") || undefined });
    } else return;
    this.render({ parts: ["recursos", "poderes"] });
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

  /** Descansar: noite de sono (≥ 8 h) recupera Vit 10+2×Vig e
   * Chakra 5+2×Esp. Com a opção do mestre descansoFracionado
   * ligada (LB p. 259, dúvida 4), pergunta as horas (1–8);
   * desligada, clique direto no completo, como antes. */
  static async #onDescansar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (actor.opcaoAtiva?.("descansoFracionado")) {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: game.i18n.localize("SHINOBI.Descansar") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.Loc.HorasDescanso")} <input type="number" inputmode="numeric" name="horas" value="8" min="1" max="8" step="1" autofocus /></label></p><p>${game.i18n.localize("SHINOBI.Loc.DescansoNota")}</p></div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "descansar");
      if (!r) return;
      await actor.descansar({ horas: CombatHud.inteiroRecursoHud(r.horas) });
    } else {
      await actor.descansar();
    }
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
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifEfeitoFalha"));
    this.render({ parts: ["recursos", "poderes"] });
  }

  /** v3.77.323 — Sub-acao H1/H2 lote 4 (poderes.hbs). */
  static async #onUsarSubAcaoLote4(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const opts = {};
    // Quantidade é escolha real (Revitalização/Naraka): diálogo.
    if (["revitalizacao", "curarCorpo"].includes(target.dataset.subId ?? "")) {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: target.title || game.i18n.localize("SHINOBI.Loc.QuantidadeChakraTitulo") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.Chakra")} <input type="number" inputmode="numeric" name="quantidade" value="1" min="1" max="99" step="1" autofocus /></label></p></div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarSubAcaoLote4");
      if (!r) return;
      opts.quantidadeChakra = CombatHud.inteiroRecursoHud(r.quantidade);
    }
    // Lote B H1: escolhas reais que fecham o custo no texto —
    // Atrair pelo tamanho (H1 p. 73) e Repelir Defensivo pelo
    // custo da técnica defendida (H1 p. 72).
    if (["atrairObjetos", "atrairCriaturas"].includes(target.dataset.subId ?? "")) {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: target.title || game.i18n.localize("SHINOBI.Loc.TamanhoAlvoTitulo") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.Tamanho")} <select name="tamanho" autofocus><option value="pequeno">${game.i18n.localize("SHINOBI.Loc.TamanhoPequeno")} (1)</option><option value="medio" selected>${game.i18n.localize("SHINOBI.Loc.TamanhoMedio")} (3)</option><option value="grande">${game.i18n.localize("SHINOBI.Loc.TamanhoGrande")} (5)</option><option value="enorme">${game.i18n.localize("SHINOBI.Loc.TamanhoEnorme")} (7)</option><option value="imenso">${game.i18n.localize("SHINOBI.Loc.TamanhoImenso")} (9)</option></select></label></p></div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarSubAcaoLote4");
      if (!r) return;
      opts.tamanhoAlvo = r.tamanho;
    }
    if ((target.dataset.subId ?? "") === "danoBoneco") {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: target.title || game.i18n.localize("SHINOBI.Loc.DanoBonecoTitulo") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.Loc.DanoBonecoLabel")} <input type="number" inputmode="numeric" name="quantidade" value="1" min="1" max="9999" step="1" autofocus /></label></p><p>${game.i18n.localize("SHINOBI.Loc.DanoBonecoNota")}</p></div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarSubAcaoLote4");
      if (!r) return;
      opts.quantidadeDano = CombatHud.inteiroRecursoHud(r.quantidade);
    }
    if ((target.dataset.subId ?? "") === "repelirDefensivo") {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: target.title || game.i18n.localize("SHINOBI.Loc.CustoTecnicaDefendidaTitulo") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${game.i18n.localize("SHINOBI.Chakra")} <input type="number" inputmode="numeric" name="quantidade" value="1" min="0" max="99" step="1" autofocus /></label></p></div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarSubAcaoLote4");
      if (!r) return;
      opts.custoTecnicaDefendida = CombatHud.inteiroRecursoHud(r.quantidade);
    }
    const res = await actor.usarSubAcaoLote4(
      target.dataset.origemId ?? "", target.dataset.efeitoId ?? "",
      target.dataset.subId ?? "", opts);
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifSubAcaoFalha"));
    this.render({ parts: ["recursos", "poderes"] });
  }

  /** v3.77.325 — Senjutsu restrito (GAS p. 19-21) no HUD
   * Kuchiyose: Gyaku pessoa (NC proprio; clone/pergaminho pelo
   * executor com opts) e Ryousei (criatura NC14 da cena). */
  static async #onUsarSenjutsuRestrito(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const efeitoId = target.dataset.efeitoId ?? "";
    const opts = efeitoId === "gyakuKuchiyose"
      ? { modo: target.dataset.modo || "pessoa",
          ncAlvo: actor.system?.nivel ?? 4,
          ncs: [actor.system?.nivel ?? 4] }
      : { criaturas: [{ nc: 14 }] };
    const res = await actor.usarSenjutsuRestrito(efeitoId, opts);
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifTecnicaFalha"));
    this.render({ parts: ["kuchiyose", "recursos", "modos"] });
  }

  /** v3.77.325 — Tecnica da especie (botao na ficha da invocacao). */
  static async #onUsarTecnicaEspecie(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const invocacao = game.actors?.get(target.dataset.invocacaoId ?? "") ?? null;
    const res = await actor.usarTecnicaEspecie(
      { invocacao, tecnicaId: target.dataset.tecnicaId ?? "" });
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifTecnicaFalha"));
    this.render({ parts: ["kuchiyose", "recursos"] });
  }

  /** v3.77.325 — Dispositivo Kugutsu nao-ataque (Usar). */
  static async #onUsarDispositivoKugutsu(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const marionete = game.actors?.get(target.dataset.marioneteId ?? "") ?? null;
    const res = await actor.usarDispositivoKugutsu(
      { marionete, dispositivoId: target.dataset.dispositivoId ?? "" });
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifDispositivoFalha"));
    this.render({ parts: ["kugutsu", "recursos"] });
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
    // R14: tile cobra o que mostra — nível da caixa + queima
    // Corpulência (LB p.151); executor pronto desde a R13.
    const res = await actor.usarEfeitoTamanho(target.dataset.efeitoId ?? "",
      { pagarComVitalidade: this._pagarComVitalidadeHud(),
        nivelUsadoHud: this._nivelUsadoPoderHud() });
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifEfeitoFalha"));
    this.render({ parts: ["recursos", "poderes", "modos", "ataques"] });
  }

  /** v2.45.0 — Poder/técnica de clã/hijutsu possuída (poderes.hbs):
   * mesmo fluxo da aba Poderes (usarEfeitoClaHijutsu, com gate de
   * posse/par do Mangekyou). */
  static async #onUsarEfeitoClaHijutsu(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // R17 — declaração Nara (LB p.169) na linha do efeito, padrão
    // Correnteza R8: fato da cena declarado, executor saneia.
    const linhaNara = target.closest(".item");
    const passivasCena = {
      ...(linhaNara?.querySelector("[data-nara-silenciosa]")?.checked
        ? { naraSilenciosa: true } : {}),
      ...(linhaNara?.querySelector("[data-nara-lenta]")?.checked
        ? { naraLenta: true } : {}),
      ...(linhaNara?.querySelector("[data-nara-intencao]")?.checked
        ? { naraIntencaoDesconhecida: true } : {}) };
    // R20 — Hipnose Paralisar/Roubar: valor da cena declarado
    // (padrão tarjas Bakudan R19); cancelar não gasta nada e o
    // executor revalida faixa/custo antes de debitar.
    const declaracaoHipnose = {};
    if ((target.dataset.efeitoId ?? "") === "hipnoseSharingan"
      && ["paralisar", "roubarTecnica"].includes(target.dataset.subId)) {
      const paralisar = target.dataset.subId === "paralisar";
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: locHud("SHINOBI.Loc.HipnoseTitulo",
          "Hipnose Sharingan") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p><label>${paralisar
          ? locHud("SHINOBI.Loc.HipnoseNivelParalisar",
              "Nível do efeito Paralisar (1–10; custo = 5 + nível de chakra)")
          : locHud("SHINOBI.Loc.HipnoseChakraRoubado",
              "Chakra do jutsu roubado (além dos 5 da hipnose)")} <input type="number" inputmode="numeric" name="valor" value="${paralisar ? 1 : 0}" min="${paralisar ? 1 : 0}" max="${paralisar ? 10 : 99}" step="1" autofocus /></label></p></div>`,
        modal: true, rejectClose: false,
        ok: { label: locHud("SHINOBI.Usar", "Usar") }
      }).catch(() => null);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarEfeitoClaHijutsu");
      if (!r || this.actor !== actor) return;
      const valor = Math.trunc(Number(r.valor));
      if (paralisar) declaracaoHipnose.nivelEfeitoParalisar = valor;
      else declaracaoHipnose.custoChakraJutsuRoubado = valor;
    }
    // R39 — distancia declarada do Lariat na linha do efeito;
    // vazio = nao declarada (executor nao cunha bonus).
    const distanciaAntesMetros = (target.dataset.efeitoId ?? "") === "lariat"
      ? distanciaDeclaradaLariat(linhaNara?.querySelector(
          "[data-lariat-distancia]")?.value) : undefined;
    // R47 — Cortina de Poeira: nivel do Tremor declarado
    // no campo do bloco Daikiga (executor clamp/cobra
    // pelo plano; vazio = padrao do executor).
    const nivelTremor = (target.dataset.efeitoId ?? "")
      === "cortinaDePoeira"
      ? Math.trunc(Number(this.element?.querySelector(
          "[data-daikiga-nivel-tremor]")?.value)) : NaN;
    const res = await actor.usarEfeitoClaHijutsu(target.dataset.efeitoId ?? "", { nivelUsadoHud: this._nivelUsadoPoderHud(), pagarComVitalidade: this._pagarComVitalidadeHud(), abrirOpcoesUso: !!event?.shiftKey, semDialogoUso: !!event?.semDialogoUso,
      ...(Number.isInteger(nivelTremor) && nivelTremor > 0
        ? { nivelTremor } : {}),
      ...(distanciaAntesMetros !== undefined
        ? { distanciaAntesMetros } : {}),
      ...(Object.keys(passivasCena).length ? { passivasCena } : {}),
      ...declaracaoHipnose,
      subId: target.dataset.subId || undefined,
      origemCanhao: target.dataset.origemCanhao || undefined });
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifEfeitoFalha"));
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
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifDividirCachorroFalha"));
    this.render({ parts: ["kuchiyose", "recursos"] });
  }

  /** v2.20.0 — Recolhe as asas do Anjo de Papel (encerra o efeito sustentado). */
  static async #onRecolherAsas() {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.recolherAsas();
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifAsasAnjoNaoCriadas"));
    this.render({ parts: ["poderes"] });
  }

  /** Combo de Elementos: executa (debita os dois custos, rola 1 teste). */
  static async #onValidarCombo() {
    const actor = this.actor;
    if (!actor) return;
    const secao = this.element?.querySelector(".hud-jutsus");
    const principal = secao?.querySelector("[data-combo-principal]")?.value || "";
    const secundario = secao?.querySelector("[data-combo-secundario]")?.value || "";
    const comAliado = !!secao?.querySelector("[data-combo-aliado]")?.checked;
    const nivel = (sel) => {
      const n = Number(secao?.querySelector(sel)?.value);
      return Number.isInteger(n) && n > 0 ? n : null;
    };
    if (!principal || !secundario) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifComboEscolhaDois"));
      return;
    }
    const res = await actor.executarComboElementos(principal, secundario, {
      nivelPrincipal: nivel("[data-combo-nivel-principal]"),
      nivelSecundario: nivel("[data-combo-nivel-secundario]"),
      comAliado });
    if (!res?.ok) ui.notifications.warn(localizarMotivoExecutor(res?.motivo) || game.i18n.localize("SHINOBI.Loc.NotifComboNaoExecutado"));
    else this.render({ parts: ["recursos", "poderes"] });
  }

  /** Bônus de 1 ponto de Chakra Senjutsu (GAS p. 18) — ação livre. */
  static async #onSenjutsuNivel(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.usarSenjutsuNivel(target.dataset.opcao);
    if (res?.ok) this.render({ parts: ["recursos", "poderes"] });
  }

  static async #onBonusSenjutsu(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.usarBonusSenjutsu(target.dataset.bonusId);
    if (res) this.render({ parts: ["recursos", "poderes"] });
  }
  static async #onBonusSenninka(event, target) {
    const r = await this.actor?.usarBonusSenninka?.(target.dataset.bonusId);
    if (r?.ok) this.render({ parts: ["poderes", "recursos"] });
  }
  // R41 — liberação Senninka: delega ao executor (ele relê
  // item/nível/plano e debita); motivo localizado na
  // notificação. O executor também avisa cru em PT nas
  // recusas — gancho F1 remover o warn cru (padrão R40).
  static async #onLiberarSenninka(event, target) {
    const r = await this.actor?.liberarSenninka({
      nivelLiberado: Number(target?.dataset?.nivelLiberado),
      segundoEstagio: target?.dataset?.segundo === "1",
      continuoId: target?.dataset?.continuoId || null });
    if (r?.ok) this.render({ parts: ["poderes", "recursos"] });
    else if (r?.motivo && r.motivo !== "chakra")
      ui.notifications.warn(localizarMotivoExecutor(r.motivo));
  }

  // R46 — Daikiga (H2 pp.30-32): delega ao executor
  // usarDaikiga (posse/pre-requisitos/saldo/debito relidos
  // la, sem segundo caminho); quantidade de Vitalidade e
  // rodada seguinte sao declaracao do jogador no bloco,
  // executor revalida. Motivo localizado na notificacao.
  static async #onUsarDaikiga(event, target) {
    const actor = this.actor;
    if (!actor) return;
    if (typeof actor.usarDaikiga !== "function") {
      ui.notifications.warn(locHud("SHINOBI.Loc.DaikigaSemExecutor",
        "Daikiga: uso ainda não disponível nesta versão — nada foi gasto."));
      return;
    }
    const bloco = target.closest(".daikiga-hud");
    const quantidade = Math.trunc(Number(
      bloco?.querySelector("[data-daikiga-quantidade]")?.value));
    const res = await actor.usarDaikiga(
      target.dataset.efeitoId ?? "", {
        subId: target.dataset.subId || undefined,
        ...(target.dataset.subId === "curarVitalidade"
          && Number.isInteger(quantidade) && quantidade > 0
          ? { quantidadeVitalidade: quantidade } : {}),
        ...(target.dataset.subId === "prisaoIndestrutivel"
          && bloco?.querySelector("[data-daikiga-rodada]")
            ?.checked
          ? { rodadaSeguinte: true } : {}) });
    if (res && !res.ok)
      ui.notifications.warn(localizarMotivoExecutor(res.motivo)
        || locHud("SHINOBI.Loc.NotifEfeitoFalha", "Uso recusado."));
    this.render({ parts: ["recursos", "poderes"] });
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
    await this.actor.rollYojinbo({ danoArma: c.danoArma, katana: c.katana });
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
    await actor.usarKawarimi();
    this.render({ parts: ["recursos"] });
  }

  /** Tick manual de Sangrando (fora de combate/o automático é no início do turno). */
  static async #onSofrerSangramento() {
    const actor = this.actor;
    if (!actor) return;
    const acumulos = typeof actor.acumulosSangrando === "function" ? actor.acumulosSangrando() : 0;
    if (!acumulos) { ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifSemAcumulosSangrando")); return; }
    const res = await actor.sofrerSangramento(acumulos);
    ui.notifications.info(game.i18n.format("SHINOBI.Loc.NotifSangrandoAplicado", { n: acumulos, dano: 2 * acumulos, vit: res.valor, faixa: res.faixa }));
    this.render({ parts: ["recursos"] });
  }

  /** v3.22.0 — Estabilizar (LB p. 277–278): clique Vigor Dif 18,
   * Shift Medicina Dif 16; sucesso anula 1 nível de Sangrando. */
  static async #onEstabilizarSangramento(event) {
    const actor = this.actor;
    if (!actor?.estabilizar) return;
    await actor.estabilizar(event?.shiftKey ? "medicina" : "vigor");
    this.render({ parts: ["recursos"] });
  }

  /** Decisão 4 — Refocar (GAS pp.96-97): ação completa p/ tirar
   * o debilitado do crítico; executor decide (gate/trava/Florete). */
  static async #onRefocarDebilitado(event, target) {
    const actor = this.actor;
    if (!actor?.refocarDebilitadoCritico) return;
    await actor.refocarDebilitadoCritico(target?.dataset?.condicao);
    this.render({ parts: ["recursos"] });
  }

  /** v3.77.318 — Dano de Queda (LB p. 275): diálogo altura/perícia/
   * mortal; a conta e o cartão vivem em actor.sofrerQueda(). */
  static async #onDanoQueda(event, target) {
    const actor = this.actor;
    if (!actor?.sofrerQueda) return;
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.localize("SHINOBI.Hud.DanoQueda") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <p><label>${game.i18n.localize("SHINOBI.Loc.QuedaAltura")} <input type="number" inputmode="numeric" name="alturaM" value="3" min="0" max="9999" step="1" autofocus></label></p>
        <p><label>${game.i18n.localize("SHINOBI.Loc.QuedaAmortecer")}
          <select name="pericia">
            <option value="acrobacia" selected>${game.i18n.localize("SHINOBI.Loc.QuedaAcrobacia")}</option>
            <option value="atletismo">${game.i18n.localize("SHINOBI.Loc.QuedaAtletismoSalto")}</option>
            <option value="nenhuma">${game.i18n.localize("SHINOBI.Loc.QuedaSemTeste")}</option>
          </select></label></p>
        <p><label><input type="checkbox" name="mortal"> ${game.i18n.localize("SHINOBI.Loc.QuedaMortal")}</label></p>
        <p>${game.i18n.localize("SHINOBI.Loc.QuedaNota")}</p></div>`,
      modal: true,
      rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(target?.dataset?.action ?? "danoQueda");
    if (!resultado || this.actor !== actor) return;
    const alturaM = Number(resultado.alturaM);
    await actor.sofrerQueda({
      alturaM: Number.isFinite(alturaM) ? alturaM : 0,
      pericia: ["acrobacia", "atletismo", "nenhuma"].includes(resultado.pericia)
        ? resultado.pericia : "acrobacia",
      mortal: resultado.mortal === true || resultado.mortal === "on"
    });
  }

  /** v3.77.319 — Pílulas do Soldado (LB p. 260): diálogo de
   * quantidade; conta/consumo/cartão em actor.usarPilulasSoldado(). */
  static async #onUsarPilulas(event, target) {
    const actor = this.actor;
    if (!actor?.usarPilulasSoldado) return;
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.localize("SHINOBI.Hud.PilulasSoldado") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <p><label>${game.i18n.localize("SHINOBI.Quantidade")} <input type="number" inputmode="numeric" name="quantidade" value="1" min="1" max="99" step="1" autofocus></label></p>
        <p>${game.i18n.localize("SHINOBI.Loc.PilulasNota")}</p></div>`,
      modal: true, rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarPilulas");
    if (!resultado || this.actor !== actor) return;
    await actor.usarPilulasSoldado(Number(resultado.quantidade),
      { itemId: target.dataset.itemId });
    this.render({ parts: ["equipamentos", "recursos"] });
  }

  /** v3.77.319 — Medicina (LB p. 44): uso/alvo/Dif; penalidades e
   * gate Ninja Médico em actor.usarMedicina(). */
  static async #onUsarMedicina(event, target) {
    const actor = this.actor;
    if (!actor?.usarMedicina) return;
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.localize("SHINOBI.Hud.Medicina") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <p><label>${game.i18n.localize("SHINOBI.Loc.MedicinaUso")} <select name="uso" autofocus>
          <option value="primeirosSocorros" selected>${game.i18n.localize("SHINOBI.Loc.MedicinaPrimeirosSocorros")}</option>
          <option value="cuidadosProlongados">${game.i18n.localize("SHINOBI.Loc.MedicinaCuidadosProlongados")}</option>
          <option value="tratarDoenca">${game.i18n.localize("SHINOBI.Loc.MedicinaTratarDoenca")}</option>
          <option value="tratarVeneno">${game.i18n.localize("SHINOBI.Loc.MedicinaTratarVeneno")}</option>
          <option value="cirurgia">${game.i18n.localize("SHINOBI.Loc.MedicinaCirurgia")}</option>
        </select></label></p>
        <p><label>${game.i18n.localize("SHINOBI.Loc.Paciente")} <select name="alvo">
          <option value="si" selected>${game.i18n.localize("SHINOBI.Loc.MedicinaSiMesmo")}</option>
          <option value="mirado">${game.i18n.localize("SHINOBI.Loc.MedicinaAlvoMirado")}</option>
        </select></label></p>
        <p><label>${game.i18n.localize("SHINOBI.Loc.MedicinaDifLabel")} <input type="number" inputmode="numeric" name="dif" min="0" max="99" step="1"></label></p>
        <p><label><input type="checkbox" name="salaCirurgica"> ${game.i18n.localize("SHINOBI.Loc.MedicinaSalaCirurgica")}</label></p>
        <p>${game.i18n.localize("SHINOBI.Loc.MedicinaNota")}</p></div>`,
      modal: true, rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(target?.dataset?.action ?? "usarMedicina");
    if (!resultado || this.actor !== actor) return;
    const alvo = resultado.alvo === "mirado" ? actor._alvoMirado?.() : null;
    if (resultado.alvo === "mirado" && !alvo) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.MedicinaMirePaciente"));
      return;
    }
    const dif = Number(resultado.dif);
    await actor.usarMedicina(resultado.uso, { alvo,
      dif: resultado.dif !== "" && Number.isFinite(dif) ? dif : null,
      salaCirurgica: resultado.salaCirurgica === true || resultado.salaCirurgica === "on" });
    this.render({ parts: ["recursos"] });
  }

  /** v3.77.319 — Simular dados (LB p. 250–251): perícia/modo/Dif;
   * validação e cartão em actor.simularTeste(). */
  static async #onSimularDados(event, target) {
    const actor = this.actor;
    if (!actor?.simularTeste) return;
    const opcoes = PERICIAS.map((x) =>
      `<option value="${x.id}">${x.nome}</option>`).join("");
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.localize("SHINOBI.Hud.SimularDados") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <p><label>${game.i18n.localize("SHINOBI.Loc.SimularPericia")} <select name="periciaId" autofocus>${opcoes}</select></label></p>
        <p><label>${game.i18n.localize("SHINOBI.Loc.SimularModo")} <select name="modo">
          <option value="meio" selected>${game.i18n.localize("SHINOBI.Loc.SimularMeioDado")}</option>
          <option value="um">${game.i18n.localize("SHINOBI.Loc.SimularUmDado")}</option>
          <option value="dois">${game.i18n.localize("SHINOBI.Loc.SimularDoisDados")}</option>
        </select></label></p>
        <p><label>${game.i18n.localize("SHINOBI.Dificuldade")} <input type="number" inputmode="numeric" name="dif" value="16" min="0" max="99" step="1"></label></p>
        <p><label class="simular-opcao"><input type="checkbox" name="sobPressao" aria-label="${game.i18n.localize("SHINOBI.Loc.SimularSobPressaoAria")}"> ${game.i18n.localize("SHINOBI.Loc.SobPressao")}</label>
        <label class="simular-opcao"><input type="checkbox" name="penalidadeFalha" aria-label="${game.i18n.localize("SHINOBI.Loc.SimularFalharPenalidadeAria")}"> ${game.i18n.localize("SHINOBI.Loc.SimularFalharPenalidade")}</label></p>
        <p><label class="simular-opcao"><input type="checkbox" name="contraCapanga" aria-label="${game.i18n.localize("SHINOBI.Loc.SimularContraCapangaAria")}"> ${game.i18n.localize("SHINOBI.Loc.SimularContraCapanga")}</label>
        <label class="simular-opcao"><input type="checkbox" name="tempoAVontade" aria-label="${game.i18n.localize("SHINOBI.Loc.SimularTempoAVontadeAria")}"> ${game.i18n.localize("SHINOBI.Loc.SimularTempoAVontade")}</label></p>
        <p>${game.i18n.localize("SHINOBI.Loc.SimularNota")}</p></div>`,
      modal: true, rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(target?.dataset?.action ?? "simularDados");
    if (!resultado || this.actor !== actor) return;
    const dif = Number(resultado.dif);
    await actor.simularTeste({ periciaId: resultado.periciaId,
      modo: resultado.modo,
      dif: resultado.dif !== "" && Number.isFinite(dif) ? dif : null,
      sobPressao: resultado.sobPressao === true || resultado.sobPressao === "on",
      penalidadeFalha: resultado.penalidadeFalha === true || resultado.penalidadeFalha === "on",
      // R27 (LB p.251): declaração da cena em booleanos de
      // verdade; sem marcar capanga = false (atual) e tempo
      // só veda o modo dois no plano (meio/um intactos).
      contraCapanga: resultado.contraCapanga === true || resultado.contraCapanga === "on",
      tempoAVontade: resultado.tempoAVontade === true || resultado.tempoAVontade === "on" });
  }

  /** +/− acúmulo de Sangrando (0 remove a condição e o ícone do token). */
  static async #onAjustarSangrando(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const delta = CombatHud.deltaRecursoHud(target.dataset.delta ?? 0); // onda 231: só ±1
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
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifRecargaRapidaLimite"));
      return;
    }
    const item = actor.items.get(target.dataset.itemId);
    if (!item) return;
    // v2.9.0 — Recarga dupla com Ambidestria (GAS p. 57): se houver uma
    // segunda arma de fogo descarregada, a mesma Recarga Rápida a recarrega.
    let segundaArmaId = null;
    if (typeof actor.temAptidao === "function" && actor.temAptidao("ambidestria")) {
      const segunda = (actor.armasFogo?.() ?? []).find((a) => a.id !== item.id && !(a.system?.carregada === true || a.system?.carregada === "true"));
      segundaArmaId = segunda?.id ?? null;
    }
    const recargasAntes = this.recargasRapidas;
    const res = await actor.rollRecargaRapida(item, { simular: target.dataset.simular === "true", segundaArmaId });
    if (res !== null) this._marcarEstadoHud(actor, { recargasRapidas: recargasAntes + 1 });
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
    if (res && res.acao === "Movimento" && comoMovimento) this._marcarEstadoHud(actor, { utilitaristaUsado: true });
    // v2.74.0 — utilitario tambem vive na aba Equipamentos:
    // re-renderiza as duas partes p/ quantidade nao ficar velha.
    this.render({ parts: ["ferramentas", "equipamentos"] });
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
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifDesarmeDistanciaEscolha"));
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
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifFlechadaJoelhoEscolha"));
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



  /** Fintar (LB p. 263): ação padrão; Agi contra Prontidão do alvo. Só 1 por rodada. */
  static async #onFintar(event, target) {
    const actor = this.actor;
    if (!actor) return;
    // v2.18.0 — com o modo Investida armado, Fintar é vetada (Padrão
    // ou Movimento — a ação completa já gastou as duas, LB p. 254–255).
    if (this.#vetado({ tipo: "manobra", id: "fintar" }, this._flagsAptidoes())) return;
    if (this.fintarUsada) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifFintarLimite"));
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
        ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifFintarAliadoNome"));
        return;
      }
      const aliado = this._resolverAtorPorNome(nomeAliado);
      beneficiario = { actorId: aliado?.id ?? null, nome: nomeAliado.trim() };
    }
    // Acelerada só quando vale (LB p. 205): contra alvo acelerado
    // a finta comum continua possível pelo mesmo botão.
    const euSuper = actor._condicaoAtiva?.("superAcelerado") === true;
    const alvoAcel = alvoFinta?._condicaoAtiva?.("acelerado") === true;
    const alvoSuper = alvoFinta?._condicaoAtiva?.("superAcelerado") === true;
    const res = await actor.rollFintar({ paraAliado, prontidaoAlvo,
      beneficiario,
      acelerada: (euSuper && !alvoSuper)
        || (!euSuper && !alvoAcel && !alvoSuper
          && (actor._condicaoAtiva?.("acelerado") === true
            || actor.modoAtivo?.("hachimon") === true)) });
    if (res) {
      this._marcarEstadoHud(actor, { fintarUsada: true });
    }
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
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifInvestidaDefensivo"));
      return;
    }
    if (this.#vetado({ tipo: "manobra", id: "investida" })) return;
    const corrida = await actor.rollCorrida();
    if (!corrida) return;
    if (corrida.distancia < 3) {
      ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifInvestidaDistancia", { distancia: corrida.distancia }));
      return;
    }
    this._marcarEstadoHud(actor, { modoInvestida: { distancia: corrida.distancia, resultadoCorrida: corrida.resultado } });
    this.render({ parts: ["ataques", "manobras", "poderes"] });
  }

  /** Desarma o modo Investida. */
  static async #onCancelarInvestida() {
    if (!this.modoInvestida) return;
    this.modoInvestida = null;
    this.render({ parts: ["ataques", "manobras", "poderes"] });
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
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifDefensivoInvestida"));
      return;
    }
    if (id === "modoEremita" && acao === "ativar" && !this.concentracaoEremita && !actor.modoAtivo("modoEremita")) {
      // Onda 78 — carimba a chave do turno atual: completa só no
      // início do próximo turno do ator (não neste, se o clique foi
      // depois do processamento, nem repergunta ao voltar turno).
      const combateAtual = globalThis.game?.combat ?? null;
      const meuCombatente = [...(combateAtual?.combatants ?? [])]
        .find((c) => (c.actorId ?? c.actor?.id) === actor.id);
      this.concentracaoEremitaApos = combateAtual?.active
        ? chaveTurno(combateAtual, meuCombatente) : null;
      this.concentracaoEremita = true;
      ui.notifications.info(game.i18n.localize("SHINOBI.Loc.NotifEremitaConcentracao"));
      this.render({ parts: ["modos"] });
      return;
    }
    if (id === "modoEremita" && acao === "cancelarConcentracao") {
      this.concentracaoEremita = false;
      this.concentracaoEremitaApos = null;
      this.render({ parts: ["modos"] });
      return;
    }
    // v2.24.0 — Hachimon Tonkou (LB p. 203): após fechar os portões,
    // é preciso esperar pelo menos um turno antes de abri-los
    // novamente. O fechamento é registrado com o turno do combate.
    if (id === "hachimon" && acao === "ativar") {
      // Onda 78 — fechamento vem da flag do ator (contadores moram
      // no ativar/desativarModo); combatId diferente não bloqueia.
      const fechadoEm = lerEstadoCombate(actor).hachimonFechadoEm;
      const combate = globalThis.game?.combat;
      if (fechadoEm && combate?.active
        && (!fechadoEm.combatId || fechadoEm.combatId === combate.id)
        && combate.round === fechadoEm.round && combate.turn === fechadoEm.turn) {
        ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifHachimonEspera"));
        return;
      }
    }
    const nivelEscolhido = Number(target.dataset.nivel || target.closest(".hud-modos")?.querySelector("[data-modo-nivel]")?.value || 1);
    // R20 — 8º portão (Shimon, LB p. 207): ao fechar, exausto e
    // paralisado por 3 turnos e depois morte. Abrir direto ou
    // subir gradualmente confirma antes; cancelar não grava nada.
    if (id === "hachimon" && acao === "ativar" && nivelEscolhido === 8) {
      const confirmou = await foundry.applications.api.DialogV2.confirm({
        window: { title: locHud("SHINOBI.Loc.Portao8Shimon",
          "8 — Shimon") },
        content: `<div class="shinobi-no-sho shinobi-dialogo"><p>${locHud("SHINOBI.Loc.ShimonConfirmar", "Abrir o 8º portão (Shimon)? Ao fechar, o personagem fica exausto e paralisado por 3 turnos e depois morre.")}</p></div>`,
        modal: true, rejectClose: false
      }).catch(() => false);
      this._devolverFocoDialogoHud(target?.dataset?.action ?? "modo");
      if (!confirmou || this.actor !== actor) return;
    }
    const res = acao === "desativar"
      ? await actor.desativarModo(id)
      : await actor.ativarModo(id, {
          nivel: nivelEscolhido,
          estagio: Number(target.dataset.estagio || target.closest(".hud-modos")?.querySelector("[data-modo-estagio]")?.value || 1),
          // v2.22.0 — Baika no Jutsu: o tamanho escolhido no seletor
          // (Grande/Enorme/Imenso — LB p. 151–152).
          tamanho: target.dataset.tamanho || target.closest(".hud-modos")?.querySelector("[data-modo-tamanho]")?.value || "",
          golpes: Number(target.dataset.golpes || target.closest(".item")?.querySelector("[data-modo-golpes]")?.value || 2),
          golpeMultiplo: Number(target.dataset.golpeMultiplo || target.closest(".item")?.querySelector("[data-modo-golpe]")?.value || 0) || null,
          nivelChou: target.dataset.nivelChou || target.closest(".hud-modos")?.querySelector("[data-modo-chou]")?.value || "verde",
          viaPilula: !!target.closest(".hud-modos")?.querySelector("[data-modo-chou-pilula]")?.checked,
          // R14: Baika queima calorias com o toggle (LB p.151);
          // demais modos ignoram (executor só usa no Baika).
          pagarComVitalidade: this._pagarComVitalidadeHud()
        });
    if (!res.ok) {
      ui.notifications.warn(`${escaparHtml(modoPorId(id)?.nome ?? id)}: ${escaparHtml(localizarMotivoExecutor(res.motivo))}`);
      this.render({ parts: ["modos", "recursos", "ataques", "manobras", "aptidoes"] });
      return;
    }
    // Onda 78 — contadores/fechamento do Hachimon moram no ator
    // (ativar/desativarModo); HUD não conta de novo.
    this._sincronizarEstadoDaFlag();
    this.render({ parts: ["modos", "recursos", "ataques", "manobras", "aptidoes"] });
  }

  /** R38 — Guardar selo Ceu/Terra do Juuinka pelo executor
   * R37 definirJuuinkaSelo (fixo; beneficio so no Ni). */
  static async #onJuuinkaSelo(event, target) {
    const actor = this.actor;
    const selo = String(target?.dataset?.selo ?? "").trim();
    if (!actor || !selo
      || typeof actor.definirJuuinkaSelo !== "function") return;
    const res = await actor.definirJuuinkaSelo(selo);
    if (!res?.ok)
      ui.notifications.warn(escaparHtml(
        localizarMotivoExecutor(res?.motivo ?? "")));
    else ui.notifications.info(
      game.i18n.localize("SHINOBI.Loc.NotifJuuinkaSeloGuardado"));
    this.render({ parts: ["modos", "recursos", "ataques", "manobras"] });
  }

  /** v3.77.324 — Guardar bonus Juuinka escolhidos (H1 p. 56). */
  static async #onJuuinkaBonus(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const raiz = target.closest(".hud-modos") ?? target.closest(".item");
    const val = (sel) => raiz?.querySelector(sel)?.value ?? "";
    const res = await actor.definirJuuinkaBonus(
      [val("[data-juuinka-bonus='1']"), val("[data-juuinka-bonus='2']")],
      [val("[data-juuinka-ni='1']"), val("[data-juuinka-ni='2']")]);
    if (!res.ok) ui.notifications.warn(`Juuinka: ${escaparHtml(localizarMotivoExecutor(res.motivo))}`);
    else ui.notifications.info(game.i18n.localize("SHINOBI.Loc.NotifJuuinkaBonusGuardados"));
    this.render({ parts: ["modos", "recursos", "ataques", "manobras"] });
  }

  /** v2.24.0 — Ataque Pesado do Hachimon Tonkou (LB p. 204–205). */
  static async #onAtaquePesado() {
    const actor = this.actor;
    if (!actor) return;
    const res = await actor.ativarAtaquePesado();
    if (!res.ok) {
      ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifAtaquePesadoMotivo", { motivo: escaparHtml(localizarMotivoExecutor(res.motivo)) }));
      return;
    }
    this._sincronizarEstadoDaFlag();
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
    if (!alvoToken) { ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifLocalizarMireAlvo")); return; }
    const alvo = alvoToken.actor;
    const res = await actor.rollLocalizar(alvo);
    if (res.sucesso) {
      this._marcarEstadoHud(actor, { alvosLocalizados: [...new Set([...(this.actor === actor ? this.alvosLocalizados : lerEstadoCombate(actor).alvosLocalizados), alvoToken.id])] });
      ui.notifications.info(game.i18n.format("SHINOBI.Loc.NotifLocalizarEncontrado", { nome: escaparHtml(alvoToken.name ?? game.i18n.localize("SHINOBI.Loc.NotifOAlvo")) }));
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
    if (!game.user?.isGM) { ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifSoMestreNevoa")); return; }
    const region = canvas?.scene?.regions?.get(target.dataset.regiaoId ?? "");
    if (!region) { ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifRegiaoNaoEncontrada")); return; }
    const nivel = [0, 2, 5].includes(Number(target.dataset.nivel))
      ? Number(target.dataset.nivel) : null; // onda 231: só Nv do livro
    if (nivel === null) return;
    if (nivel === 0) {
      await region.update({ "flags.shinobi-no-sho": { "-=nevoa": null } });
    } else {
      await region.update({ "flags.shinobi-no-sho.nevoa": { nivel } });
    }
    this.render({ parts: ["nevoa", "ataques"] });
  }

  /**
   * Frente 3 R28 — Rodada surpresa (LB pp.252/254), só o mestre:
   * diálogo p/ declarar quem está ciente (checkbox por combatente,
   * ordem alfabética — iniciativa não é lida nem exibida; nenhum
   * alvo) e delega ao executor existente
   * ShinobiActor.aplicarRodadaSurpresaLB (só-mestre, só início,
   * trava+flag, card só Alvo). Refs coletadas só dos combatentes
   * atuais do mesmo combate; todos/ninguém cientes = sem surpresa.
   */
  static async #onRodadaSurpresa(event, target) {
    const devolverFoco = () => this._devolverFocoDialogoHud(
      target?.dataset?.action ?? "rodadaSurpresa");
    if (!game.user?.isGM) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.RodadaSurpresaSemCombate"));
      return;
    }
    const combate = globalThis.game?.combat ?? null;
    const combatentes = [...(combate?.turns ?? combate?.combatants ?? [])]
      .filter((c) => c?.actor && typeof c.actor === "object"
        && typeof c.actor.id === "string" && c.actor.id)
      .sort((a, b) => String(a.actor.name ?? a.actor.id)
        .localeCompare(String(b.actor.name ?? b.actor.id)));
    if (!combate || combatentes.length < 2) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.RodadaSurpresaPoucosCombatentes"));
      await this.render({ parts: ["nevoa"] });
      devolverFoco();
      return;
    }
    const opcoes = combatentes.map((c, i) => {
      const nome = escaparHtml(String(c.actor.name ?? c.actor.id));
      const aria = escaparHtml(game.i18n.format(
        "SHINOBI.Loc.RodadaSurpresaCienteAria",
        { nome: String(c.actor.name ?? c.actor.id) }));
      return `<p><label class="surpresa-opcao"><input type="checkbox" name="ciente${i}" aria-label="${aria}"${i === 0 ? " autofocus" : ""}> ${nome}</label></p>`;
    }).join("");
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.localize("SHINOBI.Loc.RodadaSurpresaTitulo") },
      // Frente 3 R29 — grupo programático: fieldset/legend +
      // nota associada; sem isso o leitor de tela ouvia só
      // "{nome} ciente", sem contexto nem consequência.
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <fieldset class="surpresa-grupo" aria-describedby="sns-surpresa-nota">
        <legend>${game.i18n.localize("SHINOBI.Loc.RodadaSurpresaTitulo")}</legend>
        <p id="sns-surpresa-nota">${game.i18n.localize("SHINOBI.Loc.RodadaSurpresaNota")}</p>
        ${opcoes}</fieldset></div>`,
      modal: true, rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Loc.RodadaSurpresaAplicar") }
    }).catch(() => null);
    if (!resultado) { devolverFoco(); return; }
    // Combate trocou durante o diálogo: refs velhas não valem.
    if (globalThis.game?.combat?.id !== combate.id) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.RodadaSurpresaSemCombate"));
      await this.render({ parts: ["nevoa"] });
      devolverFoco();
      return;
    }
    const cientes = combatentes
      .filter((c, i) => resultado[`ciente${i}`] === true
        || resultado[`ciente${i}`] === "on")
      .map((c) => c.actor.id);
    const res = await ShinobiActor.aplicarRodadaSurpresaLB(cientes);
    if (res && !res.ocorre)
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.RodadaSurpresaSemSurpresa"));
    await this.render({ parts: ["nevoa"] });
    devolverFoco();
  }

  /** Rebater Projétil (LB p. 264): defesa (ação parcial); CD contra o ataque do oponente. Exige Saque Rápido. */
  /** Frente 3 R30 — declaração Comandar Parceiro (LB p.269)
   * guardada nesta sessão do HUD, carimbada p/ o ator do
   * clique (troca de token não herda). undefined = sem
   * declaração (opts do ataque ficam como antes). */
  _parceiroDeclaradoHud() {
    const d = this._parceiroPadraoHud;
    if (!d || d.actorChave !== CombatHud._chaveAtorHud(this.actor))
      return undefined;
    return { personagemUsouPadrao: d.personagemUsouPadrao === true,
      parceirosUsaramPadrao: CombatHud.inteiroRecursoHud(
        d.parceirosUsaramPadrao, 99) };
  }

  /** Frente 3 R30 — Montaria (LB pp.269–270): declaração da
   * cena (tipo/tamanho/assustada/Grau 3/precisão) delegando
   * ao executor resolverMontariaLB, que recalcula posse/gate
   * e trava. Comum sem Lidar 2 nasce desabilitada com motivo
   * visível; especial continua declarável. */
  static async #onMontariaLB(event, target) {
    const actor = this.actor;
    if (!actor?.resolverMontariaLB) return;
    const lidar = CombatHud.inteiroRecursoHud(
      actor.system?.pericias?.lidarAnimais?.pontos);
    const podeComum = lidar >= 2;
    const motivoComum = locHud("SHINOBI.Loc.MontariaComumMotivo",
      "Montaria comum indisponível: exige Lidar com Animais 2 (você tem {lidar}).")
      .replace("{lidar}", lidar);
    const tamanhos = [["grande", "TamanhoGrande", "Grande"],
      ["enorme", "TamanhoEnorme", "Enorme"],
      ["imenso", "TamanhoImenso", "Imenso"],
      ["colossal", "TamanhoColossal", "Colossal"],
      ["incrivel", "TamanhoIncrivel", "Incrível"]]
      .map(([id, chave, reserva]) =>
        `<option value="${id}">${locHud(`SHINOBI.Loc.${chave}`, reserva)}</option>`)
      .join("");
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: locHud("SHINOBI.Loc.MontariaTitulo",
        "Montaria (LB pp. 269–270)") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <fieldset class="montaria-grupo" aria-describedby="sns-montaria-nota">
          <legend>${locHud("SHINOBI.Loc.MontariaTipo", "Tipo de montaria")}</legend>
          <p id="sns-montaria-nota">${locHud("SHINOBI.Loc.MontariaNota", "Comum: Lidar com Animais 2; assustada, Dif 12. Especial: Grande ou maior; Grau de Dano 3, Acrobacia Dif 4 + precisão.")}</p>
          <label class="montaria-opcao"><input type="radio" name="tipo" value="comum"${podeComum ? " checked" : " disabled"}> ${locHud("SHINOBI.Loc.MontariaComum", "Comum (Lidar com Animais 2)")}</label>
          ${podeComum ? "" : `<p class="montaria-motivo">${motivoComum}</p>`}
          <label class="montaria-opcao"><input type="radio" name="tipo" value="especial"${podeComum ? "" : " checked autofocus"}> ${locHud("SHINOBI.Loc.MontariaEspecial", "Especial (Grande ou maior)")}</label>
        </fieldset>
        <p><label class="montaria-opcao">${locHud("SHINOBI.Loc.MontariaTamanho", "Tamanho da montaria especial")} <select name="tamanhoMontariaId">${tamanhos}</select></label></p>
        <p><label class="montaria-opcao"><input type="checkbox" name="assustada"> ${locHud("SHINOBI.Loc.MontariaAssustada", "Montaria comum assustada (teste Dif 12)")}</label>
        <label class="montaria-opcao">${locHud("SHINOBI.Loc.MontariaPericia", "Perícia do teste da assustada")} <select name="pericia"><option value="lidarAnimais">${locHud("SHINOBI.Loc.MontariaPericiaLidar", "Lidar com Animais")}</option><option value="acrobacia">${locHud("SHINOBI.Loc.QuedaAcrobacia", "Acrobacia")}</option></select></label></p>
        <p><label class="montaria-opcao"><input type="checkbox" name="grau3"> ${locHud("SHINOBI.Loc.MontariaGrau3", "Sofreu Grau de Dano 3 montado")}</label>
        <label class="montaria-opcao">${locHud("SHINOBI.Loc.MontariaPrecisao", "Precisão do ataque inimigo")} <input type="number" inputmode="numeric" name="precisao" min="0" max="99" step="1"></label></p>
        <p><label class="montaria-opcao"><input type="checkbox" name="critico"> ${locHud("SHINOBI.Loc.MontariaCritico", "O ataque foi crítico (falha automática)")}</label>
        <label class="montaria-opcao"><input type="checkbox" name="atingiuAmbos"> ${locHud("SHINOBI.Loc.MontariaAmbos", "O ataque atingiu cavaleiro e montaria (ambos testam)")}</label></p>
        <p><label class="montaria-opcao"><input type="checkbox" name="montariaAlada"> ${locHud("SHINOBI.Loc.MontariaAlada", "Montaria alada")}</label>
        <label class="montaria-opcao"><input type="checkbox" name="montariaTemAcoes"> ${locHud("SHINOBI.Loc.MontariaTemAcoes", "Montaria especial tem ações próprias")}</label></p>
      </div>`,
      modal: true, rejectClose: false,
      ok: { label: locHud("SHINOBI.Usar", "Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(target?.dataset?.action ?? "montariaLB");
    if (!resultado || this.actor !== actor) return;
    const marcado = (v) => v === true || v === "on";
    const precisao = Number(resultado.precisao);
    const res = await actor.resolverMontariaLB({
      tipo: resultado.tipo === "especial" ? "especial" : "comum",
      tamanhoMontariaId: resultado.tamanhoMontariaId,
      assustada: marcado(resultado.assustada),
      pericia: resultado.pericia === "lidarAnimais"
        ? "lidarAnimais" : "acrobacia",
      grauDanoSofrido: marcado(resultado.grau3) ? 3 : null,
      precisaoAtaqueInimigo: resultado.precisao !== ""
        && Number.isFinite(precisao) ? Math.trunc(precisao) : null,
      critico: marcado(resultado.critico),
      atingiuAmbos: marcado(resultado.atingiuAmbos),
      montariaAlada: marcado(resultado.montariaAlada),
      montariaTemAcoes: marcado(resultado.montariaTemAcoes) });
    if (res && !res.ok)
      ui.notifications.warn(localizarMotivoExecutor(res.motivo)
        || locHud("SHINOBI.Loc.NotifEfeitoFalha", "Não foi possível usar."));
    this.render({ parts: ["manobras", "recursos"] });
  }

  /** Frente 3 R30 — Comandar Parceiro (LB p.269): declara as
   * ações padrões da rodada (sistema não conta ações); o
   * divisor pelo plano puro entra nos ataques do HUD e o dano
   * NÃO é dividido — arredondamento não consta, mesa divide. */
  static async #onComandarParceiroLB(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const atual = this._parceiroDeclaradoHud();
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: locHud("SHINOBI.Loc.ParceiroTitulo",
        "Comandar Parceiro (LB p. 269)") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <p>${locHud("SHINOBI.Loc.ParceiroNota", "O divisor entra na nota dos ataques do HUD; o dano não é dividido pelo sistema — arredondamento não consta, a mesa divide.")}</p>
        <p><label class="montaria-opcao"><input type="checkbox" name="personagemUsouPadrao"${atual?.personagemUsouPadrao ? " checked" : ""} autofocus> ${locHud("SHINOBI.Loc.ParceiroPersonagemPadrao", "O personagem usou ação padrão nesta rodada")}</label></p>
        <p><label class="montaria-opcao">${locHud("SHINOBI.Loc.ParceiroParceirosPadrao", "Parceiros que usaram ação padrão nesta rodada")} <input type="number" inputmode="numeric" name="parceirosUsaramPadrao" value="${atual?.parceirosUsaramPadrao ?? 1}" min="0" max="99" step="1"></label></p>
      </div>`,
      modal: true, rejectClose: false,
      ok: { label: locHud("SHINOBI.Usar", "Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(
      target?.dataset?.action ?? "comandarParceiroLB");
    if (!resultado || this.actor !== actor) return;
    const declaracao = {
      personagemUsouPadrao: resultado.personagemUsouPadrao === true
        || resultado.personagemUsouPadrao === "on",
      parceirosUsaramPadrao: CombatHud.inteiroRecursoHud(
        resultado.parceirosUsaramPadrao, 99) };
    if (!planoComandarParceiroLB(declaracao).ok) return;
    this._parceiroPadraoHud = { ...declaracao,
      actorChave: CombatHud._chaveAtorHud(actor) };
    this.render({ parts: ["manobras"] });
  }

  static async #onLimparParceiroLB() {
    this._parceiroPadraoHud = null;
    this.render({ parts: ["manobras"] });
  }

  /** Frente 3 R31 — cena declarada (LB pp.273–276) guardada
   * nesta sessão do HUD, carimbada p/ o ator do clique (troca
   * de token não herda), no padrão do parceiro R30. Devolve
   * undefined sem declaração (opts do ataque/teste ficam como
   * antes) ou só as opts que o executor já consome, saneadas:
   * camuflagemLB {tipo, origem, localizouAproximado,
   * avisadoPorSensor, sensor, ataqueEmArea,
   * percentualAreaCamuflagem, defensorNaoVeAtacante},
   * objetoAlvo {estadoObjeto, exemploId, dureza},
   * assustadoSemAfastar/defensorAssustadoSemAfastar (só true).
   * Declaração forjada não cunha nada. */
  _cenaDeclaradaHud() {
    const d = this._cenaDeclaradaPadraoHud;
    if (!d || d.actorChave !== CombatHud._chaveAtorHud(this.actor))
      return undefined;
    const opts = {};
    const cam = d.camuflagemLB;
    if (cam && ["parcial", "total"].includes(cam.tipo)) {
      opts.camuflagemLB = {
        tipo: cam.tipo,
        origem: ["ambiente", "escuridao", "individual"]
          .includes(cam.origem) ? cam.origem : "ambiente",
        localizouAproximado: cam.localizouAproximado === true
          ? true : cam.localizouAproximado === false
            ? false : undefined,
        avisadoPorSensor: cam.avisadoPorSensor === true,
        sensor: cam.sensor === true,
        ataqueEmArea: cam.ataqueEmArea === true,
        percentualAreaCamuflagem:
          Number.isInteger(cam.percentualAreaCamuflagem)
            && cam.percentualAreaCamuflagem >= 0
            && cam.percentualAreaCamuflagem <= 100
            ? cam.percentualAreaCamuflagem : null,
        defensorNaoVeAtacante: cam.defensorNaoVeAtacante === true,
        // R32 — segunda fonte declarada (fontesAdicionais do
        // executor; mesma origem não empilha dado, ele decide).
        fontesAdicionais: (Array.isArray(cam.fontesAdicionais)
          ? cam.fontesAdicionais : [])
          .filter((fonte) => fonte
            && ["parcial", "total"].includes(fonte.tipo)
            && ["ambiente", "escuridao", "individual"]
              .includes(fonte.origem))
          .slice(0, 4)
          .map((fonte) => ({ tipo: fonte.tipo,
            origem: fonte.origem }))
      };
    }
    const obj = d.objetoAlvo;
    if (obj && typeof obj === "object") {
      const exemplo = DUREZA_OBJETOS_EXEMPLOS_LB
        .find((o) => o.id === obj.exemploId) ?? null;
      const dureza = Number.isInteger(obj.dureza)
        && obj.dureza >= 0 ? Math.min(99, obj.dureza) : null;
      if (exemplo || dureza !== null)
        opts.objetoAlvo = {
          estadoObjeto: ["imovel", "movimento", "carregado"]
            .includes(obj.estadoObjeto)
            ? obj.estadoObjeto : "imovel",
          ...(exemplo ? { exemploId: exemplo.id } : {}),
          ...(dureza !== null ? { dureza } : {})
        };
    }
    if (d.assustadoSemAfastar === true)
      opts.assustadoSemAfastar = true;
    if (d.defensorAssustadoSemAfastar === true)
      opts.defensorAssustadoSemAfastar = true;
    return Object.keys(opts).length ? opts : undefined;
  }

  /** Frente 3 R31 — opções do exemplo da tabela de dureza
   * (LB p.275) p/ os dois diálogos; nome/dureza do catálogo. */
  _opcoesExemploDurezaHud(selecionado = "") {
    return DUREZA_OBJETOS_EXEMPLOS_LB.map((o) =>
      `<option value="${o.id}"${o.id === selecionado
        ? " selected" : ""}>${escaparHtml(o.nome)} (${o.dureza})</option>`)
      .join("");
  }

  /** Frente 3 R31 — Declarar cena (LB pp.273–276): camuflagem
   * (parcial/total, localização negada, Sensor), objeto alvo
   * e assustado-sem-afastar dos dois lados. Declaração honesta:
   * sem declarar nada muda; cego entra sozinho no executor. */
  static async #onDeclararCenaLB(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const atual = this._cenaDeclaradaHud() ?? {};
    const cam = atual.camuflagemLB ?? {};
    const obj = atual.objetoAlvo ?? {};
    const marcado = (v) => v === true || v === "on";
    const caixa = (nome, rotulo, ligado) =>
      `<p><label class="cena-opcao"><input type="checkbox" name="${nome}"${ligado ? " checked" : ""}> ${rotulo}</label></p>`;
    const opcao = (valor, rotulo, selecionado) =>
      `<option value="${valor}"${valor === selecionado
        ? " selected" : ""}>${rotulo}</option>`;
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: locHud("SHINOBI.Loc.CenaDeclaradaTitulo",
        "Cena declarada (LB pp. 273–276)") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <p>${locHud("SHINOBI.Loc.CenaDeclaradaNota", "Sem declarar, nada muda. Cego já entra sozinho como camuflagem total. Camuflagem total sem localização aproximada é falha automática; Sensor ignora o erro. Objeto carregado se acerta com Desarmar. Assustado só sofre −1 se não se afastar da fonte do medo — declare só nesse caso.")}</p>
        <fieldset class="cena-grupo" aria-describedby="sns-cena-camuflagem-nota">
          <legend>${locHud("SHINOBI.Loc.CamuflagemTipo", "Camuflagem do alvo da cena")}</legend>
          <p id="sns-cena-camuflagem-nota">${locHud("SHINOBI.Loc.CamuflagemNota", "Parcial: erro 25% depois do acerto. Total: erro 50% e exige localização aproximada.")}</p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.CamuflagemTipo", "Camuflagem do alvo da cena")} <select name="camuflagemTipo" autofocus>
            ${opcao("nenhuma", locHud("SHINOBI.Loc.CamuflagemNenhuma", "Nenhuma declarada"), cam.tipo ?? "nenhuma")}
            ${opcao("parcial", locHud("SHINOBI.Loc.CamuflagemParcial", "Parcial (erro 25%, falha com 2 ou menos)"), cam.tipo)}
            ${opcao("total", locHud("SHINOBI.Loc.CamuflagemTotal", "Total (erro 50%, falha com 4 ou menos)"), cam.tipo)}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.CamuflagemOrigem", "Origem da camuflagem")} <select name="camuflagemOrigem">
            ${opcao("ambiente", locHud("SHINOBI.Loc.CamuflagemOrigemAmbiente", "Ambiente (névoa, fumaça)"), cam.origem ?? "ambiente")}
            ${opcao("escuridao", locHud("SHINOBI.Loc.CamuflagemOrigemEscuridao", "Escuridão"), cam.origem)}
            ${opcao("individual", locHud("SHINOBI.Loc.CamuflagemOrigemIndividual", "Individual (invisibilidade, cegueira)"), cam.origem)}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.CamuflagemLocalizou", "Localização aproximada do alvo")} <select name="localizou">
            ${opcao("naoDeclarado", locHud("SHINOBI.Loc.CamuflagemLocalizouNaoDeclarado", "Não declarado (a mesa confirma)"), cam.localizouAproximado === true ? "sim" : cam.localizouAproximado === false ? "nao" : "naoDeclarado")}
            ${opcao("sim", locHud("SHINOBI.Loc.CamuflagemLocalizouSim", "Localizei aproximadamente"), cam.localizouAproximado === true ? "sim" : "")}
            ${opcao("nao", locHud("SHINOBI.Loc.CamuflagemLocalizouNao", "Não localizei (total: falha automática)"), cam.localizouAproximado === false ? "nao" : "")}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.CamuflagemFonteAdicional", "Segunda fonte de camuflagem (opcional)")} <select name="fonteAdicionalTipo">
            ${opcao("nenhuma", locHud("SHINOBI.Loc.CamuflagemNenhuma", "Nenhuma declarada"), cam.fontesAdicionais?.[0]?.tipo ?? "nenhuma")}
            ${opcao("parcial", locHud("SHINOBI.Loc.CamuflagemParcial", "Parcial (erro 25%, falha com 2 ou menos)"), cam.fontesAdicionais?.[0]?.tipo)}
            ${opcao("total", locHud("SHINOBI.Loc.CamuflagemTotal", "Total (erro 50%, falha com 4 ou menos)"), cam.fontesAdicionais?.[0]?.tipo)}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.CamuflagemFonteAdicionalOrigem", "Origem da segunda fonte")} <select name="fonteAdicionalOrigem">
            ${opcao("ambiente", locHud("SHINOBI.Loc.CamuflagemOrigemAmbiente", "Ambiente (névoa, fumaça)"), cam.fontesAdicionais?.[0]?.origem ?? "ambiente")}
            ${opcao("escuridao", locHud("SHINOBI.Loc.CamuflagemOrigemEscuridao", "Escuridão"), cam.fontesAdicionais?.[0]?.origem)}
            ${opcao("individual", locHud("SHINOBI.Loc.CamuflagemOrigemIndividual", "Individual (invisibilidade, cegueira)"), cam.fontesAdicionais?.[0]?.origem)}
          </select></label></p>
          ${caixa("sensor", locHud("SHINOBI.Loc.CamuflagemSensor", "Sou Sensor e localizo exatamente (ignora o erro)"), cam.sensor)}
          ${caixa("avisadoPorSensor", locHud("SHINOBI.Loc.CamuflagemAvisadoSensor", "Fui avisado por aliado Sensor (ainda rola o erro)"), cam.avisadoPorSensor)}
          ${caixa("ataqueEmArea", locHud("SHINOBI.Loc.CamuflagemArea", "Ataque em área"), cam.ataqueEmArea)}
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.CamuflagemAreaPercentual", "Área do ataque sobre a área da camuflagem (%)")} <input type="number" inputmode="numeric" name="percentualArea" min="0" max="100" step="1" value="${Number.isInteger(cam.percentualAreaCamuflagem) ? cam.percentualAreaCamuflagem : ""}"></label></p>
          ${caixa("defensorNaoVeAtacante", locHud("SHINOBI.Loc.CamuflagemDefensorNaoVe", "O defensor não me enxerga (desprevenido)"), cam.defensorNaoVeAtacante)}
        </fieldset>
        <fieldset class="cena-grupo">
          <legend>${locHud("SHINOBI.Loc.ObjetoAlvoTitulo", "Objeto alvo do ataque")}</legend>
          ${caixa("objetoAtivo", locHud("SHINOBI.Loc.ObjetoAlvoAtivo", "O alvo do ataque é um objeto"), !!atual.objetoAlvo)}
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.ObjetoAlvoEstado", "Estado do objeto")} <select name="estadoObjeto">
            ${opcao("imovel", locHud("SHINOBI.Loc.ObjetoEstadoImovel", "Imóvel (Dif 5)"), obj.estadoObjeto ?? "imovel")}
            ${opcao("movimento", locHud("SHINOBI.Loc.ObjetoEstadoMovimento", "Em movimento (Dif 9)"), obj.estadoObjeto)}
            ${opcao("carregado", locHud("SHINOBI.Loc.ObjetoEstadoCarregado", "Carregado por alguém (via Desarmar)"), obj.estadoObjeto)}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.ObjetoAlvoExemplo", "Exemplo da tabela de dureza")} <select name="exemploId">
            ${opcao("", locHud("SHINOBI.Loc.ObjetoExemploNenhum", "Nenhum (dureza do mestre ao lado)"), obj.exemploId ?? "")}
            ${this._opcoesExemploDurezaHud(obj.exemploId ?? "")}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.ObjetoAlvoDureza", "Dureza declarada pelo mestre")} <input type="number" inputmode="numeric" name="durezaObjeto" min="0" max="99" step="1" value="${Number.isInteger(obj.dureza) ? obj.dureza : ""}"></label></p>
        </fieldset>
        <fieldset class="cena-grupo">
          <legend>${locHud("SHINOBI.Loc.AssustadoTitulo", "Assustado sem afastar")}</legend>
          ${caixa("assustadoSemAfastar", locHud("SHINOBI.Loc.AssustadoAtacante", "Estou assustado e não me afastei da fonte do medo (−1)"), atual.assustadoSemAfastar)}
          ${caixa("defensorAssustadoSemAfastar", locHud("SHINOBI.Loc.AssustadoDefensor", "O defensor está assustado e não se afastou (−1 na defesa)"), atual.defensorAssustadoSemAfastar)}
        </fieldset>
      </div>`,
      modal: true, rejectClose: false,
      ok: { label: locHud("SHINOBI.Usar", "Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(
      target?.dataset?.action ?? "declararCenaLB");
    if (!resultado || this.actor !== actor) return;
    const inteiroOuNull = (v) => v !== "" && v != null
      && Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : null;
    const declaracao = { actorChave: CombatHud._chaveAtorHud(actor) };
    if (["parcial", "total"].includes(resultado.camuflagemTipo))
      declaracao.camuflagemLB = {
        tipo: resultado.camuflagemTipo,
        origem: resultado.camuflagemOrigem,
        localizouAproximado: resultado.localizou === "sim"
          ? true : resultado.localizou === "nao" ? false : undefined,
        avisadoPorSensor: marcado(resultado.avisadoPorSensor),
        sensor: marcado(resultado.sensor),
        ataqueEmArea: marcado(resultado.ataqueEmArea),
        percentualAreaCamuflagem:
          inteiroOuNull(resultado.percentualArea),
        defensorNaoVeAtacante:
          marcado(resultado.defensorNaoVeAtacante),
        fontesAdicionais: ["parcial", "total"]
          .includes(resultado.fonteAdicionalTipo)
          ? [{ tipo: resultado.fonteAdicionalTipo,
              origem: resultado.fonteAdicionalOrigem }] : [] };
    if (marcado(resultado.objetoAtivo))
      declaracao.objetoAlvo = {
        estadoObjeto: resultado.estadoObjeto,
        exemploId: resultado.exemploId || undefined,
        dureza: inteiroOuNull(resultado.durezaObjeto) ?? undefined };
    if (marcado(resultado.assustadoSemAfastar))
      declaracao.assustadoSemAfastar = true;
    if (marcado(resultado.defensorAssustadoSemAfastar))
      declaracao.defensorAssustadoSemAfastar = true;
    this._cenaDeclaradaPadraoHud = declaracao;
    // Tudo vazio = sem declaração (helper devolve undefined).
    if (!this._cenaDeclaradaHud()) this._cenaDeclaradaPadraoHud = null;
    this.render({ parts: ["manobras"] });
  }

  static async #onLimparCenaLB() {
    this._cenaDeclaradaPadraoHud = null;
    this.render({ parts: ["manobras"] });
  }

  /** Frente 3 R32 — Planejar combate (LB p.282): o mestre
   * declara NC/quantidade dos PJs e se o grupo tem área; o
   * executor planejarCombateLB valida e só registra a
   * sugestão no card — nenhum ator/cena é criado, quem monta
   * o encontro é a mesa. Sem ler alvo/iniciativa no HUD. */
  static async #onPlanejarCombateLB(event, target) {
    const actor = this.actor;
    if (!actor?.planejarCombateLB) return;
    const numero = (nome, rotulo, foco = "") =>
      `<p><label class="cena-opcao">${rotulo} <input type="number" inputmode="numeric" name="${nome}" min="1" max="99" step="1"${foco}></label></p>`;
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: locHud("SHINOBI.Loc.PlanejamentoTitulo",
        "Planejar combate (LB p. 282)") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <fieldset class="cena-grupo" aria-describedby="sns-planejamento-nota">
          <legend>${locHud("SHINOBI.Loc.PlanejamentoBotao", "Planejar combate")}</legend>
          <p id="sns-planejamento-nota">${locHud("SHINOBI.Loc.PlanejamentoNota", "A sugestão fica registrada no card: capangas de 1 de Vitalidade, um por personagem, até o dobro se o grupo tiver ataques em área, e um Boss com NC igual ao NC dos personagens mais a quantidade deles, com teto sugerido de 4 NC acima. Nenhum ator é criado; quem monta o encontro é a mesa.")}</p>
          ${numero("ncJogadores", locHud("SHINOBI.Loc.PlanejamentoNcJogadores", "NC dos personagens jogadores"), " autofocus")}
          ${numero("quantidadeJogadores", locHud("SHINOBI.Loc.PlanejamentoQtdJogadores", "Quantidade de personagens jogadores"))}
          <p><label class="cena-opcao"><input type="checkbox" name="grupoTemArea"> ${locHud("SHINOBI.Loc.PlanejamentoGrupoArea", "O grupo tem ataques em área")}</label></p>
        </fieldset>
      </div>`,
      modal: true, rejectClose: false,
      ok: { label: locHud("SHINOBI.Usar", "Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(
      target?.dataset?.action ?? "planejarCombateLB");
    if (!resultado || this.actor !== actor) return;
    const inteiroOuNull = (v) => v !== "" && v != null
      && Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : null;
    const res = await actor.planejarCombateLB({
      ncJogadores: inteiroOuNull(resultado.ncJogadores),
      quantidadeJogadores:
        inteiroOuNull(resultado.quantidadeJogadores),
      grupoTemArea: resultado.grupoTemArea === true
        || resultado.grupoTemArea === "on" });
    if (res && !res.ok)
      ui.notifications.warn(localizarMotivoExecutor(res.motivo)
        || locHud("SHINOBI.Loc.NotifEfeitoFalha",
          "Não foi possível usar."));
  }

  /** Frente 3 R31 — Dureza de objeto/barreira já atingidos
   * (LB pp.274–275): declaração da cena delegando ao executor
   * resolverDurezaObjetoLB (gate/trava/card só Alvo dele).
   * Objeto sem ficha: dureza após fica no card p/ a mesa. */
  static async #onDurezaObjetoLB(event, target) {
    const actor = this.actor;
    if (!actor?.resolverDurezaObjetoLB) return;
    const opcao = (valor, rotulo, selecionado = "") =>
      `<option value="${valor}"${valor === selecionado
        ? " selected" : ""}>${rotulo}</option>`;
    const numero = (nome, rotulo) =>
      `<p><label class="cena-opcao">${rotulo} <input type="number" inputmode="numeric" name="${nome}" min="0" max="999" step="1"></label></p>`;
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: locHud("SHINOBI.Loc.DurezaObjetoTitulo",
        "Dureza e quebra (LB pp. 274–275)") },
      content: `<div class="shinobi-no-sho shinobi-dialogo">
        <fieldset class="cena-grupo" aria-describedby="sns-dureza-nota">
          <legend>${locHud("SHINOBI.Loc.DurezaAlvo", "O que sofreu o dano")}</legend>
          <p id="sns-dureza-nota">${locHud("SHINOBI.Loc.DurezaObjetoNota", "Para dano já causado: o card mostra quebra, resto que passa e dureza após — objeto sem ficha, a mesa guarda a dureza após. Sem exemplo da tabela, declare a dureza do mestre.")}</p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.DurezaAlvo", "O que sofreu o dano")} <select name="alvo" autofocus>
            ${opcao("objeto", locHud("SHINOBI.Loc.DurezaAlvoObjeto", "Objeto"), "objeto")}
            ${opcao("barreira", locHud("SHINOBI.Loc.DurezaAlvoBarreira", "Barreira"))}
            ${opcao("absorcao", locHud("SHINOBI.Loc.DurezaAlvoAbsorcao", "Absorção"))}
            ${opcao("imaginaria", locHud("SHINOBI.Loc.DurezaAlvoImaginaria", "Dureza imaginária"))}
            ${opcao("corpo", locHud("SHINOBI.Loc.DurezaAlvoCorpo", "Corpo (maior fonte vale)"))}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.DurezaNome", "Nome do objeto (opcional)")} <input type="text" name="nomeObjeto" maxlength="80"></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.ObjetoAlvoEstado", "Estado do objeto")} <select name="estadoObjeto">
            ${opcao("imovel", locHud("SHINOBI.Loc.ObjetoEstadoImovel", "Imóvel (Dif 5)"), "imovel")}
            ${opcao("movimento", locHud("SHINOBI.Loc.ObjetoEstadoMovimento", "Em movimento (Dif 9)"))}
            ${opcao("carregado", locHud("SHINOBI.Loc.ObjetoEstadoCarregado", "Carregado por alguém (via Desarmar)"))}
          </select></label></p>
          <p><label class="cena-opcao">${locHud("SHINOBI.Loc.ObjetoAlvoExemplo", "Exemplo da tabela de dureza")} <select name="exemploId">
            ${opcao("", locHud("SHINOBI.Loc.ObjetoExemploNenhum", "Nenhum (dureza do mestre ao lado)"), "")}
            ${this._opcoesExemploDurezaHud()}
          </select></label></p>
          ${numero("dureza", locHud("SHINOBI.Loc.ObjetoAlvoDureza", "Dureza declarada pelo mestre"))}
          ${numero("danoBase", locHud("SHINOBI.Loc.DurezaDanoBase", "Dano base causado"))}
          ${numero("danoFixo", locHud("SHINOBI.Loc.DurezaDanoFixo", "Dano fixo causado"))}
          ${numero("absorcao", locHud("SHINOBI.Loc.DurezaAbsorcaoValor", "Absorção atual"))}
          ${numero("grauDano", locHud("SHINOBI.Loc.DurezaGrau", "Grau de dano aplicado"))}
          <p>${locHud("SHINOBI.Loc.DurezaFontesCorpoNota", "Dureza de corpo: declare as fontes; vale a maior, elas não somam.")}</p>
          ${numero("fonteDureza1", locHud("SHINOBI.Loc.DurezaFonte1", "Primeira fonte de dureza do corpo"))}
          ${numero("fonteDureza2", locHud("SHINOBI.Loc.DurezaFonte2", "Segunda fonte de dureza do corpo"))}
          <p><label class="cena-opcao"><input type="checkbox" name="multiAtaque"> ${locHud("SHINOBI.Loc.DurezaMultiAtaque", "Multi-ataque ou dano dividido (reduz pela dureza antes de dividir)")}</label></p>
        </fieldset>
      </div>`,
      modal: true, rejectClose: false,
      ok: { label: locHud("SHINOBI.Usar", "Usar") }
    }).catch(() => null);
    this._devolverFocoDialogoHud(
      target?.dataset?.action ?? "durezaObjetoLB");
    if (!resultado || this.actor !== actor) return;
    const inteiroOuNull = (v) => v !== "" && v != null
      && Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : null;
    const res = await actor.resolverDurezaObjetoLB({
      alvo: resultado.alvo,
      estadoObjeto: resultado.estadoObjeto,
      exemploId: resultado.exemploId || undefined,
      dureza: inteiroOuNull(resultado.dureza) ?? undefined,
      danoBase: inteiroOuNull(resultado.danoBase) ?? 0,
      danoFixo: inteiroOuNull(resultado.danoFixo) ?? 0,
      absorcao: inteiroOuNull(resultado.absorcao),
      grauDano: inteiroOuNull(resultado.grauDano),
      // R32 — corpo/multi: fontes declaradas (maior vale no
      // plano) e multi-ataque, só as opts do executor.
      fontesDureza: [inteiroOuNull(resultado.fonteDureza1),
        inteiroOuNull(resultado.fonteDureza2)]
        .filter((v) => v !== null),
      multiAtaque: resultado.multiAtaque === true
        || resultado.multiAtaque === "on",
      nomeObjeto: typeof resultado.nomeObjeto === "string"
        ? resultado.nomeObjeto : "" });
    if (res && !res.ok)
      ui.notifications.warn(localizarMotivoExecutor(res.motivo)
        || locHud("SHINOBI.Loc.NotifEfeitoFalha",
          "Não foi possível usar."));
    this.render({ parts: ["manobras", "recursos"] });
  }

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
    this.render({ parts: ["manobras", "modos"] });
  }

  /** Converter letal/não-letal (LB p. 259–260): modo persistente;
   * −3 na precisão, salvo Punho de Ferro no desarmado básico. */
  static async #onDanoNaoLetal() {
    if (!this.actor) return;
    this.danoNaoLetal = this.danoNaoLetal !== true;
    this.render({ parts: ["modos"] });
  }

  /** Defesa Total (LB p. 265): +3 Esquiva e +3 Antecipar (LM) até o início do próximo turno. */
  static async #onDefesaTotal() {
    if (!this.actor) return;
    // v2.18.0 — com o modo Investida armado, a Defesa Total é vetada
    // (LB p. 265: "Desiste dos ataques do turno" — incompatível com
    // atacar com a Investida).
    if (this.#vetado({ tipo: "postura", id: "defesaTotal" })) return;
    await this.actor.definirPostura(this.actor.postura() === "defesaTotal" ? "nenhuma" : "defesaTotal"); // v2.66.0 toggle 2a vez
    this.render({ parts: ["manobras", "modos"] });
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
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifAnularEscolhaRevide"));
      return;
    }
    const nivelTexto = secao?.querySelector("[data-anular-nivel-inimigo]")?.value ?? "";
    const nivelInimigo = nivelTexto.trim() === "" ? null : Number(nivelTexto);
    const totalTexto = secao?.querySelector("[data-anular-total-inimigo]")?.value ?? "";
    const totalInimigo = totalTexto.trim() === "" ? null : Number(totalTexto);
    await actor.rollAnularTecnica(jutsuItem, { nivelInimigo, totalInimigo });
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
        if (cam.bloqueado) { ui.notifications.warn(localizarMotivoExecutor(cam.motivo)); return; }
        await actor.rollInvestida({ manobra: id, ...c, ...this._cenaDeclaradaHud(), camuflagem: cam.camuflagem });
        this._marcarEstadoHud(actor, { modoInvestida: null, penalidadeInvestida: true });
        this.render({ parts: ["ataques", "manobras", "poderes"] });
        return;
      }
      if (this.#vetado({ tipo: "manobra", id }, this._flagsAptidoes())) return;
    }
    // v2.33.0 — sem Investida, a manobra especial com alvo mirado
    // entra no fluxo ataque-vs-defesa (rollManobraEspecial roteia);
    // a camuflagem do alvo vale como nos outros ataques corporais
    // (LB p. 273) e névoa total sem localizar bloqueia.
    const cam = this._camuflagemParaAtaque();
    if (cam.bloqueado) { ui.notifications.warn(localizarMotivoExecutor(cam.motivo)); return; }
    await actor.rollManobraEspecial(id, { ...c, ...this._cenaDeclaradaHud(), camuflagem: cam.camuflagem });
    this.render({ parts: ["manobras"] });
  }

  /** Soltar Agarre (ação livre) / Se Soltar abre vista na carta. */
  static async #onSoltarAgarre(event, target) {
    await this.actor?.soltarAgarre?.(target.dataset.agarre);
    this.render({ parts: ["manobras", "recursos"] });
  }
  static async #onImobilizarAgarre(event, target) {
    await this.actor?.imobilizarAgarre?.(target.dataset.agarre);
    this.render({ parts: ["manobras"] });
  }
  static async #onEstrangularAgarre(event, target) {
    await this.actor?.estrangularAgarre?.(target.dataset.agarre);
    this.render({ parts: ["manobras"] });
  }
  static async #onSeSoltar(event, target) {
    this._seSoltarHud = target.dataset.agarre ?? null;
    this.render({ parts: ["manobras"] });
  }
  static async #onSeSoltarVoltar() {
    this._seSoltarHud = null;
    this.render({ parts: ["manobras"] });
  }
  static async #onSeSoltarModo(event, target) {
    const parId = target.dataset.agarre;
    this._seSoltarHud = null;
    await this.actor?.tentarSeSoltar?.(parId, target.dataset.modo);
    this.render({ parts: ["manobras", "recursos"] });
  }
  /** R17 — Escapar do vínculo Nara (LB p.169): só apresentação;
   * gate/trava/rolagem/consequência são do executor R16. */
  static async #onEscaparVinculoNara(event, target) {
    await this.actor?.escaparVinculoNara?.(
      { efeitoId: target.dataset.efeitoId || undefined });
    this.render({ parts: ["manobras", "recursos"] });
  }
  /** Soltar Aliado: mesmos testes de Agarrar contra o agarrador. */
  static async #onSoltarAliado(event, target) {
    const actor = this.actor;
    const aliado = this._alvoMarcado();
    const vinculo = aliado?.vinculosAgarre?.()
      .find((v) => v.id === target.dataset.agarre && v.papel === "agarrado");
    if (!actor || !vinculo) return;
    const agarrador = [...(globalThis.canvas?.tokens?.placeables ?? [])]
      .map((t) => t.actor).find((a) => a && (a.uuid === vinculo.parceiro?.uuid
        || a.id === vinculo.parceiro?.actorId))
      ?? globalThis.game?.actors?.get(vinculo.parceiro?.actorId);
    if (!agarrador) { ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifSoltarAliadoAgarrador")); return; }
    const c = this.#controlesManobraEspecial(target.closest(".hud-manobras"));
    // Decisão 33: bônus de tamanho é do agarrador (alvo da
    // manobra), não do aliado marcado (LB pp.267-268).
    const agarradorTamanhoId = agarrador.system?.derivados?.tamanho?.efetivoId
      ?? (agarrador.system?.tamanho ? tamanhoIdPorNome(agarrador.system.tamanho) : null);
    const meuTamanhoId = typeof actor.tamanhoEfetivoId === "function"
      ? actor.tamanhoEfetivoId() : (tamanhoIdPorNome(actor.system?.tamanho ?? "") ?? "medio");
    if (agarradorTamanhoId) c.tamanhoAlvo = Math.max(0, indiceTamanho(agarradorTamanhoId) - indiceTamanho(meuTamanhoId));
    await actor.rollManobraEspecial("agarrar", { ...c, ...this._cenaDeclaradaHud(), defensor: agarrador,
      libertarAgarreParId: vinculo.id,
      notaExtra: `Libertar aliado ${aliado.name}: mesmos testes de Agarrar para separar o agarrador da vítima (LB p. 268).` });
    this.render({ parts: ["manobras", "recursos"] });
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
    const invocacaoIds = [...(secao?.querySelectorAll("[data-kuchiyose-ficha]:checked") ?? [])].map((c) => c.value);
    const nivelUsado = Number(secao
      ?.querySelector("[data-kuchiyose-nivel-usado]")?.value) || null;
    await actor.definirSelecaoKuchiyose?.(invocacaoIds);
    const resultado = await actor.rollInvocar({ invocacaoIds, nivelUsado });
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

  /** Lote C consumo — Possessão Kugutsu (H2 p. 88–89): tipo no
   * botão, alvo = token mirado; custo/capacidade no executor. */
  static async #onPossessaoKugutsu(event, target) {
    const actor = this.actor;
    if (!actor) return;
    const tipo = ["objeto", "corpo", "aliado", "inimigo"]
      .includes(target.dataset.tipo) ? target.dataset.tipo : "";
    if (!tipo) return;
    const resultado = await actor.usarPossessaoKugutsu({ tipo });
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
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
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
    this.render({ parts: ["bijuu", "jinchuuriki", "recursos"] });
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
  static async #onOndaChakra(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollOndaChakra({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Braço de Chakra — Jinchuuriki Nv 4 (H1 p. 27). */
  static async #onBracoChakra(event, target) {
    if (!this.actor) return;
    const tile = target.closest(".item");
    const bracos = Number(tile?.querySelector("[data-bracos]")?.value ?? 1) || 1;
    const tamanho = !!tile?.querySelector("[data-tamanho]")?.checked;
    const pagarVitalidade = !!tile
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollBracoChakra({ bracos, tamanho, pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Disparo de Chakra — Jinchuuriki Nv 5 (H1 p. 27–28). */
  static async #onDisparoChakra(event, target) {
    if (!this.actor) return;
    const tile = target.closest(".item");
    const rajada = !!tile?.querySelector("[data-rajada]")?.checked;
    const pagarVitalidade = !!tile
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollDisparoChakra({ rajada, pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Bijuudama — Jinchuuriki Nv 7 (H1 p. 28–29). */
  static async #onBijuudama(event, target) {
    if (!this.actor) return;
    const tile = target.closest(".item");
    const cilindro = !!tile?.querySelector("[data-cilindro]")?.checked;
    const pagarVitalidade = !!tile
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollBijuudama({ cilindro, pagarVitalidade });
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
  static async #onPoDePrata(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollPoDePrata({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Rede de Fios — Nanabi Nv 6 (H1 p. 47). */
  static async #onRedeDeFios(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollRedeDeFios({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Casulo de Fios — Nanabi Nv 9 (H1 p. 47–48). */
  static async #onCasuloFios(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollCasuloFios({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Corrosão da Lesma — Rokubi Nv 8 (H1 p. 45). */
  static async #onCorrosaoLesma(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollCorrosaoLesma({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Tsunoori (Investida do Chifre) — Gobi Nv 8 (H1 p. 41–42). */
  static async #onTsunoori(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollTsunoori({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Tornado do Polvo — Hachibi Nv 10 (H1 p. 49–50). */
  static async #onTornadoPolvo(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollTornadoPolvo({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Selamento do Polvo — Hachibi Nv 10 (H1 p. 50). */
  static async #onSelamentoPolvo(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollSelamentoPolvo({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Cauda Morta — Hachibi Nv 9 (H1 p. 49). */
  static async #onCaudaMorta() {
    if (!this.actor) return;
    await this.actor.rollCaudaMorta();
    this.render({ parts: ["jinchuuriki"] });
  }

  /** Modo Kurama — Kyuubi Nv 10 (H1 p. 51–52). */
  static async #onModoKurama(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollModoKurama({ pagarVitalidade });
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
  static async #onArmaduraAreia(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollArmaduraAreia({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Terceiro Olho — Ichibi Nv 3 (H1 p. 32). */
  static async #onTerceiroOlho(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollTerceiroOlho({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Prisão de Areia — Ichibi Nv 5 (H1 p. 32–33). */
  static async #onPrisaoAreia(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollPrisaoAreia({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Areia Suspensa — Ichibi Nv 5 (H1 p. 33). */
  static async #onAreiaSuspensa(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollAreiaSuspensa({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
  }

  /** Pirâmide — Ichibi Nv 9 (H1 p. 33). */
  static async #onPiramide(event, target) {
    if (!this.actor) return;
    const pagarVitalidade = !!target.closest(".item")
      ?.querySelector("[data-pagar-vitalidade-jin]")?.checked;
    await this.actor.rollPiramide({ pagarVitalidade });
    this.render({ parts: ["jinchuuriki", "recursos"] });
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

// Onda 69 — trava em execução nas ações do HUD: clique repetido
// durante diálogo/update lento não reexecuta; macro da hotbar chama
// o mesmo handler de DEFAULT_OPTIONS.actions e passa pela trava.
// Navegação e ajuste repetível (+/−) ficam fora.
envolverAcoesComTrava(CombatHud.DEFAULT_OPTIONS.actions, {
  semTrava: new Set(["subAbaModos", "subAbaEquipamentos", "abrirJinchuuriki",
    "ajustarRecurso", "ajustarSangrando"]),
  chaveDe(nome, dataset) {
    return `${CombatHud._chaveAtorHud(this.actor)}|${chaveTravaAcaoHud(nome, dataset)}`;
  }
});
// Onda 110 — erro de handler de ação avisa o jogador (igual ao
// _ligar): sem aviso o clique parecia morto e o 2º clique podia
// cobrar de novo. Relança p/ o console do núcleo registrar.
for (const [nome, handler] of Object.entries(CombatHud.DEFAULT_OPTIONS.actions)) {
  if (typeof handler !== "function" || handler._snsComAviso) continue;
  const comAviso = async function (event, target) {
    try { return await handler.call(this, event, target); }
    catch (erro) {
      console.error("Shinobi no Sho:", erro);
      globalThis.ui?.notifications?.warn(locHud("SHINOBI.Loc.NotifAcaoFalhouConferir",
            "Algo falhou ao executar a ação — confira o estado antes de clicar de novo."));
      throw erro;
    }
  };
  comAviso._snsComAviso = true;
  CombatHud.DEFAULT_OPTIONS.actions[nome] = comAviso;
}
